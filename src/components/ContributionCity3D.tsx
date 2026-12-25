import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ArrowClockwise,
  Cube,
  Flame,
  HandGrabbing,
  Pause,
  Play,
  Sparkle,
} from '@phosphor-icons/react';
import type {
  CameraPreset,
  CityPalette,
  ContributionDataset,
  ContributionDay,
} from '../types/portfolio';

interface ContributionCity3DProps {
  dataset: ContributionDataset | null;
  loading: boolean;
  error: string | null;
}

interface TowerMeta {
  mesh: THREE.Mesh;
  day: ContributionDay;
  weekIndex: number;
  targetHeight: number;
  isStreak: boolean;
  isPeak: boolean;
  delayMs: number;
}

interface PaletteSpec {
  label: string;
  levels: [number, number, number, number, number];
  emissive: [number, number, number, number, number];
  highlight: number;
  streakRim: number;
}

const PALETTES: Record<CityPalette, PaletteSpec> = {
  night: {
    label: 'Night Blue',
    levels: [0x151e2e, 0x1d4ed8, 0x2563eb, 0x0ea5e9, 0x7dd3fc],
    emissive: [0x000000, 0x091638, 0x0d2154, 0x083358, 0x134e70],
    highlight: 0x38bdf8,
    streakRim: 0xff4500,
  },
  ember: {
    label: 'Ember',
    levels: [0x181c24, 0x7f1d1d, 0xb91c1c, 0xef4444, 0xfb923c],
    emissive: [0x000000, 0x260808, 0x3b0b0b, 0x521212, 0x6b2208],
    highlight: 0xfb923c,
    streakRim: 0xfacc15,
  },
  green: {
    label: 'Green',
    levels: [0x151c24, 0x166534, 0x15803d, 0x22c55e, 0x4ade80],
    emissive: [0x000000, 0x052110, 0x072e17, 0x0c4220, 0x13592d],
    highlight: 0x4ade80,
    streakRim: 0x38bdf8,
  },
};

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  isometric: {
    label: 'Iso',
    pos: [28, 22, 31],
    target: [2, 1.5, 0],
  },
  streak: {
    label: 'Streak',
    pos: [27, 11.5, 13],
    target: [15.5, 2.2, 0],
  },
  street: {
    label: 'Skyline',
    pos: [30, 5.2, 16],
    target: [11, 3.0, -0.5],
  },
  top: {
    label: 'Top',
    pos: [0, 39, 9],
    target: [0, 0, 0],
  },
};

function computeTowerHeight(count: number): number {
  if (count <= 0) return 0.14;
  // Power curve keeps normal days (2-30 commits) crisp while letting peak 257 stand as landmark
  return Math.min(10.8, 0.48 + Math.pow(count, 0.56) * 0.45);
}

function formatReadableDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ContributionCity3D({ dataset, loading, error }: ContributionCity3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [palette, setPalette] = useState<CityPalette>('night');
  const [preset, setPreset] = useState<CameraPreset>('isometric');
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [hovered, setHovered] = useState<{ day: ContributionDay; isStreak: boolean; isPeak: boolean } | null>(null);
  const [pinned, setPinned] = useState<{ day: ContributionDay; isStreak: boolean; isPeak: boolean } | null>(null);

  const controlsApiRef = useRef<{
    applyPalette: (p: CityPalette) => void;
    flyTo: (p: CameraPreset) => void;
    replayRise: () => void;
    setAutoRotate: (v: boolean) => void;
  } | null>(null);

  const handlePaletteChange = useCallback((next: CityPalette) => {
    setPalette(next);
    controlsApiRef.current?.applyPalette(next);
  }, []);

  const handlePresetChange = useCallback((next: CameraPreset) => {
    setPreset(next);
    controlsApiRef.current?.flyTo(next);
  }, []);

  const handleReplay = useCallback(() => {
    controlsApiRef.current?.replayRise();
  }, []);

  const handleToggleOrbit = useCallback(() => {
    setAutoOrbit((prev) => {
      const next = !prev;
      controlsApiRef.current?.setAutoRotate(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !dataset) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b12, 0.0135);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 200);
    const initialPreset = CAMERA_PRESETS.isometric;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 12;
    controls.maxDistance = 60;
    controls.maxPolarAngle = Math.PI / 2.12;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 0.45;
    controls.update();

    // Architectural studio lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b1220, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.85);
    keyLight.position.set(22, 34, 18);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 90;
    const d = 32;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-24, 14, -20);
    scene.add(rimLight);

    // Subtle warm point light accentuating the active streak skyline edge
    const streakGlowLight = new THREE.PointLight(0xff4500, 1.4, 24);
    streakGlowLight.position.set(18, 7, 3);
    scene.add(streakGlowLight);

    // Base plinth platform
    const numWeeks = dataset.weeks.length;
    const spacing = 0.86;
    const boardW = numWeeks * spacing + 2.4;
    const boardD = 7 * spacing + 2.4;

    const plinthGeo = new THREE.BoxGeometry(boardW, 0.55, boardD);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0b111d,
      roughness: 0.72,
      metalness: 0.25,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(0, -0.28, 0);
    plinth.receiveShadow = true;
    scene.add(plinth);

    // Subtle architectural border outline around plinth
    const plinthEdgeGeo = new THREE.EdgesGeometry(plinthGeo);
    const plinthEdgeMat = new THREE.LineBasicMaterial({
      color: 0x1e2c44,
      transparent: true,
      opacity: 0.8,
    });
    const plinthEdges = new THREE.LineSegments(plinthEdgeGeo, plinthEdgeMat);
    plinthEdges.position.copy(plinth.position);
    scene.add(plinthEdges);

    // Subtle floor reference grid beneath plinth
    const gridHelper = new THREE.GridHelper(90, 45, 0x172133, 0x0f1726);
    gridHelper.position.y = -0.57;
    scene.add(gridHelper);

    // Shared unit cube geometry (height 1, scaled on Y during extrusion)
    const towerGeo = new THREE.BoxGeometry(0.66, 1, 0.66);
    const currentPal = PALETTES.night;

    const levelMaterials: THREE.MeshStandardMaterial[] = currentPal.levels.map(
      (hex, lv) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: currentPal.emissive[lv],
          emissiveIntensity: lv >= 3 ? 0.45 : 0.2,
          roughness: lv === 0 ? 0.85 : 0.34,
          metalness: lv === 0 ? 0.1 : 0.22,
        })
    );

    const streakStart = dataset.summary.streak.currentStart;
    const streakEnd = dataset.summary.streak.currentEnd;
    const peakDate = dataset.summary.peakDay.date;

    const towers: TowerMeta[] = [];
    const towerMeshes: THREE.Mesh[] = [];
    const cityGroup = new THREE.Group();
    scene.add(cityGroup);

    const offsetX = ((numWeeks - 1) * spacing) / 2;
    const offsetZ = (6 * spacing) / 2;

    dataset.weeks.forEach((week, wIdx) => {
      week.days.forEach((day, dIdx) => {
        const targetHeight = computeTowerHeight(day.count);
        const isStreak =
          Boolean(streakStart && streakEnd) &&
          day.date >= streakStart &&
          day.date <= streakEnd &&
          day.count > 0;
        const isPeak = day.date === peakDate && day.count > 0;

        const mesh = new THREE.Mesh(towerGeo, levelMaterials[day.level]);
        mesh.position.set(
          wIdx * spacing - offsetX,
          targetHeight / 2,
          dIdx * spacing - offsetZ
        );
        mesh.scale.set(1, reduceMotion ? targetHeight : 0.01, 1);
        mesh.position.y = reduceMotion ? targetHeight / 2 : 0.005;
        mesh.castShadow = day.count > 0;
        mesh.receiveShadow = true;

        const meta: TowerMeta = {
          mesh,
          day,
          weekIndex: wIdx,
          targetHeight,
          isStreak,
          isPeak,
          delayMs: wIdx * 24 + dIdx * 18,
        };

        mesh.userData = meta;
        cityGroup.add(mesh);
        towers.push(meta);
        towerMeshes.push(mesh);
      });
    });

    // Subtle ember base accent bar along the active streak zone
    const streakTowers = towers.filter((t) => t.isStreak);
    let streakStripGeo: THREE.BoxGeometry | null = null;
    let streakStripMat: THREE.MeshBasicMaterial | null = null;
    if (streakTowers.length > 0) {
      const minX = Math.min(...streakTowers.map((t) => t.mesh.position.x)) - 0.35;
      const maxX = Math.max(...streakTowers.map((t) => t.mesh.position.x)) + 0.35;
      const stripW = Math.max(1, maxX - minX);
      streakStripGeo = new THREE.BoxGeometry(stripW, 0.05, 0.14);
      streakStripMat = new THREE.MeshBasicMaterial({ color: currentPal.streakRim });
      const strip = new THREE.Mesh(streakStripGeo, streakStripMat);
      strip.position.set((minX + maxX) / 2, 0.03, offsetZ + 0.72);
      scene.add(strip);
    }

    // Hover wireframe highlight box
    const hlBoxGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.74, 1.02, 0.74));
    const hlBoxMat = new THREE.LineBasicMaterial({
      color: currentPal.highlight,
      transparent: true,
      opacity: 0.95,
    });
    const highlightMesh = new THREE.LineSegments(hlBoxGeo, hlBoxMat);
    highlightMesh.visible = false;
    scene.add(highlightMesh);

    // Rising extrusion state
    let riseStart = performance.now();
    let isRising = !reduceMotion;
    const riseDur = 950;
    const maxRiseElapsed = numWeeks * 24 + 7 * 18 + riseDur + 120;

    // Smooth camera fly-to state
    let flyState: {
      startTime: number;
      dur: number;
      fromPos: THREE.Vector3;
      toPos: THREE.Vector3;
      fromTarget: THREE.Vector3;
      toTarget: THREE.Vector3;
    } | null = null;

    // Stop auto-orbit & camera flight the instant the user interacts
    const onControlStart = () => {
      flyState = null;
      if (controls.autoRotate) {
        controls.autoRotate = false;
        setAutoOrbit(false);
      }
    };
    controls.addEventListener('start', onControlStart);

    // Raycaster for hover + click inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let activeHoverMesh: THREE.Mesh | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const updateHighlight = (meta: TowerMeta | null) => {
      if (!meta) {
        highlightMesh.visible = false;
        return;
      }
      highlightMesh.visible = true;
      highlightMesh.position.set(
        meta.mesh.position.x,
        meta.mesh.position.y,
        meta.mesh.position.z
      );
      highlightMesh.scale.set(1, Math.max(0.2, meta.mesh.scale.y), 1);
    };

    const getHitMeta = (clientX: number, clientY: number): TowerMeta | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(towerMeshes, false);
      if (hits.length === 0) return null;
      return hits[0].object.userData as TowerMeta;
    };

    const onPointerMove = (e: PointerEvent) => {
      const meta = getHitMeta(e.clientX, e.clientY);
      if (meta) {
        renderer.domElement.style.cursor = 'pointer';
        if (activeHoverMesh !== meta.mesh) {
          activeHoverMesh = meta.mesh;
          updateHighlight(meta);
          setHovered({ day: meta.day, isStreak: meta.isStreak, isPeak: meta.isPeak });
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        if (activeHoverMesh !== null) {
          activeHoverMesh = null;
          updateHighlight(null);
          setHovered(null);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore drags
      const meta = getHitMeta(e.clientX, e.clientY);
      if (meta) {
        setPinned({ day: meta.day, isStreak: meta.isStreak, isPeak: meta.isPeak });
        updateHighlight(meta);
      } else {
        setPinned(null);
        updateHighlight(null);
      }
    };

    const onPointerLeave = () => {
      activeHoverMesh = null;
      setHovered(null);
      highlightMesh.visible = false;
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // Expose imperative controls cleanly
    controlsApiRef.current = {
      applyPalette(palKey: CityPalette) {
        const spec = PALETTES[palKey];
        spec.levels.forEach((hex, idx) => {
          levelMaterials[idx].color.setHex(hex);
          levelMaterials[idx].emissive.setHex(spec.emissive[idx]);
        });
        hlBoxMat.color.setHex(spec.highlight);
        if (streakStripMat) streakStripMat.color.setHex(spec.streakRim);
        streakGlowLight.color.setHex(spec.streakRim);
      },
      flyTo(presetKey: CameraPreset) {
        const targetPreset = CAMERA_PRESETS[presetKey];
        flyState = {
          startTime: performance.now(),
          dur: reduceMotion ? 1 : 850,
          fromPos: camera.position.clone(),
          toPos: new THREE.Vector3(...targetPreset.pos),
          fromTarget: controls.target.clone(),
          toTarget: new THREE.Vector3(...targetPreset.target),
        };
      },
      replayRise() {
        if (reduceMotion) return;
        riseStart = performance.now();
        isRising = true;
        towers.forEach((t) => {
          t.mesh.scale.y = 0.01;
          t.mesh.position.y = 0.005;
        });
      },
      setAutoRotate(enabled: boolean) {
        controls.autoRotate = enabled && !reduceMotion;
      },
    };

    // ResizeObserver for crisp responsive canvas
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(260, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Render loop
    let rafId = 0;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      if (isRising) {
        const elapsed = now - riseStart;
        for (let i = 0; i < towers.length; i++) {
          const t = towers[i];
          const local = Math.min(1, Math.max(0, (elapsed - t.delayMs) / riseDur));
          const h = Math.max(0.01, t.targetHeight * easeOutCubic(local));
          t.mesh.scale.y = h;
          t.mesh.position.y = h / 2;
        }
        if (elapsed >= maxRiseElapsed) {
          isRising = false;
        }
      }

      if (flyState) {
        const t = Math.min(1, (now - flyState.startTime) / flyState.dur);
        const eased = easeOutCubic(t);
        camera.position.lerpVectors(flyState.fromPos, flyState.toPos, eased);
        controls.target.lerpVectors(flyState.fromTarget, flyState.toTarget, eased);
        if (t >= 1) flyState = null;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      towerGeo.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthEdgeGeo.dispose();
      plinthEdgeMat.dispose();
      hlBoxGeo.dispose();
      hlBoxMat.dispose();
      streakStripGeo?.dispose();
      streakStripMat?.dispose();
      levelMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      controlsApiRef.current = null;
    };
  }, [dataset]);

  const activeInspection = hovered ?? pinned;

  return (
    <div id="city" className="rounded-xl border border-[#1C2536] bg-[#0B101B] overflow-hidden">
      {/* Top Toolbar */}
      <div className="px-3.5 py-2.5 border-b border-[#1C2536] flex flex-wrap items-center justify-between gap-2 bg-[#0E1420]/90">
        {/* Camera Presets */}
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#070B12] border border-[#1C2536] text-xs">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetChange(key)}
              className={`px-2.5 py-1 rounded-md font-medium transition whitespace-nowrap active:scale-[0.98] ${
                preset === key
                  ? 'bg-[#38BDF8] text-[#070B12]'
                  : 'text-[#94A3B8] hover:text-[#E6EDF3]'
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Palette Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#070B12] border border-[#1C2536] text-xs">
            {(Object.keys(PALETTES) as CityPalette[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handlePaletteChange(key)}
                className={`px-2.5 py-1 rounded-md font-medium transition whitespace-nowrap active:scale-[0.98] ${
                  palette === key
                    ? 'bg-[#1C2536] text-[#E6EDF3]'
                    : 'text-[#8B949E] hover:text-[#E6EDF3]'
                }`}
              >
                {PALETTES[key].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleToggleOrbit}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1C2536] bg-[#070B12] text-xs text-[#CBD5E1] hover:text-[#E6EDF3] hover:border-[#38BDF8]/50 active:scale-[0.98] transition whitespace-nowrap"
            title={autoOrbit ? 'Pause auto-orbit' : 'Resume auto-orbit'}
            aria-label={autoOrbit ? 'Pause auto-orbit' : 'Resume auto-orbit'}
          >
            {autoOrbit ? <Pause size={13} /> : <Play size={13} />}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1C2536] bg-[#070B12] text-xs text-[#CBD5E1] hover:text-[#E6EDF3] hover:border-[#38BDF8]/50 active:scale-[0.98] transition whitespace-nowrap"
            title="Replay rising skyline animation"
            aria-label="Replay rising skyline animation"
          >
            <ArrowClockwise size={13} />
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Stage */}
      <div className="relative w-full h-[360px] sm:h-[430px] lg:h-[470px] bg-[#070B12]">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
            <div className="w-48 h-2.5 rounded bg-[#161E2E] animate-pulse" />
            <div className="w-64 h-32 rounded-lg bg-[#111827] animate-pulse border border-[#1C2536]" />
            <p className="text-xs font-mono text-[#8B949E]">Loading 365-day contribution city...</p>
          </div>
        )}

        {!loading && (error || webglError) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-2">
            <Cube size={28} className="text-[#38BDF8]" />
            <p className="text-sm font-medium text-[#E6EDF3]">
              {webglError
                ? 'WebGL 3D rendering is unavailable in this browser.'
                : 'Could not load contribution telemetry right now.'}
            </p>
            <p className="text-xs text-[#8B949E] max-w-sm">
              View live contribution activity directly on github.com/supasentai.
            </p>
          </div>
        )}

        <div
          ref={mountRef}
          className="w-full h-full touch-none"
          aria-label="Interactive Three.js 3D GitHub contribution city. Drag to rotate, scroll to zoom, hover or click any tower to inspect daily commits."
        />
      </div>

      {/* Bottom Interactive Telemetry Inspection Bar */}
      <div className="px-4 py-3 border-t border-[#1C2536] bg-[#0E1420]/90 flex flex-wrap items-center justify-between gap-3 text-xs">
        {activeInspection ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
            <span className="text-[#E6EDF3] font-semibold">
              {formatReadableDate(activeInspection.day.date)}
            </span>
            <span className="text-[#38BDF8] font-semibold">
              {activeInspection.day.count}{' '}
              {activeInspection.day.count === 1 ? 'contribution' : 'contributions'}
            </span>
            {activeInspection.isPeak && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#38BDF8]/15 text-[#7DD3FC] border border-[#38BDF8]/30">
                <Sparkle size={12} weight="fill" />
                Peak Day
              </span>
            )}
            {activeInspection.isStreak && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FF4500]/15 text-[#FB923C] border border-[#FF4500]/35">
                <Flame size={12} weight="fill" />
                Active Streak
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#94A3B8]">
            <HandGrabbing size={15} className="text-[#38BDF8] shrink-0" aria-hidden="true" />
            <span>Drag to rotate 360°, scroll to zoom, hover or tap any tower to inspect daily commits.</span>
          </div>
        )}

        {dataset && (
          <div className="font-mono text-[#8B949E] tabular-nums">
            {dataset.weeks.length} weeks · Peak {dataset.summary.peakDay.count} ({dataset.summary.peakDay.date})
          </div>
        )}
      </div>
    </div>
  );
}
