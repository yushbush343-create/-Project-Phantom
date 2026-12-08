# Project Phantom — Roblox project

This folder contains the Roblox-native implementation. The older browser prototype at the repository root is retained as legacy design/reference material and is not part of the Roblox runtime.

## Workflow

- Target branch: `True-Mergeable67` only.
- Toolchain: Rojo 7.7.1, pinned through Rokit.
- Rojo-managed source: Luau under `src/`.
- Studio-authored environment source: `studio-build/`.
- Current File Sync: attached through Rust Studio to `default.project.json`; four mappings are active (ReplicatedStorage, ServerScriptService, ServerStorage, and StarterPlayerScripts), with 22 file-backed instances matched and no pending changes at the last check.
- Workspace is not currently mapped by Rojo/File Sync. The Blackthorn builder and interaction scripts are tracked under `studio-build/` and are present in the saved Studio place; they are not auto-applied by File Sync.

## Setup

1. Install Rokit using the official installer for your platform.
2. From this directory, run `rokit install`.
3. For the Rojo workflow, run `rojo serve default.project.json` and connect the Rojo plugin.
4. In the current Studio session, Rust Studio File Sync is already attached; preview changes before applying them.
5. Do not use destructive sync or delete-extra mode against an existing place.

## Architecture boundary

- Server owns investigation state, ghost simulation, evidence confirmation, inventory, purchases, progression, and persistence.
- Client owns presentation, input, camera feel, journal/HUD rendering, and local effects.
- Every client request is untrusted. Validate action names, payload shape, rate, player state, ownership, and spatial context on the server.
- DataStore access remains server-only and is introduced only after the profile schema and test experience are ready.

## Current Studio snapshot — 2026-12-08

- Phase 1 foundation and first Phase 2 Blackthorn House environment are implemented in the connected Studio place.
- Blackthorn contains six readable areas, an outdoor approach/yard, five interactive doors, a hiding closet, and an outdoor flashlight pickup.
- Edit-mode acceptance assertions passed; Studio Play boot and Output error/warning checks were clean. Door open/close, hide/exit, flashlight pickup, and respawn cleanup were exercised.
- Saved copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-Phase2.rbxlx` (342 total place instances). The original Foundation place remains open; the Phase 2 copy was saved separately.
- No Roblox ghost AI, evidence gameplay, diary traits, complete inventory/progression, persistence, or published experience is claimed complete.
- Full room traversal, physical mobile-device testing, performance profiling, and flashlight beam activation remain open.
