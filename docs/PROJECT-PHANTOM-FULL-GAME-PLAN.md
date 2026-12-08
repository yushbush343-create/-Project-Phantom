# PROJECT PHANTOM — FULL GAME PLAN

> Living roadmap for the complete Project Phantom game.
> Current implementation status is tracked only against `True-Mergeable67` and the concise `docs/PROJECT-PHANTOM-MEMO.md`.
> Historical branch labels and status notes elsewhere in this roadmap may be stale; do not use them to select a work branch or infer current implementation.
> This document records the overall vision, agreed systems, development phases, technical direction, and quality gates. It is a roadmap, not a claim that every listed feature is already implemented. Browser/Android implementation records are historical only unless explicitly revalidated in Roblox.

## 1. Game vision

Project Phantom is a first-person paranormal investigation horror experience for Roblox, inspired by the investigation, atmosphere, and ghost-hunting tension of Demonology-style games. Roblox Studio is the active implementation target; the earlier browser prototype is retained only as legacy design/reference material.

The player explores an abandoned suburban house, investigates paranormal activity, uses equipment and environmental clues to identify or understand an entity, and must survive encounters. Horror should come from atmosphere, uncertainty, sound, pacing, and intelligent entity behavior—not only jumpscares.

### Core pillars
- **Atmosphere:** unsettling spaces, strong environmental storytelling, restrained lighting, fog, and layered sound.
- **Investigation:** tools, interactions, evidence gathering, a journal, and a meaningful identification loop.
- **Threat:** a ghost that manifests, patrols, investigates disturbances, hunts, searches, and cools down.
- **Game feel:** responsive first-person controls, readable feedback, fair interactions, and clear objectives.
- **Presentation:** cohesive low-poly horror art direction with polished menus and a customizable HUD.
- **Accessibility and mobile usability:** touch-first support where needed, safe-area-aware UI, adjustable HUD, and performance options.

## 2. Target platform and technical foundation

- **Primary platform:** Roblox experience, built and tested in Roblox Studio.
- **Code/runtime:** Luau, Roblox server/client execution, and Roblox-native services.
- **3D:** Roblox Instances, Models, Materials, Lighting, Atmosphere, and authored Studio assets.
- **Audio:** Roblox SoundService and replicated/local sound assets.
- **UI/input:** ScreenGui, ProximityPrompt, Roblox camera/character controls, and touch-aware interfaces.
- **Source ownership:** Git/Rojo owns scripts and configuration under `roblox/src/`; Studio-authored 3D world assets remain in the place unless deliberately brought into source mapping.
- **Legacy target:** ~~Vite, Three.js/WebGL, browser DOM HUD, Web Audio API, Android WebView/Capacitor packaging, and browser-first release.~~ Historical prototype only; do not extend it as the active product.

### Performance rules
- Prefer low-poly geometry and shared/reused materials.
- Limit dynamic lights, shadow-casting lights, transparent effects, and post-processing.
- Keep mobile ProximityPrompt interaction readable and within practical activation ranges.
- Profile frame time and memory on a real mobile device before calling the environment mobile-ready.
- Do not treat Studio viewport appearance or emulation as a substitute for physical-device testing.

## 3. Product scope and planned gameplay loop

The intended full session loop:

1. Enter a location and receive an investigation objective.
2. Explore the property and learn its layout.
3. Notice environmental signs and paranormal disturbances.
4. Use investigation equipment and interactions to gather evidence.
5. Interpret evidence and narrow down the entity type or objective.
6. Manage the risk of attracting or encountering the entity.
7. Survive, complete the objective, and finish the investigation.
8. Review results and replay.

The loop should be understandable to a new player. Equipment must have clear purposes, evidence must matter, and the ghost should respond consistently enough for players to learn its behavior.

## 4. Full development roadmap

### Phase 1 — Foundation
**Goal:** establish a stable Roblox game structure.

**Current Roblox status — foundation scaffold implemented; full phase acceptance remains open:**
- [x] Roblox-native project under `roblox/`, Rojo project mapping, and pinned Rojo 7.7.1 through Rokit.
- [x] Shared game/equipment/ghost/evidence configuration, server bootstrap and lifecycle service, validated snapshot RemoteEvent, and basic request rate limiting.
- [x] Client bootstrap and status HUD.
- [x] Rust Studio File Sync attached to the local `default.project.json`; four mapped folders and 22 file-backed instances matched at the last check, with no pending changes.
- [x] Studio Play boot and client/server snapshot request-response smoke test.
- [ ] Full remote abuse/security tests, persistence design, and published test experience.

**Acceptance checks**
- [x] Server and client boot without Output errors.
- [x] Snapshot request returns the expected ready/lobby status.
- [ ] Full gameplay and exploit tests pass.
- [ ] Persistence is tested in a dedicated published test experience.

### Phase 2 — Haunted house environment
**Goal:** build a coherent, explorable abandoned suburban property in Roblox Studio.

**Implemented in the local Studio place — 2026-12-08:**
- [x] Six readable areas: foyer, living room, kitchen/dining, hallway, bedroom, and utility/storage.
- [x] Outdoor approach, broken path, overgrown yard, fence lines, bare trees, porch, front steps, and exterior identity plaque.
- [x] Weathered house shell, gable roof, framed windows, furniture, kitchen/storage props, and environmental clutter.
- [x] Five interactive doors with server-side distance checks and open/close behavior.
- [x] Outdoor spawn and equipment crate with a flashlight pickup that grants a Tool containing a SpotLight.
- [x] Interactable hiding closet. The player becomes invisible/anchored and receives `PhantomHidden` and `PhantomSafe`; exit and respawn cleanup restore player and closet state.
- [x] Dusk lighting, Atmosphere fog, restrained color grading/bloom, and a small practical-light budget.
- [x] Edit-mode acceptance assertions and Studio Play boot completed without Output errors or warnings.

**Remaining validation and polish:**
- [ ] Walk every room and doorway in Play; check collisions against all furniture, walls, doors, and props.
- [ ] Test flashlight beam activation and mobile touch prompt behavior on a physical device.
- [ ] Profile frame time, memory, and lighting cost on the target mobile hardware.
- [ ] Integrate `PhantomHidden` / `PhantomSafe` with future ghost hunt targeting and collision logic.
- [ ] Improve interior room dressing, environmental storytelling, and visual composition after the full navigation pass.

**Acceptance checks**
- [x] Six-area house layout, outdoor approach, porch, windows, and yard exist in the saved Studio copy.
- [x] Five door prompts, one hiding prompt, and one flashlight pickup prompt are present and configured for touch-friendly ProximityPrompt use.
- [x] Door open/close, closet hide/exit, flashlight pickup, and respawn cleanup were exercised in Play.
- [x] Studio Play-mode navmesh connectivity passes for all six safe room routes. Physical mobile-device traversal/collision checks remain open.
- [ ] Physical mobile-device interaction and performance checks pass.
- [ ] Ghost hunt logic respects the closet's safe/hidden attributes.

### Phase 3 — First-person gameplay and interaction
**Goal:** make controls responsive, consistent, and comfortable.

Planned systems:
- ~~Desktop keyboard/mouse movement, camera look, and interaction.~~
- ~~Mobile movement joystick/pad and touch-look controls.~~
- Sensitivity and control-size settings; inversion/dead-zone options where useful.
- ~~Reliable interaction targeting, range checks, and feedback.~~
- ~~Input handling that does not conflict with HUD controls or browser gestures.~~
- Pause, focus-loss, resume, and settings behavior.
- ~~Frame-rate-independent movement and camera behavior.~~

**Acceptance checks**
- Controls behave consistently at different frame rates.
- Touch controls work at common phone aspect ratios and safe areas.
- Interaction is predictable and provides clear feedback.
- Settings persist and can be reset.
- Desktop/mobile regression tests pass.

### Phase 4 — Ghost AI and encounter behavior
**Goal:** create a reactive paranormal entity that is frightening but fair.

Planned AI states:
1. ~~**Manifest:** entity appears after an intentional delay or encounter trigger.~~
2. ~~**Patrol:** moves among house waypoints.~~
3. ~~**Investigate:** responds to player noise or disturbances and moves toward their source.~~
4. ~~**Detect:** uses distance and line of sight, with major walls respected as occluders.~~
5. ~~**Hunt:** pursues the player with clear state cues.~~
6. ~~**Search:** checks the last known player position after losing sight.~~
7. ~~**Cooldown/return:** threat falls back to a lower-intensity state before the next encounter.~~

Planned improvements:
- More distinctive ghost silhouette, face, robe/body shape, and animation.
- Subtle bobbing, flicker, aura, and manifestation effects.
- Audio/visual tells for state changes.
- ~~Better obstacle-aware navigation and collision handling.~~
- ~~Tunable hunt speed, detection range, investigation radius, cooldowns, and difficulty.~~
- ~~Separate AI logic from presentation and encounter tuning.~~
- ~~Proper cleanup and reset behavior.~~

**Acceptance checks**
- State transitions are deterministic and testable.
- Walls block line of sight as intended.
- Footsteps/interactions can trigger investigation.
- Hunting does not teleport or unfairly bypass level geometry.
- Ghost is visually readable at desktop and mobile quality levels.
- Reset/disposal does not leak resources.

### Ghost diary — five highlighted trait statements (approved design)

- The diary is the game's in-world ghost reference, presented as an investigator's notebook rather than a plain evidence menu.
- The current roster has **three standard ghosts**. This is not a roster of three standard ghosts plus two secret ghosts.
- **Every ghost has exactly five yellow-highlighted trait statements** in its diary entry. These are concise gameplay facts in the style of Demonology's Aswang entry: concrete strengths, weaknesses, habits, and encounter rules (for example, a speed increase after a kill or a slowdown when crossing salt).
- **Three of the five traits are visible initially. Two are hidden/undiscovered.** They unlock individually when the player experiences the corresponding behavior or mechanic during an investigation; they are not separate ghost types. Per investigation, the hidden-trait event distribution is **90% neither hidden trait occurs, 9% exactly one occurs, and 1% both occur**. For the 9% case, choose either hidden trait at random. This probability governs trait behavior events, not ghost appearances.
- Once discovered, a trait is recorded in the diary persistently so the player can review it in later sessions. The unlock should be triggered by a real gameplay event, not by merely opening the diary or reading an evidence description.
- Each ghost entry also contains its own name, story/lore, physical description, behavior summary, and five-evidence signature. Keep the five evidence clues separate from the five highlighted traits: they are two different systems.
- Diary presentation: aged paper, handwritten/archival typography, restrained yellow marker highlight for trait statements, discovered/undiscovered visual states, and clear mobile readability.
- Do not implement secret-ghost entities or secret-ghost spawn probabilities. The 90% / 9% / 1% values above apply exclusively to the two hidden trait behaviors.
- **Implementation status:** design clarified and recorded; diary UI, trait data, gameplay-triggered discovery, and persistent unlock storage are not implemented yet.

### Phase 5 — Investigation, evidence, and horror systems
**Goal:** deliver a complete, replayable investigation session.

Planned systems:
- ~~Session start, briefing/objectives, completion, and results flow.~~
- Equipment framework with clear interaction behavior.
- ~~Evidence types, evidence collection, and entity identification logic.~~
- ~~Journal/evidence log and objective feedback.~~
- Paranormal events and environmental disturbances.
- Audio layers: ambience, room tone, distant events, footsteps, ghost cues, and directional audio where supported.
- Scare director with cooldowns and pacing to prevent repetitive or constant events.
- Optional fear/sanity/tension model only if it adds meaningful decisions; avoid arbitrary punishment.
- ~~Survival/encounter consequences and a clear session end state.~~
- ~~Replay/reset flow without requiring a page reload.~~

**Acceptance checks**
- A player can start, investigate, gather evidence, identify or survive an encounter, and finish a session.
- Evidence is understandable and mechanically meaningful.
- Scares are varied and paced.
- Audio has volume controls and sensible fallbacks.
- Investigation UI works on mobile.
- Sessions can be replayed reliably.

### Phase 6 — Android packaging, optimization, and release
**Goal:** deliver a stable installable Android build.

Planned tasks:
- Add Capacitor after browser gameplay is stable.
- Configure Android app identity, icons, splash screen, orientation, and only necessary permissions.
- Handle immersive display/system bars, Android back navigation, pause/resume, and audio focus.
- Validate touch controls, HUD safe areas, and screen scaling on real devices.
- Add quality/performance settings for pixel ratio and visual effects.
- Profile memory, startup time, frame pacing, thermal behavior, and battery use.
- Create repeatable debug and release build instructions.
- Produce and test the APK on the target Android version.

**Acceptance checks**
- APK installs and launches on the target Android version.
- No critical browser-only dependency breaks in the WebView.
- Touch, pause/resume, and audio behave correctly.
- A representative play session runs reliably.
- Build/release steps are documented and reproducible.

## Future expansion framework — multiplayer, equipment, and progression

> **Planned for a later phase.** This is an approved direction for the game's future, not a commitment to implement these systems during the current Phase 2 environment work. Keep the current single-player investigation loop stable first, then scope and prototype these systems separately.

### A. Online co-op multiplayer
- Target **6–8 players in one investigation session** (eight-player maximum is the current design target).
- Plan for a shared lobby/party flow, invitations or room codes, player readiness, session start/end, reconnect handling, and clear host/authority rules.
- Synchronize player movement, interactions, equipment use, evidence state, objectives, ghost state, and encounter events.
- Design ghost AI and evidence/session state so one authoritative simulation can prevent conflicting outcomes and obvious client-side exploits.
- Decide networking/hosting technology only after a dedicated feasibility review covering browser support, Android WebView support, hosting cost, latency, bandwidth, and abuse prevention. Do not assume peer-to-peer or a particular backend yet.
- Preserve solo play as a supported mode; multiplayer should not make the core game dependent on a full party.

### B. Difficulty modes
Provide five selectable modes:
- **Easy** — forgiving hunt pressure and generous investigation conditions.
- **Medium** — intended baseline balance.
- **Hard** — more demanding investigation and more dangerous encounters.
- **Nightmare** — severe pressure, limited forgiveness, and advanced ghost behavior.
- **Custom** — player/host-adjustable settings with clear descriptions and sensible limits.

Difficulty should be driven by a centralized, testable configuration rather than scattered hard-coded checks. Candidate tuning dimensions include ghost aggression, hunt frequency/duration, detection, investigation time, evidence reliability, player resources, and objective constraints. Final values must be playtested and balanced; the labels above do not imply completed tuning.

### C. Equipment and investigation items
- Expand the equipment framework with tools that have distinct, readable gameplay purposes.
- Planned example: **UV flashlight** for revealing ultraviolet traces or otherwise hidden evidence.
- Potential future tool categories include detection, illumination, protection, communication, and evidence recording.
- Each item needs clear feedback, limits/cooldowns or resource rules where appropriate, mobile-friendly controls, and a meaningful interaction with evidence or ghost behavior.
- Avoid adding equipment that is only cosmetic or duplicates another tool's function.

### D. Optional challenge modifiers
- Add optional challenge rules that can be combined with a selected difficulty to create tougher or unusual investigations.
- Modifiers may affect visibility, available equipment, evidence conditions, communication, resources, ghost behavior, or objective constraints.
- Show the active modifiers before the session starts and make their effects explicit.
- Validate modifier combinations so they do not create impossible objectives or contradictory rules.

### E. Player classes, perks, and skills
- Add selectable player classes with distinct team roles and clear strengths/trade-offs.
- Add a perk system for passive specializations and a skill system for active abilities or unlockable capabilities.
- Keep class, perk, and skill effects readable, balanced, and useful in both solo and 6–8-player co-op where applicable.
- Avoid mandatory class compositions: teams should be able to complete an investigation without one required role.
- Define progression, unlock rules, respec/reset behavior, and save format before implementation. Avoid pay-to-win advantages.

### F. Ghost roster and visual identity
- Expand beyond the initial ghost profiles into a broader roster of entities with distinct, high-quality silhouettes, faces/forms, movement styles, manifestations, audio signatures, and encounter behaviors.
- Each ghost should have a recognizable gameplay identity—not just a different model or health/speed number.
- Keep visual effects scalable for the target Android hardware, with lower-cost presentation fallbacks.
- Add roster documentation covering behavior, evidence/signatures, strengths, weaknesses, encounter tells, and counterplay.
- New ghosts must have behavior/evidence tests and be visually reviewed at desktop and mobile quality settings.


### G. Thirty ghost identities and ten randomized visual models

- Long-term roster target: **30 ghost identities**, with each identity defined primarily by its behavior and investigation mechanics.
- A provisional concept list is recorded in the working memo. Treat those names as idea seeds, not locked canon; each ghost needs a distinct behavior loop, evidence signature, manifestation/encounter tells, strengths, weaknesses, counters, and diary traits.
- Build a shared pool of **10 visual ghost models**. Randomly assign a model independently of ghost identity for each investigation/appearance. Do not bind any identity to one exclusive model.
- The same ghost identity can use different models in different runs; the same model can represent different ghost identities. Appearance is deliberately non-diagnostic.
- **Core design rule: players identify ghosts through behavior, evidence, and investigation—not visual appearance.** No model-specific identity clues, fixed model-to-ghost mapping, or cosmetic color coding that gives away the answer.
- Make the ten models distinct in silhouette and clothing while keeping compatible rigs/animation hooks and a shared gameplay hitbox/capsule so random models do not create unfair collision or reach differences.
- Keep visual complexity scalable for Android. Prefer shared materials, reusable rigs/animations, pooled effects, and LOD/quality fallbacks where appropriate.
- Randomize at investigation start or first manifestation and keep the chosen model stable for that encounter; avoid swapping a model mid-hunt unless a deliberate, clearly signaled mechanic is later designed.
- Expand and validate the roster incrementally. Do not implement all 30 identities or ten models during the current Phase 2 environment work.

### Suggested implementation order (after the current core game is stable)
1. Finalize the single-player equipment/evidence contracts and ghost behavior interfaces.
2. Add difficulty configuration and test its effects across existing encounters.
3. Prototype one or two equipment items (including the UV flashlight) and validate their evidence loop.
4. Design and balance the first class/perk/skill set, then add challenge modifiers.
5. Expand the ghost roster with distinct behaviors and visual identities.
6. Run a multiplayer architecture/hosting feasibility spike, then prototype a small vertical slice before scaling to the full 6–8-player target.
7. Complete cross-platform, latency, reconnect, performance, and full-session testing before calling multiplayer ready.

**Scope guard:** None of these future systems should delay the currently approved Phase 2 connected-house work. Record implementation status here as planned until code, tests, and acceptance checks actually exist.

## 5. UI/UX and presentation requirements

Use the installed UI UX Pro Max skill as a design reference, adapted to a first-person horror game:
- Clear hierarchy and restrained visual noise.
- Readable typography and high-contrast critical information.
- Touch-safe controls and Android safe-area handling.
- Customizable HUD layout, scale, opacity, and visibility.
- Consistent menus, settings, inventory/equipment, journal, evidence, and results screens.
- Subtle motion and feedback; avoid distracting animation during active play.
- Horror mood through restrained color, texture, sound, and transitions.
- Preserve a playable view: HUD must not cover important scene information.

## 6. Branching and implementation workflow

- Keep the stable `main` branch protected from experimental changes.
- All current work happens only on `True-Mergeable67`; the memo's branch rule takes precedence over any older phase-branch guidance.
- Inspect the current branch and code before editing.
- Make focused commits with descriptive messages.
- Do not mark a roadmap item complete merely because code was written.
- Merge phases only after their acceptance checks pass.
- Keep this roadmap updated when scope or implementation status changes.

## 7. Required quality gate for every meaningful change

1. Read the current project memo, roadmap, and relevant agent handoffs before editing.
2. Inspect the current `True-Mergeable67` branch, Roblox place, File Sync status/diff, and affected scripts/assets.
3. State the implementation plan and affected Studio/repository paths; obtain approval before expanding scope.
4. Implement the smallest coherent change through Rust Studio MCP and/or the tracked Roblox source.
5. Run Edit-mode acceptance assertions and Studio Play tests for server/client behavior; inspect Output for errors and warnings.
6. Capture and inspect Studio screenshots for visual changes; test physical mobile devices when available.
7. Update the memo, roadmap, Roblox README, and ChatGPT handoff; commit only to `True-Mergeable67`.
8. Record what passed, what remains unverified, the saved place path, and the commit.

## 8. Current known status and limitations

- **Roblox Phase 1:** foundation scaffold, shared catalogs/config, server/client bootstraps, validated snapshot request, basic rate limiting, and status HUD are present under `roblox/`. Studio Play smoke test passed.
- **Roblox Phase 2:** the local Studio place contains the six-area Blackthorn House, yard, outdoor spawn, five door interactions, closet hide/exit, and flashlight pickup. Edit-mode assertions and the first Play interaction checks passed; full traversal, mobile, and performance gates remain open.
- ~~**Saved artifact:** `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-Phase2.rbxlx` is the separate 342-instance saved copy. The original Foundation file remains open in Studio with unsaved edits; File Sync is still attached to that original file.~~ Historical first Phase 2 snapshot; see the latest HouseDesign-6 baseline below.
- **Source boundary:** the current File Sync project maps four code/config folders. Workspace builder/interaction scripts are stored under `roblox/studio-build/` in Git but are not auto-synced by the current project mapping.
- **Not implemented in Roblox:** ghost AI and hunts, evidence activity/confirmation, the full journal and diary-trait system, complete equipment/inventory, progression, persistence, multiplayer, full audio/scare direction, and publishing.
- **Safety integration pending:** the closet sets `PhantomHidden` and `PhantomSafe`, but no Roblox ghost system exists yet to consume those attributes.
- **Legacy browser prototype:** ~~the browser/Vite/Three.js scene, browser HUD, browser ghost AI, evidence loop, Android wrapper, and browser/Android CI notes below are historical prototype records only. They are not Roblox implementation or Roblox verification.~~
- No physical mobile-device test, performance profile, full collision walk-through, DataStore test, or published-experience test has been performed.

### Diary / ghost-trait design clarification — 2026-12-06

- Corrected the requested feature: the two hidden items are **trait statements within each ghost's five yellow-highlighted traits**, not two secret ghost classifications or secret ghost entities.
- Three traits per ghost are visible from the start; the remaining two unlock when the player experiences their specific gameplay behavior. Unlocks persist in the diary.
- The separate five-evidence signature remains its own investigation system. The earlier 90% / 9% / 1% secret-ghost encounter proposal is discarded.
- No gameplay code has been changed for this feature yet. The current evidence flow still has its existing five-clue identification gate; optional early identification and Instinct-assisted deduction remain a separate planned correction awaiting implementation approval.

## 9. Next implementation priority

Continue Phase 2 validation on `True-Mergeable67`: perform a complete room-by-room walk-through, check every doorway and furniture collider, verify flashlight beam activation, and test touch prompts and performance on a physical mobile device. Then integrate the closet's hidden/safe attributes when Phase 3 ghost behavior is scoped. Do not mark Phase 2 complete until its remaining acceptance checks pass.

## 10. Definition of a finished Project Phantom

The project is ready for its first complete release when a player can install or open the game, start an investigation, navigate the house comfortably, use equipment, gather and interpret evidence, experience a reactive ghost encounter, complete or fail the session, review results, and replay—with stable performance and a coherent visual/audio experience on desktop and the target Android class of device.


## 30-ghost identity design framework — research draft

The detailed 30-entry identity bible and the 20-type evidence vocabulary are maintained in `docs/PROJECT-PHANTOM-MEMO.md` under **30-ghost identity bible — research-backed design draft** and **Evidence vocabulary — 20 types**. That memo is the source of truth for the provisional names, lore, behavior loops, five-evidence signatures, five diary traits, hidden-trait triggers, counters, and equipment reactions. The list is an original design draft informed by genre research; it is not copied game content and is not final balance.

### Required identity contract
- 30 distinct behavior identities; 10 shared randomized cosmetic models. Identity and model selection are independent.
- Every identity has exactly five possible evidence types selected from the shared 20-type evidence vocabulary; all 30 five-type combinations must be unique. Evidence is generated by actual behavior and confirmed through suitable tools or observation; five is not a mandatory collection count.
- Every identity has five yellow diary traits: three initially visible and two individually discoverable by experiencing their linked behavior. Hidden-trait event odds per investigation remain 90% neither, 9% exactly one (random H1/H2), 1% both. This is not ghost-spawn rarity.
- The five evidence types and five diary traits are separate systems. The diary's hidden-trait unlocks must be persisted and tied to actual event triggers.
- Ghost identification is behavior-led. Partial evidence and observed tells should narrow the journal after each clue; early guesses remain possible. Do not gate identification on 5/5 evidence.
- Every identity must have distinct patrol/investigation/manifestation/hunt behavior, strengths, weaknesses, readable tells, counterplay, and equipment interactions. Avoid speed-only differences, unavoidable kills, and model-based tells.
- Physical staging and animation descriptions are not appearance identifiers. No model-specific identity mapping, color coding, fixed silhouette, or exclusive body model.

### Research-derived design principles
- Borrow broad genre patterns, not exact implementations: Demonology demonstrates a large roster, journal traits, and behavior/weakness-based distinctions; Phasmophobia demonstrates identifying entities through distinctive abilities when evidence is scarce; Demonologist demonstrates tool-confirmed evidence as a separate layer from narrative presentation.
- Separate positive evidence from behavioral tells and from equipment side-effects. A failed test is only meaningful if the test is reliable under known conditions; otherwise label it inconclusive.
- Give every special ability an observable tell, a limit/cooldown/condition, and counterplay. The ghost must remain frightening without becoming arbitrary.
- Use sound, sight, electronics, memory/last-known-position, and special senses as reusable perception modules. Each identity configures these modules rather than requiring a wholly separate AI implementation.

### Implementation gates (future work; not part of this documentation update)
1. Review and approve the 30 identity concepts and evidence vocabulary.
2. Define typed data contracts for identity, evidence generation, trait discovery, AI modifiers, and model assignment.
3. Prototype three identities (Revenant, Wraith, Echo) with one shared AI state machine and testable trait/evidence triggers.
4. Add journal candidate filtering and early-guess rules; verify no mandatory 5/5 gate remains.
5. Validate hidden-trait probability distribution with seeded statistical tests and persistent unlock integration tests.
6. Expand to remaining identities in batches; run balance, false-positive, mobile performance, and multiplayer-readiness reviews before release.

**Documentation-only update:** no gameplay code, tests, or runtime behavior are changed by adding this framework. All 30 identities remain provisional until individually reviewed and implemented.


## Evidence vocabulary expansion — 20 types (approved direction)

The ghost framework uses 20 evidence types total, with five possible evidence types assigned to each of the 30 ghost identities. All 30 five-type signatures must be unique. The canonical names, confirmation tools, and distinctions are documented in `docs/PROJECT-PHANTOM-MEMO.md` under **Evidence vocabulary — 20 types**. In particular, Residual Imprint (surface touch mark), Ultraviolet Trace (movement trail), and Spectral Residue (ectoplasmic material) are separate evidence classes; Spirit Orb (video feed), Laser Interruption (projected field), Photographic Anomaly (still image), and Flame Reaction (candle response) each require their own confirmation method. Evidence is behavior-generated, not picked up as an ordinary collectible. Failed tests are only negative evidence when the test conditions are reliable; otherwise they are inconclusive.

**Documentation-only:** this expansion updates the future ghost framework and does not change the currently implemented three-ghost evidence system, tools, journal UI, or gameplay code.


## Evidence vocabulary expansion — 20 types

The evidence pool is now **20 types**. Each of the 30 ghosts has exactly five possible evidence types, and all 30 five-type combinations must be unique (15,504 possible five-type combinations exist). The six additions are Ouija Response, Electrical Interference, Kinetic Manifestation, Water Anomaly, Recorded Voice Anomaly, and Mirror Anomaly. Canonical definitions and confirmation tools are listed in the Working Memo under **Evidence vocabulary — 20 types**.

Design distinctions: Ouija Response requires a valid board answer; Electrical Interference is a physical power/circuit/tool disruption and is not Radio Static; Kinetic Manifestation is controlled lifting/levitation/force and is not ordinary Displaced Objects; Water Anomaly requires a controlled water test; Recorded Voice Anomaly is reviewed from a recorder and is not a live Spirit Box response; Mirror Anomaly is reflection-only and is distinct from a still-photo Photographic Anomaly. Every evidence type needs a clear confirmation rule and false-positive controls.

**Documentation-only:** this expands the future evidence framework. It does not implement the new equipment, evidence detectors, journal UI, or gameplay behavior.


## Investigation journal deduction controls — approved direction

Add a Demonology-inspired notebook workflow for marking evidence and crossing out ghost candidates. This is a future design requirement, not a claim that the current journal UI has these controls.

- **Evidence state cycle:** each of the 20 evidence entries starts as Unknown. Player taps/clicks cycle it through Confirmed (circled/highlighted), Ruled Out (crossed out), and back to Unknown. Only one state can be active at a time.
- **Meaning of marks:** Confirmed requires a valid positive observation. Ruled Out requires a reliable negative test performed under valid conditions. Inconclusive or interrupted tests stay Unknown. The player controls their notes; the game may offer a suggested mark after a reliable event but must not silently falsify the player's notebook.
- **Ghost list:** all candidates remain inspectable. Evidence-incompatible candidates are visibly struck through/dimmed with an explanation. Players can separately manually cross out a ghost based on behavior deductions and undo that mark.
- **Filtering:** a ghost remains a candidate only if its five-evidence signature contains every Confirmed type and contains none of the reliably Ruled Out types. Unknown types do not affect filtering. Manual eliminations are an additional player-controlled exclusion and must not be erased when evidence changes.
- **Candidate feedback:** show remaining candidate count and the reason each ghost is excluded (evidence mismatch, reliable negative evidence, or manual elimination). Recalculate immediately when evidence marks change; restore evidence-derived candidates when the contradiction is removed.
- **Final guess:** selecting a ghost is separate from crossing it out. Allow one selected guess, changeable before submission. Warn if the selected guess conflicts with current evidence; do not silently auto-select a ghost.
- **Controls and visual language:** mouse/touch support; pencil circle for confirmed evidence; hand-drawn strike-through for ruled-out evidence and eliminated ghosts; distinct marker for selected guess; readable state labels so color is not the sole indicator. Add undo/reset and a confirm step before clearing all annotations.
- **Multiplayer:** default annotations to each player's own journal. Shared team notes can be an explicit later option rather than an implicit source of disagreement.

**Acceptance checks:** test the Unknown → Confirmed → Ruled Out → Unknown cycle; all 30 signatures filter correctly; inconclusive tests never eliminate evidence; manual eliminations survive evidence recalculation and can be undone; candidate counts/reasons stay accurate; and final selection remains separate from elimination.

**Scope note:** this is documentation/framework work only. The existing three-ghost journal and evidence runtime are not modified by this entry.

## Challenge-only supernatural and mythological expansion — approved framework

The user approved **24 additional provisional entities across eight optional categories**, with all new content restricted to Challenges. The detailed roster, evidence families, equipment concepts, cultural handling notes, and acceptance gates are maintained in `docs/PROJECT-PHANTOM-MEMO.md` under **Challenge-only supernatural and mythological roster — approved framework**.

### Non-negotiable mode separation
- Normal Investigation remains ghost-only and retains the existing ghost roster, evidence vocabulary, tools, journal, and AI rules.
- The new 24 entities, their category-specific evidence, and their dedicated equipment are Challenge-only. They must never spawn in normal Investigation.
- Challenge setup exposes independent toggles for Ghosts and each of the eight categories. Default: Ghosts ON; every new category OFF. Ghosts-only must preserve the current ghost Challenge behavior.
- Disabled categories contribute no encounter candidates, evidence, tools, objectives, or active journal content.
- Multiple enabled categories form an eligible pool. Spawn one selected entity by default; simultaneous multi-entity encounters require a separately configured challenge modifier.
- Keep ghost evidence and new category evidence in separate registries and journal sections. Evidence from one category must never identify, eliminate, or count as evidence for another category.
- Add Challenge-only tools conditionally based on enabled categories; do not leak them into normal Investigation or the default ghost equipment pool.

### Eight optional categories (three provisional entities each)
1. Mythical Beasts — Griffin, Manticore, Basilisk.
2. Demons — Asmodeus, Lilith, Astaroth.
3. Angels — Seraphim, Cherubim, Fallen Angel.
4. Folkloric Beings — Kitsune, Tikbalang, Domovoi.
5. Legendary Creatures — Dullahan, Yeti, Kraken.
6. Gods / Deities — Anubis, Susanoo, Hecate.
7. Elemental Beings — Djinn, Ifrit, Nymph.
8. Cryptids — Mothman, Chupacabra, Jersey Devil.

These are fictional game adaptations inspired by named traditions, not definitive folklore or theological claims. Individual entries must document source tradition, regional variation, respectful handling, alignment, behavior, abilities, counterplay, evidence signature, dedicated tools, and false-positive controls. Do not assume all beings are hostile; neutral or helpful encounters are allowed.

### Challenge evidence and equipment
Each category receives its own evidence vocabulary and dedicated Challenge tools. Proposed evidence families include physical/biological traces for beasts; corruption, sigils, and ward reactions for demons; radiance and harmonic phenomena for angels; glamour and threshold disturbances for folkloric beings; omen, seismic, and displacement signatures for legendary creatures; domain and relic reactions for deities; elemental/material changes for elemental beings; and biological, track, acoustic, and thermal signatures for cryptids. The memo contains the complete proposed evidence/tool mapping.

### Implementation gates
1. Finalize the source-aware 24-entity design bible.
2. Define isolated Challenge data contracts and evidence/tool registries.
3. Prototype one new entity without altering the ghost investigation path.
4. Add independent category toggles and prove Ghosts-only preserves existing behavior.
5. Add isolated category evidence, tools, and journal pages.
6. Test single-category and mixed-category challenges, evidence isolation, disabled-category exclusion, objective validity, and Android performance.

**Scope/status:** documentation only. This expansion does not change current gameplay, normal Investigation, existing ghost systems, or Phase 2 priorities. Do not mark any new entity or Challenge system implemented until code and acceptance tests exist.


## Current house-first correction pass — 2026-12-08

- ~~Phase 2 remains the active priority before Phase 3. The latest live Studio build is Phase2-Blackthorn-RoofRepair-3.~~ The latest live Studio build is `Phase2-Blackthorn-HouseDesign-6`.
- Roof corrections: four front/rear gable infills, eave-aligned wall heights and fascia, slightly widened ridge cap, and adjusted door/window proportions.
- The current design baseline passes the edit-mode roof/house acceptance assertions. A Play smoke test was affected by Roblox CoreGui timeouts under editor/device load; no clean runtime interaction retest is claimed.
- Continue the Blackthorn visual-design audit before ghost-system implementation. Preserve the current saved place and do not treat the CoreGui timeout as a house-script failure without evidence.


## Whole-house Blackthorn repair — 2026-12-08

~~Latest local Studio build: `Phase2-Blackthorn-HouseDesign-2`.~~ **Latest local Studio build: `Phase2-Blackthorn-HouseDesign-6`.** The six-room layout and original house identity are preserved.

- [x] Replace solid exterior wall sections with split geometry around five real window apertures; inset translucent panes and timber frames.
- [x] Set all five door model pivots at their hinge edges; correct rotated-door inset/knob alignment and add four interior door jamb/header frames.
- [x] Close the front and rear gable center seams with two infill panels; verify both with raycasts.
- [x] Add 18 roof seam ribs, four corner timbers, and eight yard-edge stones.
- [x] Retune ambient visibility/fog slightly without adding dynamic lights.
- [x] Edit-mode assertions pass for six rooms, five windows, five hinge pivots, four interior frames, four gable wedges, two center infills, two fascia boards, seven prompts, and 30 detail parts.
- [x] Play interaction checks pass for front door open/close, closet hide/exit, flashlight pickup, and flashlight beam activation.
- [x] Studio Play-mode navmesh acceptance passes all six safe room routes; targeted R15 movement checks reached the safe bedroom and utility positions.
- [ ] Physical mobile/touch traversal, target-device performance profiling, and final target-device lighting review.
- **Runtime caveat:** Roblox CoreGui `PortalTeleportGUI` / `InspectAndBuy` script timeouts still occur during Play startup. No Blackthorn-specific errors were observed.
- Phase 3 ghost implementation remains paused until the house is accepted.


## Whole-house traversal and collision acceptance — 2026-12-08

~~Latest Studio build: `Phase2-Blackthorn-HouseDesign-6`.~~ **Latest Studio build: `Phase2-Blackthorn-HouseDesign-7`.** The six-room layout and Blackthorn identity are preserved.

- [x] Replace the solid front-door frame panel with two jambs and a header so the front entrance is genuinely open.
- [x] Align BedroomDoor and UtilityDoor leaf centers at Z=19.5 and adjust the rear partition segments to form clear doorway gaps.
- [x] Make all three floor rugs non-colliding decorative parts.
- [x] Update server door toggles so the leaf is non-colliding while open and collidable again after closing.
- [x] Edit-mode acceptance passes: six rooms, five windows, five hinge-edge pivots, five doors, seven prompts, four gable wedges, two fascia boards, split front entry frame, rear doorway alignment, nonblocking rugs, and 30 detail parts.
- [x] Play-mode navmesh acceptance passes all six routes (spawn/foyer, living, kitchen/dining, hallway, bedroom, utility/storage). Repeatable script: `roblox/studio-build/BlackthornHouseTraversalAcceptance.lua`.
- [x] Targeted R15 movement checks reached the safe bedroom and utility room positions; selected sequential movement reached foyer, living, kitchen/dining, hallway, and bedroom. Coarse waypoint smoothing can cut corners, so those ad-hoc MoveTo sweeps are not treated as a manual-player collision test.
- [x] Studio performance sample: 293 BaseParts, 318 house descendants, 4 dynamic lights, 234 collidable parts, 262 shadow-casting parts, 240 physics FPS at saved quality level 1. Memory metric unavailable (API returned 0).
- [x] Live ProximityPrompt door test: open disables leaf collision; close restores collision and action text.
- [ ] Physical mobile/touch traversal, target-device frame-time/memory/thermal profiling, and final target-device lighting review.
- **Runtime caveat:** Roblox CoreGui PortalTeleportGUI / InspectAndBuy timeouts remain; no Blackthorn-specific Output errors were observed.
- Phase 3 ghost implementation remains paused until the house is accepted.


## HouseDesign-7 plaque repair and interaction verification — 2026-12-08

**Latest Studio build: `Phase2-Blackthorn-HouseDesign-7`.** The six-room layout remains unchanged.

- [x] Move the Blackthorn identity plaque from the entry opening into the front gable above the header.
- [x] Add a non-colliding timber plaque frame, metal face with readable `BLACKTHORN HOUSE` text, and two rivets.
- [x] Update live builder module and tracked `BlackthornHouseBuilder.lua`; advance BuildVersion to HouseDesign-7.
- [x] Add acceptance assertions for plaque label, placement, and non-collision.
- [x] Edit acceptance passes: six rooms, five doors, seven prompts, five window apertures, five hinge pivots, four gable wedges, two fascia boards, nonblocking rugs, rear doorway alignment, and 30 roof/yard details. House: 321 descendants / 296 BaseParts.
- [x] Play-mode navmesh acceptance passes 6/6 routes.
- [x] Live ProximityPrompt open/close test passes: open door is non-colliding; closed door is collidable again and prompt action text changes correctly.
- [x] Saved active place and backup: `place.rbxl` and `ProjectPhantom-Blackthorn-HouseDesign-7.rbxlx` (470,358 bytes; 412 instances).
- [ ] Physical mobile/touch traversal, target-device frame-time/memory/thermal profiling, and final target-device lighting review.
- Roblox CoreGui PortalTeleportGUI / InspectAndBuy script timeouts remain; no Blackthorn-specific errors were observed. Phase 3 ghost implementation remains paused until house acceptance.


### Blackthorn House — approved architectural redesign (2026-12-08)

~~Status: approved target design; not yet implemented.~~ **Status: first additive implementation slice built and verified.** Current saved baseline: `Phase2-Blackthorn-HouseDesign-8`. The next Phase 2 work is a deliberate art-direction and composition pass, not a generic prop-count increase.

- **Design read:** first-person paranormal investigation in an inhabited-but-abandoned Victorian country manor. Grounded construction, asymmetrical architectural character, restrained decay, and environmental storytelling. Preserve Blackthorn's identity, six-room footprint, room connectivity, doors, hiding interaction, flashlight pickup, and investigation routes.
- **Exterior:** coherent roof/ridge/eaves/chimney; deep framed windows; masonry plinth; layered timber/plaster facade; credible porch/steps; integrated plaque; gutters/downpipes; selective vegetation; believable path and fence construction.
- **Material language:** smoke-dark stained timber, desaturated slate, aged lime plaster, soot-dark masonry, oxidized iron, faded textiles, and restrained aged-brass accents. Weathering follows plausible causes (water below leaks, soot near hearth, hand wear near handles, dust in quiet corners); avoid uniform brown tint, plastic shine, arbitrary accents, and repetitive trim.
- **Interior identities:** foyer/hall = paneling, console/mirror/runner, directional visual guide; living = fireplace focal point, believable seating group, family-history dressing; kitchen/dining = coherent cabinets/counters/appliances and interrupted domestic-life clues; bedroom = layered bed/wardrobe/curtains/personal history; utility = functional storage/washer/pipes and damp damage; yard = layered vegetation, navigable stone path, fence and porch transition.
- **Lighting:** keep dynamic lights constrained; use directional window light, existing practicals, authored value contrast, and restrained low-cost emissive details. Do not hide weak geometry with blanket darkness/fog; preserve route readability and tool visibility.
- **Anti-slop bar:** no random prop spam, repeated identical clusters, generic occult clutter, arbitrary blood decals, floating trim, or decorative collision. Each detail must support construction logic, room identity, story, or navigation. Preserve door swings, prompts, closet access, and player clearances.
- **Acceptance:** Edit-mode structural assertions; all six Play traversal routes; door/closet/flashlight regression; Output review; save active place and named backup; document actual part/light/performance counts. Physical mobile/touch and target-device profiling remain separate required checks before mobile-ready claims.
- **Sequence:** audit/capture baseline → exterior architecture → bespoke room compositions → lighting/material refinement → acceptance/regression → save and update builder, tests, readmes, memo, and handoff. Work only on `True-Mergeable67`.

#### HouseDesign-8 implementation status — 2026-12-08

- Added roblox/studio-build/BlackthornHouseArtPass.lua and integrated it into the tracked builder. The art pass is additive, repeatable, and decorative geometry is non-colliding.
- Current verified additions: chimney/crown, stone plinths, timber gable studs, porch construction detail, gutters/downpipes, wainscot, ceiling joists, cabinet fronts/handles, sink/tap/backsplash, bed/headboard/curtain detail, utility pipework, and path edging.
- Edit acceptance passed: six rooms, five doors, seven prompts, four gable wedges, two fascia boards, 317 art-pass BaseParts, 642 house descendants. Art-pass idempotency passed.
- Play-mode traversal passed 6/6 routes. Front-door prompt open/close and collision restoration passed.
- Saved active place and backup: /storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl; /storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8.rbxlx (877,289 bytes; 734 place instances).
~~Still open: further room-specific storytelling/composition, lighting/material balance, physical mobile/touch testing, target-device performance, and HouseDesign-8 closet/flashlight Play regression. CoreGui built-in script timeouts persist; no Blackthorn-specific Play error was observed.~~
- Second pass completed: room-specific storytelling, atmosphere/material balance, and closet/flashlight Play regression now pass. Physical mobile/touch testing and target-device performance remain open. CoreGui built-in script timeouts persist; no Blackthorn-specific Play error was observed.

#### HouseDesign-8 second storytelling and atmosphere pass — 2026-12-08

- Art direction version advanced to `Blackthorn-Manor-ArtPass-2`; builder BuildVersion remains `Phase2-Blackthorn-HouseDesign-8`.
- Room storytelling is now spatially specific: foyer clock/umbrella stand; living family portraits/mantel keepsake/books; kitchen interrupted tea; bedroom travel trunk/letter; utility leak bucket/damp trace; restrained porch ivy.
- Atmosphere was tuned for better depth and navigation readability. Existing practicals were retuned while preserving the four-dynamic-light ceiling; no new dynamic lights were added.
- Edit checks: 368 decorative art BaseParts, 693 house descendants, zero decorative collisions, idempotent rebuild, story-anchor checks, and four-light budget passed.
- Play checks: all six navigation routes passed; flashlight pickup/beam activation passed; closet hide/exit passed and restored safe/hidden attributes.
- Roblox CoreGui BulkPurchaseApp and PortalTeleportGUI timeouts remain at Play startup. Project Phantom bootstraps and Blackthorn interactions started.
- ~~Save confirmation was pending because Rust Studio save calls did not return a success result in the prior session.~~
- Physical mobile/touch traversal, target-device performance, and final target-hardware visual review remain mandatory before mobile-ready claims. Phase 3 remains paused.


#### Save recovery checkpoint — 2026-12-08

- Rust Studio MCP successfully saved the active Edit-mode place to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; session_info then reported unsaved_changes=false.
- A separate backup copy was saved to `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8-ArtPass2.rbxlx` (2,856,021 bytes; 785 instances).
- Post-save Edit-mode assertions passed: six rooms, ArtPass-2, 368 decorative parts, zero decorative collisions, five story-vignette anchors and four dynamic lights.
- File Sync remains attached and reports synced with all four configured mappings present. No second Studio window is connected.
- Remaining gates: reconcile the known ArtPass source formatting difference only after semantic comparison; physical mobile/touch traversal, target-device performance and target-device visual review remain open. Phase 3 remains paused.


#### HouseDesign-9 spatial and visual refinement — 2026-12-08

- HouseDesign-8's prior visual state is superseded; the user rejected it as flawed and bland. The house is not considered accepted until the user reviews the new pass.
- Completed a full multi-angle audit of all four exterior elevations and all six interior areas. Verified defects and corrections are recorded in `PROJECT-PHANTOM-MEMO.md`.
- Added `BlackthornHouseRefinementPass.lua` and integrated it after ArtPass-2 in the builder. The pass is deterministic/idempotent, guards one-time spatial changes, and adds 320 non-colliding architectural, interior, and estate details.
- Spatial corrections: foyer rails now follow side walls; kitchen worktop aligns with upper cabinets and has a compact island; utility equipment leaves a central aisle; bedroom trunk no longer intersects wardrobe; closet is moved off hallway centerline and hide placement follows its pivot; spawn is inside the gate facing the house.
- Versions: `Phase2-Blackthorn-HouseDesign-9`, `Blackthorn-Manor-ArtPass-2`, `Blackthorn-Manor-Refinement-1`.
- Edit acceptance: 6 rooms, 5 doors, 7 prompts, 358 ArtPass-2 parts, 320 refinement parts, no colliding refinement details, 4 dynamic lights.
- Play acceptance: 7/7 navigation routes; front door open/close; closet hide/exit; flashlight pickup and beam toggle.
- Saved active place and backup; Rust Studio reports no unsaved changes. File Sync reports synced with no pending changes.
- Roblox CoreGui startup timeouts persist and remain separate from the house scripts. Physical mobile/touch traversal, target-device performance, and target-device visual review are not yet verified.
- Phase 3 ghost implementation remains paused until the user accepts the house design.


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
