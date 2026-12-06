# PROJECT PHANTOM — FULL GAME PLAN

> Living roadmap for the complete Project Phantom game.
> Current implementation status is tracked only against `Mergeable67` and the concise `docs/PROJECT-PHANTOM-MEMO.md`.
> Historical branch labels and status notes elsewhere in this roadmap may be stale; do not use them to select a work branch or infer current implementation.
> This document records the overall vision, agreed systems, development phases, technical direction, and quality gates. It is a roadmap, not a claim that every listed feature is already implemented.

## 1. Game vision

Project Phantom is a first-person paranormal investigation horror game inspired by the investigation, atmosphere, and ghost-hunting tension of Demonology-style games. The goal is to create a complete, polished experience that runs in a browser first and is later packaged as an Android APK.

The player explores an abandoned suburban house, investigates paranormal activity, uses equipment and environmental clues to identify or understand an entity, and must survive encounters. Horror should come from atmosphere, uncertainty, sound, pacing, and intelligent entity behavior—not only jumpscares.

### Core pillars
- **Atmosphere:** unsettling spaces, strong environmental storytelling, restrained lighting, fog, and layered sound.
- **Investigation:** tools, interactions, evidence gathering, a journal, and a meaningful identification loop.
- **Threat:** a ghost that manifests, patrols, investigates disturbances, hunts, searches, and cools down.
- **Game feel:** responsive first-person controls, readable feedback, fair interactions, and clear objectives.
- **Presentation:** cohesive low-poly horror art direction with polished menus and a customizable HUD.
- **Accessibility and mobile usability:** touch-first support where needed, safe-area-aware UI, adjustable HUD, and performance options.

## 2. Target platforms and technical foundation

- **First release target:** browser-playable game.
- **Later target:** Android APK using Capacitor after browser gameplay is stable.
- **Code:** HTML, CSS, JavaScript, Vite.
- **3D:** Three.js / WebGL.
- **Audio:** Web Audio API and game audio assets.
- **UI:** custom HTML/CSS HUD and menus, guided by the installed UI UX Pro Max skill.
- **Mobile baseline:** Tecno Spark 10 Pro class hardware (Helio G88, Mali-G52 class GPU, Android 13).

### Performance rules
- Prefer low-poly geometry and shared/reused materials.
- Cap renderer pixel ratio on mobile.
- Avoid expensive real-time shadows and excessive dynamic lights.
- Keep transparent effects and full-screen post-processing limited.
- Use efficient object grouping/culling where useful.
- Dispose of geometries, materials, audio nodes, and listeners correctly.
- Provide scalable quality settings rather than assuming flagship hardware.
- Browser mobile emulation is useful for regression checks, but does not replace testing on a real Android device.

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
**Goal:** establish a stable browser game structure.

Planned/established foundation:
- ~~Vite project and Three.js renderer.~~
- ~~Scene, camera, resize handling, and animation loop.~~
- Cleanup lifecycle for all scene, session, audio, and event resources (partially implemented; full disposal coverage remains open).
- ~~Initial environment and house scene entry point.~~
- ~~Core player input and interaction hooks.~~
- ~~HUD and runtime status feedback.~~
- ~~HUD customization: presets, visibility, scale, opacity, and local persistence.~~
- ~~Desktop/mobile browser smoke tests and screenshot workflow.~~
- ~~UI UX Pro Max skill installed with Project Phantom-specific guidance.~~

**Acceptance checks**
- Game boots without runtime errors.
- Renderer resizes correctly.
- HUD customization works and persists.
- Desktop and mobile interaction checks remain green.

### Phase 2 — Haunted house environment
**Goal:** build a coherent, explorable abandoned suburban property.

Environment tasks:
- Finalize a readable house floor plan and connected rooms.
- Establish entrance, foyer, living room, kitchen/dining area, hallway, bedroom/side room, and optional utility/storage space as supported by the existing layout.
- ~~Build a bounded exterior approach and yard that frames the house.~~
- Align collision boundaries with visible walls, floors, doors, and furniture.
- **Implemented on this branch; verification pending:** enlarge the house architecture by a consistent 1.2× world scale and keep player/ghost collision and navigation aligned.
- **Implemented on this branch; verification pending:** begin each investigation in the outdoor approach, with the front door connecting the yard to the interior.
- **Implemented on this branch; verification pending:** place the flashlight on an outdoor equipment crate; the player must interact with the pickup before the flashlight can be toggled.
- **Implemented on this branch; verification pending:** add a designed, interactable hiding closet. Entering closes its doors and makes the player undetectable and safe from hunt contact until they exit.
- **Implemented on this branch; verification pending:** add restrained water damage, abandoned personal objects, and small environmental clues without costly effects.
- Give rooms distinct visual identities and deliberate sightlines.
- Add purposeful furniture and props that tell a story without blocking navigation.
- Use aged wood, dirty plaster, muted paint, dark metal, and weathered exterior materials consistently.
- Add selective wear, grime, clutter, and abandonment details without excessive geometry.
- Tune ambient light, practical lights, exposure, and fog for readable darkness.
- Keep the flashlight useful; its beam refinement is a separate polish item and should not block environment work.
- Check desktop and narrow mobile framing, HUD safe areas, and performance.

**Acceptance checks**
- Player can navigate the intended spaces without falling through or getting trapped.
- The outdoor spawn, flashlight pickup, resized entrance, and closet hide/exit loop work on desktop and mobile.
- Interior and exterior read as one coherent property.
- Rooms have purposeful composition and readable identities.
- Nearby navigation remains visible in low light.
- Desktop/mobile screenshots show the intended environment.
- Production build and smoke tests pass.
- Scene complexity remains suitable for the target Android device.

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
- All current work happens only on `Mergeable67`; the memo's branch rule takes precedence over any older phase-branch guidance.
- Inspect the current branch and code before editing.
- Make focused commits with descriptive messages.
- Do not mark a roadmap item complete merely because code was written.
- Merge phases only after their acceptance checks pass.
- Keep this roadmap updated when scope or implementation status changes.

## 7. Required quality gate for every meaningful change

1. Inspect existing code and dependencies.
2. State the implementation plan and affected files/systems.
3. Make the smallest coherent change.
4. Run the production build.
5. Run desktop and mobile smoke tests.
6. Capture real screenshots for visual changes.
7. Inspect screenshots and logs; fix and rerun failures.
8. Record the commit, test result, and any remaining limitations.

## 8. Current known status and limitations

- The Phase 2 refresh now includes a 1.2× house scale, outdoor spawn, required flashlight pickup, a functional safe hiding closet, and additional environmental wear/personal-object details. The latest CI run has passed the production build and is running the desktop/mobile regression suite; do not treat the work as fully verified until that run completes.

- Browser foundation, HUD customization, touch input, and a bounded interior prototype exist. The front door connects to a bounded, explorable yard. The Phase 1 scene lifecycle and browser smoke-test workflow are implemented; the latest merged game-test and Android debug-build workflows both passed on commit `4383ad2`. This is CI/emulated validation, not a real-device test. Interior room layout and connected-room readability remain open. Additional missing prop colliders and a focused regression test have been added on this branch; CI verification is still pending.
- A ghost can manifest, patrol, investigate noise, hunt, search the last seen location and cool down. Grid-based routing avoids interior collision boundaries, and walls and the door block sight. It is currently restricted to the interior even when the player enters the yard; more encounter tuning, animation and real-device testing remain open.
- A first investigation slice now includes a briefing, activity-driven evidence (the ghost emits activity records that the player confirms with the matching tool; fixed clue sites were removed), a journal, three distinct five-evidence profiles, identification, success/failure screens and replay that changes the entity profile. Session flow, evidence signatures, identification, survival consequences and replay have browser test coverage. The three profiles use distinct silhouettes and bounded behavior tuning: Revenant hunts faster, Wraith hears farther and Echo searches longer. Further animation, balance, equipment and device playtesting remain open. This is **not** the full equipment, evidence variety, scare director or replayable content envisioned above.
- A synthesized ambient drone and simple scan/hunt cues exist with a journal mute control. Layered and directional audio, volume settings and audio-focus handling remain open.
- An offline Android WebView debug wrapper and GitHub build workflow exist. This differs from the planned Capacitor approach and has not been validated on the target device; release signing, device performance and lifecycle work remain open.
- Touch input now includes adjustable joystick size and look sensitivity, a dead zone, simultaneous movement/look and input reset on interruption. Inversion and hands-on device tuning remain open.
- Desktop and mobile browser checks exercise the first session flow, but emulation does not replace hands-on mobile playtesting. Do not mark the phase acceptance gates complete based on these checks alone.

### Diary / ghost-trait design clarification — 2026-12-06

- Corrected the requested feature: the two hidden items are **trait statements within each ghost's five yellow-highlighted traits**, not two secret ghost classifications or secret ghost entities.
- Three traits per ghost are visible from the start; the remaining two unlock when the player experiences their specific gameplay behavior. Unlocks persist in the diary.
- The separate five-evidence signature remains its own investigation system. The earlier 90% / 9% / 1% secret-ghost encounter proposal is discarded.
- No gameplay code has been changed for this feature yet. The current evidence flow still has its existing five-clue identification gate; optional early identification and Instinct-assisted deduction remain a separate planned correction awaiting implementation approval.

## 9. Next implementation priority

Continue Phase 2 on `Mergeable67` (the only active work branch). Prioritize a final connected-room layout pass, clear room identities and sightlines, and collision/navigation checks for all interior fixtures. Do not treat the existing three-space prototype or yard test as proof that the full environment acceptance gate is complete.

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
