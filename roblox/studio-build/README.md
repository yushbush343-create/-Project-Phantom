# Blackthorn House — Studio-authored source

These files are the tracked source for the Phase 2 Roblox environment built in the Rust Studio session.

## Contents

- `BlackthornHouseBuilder.lua` — ModuleScript source. Creates the six-area Blackthorn House, yard, props, lighting, outdoor spawn, and interaction anchors.
- `BlackthornHouseInteractions.server.lua` — server Script source for door toggles, closet hide/exit, respawn cleanup, and flashlight pickup.
- `BlackthornHouseAcceptance.lua` — Edit-mode assertions for the generated world and prompt setup.

## Studio placement

The current `default.project.json` maps ReplicatedStorage, ServerScriptService, ServerStorage, and StarterPlayerScripts. It does **not** map Workspace, so these Studio-authored sources are deliberately stored here and are not applied by File Sync.

For a fresh place:
1. Create a ModuleScript named `BlackthornHouseBuilder` under Workspace and paste the builder source.
2. In Studio Edit mode, run `require(workspace.BlackthornHouseBuilder).Build()` from the command bar or an authorized Luau execution tool.
3. Create a Script named `BlackthornHouseInteractions` under Workspace and paste the interaction source.
4. Run `BlackthornHouseAcceptance.lua` in Edit mode, then Play-test the server/client interactions.

The builder is repeatable but replaces `workspace.BlackthornHouse` each time it runs. Do not run it during Play. It also hides the default Baseplate beneath an authored grass ground part.

## Verified Studio snapshot — 2026-12-08

- Six readable areas: foyer, living room, kitchen/dining, hallway, bedroom, and utility/storage.
- 256 descendants under `workspace.BlackthornHouse`, including five interactive doors, a hiding closet, an outdoor flashlight station, and four front/rear gable infill wedges.
- Seven active ProximityPrompts: five doors, one hiding prompt, and one flashlight pickup.
- Door open/close, hide/exit, flashlight pickup, and respawn cleanup were exercised in Play mode.
- Play startup and Output error/warning checks were clean.
- Latest build: `Phase2-Blackthorn-RoofRepair-3`. Active project file: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup/share copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-RoofRepair.rbxlx` (346 total place instances).

## Not yet verified

- Full walk-through/collision coverage for every room and prop.
- Hands-on Android/mobile device interaction and performance.
- Flashlight beam activation in a real player session.
- Ghost hunt integration. The closet sets `PhantomHidden` and `PhantomSafe`; future ghost AI must honor these attributes.
- Publishing or DataStore persistence. No Roblox experience has been published.


## Roof geometry repair — 2026-12-08

- Added four oriented gable infills to close the front/rear triangular roof ends.
- Lowered wall/partition heights to meet the roof eaves, aligned fascia boards to the eave edges, widened the ridge cap, and revised door/window/shutter proportions.
- Edit-mode acceptance passed: 6 areas, 5 doors, 7 prompts, 4 gables, 2 fascia boards, and roofline alignment checks.
- Play smoke test launched but Roblox CoreGui built-in scripts timed out under editor/device load. No Blackthorn-specific Output errors were found. Post-repair interaction retest is still pending.
