# Project Phantom

Mobile-first first-person paranormal horror prototype built with Three.js.

## Current milestone — investigation prototype

- Desktop WASD movement and mouse look; mobile virtual joystick and simultaneous touch look
- Adjustable joystick size and touch-look sensitivity in HUD settings
- Basic interior boundary and furniture collision
- Toggleable camera-mounted flashlight (F / on-screen control)
- Door interaction (E / on-screen control) when centered and within reach; open the front door to explore the yard
- Customizable HUD: compact, standard and cinematic presets; size and opacity sliders; visibility toggles; saved locally in the browser
- Existing low-poly abandoned suburban house, fog, lighting and dust atmosphere
- A first case: scan three disturbances, compare evidence against three entity profiles in the journal, identify the entity and replay with a different profile
- Ghost pathfinding, last-seen-position searches, hunt cooldowns and state cues; entity profiles have distinct silhouettes and modest behavior differences
- Procedural ambient audio, scan and hunt cues, and a journal mute toggle

Controls: WASD and mouse (desktop) or joystick and drag (touch); F toggles the flashlight, E interacts, Q scans, and J opens the journal. The journal pauses the investigation. This is an early slice, not the complete game. The ghost currently remains inside the house. See `docs/PROJECT-PHANTOM-FULL-GAME-PLAN.md` for the remaining work.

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

## Android debug APK

The Android app bundles the web build and runs it offline in Android WebView (Android 8.0 or later, WebGL 2 required). Install Node dependencies with `npm install`, then open the `android` directory in Android Studio with Android SDK 35 and Gradle 8.9, and build the **debug** variant. The build runs `npm run build` automatically. The resulting APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

Debug APKs are signed with a debug key and are intended for testing, not Play Store release. Android WebView must be up to date. Performance and touch controls require testing on the target device.

The **Build Android APK** GitHub Actions workflow also builds a debug APK and publishes it as the `project-phantom-debug-apk` workflow artifact. GitHub may require you to sign in to download artifacts. Debug builds produced on different machines can have different signing keys; uninstall the previous build before installing a differently signed one.

The checked-in `Project-Phantom-debug.apk` is an earlier test build and does **not** include the investigation prototype. Use a new Actions build or rebuild locally to get the latest changes.
