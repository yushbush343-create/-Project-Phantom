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

- Phase 1 foundation and Phase 2 Blackthorn House are implemented in the connected Studio place; the latest environment build is `Phase2-Blackthorn-HouseDesign-7`.
- Blackthorn contains six readable areas, an outdoor approach/yard, five interactive doors, a hiding closet, and an outdoor flashlight pickup.
- Edit-mode acceptance passes for 6 rooms, 5 real window apertures, 5 hinge-edge door pivots, 4 interior door frames, 4 gable wedges plus 2 center infills, 2 fascia boards, 7 prompts, and 30 exterior detail parts. Play checks passed for door open/close, closet hide/exit, flashlight pickup, and flashlight beam activation. Roblox CoreGui PortalTeleportGUI / InspectAndBuy scripts still timed out; no Blackthorn-specific errors were observed.
- Active project file: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`. Backup/share copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-7.rbxlx` (469,728 bytes; 412 total place instances).
- No Roblox ghost AI, evidence gameplay, diary traits, complete inventory/progression, persistence, or published experience is claimed complete.
- Studio Play-mode navmesh acceptance passes all six safe routes. Physical mobile/touch traversal and target-device performance profiling remain open. ~~Flashlight beam activation and the HouseDesign-2 interaction retest remain open.~~ Those earlier checks passed; the HouseDesign-7 door collision toggle was prompt-tested: open disables collision; close restores it.


## HouseDesign-6 traversal continuation — 2026-12-08

- Replaced the solid front entrance frame with separate jambs/header, aligned BedroomDoor and UtilityDoor to their rear partition openings, and widened the rear partition gaps without changing the six-room layout.
- All three rugs are non-colliding decorative parts. Server door toggles now disable leaf collision while open and restore it when closed.
- Edit acceptance passes for 6 rooms, 5 windows, 5 hinge pivots, 5 doors, 7 prompts, split front frame, rear doorway alignment, 4 gable wedges, 2 fascia boards, and 30 detail parts.
- Play-mode navmesh acceptance passes all six safe routes. Run `BlackthornHouseTraversalAcceptance.lua` from the server Command Bar in Play mode.
- Studio sample: 293 BaseParts, 4 dynamic lights, 240 physics FPS at saved quality level 1. The memory API returned 0; physical mobile performance is not verified.
- Prompt-driven Play retest of the updated door collision toggle and physical mobile testing remain open. Roblox CoreGui PortalTeleportGUI / InspectAndBuy timeouts persist; no Blackthorn-specific errors were found.


## HouseDesign-7 verification — 2026-12-08

- Corrected the exterior identity plaque: now mounted in the front gable above the entry, with a non-colliding timber frame, readable metal sign, and brass rivets.
- Updated live and tracked builder source; BuildVersion is `Phase2-Blackthorn-HouseDesign-7`.
- Edit acceptance passes: 6 rooms, 5 doors, 7 prompts, 5 window apertures, 5 hinge pivots, 4 gable wedges, 2 fascia boards, and 30 roof/yard details; 321 house descendants / 296 BaseParts.
- Play-mode route acceptance passes 6/6 safe routes. Live front-door prompt test passes: opening sets leaf collision false; closing restores collision true.
- Active place: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`. Backup: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-7.rbxlx` (469,728 bytes; 412 instances).
- Physical mobile/touch traversal, target-device performance profiling, and target-device lighting review remain open. CoreGui PortalTeleportGUI / InspectAndBuy timeouts persist.
