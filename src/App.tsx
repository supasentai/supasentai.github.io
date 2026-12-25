import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArrowDown, ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import { Navbar } from './components/Navbar';
import { ContributionCity3D } from './components/ContributionCity3D';
import { MetricsBand } from './components/MetricsBand';
import { FeaturedProjects } from './components/FeaturedProjects';
import { TechStackSection } from './components/TechStackSection';
import { ContactFooter } from './components/ContactFooter';
import { PROFILE } from './data/portfolioData';
import type { ContributionDataset } from './types/portfolio';

export function App() {
  const [dataset, setDataset] = useState<ContributionDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/contributions.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ContributionDataset>;
      })
      .then((data) => {
        if (!active) return;
        setDataset(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load contributions');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-[100dvh] bg-[#070B12] text-[#E6EDF3]">
        <Navbar />

        <main>
          {/* Asymmetric Hero: concise identity on left, interactive WebGL 3D city on right */}
          <section className="pt-12 pb-14 lg:pt-16 lg:pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#38BDF8]">
                  Backend &amp; Full-Stack Engineer · B.S. in IT
                </p>

                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#E6EDF3]">
                  Backend systems built to scale.
                </h1>

                <p className="text-base text-[#94A3B8] leading-relaxed max-w-[48ch]">
                  Information Technology graduate crafting .NET and NestJS APIs, containerized PostgreSQL services, and practical AI developer tools.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38BDF8] text-[#070B12] text-sm font-semibold hover:bg-[#7DD3FC] active:scale-[0.98] transition whitespace-nowrap"
                  >
                    <span>Explore Projects</span>
                    <ArrowDown size={15} weight="bold" aria-hidden="true" />
                  </a>

                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1C2536] bg-[#0E1420] text-sm font-medium text-[#E6EDF3] hover:border-[#38BDF8]/50 active:scale-[0.98] transition whitespace-nowrap"
                  >
                    <GithubLogo size={17} aria-hidden="true" />
                    <span>GitHub</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0">
                <ContributionCity3D
                  dataset={dataset}
                  loading={loading}
                  error={error}
                />
              </div>
            </div>
          </section>

          <MetricsBand summary={dataset?.summary ?? null} />

          <FeaturedProjects />

          <TechStackSection />
        </main>

        <ContactFooter />
      </div>
    </MotionConfig>
  );
}

export default App;
