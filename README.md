# Project Phantom

A mobile-first, first-person paranormal horror game prototype built with Three.js and JavaScript.

## Current milestone

**Phase 2 — Abandoned suburban house (environment polish pass)**

- Pitched roof, gable ends, chimney, porch canopy and supports
- Weathered window boards, broken furniture, abandoned notes and stopped-clock storytelling props
- Yard mailbox, debris, dead shrubs, broken fence, cracked approach and distant dead trees
- Cool moonlight, restrained warm practical light and a subtle non-strobing lamp pulse
- Bounded 48-point dust field rendered in one draw call
- Shared materials, low-poly geometry, no real-time shadows and capped pixel ratio

This is still an environment milestone. First-person movement, collision, flashlight, mobile controls and ghost AI remain later work.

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
The scene uses shared materials, simple geometry, no real-time shadows, a capped pixel ratio, two point lights and a 48-point particle field. These are design constraints, not verified device benchmarks. Run an on-device frame-time and thermal test before raising effects or resolution.

## Roadmap

1. Foundation and renderer
2. Abandoned suburban house
3. First-person movement, interaction and flashlight
4. Ghost AI
5. Horror, audio and investigation systems
6. Android packaging and device optimization
