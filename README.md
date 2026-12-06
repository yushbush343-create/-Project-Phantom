# Project Phantom

Mobile-first first-person paranormal investigation horror prototype built with Three.js, Vite, and Web Audio API. The browser game is the primary development target; the Android WebView project packages the web build for testing.

## Current playable slice

- Desktop keyboard/mouse and mobile virtual joystick/touch-look controls
- Blackthorn House interior and exterior, collision, doors, closet hiding, fog, lighting, dust, and ambient audio
- Flashlight pickup and toggle
- Customizable HUD and graphics presets
- Ghost AI with manifestation, patrol, investigation, hunt, search, and cooldown states
- Three implemented ghost profiles: Revenant, Wraith, and Echo
- Field tools, investigation journal, evidence recording, identification, case results, and replay
- Persistent progression, credits, XP, starter equipment, and specialist tool purchases

**Investigation evidence:** clues are generated from ghost state changes and movement, then confirmed by scanning nearby activity with the correct instrument. The journal narrows possible identities and allows identification from partial evidence. The 30-ghost roster, ten randomized shared models, diary trait discovery, challenge-only supernatural categories, and world pickups remain design/framework work, not completed gameplay.

The original Investigation mode remains ghost-only. Challenge expansion is a separate planned mode.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

## Build and available test command

```bash
npm run build
npm run test:progression
npm run test:evidence
```

Additional browser test scripts live in `scripts/` and require Playwright plus a running Vite server. The GitHub Actions verification workflow runs the desktop/mobile smoke, ghost, environment, progression, and case-file suites on `Mergeable67`.

## Android debug APK

The Android project bundles the web build and runs it offline in Android WebView (Android 8.0 or later, WebGL 2 required). Open the `android` directory in Android Studio with Android SDK 35 and Gradle 8.9, then build the **debug** variant. The build runs `npm run build` automatically. The resulting APK is at:

`android/app/build/outputs/apk/debug/app-debug.apk`

The **Build Android APK** GitHub Actions workflow also publishes a debug APK as the `project-phantom-debug-apk` workflow artifact. GitHub may require sign-in to download artifacts. Debug builds from different machines may use different signing keys; uninstall an older build before installing one signed with a different key.

## Target device and performance

Target device: Tecno Spark 10 Pro (Helio G88, Mali-G52 MC2, Android 13). Rendering uses conservative settings, capped pixel ratio, simple collision checks, and no real-time shadows. Browser emulation does not prove real-device FPS, thermals, WebGL compatibility, or touch feel; those still need on-device testing.

## Development roadmap

1. Stable browser foundation and renderer
2. House environment and exploration
3. First-person controls, interactions, flashlight, and HUD
4. Ghost AI and fair encounter behavior
5. Activity-driven evidence, field tools, and journal
6. Progression, equipment, and case replay
7. Challenge-only supernatural entities and category selection
8. Optional map pickups, additional locations, polish, and Android optimization

See `docs/PROJECT-PHANTOM-MEMO.md` for approved design rules and the current source of truth. The full game plan is a broader roadmap; verify its status against the actual code and current memo.
