# Project Phantom — Roblox project

This folder is the Roblox-native implementation. The existing browser prototype at the repository root is retained as legacy design/reference material and is not part of the Roblox runtime.

## Workflow

- Target branch: `True-Mergeable67` only.
- Toolchain: Rojo 7.7.1, pinned through Rokit.
- Source: Luau under `src/`.
- Sync: use the Rojo Studio plugin / File Sync against `default.project.json`.
- Recommended ownership: Git/Rojo owns scripts and configuration; author 3D map geometry, authored props, and imported assets in Studio until those assets are deliberately brought under version control.

## Setup

1. Install Rokit using the official installer for your platform.
2. From this directory, run `rokit install`.
3. Run `rojo serve default.project.json`.
4. In Roblox Studio, connect the Rojo plugin to the local server.
5. Review the sync preview before applying changes.

Do not use a destructive sync or delete-extra mode against an existing place during initial setup.

## Architecture boundary

- Server owns investigation state, ghost simulation, evidence confirmation, inventory, purchases, progression, and persistence.
- Client owns presentation, input, camera feel, journal/HUD rendering, and local effects.
- Every client request is untrusted. Validate action names, payload shape, rate, player state, ownership, and spatial context on the server.
- DataStore access must remain server-only. Persistence is introduced only after the profile schema and Studio test experience are ready.

## Studio connection note\n\nThe initial hierarchy has been mirrored into a local Roblox Studio baseplate and smoke-tested. The Rojo Studio plugin was not loaded at scaffold time, so File Sync is not attached; install/connect the plugin and start the pinned Rojo server to enable live source sync.\n\n## Current status

Phase 1 foundation scaffolding only. No ghost AI, evidence gameplay, house map, inventory, or progression has been ported yet. The Studio place must be separately saved and tested before any system is marked implemented.
