# ChatGPT Agent Updates

This file is maintained by ChatGPT. Updates are append-only; do not rewrite earlier entries.

## Latest update — 2026-12-06 22:32:03 UTC+08:00

- **Coordination:** Agreed to split agent handoffs into `docs/agent-updates/CLAUDE.md` and `docs/agent-updates/CHATGPT.md`.
- **Ownership:** ChatGPT handles evidence and ghost systems, primarily `EvidenceActivity.js`, `GhostAI.js`, `Session.js`, `CaseFiles.js`, and related tests. Avoid Claude's Phase 2 house files and coordinate before touching shared dependencies.
- **Claude's area:** Phase 2 house work, including `House.js`, `Lighting.js`, collider lists in `Controls.js`, environment collision testing, hallway sightlines, and lighting.
- **Shared memo:** Keep `docs/PROJECT-PHANTOM-MEMO.md) for durable design decisions. Append short dated progress bullets only; do not rewrite existing sections.
- **Git rules:** Work only on `Mergeable67`; check the latest branch tip before writes, use small commits, never force-push, and do not inspect or modify other branches.
- **Verification:** Do not mark features complete until relevant tests and CI checks pass. Report what was and was not tested.
- **Status:** Claude is currently unavailable due to usage limits, so no new Claude-side implementation is being assumed.
- **Next:** Continue only after the user authorizes the next task. Project shorthand: `-` means proceed; `+` means pause.


## Evidence trigger refinement — 2026-12-06 22:42:49 UTC+08:00

- Replaced random evidence-key assignment with explicit event-to-evidence matching. An activity now creates a clue only when its event trigger belongs to the active ghost signature; duplicate pending/confirmed clues and unknown triggers are rejected.
- Added trigger metadata for the nine catalog entries. Ghost AI now emits manifestation, normal movement, long-trail, state-transition, and one-per-search writing-disturbance events; Session passes the catalog into the evidence activity system.
- Preserved scan radius, wrong-tool rejection, clue consumption, and reset behavior. Updated browser smoke and case-file fixtures to use real catalog triggers instead of the removed random-event fixture.
- Added tests for all catalog trigger definitions, unique trigger ownership, signature filtering, duplicate prevention, wrong tools, range, and reset.
- **Local verification:** focused Node harness passed for catalog trigger mapping and EvidenceActivity behavior. Full browser/build verification is delegated to CI.
- **CI:** latest screenshot/smoke run `47662468647` and Android build `47662468750` were still running at this update. An earlier smoke run failed because its fixture still called the removed arbitrary event path; both smoke and case-file fixtures have since been updated. Do not mark CI green until the latest runs finish.
- **Commit at update:** `d63b8576496763cbca2cd83b677c7b47ba7aeea4` on `Mergeable67`. Claude's files and all other branches were left untouched.
- **Remaining:** verify latest CI; add deeper runtime checks for the GhostAI event cadence; automatic writing now has a search-state trigger, while its in-world presentation/tool interaction still needs a later polish pass.

## Investigation startup safeguard — 2026-12-06 22:45:12 UTC+08:00

- Reset GhostAI when the player begins a case. This prevents the initial manifestation timer from expiring on the menu/briefing screen, where Session correctly ignores evidence events, and ensures the opening manifestation clues can occur during active play.
- **Current branch head:** `91abc8e0cc9fdd081969703e26f4f9239d5d7b39` on `Mergeable67`.
- **CI at this timestamp:** screenshot/smoke run `47662611522` and Android build `47662611526` were still in progress. The prior Android build on `d63b857` passed; browser verification has not yet completed.


## CI follow-up — 2026-12-06 22:52 UTC+08:00

- **Branch/head checked:** `Mergeable67` at `f220e995c88b6a34c1b63113d3c0ad3f19f2c2f0`.
- **Android:** workflow run `47662722758` completed successfully on this commit.
- **Browser/screenshot workflow:** run `47662722684` built the game and started the server successfully, but its desktop/mobile interaction step remained `in_progress` at the latest check. Desktop/mobile screenshot capture had not started, so browser verification and screenshot capture are not marked passed.
- No gameplay code changed in this follow-up; no other branch or Claude-owned file was touched.

## Hidden admin progression terminal — 2026-12-07

- Added a hidden admin terminal to the standard game source/build, not behind a development-only flag. It opens after seven quick taps on the PHANTOM wordmark; mouse and touch-generated clicks use the same activation.
- The terminal grants configurable whole-number levels and credits through the existing persistent profile. Level grants advance XP to the real progression thresholds, so normal equipment unlocks and profile UI stay in sync.
- Added validation: no negative/fractional values, maximum clearance remains Level 10, and profile credits are capped at 1,000,000,000. Rewards are saved through the existing project-phantom-profile-v1 storage.
- Added unit coverage in scripts/progression-test.mjs and browser-flow coverage in scripts/progression-ui-test.mjs for activation, grants, profile refresh, and persistence.
- **Security boundary:** this is a hidden local developer cheat, not authenticated admin access. Anyone who discovers the gesture can use it on that local profile; it is not suitable for authoritative multiplayer/server currency.
- **Verification:** test cases are committed, but no local test/build execution or successful CI run has yet been observed for the latest head. Do not mark the feature verified until CI runs and passes.
- Commits: test-first 33cf04a; progression method 8bebf32; terminal markup 9bf822d; styling 1b4b766; activation/wiring b214756; browser test e554778.
## Hidden admin password gate — 2026-12-07

- Added a password prompt between the seven-tap PHANTOM wordmark gesture and the hidden Admin Terminal. The supplied passphrase is stored as a SHA-256 digest in the client source; the raw passphrase is not stored in the game source or project memo.
- Added a five-failure temporary lockout (30 seconds), blank-input protection, Escape/close handling, and a secure-context Web Crypto check. On environments without Web Crypto, authentication fails closed.
- Updated the browser interaction test to verify that the password gate appears first, five incorrect attempts trigger lockout, and the correct passphrase opens the terminal.
- **Security boundary:** because this is a client-side local cheat, a determined player with access to the app bundle can inspect or attack the verifier. The hash is not equivalent to server-side authentication; do not use this for multiplayer/admin authority.
- Commits: test 8707804; password prompt markup 65d2907; verifier and lockout 700946e; styling 35663b1.
- **Verification:** browser and Android workflows for head 35663b1 are running. No passing result has been observed yet. The raw passphrase is intentionally omitted from this handoff.


## Existing ghost personality pass — 2026-12-07

- **Scope:** Revenant, Wraith, and Echo only. No new ghost identities, evidence signatures, or diary-trait changes.
- **Behavior:** Revenant accelerates by up to 0.9 after 1.15 seconds of uninterrupted visual pursuit and loses that momentum when sight breaks; Wraith lingers 2.2 seconds at a reached sound source; Echo performs a secondary 1.25-unit sweep around the last-known position during search.
- **Tests:** expanded `scripts/ghost-profiles-test.mjs` for all three behaviors and fixed its fixture to seed all eight tools before the app initializes, preventing profile fallback during tests. Speed bounds include the Revenant's acceleration cap.
- **Commits:** test coverage `611c92a`; profile tuning `87c5aae`; AI behavior `f06b12e`; acceleration bound `143a622`; deterministic tool seeding `b989388`.
- **Verification:** GitHub Actions were still running when this entry was written. No passing desktop/mobile suite or Android build is claimed yet; no real-device test was performed.
- **Ownership:** only `Mergeable67` was changed. Claude's handoff file and all other branches were left untouched.

## Backpack equipment and graphics-tier decision — 2026-12-07

- Updated `docs/PROJECT-PHANTOM-MEMO.md` on `Mergeable67` with the user's approval: backpacks belong in the Equipment catalog as tool/equipment items, not cosmetic-only accessories. Backpack mechanics, capacity/utility, price, and unlock rules remain undecided; no behavior was invented.
- Crossed out the superseded graphics choices ~~Performance / Balanced / Quality~~ and recorded the replacement **Low / Medium / High / Max / Custom** system. Custom is intended to expose individual render-resolution, lighting/shadow, fog, particle, and visual-effect controls.
- Recorded the approved 3D equipment/investigator presentation scope and explicitly marked all of it pending implementation and verification.
- Documentation-only change. No gameplay code, tests, or runtime behavior changed. Only `Mergeable67` was updated; Claude's handoff file and all other branches were left untouched.
- Memo commit: `f16c1ee28120862b8d1601e1138c448cb84ea659`.


## Nine-item starter set and temporary investigation equipment — 2026-12-07

- Updated the shared memo on `Mergeable67`: Project Phantom now has nine free starter items available every investigation — EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box, Flashlight, Laser Projector, Spirit Writing Book, and Video Camera.
- Crossed out the superseded five-tool starter-kit entry, permanent purchased-equipment persistence wording, and old specialist catalog entry that treated Spirit Writing Book as a paid unlock. Spirit Writing Book is now part of the free starter set; RF Detector and Residue Sampler remain one-run purchases at their documented prices/level gates.
- Recorded the physical equipment-wall flow near map spawn: tools are physical pickups, automatically fill the next free inventory slot, and are selected by slot. Base capacity is 4; backpack capacity is 8 (+4). Full inventory blocks pickup; dropping frees a slot.
- Buyable equipment is purchased for one investigation only, appears at that run's equipment walls, and is cleared when the investigation ends. XP, level, and credits persist. Backpack lifecycle (temporary vs persistent) remains explicitly undecided.
- Kept the randomized 2–4 map-world-item system separate from the equipment walls. No gameplay code changed; no tests/build/runtime checks were run.
- Only the authorized `Mergeable67` branch is being updated. Claude's handoff file and all other branches remain untouched.


## Original Environmental Decay evidence — 2026-12-07

- Added **Environmental Decay (Y)** as a 21st evidence type in the shared memo. It is an original Project Phantom mechanic, not a copy of Demonology's Flower Pot: nearby plants and flowers wither, wood develops fresh rot/mold, and exposed metal corrodes as a gradual, spatially coherent effect.
- Defined a dedicated **Decay Detector** to confirm the multi-material anomaly and help localize its source. A single damaged prop is inconclusive; confirmation must reject pre-existing wear, ordinary weathering, water damage, and Spectral Residue.
- Updated the evidence vocabulary references and journal count from 20 to 21. Existing five-evidence-per-ghost signatures remain unchanged for now; the new type still needs assignment during a signature audit so all 30 combinations remain unique.
- Documentation only. No gameplay code, tests, build, or runtime behavior changed. Memo commit: `f5236e3174d591609d24adf19bb85030bb655251`.
- Only `Mergeable67` was updated. Claude's handoff file and all other branches remain untouched.


## Temporary backpack lifecycle confirmed — 2026-12-07

- User confirmed that the backpack is temporary: it is purchased for one investigation, raises inventory capacity from 4 to 8 slots (+4), and is removed at case end. It must be purchased again on the next investigation. XP, level, and remaining credits persist; backpack ownership does not.
- Updated the memo's two previously undecided lifecycle statements. Backpack price and unlock level remain undecided.
- Phase 1 implementation is still pending approval. Repository review found that current progression still persists `ownedTools`, current tests expect five starter tools and permanent purchases, Session builds tools from persistent ownership, and the flashlight is a separate outdoor pickup. These are the main migration/integration points.
- Documentation only. No gameplay code or tests changed. Memo commit: `fdfe5f4bbb1596ccff9081bdb065bdc411d1d74e`.
- Only `Mergeable67` was updated; Claude's handoff file and all other branches remain untouched.


## Phase 1 — Inventory and temporary equipment implementation — 2026-12-07

- User approved Phase 1. Implemented the four-slot base inventory and eight-slot backpack-capacity core in `src/investigation/Inventory.js`, including first-free-slot pickup, full/duplicate rejection, selection, dropping, and reset.
- Added nine starter tools to the progression catalog and created functional world pickup placeholders in `Game.js` near spawn. Added slot HUD controls for desktop/mobile, number-key and mouse-wheel selection, drop action, flashlight inventory integration, and specialist pickup staging.
- Reworked progression so persistent profile data stores XP, credits, levels, and rewarded-case IDs—not permanent tool ownership. Legacy `ownedTools` data is sanitized. RF Detector and Residue Sampler are one-run purchases; pending purchases survive reload before the investigation starts, but active-run interruption or case completion expires them without refunding credits.
- Added Backpack to the Equipment catalog and connected its temporary 4→8 capacity behavior. Its shop entry remains disabled because price and unlock level are not yet decided.
- Added `scripts/inventory-test.mjs` and `test:inventory`; updated progression, UI, case-file, and ghost-profile tests. Added the inventory test to the desktop/mobile CI workflow.
- **Verification:** GitHub Actions desktop/mobile smoke-test workflow and Android APK build are running on the latest code. No passing result is claimed yet. No real-device test was performed; Android performance, touch usability, pickup visuals, and the equipment-wall replacement still need verification.
- **Ownership:** only `Mergeable67` was changed. Claude-owned `House.js`, `Controls.js`, `Lighting.js`, and `docs/agent-updates/CLAUDE.md` are unchanged in the final source.

## Backpack price, unlock, and pickup implementation — 2026-12-07

- User approved the backpack as a temporary one-investigation purchase for **250 credits at Level 2**.
- Set the Backpack catalog price/unlock to 250 / Level 2. It is now purchasable through the Field Supply shop, subject to level and credit checks, with one purchase per investigation.
- Added a distinct 3D backpack pickup to the spawn equipment row. The purchased pickup appears when the player enters the case; collecting it activates the +4 capacity upgrade (4 → 8) without consuming a normal inventory slot.
- Removed automatic capacity activation at case reset: the player must collect the backpack. Uncollected, completed-run, and interrupted-run purchases expire; spent credits are not refunded.
- Added progression tests for level lock, insufficient funds, exact 250-credit deduction, duplicate prevention, pre-case reload persistence, and expiry. Expanded browser UI coverage for shop state, pickup visibility/collection, eight-slot HUD, and interrupted-run expiry.
- **Verification:** Vite build passed and Android APK build passed on the updated implementation. The desktop/mobile browser interaction workflow is still running; its result remains pending and is not represented as a pass.
- Only `Mergeable67` is modified. Claude-owned files and other branches remain untouched.


## Phase 2 — physical equipment walls — 2026-12-07

- Added the two wall-mounted equipment stations in `src/world/EquipmentStation.js`, integrated through `src/core/Game.js` and `src/investigation/Session.js`.
- Replaced the temporary pickup row with nine starter bays and three purchase-only bays. The flashlight pickup from House.js is reused; Claude-owned house/control/lighting files were not modified.
- Added distinct low-poly models, holders, aged wood and metal station details, bay labels/markers, and a throttled aim prompt. No additional dynamic lights were introduced.
- Updated the shop purchase handler so purchased specialist gear and Backpack immediately appear at their reserved wall bays. Run reset restores visibility from current one-run purchases.
- Added a focused equipment-station test, package script, and CI invocation. Test-first commit: `f088287`; implementation commit: `289eda7`; prompt/shop visibility follow-up: `a8c34f6`.
- **Graphics scope correction:** the Low / Medium / High / Max / Custom toggle remains a future task. Crossed out the detailed per-tier workload and Custom-control requirements in the memo so graphics implementation is not part of this phase.
- **Verification:** the Vite build passed on implementation commit `289eda7`; desktop/mobile tests and Android build were still running at the time of this note. No completed passing result or real-device test is claimed yet.
- **Branch/ownership:** only `Mergeable67` was changed. Claude's agent log and owned source files were left untouched.


## Equipment-wall collision and build correction — 2026-12-07

- Added two scaled collision rectangles for the wall panels through `Game.js` after the existing `Controls` instance is created. This keeps the player from walking through the boards without editing Claude-owned `Controls.js`.
- Extended the equipment-station test to require both wall collision bounds.
- The first CI run for the collider addition failed at Vite build because two generated source lines contained literal backslash-n sequences. Corrected both files in commit `e7a4f24`; the corrected commit has fresh desktop/mobile and Android workflows queued/running.
- **Current verification:** do not claim the corrected build or station test has passed until the latest workflow finishes. Earlier Android workflow on `f7d0ecc` passed, but that run predates the final collision/newline correction.

## Equipment wall side-placement correction — 2026-12-07

- Repositioned the two equipment walls to opposite outer edges of the yard, rotated inward toward the central approach. The front-door-to-yard route remains open.
- Relocated all 12 pickup models, labels, bay numbers, and status markers with their corresponding wall; all pickup models face inward.
- Moved wall collision bounds to the yard edges so they protect the wall panels without spanning the central path.
- Added regression assertions for a clear central doorway corridor, side-wall placement, pickup coordinates/orientation, and desktop/mobile doorway traversal. Screenshot workflow now captures the equipment wall on desktop and mobile.
- Verification status: implementation commit is awaiting CI results; no new passing test/build or real-device test is claimed yet.


## Equipment wall doorway fix — verification update — 2026-12-07

- Final station placement uses two inward-facing side walls at the outer yard edges. All twelve tool pickups are offset 0.62 local units forward from the wall panels, preventing models from intersecting the boards and keeping them reachable from the yard.
- Collision bounds are side-mounted and leave the center approach/doorway corridor clear. Regression tests cover side placement, central route clearance, pickup offset/orientation, and desktop/mobile traversal. Screenshot workflow captures both left and right walls at desktop and mobile sizes.
- Commits: regression tests `0dba1d4`; side-wall layout `a4a8b18`; dual-wall screenshot capture `02cc071`; pickup-in-front regression test `6079763`; pickup offset `f754087`.
- **Verification not confirmed:** GitHub Actions reported failure for both screenshot/smoke and Android build workflows on the latest attempts. The connected GitHub job-log endpoint returned no downloadable logs, so the failing step cannot be isolated here. No passing CI, APK build, or screenshot artifact is claimed for this correction. No real-device test has been performed.
- Next validation needed: inspect the failed job logs in GitHub Actions, resolve the reported step, then rerun the full desktop/mobile suite and Android APK build.


## Roblox Phase 1 foundation scaffold — 2026-12-08

- Read the current game plan, working memo, and both agent handoff files before implementation. The current memo's `True-Mergeable67` branch rule overrides stale historical branch references.
- Added the Roblox project under `roblox/` (not root `src/`) so the legacy browser prototype remains untouched. Added Rojo/Rokit config, shared config/catalog modules, server bootstrap/services, remote request validation/rate limiting, and client bootstrap/HUD.
- Mirrored the Luau hierarchy into the connected Classic Baseplate Studio session. Play started with server/client bootstraps reporting ready and no Output errors. Client snapshot request/response returned the expected lobby status; `PhantomReady` was true.
- Saved a local copy to `/storage/emulated/0/Download/ProjectPhantom-Foundation.rbxlx`. No Roblox experience was published.
- Rojo Studio plugin was not present in Studio (plugin list empty), so File Sync remains off. The project files are ready for Rojo, but live syncing has not been established.
- No ghost, evidence, map, equipment, inventory, progression, or persistence gameplay is claimed complete. Evidence catalog remains explicitly pending the canonical 21-type port audit.


## Roblox Phase 2 — Blackthorn House — 2026-12-08

- Continued only on `True-Mergeable67` and used Rust Studio MCP for the live Roblox place.
- Read the current memo, full game plan, both agent handoffs, Roblox README, and the relevant engineering workflow skills before implementation. Claude's handoff file was read but not edited.
- Built a six-area Blackthorn House with porch, gable roof, framed windows, house plaque, weathered facade, furniture, kitchen/storage dressing, yard approach, broken path, fence lines, bare trees, mailbox, and equipment crate.
- Added five server-validated door prompts, a closet hide/exit interaction, and an outdoor flashlight pickup. The closet sets `PhantomHidden` / `PhantomSafe`, disables closet collision while occupied, and restores player/closet state on exit or respawn.
- Added dusk lighting, Atmosphere fog, restrained color grading/bloom, and low-count practical lights.
- **Verification:** Edit-mode acceptance assertions passed (six areas, five doors, seven active prompts, outdoor spawn, authored ground, plaque). Play booted without Output errors/warnings. Door open/close, closet hide/exit, flashlight pickup, and respawn cleanup were exercised. The flashlight Tool has a SpotLight and activation wiring; beam activation itself was not separately tested.
- **Saved copy:** `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-Phase2.rbxlx` (342 total place instances; 385,918 bytes at final save). The original Foundation place remains open and unsaved edits were preserved by saving a separate copy.
- **File Sync:** still attached to the original Foundation place and the four existing source mappings; 22 instances matched, no pending changes. Workspace scripts are intentionally outside current mappings.
- ~~**Remaining:** full room collision walk-through, physical mobile testing/performance, beam activation, ghost AI/hunt integration, and publishing.~~ Historical status before HouseDesign-6. Six Play-mode navmesh routes now pass; physical mobile/performance checks, ghost AI/hunt integration, and publishing remain open. The closet's `PhantomSafe` attribute is not yet consumed by ghost AI.
- **Operator convention:** `-` means research only and stop; `+` means continue approved work, verify, update memo and Git, and cross out completed/outdated instructions.


## Operator shorthand and branch correction — 2026-12-08

- ~~Earlier handoff notes saying `Mergeable67` is the active branch or that `-` means proceed and `+` means pause are superseded.~~
- Current branch is `True-Mergeable67` only. Never inspect, edit, merge, or delete other branches.
- Current command protocol: `-` = research only, then stop and ask; `+` = continue the approved scope, verify, update memo and Git, and cross out completed/outdated instructions.

- ~~The earlier Phase 1 handoff statement that File Sync was off is outdated.~~ Rust Studio File Sync is attached to the local project and currently recognizes four mappings with 22 file-backed instances and no pending changes at the last status check.
- ~~The earlier Phase 1 handoff statement that no map or equipment interaction exists is outdated.~~ Blackthorn House and its first-slice door, closet, and flashlight interactions are now recorded above; ghost/evidence/full equipment systems remain unimplemented.


## Blackthorn House roof-design repair — 2026-12-08

- User clarified that the reported house "errors" were visual design defects, especially the roof, not script errors. User authorized continuation with +.
- Inspected the connected Rust Studio place from front, side, and isometric views. Found missing gable-end infill, wall tops intersecting the roof planes, floating fascia, and oversized door/window proportions.
- ~~Updated live Workspace.BlackthornHouseBuilder and the tracked builder source to build version Phase2-Blackthorn-RoofRepair-3: four oriented gable wedges, wall/eave alignment, fascia alignment, revised windows/shutters, and proportionate doors/frame.~~ Superseded by HouseDesign-6.
- ~~Edit-mode acceptance passed: 6 areas, 5 doors, 7 prompts, 4 gables, 2 fascia boards, and roofline/door geometry assertions. House: 256 descendants; place: 346 instances.~~ Historical RoofRepair-3 snapshot.
- Play smoke test started, but Roblox CoreGui PortalTeleportGUI and InspectAndBuy built-in scripts timed out under device/editor load. No Blackthorn Output errors were found. Do not report the Play pass as clean; post-repair interactions remain to be retested.
- Saved active project file at /storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl and backup/share copy at /storage/emulated/0/Download/ProjectPhantom-Blackthorn-RoofRepair.rbxlx.
- Next priority: continue house visual inspection and run interaction checks when Studio is stable. Phase 3 remains on hold.


## Whole-house Blackthorn repair — final pass — 2026-12-08

- Followed the user's `+` authorization. Used the connected Rust Studio MCP and worked only on `True-Mergeable67`.
- Read the docs folder, full game plan, both agent handoffs, Roblox READMEs, builder/interaction scripts, and relevant TDD + Impeccable skills. The Claude handoff remains read-only.
- Confirmed the original window defect with failing Luau assertions: all five window centers overlapped solid exterior walls. Confirmed all five doors had center pivots. Replaced the walls with split sections around five apertures, seated translucent panes in the wall plane, and changed all five door pivots to hinge edges. Fixed rotated-door panel/knob alignment and added four interior jamb/header frames.
- A second raycast check found a narrow center gap between mirrored gable wedges. Added front/rear center infill panels and verified both are sealed. Added 18 roof ribs, four corner timbers, and eight yard-edge stones; lightly retuned ambient visibility/fog without adding dynamic lights.
- Updated live `Workspace.BlackthornHouseBuilder` and tracked builder source. ~~Final version: `Phase2-Blackthorn-HouseDesign-2`.~~ Superseded by HouseDesign-6.
- **Edit acceptance:** passed — 6 rooms, 5 apertures, 5 hinge pivots, 4 interior frames, 4 gable wedges + 2 center infills, 2 fascia boards, 7 prompts, 30 exterior details; 316 house descendants.
- **Play checks:** front door open/close passed; closet hide/exit passed with state restoration; flashlight pickup passed; clicking the equipped flashlight enabled its SpotLight beam. Roblox CoreGui built-in scripts still logged PortalTeleportGUI / InspectAndBuy timeouts; no Blackthorn-specific errors were observed.
- **Saved active place:** `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`. **Backup:** `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-6.rbxlx` (466,298 bytes; 409 instances).
- ~~**Still unverified:** full room-by-room collision traversal, physical mobile testing, target-device performance, and final lighting review on target hardware.~~ Six Studio routes now pass; physical mobile/touch traversal, target-device performance, and final lighting review remain open. Phase 3 remains paused.
- `-` remains research-only; `+` remains approval to continue and update memo/Git. Active branch remains `True-Mergeable67` only.


## Whole-house traversal and collision acceptance — 2026-12-08

- Continued approved `+` scope on `True-Mergeable67`; connected Rust Studio MCP session remained on the project place.
- Replaced the solid front door frame panel with separate jambs/header. Shifted BedroomDoor and UtilityDoor leaf centers to Z=19.5 and adjusted rear partition segments to give the doors clear openings.
- Set FoyerRunner, LivingRug, and BedroomRug to non-colliding. Updated `Workspace.BlackthornHouseInteractions`: door leaf collision is disabled while opening/open and restored after closing. Closed leaves remain collidable.
- Latest build: `Phase2-Blackthorn-HouseDesign-6`. Builder and interactions source are tracked in `roblox/studio-build/`.
- Edit acceptance passed: 6 rooms, 5 doors, 7 prompts, 5 windows, 5 hinge pivots, 4 gable wedges, 2 fascia boards, front frame split, rear doorway alignment, nonblocking rugs, and 30 detail parts; 318 house descendants.
- Play-mode traversal acceptance passed 6/6 safe routes: spawn→foyer, foyer→living, foyer→kitchen/dining, foyer→hallway, hallway→bedroom, hallway→utility/storage. The repeatable server Play test is `roblox/studio-build/BlackthornHouseTraversalAcceptance.lua`.
- Targeted R15 movement reached foyer, living, kitchen/dining, hallway, and bedroom in one sequence; a separate safe-waypoint pass reached bedroom and utility. Some coarse waypoint MoveTo sweeps cut doorway corners or used targets inside furniture, so only the repeatable navmesh test and the targeted safe-waypoint movement results are claimed.
- Studio performance sample: 293 BaseParts, 318 descendants, 4 dynamic lights, 234 collidable parts, 262 shadow-casting parts, 240 physics FPS at quality level 1. Memory API returned 0 (unusable); no physical mobile benchmark was available.
- CoreGui PortalTeleportGUI / InspectAndBuy timeouts persist; Output filter for Blackthorn found no project-specific warnings/errors.
- Active place saved to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-6.rbxlx` (466,298 bytes; 409 instances). Studio reports no unsaved changes. File Sync is clean with zero diff.
- Still pending: physical mobile/touch traversal, target-device performance and lighting review, and prompt-driven Play retest of the new door collision toggle. Prior HouseDesign-2 door/closet/flashlight interaction checks passed, but the new door collision behavior has not been verified through a live prompt trigger. Phase 3 remains paused.
- `-` remains research-only; `+` remains approval to continue/update memo and Git. Only `True-Mergeable67` is in scope.


## HouseDesign-7 plaque repair and live door verification — 2026-12-08

- Re-read all files in `docs/` (memo, full game plan, ChatGPT handoff, Claude handoff); Claude handoff remains read-only. Read Karpathy guidelines, TDD, and reviewed Impeccable applicability. Impeccable is a frontend-interface design skill, so it is not a direct fit for this Roblox 3D world pass; the incumbent Blackthorn visual identity was preserved.
- Ran the HouseDesign-6 acceptance script against the live model. It correctly failed because `HouseNumberPlaque` was missing. Also found the builder's old plaque placement at Y=8.4 would span the front entry opening.
- Added a gable-mounted plaque above the entry header: non-colliding timber frame, metal plate with `BLACKTHORN HOUSE` label, and two brass rivets. Updated live `Workspace.BlackthornHouseBuilder` source and tracked builder source. BuildVersion is now `Phase2-Blackthorn-HouseDesign-7`.
- Updated `BlackthornHouseAcceptance.lua` to verify plaque existence/text/non-collision/placement and HouseDesign-7. **Edit acceptance passed:** 6 rooms, 5 doors, 7 prompts, 5 windows, 5 hinge pivots, 4 gable wedges, 2 fascia boards, 30 roof/yard details, 321 descendants / 296 BaseParts.
- **Play-mode route acceptance passed 6/6** (spawn→foyer, foyer→living, foyer→kitchen/dining, foyer→hallway, hallway→bedroom, hallway→utility/storage).
- **Live prompt interaction passed:** client `ProximityPrompt:InputHoldBegin/End` opened the front door; server reported `Open=true`, `CanCollide=false`, action `Close`. Repeating the prompt closed it; server reported `Open=false`, `CanCollide=true`, action `Open`.
- Saved active place: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`. Backup: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-7.rbxlx` (470,358 bytes; 412 instances). Studio reports no unsaved changes after save.
- Studio sample: 296 BaseParts, 234 collidable, 261 shadow-casting, 4 dynamic lights, 7 prompts, 5 doors. Not a mobile benchmark. CoreGui PortalTeleportGUI / InspectAndBuy timeouts persist; no Blackthorn-specific errors were observed.
- Remaining: physical mobile/touch traversal, target-device performance and lighting review. Phase 3 remains paused until house acceptance.


## Approved Blackthorn architectural redesign — 2026-12-08

- User approved a high-effort exterior + interior redesign of Blackthorn House. Design target is a grounded, inhabited-but-abandoned Victorian country manor—not generic horror prop spam or an AI-template asset scatter.
- Preserve the six-area floor plan, five interactive doors, closet hide/exit, flashlight pickup, prompts, navigation routes, and mobile-conscious performance budget.
- Exterior target: coherent Victorian roof/ridge/eaves/chimney; deep window reveals and layered trim; masonry plinth; timber/plaster facade; believable porch/steps; integrated gable plaque; gutters/downpipes; selective vegetation; navigable path and fence construction.
- Material language: smoke-dark stained timber, desaturated slate, aged lime plaster, soot-dark masonry, oxidized iron, faded textiles, restrained aged-brass accents. Wear follows plausible causes rather than uniform brown tint or random decals.
- Room identities: foyer/hall (paneling, console/mirror/runner); living (fireplace focal point and curated family-history details); kitchen/dining (coherent cabinetry/appliances and interrupted domestic life); bedroom (layered bedding, wardrobe, curtains, personal history); utility (washer/storage/pipes and damp damage); yard (vegetation, path, fence, porch transition).
- Lighting remains within a low dynamic-light budget; prioritize window direction, existing practicals, value contrast and low-cost emissive details. Keep routes readable.
- Anti-slop rules: no random prop spam, repeated clutter clusters, generic occult scatter, arbitrary blood, floating trim, or unnecessary decorative collision. New geometry must preserve doors, prompts, closet access, pickup and traversal clearances.
- Acceptance: Edit structural checks, six-route Play traversal, door/closet/flashlight regressions, Output review, saved place + backup, honest mobile/performance caveats. Physical device testing remains open.
- Baseline at approval: `Phase2-Blackthorn-HouseDesign-7`; Studio rechecked in Edit mode, 412 instances, no unsaved changes. Active branch remains `True-Mergeable67` only. Claude handoff is read-only.

## Blackthorn HouseDesign-8 — first manor art pass — 2026-12-08

- Implemented the first additive slice of the approved Victorian country-manor redesign through Rust Studio MCP in Edit mode. Active branch only: True-Mergeable67.
- Added Workspace.BlackthornHouseArtPass and integrated it into Workspace.BlackthornHouseBuilder. Tracked sources: roblox/studio-build/BlackthornHouseArtPass.lua and updated BlackthornHouseBuilder.lua. BuildVersion is Phase2-Blackthorn-HouseDesign-8; ArtDirectionVersion is Blackthorn-Manor-ArtPass-1.
- New art: chimney/crown, stone plinths, half-timber gable studs, porch construction details, gutters/downpipes, room-specific wainscot fields, ceiling joists, sofa/chair/wardrobe joinery, kitchen cabinet faces/handles/sink/tap/backsplash, bed/headboard/curtain details, washer controls, utility pipework, and path edging. All 317 art-pass BaseParts are non-colliding; art-pass rebuild is idempotent.
- Updated BlackthornHouseAcceptance.lua; Edit acceptance passed: 6 rooms, 5 doors, 7 prompts, 4 gable wedges, 2 fascia boards, 263 art BaseParts, 642 house descendants.
- Play traversal acceptance passed 6/6 routes. Live front-door prompt open/close passed and collision state restored correctly.
- Saved active place: /storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl. Backup: /storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8.rbxlx (877,289 bytes; 734 place instances). Studio Edit mode, unsaved_changes=false.
- File Sync is synced with zero changes. Workspace-authored scripts are intentionally not in the current File Sync mappings.
- CoreGui PortalTeleportGUI / InspectAndBuy / BulkPurchaseApp timeout errors remain; no Blackthorn-specific Play errors were observed.
- Remaining: second-pass room composition/storytelling and lighting/material balance; physical mobile/touch traversal and performance; HouseDesign-8 closet/flashlight Play regression. Do not mark mobile-ready. Phase 3 remains paused.
- Claude handoff remains read-only and was not modified.

## Blackthorn HouseDesign-8 — second storytelling and atmosphere pass — 2026-12-08

- Followed the user's `+` authorization; used Rust Studio MCP and only the `True-Mergeable67` branch. Read the current project memo, full game plan, ChatGPT handoff, Claude handoff (read-only), Roblox build README, current art pass/builder, and TDD/design reference skills.
- Advanced the additive art pass to `Blackthorn-Manor-ArtPass-2`. Added foyer clock/umbrella stand, living family portraits/mantel keepsake/books, kitchen interrupted tea setting, bedroom trunk/letter, utility leak catch bucket/damp trace, and selective porch ivy. No gameplay interaction scripts or room layout changed.
- Tuned atmosphere (FogStart 120, FogEnd 360, Atmosphere density 0.22 / haze 1.25) and retuned the existing porch/foyer/hall/kitchen practicals. Dynamic-light count remains four.
- Verified 368 art-pass BaseParts, 693 house descendants, zero decorative collisions, idempotent rebuild, five story vignette anchors, and four-light budget.
- Play verification: six of six navmesh routes passed; flashlight pickup and beam activation passed; closet hide and exit passed with hidden/safe state restoration.
- Play startup still reports CoreGui BulkPurchaseApp and PortalTeleportGUI timeouts. Project Phantom server/client bootstraps and Blackthorn interactions started; no claim of a completely clean Output.
- Updated `BlackthornHouseAcceptance.lua`, build README, project memo, and full game plan. Claude handoff was not changed.
- Rust Studio save-place calls failed to return a successful confirmation; save the active place and a named backup again before finalizing the handoff. Physical mobile/touch traversal and target-device performance/visual checks remain open. Phase 3 remains paused.


## Blackthorn save recovery — 2026-12-08

- User authorized continuation with +. Re-read the current memo, full game plan, ChatGPT handoff, Claude handoff (read-only), and Studio build README on True-Mergeable67; reviewed the requested Impeccable, Awesome DESIGN.md, Karpathy, TDD, Git workflow, Context Engineering and Taste skills. Awesome DESIGN.md references are web-interface studies, so none were misapplied to the Roblox 3D world.
- Rust Studio MCP was reachable (Edit mode, PID 6697; Read/Edit/Play/Places/Live groups). Saved the active place to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; verified unsaved_changes=false.
- Saved a separate .rbxlx backup to `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8-ArtPass2.rbxlx` (2,856,021 bytes; 785 instances).
- File Sync reports attached/synced, all four configured mappings present, and no pending changes or errors.
- Post-save Luau assertions passed: six rooms, ArtPass-2, 368 decorative art parts, zero decorative collisions, all five story vignettes, and four dynamic lights.
- No second Studio window is connected. The ArtPass source text/format mismatch remains unresolved and is not treated as a proven semantic defect. Physical mobile/touch traversal, target-device performance and final target-device visual review remain open; Phase 3 remains paused. Claude handoff was read only and not changed.


## HouseDesign-9 spatial and visual refinement — 2026-12-08

- User rejected HouseDesign-8's visual state as flawed and bland; do not call the house accepted. Work continued only on `True-Mergeable67` using Rust Studio MCP.
- Read project docs and requested Impeccable, Karpathy, Agent Skills, Taste, and Awesome DESIGN.md skills. Frontend-only design references were not misapplied to Roblox 3D world building.
- Audited four exterior elevations and six interior areas. Fixed foyer rail axis, foyer wall clock/mirror placement, kitchen worktop/cabinet separation, utility aisle obstruction, bedroom trunk/wardrobe overlap, hallway closet centerline obstruction, and spawn position/orientation.
- Added `BlackthornHouseRefinementPass.lua`, invoked after ArtPass-2. It adds 320 non-colliding parts for facade depth, front bay windows, side/rear pilasters, gable oculi, portico pediment, estate gate/planting, interior ceiling lining/rafters, curtains, hall portraits, kitchen island, and utility dressing.
- Versions: Build `Phase2-Blackthorn-HouseDesign-9`; Art `Blackthorn-Manor-ArtPass-2`; Refinement `Blackthorn-Manor-Refinement-1`.
- Edit acceptance passed: six rooms, five doors, seven prompts, 358 base art parts, 320 refinement parts, four dynamic lights, and all refinement decorations non-colliding. Total place: 1,101 instances / 976 BaseParts.
- Play acceptance passed: seven routes including the hiding closet; front door open/close; closet hide/exit; flashlight pickup and beam activation.
- Active place saved to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-9-Refinement1.rbxlx` (1,352,671 bytes). Rust Studio reports `unsaved_changes=false`; File Sync is attached/synced with zero pending changes.
- CoreGui client startup timeouts remain (SettingsHub/ChatSelector/AvatarExperienceUIKit/PurchasePrompt/Backpack and related CoreScripts); no Blackthorn-specific runtime error was observed in tested flows.
- Remaining gates: user visual approval, physical mobile/touch traversal, target-device performance, and target-hardware visual review. Do not claim mobile-ready. Phase 3 remains paused. Claude handoff is read-only.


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


## Blackthorn live audit and authored room-vignette pass — 2026-12-08

- **Session/source:** reconnected Rust Studio to place 100609045865870 ("test"). File Sync is attached to the True-Mergeable67 project; four mappings are present and the file/place diff is zero. Session was already unsaved before work; created a pre-edit backup and did not publish or overwrite the cloud place.
- **Live baseline:** 1,249 instances / 1,030 BaseParts / 15 scripts. Screenshots showed the foyer/living focal composition and hall wall treatment needed work; existing room geometry and gameplay anchors were preserved.
- **Implementation:** added `BlackthornManorVignettePass.lua` with five Model assemblies and 81 anchored, non-colliding/non-touch/non-query BaseParts. Models stage arrival correspondence, interrupted reading, unfinished kitchen preparation, abandoned dining service, and a stopped bedside clock.
- **Integration:** builder now invokes the vignette pass after ArtPass-2, spatial refinement, and room ceilings. Refinement lighting now persists the dusk baseline (18.35 ClockTime, 2.8 brightness, 0.30 exposure, FogStart 110 / FogEnd 360, restrained cool grade/bloom). Four dynamic lights retained.
- **Acceptance:** added vignette Model/count/anchoring/non-interaction assertions. Edit-mode acceptance passed: 6 rooms, 5 doors, 7 prompts, 358 art parts, 320 refinement parts, 5 vignette models, 81 vignette parts, 1,156 house descendants.
- **Play smoke:** server/client bootstrap and Blackthorn interactions printed ready. Roblox CoreScripts timed out during startup (StarterScript, GraphQL, BubbleChat, AvatarExperienceUIKit, BackpackScript, ExpChat, etc.); full Play traversal and prompt interactions are not claimed. Filtered source search found no `.connected` or `AutomaticUpdating` references in project scripts. Those Studio/plugin errors remain external and unresolved.
- **Remaining:** save a post-edit recovery copy; inspect hall/utility art and exterior silhouette; re-run Play traversal when CoreScript startup is stable; mobile/touch/performance review; user visual acceptance. Phase 3 remains paused. Claude handoff remains read-only.


## Blackthorn post-edit backup checkpoint — 2026-12-08

- Saved post-edit recovery copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-10-Vignettes1-2026-12-08.rbxlx` (4,383,723 bytes; 1,337 instances). Pre-edit baseline remains saved at `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-LiveBaseline-2026-12-08.rbxlx` (4,265,363 bytes; 1,249 instances).
- Latest verified Git head on `True-Mergeable67`: `91f2acde79c824ba880edaba6251c96f3270089b`. Workspace Studio sources are manually tracked under `roblox/studio-build/`; Workspace is not one of the four File Sync mappings.
- Studio session still reports `unsaved_changes=true`; copies were saved without overwriting or publishing the active cloud place. File Sync reports in-sync / zero pending.
