# Project Phantom

Mobile-first first-person paranormal horror prototype built with Three.js.

## Current milestone — Phase 3: first-person gameplay foundation

- Desktop WASD movement and mouse look; mobile virtual joystick and touch look
- Basic interior boundary and furniture collision
- Toggleable camera-mounted flashlight (F / on-screen control)
- Door interaction (E / on-screen control) when centered and within reach
- Customizable HUD: compact, standard and cinematic presets; size and opacity sliders; visibility toggles; saved locally in the browser
- Existing low-poly abandoned suburban house, fog, lighting and dust atmosphere

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Target device: Tecno Spark 10 Pro (Helio G88, Mali-G52 MC2, 8 GB RAM). Rendering uses conservative settings, simple collision checks, and no real-time shadows. Device FPS and touch feel still require on-device testing.

## Roadmap

1. Foundation and renderer
2. Abandoned suburban house
3. First-person controls, interaction, flashlight and HUD customization
4. Ghost AI
5. Horror, audio and investigation systems
6. Android packaging and device optimization
