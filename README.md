# Project Phantom

A mobile-first, first-person paranormal horror game prototype built with Three.js and JavaScript.

## Current milestone

**Phase 2 — Abandoned suburban house (environment blockout)**

- Modular low-poly house interior with living room, kitchen and side room
- Entry door, windows, porch, damaged furniture and scattered debris
- Suburban yard with cracked approach path, broken fence and dead trees
- Restrained moonlight, warm practical light, cool entry glow and atmospheric fog
- Shared materials and simple geometry to keep the scene lightweight

This milestone builds the environment only. First-person movement, collision, flashlight and mobile controls remain Phase 3 work.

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
The scene uses simple geometry, shared materials, no real-time shadows, a capped pixel ratio and a small number of lights. These are conservative starting choices, not verified device benchmarks.

## Roadmap

1. Foundation and renderer
2. Abandoned suburban house
3. First-person movement, interaction and flashlight
4. Ghost AI
5. Horror, audio and investigation systems
6. Android packaging and device optimization
