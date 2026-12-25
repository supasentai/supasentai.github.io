# supasentai.github.io

Interactive 3D developer portfolio for **Liam Nguyen** (`supasentai`), built with React, TypeScript, Tailwind CSS v4, Three.js WebGL, and Motion.

## Features

- **Interactive 3D Contribution City**: Three.js WebGL skyline built from live GitHub GraphQL contribution data with 360-degree OrbitControls, camera presets (`Isometric`, `Streak Zone`, `Skyline`, `Top Down`), live hover/click tower telemetry, rising skyline animation, and 3 color palettes (`Night Blue`, `Ember`, `GitHub Green`).
- **Automated Daily Sync**: GitHub Actions refreshes `public/data/contributions.json` and redeploys to GitHub Pages daily.
- **Featured Engineering Projects & Stack**: Curated architecture showcase and domain-filtered stack view.

## Local Development

```bash
npm install
npm run dev
```
