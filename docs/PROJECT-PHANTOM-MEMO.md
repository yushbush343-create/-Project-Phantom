# Project Phantom — Working Memo

Last updated: 2026-12-08
Active branch: `True-Mergeable67` only. This is the sole branch ChatGPT may inspect for implementation work or modify. Do not inspect, switch to, modify, merge, or delete any other branch. Keep every other branch untouched.

## Platform pivot — Roblox Studio is the project target

- **Current direction:** Project Phantom is being made in **Roblox Studio**, not as a browser-first HTML/CSS/JavaScript game or an Android WebView app.
- **Implementation target:** Roblox Studio, Luau, Roblox-native character/camera controls, 3D world and interaction systems, UI, audio, and Roblox persistence/services where needed. Current boundary: Git/Rojo manages code and configuration; Studio authors the 3D house, props, and other world assets unless deliberately brought under source mapping.
- **Platform migration status:** The Roblox foundation and initial Blackthorn House environment are implemented and partially verified in Studio. The previous browser prototype has not been ported feature-for-feature; browser-only features are not Roblox functionality.
- **Superseded direction:** ~~Vite, Three.js/WebGL, browser DOM HUD, Web Audio API as the game platform, Android WebView/Capacitor packaging, APK release, and browser/mobile-browser CI as the primary product and release path.~~ These are legacy implementation notes only; do not extend them for new work.
- **Keep useful design:** Ghost identities, evidence rules, diary traits, equipment, investigation loop, maps, progression, horror pacing, visual direction, and gameplay acceptance goals remain design material. Rebuild these with Roblox-native systems rather than deleting the approved gameplay design.
- **Documentation rule:** When a platform-specific browser/Android task becomes irrelevant, cross it out rather than treating it as active work. Keep historical notes clearly labeled as legacy/historical, and record Roblox implementation status only after checking the actual place, scripts, tests, and Studio runtime.
- **Branch rule:** All future repository edits, including this memo, must target `True-Mergeable67` only. Never update `Mergeable67`, `main`, or any other branch.
- **Operator command protocol:** `-` means research only, then stop and ask before implementation. `+` means continue the approved scope, verify it, update this memo and Git, and cross out completed or outdated instructions.

## Ghost diary requirements (clarified)

- The game has three standard ghost types in the current roster. Do not interpret the requested hidden content as two additional secret ghosts.
- Every ghost entry has exactly five yellow-highlighted trait statements, similar in purpose and presentation to Demonology's Aswang journal traits.
- Three traits are visible by default. Two begin undiscovered and unlock individually only after the player experiences the associated mechanic/behavior during gameplay.
- Per investigation, the two hidden-trait events use this distribution: **90% neither occurs, 9% exactly one occurs, 1% both occur**. In the 9% case, choose either hidden trait at random. These are chances for hidden trait behaviors to occur in a game, not ghost spawn chances.
- Discovered traits are saved persistently and remain readable in the diary on later sessions.
- Trait statements describe concrete mechanics: strengths, weaknesses, habits, hunt modifiers, counters, and other behavior rules. They must correspond to real implemented gameplay.
- Keep traits distinct from evidence. Each ghost has its own five possible evidence types selected from the 21-type evidence vocabulary; all 30 five-type combinations must be unique. These are not the five highlighted traits.
- Each diary entry includes ghost name, story/lore, physical description, behavior summary, five highlighted traits, and five evidence types.
- Visual direction: investigator's diary / archival notebook, aged paper, handwriting-inspired details, yellow marker highlights, sealed/unknown treatment for undiscovered traits, polished mobile layout.

## Explicitly discarded misunderstanding

The earlier idea of three regular ghosts plus two secret ghost entities is incorrect and must not be implemented. The 90% / 9% / 1% distribution applies only to whether the two hidden trait behaviors occur during an investigation.

## Evidence identification note

The player must be able to make an educated identification from partial evidence; do not require all five possible evidence types. The journal should narrow candidates after each confirmed clue, while preserving uncertainty when a test is inconclusive. Instinct may help interpret clues, but it must not replace evidence or silently reveal the answer. Wrong guesses should carry consequences. Keep evidence deduction separate from diary-trait discovery.

## Current Roblox Studio baseline — partial implementation verified

- ~~**Verified Roblox implementation:** Phase 1 foundation plus the first Phase 2 Blackthorn House environment and interactions; saved copy `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-Phase2.rbxlx`.~~ Superseded by the current saved baseline `Phase2-Blackthorn-HouseDesign-6`.
- **Legacy implementation:** ~~The prior browser/Vite/Three.js/Web Audio and Android WebView implementation, including its desktop/mobile controls, HUD, house, ghost AI, journal, equipment, evidence, progression, and browser/Android CI status.~~ Treat the old status details below as historical records, not proof of Roblox functionality.
- **Design retained:** The three initial ghost concepts (Revenant, Wraith, Echo), the broader ghost roster, evidence vocabulary, diary-trait rules, equipment, investigation flow, maps, progression, and challenge framework remain design targets unless explicitly superseded.
- **Roblox verification standard:** Do not mark a system complete until its Roblox scripts/assets are inspected and the relevant behavior is exercised in Roblox Studio (including client/server behavior where applicable). Record the exact tested place/version and remaining limitations.
- Keep the detailed design sections below even when systems are not implemented. Label their status accurately instead of deleting them.


## Future ghost roster and randomized appearance framework

- Long-term target: **30 distinct ghost identities**. These are behavior/evidence identities, not 30 unique body models.
- Working name/concept pool (all provisional; refine lore and mechanics during individual design):
  1. The Revenant — relentless pursuit after a kill.
  2. The Wraith — reacts strongly to distant sounds.
  3. The Echo — searches longer around the last known target.
  4. The Mourner — follows crying or grief-like audio cues.
  5. The Hollow — goes quiet before sudden manifestations.
  6. The Widow — becomes more active around isolated players.
  7. The Bellman — uses repeating chimes to mislead investigators.
  8. The Drowned — leaves damp traces and favors water-damaged rooms.
  9. The Ashen — leaves soot-like residue and disrupts lights.
  10. The Lurker — watches from doorways and retreats when approached.
  11. The Pilgrim — patrols a repeated route between marked locations.
  12. The Knocker — communicates through rhythmic wall/door impacts.
  13. The Pale Child — uses small, distant sounds to draw players away.
  14. The Seamstress — disturbs fabric, curtains, and hanging objects.
  15. The Gravedigger — leaves disturbed soil/dust and favors the yard.
  16. The Usher — manipulates doors and funnels players through rooms.
  17. The Mimic — imitates familiar environmental sounds.
  18. The Watcher — tracks exposed players but hesitates behind cover.
  19. The Rattler — creates object noise while moving between rooms.
  20. The Hush — suppresses ambient sound before an encounter.
  21. The Lantern — interferes with nearby lights and illumination tools.
  22. The Drifter — changes patrol zones frequently.
  23. The Wailer — emits a distant vocal warning before certain attacks.
  24. The Collector — gathers or relocates small objects.
  25. The Marrow — uses abrupt bursts of speed with a recovery period.
  26. The Bound — is constrained by specific thresholds or room boundaries.
  27. The Scribe — leaves changing marks or written disturbances.
  28. The Fever — escalates activity when investigators remain too long nearby.
  29. The Faceless — manifests briefly and breaks line of sight often.
  30. The Undertaker — becomes more dangerous around session objectives.
- These are concept seeds, not finalized mechanics. Each identity must be distinguished by learnable behavior, encounter rules, evidence signature, tells, counters, and diary traits. Avoid relying on speed-only variants.
- **Ten shared visual models** form a randomized appearance pool for all 30 identities. A ghost identity must not have a fixed exclusive model.
- Randomly assign one of the ten models to a ghost independently of its identity (ideally per investigation/manifestation, with controlled rerolls to avoid distracting mid-encounter swaps). The same identity may appear using different models across runs, and the same model may represent different identities.
- Model appearance is cosmetic only: silhouette/model, face, clothing, body proportions, and visual details must not reveal identity, evidence, strengths, weaknesses, or behavior. No ghost-specific model mapping, unique color code, or model-only tell.
- The ten model slots should be visually distinct enough for variety but share the game's art direction and rig/animation compatibility. Proposed pool:
  1. Tall, narrow shrouded humanoid.
  2. Short, child-sized humanoid silhouette.
  3. Broad-shouldered, heavy humanoid.
  4. Bent, stooped humanoid.
  5. Long-limbed, elongated humanoid.
  6. Veiled figure with obscured face.
  7. Ragged, layered-clothing figure.
  8. Thin, floating/footless figure.
  9. Rigid, formal-clothed figure.
  10. Distorted, asymmetrical humanoid.
- Keep the ten models compatible with a shared animation/state interface and low-cost mobile rendering. Randomization must not change collision unfairly: use a consistent gameplay capsule/hitbox, or explicitly normalized collision bounds across models.
- Investigation UI, journal, evidence, audio, and behavior remain the only reliable ways to identify the ghost. The player should not be able to solve the identity by recognizing its body model.
- Roster expansion is a future framework item. Do not build all 30 ghosts or all ten models during current Phase 2 environment work.


## 30-ghost identity bible — research-backed design draft (2026-12-06)

**Evidence vocabulary update (2026-12-07):** expanded from 20 to **21 evidence types** by adding the original Project Phantom concept **Environmental Decay**. Each of the 30 provisional identities retains exactly five possible evidence types, and the five-type combinations must remain unique. Environmental Decay is added to the shared vocabulary but still needs to be assigned during a signature audit. Evidence remains behavior-generated and tool-confirmed; the 21 types are not mandatory objectives.

**Status: framework/design only; not implemented and not final balance.** The 30 entries below are original Project Phantom concepts informed by broad genre patterns, not copies of another game's ghost roster or exact mechanics. The 10 shared visual models remain randomized independently of identity. All names, lore, traits, evidence signatures, and numbers can be revised during playtesting.

### Shared rules for all 30 identities

- Evidence vocabulary: **21 types** total, listed in the table above. Each ghost has exactly five possible types, and all 30 combinations are unique (there are 15,504 possible five-type combinations).
- Every identity has exactly **five possible evidence types** drawn from the shared 21-type evidence vocabulary documented below.
- Five possible evidence types are a signature pool, not five mandatory pickups. Evidence must be produced by actual ghost behavior and confirmed with the correct tool or observation. The player may identify early from partial evidence and behavior; the journal should narrow candidates after every confirmed clue. Do not require 5/5.
- Every identity has exactly **five yellow-highlighted diary traits**: three visible from the start and two hidden until the associated behavior is personally experienced. Mark the two hidden traits H1/H2 below. Hidden trait occurrence per investigation follows the already-approved 90% neither / 9% exactly one (randomly select H1 or H2) / 1% both distribution. This roll affects whether those specific behaviors occur, not which ghost spawns.
- A trait must map to a real, testable gameplay event. A hidden trait cannot unlock merely from reading a page, scanning evidence, or seeing a generic manifestation.
- Give each ghost a readable counterplay. Strong abilities need observable tells, a cooldown, a range/condition, or a practical counter. Avoid unavoidable kills, speed-only identities, and traits that rely on model appearance.
- Equipment reactions must be identity-specific but fair: a tool can produce evidence, a non-evidence reaction, a weakness interaction, or no reaction. Do not let a single failed tool test automatically prove a ghost type unless the test is reliable and the journal explains its limits.
- Physical descriptions below describe behavior/animation staging, not fixed model appearance. The selected randomized model must never reveal identity.

### Roster: 30 provisional identities

Evidence codes (21 total):

| Code | Evidence | Primary confirmation |
|---|---|---|
| C | Cold Spot | thermometer |
| I | Residual Imprint | UV flashlight (surface-imprint mode) |
| R | Spirit Resonance | EMF reader |
| D | Displaced Objects | direct observation / motion sensor |
| W | Whispering | spirit box |
| S | Radio Static | radio-frequency detector |
| U | Ultraviolet Trace | UV flashlight (trail mode) |
| A | Automatic Writing | spirit writing book |
| E | Spectral Residue | ectoplasm detector or residue lens |
| O | Spirit Orb | video camera |
| L | Laser Interruption | laser/DOTS projector |
| B | Salt Disturbance | salt line or salt sensor |
| P | Photographic Anomaly | photo camera |
| F | Flame Reaction | candle/flame observation |
| Q | Ouija Response | Ouija board (valid planchette answer) |
| X | Electrical Interference | electrical monitor / circuit panel |
| K | Kinetic Manifestation | kinetic detector / controlled object test |
| T | Water Anomaly | water sensor / prepared water basin |
| V | Recorded Voice Anomaly | digital voice recorder |
| M | Mirror Anomaly | designated mirror / mirror camera |
| Y | Environmental Decay | Decay Detector (multi-material anomaly scan) |

Evidence distinctions: Ouija Response is confirmed only by a valid planchette response to a controlled question; a board lighting up or moving without a valid response is not enough. Electrical Interference is a repeatable ghost-caused change to powered circuits or equipment (lights flicker/switch, breaker trips, or tools temporarily lose power); Radio Static remains a separate signal captured by a radio-frequency detector. Kinetic Manifestation is controlled levitation, force, or coordinated movement of objects; Displaced Objects remains the observation of ordinary object movement and should not automatically count as kinetic evidence. Water Anomaly is a repeatable abnormal change in prepared water (ripples, level, temperature, or contamination) confirmed with a water sensor. Recorded Voice Anomaly is an anomalous response captured on a digital recorder and reviewed afterward; it is distinct from a live Spirit Box response. Mirror Anomaly is a reflection-only event that does not appear identically to the naked eye or on ordinary video. Residual Imprint means a localized touch/handprint-like mark; Ultraviolet Trace means a movement trail such as footprints or dragged marks; Spectral Residue means ectoplasmic material left by an interaction. They must look and behave differently so players can tell which test is relevant. Spirit Orb is a moving visual anomaly on a video feed; Laser Interruption is a structured interruption of a projected laser/DOTS field; Photographic Anomaly is a camera-only distortion captured in a still image; Flame Reaction is a repeatable response from a candle or other approved flame source. Salt Disturbance requires an actual crossing, displacement, or reaction at a placed salt line—not merely a ghost standing nearby.

1. **The Revenant** — Lore: a pursuer said to return to the place of its final struggle. Signature: commits to a detected target and accelerates only after maintaining line of sight. Staging: heavy, deliberate steps that become rapid. Evidence: A, L, B, P, F. Traits: (visible) gains speed after sustained visual contact; pauses briefly after losing sight; produces heavy floor resonance. (H1) investigates the last hiding place used by its target; (H2) breaks pursuit when a powered light is held steadily on its path. Counterplay: break sightlines early and change hiding locations; do not rely on outrunning it in a straight hall.
2. **The Wraith** — Lore: a presence carried by distant sounds rather than sight. Signature: prioritizes sound sources and can investigate through walls, but does not know the player's exact position. Staging: distant whispers and near-silent movement. Evidence: R, S, U, E, O. Traits: (visible) investigates loud interactions from farther away; leaves faint UV traces after crossing disturbed dust; has reduced footstep volume. (H1) follows a thrown object to its landing point; (H2) loses its investigation target when the player remains still and silent long enough. Counterplay: crouch/stop noisy actions and use deliberate sound lures away from routes.
3. **The Echo** — Lore: repeats the final moments of people who once lived in the house. Signature: revisits a player's last detected position and repeats sounds heard there. Staging: delayed footsteps, repeated knocks, and voice fragments. Evidence: C, I, D, W, Q. Traits: (visible) repeats a recent environmental sound; searches the last detected position longer than other ghosts; creates resonance pulses near repeated routes. (H1) repeats a player's interaction sound from a different room; (H2) leaves a second residual imprint at the last-known position after a failed search. Counterplay: relocate after making noise and verify audio with a second tool before following it.
4. **The Mourner** — Lore: a grieving presence bound to rooms where people were lost. Signature: responds to isolated players and sustained vocal/audio cues. Staging: muffled sobbing that shifts between rooms. Evidence: X, K, T, V, M. Traits: (visible) becomes more active when one player is separated; whispers intensify near its favored room; leaves residue after a grief-like event. (H1) follows a lone player's footsteps between rooms; (H2) becomes briefly passive when two players remain together in the same lit room. Counterplay: regroup and avoid chasing distant crying alone.
5. **The Hollow** — Lore: an empty presence that consumes the room's ambient sound. Signature: suppresses room tone before a sudden, short manifestation. Staging: sound vacuum, then a sharp close-range event. Evidence: I, U, A, E, O. Traits: (visible) reduces ambient sound in its current room; causes radio interference before appearing; manifestations are brief. (H1) silences a placed audio device for a short interval; (H2) retreats when multiple independent sound sources operate nearby. Counterplay: use audio monitoring and do not mistake silence for safety.
6. **The Widow** — Lore: a watcher attached to thresholds and abandoned bedrooms. Signature: favors isolated targets but hesitates while multiple players watch the same doorway. Staging: stationary silhouette-like presence and doorframe interactions; appearance is randomized. Evidence: C, R, D, W, S. Traits: (visible) lingers near doorways; opens doors more often when a player is alone; leaves hand-like traces after touching doors. (H1) changes rooms when two players watch its doorway together; (H2) begins a search toward the last room occupied by an isolated player. Counterplay: watch thresholds in pairs and avoid being cornered alone.
7. **The Bellman** — Lore: a former caretaker whose warning bell still sounds after death. Signature: uses chime patterns to bait investigators toward the wrong room. Staging: metallic chimes with distance-based direction. Evidence: B, P, F, Q, X. Traits: (visible) emits a repeating three-part chime; chimes grow louder near its active zone; leaves resonance after ringing. (H1) plays a false chime from a neighboring room; (H2) stops ringing when the player places a functioning audio recorder nearby. Counterplay: triangulate with two observations and do not follow a single sound cue.
8. **The Drowned** — Lore: a presence tied to a sealed well and waterlogged belongings. Signature: leaves damp environmental traces and moves more confidently through wet areas. Staging: dripping, wet footprints, and condensation. Evidence: L, K, T, V, M. Traits: (visible) creates condensation near its active room; leaves damp marks after interactions; disturbs water containers. (H1) creates a short-lived wet trail toward its previous room; (H2) becomes slower when forced across a dry salt line. Counterplay: inspect damp trails with UV and use dry thresholds to delay it.
9. **The Ashen** — Lore: a burned presence that leaves the smell and residue of a vanished fire. Signature: disrupts lights and leaves soot-like traces after interacting with electrical fixtures. Staging: faint crackle, brief light dips, drifting ash particles kept low-cost. Evidence: E, L, B, P, F. Traits: (visible) flickers nearby lights before some events; leaves residue around disturbed electrical fixtures; produces static bursts near switches. (H1) extinguishes a candle without starting a hunt; (H2) avoids a room where several stable lights remain powered. Counterplay: use battery lighting and record the order of electrical failures.
10. **The Lurker** — Lore: a presence that survives by remaining just outside direct attention. Signature: approaches when unobserved and withdraws when directly illuminated. Staging: peripheral movement and doorframe retreats. Evidence: R, D, W, A, O. Traits: (visible) prefers rooms connected by blind corners; withdraws when directly illuminated; produces whispers from just outside the player's view. (H1) advances while the player watches a different doorway; (H2) leaves a UV trace at the last corner it occupied. Counterplay: coordinate sightlines and use cameras to monitor blind spots.
11. **The Pilgrim** — Lore: a restless traveler repeating a route it can never finish. Signature: patrols a stable multi-room circuit and resists being lured far from it. Staging: recurring footsteps and repeated door interactions. Evidence: I, S, U, Q, X. Traits: (visible) repeats a predictable room circuit; produces resonance at route turning points; returns to its route after investigating a short distraction. (H1) changes its circuit after a door is blocked; (H2) pauses at the same floor marking during each circuit. Counterplay: map its route and place passive tools at route intersections.
12. **The Knocker** — Lore: a trapped presence that can only communicate through impacts. Signature: sends coded knocks and reacts to players knocking back. Staging: distinct wood/metal impact patterns. Evidence: C, K, T, V, M. Traits: (visible) produces patterned knocks; responds to a repeated knock within a limited window; knocks are stronger near its active room. (H1) changes its pattern after an incorrect response; (H2) creates a final knock at the opposite side of a closed door. Counterplay: record patterns and avoid treating random impacts as confirmed communication.
13. **The Pale Child** — Lore: a small lost presence that uses harmless-sounding distractions to separate investigators. Signature: creates distant toy-like sounds and retreats when approached by a group. Staging: soft taps, rolling-object sounds, short movement bursts. Evidence: C, I, R, D, U. Traits: (visible) moves small objects more often than heavy ones; creates distant tapping sounds; retreats when multiple players approach together. (H1) rolls an object toward an alternate route; (H2) leaves a small UV trace near a toy after an interaction. Counterplay: do not split up to chase small sounds; inspect the object source.
14. **The Seamstress** — Lore: a presence bound to fabric, curtains, and unfinished garments. Signature: manipulates hanging materials and can create visual movement without fully manifesting. Staging: curtains tighten, fabric shifts, thread-like residue. Evidence: W, S, A, E, O. Traits: (visible) disturbs curtains and hanging fabric; leaves UV traces on touched cloth; favors rooms with multiple fabric props. (H1) briefly binds a door handle with spectral thread, slowing interaction; (H2) withdraws when the affected fabric is removed from its fixture. Counterplay: inspect disturbed fabric and clear blocked exits before a hunt.
15. **The Gravedigger** — Lore: a caretaker of disturbed earth who follows the boundary between yard and house. Signature: favors exterior thresholds and tracks players who cross disturbed ground. Staging: gravel shifts, dirt marks, low dragging sounds. Evidence: B, P, F, Q, K. Traits: (visible) favors exterior/entry areas; disturbs gravel and loose ground; leaves residue near thresholds. (H1) follows a player who crosses its disturbed trail; (H2) avoids a threshold after salt is laid across it. Counterplay: inspect the yard and entry route; do not assume the ghost is always indoors.
16. **The Usher** — Lore: a vanished attendant who insists every visitor follow its chosen route. Signature: manipulates doors to funnel movement and may close routes behind players. Staging: latch clicks and doors moving in sequence. Evidence: L, X, T, V, M. Traits: (visible) interacts with doors in sequence; favors connected doorways; produces resonance near a recently moved door. (H1) closes the player's previous doorway after they pass; (H2) refuses to cross a doorway held open by a player. Counterplay: keep alternate exits open and use door wedges or cooperative positioning if later added.
17. **The Mimic** — Lore: a borrowed voice that learned to imitate the house's inhabitants. Signature: reproduces environmental audio and occasionally imitates a generic ghost event, but cannot perfectly reproduce tool-confirmed evidence. Staging: familiar knocks, footsteps, and fragments of ambient audio. Evidence: C, I, R, D, F. Traits: (visible) imitates one recently heard environmental sound; imitation is spatially offset from the real source; does not reproduce a valid tool reading on demand. (H1) imitates a teammate's recent interaction sound; (H2) repeats the same sound with a detectable timing error on a second playback. Counterplay: verify suspicious sounds with physical traces or independent sensors.
18. **The Watcher** — Lore: a presence that studies investigators from the far end of a room. Signature: tracks exposed players but delays approach while observed. Staging: long-distance stillness and sudden room changes. Evidence: U, O, L, B, P. Traits: (visible) remains at long sightlines; changes rooms when directly approached; produces whispers when a player turns away. (H1) closes distance during a camera-use animation; (H2) leaves an imprint at a vantage point used repeatedly. Counterplay: alternate observers and avoid staring down one corridor for too long.
19. **The Rattler** — Lore: a restless collection of loose objects that announces itself through clutter. Signature: moves small props to create sound trails and can trigger motion sensors in bursts. Staging: scattered impacts and rolling objects. Evidence: W, S, A, E, Q. Traits: (visible) moves multiple small objects in a short interval; creates a distinct rolling sound; leaves residue where objects gather. (H1) moves an object after a player picks it up; (H2) creates a false motion-sensor sequence using thrown props. Counterplay: distinguish object motion from entity movement using camera and sensor placement.
20. **The Hush** — Lore: a presence that steals the sound of those who enter its room. Signature: dampens player-generated sound locally, then uses the quiet to reposition. Staging: muffled footsteps and abrupt return of room tone. Evidence: I, X, K, T, V. Traits: (visible) dampens footsteps inside its active zone; radio static rises as sound fades; repositions during the quiet interval. (H1) suppresses a player's interaction sound once per event; (H2) produces a whisper directly behind a player when room tone returns. Counterplay: rely on visual sensors and maintain awareness of quiet intervals.
21. **The Lantern** — Lore: a keeper of extinguished lights that feeds on illumination. Signature: drains or redirects nearby light sources but is weakened by a stable, focused beam. Staging: light pools bend or dim, without changing model appearance. Evidence: E, O, L, P, M. Traits: (visible) dims nearby practical lights; causes static in powered light tools; favors dark rooms. (H1) redirects a placed light toward an empty doorway; (H2) pauses when a steady beam remains trained on its active area. Counterplay: use controlled illumination and keep spare batteries available.
22. **The Drifter** — Lore: a wandering presence with no permanent room. Signature: changes preferred room more often than other ghosts and leaves a trail of recent activity. Staging: scattered events across the floor plan. Evidence: D, W, S, U, B. Traits: (visible) changes active room periodically; produces weaker clues in any one room; leaves residue along its recent route. (H1) changes rooms after a tool is placed in its current room; (H2) repeats one interaction in the room it just left. Counterplay: deploy portable tools and avoid overcommitting to one room.
23. **The Wailer** — Lore: a warning voice heard before a tragedy repeats. Signature: emits a distinctive rising vocal cue before selected manifestations or hunts. Staging: distant wail with a clear directional fade. Evidence: C, R, A, F, Q. Traits: (visible) emits a rising vocal warning before some events; voice direction indicates its approximate room; causes radio interference during the warning. (H1) produces a false warning without a hunt; (H2) delays its hunt if the warning is recorded by a nearby camera/audio device. Counterplay: learn the difference between warning events and actual hunt transitions; use audio recording.
24. **The Collector** — Lore: a presence that gathers personal belongings into hidden piles. Signature: relocates small props and investigation items, but cannot steal equipped essentials. Staging: objects appear in clusters or vanish from their original spot. Evidence: W, X, K, T, V. Traits: (visible) relocates small loose props; clusters objects near its favored room; leaves UV traces on moved items. (H1) relocates one placed passive tool a short distance; (H2) creates a recognizable object cluster after a successful hunt search. Counterplay: photograph or mark equipment placement and keep critical tools equipped.
25. **The Marrow** — Lore: a brittle presence that moves in violent bursts and must recover afterward. Signature: short acceleration bursts followed by a clearly audible recovery period. Staging: bone-like clicks and abrupt footstep tempo changes. Evidence: R, D, S, A, M. Traits: (visible) accelerates in short bursts; emits clicks before accelerating; slows during recovery. (H1) burst triggers after a player crosses its line of sight twice; (H2) recovery lasts longer after it collides with an obstacle. Counterplay: break sight before the burst and use corners rather than long corridors.
26. **The Bound** — Lore: a presence anchored to a boundary it cannot willingly cross. Signature: obeys a hidden territorial limit until a specific disturbance shifts the anchor. Staging: repeated threshold stops and tension-like audio. Evidence: C, I, U, E, O. Traits: (visible) patrols a limited territory; pauses at a recurring threshold; creates resonance when reaching its boundary. (H1) anchor shifts after a marked object is moved; (H2) briefly crosses its boundary during a hunt but returns afterward. Counterplay: map its territory and avoid assuming a boundary is permanently safe.
27. **The Scribe** — Lore: a dead archivist who records the movements of those inside the house. Signature: alters written marks and leaves messages that change after player actions. Staging: scratching sounds, ink-like traces, pages turning. Evidence: L, B, P, F, Q. Traits: (visible) writes in placed books; messages change after nearby interactions; leaves UV traces around fresh writing. (H1) writes a false directional clue after a player reads the book; (H2) records a short fragment of the last sound heard in the room. Counterplay: photograph entries and compare revisions; do not follow writing without corroboration.
28. **The Fever** — Lore: an agitated presence that grows restless when investigators linger. Signature: escalates activity in response to sustained player presence, then cools down if the room is abandoned. Staging: rising pulse, increasingly frequent disturbances. Evidence: W, X, K, T, M. Traits: (visible) activity rises while players remain in its room; event frequency falls after the room is empty; resonance grows with escalation. (H1) accelerates a hunt if players keep operating equipment in its room; (H2) resets escalation after a sustained quiet interval. Counterplay: rotate investigators and tools rather than camping the active room.
29. **The Faceless** — Lore: a presence that cannot hold a stable manifestation. Signature: manifests in brief fragments and changes position when a player tries to approach. Staging: partial silhouettes, interrupted animations, short-lived traces; no fixed face/model. Evidence: O, L, B, F, V. Traits: (visible) manifestations end quickly; leaves traces at the point where it vanishes; avoids direct approach. (H1) manifests at the edge of a camera frame; (H2) creates a second trace at its next position after a player confirms the first. Counterplay: use cameras and UV promptly; avoid chasing a disappearing figure.
30. **The Undertaker** — Lore: a presence tied to the house's buried history and unfinished rituals. Signature: becomes more active around objective locations and can disrupt objective progress without silently invalidating it. Staging: low knocks and residue around objective props. Evidence: I, S, U, A, P. Traits: (visible) favors rooms containing active objectives; disturbs objective props before escalating; leaves residue around completed objective sites. (H1) relocates an objective clue without destroying it; (H2) begins a hunt after repeated failed interactions with the same objective. Counterplay: secure objective clues, vary approach, and never let the objective UI silently lose track of moved items.

### Roster validation rules before implementation

- Evidence signatures must be checked for ambiguity. Because early identification is a core goal, the journal should show candidate counts and recommend the next discriminating test; the full five-type pool is not a mandatory checklist.
- Trait statements must be specific enough to teach a player what to observe, but not so explicit that the diary reveals the ghost from appearance alone.
- Hidden traits are rare encounter variants and must not be required to identify or defeat the ghost. A player must still be able to finish a session if neither hidden trait occurs.
- The 90/9/1 distribution should be implemented as a deterministic, seedable per-investigation selection and statistically tested over many generated sessions. It must not reroll on room changes or reloads.
- Every ghost needs unit tests for its signature, trait-trigger conditions, ability cooldown/limits, counterplay, and false-positive resistance; integration tests should cover the relevant tools and journal.
- Balance review must check that no identity is strictly more lethal, more difficult to identify, or less counterable without a deliberate difficulty setting.
- Ghost model assignment must be independent of identity and evidence. Tests should verify all ten models can be assigned to every ghost identity and that model changes do not alter hitboxes, AI parameters, or journal output.
- These concepts are a design backlog, not a request to immediately implement all 30. Build a reusable AI/evidence/trait architecture and validate a small vertical slice first.


## Evidence vocabulary — 21 types (approved direction)

Evidence codes (21 total):

| Code | Evidence | Primary confirmation |
|---|---|---|
| C | Cold Spot | thermometer |
| I | Residual Imprint | UV flashlight (surface-imprint mode) |
| R | Spirit Resonance | EMF reader |
| D | Displaced Objects | direct observation / motion sensor || W | Whispering | spirit box |
| S | Radio Static | radio-frequency detector |
| U | Ultraviolet Trace | UV flashlight (trail mode) |
| A | Automatic Writing | spirit writing book |
| E | Spectral Residue | ectoplasm detector or residue lens |
| O | Spirit Orb | video camera |
| L | Laser Interruption | laser/DOTS projector |
| B | Salt Disturbance | salt line or salt sensor |
| P | Photographic Anomaly | photo camera |
| F | Flame Reaction | candle/flame observation |
| Q | Ouija Response | Ouija board (valid planchette answer) |
| X | Electrical Interference | electrical monitor / circuit panel |
| K | Kinetic Manifestation | kinetic detector / controlled object test |
| T | Water Anomaly | water sensor / prepared water basin |
| V | Recorded Voice Anomaly | digital voice recorder |
| M | Mirror Anomaly | designated mirror / mirror camera |
| Y | Environmental Decay | Decay Detector (multi-material anomaly scan) |

Evidence distinctions: Environmental Decay is a spatially coherent, entity-driven acceleration of deterioration across multiple nearby material classes: living plants lose color and vitality, flowers wilt and shed petals, wood develops fresh rot/mold, and exposed metal forms new corrosion. Confirmation requires a Decay Detector to register an anomalous multi-material decay signature that intensifies near the active source and is distinguishable from pre-existing damage, ordinary weathering, water damage, and Spectral Residue. A single wilted plant, rusty prop, or mold patch is never enough. This is an original Project Phantom evidence system, not a Flower Pot interaction copied from another game. Residual Imprint means a localized touch/handprint-like mark; Ultraviolet Trace means a movement trail such as footprints or dragged marks; Spectral Residue means ectoplasmic material left by an interaction. They must look and behave differently so players can tell which test is relevant. Spirit Orb is a moving visual anomaly on a video feed; Laser Interruption is a structured interruption of a projected laser/DOTS field; Photographic Anomaly is a camera-only distortion captured in a still image; Flame Reaction is a repeatable response from a candle or other approved flame source. Salt Disturbance requires an actual crossing, displacement, or reaction at a placed salt line—not merely a ghost standing nearby.

**Assignment rule:** exactly five possible evidence types per ghost; no duplicate five-type combinations across the 30-ghost roster. Evidence is generated by behavior and confirmed by the corresponding equipment or observation. A failed test is only negative evidence when the test conditions are reliable; otherwise it is inconclusive. Evidence types are separate from the five diary traits.


### Added evidence design notes (seven new types)

- **Ouija Response (Q):** the board must answer a valid prompt through a measurable planchette movement, letter/number sequence, or deliberate response. Random movement, player-caused movement, and ambient knocks do not count. Include a cost/risk to using it and clear conditions for a valid test.
- **Electrical Interference (X):** the ghost causes a repeatable electrical event such as light flicker, switching, breaker disruption, or temporary loss of power to powered tools. This is separate from Radio Static (S), which is a radio-frequency signal. Provide a visible tell and prevent ordinary hunt interference from automatically confirming it.
- **Kinetic Manifestation (K):** the ghost demonstrates force beyond ordinary displacement: lifting, suspending, accelerating, or coordinated manipulation of multiple objects. Displaced Objects (D) is simpler object movement observed by players/sensors; K requires a distinctive controlled force event.
- **Water Anomaly (T):** prepared water changes abnormally (ripples without contact, rising/altering level, temperature shift, or unnatural contamination). Use a controlled basin or sensor and account for player/object disturbances.
- **Recorded Voice Anomaly (V):** a digital voice recorder captures a distinct anomalous phrase or response that can be reviewed after recording. Keep it separate from live Spirit Box communication; random noise or ambiguous audio is inconclusive.
- **Environmental Decay (Y):** a unique, multi-material deterioration phenomenon. Nearby living plants visibly lose vitality and color, flowers wilt and shed petals, wood develops fresh rot/mold, and exposed metal forms new corrosion. The changes build gradually and form a spatial gradient around the entity's active area; they are not instant prop swaps or ordinary set dressing. A dedicated **Decay Detector** confirms an anomalous multi-material signature and helps localize its source. One damaged object alone is inconclusive. Controls must reject pre-existing wear, weathering, water damage, and Spectral Residue. This is an original Project Phantom system, not a Flower Pot copy.
- **Mirror Anomaly (M):** a reflection shows a brief figure, movement, or room state that is not present in direct view. Use designated mirrors and a repeatable observation rule; avoid confusing it with Photographic Anomaly (P), which is a still-camera capture.

All seven additions are proposed evidence classes for the future system, not implemented features. Environmental Decay is now part of the 21-type vocabulary, but its five-identity assignments must be audited so all 30 signatures remain unique. Each requires an unmistakable confirmation rule, suitable tool/interaction, false-positive controls, and accessibility/performance testing.


## Investigation journal — manual evidence marking and ghost elimination (approved direction)

The in-game journal must support the tactile deduction workflow inspired by Demonology. This is a planned feature for Project Phantom; it is not yet implemented.

### Evidence marking
- Show all 21 evidence types in a clear, scrollable evidence page with a distinct icon, short name, and relevant tool hint.
- Each evidence row is manually cycle-markable through three states: **unknown** (default), **confirmed** (circled/highlighted), and **ruled out** (crossed out/struck through). A further tap returns it to unknown. Provide a visible state legend and accessible labels so color is never the only signal.
- Confirmed means the player has personally observed a valid positive test. Ruled out means the player completed a reliable negative test under valid conditions. Inconclusive or interrupted tests remain unknown and must never auto-cross out evidence.
- Marking is a player notebook action; it must not silently claim the game has verified an event. Where the game itself has a reliable confirmed test result, it may offer a one-tap “Mark confirmed” action, but the player retains control.
- Prevent the same evidence from being both confirmed and ruled out. Changing its state replaces the prior state.

### Ghost candidate elimination
- Display the ghost roster alongside or in a dedicated journal page. Candidates incompatible with confirmed or ruled-out evidence are automatically dimmed/struck through and clearly labeled **ruled out by evidence**; never silently hide them.
- Players may also manually cross out a ghost based on observed behavior or a deduction. Manual eliminations are tracked separately from evidence-derived eliminations and can be undone.
- A ghost manually crossed out remains excluded from the player's shortlist until restored, but its row can still be opened to review its traits and behavior notes.
- Show the number of remaining candidates and explain why a candidate is excluded (for example, a confirmed evidence mismatch, a reliable ruled-out evidence match, or the player's manual mark).
- If the player changes an evidence mark and a previously excluded ghost becomes compatible again, automatically restore its evidence-derived candidate status. Do not erase a separate manual cross-out.
- Allow the player to select one final ghost as their identification guess. Selection is distinct from crossing out; show a clear selected state and permit changing the guess before submitting the investigation.
- If the selected ghost conflicts with the current evidence, warn the player and explain the conflict rather than silently changing the selection.

### Candidate filtering rules
- Every ghost has exactly five possible evidence types in its signature, selected from the shared pool of 20.
- A confirmed evidence type must belong to a candidate's five-type signature. A reliably ruled-out evidence type must not belong to that signature. Unknown evidence does not affect filtering.
- Keep the evidence state separate from the ghost's diary traits, behavior observations, and the player's final guess.
- The journal is a deduction aid, not a mandatory five-clue checklist. Candidate filtering begins after the first mark and supports early identification from partial evidence and behavior.
- The system must preserve uncertainty: a failed test with invalid conditions cannot rule out evidence, and a ghost must not be eliminated solely because a hidden/rare diary trait did not occur.

### Interaction and presentation
- Design for both mouse/keyboard and touch: click/tap to cycle evidence states; click/tap the ghost's elimination control to cross it out or restore it; use a separate action to select a final guess.
- Use clear notebook visuals: pencil circles for confirmed evidence, hand-drawn strike-through for ruled-out evidence and eliminated ghosts, subdued ink for unavailable candidates, and a distinct marker for the selected guess.
- Add undo/reset controls for evidence annotations and manual ghost eliminations, with a confirmation prompt before clearing all marks.
- In co-op, evidence and manual annotations should be player-specific by default; shared team evidence/notes can be considered as an explicit multiplayer setting later.

### Acceptance tests
- Evidence cycles unknown → confirmed → ruled out → unknown without overlapping states.
- Confirmed and ruled-out marks correctly filter all 30 signatures.
- Inconclusive tests never change evidence or candidate states.
- Changing or clearing a mark recalculates evidence-derived candidates without deleting manual ghost eliminations.
- Manual ghost elimination can be undone and never changes the underlying ghost signature.
- Final ghost selection is separate from elimination and can be changed before submission.
- Candidate count and exclusion reasons remain correct after every state change.

**Status:** approved design framework only. Do not claim the journal UI, marking interactions, candidate filtering, persistence, or multiplayer sharing are implemented until built and tested.

## Challenge-only supernatural and mythological roster — approved framework (2026-12-06)

**Approval:** The user approved expanding Challenges with eight optional entity categories, three entities per category. This is a design/framework decision only. It does not authorize changing the normal investigation mode or implementing the systems yet.

### Absolute mode separation

- **Normal Investigation remains ghost-only.** Its existing 30-ghost identity framework, 20 ghost evidence types, ghost equipment, ghost journal, and ghost AI remain the canonical original game experience.
- **All 24 new entities, their evidence vocabulary, and their dedicated equipment are Challenge-only.** They must never spawn in normal Investigation.
- The Challenge setup screen has one independent include/exclude toggle per category, including **Ghosts**. Ghosts are enabled by default to preserve the original Challenge experience. Every new category is opt-in by default.
- If only Ghosts is enabled, the Challenge runs the existing ghost rules and ghost equipment only. If Ghosts is disabled, no ghost can spawn and no ghost-only evidence/tool can appear.
- Enabling multiple categories creates a mixed eligible encounter pool. Unless a later explicit challenge modifier requests multiple simultaneous entities, select one encounter identity from the enabled pool; do not silently spawn one entity from every enabled category.
- Category toggles are eligibility controls, not guaranteed spawn rates. The challenge's encounter-count, selection weighting, and difficulty rules are configured separately and must be visible to the player.
- A disabled category contributes no spawn candidates, evidence, equipment, objectives, journal entries in the active encounter, or category-specific effects.
- When multiple categories are enabled, each entity is investigated with its own category evidence. Never treat one category's clue as evidence for another category or as one of the 20 ghost evidence types.
- The Challenge journal must keep **Ghost Evidence** and **Mythic/Other Entity Evidence** in separate sections. Mixed challenges may show both sections, but each candidate is filtered only by its own evidence rules.
- Load Challenge-only evidence tools conditionally from enabled categories. Do not add these tools to the normal Investigation inventory or the default ghost equipment pool.
- Use shared underlying interaction/AI infrastructure where practical, but separate data namespaces, evidence IDs, confirmation rules, spawn filters, and journal classification. No cross-mode contamination.

### Approved starting roster — 24 provisional identities

| Category toggle | Three provisional entities | Category identity direction |
|---|---|---|
| Mythical Beasts | Griffin, Manticore, Basilisk | Physically grounded creature encounters: territorial, predatory, or gaze/line-of-sight pressure |
| Demons | Asmodeus, Lilith, Astaroth | Deception, temptation/compulsion, and environmental corruption |
| Angels | Seraphim, Cherubim, Fallen Angel | Radiance, guarded territory, and concealed/altered perception |
| Folkloric Beings | Kitsune, Tikbalang, Domovoi | Shapeshifting, misdirection, and household/threshold behavior |
| Legendary Creatures | Dullahan, Yeti, Kraken | Ominous pursuit, extreme environmental presence, and large-scale movement |
| Gods / Deities | Anubis, Susanoo, Hecate | Domain-based manifestations, relic/symbol reactions, and mythic trials |
| Elemental Beings | Djinn, Ifrit, Nymph | Air/fire/nature or other environmental manipulation, differentiated by entity |
| Cryptids | Mothman, Chupacabra, Jersey Devil | Unverified-animal-style tracking, acoustic, and biological investigation |

Names and game interpretations are provisional. Some categories overlap in folklore and popular usage; the category is a gameplay classification, not a claim that traditions universally agree on taxonomy. A being's name must not be treated as proof of a single canonical appearance or behavior.

### Cultural and lore handling

- Treat all names as inspiration for clearly labeled fictional Project Phantom adaptations, not authoritative depictions of living religions or cultural traditions.
- Do not portray every folkloric being as hostile. Domovoi, for example, is represented in Slavic accounts as a household guardian whose behavior can be protective or troublesome depending on context; it should support a neutral/helpful behavior possibility rather than being reduced to a monster.
- The Tikbalang's descriptions vary across Philippine sources and periods. Its game design must not claim one horse-headed depiction is universal. Preserve a clear Filipino folklore attribution in its journal entry and avoid blending it with unrelated regional beings.
- Deities and angelic/demonic figures come from distinct religious and cultural traditions. Use respectful, fictionalized domain-inspired encounters; do not present Project Phantom's mechanics as theological fact, and avoid treating all divine beings as ghosts or demons.
- Record the tradition/region and the source basis for each entry when the individual entity bible is written. Separate attested folklore from original game invention.

### Challenge-only evidence and equipment framework

Create a separate namespaced evidence registry (for example, `challengeEvidence`) and a separate Challenge equipment registry. The following are proposed evidence families and dedicated tools; individual entity signatures, confirmation thresholds, false-positive controls, and final balance are still to be designed.

| Category | Challenge-only evidence families | Dedicated Challenge equipment |
|---|---|---|
| Mythical Beasts | Claw/impact trace; shed material; territorial marking; heavy or aerial movement signature | Track scanner; biological sampler; structural-vibration sensor |
| Demons | Corruption residue; anomalous sigil/inscription; compulsion pulse; ward reaction | Corruption analyzer; sigil imager; ward-response detector |
| Angels | Radiance spectrum; harmonic resonance; luminous residue; localized field distortion | Light spectrometer; harmonic receiver; photonic residue plate |
| Folkloric Beings | Glamour distortion; threshold sign; shapeshift residue; household disturbance | Glamour mirror; threshold reader; morphic scanner |
| Legendary Creatures | Omen trace; massive passage signature; deep vibration; anomalous water/air displacement | Omen lens; seismic/sonar unit; environmental displacement meter |
| Gods / Deities | Domain manifestation; relic resonance; symbolic inscription; domain-field change | Relic analyzer; domain probe; inscription imager |
| Elemental Beings | Elemental signature; phase/material change; thermal or pressure anomaly; environmental reaction | Elemental probe; thermal-pressure meter; particle/material sampler |
| Cryptids | Biological trace; unexplained track pattern; acoustic signature; thermal silhouette | Field bio-kit; track-cast scanner; directional microphone / IR trail camera |

Evidence is not a generic collectible. Each type needs a repeatable confirmation procedure, clear tool feedback, environmental controls, and a way to distinguish it from ordinary world events. A failed or interrupted test is inconclusive unless its conditions are known to be reliable. Similar-looking evidence in different categories must have distinct IDs, tool interactions, journal descriptions, and confirmation logic.

### Challenge setup and inventory behavior

- Present eight category controls plus Ghosts as large, readable include/exclude buttons or toggles in the Challenge setup. Each category shows its name, short description, and number of eligible identities (three for each new category; the ghost count follows the active ghost roster).
- Clearly display the selected category pool before starting. Include quick actions such as Ghosts Only and Clear All only if they preserve the individual toggle states predictably.
- Default configuration: Ghosts ON; all seven new categories OFF. This guarantees existing ghost-only Challenge behavior until the player opts in.
- Equipment preview updates from the selected categories. Ghost equipment appears only when Ghosts is enabled; each new category contributes only its own Challenge tools.
- If the player disables a category after selecting a related entity or objective, clear/revalidate the dependent selection and explain why. Never leave an impossible objective or stale evidence in the session.
- In mixed challenges, the journal groups evidence by category and shows which entity families can produce each clue. A clue from one category cannot rule out a candidate in another category.
- Challenge results identify the selected encounter category and entity, and list only evidence/tools relevant to that encounter.

### Individual entity design contract

Before any of the 24 entities is implemented, its design entry must define: lore attribution and adaptation note; alignment (hostile, neutral, or potentially helpful); behavior loop; perception/senses; manifestation tells; abilities and limits/cooldowns; weaknesses and counterplay; category-specific evidence signature; dedicated tool interactions; false-positive cases; difficulty scaling; solo/co-op behavior; and mobile performance requirements. Visual design must not make identity trivially solvable if the intended investigation is behavioral/evidence-led.

### Development order and acceptance gates

1. Complete a source-aware entity bible for all 24 candidates and review category boundaries.
2. Define separate typed contracts for Challenge entity identity, category, evidence, equipment, spawn eligibility, and journal filtering.
3. Prototype one entity from one category without changing the normal ghost path.
4. Add category toggles and verify the default Ghosts-only configuration exactly preserves existing Challenge behavior.
5. Add category-specific evidence and tools in isolated registries, then test one category at a time.
6. Add mixed-category eligibility and journal separation; validate that evidence cannot cross-filter between categories.
7. Test all-off prevention, each category individually, all categories together, Ghosts-only, non-ghost-only, invalid objective combinations, and mobile performance.

**Status:** approved design framework; not implemented. No new entity, Challenge toggle, evidence type, equipment item, journal section, spawn behavior, or gameplay code is claimed to exist yet. The Phase 2 environment refresh remains the current implementation priority.

---

## Progression, field supply shop, and map item spawns (2026-12-06)

### Shared player progression and economy — implemented baseline

- Player progression is shared across investigations and the Field Supply screen. The persistent profile uses localStorage key `project-phantom-profile-v1`.
~~New profiles start at Level 1 with 0 credits and a free starter equipment kit: EMF Reader, UV Light, Thermometer, Motion Sensor, and Spirit Box.~~
- **Updated starter loadout (approved 2026-12-07):** new profiles start at Level 1 with 0 credits and receive nine free starter items every investigation: EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box, Flashlight, Laser Projector, Spirit Writing Book, and Video Camera. All nine are available at the map's equipment walls; the player's carry capacity still limits how many can be held at once.
- Research XP thresholds currently defined in code: `[0, 100, 250, 450, 700, 1000, 1400, 1850, 2350, 2900]`.
- Successful case rewards: 15 XP per evidence clue plus 60 XP completion bonus; 20 credits per clue plus 120 credits completion bonus. A five-clue correct case currently awards 135 XP and 220 credits.
- Incorrect/unsuccessful cases still award partial participation/evidence rewards (15 XP and 30 credits base bonus, plus evidence-based rewards according to the progression implementation).
- Case IDs prevent duplicate payouts. ~~Profile progress and purchased equipment persist across reloads.~~ Persistent profile progression (XP, level, and credits) remains saved across reloads; purchased field equipment is temporary and lasts for one investigation only.
- ~~Purchase validation checks ownership, player level, and available credits.~~ One-run purchase validation must check player level and available credits; buying a tool adds it to the current investigation only and must not grant permanent equipment ownership.
- ~~Specialist equipment catalog currently includes RF Detector (180 credits, Level 2), Spirit Writing Book (240 credits, Level 3), and Residue Sampler (400 credits, Level 4). The starter kit remains free.~~ Updated catalog direction: Spirit Writing Book is moved into the free nine-item starter set. RF Detector (180 credits, Level 2) and Residue Sampler (400 credits, Level 4) remain purchasable specialist tools for one investigation; credits persist, purchased tools do not.
~~Current implementation filters ghost case selection against the player's permanently owned tools.~~ Updated: case selection now checks the current run's available starter and purchased specialist equipment. The current three implemented ghost profiles are Revenant, Wraith, and Echo; do not imply the full 30-ghost framework is already playable.
- The Field Supply UI has an Equipment category. Classes, Perks, Skills, and Maps tabs are placeholders marked “SOON”; their actual catalogs, unlocks, and purchase/equip systems remain future work.
- Main implementation files: `src/progression/Progression.js`, `src/progression.css`, `src/investigation/Session.js`, `src/investigation/CaseFiles.js`, and `src/main.js`.
- Progression tests: `scripts/progression-test.mjs` and `scripts/progression-ui-test.mjs`; CI invokes both.

### Map-based item spawning — newly approved design requirement, not implemented

- Maps should contain a small randomized set of discoverable world items rather than having every useful item always appear in the same place.
- Each map should spawn **at least 2 and at most 4 items per run** (inclusive). The actual count is randomized within this range.
- Item selection and/or spawn placement should be **probability/weight based**. Each eligible item has a configurable spawn chance or weight; items that fail their roll are not spawned.
- Enforce the 2–4 total-item range without breaking the individual probability rolls: design a clear fallback/selection pass so a map does not end with fewer than two items, and stop adding items once four have spawned.
- Spawn locations should be selected from authored, safe spawn points on that map. Avoid placing items inside walls, inaccessible spaces, the player's immediate spawn point, or directly on top of objectives/evidence interactions.
- Item pools and weights can vary by map. A map may have common, uncommon, and rare finds; exact item catalog, weights, and rarity percentages are **not decided yet** and must not be invented as finalized balance.
- Spawned items should be world pickups/interactables with clear but restrained visual feedback. Do not use glowing evidence markers or visual indicators that reveal hidden evidence locations.
- Define whether each pickup is a consumable, temporary aid, resource, objective item, or collectible before implementation. Keep map pickups distinct from evidence clues and from permanent equipment purchases unless a future design explicitly connects them.
- Multiplayer future rule: spawn the map's item set once per match and define pickup ownership/availability deliberately (shared world pickup by default is a reasonable starting point, but requires approval before implementation).
- Acceptance tests should verify: count never below 2 or above 4; probability/weight selection is respected statistically; fallback guarantees the minimum; no duplicate unique pickups unless allowed; all locations are valid and reachable; map pools are isolated; and deterministic seeded runs are reproducible for tests.

### Legacy browser/Android verification notes — historical only

~~The dated browser, Vite, Android APK, WebView, localStorage, and GitHub Actions implementation notes in this section are retained only as historical context. They are not current implementation instructions or verification for the Roblox Studio project. Do not continue these platform tasks.~~

## Current verification and next implementation gates

- Current active branch for all work: `True-Mergeable67` only. This branch rule supersedes all older branch references in historical notes.
- Android build run `47657840894` completed successfully. Browser/screenshot workflow `47657840856` was still running its desktop/mobile interaction step at the last recorded check; do not claim it passed until completion is verified.
- The older recorded gameplay commit and CI run above are historical and have been superseded by the current Mergeable67 baseline.
- Next progression milestone: implement actual Classes, Perks, Skills, and Maps catalogs using the same persistent profile, level gates, currency, and unlock rules.
- Next map-content milestone: design the map item catalog and per-map weighted spawn tables, then implement deterministic spawn selection with the 2–4 count guarantee and tests.
- Keep all current ghost-only evidence and tools isolated from future Challenge-only supernatural categories.
- Approximate planning estimates at the last update: 28% overall, 50% investigation, 35% progression/economy. These are rough scope estimates, not measured test coverage; revise after inspecting completed work.
- 2026-12-07 04:24 UTC+08:00 (Claude): agent handoffs now live in `docs/agent-updates/CLAUDE.md` and `docs/agent-updates/CHATGPT.md`. `case-files-test` now passes after the `EVIDENCE` page-context fix; the workflow still fails later at `scripts/ghost-profiles-test.mjs:33` (setEntity falls back when tools are not owned). Details and suggested fix are in the Claude handoff file. Browser/screenshot verification is still not green.


### Hidden admin progression terminal — implemented, verification pending

- A hidden admin terminal is included in the standard browser/Android game source, not limited to development builds. Activation: tap/click the PHANTOM wordmark seven times quickly while on the main menu.
- The terminal accepts custom whole-number amounts for levels and credits. Level grants advance the existing XP value to the corresponding real XP threshold; ordinary level gates, shop availability, profile display, and saved progression remain connected.
- Grants persist in the existing project-phantom-profile-v1 local profile. Maximum clearance is Level 10; profile credits are capped at 1,000,000,000. Negative, fractional, and over-limit inputs are rejected.
- Tests added to scripts/progression-test.mjs and scripts/progression-ui-test.mjs. CI/local execution has not yet been confirmed for this implementation.
- This is intentionally a hidden local cheat, not secure authorization. Anyone who discovers the gesture can use it on that device/profile; it does not provide server-authoritative multiplayer admin permissions.
### Hidden admin password gate — added, CI pending

- The seven-tap PHANTOM logo gesture now opens a password prompt first; the admin controls remain hidden until authentication succeeds.
- Password verification uses a SHA-256 digest, with the raw passphrase omitted from source and project documentation. Five failed attempts trigger a 30-second temporary lockout. Environments without Web Crypto fail closed.
- Browser test coverage checks the prompt, incorrect-password lockout, successful authentication, and then the existing level/credit grant flow.
- This remains a client-side local cheat, not secure server-side authorization. A determined user with access to the client bundle can inspect or attack the verifier; it must not grant multiplayer authority.
- CI for the current Mergeable67 head is pending; do not mark verified until both browser and Android workflows complete successfully.
- 2026-12-07 04:51 UTC+08:00 (Claude): Phase 2 lighting mood added without new lights: per-room tints on the existing lights and three unlit moonlight floor patches under the windows (`MoonlightPatches`). Static checks only; brightness needs screenshot review. Light budget stays at nine (hemisphere, directional, six point lights, flashlight spot), enforced by `environment-collision-test`.


## Existing ghost behavior pass — 2026-12-07

- The active roster remains exactly three ghosts: Revenant, Wraith, and Echo. No new identities or evidence signatures were added.
- First behavior slice implemented: Revenant gains up to +0.9 hunt speed after maintaining visual pursuit for 1.15 seconds, with momentum decaying after line of sight is lost; Wraith holds an investigated sound source for 2.2 seconds after reaching it; Echo makes a 1.25-unit secondary sweep around the last-known position after reaching it during search.
- Shared safeguards remain: wall/door line of sight, closet hiding, indoor boundary, grid navigation, bounded movement, search/cooldown states, and reset behavior.
- Browser regression coverage now seeds the complete tool inventory so profile selection tests exercise the requested identity instead of Session's compatibility fallback, and checks the three distinct behaviors.
- **Verification status:** GitHub Actions runs for the behavior changes are still in progress; do not mark the pass verified until desktop/mobile tests and Android build complete successfully. No real-device performance test has been performed.

## Equipment and graphics decisions — 2026-12-07

- **Backpacks are approved as equipment/tool items.** Add backpacks to the Equipment catalog alongside investigation tools; do not classify them as cosmetic-only clothing or character accessories. ~~Their exact gameplay function (for example, capacity, extra slots, carried supplies, or other utility), pricing, unlock rules, and balance are not decided yet.~~ Approved capacity: base inventory holds 4 items; carrying a backpack increases capacity to 8 items (+4). Backpack lifecycle is approved as temporary: buying it equips it for the current investigation only, grants +4 slots (4 → 8), and it must be purchased again for the next investigation. Price and unlock rules remain undecided.
- **Future graphics toggle:** the previous three-choice set ~~Performance / Balanced / Quality~~ is superseded by the planned five choices: **Low, Medium, High, Max, and Custom**. The toggle is explicitly deferred to a later task; do not build it as part of Phase 2 equipment work.
- ~~Low through Max should scale actual visual workload, not only render resolution: model/detail budgets, lighting and shadows, fog, particles, and visual effects should have tier-appropriate limits for mobile. Max targets the best supported presentation; Low prioritizes stable play on the target Android device.~~
- ~~Custom should expose individual controls for render resolution, lighting/shadows, fog, particles, and visual effects, with validated limits and saved settings. Keep the default safe for mid-range Android hardware.~~
- The approved 3D presentation upgrade includes distinct 3D models for investigation equipment, functional screens/indicators/animations where appropriate, first-person investigator hands/holding poses, and later full investigator models. Preserve gameplay/evidence logic while upgrading presentation.
- **Status:** backpacks and the equipment/investigator presentation upgrades remain subject to their own implementation and verification. The five-choice graphics toggle is a future task; its detailed preset behavior and Custom controls are intentionally not locked or implemented yet.


## Equipment walls, nine-item starter set, and one-run loadout — 2026-12-07

- **Nine free starter items every investigation:** EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box, Flashlight, Laser Projector, Spirit Writing Book, and Video Camera. This is Project Phantom's approved nine-item starter roster, adapted to its own evidence/tool design. It is not a claim that every tool has already been implemented.
- **Physical equipment walls:** place two item-display walls close to the map's player spawn. Mount the starter tools on visible holders/shelves. Purchased tools for the current investigation also appear on these walls. Keep this station separate from the approved randomized 2–4 world-item spawn system.
- **Physical pickup flow:** players walk up to a tool and pick it up; it automatically occupies the next free inventory slot. It is not a menu-based loadout assignment. Each carried item occupies one slot and can be selected individually. If all slots are full, the pickup is rejected until the player frees a slot.
- **Inventory capacity:** 4 carried items without a backpack; 8 with a backpack (+4). Dropping an item frees its slot. Desktop number-key/scroll selection and mobile slot controls should select the corresponding carried item.
- **One-investigation purchases:** buyable tools are purchased for the current investigation only. They are available at that run's equipment walls and are removed from the carried/available loadout when the investigation ends. Players must purchase them again for a later investigation. Do not persist purchased-tool ownership.
- **Persistent economy:** player credits, XP, and level remain persistent. Deduct the purchase cost once when a one-run tool is bought; do not erase earned credits when the run ends.
- **Backpack lifecycle (approved 2026-12-07):** the backpack is a one-investigation purchase, just like other buyable equipment. It raises capacity from 4 to 8 slots (+4), is removed when the investigation ends, and must be repurchased for the next investigation. XP, level, and remaining credits persist; the backpack itself does not.
- ~~**Implementation status:** design approved; physical walls, automatic slot pickup, 4/8-slot inventory, temporary purchases, and backpack capacity behavior are not yet implemented or verified.~~ Updated status is recorded in the Phase 1 implementation note below; the two finished physical equipment walls remain Phase 2.


## Phase 1 — Inventory and temporary equipment implementation — 2026-12-07

- Added `src/investigation/Inventory.js`: four base slots, eight with the temporary backpack (+4), first-free-slot pickup, duplicate/full rejection, slot selection, dropping, and run reset.
- Added nine free starter items to the catalog and ~~temporary ground-level pickup row near spawn~~ (superseded by the Phase 2 wall-mounted station): EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box, Flashlight, Laser Projector, Spirit Writing Book, and Video Camera. These are functional placeholder displays; the two detailed wall-mounted equipment stations remain Phase 2.
- Added desktop number-key selection, mouse-wheel cycling, mobile slot buttons, and drop controls. Dropped tools return to the world; the flashlight beam is disabled when the flashlight is dropped.
- RF Detector and Residue Sampler remain one-investigation purchases. They are staged as world pickups only when purchased; credits, XP, levels, and reward history persist. Pending purchases survive a reload before the case starts, while an interrupted active investigation expires its purchased gear without refunding credits.
- Migrated old profiles away from persistent `ownedTools` while preserving XP, credits, level progression, and rewarded-case history.
- Registered Backpack as a temporary equipment catalog item and connected its 4-to-8-slot capacity behavior. Its shop purchase is intentionally disabled until the user decides its price and unlock level; no values were invented.
- Added focused inventory tests and updated progression, browser UI, case-file, and ghost-profile test fixtures. The GitHub Actions desktop/mobile and Android workflows are running; implementation is not marked verified until those runs pass.
- Scope boundary: no changes to Claude-owned `House.js`, `Controls.js`, `Lighting.js`, or `docs/agent-updates/CLAUDE.md`. Equipment pickup placeholders are created in the game layer and will be replaced by the two detailed physical walls in Phase 2.

## Backpack purchase and pickup implemented — 2026-12-07

- User approved the temporary backpack price and gate: **250 credits, Level 2**. This supersedes the earlier Phase 1 note that left the backpack shop entry unpriced and disabled.
- The backpack is a one-investigation purchase. The shop checks both the Level 2 gate and 250-credit balance, deducts 250 credits once, and prevents a duplicate purchase during the same run.
- After purchase, a distinct 3D backpack pickup appears at the field equipment station near spawn. Collecting it expands the inventory from four to eight slots (+4); it does not consume one of those slots.
- If the backpack is not collected, or the investigation ends / is interrupted, the temporary purchase expires. Credits are not refunded, and the backpack is not permanently owned.
- Added progression and browser UI coverage for level lock, insufficient credits, exact deduction, duplicate purchase, pre-case reload persistence, pickup visibility/collection, eight-slot expansion, and run/interruption expiry.
- **Verification:** Vite build and Android APK build passed on the updated implementation. The full desktop/mobile browser interaction workflow is still running; do not mark the browser suite passed until its result is available.
- ~~Phase 2 still owns the finished two-wall equipment station~~; the current backpack remains a functional pickup placeholder until its dedicated wall bay is collected.
- 2026-12-07 10:23 UTC+08:00 (Claude): the screenshot workflow now captures and uploads screenshots even when a test fails (`if: always()`), so visual review of the house is no longer blocked by unrelated test failures. The job result still reflects the test failure. Latest known CI: Android APK build passes; interaction workflow failed at `progression-ui-test.mjs:115` on `930aca9`.


## Legacy browser prototype — physical equipment walls — 2026-12-07 (not Roblox implementation)

~~The equipment-wall code, browser tests, and CI notes in this historical section describe the old browser prototype only. They do not count as Roblox equipment or Phase 2 implementation.~~

- Added `src/world/EquipmentStation.js` with two weathered wall-mounted stations near the outdoor spawn: Investigation Instruments and Recording & Specialist Equipment.
- Installed all nine free starter tools in dedicated bays: EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box, Flashlight, Laser Projector, Spirit Writing Book, and Video Camera. The existing House.js flashlight crate/model is reused; Claude-owned files were not edited.
- Added three reserved paid bays: RF Detector, Residue Sampler, and Backpack. They remain hidden until purchased; a successful shop purchase immediately reveals its bay, and case reset restores the correct run-purchase visibility.
- Replaced the temporary ground pickup row with distinct low-poly tool models, shelves, aged wood panels, metal framing, screws, engraved-style labels, numbered bays, and non-light-emitting status indicators. No dynamic lights were added. Wall-panel collision bounds are registered from Game.js into the existing Controls collider list; Controls.js itself remains untouched.
- Added a throttled aim prompt showing the equipment name and E pickup hint. Existing mobile interaction button and inventory capacity/full-inventory rules remain in use.
- Added `scripts/equipment-station-test.mjs` and the `test:equipment-station` command; included it in the desktop/mobile CI test sequence.
- **Graphics scope:** the planned Low / Medium / High / Max / Custom toggle is deferred to a later task. The previous detailed tier-workload and Custom-control bullets above are crossed out as not part of this phase.
- **Verification pending:** the first collider-integrated CI build exposed a source newline-escaping error; the literal escapes were corrected in commit `e7a4f24`, and fresh desktop/mobile plus Android workflows are running. Do not mark the tests/build as passed until those completed results are checked. No real-device test has been performed.
- ~~**Ownership:** only `Mergeable67` was updated.~~ This is a legacy browser-prototype note and is not the current Roblox branch instruction. Current work targets `True-Mergeable67` only. Claude-owned historical browser files and `docs/agent-updates/CLAUDE.md` were not edited.
- 2026-12-07 10:30 UTC+08:00 (Claude): CI run on `bb43059` passed every environment collision check including the new moonlight and light-budget checks; it failed only at ChatGPT's intentionally red `equipment-station-test` (module not written yet). Screenshot artifact uploads now, but Claude cannot download it; visual review needs the user to attach images from the run page.

## Legacy browser equipment-wall side-placement correction — 2026-12-07

- Repositioned the two equipment walls to opposite outer edges of the yard, rotated inward toward the central approach. The front-door-to-yard route remains open.
- Relocated all 12 pickup models, labels, bay numbers, and status markers with their corresponding wall; all pickup models face inward.
- Moved wall collision bounds to the yard edges so they protect the wall panels without spanning the central path.
- Added regression assertions for a clear central doorway corridor, side-wall placement, pickup coordinates/orientation, and desktop/mobile doorway traversal. Screenshot workflow now captures the equipment wall on desktop and mobile.
- Verification status: implementation commit is awaiting CI results; no new passing test/build or real-device test is claimed yet.


## Legacy browser equipment-wall doorway fix — historical verification — 2026-12-07

- Final station placement uses two inward-facing side walls at the outer yard edges. All twelve tool pickups are offset 0.62 local units forward from the wall panels, preventing models from intersecting the boards and keeping them reachable from the yard.
- Collision bounds are side-mounted and leave the center approach/doorway corridor clear. Regression tests cover side placement, central route clearance, pickup offset/orientation, and desktop/mobile traversal. Screenshot workflow captures both left and right walls at desktop and mobile sizes.
- Commits: regression tests `0dba1d4`; side-wall layout `a4a8b18`; dual-wall screenshot capture `02cc071`; pickup-in-front regression test `6079763`; pickup offset `f754087`.
- **Verification not confirmed:** GitHub Actions reported failure for both screenshot/smoke and Android build workflows on the latest attempts. The connected GitHub job-log endpoint returned no downloadable logs, so the failing step cannot be isolated here. No passing CI, APK build, or screenshot artifact is claimed for this correction. No real-device test has been performed.
- Next validation needed: inspect the failed job logs in GitHub Actions, resolve the reported step, then rerun the full desktop/mobile suite and Android APK build.
- 2026-12-07 13:05 UTC+08:00 (Claude): CI runs on `f754087` and `5121000` did not start: GitHub reports failed account payments or an exceeded spending limit. Those failures are billing, not code; equipment-wall relocation commits are therefore unverified. Both workflows now cancel superseded runs (`concurrency`) to save Actions minutes.


## Roblox Phase 1 — Studio foundation scaffold — 2026-12-08

- Created the Roblox-native project under `roblox/` to preserve the legacy browser prototype and its root `src/` tree. Added a Rojo project mapping and pinned Rojo 7.7.1 through Rokit.
- Added initial shared configuration/catalog modules for game constants, the three approved starting ghost names (Revenant, Wraith, Echo), the nine approved starter equipment items, and an explicit pending-port marker for the canonical 21-type evidence catalog and unique five-evidence signatures.
- Added server bootstrap, player lifecycle attributes, server-created request/update RemoteEvents, an allowlisted snapshot request, and a basic per-player request rate limit. Added a client bootstrap and a small status HUD.
- **Studio baseline:** the open Classic Baseplate was used as a clean starting place. The Luau hierarchy was created directly in Studio and mirrored into the repository. Play test started successfully; Output showed both server and client bootstraps ready with no reported errors. A client request/response test returned the expected lobby status and the player-ready attribute was true.
- Saved the Phase 1 foundation copy at `/storage/emulated/0/Download/ProjectPhantom-Foundation.rbxlx` (historical 82-instance baseline). The newer Phase 2 copy is listed below; neither file is a published Roblox experience.
- **File Sync:** Rust Studio File Sync is attached to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/roblox/default.project.json`. Four mapped folders are recognized, 22 file-backed instances matched, and the latest status showed no pending changes or errors. Workspace is intentionally outside the current Rojo/File Sync mappings.
- **Still not implemented in Roblox:** ghost AI/hunts, evidence gameplay, diary traits, the full equipment system, inventory, progression, persistence, and complete audio/scare direction. The outdoor flashlight pickup is the only first-slice equipment interaction. EvidenceCatalog remains pending the canonical evidence audit; no DataStore access is enabled.
- Phase 1 verification remains a Studio Play boot and request/response smoke test. Phase 2 verification is recorded in the following section; no full gameplay, exploit, mobile-device, or performance test has been performed.


## Roblox Phase 2 — Blackthorn House environment and first interactions — 2026-12-08

- Built `workspace.BlackthornHouse` in the connected Rust Studio session. The model contains **252 descendants** and six readable areas: foyer, living room, kitchen/dining, hallway, bedroom, and utility/storage.
- Added the front porch and steps, gable roof, framed windows, house plaque, weathered facade, furniture, rugs, kitchen and utility props, overgrown yard, broken approach path, fence lines, bare trees, mailbox, and outdoor equipment crate.
- Added a dusk lighting setup, Atmosphere fog, restrained ColorCorrection/Bloom, and a small number of practical PointLights. This is a first visual pass; no target-device performance profile is claimed.
- Added five interactive doors, one closet hide/exit prompt, and one outdoor flashlight pickup prompt. All seven active prompts use a 10-stud range and disable line-of-sight gating for touch-friendly interaction.
- Server interaction script validates player distance. Door open/close was exercised; closet hide/exit was exercised, including restoration of player visibility, movement, and closet collision; respawning while hidden restores the closet and clears the player's hidden attribute.
- Flashlight pickup was exercised and grants a Tool with a Handle and SpotLight. Beam activation is wired to Tool.Activated but has not been separately verified in a real player session.
- Edit-mode acceptance assertions passed: six areas, five doors, seven active prompts, outdoor spawn, authored ground, and exterior plaque. Play mode started with no Output errors or warnings; server/client foundation bootstraps and the Blackthorn interaction script reported ready.
- ~~Saved copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-Phase2.rbxlx` (342 total place instances; 385,918 bytes at the final save). The original `ProjectPhantom-Foundation.rbxlx` remains the open Studio file and still has unsaved edits; the Phase 2 copy was saved separately to preserve it.~~ Historical first environment snapshot; current active project and backup paths are recorded in the latest whole-house repair section.
- File Sync remains attached to the original Foundation place and maps four existing code/config folders. The Workspace builder and interaction scripts are Studio-authored and are tracked as source snapshots under `roblox/studio-build/`; they are not auto-applied by File Sync.
- ~~**Not complete:** full room-by-room collision traversal, furniture snag checks, mobile hardware/touch testing, performance profiling, flashlight beam activation, ghost AI/hunt integration, and publishing.~~ Historical status before HouseDesign-6 route acceptance. Studio Play-mode navigation now passes 6/6 routes; physical mobile/touch checks remain open. Flashlight beam activation passed on HouseDesign-2. Ghost AI/hunt integration, publishing, and persistence remain incomplete. `PhantomHidden` and `PhantomSafe` still need to be honored by future ghost AI.


## Blackthorn House roof and exterior geometry repair — 2026-12-08

- The user's reported "errors" were visual/design flaws, not script Output errors. Connected to the live Rust Studio MCP session and inspected the current place.rbxl house from front, side, and isometric views.
- Confirmed the original gable roof had no triangular front/rear infill, the 18-stud wall tops intersected the roof slopes, the eave fascia floated well above the actual roof edge, and the window/door proportions were too tall for a clean roofline.
- Reworked the tracked BlackthornHouseBuilder.lua and live Studio ModuleScript:
  - Added four correctly oriented WedgePart gable infills (front/rear, west/east).
  - Brought wall/partition tops to the roof eave line (10.8 studs above the ground reference).
  - Aligned the two fascia boards to the roof eaves at X = ±47.5, Y = 11.75, and widened the ridge cap slightly.
  - Rescaled and lowered exterior windows/shutters and brought the front door/frame and all five doors into proportion with the revised wall height.
  - ~~Set build version to Phase2-Blackthorn-RoofRepair-3.~~ Superseded by `Phase2-Blackthorn-HouseDesign-6`.
- ~~Edit-mode acceptance passed: six areas, five doors, seven prompts, four gable infills, two fascia boards, wall/eave alignment, door/frame proportions, and the existing exterior plaque/ground/spawn checks. House has 256 descendants; place has 346 total instances.~~ Historical RoofRepair-3 snapshot; superseded by the HouseDesign-6 acceptance results below.
- ~~Play smoke-test caveat: Play launched, but the client reported Roblox CoreGui built-in script timeouts (PortalTeleportGUI and InspectAndBuy) while the device/editor was under load. No Output entries containing Blackthorn were found. This is not recorded as a clean Play run; door/closet/flashlight interactions were not re-exercised after the geometry rebuild.~~ Later HouseDesign-2 Play checks passed for door open/close, closet hide/exit, flashlight pickup, and flashlight beam activation; CoreGui timeouts remain.
- Saved active project place: /storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl.
- Saved share/backup copy: /storage/emulated/0/Download/ProjectPhantom-Blackthorn-RoofRepair.rbxlx (346 instances).
- ~~The earlier Phase 2-only save path ProjectPhantom-Blackthorn-Phase2.rbxlx is the latest place copy.~~ ~~It is superseded by the RoofRepair copy above.~~ The RoofRepair copy was subsequently superseded by `ProjectPhantom-Blackthorn-HouseDesign-6.rbxlx`.
- Next: inspect the remaining exterior/interior design details and perform a low-load Play interaction pass. Keep Phase 3/ghost AI paused until the house design pass is accepted.


## Whole-house Blackthorn design repair — 2026-12-08 (latest)

- User authorized the previously proposed whole-house repair with `+`. Work stayed on `True-Mergeable67` and used the connected Rust Studio MCP session.
- Replaced the five solid exterior wall sections with split geometry around all five window apertures (front living, front kitchen, west bedroom, east utility, and rear). Translucent panes now sit in the wall plane; geometry assertions confirm the openings are not blocked by the original walls.
- Rebuilt all five door model pivots around their hinge edges. Corrected inset-panel and knob transforms for 90-degree doors, and added timber jambs/headers to the four interior thresholds.
- Closed the narrow centerline gaps between the mirrored front/rear gable wedges with two infill panels. Raycasts from outside now hit the new infill at both gable centers.
- Added 18 low-cost roof seam ribs, four exterior corner timbers, and eight yard-edge stones. Slightly improved ambient visibility and softened fog while keeping the dusk horror mood and adding no dynamic lights.
- Updated live `Workspace.BlackthornHouseBuilder` and tracked builder source. ~~Final build version: `Phase2-Blackthorn-HouseDesign-2`.~~ Superseded by HouseDesign-6. The builder reproduces the apertures, hinge pivots, door frames, gable-center infills, 30 roof/yard details, and lighting tune. Workspace remains outside the four File Sync mappings; source is tracked in `roblox/studio-build/`.
- **Edit-mode acceptance passed:** six rooms, five real window apertures, five hinge-edge pivots, four interior door frames, four gable wedges plus two center infill panels, two fascia boards, seven prompts, and 30 roof/yard detail parts. House descendants: 316; saved place instances: 406.
- **Play interaction retest passed:** front door opened and closed; closet hide/exit restored visibility, safety attributes, and movement; flashlight pickup granted the Tool; clicking while equipped enabled the SpotLight beam. Roblox CoreGui `PortalTeleportGUI` / `InspectAndBuy` scripts still timed out under editor/device load; no Blackthorn-specific Output errors were observed.
- **Saved:** active place `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-6.rbxlx` (466,298 bytes; 409 instances).
- ~~**Still open:** full room-by-room collision traversal, physical mobile-device input/performance profiling, and final lighting review on target hardware.~~ Studio Play-mode navigation acceptance now passes 6/6 routes. Physical mobile/touch input, target-device performance, and final target-device lighting review remain open. Phase 3 remains paused.
- ~~The prior roof-only state `Phase2-Blackthorn-RoofRepair-3` and backup `ProjectPhantom-Blackthorn-RoofRepair.rbxlx` are the latest house baseline.~~ ~~Current baseline: `Phase2-Blackthorn-HouseDesign-2`.~~ ~~~~Current baseline: `Phase2-Blackthorn-HouseDesign-6`.~~ Current baseline: `Phase2-Blackthorn-HouseDesign-7`.~~ Current baseline: `Phase2-Blackthorn-HouseDesign-7`.


## Whole-house traversal and collision acceptance — 2026-12-08 (latest)

- Continued the user's approved `+` work on `True-Mergeable67`, using the connected Rust Studio MCP. Re-read the project docs and relevant engineering/QA skills before testing.
- **Entrance defect found by regression:** the old `FrontDoorFrame` was a single collidable panel spanning the doorway. Replaced it with separate left/right jambs and a header. The front entrance is now a real opening while preserving the trim style.
- **Rear-room doorway alignment:** moved the BedroomDoor and UtilityDoor leaf centers to Z=19.5, aligned with the rear partition gaps. Adjusted both rear partition A/B segments to create a 7.8-stud opening while retaining the six-room plan.
- **Collision cleanup:** FoyerRunner, LivingRug, and BedroomRug are decorative and now have `CanCollide=false`. Door interaction code now disables a leaf's collision while it opens/remains open, then restores collision after closing. Closed doors remain collidable.
- ~~**Latest build:** `Phase2-Blackthorn-HouseDesign-6`.~~ Superseded by HouseDesign-7; live builder and interaction scripts remain tracked in `roblox/studio-build/`.
- **Edit acceptance passed:** 6 rooms, 5 doors, 7 prompts, 4 gable wedges, 2 fascia boards, five window apertures, five hinge pivots, front frame split into jambs/header, rear door alignment, rug collision flags, and 30 exterior detail parts. ~~House descendants: 318.~~ Superseded by HouseDesign-7: 321 descendants / 296 BaseParts.
- **Play-mode traversal acceptance passed:** all six routes returned `PathStatus.Success`: outdoor spawn→foyer, foyer→living, foyer→kitchen/dining, foyer→hallway, hallway→bedroom, and hallway→utility/storage. The repeatable script is `roblox/studio-build/BlackthornHouseTraversalAcceptance.lua`; it temporarily opens doors and restores their original pivots/collision.
- **Character movement checks:** the R15 test character physically reached foyer, living room, kitchen/dining, hallway, and bedroom in a sequential pass. A separate safe-waypoint movement pass reached bedroom and utility/storage. Some multi-room MoveTo sweeps with coarse/smoothed waypoints clipped doorway corners or chose furniture-edge destinations; these are not treated as proof of a manual-player collision defect. Use safe room targets and the dedicated route acceptance script for repeatable checks.
- **Performance sample in Studio:** 293 BaseParts, 318 house descendants, 4 dynamic lights, 234 collidable parts, 262 shadow-casting parts, and 240 physics FPS at the current saved graphics quality level 1. The memory API returned 0, so no memory figure is claimed. This is an editor sample, not a mobile-device benchmark.
- **Runtime caveat:** CoreGui `PortalTeleportGUI` and `InspectAndBuy` timeouts continue on Play startup. Filtering Output for `Blackthorn` found no house-specific warnings/errors.
- **Saved active place:** `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`. ~~**Backup:** `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-6.rbxlx` (466,298 bytes; 409 place instances).~~ Superseded by HouseDesign-7 backup (470,358 bytes; 412 instances). Studio reports no unsaved changes.
- **File Sync:** attached and in sync; 4 mapped folders, 22 matched instances, zero pending changes/diff.
- **Still open:** physical mobile-device/touch testing, target-device frame-time/memory/thermal profiling, final lighting review on target hardware, and a prompt-driven Play retest of the new open-door collision toggle. The HouseDesign-7 door collision toggle was confirmed through live prompt input: opening sets `Open=true` and `CanCollide=false`; closing sets `Open=false` and restores `CanCollide=true`. Phase 3 remains paused until the house is accepted.
- ~~HouseDesign-2 was the latest saved house baseline.~~ Current baseline: `Phase2-Blackthorn-HouseDesign-6`.


## HouseDesign-7 identity plaque + final door interaction verification — 2026-12-08

- **Regression found:** the checked-in acceptance test referenced an exterior plaque that was missing from the saved model. The previous builder source placed the plaque across the entry opening at Y=8.4, which would have been an obstruction if rebuilt.
- Added a properly mounted identity plaque in the front gable above the entry header: non-colliding timber frame, dark metal face, readable `BLACKTHORN HOUSE` SurfaceGui label, and two small brass rivets. Plaque and frame do not block character movement.
- Updated `Workspace.BlackthornHouseBuilder` live source and `roblox/studio-build/BlackthornHouseBuilder.lua` to build the corrected plaque. Live place version advanced to `Phase2-Blackthorn-HouseDesign-7`.
- Added a regression assertion for plaque existence, exact label, non-collision, and placement above the entrance. **Edit-mode acceptance passed:** 6 rooms, 5 doors, 7 prompts, 4 gable wedges, 2 fascia boards, corrected plaque, 5 window apertures, 5 hinge pivots, rear doorway alignment, non-colliding rugs, and 30 roof/yard details. House: 321 descendants / 296 BaseParts.
- **Play-mode navmesh acceptance passed 6/6 routes**: spawn→foyer, foyer→living, foyer→kitchen/dining, foyer→hallway, hallway→bedroom, hallway→utility/storage.
- **Live door prompt test passed:** simulated client ProximityPrompt hold opened the front door; server state became `Open=true`, `DoorLeaf.CanCollide=false`, action text `Close`. A second prompt hold closed it; state became `Open=false`, collision restored to true, action text `Open`.
- Saved active place: `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`. Backup: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-7.rbxlx` (470,358 bytes; 412 instances). Studio reports no unsaved changes after save.
- Current house sample: 296 BaseParts, 234 collidable parts, 261 shadow-casting parts, 4 dynamic lights, 7 prompts, 5 doors. This is a Studio sample, not a mobile hardware benchmark.
- Remaining: physical mobile/touch traversal, target-device frame-time/memory/thermal profiling, final lighting review on target hardware. Roblox CoreGui `PortalTeleportGUI` / `InspectAndBuy` timeouts remain; no Blackthorn-specific Output errors were seen. Phase 3 remains paused pending house acceptance.
- ~~HouseDesign-6 was the latest saved baseline.~~ Current saved baseline: `Phase2-Blackthorn-HouseDesign-7`.


## Blackthorn architectural redesign — approved direction (2026-12-08)

~~Status: approved design brief; implementation is beginning.~~ **Current status: first additive implementation slice built and verified in Studio; the wider redesign remains in progress.** Preserve the six-area floor plan, room connections, five interactive doors, closet hiding interaction, flashlight pickup, investigation routes, and mobile-friendly performance budget. Do not replace working gameplay geometry or silently change interaction behavior while dressing the house.

### Design read and art direction

- Reading this as a first-person paranormal investigation location: an inhabited-but-abandoned Victorian country manor with grounded architectural history, restrained decay, and room-specific storytelling. The result should feel authored, not like a generic asset pack or random horror-prop scatter.
- Architectural language: asymmetrical Victorian country-house massing, timber-and-plaster gables, weathered masonry plinth, deep window reveals, substantial eaves/fascia, a legible entrance porch, coherent chimney/roof junctions, and believable rainwater goods. Preserve Blackthorn's identity and current house footprint unless a measured collision-safe adjustment is necessary.
- Material palette: smoke-dark stained timber, desaturated slate, aged lime plaster, soot-dark masonry, oxidized iron, faded textile, and small restrained aged-brass accents. Avoid uniform brown tinting, shiny plastic-looking wood, excessive gold trim, and arbitrary color variation. Wear must follow believable causes: water staining below leaks, soot around hearth/chimney, hand wear near handles, edge wear on furniture, dust in undisturbed corners.
- Lighting: maintain a low dynamic-light budget. Prioritize authored value contrast, window light direction, existing practical fixtures, layered ambient occlusion-like geometry/shading, and localized low-cost emissive details. No blanket fog-darkening to hide weak geometry; retain readable navigation and investigation tool visibility.
- Composition: each room needs a clear focal point, secondary prop grouping, circulation clearance, believable furniture scale, and a distinct emotional/story beat. Decoration must not obstruct door swings, ProximityPrompts, hiding access, or player routes.

### Exterior scope

- Refine the silhouette and roofline: coherent ridge/eaves/fascia, gable infill, chimney integration, restrained seam/rib detail, and consistent roof material scale.
- Improve facade depth: masonry foundation/plinth, layered corner/door/window trim, recessed apertures, sill/drip details, shutters where appropriate, and structurally plausible porch supports/steps.
- Add only purposeful exterior details: rainwater downpipes/gutters, weathering gradients, selective ivy/vegetation, broken but navigable path stones, layered planting, and a coherent fence/yard boundary. Avoid evenly spaced decorative repetition and floating trim.
- Keep the entry plaque integrated into the gable composition and clearly readable without blocking the doorway.

### Interior scope by area

- Foyer/hall: architectural wall paneling, skirting/architraves, a strong entrance vignette (console, mirror, runner, coat/umbrella traces), ceiling/lighting hierarchy, and a visual line that guides players deeper into the house.
- Living room: fireplace/hearth/mantel as the focal anchor, believable seating group and table proportions, aged upholstery, curated family-history details, and subtle evidence of abandonment.
- Kitchen/dining: coherent cabinet construction, counter/sink/appliance detailing, practical storage, believable table/chair arrangement, and restrained signs of interrupted domestic life.
- Bedroom: bed/wardrobe/bedside furniture with proper construction detail, layered bedding, curtains, personal objects, and a distinct private-history narrative; retain clear access to the closet/hiding interaction where relevant.
- Utility/storage: functional washer/storage/shelf layout, pipes/utility hardware, damp/water-damage storytelling, and a colder, more utilitarian material character.
- Yard/approach: believable path hierarchy, vegetation silhouettes, fence construction, porch transition, and a readable approach to the entrance/equipment area.

### Quality bar and anti-slop rules

- No indiscriminate prop spam, identical repeated clutter clusters, generic spooky symbols, random blood splashes, arbitrary decals, or decorations with no spatial/story reason.
- No single-detail pass that merely adds many parts. Improve proportion, silhouette, depth, construction logic, material response, lighting hierarchy, and composition together.
- Every new part must justify its visual or gameplay purpose; use shared materials and merged/simple geometry where possible. Keep collision disabled on purely decorative detail unless a deliberate collider is required.
- Keep doorways, prompts, furniture clearance, hiding routes, flashlight pickup, and player traversal valid. Prefer non-colliding decorative meshes/parts and avoid transparent overdraw.
- Acceptance requires Edit-mode structural checks, six-route Play traversal, live interaction regression (doors, closet, flashlight), Output review, saved place + backup, and honest mobile/performance caveats. Physical-device testing is still required before claiming mobile-ready.

### Implementation sequence

1. Capture/review current exterior and room views; audit builder hierarchy, dimensions, materials, lighting, collision, and prompt locations.
2. Establish shared material/detail conventions and a measured exterior architecture pass.
3. Redress each interior as a bespoke room composition, validating clearances after each area.
4. Refine lighting and atmosphere within the existing practical-light budget.
5. Run acceptance and Play regressions; save active place and a named backup.
6. Update builder/source, acceptance scripts, README, memo, game plan, and ChatGPT handoff; commit only to `True-Mergeable67`.

~~Approval baseline: `Phase2-Blackthorn-HouseDesign-7` (412 place instances).~~ **Current build:** `Phase2-Blackthorn-HouseDesign-8`; builder and art-pass source agree in Studio and Git.

## Blackthorn manor redesign — first implementation slice — 2026-12-08

- Continued the approved design scope only on True-Mergeable67 and through the connected Rust Studio MCP. Studio was rechecked in Edit mode before edits; active place had no unsaved changes.
- Added tracked ModuleScript source roblox/studio-build/BlackthornHouseArtPass.lua. The pass creates/replaces only workspace.BlackthornHouse.ArtDirectionPass, is additive and idempotent, and keeps all decorative BaseParts non-colliding.
- Integrated the art pass into BlackthornHouseBuilder.lua; new build identifier is Phase2-Blackthorn-HouseDesign-8. Studio rebuild created 317 decorative BaseParts; house has 588 descendants. The art pass adds a chimney/crown, stone plinths, half-timber gable studs, porch construction detail, gutters/downpipes, wainscot fields, ceiling joists, sofa/chair/wardrobe joinery, kitchen cabinet/sink/backsplash details, bed/curtain details, washer controls, utility pipework, and yard path edging.
- Updated BlackthornHouseAcceptance.lua with art-pass presence, part-count, and non-collision checks. The first test run correctly exposed a mismatched expected wainscot child name; corrected the assertion to the actual generated LivingWainscot_Top instance.
- Edit acceptance passed: 6 rooms, 5 doors, 7 prompts, 4 gable wedges, 2 fascia boards, 263 decorative art BaseParts, 642 house descendants. Re-running the art pass preserved the same BasePart count (idempotency passed).
- Play traversal passed 6/6: spawn→foyer, foyer→living, foyer→kitchen/dining, foyer→hallway, hallway→bedroom, hallway→utility/storage. All doors were restored after path checks.
- Live door prompt passed: front door opened and closed through ProximityPrompt input; Open attribute and collision state changed correctly (open = non-colliding, closed = colliding).
- Saved active place: /storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl. Backup: /storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8.rbxlx (877,289 bytes; 734 total place instances). Studio reports Edit mode and no unsaved changes.
- File Sync remains attached and synced with zero changes; Workspace art-pass modules are intentionally outside its mapped paths and are tracked in roblox/studio-build/.
- CoreGui PortalTeleportGUI and InspectAndBuy built-in scripts still time out during Play startup. No Blackthorn-specific error was observed in the Play acceptance run.
~~Still open: bespoke room composition and prop storytelling need another visual pass; lighting/material balance, physical mobile/touch traversal, target-device performance, and full closet/flashlight Play regression on HouseDesign-8 remain unverified. Do not call mobile-ready. Phase 3 remains paused.~~
- Updated by HouseDesign-8 second pass: room-story vignettes, atmosphere tuning, and closet/flashlight Play regression now pass. Physical mobile/touch traversal and target-device performance remain unverified; do not call mobile-ready. Phase 3 remains paused.

## Blackthorn HouseDesign-8 — second storytelling and atmosphere pass — 2026-12-08

- Continued the approved `+` scope on the sole authorized branch `True-Mergeable67`, using the connected Rust Studio MCP. No other branch or Claude-owned handoff was modified.
- Updated `Workspace.BlackthornHouseArtPass` and tracked `roblox/studio-build/BlackthornHouseArtPass.lua` to `Blackthorn-Manor-ArtPass-2`. The additive pass remains deterministic and idempotent; it replaces only `BlackthornHouse.ArtDirectionPass`.
- Added room-specific narrative details: stopped foyer clock and umbrella stand; family portraits, mantel keepsake, and book stack in living; interrupted tea setting in kitchen/dining; travel trunk and letter in bedroom; catch bucket and damp-wall trace in utility; selective ivy at porch columns.
- Tuned atmosphere for better depth/readability: FogStart 120, FogEnd 360, Atmosphere Density 0.22 and Haze 1.25, with restrained ambient/color-grade changes. Retuned the existing four practical lights; added no dynamic lights.
- **Edit verification:** 368 decorative art-pass BaseParts; 693 Blackthorn House descendants; every art-pass BasePart remains non-colliding. Rebuild/idempotency check preserved 368 parts. Five story-vignette anchors and four-light budget passed.
- **Play verification:** all six navmesh routes passed and all doors were restored. Flashlight pickup and beam activation passed. Closet hide and exit passed; hidden/safe attributes returned to false.
- Play startup still reports Roblox CoreGui `BulkPurchaseApp` and `PortalTeleportGUI` script timeouts. Project Phantom server/client bootstraps and Blackthorn interactions started; do not describe Output as completely clean.
- ~~Save-place tool calls did not return a successful save confirmation in this session; active place and named backup save remain to be reconfirmed before calling the handoff complete.~~
- Physical mobile/touch traversal, target-device performance, and final target-device visual review remain open. Do not claim mobile-ready. Phase 3 remains paused.


## Save recovery checkpoint — 2026-12-08

- **Confirmed through Rust Studio MCP:** active Edit-mode place saved to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; the post-save session reports unsaved_changes=false.
- **Confirmed backup:** copy saved to `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-8-ArtPass2.rbxlx` (2,856,021 bytes; 785 instances). The active place remains the original .rbxl file.
- **Live validation after save:** six rooms; Blackthorn-Manor-ArtPass-2; 368 decorative art parts; zero decorative collisions; all five story-vignette anchors; four dynamic lights. Edit-mode Luau assertions passed.
- **File Sync:** attached and reports synced; all four configured mappings are present and no pending changes/errors are reported. Workspace builder/art/interactions remain intentionally outside those mappings and manually tracked.
- **Still open:** no second Studio window is connected; ArtPass Studio/Git text-format mismatch has not been semantically reconciled; physical mobile/touch traversal, target-device performance and final target-device visual review remain unverified. Phase 3 remains paused. Claude handoff remains read-only.


## HouseDesign-9 spatial and visual refinement — 2026-12-08

- The previous HouseDesign-8 visual state is **not accepted**; the user reported multiple design errors and a rushed/bland result. This audit supersedes any earlier wording that implied the house was fully design-complete.
- Performed multi-angle Studio inspection of front, rear, west, and east elevations, plus foyer, living room, kitchen/dining, hallway, bedroom, and utility/storage.
- Confirmed spatial defects: foyer chair rail crossed the entry instead of following the side walls; hiding closet occupied the hallway centerline; kitchen counter/sink run was 25.8 studs away from the upper cabinets; washer and storage shelf dominated utility circulation; bedroom travel trunk intersected the wardrobe footprint; outdoor spawn sat beyond the estate gate and faced away from the house.
- Corrected those defects. Kitchen worktop and cabinet run now align; a compact island adds a useful work surface; washer and shelving are placed on opposite edges with a clear aisle; trunk no longer overlaps wardrobe; closet is against the hall side wall and hidden-player CFrame derives from its pivot; spawn is now at (0, 0.4, -77) facing +Z toward the house.
- Added `roblox/studio-build/BlackthornHouseRefinementPass.lua` (`Blackthorn-Manor-Refinement-1`), called after ArtPass-2 by the builder. It adds 320 non-colliding parts: projecting front bays, side/rear pilasters and trim, gable oculi, a layered portico pediment, estate gate/planting, ~~interior roof lining and rafters~~ (roof-only dressing; separate room ceilings were still missing), window curtains, hall portraits, kitchen island details, and utility dressing.
- Current versions: `Phase2-Blackthorn-HouseDesign-9`; base `Blackthorn-Manor-ArtPass-2`; refinement `Blackthorn-Manor-Refinement-1`. The six-room shell and all five doors/seven prompts are preserved.
- **Edit acceptance passed:** 6 rooms, 5 doors, 7 prompts, 358 ArtPass-2 BaseParts, 320 refinement parts, all refinement parts non-colliding, four dynamic lights, and 1,101 total place instances (976 BaseParts).
- **Play acceptance passed:** 7 navigation routes (spawn→foyer, foyer→living/kitchen/hall, hall→bedroom/utility/hiding closet); front-door open/close and collision restoration; closet hide/exit with hidden/safe attributes restored; flashlight pickup and beam activation.
- **Saved and verified:** active place `/storage/emulated/0/-Project-Phantom-True-Mergeable67/place.rbxl`; backup `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-9-Refinement1.rbxlx` (1,352,671 bytes; 1,101 instances). Rust Studio reports `unsaved_changes=false`.
- File Sync remains attached and synced with zero pending changes/errors. Only the four configured replicated/server/player paths are mapped; Workspace builder/art/interactions/refinement modules remain manually tracked in Git.
- Roblox CoreGui startup still reports module timeouts (SettingsHub, ChatSelector, AvatarExperienceUIKit, PurchasePrompt, BackpackScript, and related CoreScripts). These were client/CoreGui errors; no Blackthorn-specific runtime error appeared in the tested interactions.
- **Still open:** user's final visual approval, physical mobile/touch traversal, target-device performance profiling, and target-hardware visual review. Do not claim mobile-ready. Phase 3 remains paused until the user accepts the house. Claude handoff remains read-only and unchanged.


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


## Blackthorn live audit and first authored model pass — 2026-12-08

- Reconnected to Rust Studio and confirmed place 100609045865870 ("test"), Edit mode, File Sync attached to `/storage/emulated/0/-Project-Phantom-True-Mergeable67/roblox/default.project.json`, four mapped paths present, zero pending changes, and zero file/place differences. The Studio session reported `unsaved_changes=true` before edits; no overwrite or publish to the cloud place was attempted.
- Saved a pre-edit recovery copy: `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-LiveBaseline-2026-12-08.rbxlx` (4,265,363 bytes; 1,249 instances).
- Visual baseline: front facade was legible but too symmetrical/low-profile for the Victorian manor brief; foyer and living room lacked focal prop composition from player height; kitchen, dining, and bedroom were more furnished; the hall remained visually sparse. Existing six-room geometry, doors, prompts, facade, and yard were retained.
- Added `BlackthornManorVignettePass.lua` with five named Model assemblies: `FoyerArrivalVignette`, `LivingRoomInterruptedReading`, `KitchenLatePreparation`, `DiningTableLastService`, and `BedroomNightstandMemory`. Total: 81 anchored BaseParts; all are non-colliding, non-touching, and non-queryable. The pass replaces only its own folder and is idempotent.
- Wired the vignette pass into `BlackthornHouseBuilder.lua` after ArtPass-2, spatial refinement, and room ceilings. Updated the refinement pass to preserve the live dusk lighting tune on future builds; no new dynamic lights were added and the four-light budget remains unchanged.
- Extended the Edit-mode acceptance script to check the five Model assemblies, minimum 80 decorative pieces, anchoring, and non-interactive flags.
- **Verification:** live Edit-mode acceptance passed: 6 rooms, 5 doors, 7 prompts, 4 gable wedges, 2 fascia boards, 358 ArtPass-2 parts, 320 refinement parts, 5 vignette Models, 81 vignette parts, and 1,156 house descendants. Vignette module validation also passed.
- **Play status:** server bootstrap, client bootstrap, and Blackthorn interaction script emitted their ready messages. Play startup then hit Roblox built-in CoreScript timeouts (including StarterScript/GraphQL/CoreGui modules). No Blackthorn-specific or Project Phantom script errors were returned by filtered Output checks. Studio plugin `.connected` and AutomaticUpdating nil-`IsA` errors were not found in project script sources; they remain external/unresolved. Do not mark Play traversal or interactions passed from this run.
- **Current Studio save state:** still `unsaved_changes=true`; the cloud place was not overwritten. A post-edit copy is to be saved separately. Mobile traversal, target-device performance, remaining hall/utility art, and user visual acceptance remain open. Phase 3 remains paused.


## Post-edit local recovery copy and Git verification — 2026-12-08

- Saved a post-edit copy to `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-HouseDesign-10-Vignettes1-2026-12-08.rbxlx` (4,383,723 bytes; 1,337 instances). Rust Studio confirmed this was a copy and the open cloud place remained unchanged.
- The pre-edit baseline copy remains at `/storage/emulated/0/Download/ProjectPhantom-Blackthorn-LiveBaseline-2026-12-08.rbxlx` (4,265,363 bytes; 1,249 instances).
- Git branch `True-Mergeable67` latest verified head: `91f2acde79c824ba880edaba6251c96f3270089b`. The vignette module, builder integration, refinement lighting, acceptance test, Studio build README, redesign plan, memo, and ChatGPT handoff were committed on this branch.
- The open Studio cloud place still reports `unsaved_changes=true`; File Sync remains attached with zero pending changes and zero mapped-file differences. No cloud publish/save was performed.
