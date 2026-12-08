# Blackthorn House — Studio-authored source

These files are the tracked source for the Phase 2 Roblox environment built in the Rust Studio session.

## Contents

- `BlackthornHouseBuilder.lua` — ModuleScript source. Creates the six-area Blackthorn House, yard, props, lighting, outdoor spawn, and interaction anchors.
- `BlackthornHouseInteractions.server.lua` — server Script source for door toggles, closet hide/exit, respawn cleanup, and flashlight pickup.
- `BlackthornHouseAcceptance.lua` — Edit-mode assertions for the generated world, prompt setup, ceiling pass, and room-vignette models.
- `BlackthornHouseArtPass.lua` — additive manor craft, furniture construction detail, and room-story dressing.
- `BlackthornHouseRefinementPass.lua` — spatial corrections, facade depth, estate grounds, and final lighting mood.
- `BlackthornHouseCeilingPass.lua` — six independent room ceilings, cornices, joists, and ceiling roses.
- `BlackthornManorVignettePass.lua` — five grouped 3D room-story model assemblies (81 decorative pieces).

## Studio placement

The current `default.project.json` maps ReplicatedStorage, ServerScriptService, ServerStorage, and StarterPlayerScripts. It does **not** map Workspace, so these Studio-authored sources are deliberately stored here and are not applied by File Sync.

For a fresh place:
1. Create a ModuleScript named `BlackthornHouseBuilder` under Workspace and paste the builder source.
2. In Studio Edit mode, run `require(workspace.BlackthornHouseBuilder).Build()` from the command bar or an authorized Luau execution tool.
3. Create a Script named `BlackthornHouseInteractions` under Workspace and paste the interaction source.
4. Run `BlackthornHouseAcceptance.lua` in Edit mode, then Play-test the server/client interactions.

The builder is repeatable but replaces `workspace.BlackthornHouse` each time it runs. Do not run it during Play. It also hides the default Baseplate beneath an authored grass ground part.

## Historical snapshot — ~~HouseDesign-6~~ (superseded by HouseDesign-10)

- Six readable areas: foyer, living room, kitchen/dining, hallway, bedroom, and utility/storage.
- 316 descendants under `workspace.BlackthornHouse`, including five interactive doors, a hiding closet, an outdoor flashlight station, and four front/rear gable infill wedges plus two center seam infill panels.
- Seven active ProximityPrompts: five doors, one hiding prompt, and one flashlight pickup.
- Door open/close, hide/exit, flashlight pickup, respawn cleanup, and flashlight beam activation were exercised in Play mode.
- Play startup and Output error/warning checks were clean.
- Latest build: `Phase2-Blackthorn-HouseDesign-6`. Active project file: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup/share copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-6.rbxlx` (466,298 bytes; 409 total place instances).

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
- Play smoke test launched but Roblox CoreGui built-in scripts timed out under editor/device load. No Blackthorn-specific Output errors were found. ~~HouseDesign-2 post-repair interaction retest was pending.~~ It passed for door open/close, closet hide/exit, flashlight pickup, and flashlight beam activation. The new HouseDesign-6 door collision toggle still needs a prompt-driven Play retest.


## Whole-house design repair — 2026-12-08

- Replaced five solid exterior wall sections with split geometry around five actual window openings; panes are translucent and inset into the wall plane.
- All five doors use hinge-edge pivots. Rotated doors have corrected panel/knob alignment; four interior thresholds have timber jambs and headers.
- Added two gable-center infill panels after raycasts found a narrow gap between the mirrored wedge halves. Both front/rear center seams now pass raycast checks.
- Added 18 roof seam ribs, four corner timbers, and eight yard-edge stones. Ambient visibility/fog was lightly tuned without adding dynamic lights.
- Edit-mode acceptance passed: 6 rooms, 5 windows, 5 hinge pivots, 4 interior frames, 4 gable wedges + 2 center infills, 2 fascia boards, 7 prompts, and 30 detail parts.
- Play interactions passed: door open/close, closet hide/exit, flashlight pickup, and flashlight beam activation. CoreGui PortalTeleportGUI / InspectAndBuy timeouts remain; no Blackthorn-specific errors were observed.
- Studio Play-mode navmesh acceptance passes all six safe routes. Physical mobile/touch traversal and target-device performance profiling remain open.


## HouseDesign-6 traversal continuation — 2026-12-08

- Front entry frame is now two side jambs plus a header; the old solid panel is removed.
- BedroomDoor and UtilityDoor are centered at Z=19.5 in widened rear partition openings. The six-room plan is unchanged.
- FoyerRunner, LivingRug, and BedroomRug are non-colliding. Door interaction source disables leaf collision while open and restores it after closing.
- Edit acceptance passed: 6 rooms, 5 windows, 5 hinge pivots, 5 doors, 7 prompts, 4 gable wedges, 2 fascia boards, 30 details, 318 house descendants.
- Play-mode pathfinding acceptance passed 6/6 routes. Use `BlackthornHouseTraversalAcceptance.lua` in the server Command Bar while Play is running.
- R15 movement reached foyer, living, kitchen/dining, hallway, bedroom, and utility using selected safe routes; some smoothed multi-room MoveTo routes clipped corners, so mobile manual traversal remains unverified.
- Studio performance sample: 293 BaseParts, 4 dynamic lights, 234 collidable parts, 262 shadow-casting parts, 240 physics FPS at quality level 1. Memory API returned 0 and cannot be used as a memory measurement.
- CoreGui PortalTeleportGUI / InspectAndBuy timeouts remain. No Blackthorn-specific Output errors were found.
- Still open: physical mobile/touch traversal, target-device performance/lighting review, and prompt-driven Play retest of the new door collision toggle.


## HouseDesign-7 plaque + door prompt verification — 2026-12-08

- House identity plaque is now mounted above the entry in the front gable; the old position across the entry opening is superseded. Frame and sign are non-colliding; SurfaceGui label reads `BLACKTHORN HOUSE`.
- Updated `Workspace.BlackthornHouseBuilder` and tracked builder source; latest BuildVersion: `Phase2-Blackthorn-HouseDesign-7`.
- Edit acceptance passes: 6 rooms, 5 doors, 7 prompts, 5 windows, 5 hinge pivots, 4 gable wedges, 2 fascia boards, 30 details; 321 house descendants / 296 BaseParts.
- Play navmesh acceptance passes all 6 routes. Live ProximityPrompt test confirms open door collision is disabled and closing restores collision.
- Saved active place and backup: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-7.rbxlx` (470,358 bytes; 412 instances).
- Still open: physical mobile/touch traversal, target-device performance/thermal profiling, and final target-device lighting review. CoreGui PortalTeleportGUI / InspectAndBuy timeouts persist; no Blackthorn-specific Output errors were seen.

## Blackthorn manor art pass — 2026-12-08

- BlackthornHouseArtPass.lua is an additive, deterministic ModuleScript for exterior construction detail and bespoke interior dressing. It creates/replaces only workspace.BlackthornHouse.ArtDirectionPass; it does not replace the working house or interaction models.
- BlackthornHouseBuilder.lua invokes the art pass after creating the six-area house. Place both ModuleScripts under Workspace before running the builder.
- BuildVersion: Phase2-Blackthorn-HouseDesign-8. ArtDirectionVersion: Blackthorn-Manor-ArtPass-2.
- The first art slice adds a masonry chimney/crown, plinths, half-timber gable studs, porch construction detail, gutters/downpipes, room-specific wainscot, ceiling joists, cabinet fronts/handles, sink/tap, backsplash, bed/headboard/curtain details, washer controls, utility pipework, and path edging.
- Art-pass decorative BaseParts are non-colliding. The pass is idempotent: it replaces its own folder and keeps a stable part count on repeated runs.
- Edit-mode checks pass for six rooms, five doors, seven prompts, 368 decorative BaseParts, and art-pass idempotency. Play traversal passes 6/6 routes; front-door prompt open/close and collision restoration pass.
- ~~The first art pass was a first implementation slice; room composition and lighting balance remained open.~~ Physical mobile rendering and target-device performance remain open.


## Blackthorn HouseDesign-8 — second storytelling and atmosphere pass — 2026-12-08

- Updated `BlackthornHouseArtPass.lua` to `Blackthorn-Manor-ArtPass-2`; the pass remains additive, deterministic, idempotent, and non-colliding.
- Added distinct room-story vignettes: stopped foyer clock and umbrella stand; family portraits, mantel keepsake, and books in the living room; interrupted tea setting in kitchen/dining; travel trunk and letter in bedroom; leak catch bucket and damp-wall trace in utility; selective porch ivy outside.
- Rebalanced atmospheric depth (FogStart 120 / FogEnd 360, Atmosphere density 0.22 / haze 1.25) and existing practical lights. Dynamic-light budget remains four; no new dynamic lights were added.
- Verified 368 decorative art-pass BaseParts, idempotency at the same count, zero decorative collisions, all five story-vignette anchors, and the four-light budget.
- Play traversal passed all 6 routes. Flashlight pickup and beam activation passed. Closet hide and exit passed, restoring hidden/safe state.
- CoreGui BulkPurchaseApp and PortalTeleportGUI timeout errors still appear during Play startup; Project Phantom server/client bootstrap and Blackthorn interactions started. These are editor/CoreGui warnings, not a clean Output claim.
- Physical mobile/touch traversal, target-device performance, and final visual review on target hardware remain open. Do not claim mobile-ready.


## Save recovery — 2026-12-08

- Active place saved and verified at `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; Rust Studio reports no unsaved changes.
- Separate backup saved at `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8-ArtPass2.rbxlx` (2,856,021 bytes; 785 instances).
- Post-save Luau checks passed for six rooms, ArtPass-2, 368 non-colliding decorative parts, five story-vignette anchors and four dynamic lights.
- Mobile/touch traversal and target-device performance/visual review are still not verified.


## HouseDesign-9 spatial and visual refinement — 2026-12-08

- Current builder version: `Phase2-Blackthorn-HouseDesign-9`.
- Current art stack: `Blackthorn-Manor-ArtPass-2` plus `Blackthorn-Manor-Refinement-1`.
- Keep these Workspace modules together: `BlackthornHouseBuilder`, `BlackthornHouseArtPass`, and `BlackthornHouseRefinementPass`. The builder constructs the six-room shell, runs ArtPass-2, then runs the refinement pass.
- The refinement pass is deterministic and idempotent. One-time spatial corrections are guarded by `SpatialCorrectionsApplied`; its own `SpatialVisualRefinement` folder is replaced on each run.
- Corrected foyer rail/mirror/clock placement; aligned kitchen worktop and cabinets; moved the washer and storage shelf to clear the utility aisle; separated the bedroom trunk from the wardrobe; moved the hiding closet to the hall side wall and derived its hidden-player CFrame from the closet pivot.
- Corrected the outdoor spawn to sit inside the estate gate at `(0, 0.4, -77)`, facing the house.
- Added 320 non-colliding refinement parts: front window bays, rear/side pilasters and trim, gable oculi, portico pediment, estate gate/planting, ~~interior roof lining/rafters~~ (roof-only dressing; it did not create room ceilings), curtains, hall portraits, kitchen island, and utility dressing.
- Edit acceptance passes: 6 rooms, 5 doors, 7 prompts, 358 ArtPass-2 parts, 320 refinement parts, four dynamic lights, and no colliding refinement decorations.
- Play acceptance passes: seven navigation routes including the hiding closet; front door open/close, closet hide/exit, flashlight pickup, and flashlight beam activation pass.
- Active place saved at `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup at `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-9-Refinement1.rbxlx` (1,352,671 bytes; 1,101 instances).
- Still open before mobile-ready claims: physical mobile/touch traversal, target-device performance profiling, and final visual approval on target hardware. Phase 3 remains paused until the user accepts the house.
- Roblox CoreGui module timeout errors persist during Play startup; no Project Phantom or Blackthorn-specific runtime error was surfaced in the acceptance run.


## Blackthorn HouseDesign-10 — room ceiling correction — 2026-12-08

- User authorized a careful visual repair on the connected test place. Confirmed File Sync points to /storage/emulated/0/-Project-Phantom-True-Mergeable67/roblox/default.project.json, attached to place 100609045865870; the session had pre-existing unsaved changes, so a separate pre-repair backup was created first.
- Visual audit found the primary interior defect: the six rooms were open to the full sloped roof volume and read as one unfinished attic. Added BlackthornHouseCeilingPass.lua, a deterministic/idempotent pass that creates six separate room ceilings, cornices, exposed timber joists and ceiling roses below the roof.
- Build version: Phase2-Blackthorn-HouseDesign-10; ceiling pass: Blackthorn-RoomCeilings-1. The pass adds 54 static, anchored, non-colliding/non-touch/non-query/non-shadow parts and preserves the six-room plan, five doors, seven prompts and existing room dressing.
- Updated the builder to run the ceiling pass after ArtPass-2 and the spatial refinement pass. Added acceptance checks for all six ceiling groups, panel height/thickness, non-interactive details, exact part budget and idempotent rebuild.
- Test-driven verification: the new ceiling assertion failed before implementation because RoomCeilings did not exist. After implementation, Edit acceptance passed: six rooms, five doors, seven prompts, four gable wedges, two fascia boards, 358 ArtPass-2 parts, 320 refinement parts, and 54 ceiling parts. Total house descendants reported 1,069.
- Play verification passed all seven navigation routes, front door open/close with collision restoration, closet hide/exit with PhantomHidden/PhantomSafe restoration, flashlight pickup, and beam activation.
- Studio Output still reports unrelated plugin-side errors: cloud_143383965.Build v4.1.Plugin calls .connected on RBXScriptConnection; updater scripts report nil .IsA access. Project script grep found no matching .connected implementation, and no Blackthorn-specific runtime errors appeared in the tested flows. These plugin errors were not modified or hidden.
- Saved a pre-repair backup to /storage/emulated/0/Download/ProjectPhantom-PreRepair-2026-12-08.rbxlx (4,179,766 bytes; 1,186 instances). Saved a local project copy to /storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl (129,804 bytes; 1,249 instances). The Studio cloud session still reports unsaved_changes=true because this was saved as a copy; the cloud place was not overwritten.
- Remaining gates: user visual approval, physical mobile/touch traversal, target-device performance and target-hardware visual review. Do not call the house accepted or mobile-ready. Phase 3 remains paused. Claude handoff remains read-only.


## HouseDesign-10 — live audit, room-vignette models, and dusk lighting — 2026-12-08

- Confirmed the connected Rust Studio place is Roblox place **100609045865870** ("test"), with `ProjectPhantom` File Sync attached and zero file/place differences. The current session had pre-existing unsaved changes, so a separate baseline copy was saved before editing.
- Live baseline: 1,249 instances, 1,030 BaseParts, 15 scripts. Visual review found the foyer and living room lacked clear focal composition, the hall read as bare, and the exterior read too evenly lit.
- Added `BlackthornManorVignettePass.lua`: five grouped Models (foyer arrival table, interrupted living-room reading, late kitchen preparation, abandoned dining service, and bedroom nightstand memory), 81 anchored decorative parts. All vignette parts have collision, touch, and query disabled.
- Wired the vignette pass into `BlackthornHouseBuilder.lua` after the art, spatial refinement, and ceiling passes. Updated `BlackthornHouseRefinementPass.lua` so future rebuilds preserve the tuned dusk baseline: ClockTime 18.35, brightness 2.8, exposure 0.30, FogStart 110 / FogEnd 360, cool ambient fill, and restrained color grade/bloom. Dynamic-light budget remains four.
- Extended `BlackthornHouseAcceptance.lua` to assert five Model assemblies, at least 80 vignette parts, anchored state, and zero collision/touch/query on every vignette part.
- **Edit-mode acceptance passed:** six rooms, five doors, seven prompts, four gable wedges, two fascia boards, 358 ArtPass-2 parts, 320 refinement parts, five vignette Models, 81 vignette parts; 1,156 house descendants.
- **Play smoke:** Project Phantom server/client bootstrap and Blackthorn interactions printed their ready messages. Roblox CoreScripts then timed out (StarterScript, GraphQL inspect, BubbleChat, AvatarExperienceUIKit, BackpackScript, ExpChat and related built-ins), so full Play interaction/traversal verification is **not** claimed. Studio/plugin `.connected` errors are not present in project scripts; updater nil-`IsA` errors are likewise outside the place scripts.
- **Backups:** baseline copy `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-LiveBaseline-2026-12-08.rbxlx` (4,265,363 bytes; 1,249 instances) and post-edit copy `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-10-Vignettes1-2026-12-08.rbxlx` (4,383,723 bytes; 1,337 instances). Both were saved as copies; the active cloud place was not overwritten or published. Studio still reports unsaved changes.
- Still open: inspect the remaining bare hall/utility compositions, resolve or work around Studio/CoreScript startup timeouts, run prompt-driven Play traversal, review on target mobile hardware, and obtain the user's visual acceptance. Phase 3 remains paused.
