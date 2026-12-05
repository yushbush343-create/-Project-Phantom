# Project Phantom

A mobile-first, first-person paranormal horror game prototype built with Three.js and JavaScript.

## Current milestone

**Phase 1 — Foundation (0.1.0)**

- Vite development setup
- Three.js renderer and game lifecycle
- Mobile viewport handling
- Conservative rendering defaults for mid-range Android devices
- Modular folders reserved for world, player, entities, systems and UI

The current scene is a renderer smoke-test environment. The abandoned suburban house, player controls, flashlight and ghost AI are planned for later milestones.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local Vite address on your desktop or phone. For phone testing, keep the development computer and phone on the same Wi-Fi network and open the network address printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Performance direction

Target device: Tecno Spark 10 Pro (Helio G88, Mali-G52 MC2, 8 GB RAM).

Initial choices favor mobile stability: capped pixel ratio, antialiasing disabled, no real-time shadows, limited lighting and a bounded frame delta. These are starting defaults and must be measured on-device before tuning.

## Roadmap

1. Foundation and renderer
2. Abandoned suburban house
3. First-person movement, interaction and flashlight
4. Ghost AI
5. Horror, audio and investigation systems
6. Android packaging and device optimization
