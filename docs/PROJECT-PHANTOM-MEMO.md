# Project Phantom — Working Memo

Last updated: 2026-12-16

**Current Android/Web work:** `Mergeable67-Chatbbt` only. Do not modify `main`, the old `Mergeable67` baseline, or the Roblox branches. **Blackthorn House is the sole map.** The current playable roster has 30 planned Blackthorn identities plus the original Poltergeist, and the journal contains views for all 31. For the currently shipped Android preview, latest completed rare pairs and test status, use the dated progress checkpoints at the end of this file. Older plans and baseline snapshots below describe historical or unimplemented designs, not the current live build.

## Ghost diary requirements (clarified)

- The two locked lines are rare behaviors for each existing ghost. They are not two new or secret ghost identities.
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

## Historical repository baseline — Mergeable67 (2026-12-07)

- Product: first-person, browser-first paranormal investigation horror game using HTML/CSS/JavaScript, Vite, Three.js/WebGL, and Web Audio API; Android packaging uses the existing Android WebView project.
- Target device: Tecno Spark 10 Pro (Helio G88, Mali-G52 MC2, Android 13). Desktop/mobile emulation does not replace real-device performance and touch testing.
- Current playable baseline includes the main menu, case briefing, Blackthorn House, desktop/touch controls, HUD customization, graphics presets, flashlight pickup, door/closet interactions, ghost AI, journal, field tools, evidence recording, identification, case results, replay, and persistent progression.
- Only three ghost profiles are implemented in the current roster: Revenant, Wraith, and Echo. The 30-identity bible and ten shared visual models below are design targets, not completed content.
- Current code defines nine evidence types: Cold Spot, Residual Imprint, Spirit Resonance, Displaced Objects, Whispering, Radio Static, Ultraviolet Trace, Automatic Writing, and Spectral Residue. The 21-type vocabulary and 30 unique signatures below remain the approved long-term design; Environmental Decay is a newly added design candidate and is not yet assigned to individual ghost signatures.
- Activity-driven evidence has replaced fixed clue sites: GhostAI emits activity records on state transitions and meaningful movement; Session records activity at the ghost position and confirms nearby records with the matching tool. Continue refining event-to-evidence mapping so every evidence type is tied to a distinct observable behavior, not merely generic activity.
- Wrong tools must not record evidence. The journal supports partial identification and candidate narrowing; do not require 5/5 clues.
- Progression is implemented under localStorage key `project-phantom-profile-v1`; starter equipment and specialist prices/level gates are documented below. Classes, Perks, Skills, and Maps remain SOON placeholders.
- Challenge-only supernatural entities, category toggles, their dedicated evidence, and equipment remain approved design only; they are not implemented.
- Map item spawning (2–4 per map) remains approved design only; it is not implemented.
- Current implementation includes Phase 2 environment dressing in the foyer, kitchen, east hall, living room, and bedroom wardrobe. The previous environment review was static-only; visual placement and mobile performance still need runtime verification.
- CI status (checked 2026-12-06 via GitHub Actions): Build Android APK passes on every recent commit through `bd71784`. The desktop/mobile interaction workflow failed on `a5fd1a6`, `da9ab1b` and `889d022` at `scripts/case-files-test.mjs` (`ReferenceError: EVIDENCE is not defined`: the test used a Node-side import inside `page.evaluate`, which runs in the browser). Before that point the environment collision test passed in full, including every new prop-blocking and room-dressing check (wardrobe, foyer console, kitchen table, study desk, piano, armchair, floor lamp), plus ghost AI and navigation checks. A fix passing the tool map into `page.evaluate` is committed; the rerun result is not yet known, and later steps (smoke test, screenshots) have not been seen to pass. Do not claim the workflow passes until a run on the current commit succeeds.
- Branch references cleaned: the plan's next-priority and branching sections now name `Mergeable67` only, and the screenshot/smoke-test workflow no longer triggers on `dev/phase-2-environment-refresh`. The two other old triggers (`dev/phase-1-foundation`, `arena/9f0152f9-project-phantom`) were removed as well; the workflow now triggers on `Mergeable67` only. Other branches themselves are untouched and must not be changed without the user's approval.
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

This is the full design target for tactile deduction. The Android/Web playable slice now implements My Notes for nine evidence types and three suspects; see the latest phase checkpoint. The future roster is not implemented.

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

### Current verification and next implementation gates

- Current active branch for all work: `Mergeable67` only. Do not use historical branch names in this section as active-work instructions.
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


## Phase 2 — physical equipment walls implemented — 2026-12-07

- Added `src/world/EquipmentStation.js` with two weathered wall-mounted stations near the outdoor spawn: Investigation Instruments and Recording & Specialist Equipment.
- Installed all nine free starter tools in dedicated bays: EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box, Flashlight, Laser Projector, Spirit Writing Book, and Video Camera. The existing House.js flashlight crate/model is reused; Claude-owned files were not edited.
- Added three reserved paid bays: RF Detector, Residue Sampler, and Backpack. They remain hidden until purchased; a successful shop purchase immediately reveals its bay, and case reset restores the correct run-purchase visibility.
- Replaced the temporary ground pickup row with distinct low-poly tool models, shelves, aged wood panels, metal framing, screws, engraved-style labels, numbered bays, and non-light-emitting status indicators. No dynamic lights were added. Wall-panel collision bounds are registered from Game.js into the existing Controls collider list; Controls.js itself remains untouched.
- Added a throttled aim prompt showing the equipment name and E pickup hint. Existing mobile interaction button and inventory capacity/full-inventory rules remain in use.
- Added `scripts/equipment-station-test.mjs` and the `test:equipment-station` command; included it in the desktop/mobile CI test sequence.
- **Graphics scope:** the planned Low / Medium / High / Max / Custom toggle is deferred to a later task. The previous detailed tier-workload and Custom-control bullets above are crossed out as not part of this phase.
- **Verification pending:** the first collider-integrated CI build exposed a source newline-escaping error; the literal escapes were corrected in commit `e7a4f24`, and fresh desktop/mobile plus Android workflows are running. Do not mark the tests/build as passed until those completed results are checked. No real-device test has been performed.
- **Ownership:** only `Mergeable67` was updated. Claude-owned `House.js`, `Controls.js`, `Lighting.js`, and `docs/agent-updates/CLAUDE.md` were not edited.
- 2026-12-07 10:30 UTC+08:00 (Claude): CI run on `bb43059` passed every environment collision check including the new moonlight and light-budget checks; it failed only at ChatGPT's intentionally red `equipment-station-test` (module not written yet). Screenshot artifact uploads now, but Claude cannot download it; visual review needs the user to attach images from the run page.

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
- 2026-12-07 13:05 UTC+08:00 (Claude): CI runs on `f754087` and `5121000` did not start: GitHub reports failed account payments or an exceeded spending limit. Those failures are billing, not code; equipment-wall relocation commits are therefore unverified. Both workflows now cancel superseded runs (`concurrency`) to save Actions minutes.

## APK branch: browser audit fixes (2026-12-14)

Working branch: `Mergeable67-Chatbbt`. This pass does not change the Roblox branch or the investigation roster.

- [x] Landscape Settings: safe-area height limit, independently scrollable settings, always-visible close.
- [x] Touch HUD: reserve a separate action rail and keep Drop fixed while slots scroll, including with an eight-slot backpack.
- [x] Onboarding: first objective points to a marked rack and changes when the player takes the flashlight; show touch-specific prompts.
- [x] Held equipment: render the actual selected device silhouette with a gloved grip; hide it in the closet or whenever no tool is selected.
- [x] Blackthorn visuals: worn woven runner, stopped hall clock, more distinct room lighting and physically shaped place settings.
- [x] Journal: leave ghost profiles readable and keep Return and Audio visible while profiles scroll.
- [x] Test maintenance: restore the exterior script and give the equipment fixture a representative flashlight mesh.
- [ ] Confirm real Android WebView behavior and sustained frame rate on the target Tecno Spark 10 Pro.

## APK branch: touch playtest follow-up (2026-12-14)

- Flashlight guidance now distinguishes the rack from a dropped tool; the marker points down and says “at your feet” when nearby.
- The right porch post carries a reflective direction plate to the field rack. It uses the existing post and adds no light or collision.
- Short landscape journal layouts reserve more space for ghost candidates, with Return and Audio pinned.
- Browser regression covers dropping and recovering the flashlight, along with the landscape candidate list. Actual Tecno performance is not yet verified.

## APK branch: investigation scan follow-up (2026-12-14)

- Scanning with no tool now tells the player to equip an investigation instrument.
- A wrong-instrument result names the required tool even if it is not in inventory, distinguishes a rack pickup from a dropped tool, and gives the appropriate touch or keyboard instruction when the tool is carried.
- Evidence exactly at the maximum scan radius is now included. Invalid scans still cannot consume clues.
- Browser regression covers empty hands, missing/carried/dropped tools, and successful scans on both input types.

## APK branch: first natural evidence discovery (2026-12-14)

- Gameplay implementation: `9958412e4fa815f774a95ea000a4e34fa45274b0` on `Mergeable67-Chatbbt`, built on the scanner fix `4115935`.
- Baseline: touch play collected both instruments and entered the foyer. The natural movement trace stayed invisible at the rear of the house. A late-entry baseline reached the foyer after roughly 32 simulated seconds and was caught about 1.3 simulated seconds later without finding the clue. Early harness attempts that missed the door were not counted as investigation results.
- Actual ghost movement in the living room can slide a ledger across the coffee table with a short directional scrape. The ledger stays put, and its final position is the scan location. An initial playtest confirmed the clue in 17 seconds; a second patrol route failed to come close enough. The final build covers movement across the open living area while still rejecting movement through a wall. No waypoint, marker, lighting effect, or automatic evidence is used.
- The first manifestation waits for at least 5.5 seconds of indoor time as well as the existing timer. The yard cannot spend the opening opportunity; post-manifestation patrol, hunt, search, and cooldown still follow the previous rules.
- The physical trace cannot be scanned through walls or doors. The wrong instrument leaves it unconfirmed; the Motion Sensor confirms it once. Replay restores the book and clears evidence.
- Production web build and the scanner, opening, inventory, evidence, ghost navigation, and ghost-profile regressions passed. Profile fixture setup now uses run-only specialist purchases and a clear foyer location instead of an old save field and a blocked point.
- Phone verification remains open: test frame pacing, touch, audio direction, ledger visibility, and thermal behavior during a 10–15 minute Tecno Spark 10 Pro investigation. The signed preview is a separate install; browser verification is not physical-device verification.
- Final natural discovery regression (`scripts/natural-discovery-test.mjs`): three clean Chromium profiles at 915 × 401 logical pixels, using on-screen buttons, joystick, and camera drags. The test follows the rendered runner and waits for visible movement of the ledger; it does not steer from world coordinates or inject clues. The timed interval is from arrival in the foyer to confirmation.
  - Run 1: Revenant, 11 simulated seconds of yard preparation, confirmed in 42 wall-clock seconds.
  - Run 2: Revenant, 11 simulated seconds of yard preparation, confirmed in 40 wall-clock seconds.
  - Run 3: Revenant, 25 simulated seconds of yard preparation, confirmed in 21 wall-clock seconds.
  - All three: the Flashlight did not consume the trace; the Motion Sensor confirmed it; a repeat scan added nothing; the journal recorded it; replay cleared evidence and restored the ledger. Fresh progression only admitted Revenant in these runs; the Wraith and Echo still passed their separate behavior regression.
  - Earlier failed attempts: some fixed-angle test routes missed the doorway, and one narrower-range build never produced a visible disturbance despite a hunt. Those failures are not counted among the three final passes. The browser used software rendering; these times are not phone-performance measurements.
- Reproduce with a production build on port 5173 and `node scripts/natural-discovery-test.mjs` (Playwright Chromium installed). Optional `DISCOVERY_OUTPUT` controls the screenshot directory.
- Android preview APK SHA-256: `5b4a58671978bbf532b2e2390fbd95778ad65faf5b8435118c52944366af6ec0`. APK signature and bundled assets verified; no physical Android run.

## APK branch: review before filing an identification (2026-12-15 PH)

- Continued the first-clue playtest on `Mergeable67-Chatbbt` from `0b75277`; journal implementation and regression: `5a78404eb79041cbc3ad12c19bf1793fe30ed4d3`. The previous build immediately settled the investigation on a single suspect-card tap. That made casually inspecting a possible identity risky, especially with only one clue.
- A suspect tap now opens a separate, paused Final Report review, shows how many clues are confirmed, and explains that filing ends the case. Back restores the journal and its scroll position; the player can return to the field with evidence intact. Filing is the only action that settles the case. Early guesses, rewards, signatures, hunts, and Android/Web gameplay outside the journal are unchanged.
- The previous APK bundle reproduced one-tap submission both in the desktop case regression and after naturally confirming Displaced Objects on a fresh touch-only run with long yard preparation. The updated desktop/mobile case regression passed for all three profiles.
- Signed Android preview: **Phantom Journal Playtest** (`com.projectphantom.game.preview.journal`, 0.1.2-journal), a separate install to preserve existing apps and saves. SHA-256: `d9ef54ab51e425ac1bf00b39118245fb0096364a1b63aa07b0c0c98ab9a466fc`. APK signing and byte-identical packaged web assets verified. No physical Android test; Tecno frame pacing, touch latency, directional audio, and thermal behavior remain unmeasured.
- Two fresh production touch-only Chromium runs confirmed the natural ledger clue in 15 and 19 seconds from the foyer (13 and 25 simulated seconds outside; both Revenant). Both rejected a wrong-tool scan without consuming the clue, refused duplicate credit, opened report review without closing the case, backed out to the field with evidence retained, then explicitly filed and reset. The rendered review was captured at 915 × 401. These are software-browser observations, not phone performance numbers.
- Production web build passed. Case files, field readability, mobile controls, scanner guidance, smoke, inventory, evidence activity, displaced object, ghost AI/navigation/profile, and progression regressions passed locally. No GitHub Actions, Codespaces, or Codex job was started.

## Android/Web phase roadmap checkpoint (2026-12-15 PH)

**Active roadmap:** `Mergeable67-Chatbbt` only. Latest verified gameplay: `0d48384` (Phase 8l); latest verified art pass: `04a742c` plus the fixture-name follow-up below. Follow this checklist in order, one phase at a time. Keep completed phases visible and strike them out only after the phase’s acceptance checks pass. Leave partial, planned, and device-unverified work uncrossed. The older design notes below are reference, not evidence of completion.

1. ~~**Blackthorn House playable foundation.** Touch controls, equipment racks and inventory, house traversal, hunts, and closet hiding.~~ **Done for the current browser prototype.**
2. ~~**First natural clue and report review.** Find Displaced Objects without a waypoint; read suspects without ending the case until File Report.~~ **Browser-tested.**
3. ~~**Second clue: Cold Spot.** Find condensation, confirm it with the Thermometer, and narrow suspects from three to two.~~ **Browser-tested.**
4. ~~**Manual journal deductions.** Mark evidence, cross out suspects, undo or clear notes, and keep player notes separate from scanner results.~~ **Browser-tested.**
5. ~~**First specialist case: Wraith.** Earn and buy the RF Detector, discover the UV trail on touch, file the correct report, and replay.~~ **Browser-tested in the signed preview’s web assets.**
6. ~~**Echo’s first full case.** Earn the Residue Sampler, copy Automatic Writing, file the correct report, and replay.~~ **Browser-tested in the signed preview’s web assets.**
7. ~~**Rewards and loadouts.**~~ ~~**7a: Balance specialist rental prices and show net case earnings.**~~ **Browser-tested.** ~~**7b: Make classes permanently purchasable and equip one per case.**~~ **Touch-tested.** ~~**7c: Add permanently purchasable perks and equip one or none.**~~ **Touch-tested.** ~~**7d: Add purchasable, once-per-case active Skills.**~~ **Touch-tested.**
8. **Blackthorn ghost roadmap complete; later maps on hold.** ~~**8a: Add the Poltergeist and its Laser Grid Interruption clue in Blackthorn House.**~~ **Touch-tested.** ~~**8b: Refresh Blackthorn House inside and out and correct visual defects.**~~ **Touch-tested.** ~~**8c: Expand Blackthorn House and add three physical walk-in hiding spots.**~~ **Touch-tested.** ~~**8d: Add sprinting and physically movable furniture.**~~ **Touch-tested.** ~~**8e: Extend moveable props and live evidence anchors throughout Blackthorn.**~~ **Browser-tested.** ~~**Hunt-only visibility and enforced recovery for the four existing ghosts.**~~ **Browser-tested.** ~~**8f: Add the Mimic before starting the next map.**~~ **Live Chromium touch case passed.** ~~**Fresh-profile campaign through Clearance 4.**~~ **Passed in Chromium on Whole House v8.** Physical Android validation remains open. ~~**8g: Add the Seamstress.**~~ **Live Chromium touch case passed on Whole House v6.** ~~**8h: Add the Ashen.**~~ **Live Chromium touch case passed on Whole House v8.** ~~**8i: Add the Lurker.**~~ **Live Chromium touch case passed on Whole House v10.** Physical Android validation remains open. ~~**8j: Add the Pilgrim.**~~ **Live Chromium touch case passed on Whole House v11.** ~~**8k: Add the Drowned.**~~ **Live Chromium touch case passed on Whole House v12.** ~~**8l: Add the Bellman.**~~ **Live Chromium touch case passed on Whole House v13.** ~~**8m: Add the Knocker.**~~ **Earned Chromium touch case passed on Whole House v14.** ~~**8n: Add the Pale Child.**~~ **Live Chromium touch case passed on Whole House v15.** ~~**8o: Add the Gravedigger.**~~ **Live Chromium touch case passed on Whole House v16.** ~~**8p: Add the Usher.**~~ **Live Chromium touch case passed on Whole House v17.** ~~**8q: Add the Watcher.**~~ **Live Chromium touch case passed on Whole House v18.** ~~**8r: Add the Rattler.**~~ **Live Chromium touch case passed on Whole House v19.** ~~**8s: Add the Hush.**~~ **Live Chromium touch case passed on Whole House v20.** ~~**8t: Add the Lantern.**~~ **Live Chromium touch case passed on Whole House v21.** ~~**8u: Add the Drifter.**~~ **Live Chromium touch case passed on Whole House v22.** ~~**8v: Add the Wailer.**~~ **Live Chromium touch case passed on Whole House v23.** ~~**8w: Add the Collector.**~~ **Live Chromium touch case passed on Whole House v24.** ~~**8x: Add the Marrow.**~~ **Earned Chromium touch hunt, EMF, report and replay passed.** ~~**8y: Add the Bound.**~~ **Earned Chromium touch passed.** ~~**8z: Add the Scribe.**~~ **Earned Chromium touch discovery, report and replay passed.** ~~**8aa: Add the Fever.**~~ **Earned Chromium touch passed.** ~~**8ab: Add the Faceless.**~~ **Earned Chromium touch escape, UV and report passed.** ~~**8ac: Add the Undertaker.**~~ **Earned normal two-clue touch case passed.** ~~**8ad: Close earlier roster omissions (Mourner, Hollow, Widow).**~~ **All three earned Chromium touch cases passed.** Keep Challenge-only content separate.
9. **Multiplayer.** Build toward 6–8 players after the solo loop is stable.

**Parallel open track: physical Android validation.** Test the signed APK on the Tecno Spark 10 Pro for touch, frame pacing, sound, heat, and sustained play. Chromium verification does not close this track.

## Android/Web phase: Cold Spot (2026-12-15 PH)

- Gameplay commit: `783ed96d3b4ea3bda8a67f52cd03272f6b237a33` on `Mergeable67-Chatbbt`.
- A real patrol transition nearby in the connected living area fogs the glass of a small photograph. The film builds in about a second, persists until replay, uses one textured pane, and adds no new light, particles or collision. The record is on the frame, not at an invisible remote ghost position. The existing indoor grace, patrol behavior and signatures remain intact.
- Walls block confirmation at the physical trace. A wrong instrument does not consume it. The Thermometer confirms it once, and replay clears the evidence and condensation. The Journal now labels incompatible candidates “Ruled out” without hiding them; report review and filing remain separate.
- Reproduce: run the production build on port 5173 and use `COLD_SPOT=1 node scripts/natural-discovery-test.mjs` (Playwright/Chromium required). Fresh touch runs collected all three rack tools, saw both environmental cues, scanned, verified the short list, and replayed without spawning fixtures or steering with hidden coordinates. All natural runs rolled Revenant with starter gear. The controlled desktop/mobile GhostAI profile regression exercised real patrol-event routing for Revenant, Wraith and Echo; only the first two produced the anchored record. The first harness pass stood outside interaction range of the upper rack; moving nearer with the joystick resolved that test-route problem without changing pickup distance.
- Signed preview: **Phantom Cold Spot Playtest**, a separate install (`com.projectphantom.game.preview.coldspot`, 0.1.3-coldspot). SHA-256 `b08dccbd0197436353ec554e63d1cac1d10736984fc58c43a7abee33ad825c04`. Bundle contents match the production build and Android v2/v3 signature verification passed. No physical Android test. No GitHub Actions, Codespaces or OpenAI Codex jobs started.
- Exact final APK assets: a fresh touch-only Chromium run confirmed the ledger in 17 seconds and Cold Spot in 22 seconds from entering, after 18 seconds of yard preparation. Two earlier full build passes included an explicit 25-second outdoor wait (ledger 25 seconds; Cold Spot 31 seconds from entry), plus another pass with ledger confirmation at 15 seconds. Wrong-tool and duplicate scans awarded nothing, the journal narrowed to two, and replay cleared the traces. A narrow-landscape check verified the whole “Ruled out” badge stays above the fixed controls. Browser timings are not device benchmarks.
- Production build passed. Supporting regressions passed for case files and filing, field readability, touch controls, scanner guidance, desktop/mobile smoke, inventory, evidence activity, physical clues, ghost AI/navigation/profiles, progression, environment collision, equipment stations, and graphics settings.

## Android/Web phase: manual journal deductions (2026-12-15 PH)

- Implementation: `7b67109d70ca82ae24c818d3626e1a94ce20b8bc` on `Mergeable67-Chatbbt`. No Roblox, AI, progression, equipment or roster expansion.
- **My Notes** is a separate page in the existing paused Journal. The nine playable evidence entries cycle Unknown → Observed → Ruled out and show the relevant tool. The three suspects can be crossed out or restored independently. The shortlist explains verified mismatches and personal evidence conflicts. Text and strike-through communicate state without relying on color.
- Manual marks do not write scanner evidence, affect rewards, or unlock filing. Verified positives take precedence over contradictory notes. A scanner-compatible guess remains available even if the player crossed it out or marked conflicting evidence; the Final Report explains the conflict before filing. Wrong and inconclusive scans never auto-mark a clue.
- Undo restores the previous note action; clearing all marks asks first. Back to Case File or returning to the house preserves notes in this investigation. Starting another investigation clears them and the undo snapshot.
- Separate signed preview **Phantom Notebook Playtest** (`com.projectphantom.game.preview.notebook`, 0.1.4-notebook). SHA-256 `add33fe55a082b12a50d1a65c6b929bea9cfc25ac68d4ff1e8c79911b11dd2b2`. Local browser playback and signing do not establish native Android performance. No physical Tecno device or quota-consuming CI/Codespaces/Codex job used.
- Verified on the final packaged web assets: the natural touch route collected three tools, confirmed the ledger in 17 seconds and Cold Spot in 22 seconds after entry, marked Whispering as Observed and crossed out Wraith, then reviewed and filed while the verified tally stayed at two. A replay cleared both notes and evidence. Two preliminary runs got caught on the porch post before entry; the QA route now side-steps from farther out, with no gameplay geometry changes.
- Local tests passed: production build, notebook logic, desktop and touch notebook UI (including portrait dock), field readability, case reporting, touch controls, scanner guidance, Cold Spot, evidence activity, and progression. Reproduce the full route with `COLD_SPOT=1 JOURNAL_NOTES=1 node scripts/natural-discovery-test.mjs` against the production build on port 5173.

## Android/Web completed phase brief: first Wraith investigation

**Completed in the browser-verified Android/Web preview.** Original baseline: `eeae7fc` on `Mergeable67-Chatbbt`. The brief below records the scope; the test results follow it.

- A fresh loadout only admits Revenant under current case selection. Wraith becomes eligible after the existing one-run RF Detector purchase (Level 2, 180 credits); Echo needs a different specialist tool. Leave selection, clearance gates, prices, and signatures unchanged. Two correct, two-clue cases currently yield 180 XP and 320 credits together, enough to reach Level 2 and buy the detector without admin grants.
- Make the existing Wraith-only **Ultraviolet trace** discoverable. Genuine ghost movement leaves a short surface trail at a reachable spot in Blackthorn House. It is visible only under the selected UV Light and confirmed by scanning close to it. Do not reveal the ghost, award evidence automatically, or add a waypoint. Preserve all three current entities, the nine starter tools, and the four-slot default; the detector can stay on its rack until needed.
- Verify a clean touch run that earns the purchase through normal cases, buys the RF Detector, and eventually rolls Wraith through the ordinary selection path. Observe the trace in-game and scan it using the UV Light, without injecting clues or forcing ghost identity. Verify the Journal narrows on the actual clue and that Revenant and Echo cannot produce this UV trail (their other evidence remains distinct). Check that duplicates, through-wall scans, replay reset, and the earlier ledger/Cold Spot/Notebook route still work. Browser validation is separate from physical Android testing.
- Park the wider roster, new maps, and Challenge mode until the existing specialist loop is playable.
## Android/Web phase: Wraith UV trail (2026-12-15 PH)

- Existing Wraith movement can leave three tracked prints in the open approach by the runner. The ordinary flashlight cannot reveal them; aim the UV Light at the floor, then scan nearby with line of sight. No new lights, arrows, evidence types, prices, ghost stats, selection rules, or equipment. The trace persists through retreat and clears on replay.
- A fresh touch-only Chromium campaign solved two ordinary starter cases with two confirmed clues each: 180 XP, 320 credits. The tester bought the existing one-run RF Detector (180 credits) in Field Supply. The ordinary selector then chose Wraith; no admin grants, injected evidence, or forced ghost state were used. The Wraith retrials reused the untouched profile earned in those cases.
- Early trials exposed two separate issues: the first driver spotted the UV instrument's violet lens instead of prints, and the original trace could be hidden by furniture. The test now samples the floor only. The open-hall sample and increased UV contrast keep the real path legible, and the ghost continues to record steps when the player retreats. One later natural test confirmed the clue but was caught before it could file.
- The production web build and the Chromium Wraith fixture passed, including genuine eligibility rules, signature exclusion, UV equip/aim gating, scanner confirmation once, journal deduction, and reset under controlled conditions. Additional local checks passed for notes, case flow, scan guidance, ghost AI/profiles, evidence activity, Cold Spot, and Displaced Objects.
- Signed separate Android preview **Phantom Wraith Playtest** (`com.projectphantom.game.preview.wraith`, 0.1.5-wraith), SHA-256 `6c76a8cc8e346d732ca224359e07646fe12d2e758fdafe595ce04615d3d11d1b`. The embedded bundle matches the production web build. No physical Android or paid Actions/Codespaces/Codex test.

- On the exact packaged web assets, a normal touch run used the earned RF Detector, rolled Wraith, watched from the open doorway, retreated when the hunt started, found the visible purple prints, and confirmed the clue in 48 seconds from first entry. Ordinary light hid the prints. The journal left only Wraith, the correct report was filed, and replay removed the trail. The final gameplay/test commit is `4c47d04dc14f925bfe02e5713b70937a15559691`.
- Reproduce with the production build at port 5173 and `WRAITH_CAMPAIGN=1 node scripts/natural-discovery-test.mjs`. The optional `WRAITH_STATE_OUT` after the second earned case and `WRAITH_STATE_IN` for a third-case retry preserve earned local storage; they do not grant XP, change ghost identity, or inject clues.
## Android/Web phase: Echo’s Automatic Writing (2026-12-15 PH)

- When Echo genuinely searches near the foyer after losing sight of the investigator, the visitor register develops dark burgundy ink. It starts blank, the inscription takes about a second, and the Writing Book can copy it at normal scan range with a clear line. The angled register is readable from the hall. No ghost stats, prices, evidence signatures, equipment or rank gates changed.
- Ordinary touch progression: five starter cases with Displaced Objects and Cold Spot yielded 450 XP, Level 4, and 800 credits. Field Supply deducted the existing 400-credit one-run Residue Sampler price. Normal selection admitted Echo without a forced identity or injected field evidence.
- The early pilot produced writing but showed that the flat register was hard to read. Tilting it and increasing the ink contrast resolved the visual issue. A later pilot correctly rejected copying from beyond the 2.8 m scan range; the playtest approaches the folio rather than changing that limit.
- The local evidence fixture exercised real GhostAI search-event routing, blocked the clue for Revenant and Wraith, rejected a through-wall attempt and the wrong tool, verified one confirmed clue and a cleared replay. The Wraith, UV strides, ledger, Cold Spot, evidence-state and progression regressions passed. Production build passed.
- Signed separate preview **Phantom Echo Playtest** (`com.projectphantom.game.preview.echo`, 0.1.6-echo), SHA-256 `2638b16ccabe6324ef52fc8e9d240146278e6772b83942df39a59c80954da952`. APK v2/v3 verifies and its web bundle matches the locally tested production build. Physical Tecno performance remains unverified. No GitHub Actions, Codespaces, or Codex job was started.

- On the exact preview’s packaged web assets, the naturally earned profile bought the sampler at full price and rolled Echo. The tester picked up the field book, broke sight at the porch during the hunt, waited out the search, re-entered, saw the marked register, and copied it in **75 seconds from first entry**. The Journal left only Echo, the correct report was filed, and a replay cleared the ink and record. A second complete run using the same earned profile and an intentional step closer to the register confirmed the clue in **48 seconds** and also filed and reset.
- Reproduce against a production build on port 5173: `ECHO_EARN=1 WRAITH_STATE_OUT=/tmp/echo-earned.json DISCOVERY_RUNS=5 node scripts/natural-discovery-test.mjs`, then `ECHO_CASE=1 WRAITH_STATE_IN=/tmp/echo-earned.json DISCOVERY_RUNS=1 DISCOVERY_START=6 node scripts/natural-discovery-test.mjs`. The saved profile comes from ordinary play; it does not inject levels, tools, clues, or ghost identity.

## Android/Web phase 7: specialist economy and loadout review

**Historical audit.** Lower prices were approved and implemented in 7a below. The wider loadouts phase remains open. Work on `Mergeable67-Chatbbt` only.

Current gross payout for a correct identification is 120 credits plus 20 per confirmed clue. The last natural Wraith and Echo cases each filed correctly with one confirmed clue. The following is net after the required one-case specialist instrument, before optional gear:

| Confirmed clues | Gross correct payout | Wraith: RF Detector (180) | Echo: Residue Sampler (400) |
| --- | ---: | ---: | ---: |
| 1 | 140 | −40 | −260 |
| 2 | 160 | −20 | −240 |
| 5 | 220 | +40 | −180 |

The RF Detector only breaks even at three clues; the Residue Sampler never breaks even on the current maximum. The result screen shows gross earned credits but does not account for the instrument bought at Field Supply. The current four-slot carry limit and optional eight-slot backpack are not the cause of those required costs.

**Recommended first pass:** RF Detector **100** credits; Residue Sampler **120** credits. Keep existing Level 2/4 gates, nine starter tools, temporary purchases, reward math, and the approved 250-credit optional Backpack. A correct one-clue report would net +40/+20 before optional gear; a two-clue report would net +60/+40. Failed reports still cost money. Display gross earnings, the actual gear spend, and net in the result without charging gear a second time; clearly label the purchase as single-case and the backpack as optional. Do not start classes, perks, or skills in this pass.

**Alternative:** Keep 180/400 upfront and apply a correct-case rebate of 80/280 respectively. Correct-case net would match the recommendation, but entry would still require more cash and a failed Echo run would still lose its large upfront fee.

**Acceptance after approval:** Verify the existing clearance gates, deducted purchase price, paid versus starter rack visibility, 4/8-slot handling, gross and net accuracy for success and failure, no double charges or duplicate settlement, one-case expiry, readable landscape/portrait UI, and ordinary touch progression. Preserve all evidence and ghost behavior. Cross this phase off only once the chosen balance and UI are verified.
## Android/Web phase 7a: completed rental balance and case receipts

- Approved and implemented on `Mergeable67-Chatbbt`: RF Detector **100** credits (Level 2), Residue Sampler **120** (Level 4). The optional Backpack stays **250** (Level 2), nine starters stay free, and inventory stays at four slots, or eight with the Backpack. All reward formulas and ghost rules stay the same.
- A correct one-clue report with only its required rental nets **+40** for Wraith or **+20** for Echo; two clues net **+60** or **+40**. The shop shows pending rental spend and the final report separates gross reward, rentals already paid, net credits, and XP. It never charges the rental twice.
- Receipts persist through a pending reload and keep the original paid price. Existing pending purchases from the prior list-only save use their old catalog prices without adjusting the balance or refunding them. Rentals and their receipt expire at case end or interrupted-run reload. Previously rewarded case IDs remain protected against duplicate payouts.
- Unit and Chromium checks cover both rank gates, prices, pending and interrupted reload, old receipt migration, nonduplicate payout, actual stored credits, optional Backpack and four/eight slots, shop/rack visibility, and layout. The mobile receipt fixture settled a correct Echo report at +20 net and a caught case with RF Detector and Backpack at −300 net. The entire receipt and both result buttons fit at 915 × 401; portrait remains scrollable.
- Signed separate preview **Phantom Loadout Playtest** (`com.projectphantom.game.preview.loadout`, 0.1.7-loadout), SHA-256 `0ab6110c4e2086f29e9d152d144965258cf267df499e8487baddd79c72f3853e`. APK signing and embedded web assets verified. No physical Tecno test or Actions/Codespaces/Codex run.

- A normal-touch Echo case starting from a controlled Level 4 browser profile bought the Sampler through Field Supply, naturally found Automatic Writing in 55 seconds, and filed with the expected +140 / −120 / +20 breakdown. Replay passed. No ghost state or clue was injected during that run. The final packaged receipt layout was separately checked on the last exact bundle. Implementation: `65ce7ae7c0aa2a9ccb38ac524e94552eba52ab89`.

## Android/Web phase 7b brief: first investigation classes

**Status:** implemented on `Mergeable67-Chatbbt`. The owner clarified that clearance must unlock **purchase**, not ownership. Paid classes are permanent, equip separately and can only be changed between cases. No class rental fee. The default preserves current gameplay.

| Class | Unlock | One effect |
| --- | ---: | --- |
| Field Investigator | Level 1, default | Current carry, footstep noise, and scanner range. |
| Scout | Level 2 + 120 credits | Quieter walking: ordinary footstep noise radius 5.8 → 4.6. Interact, scanners, and ghost sight/hunt behavior stay unchanged. |
| Analyst | Level 3 + 180 credits | Scan established physical clues from up to 3.1 instead of 2.8 units. Walls, door occlusion, UV aim, and correct-instrument requirements still apply. Other signals keep their current range. |
| Quartermaster | Level 4 + 250 credits | One extra base slot (five instead of four). The existing optional Backpack still caps capacity at eight; the two effects do not stack. |

**Scope:** enable Classes in Field Supply, explain unlocks and effects, persist the equipped class (migrate existing profiles to default without changing credits or XP), and show the active choice in briefing. Leave Perks, Skills, Maps and multiplayer for later. No class changes evidence signatures, rewards, specialist eligibility, or ghost AI tuning.

**Acceptance:** Test locked options, persistence, no mid-case switching, and restoring the default. Test Scout's walking-only radius, Analyst's limited extra reach with actual walls and wrong tools still rejected, and Quartermaster's five/eight-slot behaviors through pickup, drop, and replay. Verify existing starter and specialist cases still file correctly. Do not cross off 7b until touch UI and gameplay checks pass.
## Android/Web phase 7b: permanent field classes

- The player-approved rule is **clearance unlocks buying, not owning**. Field Investigator is free. Scout costs **120** at Level 2; Analyst **180** at Level 3; Quartermaster **250** at Level 4. Purchases are permanent, not case rentals, and buying does not equip a class. The equipped owned class is remembered, shown in the briefing, and fixed for the run. Older profiles default to Field Investigator without changing saved credits or XP.
- Scout changes only ordinary footstep noise (5.8 → 4.6 m). Analyst extends unobstructed physical clues (Displaced Objects, Cold Spot, UV trail, Automatic Writing) from 2.8 to 3.1 m; other signals, UV aim, correct-tool checks and walls stay unchanged. Quartermaster carries five instead of four; the optional Backpack still caps the full inventory at eight and expires on replay. No gear receipt, evidence signature, ghost tuning, or payout changes.
- Unit and exact-bundle Chromium tests covered level and credit gates, one-time debit, separate equip, persistence, case lock, Scout movement via touchscreen and unchanged Interact noise, Analyst's extra physical range without scanning through walls or boosting generic records, and Quartermaster 5/8-slot pickup/drop/replay. Existing equipment, rental receipts, Wraith and Echo evidence fixtures, case filing, touch readability, and inventory regressions passed.
- Signed separate preview **Phantom Classes Playtest** (`com.projectphantom.game.preview.classes`, 0.1.8-classes), SHA-256 `7f542383c306d4d1acf4365a051b2ca6163ae2512b176260db5e0a9cccd7de65`. APK v2/v3 and matching web bundle verified. No physical Tecno test, paid CI, Codespaces or OpenAI Codex job.

- A fresh touch-only campaign solved two ordinary cases to earn Level 2 and 320 credits, bought Scout for 120 through Field Supply, then equipped it separately. The next normal investigation confirmed Displaced Objects and Cold Spot in 18 and 23 seconds from foyer entry, filed correctly, and showed zero class rental fee. Owned Scout persisted after the case. Reproduce with `CLASS_CAMPAIGN=1 node scripts/natural-discovery-test.mjs` on the production build. Code: `f71062af847ce05381f2db1385adf3b59bc2531f`.

## Android/Web phase 7c proposal: first field perks

**Status: approved and verified in Chromium.** Offer a choice of one passive perk or None alongside any class. Clearance unlocks the option to buy, not ownership. Pay once in Field Supply, equip separately before a case, and lock the choice until the case ends. Existing profiles start with None and keep their credits, research XP, and class. A perk never takes an inventory slot.

| Perk | Clearance / credits | Proposed effect |
| --- | --- | --- |
| Quiet Scan | 2 / 90 | Only the scanner's ghost-hearing radius drops from 5 m to 4 m; footstep and interaction noise are unchanged. |
| Long Beam | 3 / 135 | Flashlight reach grows from 22 m to 25 m using the existing light; no extra lights, wider beam, or change to UV. |
| Steady Nerves | 4 / 180 | Takes 1.7 s instead of 1.4 s of sustained close, visible hunt contact to get caught; no change to ghost routes, speed, or hiding. |

Keep Skills, new ghosts and maps, and multiplayer out of this phase. Preserve class effects, rental prices, rewards, evidence validity, and specialist eligibility. Before crossing this step off, isolate and test each effect, verify clearance/payment/separate equip, persistence, and the active-case lock, then complete a normal touch case with an earned perk and run opening, class, rental, and evidence regressions. Report browser and physical Android validation separately.

### Phase 7c verification

- Gameplay and UI: `afbf872183ad57d5f2bf32fe7905eecf52d7f841`. One optional perk and one class can be equipped together; neither counts as a rental or an inventory item. Clearance allows purchase only. Ownership and equipment persist separately, and an active case locks the selection. No changes to Skills, specialist rentals, payouts, evidence or roster.
- Fresh Chromium touch campaign: two successful starter cases earned Level 2 and 320 credits. The third case used Quiet Scan after buying it for 90 and equipping it separately (230 credits left in Supply). The player confirmed Displaced Objects and Cold Spot at 17 and 21 seconds from foyer entry, filed the correct report, paid zero rental credits, and retained the perk. Starter cases confirmed both clues in 35/42 and 19/23 seconds. No clue or profile injection on this route. Reproduce with `PERK_CAMPAIGN=1 node scripts/natural-discovery-test.mjs` against the production build.
- Controlled Chromium regression against the exact packaged web bundle verified persistent ownership and separate equip, scanner hearing radius 4 m without muting Interact, flashlight distance 25 m with baseline restored on switching away, 1.7 s hunt contact tolerance versus 1.4 s baseline, case lock and reverting to None. Existing class, progression UI, rental receipt, inventory, case file, field readability, mobile controls, scanner, Echo and Wraith checks passed.
- Signed separate-install **Phantom Perks Playtest**, `com.projectphantom.game.preview.perks`, 0.1.9-perks, SHA-256 `86226e89ea203478b08feac54ad12f11dbccc6680413100e9eb5d7776bc5cf75`. APK v2/v3 and exact embedded production assets verified. Physical Android testing remains open. No Codex, Codespaces or paid CI jobs were started.

## Android/Web phase 7d proposal: first active field skills

**Status: approved and verified in Chromium.** Classes set the base loadout, perks are always-on bonuses, and skills are activated deliberately during a case. Field Supply clearance grants permission to buy; it never grants ownership. Purchase each skill once, then separately equip one or None before the case. Selection is independent from the class and perk and cannot change mid-case. New and migrated profiles start with None without losing saved progress.

| Skill | Clearance / credits | Proposed effect |
| --- | --- | --- |
| Focused Listening | 2 / 100 | For 12 seconds, lower the ambient hum and make the existing directional ledger scrape easier to hear. Never plays a new cue, extends its reach, breaks mute, identifies a ghost, or marks the clue. |
| Soft Touch | 3 / 140 | For 8 seconds, reduce only the noise the ghost hears from Interact (8 m to 4 m). Walking, scanning, hit detection, and line of sight are unchanged. |

One activation per investigation, restored on a fresh case or replay. Use a touch button and keyboard shortcut, only while actively playing with menus closed; show the remaining duration and a Spent state. No timer drain with the investigation paused, passive bonuses, item use, extra slot, waypoints, auto-evidence, or changes to rewards or rentals.

**Acceptance:** Check level/credit gates, one-time purchase and separate equip, stacked class/perk/skill selection, no mid-case swap, touch/keyboard use, pause and reset, mute, isolated sound/noise behavior, and no evidence bypass. Play a normal touch case using a skill paid for with earned credits; rerun controls, progression, and evidence regressions. Keep this step open until checks pass; physical Tecno validation remains separate.

### Phase 7d verification

- Implementation: `e49988e33c9628c304fdfb412ca1b2e15a2d802d`. Skills live in their own Field Supply tab. Clearance opens purchase only, ownership persists, and one owned skill or None is equipped separately alongside one class and optional perk. No new gear slots, ghost rules, evidence shortcuts, rental charges, payout changes, or changes to other branches.
- Controlled checks on the APK's exact web bundle covered the touch button and R key, purchase and separate equip, profile migration and reload, case lock, HUD fit in 915×401 landscape, one use per case, journal pause and replay recharge. Focused Listening reduced only the ambience and boosted only an existing audible scrape, without extending range or overriding mute. Soft Touch dropped Interact from 8 m to 4 m for 8 seconds without changing Scout footstep or Quiet Scan noise. Existing control, readability, class/perk, scanner, rental, case file, Wraith and Echo browser regressions passed; Node progression and inventory checks and production build also passed.
- Normal touch campaign followed visible prompts and re-centered on the visible doorway runner before crossing. An earlier attempt clipped the door frame and a one-win profile missed Level 2 as expected. The final clean run closed both starter cases (ledger 17 s / Cold Spot 21 s in each), earned Level 2 and 320 credits, bought Focused Listening for 100, equipped and activated it from the touch HUD, then confirmed the third case's ledger in 17 s and Cold Spot in 22 s. The correct report had zero rental charges; ownership and selection persisted. No clue injection, grants, or forced ghost state in this campaign. Reproduce with `SKILL_CAMPAIGN=1 node scripts/natural-discovery-test.mjs`.
- Signed separate-install **Phantom Skills Playtest** (`com.projectphantom.game.preview.skills`, 0.1.10-skills), SHA-256 `7a456517422cf477f765624a633e8902c131a4bbca7c6a2e4ea5032ee46e6fe2`. APK v2/v3 signing and byte-identical production assets verified. Physical Tecno testing is still open. No Codex, Codespaces or paid CI job was started. Next roadmap phase: ghosts and maps.

## Android/Web phase 8a proposal: Poltergeist at Blackthorn House

**Status: approved and verified in Chromium.** Add one regular-investigation ghost to the existing house before creating a second map. Keep Revenant, Wraith, and Echo intact. From Clearance 3, the Poltergeist can enter the ordinary case pool if the required tools are available. No fee, guaranteed draw, Challenge crossover, or advance disclosure of the ghost.

- **Field behavior:** A Poltergeist lingering near a reachable foyer side table rattles and shifts a small object. The brief positional rattle and visible shift come from actual ghost activity; entering the house does not script a reveal. Give the Poltergeist a calmer straight-line hunt than Revenant and make the furniture disturbance its standout behavior. Keep the same navigation, walls, sight, and hiding rules.
- **Distinct evidence: Laser Grid Interruption.** The rattle leaves a persistent trace at the disturbed furniture. With the existing free Laser Projector equipped and aimed nearby, a small portion of the grid flickers and breaks; tap Scan to confirm. Do not add an automatic waypoint, ghost reveal, through-wall confirmation, automatic collection, or extra equipment. Reuse cheap geometry and the existing audio path. Clear the shift and trace on replay.
- **Five-part signature:** Displaced Objects, Whispering, Spirit Resonance, Residual Imprint, and Laser Grid Interruption. Only the last is new and unique to the Poltergeist. Shared evidence can narrow the field but must not confirm the new ghost by itself; preserve manual filing and the existing reward rules.
- **Acceptance:** Test clearance and ordinary selection, natural prop disturbance, reachability, projector aim + range + wall checks, wrong-tool handling, no duplicate credit, and replay cleanup. Earn eligibility in normal touch gameplay and complete a live case on a naturally selected Poltergeist without injecting evidence, forcing its identity, or routing by hidden coordinates. Check the opening route and all three existing ghost paths and compare browser vs. physical Android verification separately. Leave maps and Challenge content open after 8a.

### Phase 8a verification

- Gameplay: `008b7404539161339d18fc54c2e8eaff987a8129` on `Mergeable67-Chatbbt` only. The Poltergeist enters the regular pool at Clearance 3 with starter equipment; no new prices, payouts, or changes to the first two levels. A natural nearby linger can rattle and tip the actual foyer vase. The projector renders a small intact or interrupted grid when aimed at the console; close, aimed, unobstructed scans use the usual evidence and report flow. The signature is Displaced Objects, Whispering, Spirit Resonance, Residual Imprint, and Laser Grid Interruption.
- Ordinary Chromium touch play: three starter cases with two clues each earned 270 XP and 480 credits (Clearance 3). A follow-up used the saved earned profile with no grants, ghost selection override, clue injection, or hidden-position steering. After retreating from a hunt and re-entering, the player found a visible broken grid, rejected a flashlight scan, confirmed with the projector, blocked a duplicate, filed the correct Poltergeist report, and replayed with the vase, projection and journal cleared. The complete foyer-to-report sequence took 105 wall-clock seconds. Earlier attempts included a route that aimed past the console and a death during a hunt; the final route centers the projection and retreats on the proximity warning.
- Reproduce against the production build on the same origin: `POLTER_EARN=1 WRAITH_STATE_OUT=/tmp/pol-earned.json node scripts/natural-discovery-test.mjs`, followed by `POLTER_CASE=1 WRAITH_STATE_IN=/tmp/pol-earned.json node scripts/natural-discovery-test.mjs`. The saved state comes from real case reports. Ordinary rolls need not always draw the Poltergeist, and opening and foyer attempts are logged.
- Controlled Chromium passed clearance/roster, visual persistence, aim/range/occlusion, wrong-tool, one-credit and reset checks. Four-ghost case filings, earlier ghost profiles, Wraith, Echo, field skills, journal, scanner, and touch readability regressions passed. Production web build passed.
- Signed separate-install **Phantom Poltergeist Playtest** (`com.projectphantom.game.preview.poltergeist`, 0.1.11-poltergeist), SHA-256 `f6d3ce975a579f8edc687099400774144a765f74bd56f515da972a097f3a6dcf`. Signature v2/v3 and exact embedded production assets verified. Physical Tecno testing, further ghosts and maps, and Challenge content remain open.

## Android/Web phase 8b proposal: Blackthorn House art pass

**Status: approved and verified in Chromium.** Improve the existing map before starting a new one. The latest browser captures show that the runner and clue props already work as landmarks, but large surfaces read as similar washed-out gray under the flashlight. The porch and approach have usable silhouettes but need a stronger street-to-door composition. Keep the current footprint, room connections, physics, and pacing.

- **Exterior:** A neglected family home rather than a generic haunted mansion. Give the façade distinct weatherboard courses, rain-dark trim, deeper boarded-window frames, and a porch number or nameplate. Keep an amber porch focal point against a cool blue-gray yard. Break up path edges with moss, debris and dead planting rather than putting obstacles in the route. Preserve usable sightlines to both equipment racks and the door.
- **Interior:** Distinguish rooms with surfaces and furnishings, not just colored lights. Warm, worn wood and the maroon runner anchor the foyer; the living room keeps the ledger and photograph legible on its coffee table; the kitchen gets a pale green/cream tile backsplash and worn enamel; the east study uses muted blue paper and walnut shelving. Keep the bedroom and bath consistent with the house rather than repeating the foyer treatment. Use wall-mounted and existing furniture locations to avoid new collision problems.
- **Protect gameplay:** Keep the rack bay coordinates, door and closet interactions, wall occlusion, navigation, and all existing trace anchors unchanged. No added clue highlights, arrows, mock evidence glow or room-wide particles. Keep the foyer vase/projector console distinct from ordinary set dressing. No new ghosts, map, or progression changes.
- **Budget and acceptance:** Reuse or atlas low-resolution materials and batch repeated details. Rebalance existing lights only if needed; no additional dynamic lights, shadow passes, or post-processing. Compare matched before/after Chromium landscape captures at spawn, porch, foyer, living room and kitchen/study. Record Performance-preset draw calls rather than claiming handset FPS. Retest opening touch route, door/closet, clue legibility and all four ghost paths. Physical Tecno verification stays separate.

### Phase 8b verification

- Added rain-streaked siding, recessed boarded windows, a Blackthorn number plate, warm porch trim, a cracked moss-edged approach, and batched verge planting. The interior gets different wall finishes: warm foyer and living-room joinery, green and cream kitchen tile, blue study stripes and mounted postcards, rose bedroom paper and a quilt, and cool bath tile with an inset basin. Shared atlas and reused lights; no extra dynamic light, shadow pass or postprocessing.
- Corrected reproduced defects: the visible slits beside the closed front door, rear and west window components mounted edge-on or projecting into the room, kitchen backsplash and pans clipped by cabinets, and upper cabinetry blocking a rear window. Repositioned only non-interactive dressing and preserved the lead fixtures and art-test names. Softened the close flashlight hotspot without changing its range or controls.
- Compared eight fixed Chromium landscape views before and after at Performance. Draw calls were approach 455→453, porch 490→483, foyer 310→300, living room 196→203, kitchen 84→86, study 110→109, bedroom 71→75 and bath 260→247. Compared geometry snapshots found identical spawn, physical blockers, hiding positions, door, racks, five evidence anchors, and lighting count. These are matched browser render counts, not Tecno FPS. Reproduce with `scripts/blackthorn-art-browser-test.mjs` on each production build and set `BLACKTHORN_BASELINE` to the first capture's metrics JSON for the after run.
- Final exact bundle passed exterior, collisions, traversable room entrances, flashlight and closet interactions, touch readability, scanner, four-ghost profile and reporting checks, and the Wraith, Echo and Poltergeist evidence regressions. Fresh normal-touch Revenant play reached the foyer, saw the ledger shift, rejected the wrong tool, confirmed Displaced Objects at 31 seconds and Cold Spot at 37 seconds, filed the correct report, and reset. The first capture route's broad color detector picked up the newly warmer set dressing; the updated test crops to the visible tabletop and recenters on the runner before entry. Reproduce with `BLACKTHORN_ART=1 COLD_SPOT=1 DISCOVERY_RUNS=1 node scripts/natural-discovery-test.mjs`.
- Visual implementation: `04a742c4d41c1b7264c7dbb5a066659ae92df59d`; this follow-up preserves the KitchenBacksplash node name for the environment test and records the new camera-only regression. Signed separate-install **Phantom Blackthorn Playtest** (`com.projectphantom.game.preview.blackthorn`, 0.1.12-blackthorn), SHA-256 `1acaded81a231670a0820f1393cb04279cc49776c3fc7c5ce5bc6993851134ff`. Verified v2/v3 signing and byte equality between embedded web files and the production build. Physical Tecno testing and a new map remain open.

### Phase 8c: Blackthorn rear wing and walk-in closets

- Approved layout: [Blackthorn Expansion Plan](./BLACKTHORN-EXPANSION-PLAN.md). Implementation: `60a3639`, Android/Web branch only. Connected a west laundry/mudroom and an east sewing room behind the existing house, with two entries from the main house and an interior cross-passage. The front approach, racks and opening evidence positions are unchanged. No roster, progression, multiplayer, or Roblox work.
- Replaced the foyer teleport/lock with a physical walk-in closet and placed two more at opposite ends of the rear wing. Interact toggles the doors from either side; they remain open or closed until changed or the case resets. Normal touch movement and camera work inside. A body in the door swing blocks toggling. The ghost can hunt in the wing but cannot cross a closet threshold even if the doors are open. Fully inside is sheltered; exiting immediately restores ordinary hunt exposure.
- Improved the warm/cool lighting contrast and built distinct laundry and sewing dressing, service windows, and weatherboarding. Recessed clutter from the closet exit, cropped wallpaper and backsplash out of the new doorways, and seated the previously floating chimney into the roof. Checked a ghost route that stalled near a new tight corner; keep an unobstructed chase path instead of repeatedly snapping back to an earlier grid cell.
- Production build and signed APK with exact embedded web assets. Chromium touch fixtures checked all three doors, movement and looking, open/closed sightlines, hunt exclusion, exit exposure, and reset. Checked ghost navigation and the three connecting passages. Existing environment, exterior, scanner, hunt, profile, case/report, progression, inventory, and evidence coverage passed across the verification builds. Test path setup for each closet is a fixture, not a claim about an uninterrupted natural hunt.
- No new dynamic lights or shadows: nine existing lights. Matching before/after photos: approach 453 → 478 draw calls, porch 483 → 508, foyer 300 → 304, living room 203 → 281, and bath 247 → 247. New geometry increases visible draw calls; an actual device performance check remains open. Performance-preset inspection of the exact package: Laundry 85 draw calls; Sewing Room 75; wide overhead rear exterior survey 732. These are scene counters, not device FPS. Native touch, directional audio, frame pacing, and thermals remain unverified on the Tecno Spark 10 Pro.
- Signed separate preview `com.projectphantom.game.preview.rearwing`, version `0.1.13-rearwing` (14), SHA-256 `d57560f57e1a5bc0c8a808b5a9d3e919ae6ec936c8a0cd5d9fea638b50c60162`. Android v2/v3 verified; previous install and saves stay separate. No Codespaces, Actions, or OpenAI Codex job started.
- Exact signed-bundle natural touch rerun: Revenant, 17 seconds of simulated yard preparation, Displaced Objects in 24 wall-clock seconds after entry and Cold Spot in 30. Wrong tool did not spend the clue; journal/report/replay passed. One preliminary exact run missed the Motion Sensor pickup prompt before entering, then a fresh normal-touch run passed without any rack or route changes. The first art/layout candidate also passed both clues (52/72 seconds). Timings are browser playtest observations, not Android benchmarks.
- Foyer fit follow-up: narrowed only the original closet from 1.64 to 1.34 layout units (18% narrower), with unchanged depth, threshold location and rear closets. Verified entering, stepping sideways, looking, closing/reopening from inside, leaving, ghost exclusion and reset with Chromium touch on the packaged assets. The hunt/navigation regression passed. Preview `0.1.14-rearwing` (15) updates the prior preview in place with the same package and verified certificate. SHA-256 `bfed10b9c4b9e7e71118c57291a02de678e63eeeff1d67255575bc07bd1d609f`. Physical Android testing is still open.
- Foyer rotation and haunted art follow-up: turned the slim foyer closet 90° to face the runner, sitting against the wall. The player collision, sightlines, ghost exclusion and swing checks use the same cardinal pose. Caught an exit snag in the first touch attempt; fully open leaves now tuck into the jamb instead of narrowing the opening. The final packaged assets passed touch traversal along the runner and into/out of the closet, inside closing, hunt exclusion and replay reset. Added porch gable, staggered weathered roof shingles, attic vent, rafters, asymmetrical boarded windows, cracked/peeling finishes, ceiling stains and beams, corner cobwebs and weathered upholstery. No new dynamic lights; doors, rooms, reports and evidence anchors are unchanged. Furniture movement is a separate gameplay decision, not included in this pass.
- Signed preview `0.1.15-rearwing` (16), same package and signing certificate as the previous Rear Wing APK. SHA-256 `699e03813878f793af06ead5eb0614c27f7370245fa10e4710556470da917618`. Chromium-tested; physical Android and Tecno performance remain open.


### Phase 8d: Sprint and movable furniture
- [Approved contact-based design](./BLACKTHORN-MOVABLE-FURNITURE-PLAN.md): rather than grab controls, physically bump selected chairs, the armchair, or the foyer stool. Heavier seating is less responsive. Each has a bounded floor zone, rejects walls/other props and occupied positions, preserves door/closet access, shares collision with the ghost, and resets with the case. The ledger/photograph table, fixed beds, and closets are not movable.
- Hold Run on touch (or Shift on desktop) to run 4.85 m/s rather than walk 3.1 m/s, with a 3.8-second full reserve. Release to recharge after exhaustion. Sprint footsteps have an 8.4 m noise radius; Scout still reduces walking only. Collisions can make ordinary localized noise but do not create furniture evidence; ghost evidence still depends on the existing genuine ghost activity path.
- The Poltergeist can move nearby props during its real foyer rattle or a hunt. The Revenant must be in an accelerated, visible hunt and within near-contact range of a light prop. Wraith can hear the impact instead of moving furniture; Echo did not gain a furniture power. No general Enraged state, automatic displacement on patrol, or change to the roster or evidence signatures.
- Chromium mobile touch verification: the study chair moved 0.115 m from a walk and 0.410 m from a run, with updated collision and no evidence awarded for contact. Hold/release, desktop Shift, stamina, ghost-specific gates, actual foyer rattle integration and replay reset passed. Environment, exterior, mobile HUD, ghost navigation, Poltergeist and scanner regressions also passed. Physical Tecno playtest remains open.
- Signed Android update `0.1.16-rearwing` (17), same app ID and signer as the preceding Rear Wing preview. SHA-256 `bf3964e902100820bcf54e5288751f41de4b8cf3f474094fb62e5d597314bb0e`. Exact packaged web assets checked; no paid build service used.

### Phase 8e: Whole-house props and live evidence locations
- Approved scope: [whole-house prop physics](./BLACKTHORN-WHOLE-HOUSE-PROP-PHYSICS-PLAN.md). The registry now covers 25 freestanding furniture bodies and 86 carryable or detachable items. Push by contact, hold Run for stronger bumps, or aim and tap Interact to pull a piece toward you. Interact picks up loose items, removes wall hangings and sets carried objects down. Freestanding furniture shares a moving collider with player and ghost movement; moveable rooms preserve doorway and closet approach clearance. Floors, built-in closet shells, wall-mounted cabinetry, installed services and door frames remain fixed; gear pickup rules are unchanged.
- Coffee table and foyer console carry their contents. Ledger, cold-spot photo, visitor register and Laser Grid records refresh their physical locations with the props. Moving objects yourself can make ordinary noise but does not directly register evidence. Existing ghost-specific furniture triggers remain, with a local loose-object toss available to the Poltergeist on the same genuine rattle/hunt gates.
- Chromium final bundled-browser fixtures checked free movement for all 25 bodies, registry coverage across rooms, moving the same recorded clues with both tables, no duplicate credit, replay reset and working Interact controls to carry/set down an object and take down a painting. Poltergeist, Echo writing, scanner, original fixture collision and sprint checks passed. No claim of native performance.
- Signed Whole House preview APK: `com.projectphantom.game.preview.wholehouse`, `0.1.17-wholehouse` (18), SHA-256 `5c256cbc6b3581ecf19ee684d89458e8d3cc779c08001a13209ffbaf8fdb18c7`. It is a separate installation; the prior Rear Wing save stays in its original app. Native Android/Tecno testing remains open.

- Slim-closet and decay follow-up: the foyer wardrobe's side profile is half as deep (1.64 → .82 house units) without narrowing the entry. Its back stays flush against the wall and the doors swing out into the alcove; the runner stays clear. Touch-tested walking past, entering, shifting sideways, shutting/reopening the doors from inside, leaving, and ghost exclusion. Both rear wardrobes are unchanged.
- Added crooked storm shutters, dead ivy, damp streaks, ceiling stains, and two movable torn curtains. Kept the existing nine lights and no new shadow maps. Browser checks counted 25 freestanding and 88 small/hanging props; moved-table evidence, carry, detachment and replay checks still passed.
- Updated **Phantom Whole House Playtest** to `0.1.18-wholehouse` (19), same package and certificate as that preview. SHA-256 `e524c34975e3f3d57672b68e1eaf773e7888642d13aacb76596a1cff97e879de`. Touch-checked in Chromium against the embedded bundle; still awaiting physical Android verification.

### Hunt-only visibility and recovery

- Gameplay commit: `97ef9a014508e15ab4a8192b1b8bc52f19b91e78`, on `Mergeable67-Chatbbt` only. All four current ghosts render only during an active hunt. Otherwise they remain invisible while following their existing patrol routes, investigating sounds where appropriate, searching the last known position, and generating genuine environmental evidence. No evidence signatures, shopping rules, map changes, or new ghosts in this update.
- Breaking sight for the profile's existing grace period ends the lethal hunt. The ghost cannot reacquire or be pulled into a new hunt by sound during its existing 6-second search (9 for Echo) or the 10-second cooldown that follows. It can hunt again after returning to patrol. The Wraith trail, Echo writing and Poltergeist rattle still use their own event gates; rendering no longer decides whether a prop or evidence can react.
- Verified production build and the exact packaged web bundle in Chromium: four-profile visibility, passive events, no immediate repeat hunt, cooldown, re-entry to hunt, rematch reset, walls/yard protection, Wraith UV, Echo writing, Poltergeist grid, furniture behavior, moving clue anchors, and desktop/touch scanning all passed. The separate normal-touch evidence run stopped before entering the house at the previously flaky Motion Sensor rack aim step; it is not counted as a pass. Physical Android remains unverified.
- Signed **Phantom Whole House Playtest** `0.1.19-wholehouse` (20) updates the same preview in place with the same package and certificate. Android v2/v3 verified; SHA-256 `c42a723b4898e06ed2f8fd39bbb3475653209699d328cee74aac2d4b9ba71f21`. No Codespaces, Actions, or separate Codex task was started.

### Phase 8f: The Mimic

- [Approved Android/Web plan](./PROJECT-PHANTOM-MIMIC-PLAN.md); implementation `d0e0c0ac671af78187e14f08a04999e3369b64dd` on `Mergeable67-Chatbbt` only. This supersedes the older audio-only Mimic draft. It enters ordinary cases from Clearance 3 when the RF Detector is rented. No new equipment or map changes, no changes to the other ghosts' evidence, rental prices, or payouts.
- One disguise per investigation: Revenant acceleration and Whispering, Wraith hearing and UV footprints, Echo search sweep and Automatic Writing, or Poltergeist foyer activity and Laser Grid Interruption. The borrowed clue uses the existing donor trigger, visual trace and tool. The disguise reuses the donor's AI; appearance is hunt-only, and the hunt recovery still applies.
- Four genuine evidence types (Cold Spot, Residual Imprint, Displaced Objects, Radio Static) plus one borrowed slot keep the five-reading limit. The standard scanner and Journal do not distinguish a counterfeit before filing. Deduction permits one possible borrowed type, not two, and does not consult the actual disguise. Wrong tools and duplicate scans retain ordinary rules. The filed result explains the borrowed reading if discovered; reset clears it.
- Chromium: all four controlled mobile cases passed donor tuning, the counterfeit scan, authentic Radio Static, shortlist, filing and reset. Original four-ghost behavior, Wraith, Echo, Poltergeist, case reports, scanner, and notes regressions passed. The ordinary touch campaign began, but rack aiming blocked progress before a naturally rolled Mimic case. Leave this phase's end-to-end playtest open; no physical Tecno test was performed.
- Signed **Phantom Whole House Playtest** `0.1.20-wholehouse` (21). Same application ID and certificate as the prior Whole House preview; signatures v2/v3 verified and embedded web files equal the tested production build. APK SHA-256 `ab57d22afec21b59a2bb535d76e154a5bacc135d179689505afd684de3f0a064`. No Codespaces, Actions or separate Codex job used.

#### Live Chromium follow-up (Whole House v4)

- Replayed the exact signed v4 web bundle with landscape touch controls. Rented the RF Detector through Field Supply and picked up all four tools at the recording rack by aiming and tapping Interact. Opened the front door, entered, saw a real Wraith hunt, and broke contact. The model disappeared in the subsequent search and the case reached cooldown. The Wraith emitted Radio Static, but the attempted scans did not confirm it. This was not a Mimic case.
- An ordinary selector roll produced a Mimic copying Echo at the expected clearance with the RF Detector rental. The test used a Level 3 starting save, not earned progression. It picked up the flashlight, RF Detector and Laser Projector, but missed the Writing Book pickup prompt and did not enter the house. On the separate fresh-profile route, the Thermometer prompt blocked the clearance campaign in two attempts. A further sampled retry did not roll either of the two targeted foyer-clue combinations within its trial cap.
- Camera diagnostic checks matched the requested touch headings; the failed rack routes fell outside the aimed shelf position. The retry does not establish a broken item or native-device issue. No gameplay, APK, or branch other than this memo changed. A full natural Mimic report, the earned-rank campaign, and Tecno verification remain open.

#### Live Mimic acceptance (Whole House v4)

- A normal briefing roll selected a Mimic copying the Poltergeist after seven briefings with the RF Detector rented through Field Supply. Clearance 3 came from a QA starting save. The pilot samples ordinary briefings to exercise a foyer disguise; it does not force a ghost, teleport the player, or create evidence.
- In the exact signed v4 web bundle, landscape touch alone collected the flashlight and Laser Projector, opened the door, entered Blackthorn, drew a hunt, and retreated fully outside. The ghost disappeared during search. After cooldown, its actual foyer behavior created a broken grid. **Laser Grid Interruption passed the real scanner in 56 wall-clock seconds from entry**, appeared as ordinary field-confirmed evidence, and did not duplicate. The correct Mimic report disclosed that the reading was borrowed; replay cleared the evidence and traces.
- The preceding paid-rental test rolled a Mimic copying Echo and reached its hunt with the Writing Book, but a shorter retreat stopped inside and did not trigger search. That attempt is not counted as a pass. The passing route retreats farther down the porch.
- Reproduce with `node scripts/mimic-live-browser-test.mjs` against the production build on port 5173. Optionally provide `MIMIC_STATE_IN` for an earned Playwright save. The controlled four-disguise regression remains `scripts/mimic-browser-test.mjs`. Fresh-profile progression and physical Tecno checks are separate and still open. No gameplay or APK changes.

### Phase 8g: The Seamstress

- [Approved Blackthorn plan](./PROJECT-PHANTOM-SEAMSTRESS-PLAN.md); gameplay `2b1700809970e2654d7571a480545c331c719c4f` on `Mergeable67-Chatbbt` only. A normal Clearance 4 entity, eligible with starter tools. No rental, new map, changed Mimic disguise, locked exit, or collision changes. Her circuit favors the east rear sewing room; hunts use the existing visibility, closet and ten-second cooldown rules.
- A real nearby ghost linger outside a hunt pulls a detachable curtain taut. A short positional fabric scrape accompanies it; only aimed UV exposes the stitched **Thread Imprint**. The confirmed clue follows the physical cloth when detached and stays hidden while carried or through walls. The aimed visible seam has scan priority over a nearby generic imprint, without skipping tool, wall or range checks. Replay restores the drape and clears the trace. No new dynamic lights or shadow passes.
- Exact packaged Chromium controlled case: real patrol time generated the trace without injecting evidence. Verified invisible patrol, taut fabric, UV-only glow, walls and wrong tool, aiming priority, one Thread Imprint, knockdown/carry, correct report and a clean replay. Checked six-identity case filing, existing Mimic disguises, old clues on movable tables, furniture and scanner flow. The separate normal selection picked a Seamstress, but its spawn-to-report pilot missed the UV Light pickup prompt before entry; a full natural run and physical Tecno verification remain open.
- Signed **Phantom Whole House Playtest** `0.1.21-wholehouse` (22), same package and certificate as v4. Android v2/v3 and byte-identical production web assets verified; SHA-256 `d26e8e3ae47d2ea62b61e601f6f92548f25e59541586962f2d73f50690ef7fb3`. No Codespaces, GitHub Actions, or separate Codex job started.

#### Spawn-to-report follow-up: Seamstress

- Replayed the exact signed v5 assets with landscape touch controls. The four trials used a Clearance 4 QA starting save, sampled ordinary briefings, and made no ghost, camera-position, timing, tool, or evidence overrides during play. The starter UV Light was collected at its normal rack and the front door opened by Interact.
- The east-bedroom route reached the doorway but ended in a hunt. The west route through the kitchen and laundry reached the sewing room; a walking crossing and an attempted retreat through the kitchen both ended before a clue was confirmed.
- A second west crossing used the normal hold-Run control. The live woven **Thread Imprint** appeared on the curtain under UV. The first scan confirmed **Residual Imprint**, not Thread Imprint; the player was caught before repositioning and scanning the stitches. This established live reachability and the visible thread clue, but not its confirmation or a correct report from spawn. Keep the live completion check open. No gameplay or APK changes were made.

#### First-hunt warning update (Whole House v6)

- Gameplay `3c2160f862b4e4ab50a9c93f03609d95e2b5f311`, Android/Web branch only. When the Seamstress first qualifies for a hunt from patrol or investigation, a short fabric rip and the amber **FABRIC RIPS · TAKE COVER** status give 1.5 seconds before pursuit. She stays invisible and nonlethal during the warning. At the end, the ordinary sight, range, indoor and hiding checks run again; breaking contact cancels that attempt. A later first-hunt attempt can warn again. Once an actual hunt has begun, later hunts have no warning until the case resets.
- Audio uses a short centered cue, not a positional clue. The text remains visible with audio muted. Chase speed, first-entry grace, search, ten-second cooldown, exits, and other ghost profiles are unchanged. The warning neither creates evidence nor widens the UV scan.
- Exact packaged Chromium browser check `scripts/seamstress-warning-browser-test.mjs` passed both start paths, muted text, synthesized warning sound, harmless invisibility, lost-sight/range cancellation, pausing, replay, unchanged subsequent hunts, and unaffected Revenant behavior. Ghost-state regression passed for every playable base profile. This is a controlled check, not a native phone playtest.
- Added a range check demonstrating why a visible Thread Imprint can lose to a closer Residual Imprint: the UV pattern can display within 4.65 m, while the default scan only reaches 2.8 m (3.1 m with Analyst). An out-of-range thread does not override a valid nearer reading. This confirms the rule, not the exact distance of the earlier failed live scan. No evidence ranges changed; full spawn-to-report and Tecno verification are separate.
- Signed `0.1.22-wholehouse` (23), same package and certificate as v5. Verified Android v2/v3 signatures and exact embedded production web files. SHA-256 `d8fa3e07fcefc3ecf9865b00d83aebf2dea3513f694f52e8028dd8f4f45a4228`. No Codespaces, Actions, or separate Codex task was used.

#### Whole House v6: live Seamstress case closed

- Tested the exact signed v6 web files, which also matched a fresh production build byte-for-byte. Chromium landscape touch at 915 × 401 logical pixels with the Performance preset. Both cases were ordinary rolls from a Clearance 4 QA starting save, not an earned progression check. Touch controls collected UV Light from its rack and opened the normal front entrance. The west route used the kitchen and laundry, then the cross-door into the sewing room. The journal was used for normal pauses. No ghost selection overrides, teleports, injected clues, equipment grants, or accelerated time.
- First run: visible stitches, clear sight and centered UV; scan at 3.19 m horizontal range confirmed Residual Imprint and the player was caught. Second run: the first scan at 3.43 m again confirmed Residual. A short sprint toward the visible curtain brought the player close enough for the next UV scan to confirm **Thread Imprint**. The journal recorded one of each clue and left only **The Seamstress** as a match; the report closed correctly during the hunt. Investigate Again cleared the traces and both journal entries. No browser page errors.
- The two out-of-range readings confirm the visual/scan range mismatch in live play. Aim and wall gating were not the cause. The runner can solve the case on v6 by moving closer; no scan range, evidence, chase tuning, or APK change was needed for this checkpoint. A contextual range hint could help first-time players, but is not in this build.
- Production build and inventory, evidence, progression, equipment station, and Seamstress case checks passed. Repeat-scan behavior remains covered by the separate controlled Seamstress case. Fresh-profile progression and native physical Tecno testing remain open.

## Phase 8h: The Ashen

- [Blackthorn plan](./PROJECT-PHANTOM-ASHEN-PLAN.md); gameplay commit `e545860a2e3a20af7bd79b1365acc494f255cd05` on `Mergeable67-Chatbbt` only. Normal Clearance 4 ghost, eligible with starter tools. It haunts the kitchen; nearby real patrol or investigation produces two uneven light dips, a directional crackle, and a persistent soot fan. Starter EMF Reader confirms **Electrical Scorch** inside normal range and with a clear sightline. No extra dynamic lights, particles, flashlight failures, door changes, or Mimic donors. The ghost stays invisible until a hunt, with standard ten-second recovery.
- Controlled Chromium touch on the exact signed APK assets verified the normal patrol update generated soot and the light recovered. Verified wall and wrong-tool gating, one clue credit, correct report and clean replay. Added Ashen to the hunt-visibility/recovery matrix; all six base profiles passed. Desktop/mobile case filing verified all seven identities; production and inventory, evidence, progression, equipment station, and Mimic/Seamstress case regressions passed.
- Signed Whole House v7 `0.1.23-wholehouse` (24), same package and certificate as v6. Android v2/v3 and byte-identical embedded web files verified. SHA-256 `276e7d52bd25790ef4ed91cbf9c057a4fd3a9fc7d3fc5b8c4e6d7a2224313613`. No separate Codex, Codespaces, or Actions job used. Tecno testing and earned-clearance progression remain open.
- Ordinary touch pilot on the pre-release build sampled eligible briefings from a Clearance 4 QA save, picked up the EMF Reader normally, entered through the front door, and reached the kitchen. It saw the fixture mark and a hunt but did not complete a scan/report on that run. Keep the exact-release spawn-to-report route open; the controlled confirmations above are not a substitute.

#### Whole House v7: live field verification remains open

- Three normal landscape Chromium touch cases on the exact signed APK assets, with a Clearance 4 QA save and ordinary briefing draws. Each run collected the EMF Reader from its normal rack and opened the front door. No teleports, clock changes, forced ghost state or evidence injection.
- First case: visible soot in the kitchen, caught before a scan at about 4.48 m from the fixture. Second: got farther through the kitchen and opened the laundry closet, but was caught without getting fully sheltered or confirming the clue. Third: a normal scan from the kitchen doorway confirmed **Spirit resonance** before the Ashen caught the player. Post-run inspection showed the fixture was within 1.68 m but **no Electrical Scorch record had generated** in that case. This was not a wrong-tool rejection or evidence that the packaged scanner was broken.
- Fast entry can reach the Ashen's detection zone before its first uninterrupted buildup near the fixture; the fixture's trigger is restricted to patrol/investigation, not hunting. Test a safer first-clue opening before considering changes to chase speed or scan range. No gameplay or APK changes. Keep Phase 8h live acceptance and physical Android checks open.

#### Whole House v8: Ashen's first-clue opening

- Fix `b81a65c0eba4bd0d4ede4c87aeb7ad1c9f4dde77` on `Mergeable67-Chatbbt` only. After the existing entry grace, the Ashen stays passive for its first six seconds; it keeps patrolling around the fixture rather than following footsteps until the trace forms. Normal patrol still has to satisfy fixture proximity, sightline and linger. The opening expires even without a trace, and hearing resumes as soon as the clue forms. Chase speed, later hunts, cooldowns, evidence and scanner range are unchanged.
- New controlled Chromium timing regression reproduced v7 with a hunt at 0.05 s and no trace. Exact v8 embedded assets produced soot at 0.55 s and the first eligible hunt at 6.05 s, with a single trace. Missing-fixture fallback and immediate later hunt both passed. The existing controlled Ashen clue test and six-profile hunt visibility/recovery tests also passed.
- Whole House v8 `0.1.24-wholehouse` (25), signed with the same Android package and certificate as v7. APK v2/v3 signatures and byte-identical web assets verified. SHA-256 `391268da989438d3dacfdd95b5b86d9e527606bef99a5a976d0bccad1f46bd30`. Physical Tecno performance and earned-clearance progression remain unverified. No separate Codex, GitHub Actions or Codespaces job.
- Exact v8 live Chromium touch passed on a normal Ashen briefing (third draw), from a Clearance 4 QA save. Picked up the starting EMF Reader at the rack, opened the front door and followed the kitchen route through ordinary touch controls. First scan confirmed Electrical Scorch about 8.2 simulation seconds after the foyer checkpoint (25.0 s from case start). Journal showed one verified clue and only the Ashen remained eligible; the correct report closed and replay cleared the soot and record. No time changes, teleporting, forced ghost state or evidence injection. See `scripts/ashen-live-browser-test.mjs`. Scanner guidance, mobile controls, all seven case filing checks, and production build also passed. Mark the browser phase complete; native Android validation and earned-clearance campaign stay open.

## Whole House v8: fresh-save progression

- Exact v8 embedded web build, fresh Chromium profile with 0 XP and 0 credits. The ordinary touch route picked up the Flashlight and Motion Sensor, opened Blackthorn's front door, and confirmed naturally displaced objects. No saved rank, injected evidence, forced ghost, teleports, or game-clock changes. One correct starter report earned **75 XP and 140 credits**. The test save was preserved. Earlier attempts stopped at the rack or approached the centered front door from outside Interact range; the successful route walked closer and used the same public prompts. These were driver-route failures, not proven gameplay bugs.
- Separate controlled receipt/UI regression, `scripts/earned-clearance-browser-test.mjs`: six reports started from 0 XP with one fixture-provided clue per case, no rank grants. Genuine report payouts reached and retained **450 XP, 840 credits, Clearance 4**. The RF Detector became rent-able at Clearance 2; the Residue Sampler remained locked until Clearance 4. Scout was not automatically owned, cost 120 credits once, and required a separate equip action. Progression, class, perk, skill, Mimic and Ashen unit regressions passed.
- This verifies the payout and unlocks, **not a completed natural Clearance 4 campaign**. Leave the live campaign and native Tecno testing open. No gameplay or APK changes.

### Resumed natural campaign: Clearance 4 earned

- Continued the same genuine 75 XP / 140-credit browser save on the byte-exact v8 APK assets. Using landscape Chromium touch controls, the full profile earned **Clearance 4, 465 XP, and 870 credits across seven distinct paid cases**. Six correct Revenant reports each used a naturally displaced ledger confirmed by the Motion Sensor (+75 XP, +140 credits apiece); one run was caught before taking a reading (+15 XP, +30 credits). No XP seeding, forced spawn, teleportation, evidence injection, or clock acceleration. The test sampled only starter Revenant routes; it does not cover every ghost at the new rank.
- A separate copy of the legitimately earned Clearance 2 save reloaded correctly. The RF Detector rental cost 100 credits. Scout cost 120 credits, was not granted automatically, and needed a separate equip action. Its equipped briefing preserved four base slots and the expected quieter footsteps. The main campaign save was not charged.
- A separate copy of the earned Clearance 4 save reloaded in the exact v8 web assets. The Residue Sampler was available at 120 credits, Quartermaster was available to buy rather than granted, and both The Seamstress and The Ashen appeared in the journal. The main campaign retains all 870 credits.
- Physical Android and the broader late-clearance case matrix are still open. No APK/gameplay changes, no Codex, no Codespaces, and no GitHub Actions job.

### Whole House v8: Echo specialist case on earned Clearance 4

- Retested the exact signed v8 web assets with ordinary landscape Chromium touch controls, resuming the normal campaign's Clearance 4 save (465 XP, 870 credits, seven distinct paid cases). Rented the Residue Sampler for 120 credits to make Echo eligible for normal briefing selection. No seeded XP, forced identity, evidence injection, teleportation, or simulated-clock changes.
- Picked up the flashlight and starter Writing Book, entered through the front door, broke line of sight during a real hunt, and returned after the invisible search. The first attempt generated visible writing, but a scan from the runner reported nearby unrelated evidence instead. On the retry, a closer approach aimed at the visible foyer register let the Writing Book confirm **Automatic Writing**. The first successful scan was 75 wall-clock seconds after entering. Only Echo remained eligible in the journal; filing closed the correct case and replay cleared the ink and record.
- The correct one-clue report paid **+140 gross / −120 rental / +20 net** and **+75 XP**. The same genuine profile finished at **540 XP, 890 credits, and eight distinct paid cases**. This verifies Echo in the current earned-save build, not every late-clearance ghost or native Tecno play. No gameplay change, new APK, or Codex job.

### Whole House v8: Wraith retest blocked at the front door

- Started from the genuine post-Echo Clearance 4 save (540 XP, 890 credits). Byte-verified the signed v8 APK assets. The RF Detector rental charged 100 in the isolated test copy and Wraith appeared in normal briefing selection. Inputs were simulated landscape Chromium touch only; no debug selection, grants, clock changes, teleportation, or evidence injection.
- The older route missed the left equipment rack. A retry followed the visible purple UV lens, walked closer until the normal pickup prompt appeared, and collected the flashlight and UV Light. Two attempts then opened the front door from the left side and failed to cross. On the second attempt a right sidestep followed by forward movement did not free the player. The end positions were effectively identical (~x −0.757, z 7.234); the screenshots show the open doorway and both tools. No browser exceptions were logged.
- Likely cause from source review: at that position the 0.34-radius player overlaps the **open** door collider but not the closed collider. The open-leaf bounds are x −1.08 to −0.792, z 6.36 to 8.256; `tryMove` rejects an axis step if its destination still intersects. The door can therefore open over the player and block small steps out. This explanation is inferred from the reproduced trap and the source; a corrected route or fix has not yet been verified.
- **Still open:** prevent the open door from pinning the player by the jamb while retaining door collision, then rerun spawn-to-report Wraith and verify UV-only visibility, journal confirmation, payout and replay reset. No APK, gameplay, or earned-save changes; no Codex. Browser-only; native Tecno verification is still open.

### Whole House: front door fixed and earned-save Wraith retest passed

- ~~Front-door left-jamb movement trap~~: door interaction now checks the next door position against the same bounds and player radius used by movement. When the open leaf would overlap the player, the door stays closed and shows **STEP CLEAR OF THE DOOR**. Collision for both leaf positions and the existing safe closing buffer remain intact. The new `node scripts/front-door-collision-test.mjs` fails on the previous commit at the reproduced position and passes with the fix, including stepping clear, crossing, and safe closing.
- In the production web build, a normal landscape Chromium touch run on the earned Clearance 4 save rented the RF Detector, rolled Wraith, and collected the flashlight and UV Light through their rack prompts. The exact left-jamb approach showed the new warning; a sidestep let the player open the door and enter. After a real hunt and retreat, the player spotted the natural purple trail, checked that ordinary light hid it, and confirmed **Ultraviolet trace** with the UV Light at 107 wall-clock seconds from crossing. The first scan picked up nearby radio activity instead; stepping closer to the visible prints confirmed the right clue. The journal correctly left Wraith and Mimic as possibilities, a Wraith report closed the case, and replay cleared the trace and evidence. No debug grants, forced states, evidence injection, or invisible-coordinate steering.
- The correct report paid **+140 gross / −100 rental / +40 net** and **+75 XP**. The genuine browser profile is now **615 XP, 930 credits, nine distinct paid cases, Clearance 4**. This confirms Wraith in the current web build. No new APK was built and the physical Tecno playtest remains open. No Codex, Codespaces, or GitHub Actions job.
- Production Vite build and front-door, equipment, inventory, evidence, progression, navigation, touch controls, scanner, Wraith trace, and ghost behavior regressions passed. Next browser QA on the new earned save: verify the Mimic's borrowed clue and report disclosure on the current build before proposing additional ghost or map scope.

### Whole House: Mimic borrowed evidence on the earned Clearance 4 save

- Verified the current production web build (`2e17617`, front-door fix) using the genuine post-Wraith save at 615 XP/930 credits. Paid the ordinary 100-credit RF Detector rental and sampled normal briefings before beginning; the seventh briefing rolled a Mimic copying Poltergeist. No grant, forced identity, injected evidence, clock changes, teleport, or hidden-coordinate steering.
- Normal landscape Chromium touch: picked up flashlight and Laser Projector, entered through the front door, retreated from a visible hunt, and returned after the invisible search. The projector confirmed a naturally generated **Laser Grid Interruption** 61 seconds after entry. The journal recorded it once as field-confirmed without revealing the deception and kept Mimic eligible. The correct report disclosed the borrowed trace; replay cleared evidence and the trace. The unit regression passed all four disguises, rental gates and exactly one borrowed clue per case. The live retest covered the Poltergeist disguise, not all four.
- Report receipt: +140 gross, −100 rental, +40 net, +75 XP. The earned campaign now has **690 XP, 970 credits and ten distinct paid cases**, still Clearance 4. The regular Poltergeist case is the next earned-save verification on this build. No gameplay changes, new APK or Codex. Physical Tecno testing remains open.

### Whole House: regular Poltergeist and earned Clearance 5

- Tested the current production web build with the genuine post-Mimic save at 690 XP, 970 credits, and ten paid cases. A regular Poltergeist rolled on the first ordinary briefing. No equipment rental, seeded progress, forced states, injected evidence, teleports or clock changes.
- On landscape Chromium touch controls, picked up the starter flashlight and Laser Projector, passed through the front door, retreated from an actual hunt, and returned after the invisible search. The projector confirmed a natural **Laser Grid Interruption** at the foyer console 66 seconds after entry. The journal listed only the real Poltergeist with this rental-free loadout, the correct report did not label the clue borrowed, and replay cleared it.
- The receipt showed **+75 XP and +140 net credits** with zero rentals. The earned profile reached **Clearance 5, 765 XP, 1,110 credits and eleven paid cases**. Next earned-save playtest: the Seamstress's first-hunt warning and Thread Imprint route on this build. Chromium only; physical Tecno testing remains open. No gameplay changes, new APK, or Codex.

### Whole House: Seamstress warning and thread on earned Clearance 5

- On the current production web build, resumed the ordinary save at 765 XP, 1,110 credits and eleven paid cases. The Seamstress rolled normally, without rentals or rank seeding. Used landscape Chromium touch to collect the flashlight and UV Light, open the guarded front door, and follow the visible kitchen, laundry and sewing-room landmarks. Paused between groups of input with the normal in-game journal. No forced states, injected clues, teleportation, clock changes or hidden-coordinate steering.
- Crossing into the sewing room naturally displayed **FABRIC RIPS · TAKE COVER** before the HUD switched to **ENTITY HUNTING**. The first UV scan from farther away confirmed Residual Imprint. Stepped closer and aimed at the visible purple stitches; the next scan confirmed **Thread Imprint**. The journal narrowed the field to the Seamstress, the correct report closed, and replay cleared the clue, record and journal.
- The two-clue report earned **90 XP and 160 credits** without a rental. Current checkpoint: **Clearance 5, 855 XP, 1,270 credits and twelve paid cases**. Next earned-save check: Ashen opening and Electrical Scorch. Chromium only; no physical Tecno verification, APK, Codex, or gameplay changes.

### Whole House: Ashen closes the seven-ghost earned campaign

- Used the genuine post-Seamstress save (855 XP, 1,270 credits, twelve paid cases) on the current front-door-fix production web build. Two preset approach attempts failed at the porch, where the automated route either missed Interact or stepped out of reach after the door safety prompt. In the successful run, centered the visible front door, moved close, and entered using normal Chromium touch. The camera/route used visible landmarks and the normal journal during pauses; no hidden-coordinate steering, forced ghost, equipment grants, evidence injection, or clock changes.
- The starter EMF Reader read naturally generated **Electrical Scorch** from the visibly stained kitchen fixture before a hunt. That was the only confirmed clue; the journal narrowed to Ashen, the report closed, and replay returned the clue, fixture and journal to their clean state.
- The campaign earned another **75 XP and 140 credits** at zero rental cost, ending at **Clearance 5, 930 XP, 1,410 credits and thirteen paid cases**. All seven current Blackthorn ghosts have now had a normal successful report across this earned Chromium campaign. This does not replace physical Tecno verification, and the campaign spans v8 and the subsequent door-fix web build.
- Next on the approved solo track: prepare a current Android preview and its physical test checklist. Preserve package/save compatibility only if the original signing certificate can be verified; otherwise flag the limitation before distribution. New ghosts, maps or multiplayer need a scoped approval. No gameplay changes, new APK or Codex in this check.

### Whole House v9 Android preview: front-door fix

- APK `Project-Phantom-Whole-House-Playtest-v9.apk`, `0.1.25-wholehouse` (26), same `com.projectphantom.game.preview.wholehouse` application ID and signing certificate as v8. Local packaging kept the v8 native WebView wrapper unchanged, updated the version metadata and replaced the embedded web assets with the byte-identical tested door-fix production build (`2e17617`; later commits are memo-only). No new native code, gameplay work or external build job.
- Verified ZIP alignment, APK Signature Scheme v2/v3, package/version metadata, unchanged native code/resources, exact embedded asset bytes, and the embedded payload's mobile-controls Chromium regression. SHA-256 `58623fb97c76f446ba1983b1247f40511ffd52795faf5243558eec82889de8a2`. Intended as an install-over-v8 update, not a separate app. Do not uninstall v8 or clear app data; on an update error, preserve the save and record the Android message.
- **Physical Tecno checks (still open):** Install over v8 and verify existing XP, credits, and settings. Turn networking off after install and launch; collect the flashlight and a scanner. Try opening the front door near the left jamb: it must either open safely or show **STEP CLEAR OF THE DOOR** while movement remains free. Sidestep toward the center and enter, then use joystick and camera drag together, sprint and scan. Test at least one directional cue with audio on, then play 10–15 minutes and report any stutter, missed touches or noticeable heat. Report which graphics preset and whether the symptom starts right away or after several minutes. Browser tests are not Android WebView launch, touch, audio, thermal, or performance verification.

## Phase 8i: The Lurker

- Approved 2026-12-16 PH. [Phase plan](./PROJECT-PHANTOM-LURKER-PLAN.md). Regular Clearance 4 Blackthorn case using starter gear only. No other ghost, hunt tuning, exits, maps, equipment, or Mimic donors changed.
- Invisible patrol approaches unseen, leaves a directional breath cue after real movement, and retreats from direct flashlight illumination before pursuit. The flashlight cannot cancel an active hunt. The Spirit Box reads existing Whispering evidence near the latest cue; walls and closed doors block it. Confirmed evidence and reset use normal scanner rules.
- Production build, controlled Chromium (aimed beam retreat, approach, muted cue, wrong tool, through-door rejection, one confirmation, hunt-only visibility, search/recovery and reset), and existing scanner/mobile/ghost and case-filing regressions passed. Normal touch playtest is in progress. Initial route did not reach the Spirit Box interaction prompt, before any evidence gameplay. No Android preview or physical-device verification for this phase yet.

### Whole House v10: natural Lurker case and signed preview

- The final production web bundle passed an ordinary mobile Chromium case on the earned Clearance 5 profile (no debug grants, forced ghost states, injected evidence, or hidden coordinates for steering). I picked the Spirit Box using the visible prompt, opened the front door, followed the audible-event HUD cue, and confirmed Whispering 24 wall-clock seconds after entry (5.8 simulation seconds). I filed the correct Lurker report and replay cleared the evidence and retreat state. The preceding run also confirmed Whispering, but its test harness did not recognize the multiline scanner message; the revised regression handles that format. Earlier cross-yard harness failures were before evidence gameplay.
- Signed APK: **Project-Phantom-Whole-House-Playtest-v10.apk**, 0.1.26-wholehouse / code 27. Same package and signing certificate as v9 for an in-place update. SHA-256 `e6c5e76fabd424a4be3afc8e64a48c4edfec53c80cf7cca23b50ca555d57e781`. ZIP alignment and v2/v3 signatures passed; native wrapper byte-identical to v9 and embedded web files byte-identical to the Chromium-tested bundle. No Codespaces, Codex, or GitHub Actions were used. Native install, touch feel, audio, and sustained Tecno performance remain unverified.

## Phase 8j: The Pilgrim

- [Blackthorn plan](./PROJECT-PHANTOM-PILGRIM-PLAN.md). Regular Clearance 4 case using starter instruments. It walks a fixed foyer–living room–study circuit, pauses at two crossings, and repeats the heel-toe footsteps and threshold taps. At the living-room turn it moves the existing ledger for ordinary Displaced Objects and can leave a Cold Spot. It stays invisible outside hunts, does not lock doors, and follows ordinary closet, exterior and recovery rules. No other ghost, gear or map changed.
- Production build and related Node case, evidence and door tests passed. Controlled Chromium verified two matching circuits, path safety, invisible patrol, natural ledger movement, wrong-tool rejection, one confirmation, hunt visibility, cooldown and replay. Ordinary earned Clearance 5 mobile touch run heard/observed the threshold cue, confirmed Displaced Objects with the Motion Sensor 45 wall-clock seconds after entry (8.5 simulation seconds), filed the correct report and replay cleared the trace. The live case filed after one clue; two full circuits were observed separately in the controlled test.
- Signed Whole House v11 (0.1.27-wholehouse / code 28): same package and certificate as v10, with unchanged native wrapper and embedded assets exactly matching the tested Chromium build. SHA-256 `557dad1163f38952543d9c9ff6bac41cf094607e918f5068a7a9e8ee56208a14`. No native Tecno testing, Codex, Codespaces or GitHub Actions. Continue next with the Drowned from the existing roster.

## Phase 8k: The Drowned

- [Blackthorn plan](./PROJECT-PHANTOM-DROWNED-PLAN.md). Regular Clearance 4 laundry case. Genuine passive movement in the west wing leaves a localized film on the existing washer glass; Thermometer confirms the existing Cold Spot clue. Its hunt is faster in the laundry only, not across the rest of the house. Model remains hunt-only; door, closet, cooldown and other ghost mechanics are unchanged.
- Initial live touch reached the laundry and naturally generated the clue but was caught outside scan range. The revised case lets the player approach and read the washer for 5.5 seconds after first sight or laundry entry, before ordinary hunts become available. Case and original Cold Spot unit tests, production build, and revised Chromium controlled coverage passed (true patrol/anchor, through-wall rejection, wrong tool, one confirmation, opening window, eventual hunt, damp-speed boost, replay).

- Ordinary production Chromium touch passed on the earned Clearance 5 profile. Picked up the starter Thermometer, centered the foyer runner, followed the west kitchen aisle to the washer, saw condensation, and confirmed one Cold Spot 43 wall-clock seconds (12.8 simulation seconds) after entry. Correct Drowned report and clean replay verified. The two prior revised harness routes missed the laundry rather than reproducing the early hunt. No forced case state, evidence injection, hidden-position navigation, or gear grants.
- Signed Whole House v12 (0.1.28-wholehouse / code 29) updates v11 with the same package and signing certificate. Native wrapper and resources unchanged; embedded production web bytes exactly match the browser-tested build. Verified ZIP alignment and APK v2/v3 signatures. SHA-256 `6182aef67494c3cec62df4db7bbdafab2eb1dc099edd410e19671658cb05c383`. Native Tecno install, performance, input and audio remain unverified. No Codex, Codespaces, or GitHub Actions.

## Phase 8l: The Bellman

- [Blackthorn plan](./PROJECT-PHANTOM-BELLMAN-PLAN.md). An invisible foyer patrol rings the real bell on the movable console: three notes with a small physical quiver. A single distant study chime is a misdirection and cannot be scanned. The normal EMF Reader confirms Spirit Resonance at the bell. Same existing hunt visibility and cooldown; the first patrol now gets a bounded 5.2-second window so it can ring before a hunt.
- Production build, case and standard Node regressions, and revised controlled Chromium passed. Found and fixed the immediate-hunt opening in the first real touch attempt.

- The earned Clearance 5 case used the normal equipment rack and touch controls, with no forced state, granted tools, evidence injection or hidden-coordinate navigation. Starter EMF confirmed Spirit Resonance at the foyer console six simulation seconds after entry. Correct report and clean replay verified. Revised controlled tests rendered the actual Web Audio signal and distinguished three real strikes, the single decoy, and left panning. Existing desktop/mobile ghost, scanner and touch regressions passed.
- Signed Whole House v13 (0.1.29-wholehouse / 30) retains the v12 package, certificate and native resources. ZIP alignment, v2/v3 and embedded web bytes verified. SHA-256 `6454f3fbca0fcfb0fe8dbd745e5e8c71fd7b8120d2fff95a0fc1299fb9ea4beb`. Real Tecno touch/audio/frame pacing/heat remain untested.

## Phase 8m: The Knocker

- [Blackthorn plan](./PROJECT-PHANTOM-KNOCKER-PLAN.md). Actual invisible east-hall patrol makes a recognizable three-knock pattern on the study casing. Reply with the ordinary Interact action, then use starter UV to confirm Residual Imprint at the wood. The call can expire or be interrupted by a hunt. Hunt-only visibility, recovery, map and gear are unchanged.
- First controlled run found a blocked patrol spawn. Moving its route to five clear positions restored real motion, with no collision bypass. Revised controlled Chromium, standalone timing, existing evidence/inventory and production build passed. The earned ordinary touch case is running. Native Tecno is unverified; no v14 delivered.

## Phase 8n: The Pale Child

- [Blackthorn plan](./PROJECT-PHANTOM-PALE-PLAN.md). The east study's small wooden spool rolls and settles through real passive activity. Check where it stops with the starter Motion Sensor. Manual movement cannot generate the evidence, but a valid clue follows the prop after it is moved. Scan cannot confirm while held. Hunt-only visibility, ordinary recovery, maps and gear unchanged.
- Production build, controlled Chromium and existing unit regressions passed. Ordinary earned-save touch and physical Tecno remain open. No APK distributed.

- An ordinary earned touch case reached the east side but the Pale Child hunted before its spool evidence formed. Its first study approach now has 5.5 seconds of real passive patrol before it can hunt once the player comes within range, even if walking or scanner noise would derail the first pass. This is limited to the first hunt. Controlled Chromium verifies genuine roll/scan and an ordinary hunt after the opening; the revised natural touch case remains open.

### Knocker first-response refinement

- The earned touch case took the real UV pickup and opened the porch before the Knocker hunted on the player’s first approach to the study frame, before the player could answer. The revised first approach grants a 6.4-second bounded window near the ghost; the rhythm starts only when an investigator is within 3.7m of the frame. Opening noise no longer diverts this one call; later hunts are unchanged. Controlled Chromium reproduced the actual reticle and normal Interact handler, a completed reply, physical trace, and ordinary eventual hunt. Revised earned touch remains open; the previous APK candidate must not be distributed.

### Whole House v14: Knocker complete on Chromium

- An uninterrupted normal Chromium browser touch case on the earned Clearance 5 save passed: starting flashlight and UV from the rack, centered the real front doorway, approached the study frame, used the ordinary Interact touch to answer, and confirmed Residual Imprint within 6.7 simulation seconds of entry. Correct report and clean replay passed. The prior operator-guided run spent the response window waiting between screenshots; the successful run followed the same visible path without pauses or hidden steering.
- Signed Knocker-only APK (v0.1.30-wholehouse / code 31) includes the new first-response rule; the earlier v14 candidate was not delivered. Same package, signing certificate and native wrapper as v13. ZIP alignment, v2/v3 signature and byte-identical Chromium-tested web assets verified. SHA-256 `f466efcc75ef6bfb5e1c8d94bb10d6e25c973b487a78fd63f602e3566282ca59`. This does not verify the Tecno’s native touch, audio, performance or heat. Pale Child is on the branch but not included in v14; its separate natural playtest remains open.

### Whole House v15: Pale Child complete on Chromium

- The normal earned Clearance 5 case on the post-Knocker save passed in mobile Chromium. The player used the standard rack, entered the actual front doorway and passed the east study threshold with touch input. The Motion Sensor confirmed Displaced Objects from the settled thread spool in 6.5 simulation seconds after entry. The correct Pale Child report closed and replay cleared the evidence. Controlled tests separately confirmed the spool moves only through actual ghost patrol for evidence, can be moved normally, cannot be scanned while held, and leaves the standard later hunt intact.
- Signed Whole House v15 (0.1.31-wholehouse / code 32) includes the verified Knocker fix and Pale Child. Same package and cert as v14; ZIP alignment, APK v2/v3 and byte-identical production web assets and unchanged native wrapper verified. SHA-256 `d2bd8fe9fda30e7691fc36461302e8518dacdf793f1f3d4e4deab7c4624a0ca1`. Real Tecno install, input, audio and performance remain unverified, independent of browser acceptance.

## Phase 8o: The Gravedigger

- [Blackthorn plan](./PROJECT-PHANTOM-GRAVEDIGGER-PLAN.md). Clearance 4 Blackthorn case with starter gear and a distinct five-clue signature. Genuine passive foyer movement leaves three muted damp tread marks near the threshold while the investigator is inside. Visible only under starter UV, with beam direction, line of sight and the normal physical scanner range. A gravel-like scrape accompanies the trace; the Gravedigger never pursues into the yard and only becomes visible while hunting. No new map, item, marker, salt system, door behavior or cooldown.
- Production and controlled Chromium passed. Full normal earned touch is underway; no APK or physical verification yet.

- First earned touch entered the actual foyer with UV, but the Gravedigger hunted and caught the player before the damp trace formed. Added a bounded five-second initial passive patrol after manifestation, without changing any later hunt, safe-yard rule or other ghost. The revised controlled test exercised real tracking and UV confirmation before the first hunt, then verified hunting could still start afterward. Revised full touch is underway.

## Phase 8p: The Usher

- [Blackthorn plan](./PROJECT-PHANTOM-USHER-PLAN.md). The invisible patrol moves two decorative frame latches in sequence; only the last carries a localized reading with the starter EMF Reader. No added obstacles, locks, front-door/closet changes, gear or maps.
- Controlled game checks, production build and door/navigation regressions passed. Ordinary browser acceptance and physical Tecno remain open. Gravedigger’s separate natural case is still running.

### Whole House v16: Gravedigger complete on Chromium

- A normal earned Clearance 5 touch case on the post-Pale save passed. The player collected starter UV, entered through the usual porch, held near the foyer and examined the boards underfoot and beside the rug instead of walking over the trace. Confirmed natural Ultraviolet Trace nine simulation seconds after entry, filed the correct report and replay cleared the trail. Closed-door rejection and normal hunt after the opening were separately verified in controlled Chromium.
- Signed Whole House v16 (0.1.32-wholehouse / code 33) includes the previous ghosts and revised Gravedigger. Same package/cert as v15; ZIP alignment, APK v2/v3, exact tested web bytes and unchanged native wrapper verified. SHA-256 `24d0126e1e2c5754ee16b11b230c619bfc3211dc86f4f62d30a60d33f5e24e0f`. The in-progress Usher is not included. Native Tecno testing remains open.

- An earned touch case reached the actual second latch with starter EMF, but the Usher hunted before the sequence could leave its fair reading. Gave the first patrol a 10.5-second bounded opening (including ordinary scanner noise); no later hunt altered. The revised controlled Chromium fixture exercised natural ordered movement, physical second latch, wall/tool exclusions and a real later hunt. Revised ordinary earned touch remains open.

### Whole House v17: Usher complete on Chromium

- An ordinary earned Clearance 5 mobile Chromium case passed using only the real rack, front door and existing touch controls. The starter EMF Reader confirmed Spirit Resonance at the second brass latch 14 simulation seconds after reaching the house; the first latch is a sound and visual tell, not the confirmed reading. Filed the correct Usher report, and replay cleared the sequence. Separately verified controlled physical order, occlusion, wrong-instrument handling, one credit, normal hunt visibility and reset.
- Signed Whole House v17 (0.1.33-wholehouse / code 34) verifies package/signing compatibility with v16, alignment, APK v2/v3, unchanged native wrapper, and byte-identical production web payload. SHA-256 `51c4daf1260b99e9bb38a3ef1c04215b64d7788bca2e1792bd62788952fd80b6`. Native Tecno verification is separate and still open.

## Phase 8q: The Watcher

- [Blackthorn plan](./PROJECT-PHANTOM-WATCHER-PLAN.md). The Watcher holds an actual clear sightline while the investigator looks directly at its end of the room, independent of flashlight state; looking away lets its invisible patrol cross to the next observation point. Genuine movement can leave a localized directional breath for the starter Spirit Box. This is existing Whispering, with wall/door occlusion and ordinary scanner range. A bounded opening allows the first tell without a visible passive model or a new map or tool. Real hunts remain dangerous even when you look directly at it.
- Controlled Chromium passed an actual manifest transition, standing still while observed without a light, moving while unobserved with a light, one physical clue and report state reset. Ordinary earned touch and native Tecno validation are open.

### Whole House v18: Watcher complete on Chromium

- On the earned post-Usher Clearance 5 profile, a normally rolled mobile Chromium touch case picked up the starter Spirit Box, opened the actual front door, looked away along the living-room aisle and found the localized Whispering reading after 14 wall-clock seconds (6.8 simulation seconds) inside. Correct case filing and clean replay verified. The live case validates the normal clue route; observed hold without light, unwatched movement with light and normal later hunt are verified separately in the controlled fixture.
- Signed Whole House v18 (0.1.34-wholehouse / code 35). Same v17 app ID, certificate and unchanged native wrapper. Verified alignment, APK v2/v3, and all four tested web assets byte-identical. SHA-256 `9a2f7c3530ae2d2f2c1ac99f53ceaaf86efcd0c02d71387e95f668cb8b30d259`. Physical Android/Tecno remains unverified.

## Phase 8r: The Rattler

- [Blackthorn plan](./PROJECT-PHANTOM-RATTLER-PLAN.md). The Rattler’s invisible patrol rolls the existing keepsake and skitters the nearby fallen frame in a short collision-checked cascade. Only genuine paired props and a completed second ghost job create Displaced Objects for the starter Motion Sensor. If the player has moved or is carrying the props, the sequence waits for a later valid attempt. The normal physical trace moves with the settled second prop. A bounded first encounter lets it rattle before ordinary hunts, without adding gear, furniture, maps or cooldown exceptions.
- Focused and controlled Chromium checks passed; ordinary earned touch and native Tecno are still open.

## Phase 8s: The Hush

- [Blackthorn plan](./PROJECT-PHANTOM-HUSH-PLAN.md). This Clearance 4 Blackthorn case makes the house tone dip around a fluttering hall tag, after genuine invisible movement in that passage. It attenuates only the game's ambient bus; warning and other effects, Android system volume and player controls are unchanged. A localized Radio Static reading is available through the existing one-run RF Detector rental using game credits. Walls and leaving the area bound the effect; hunts end the quiet and retain visible-only pursuit and ordinary recovery. No new gear, map, microphone, or actual payment.
- Build, unique signature/rental gate and controlled ambient/physical trace tests passed. Ordinary earned touch and native Android remain open. Rattler’s separate ordinary case continues.

### Whole House v19: Rattler complete on Chromium

- Ordinary earned Clearance 5 mobile Chromium case passed on the post-Watcher save. The starter Motion Sensor, visible porch and living-room path were accessed through standard touch; the settled second prop confirmed Displaced Objects 6.6 simulation seconds after entry. The correct Rattler report closed and replay cleared the record. Controlled checks separately verified the two actual prop jobs, that real player pickup/drop cannot create evidence, one confirmation, reset and ordinary later hunt.
- Signed Whole House v19 (0.1.35-wholehouse / code 36) retains the unchanged native wrapper, package and signing certificate of v18. Verified ZIP alignment, APK v2/v3 and byte-identical tested web assets. SHA-256 `6291bac663636bb438afc227420e5032ad9876de3fafe5d864c3826615c041aa`. The Hush is not included in v19; its separate ordinary field case is underway. Native Tecno validation remains open.

### Whole House v20: Hush complete on Chromium

- Normal earned Clearance 5 mobile Chromium case passed on the post-Rattler save. The existing RF Detector was rented with earned game credits and collected from its physical rack. Ordinary touch entry and scan confirmed genuinely generated Radio Static in 6.6 simulation seconds after entry, then filed the correct Hush report and replay cleared the trace. Local ambient gain, restoration, visible paper tell and ordinary later hunt were checked separately in controlled Chromium; they are not a physical phone audio test.
- Signed Whole House v20 (0.1.36-wholehouse / code 37) retains the unchanged native wrapper, package and signing certificate of v19. Verified ZIP alignment, APK v2/v3 and byte-identical production web assets. SHA-256 `9ce49d5ceed2f9dc23e5cf7a65022bdc07b6968da5dce5a609a03ed34415ea48`. Physical Android input, audio, sustained performance and thermal results remain unverified.

## Phase 8t: The Lantern

- [Blackthorn plan](./PROJECT-PHANTOM-LANTERN-PLAN.md). Clearance 4 starter-only Blackthorn ghost. Genuine invisible patrol makes one nearby existing fixture brighten unevenly, dim, and settle. A steady direct flashlight beam settles the affected lamp sooner; it has no banishing effect during hunts. A starter EMF Reader can confirm Spirit Resonance at the actual fixture. The movable lamp carries its anchor, walls block the reading, and reset restores its ordinary material. No new lights, map, items, or changes to the Ashen’s soot and kitchen effect.
- Production build, unique case signature and focused Chromium movement/beam/scan/hunt/replay passed. Earned natural touch and native Tecno remain open; no v21 distributed.

### Whole House v21: Lantern complete on Chromium

- A normal earned Clearance 5 mobile Chromium case on the post-Hush save passed with the starter flashlight and EMF Reader. Normal touch entered and confirmed genuine Spirit Resonance near the affected lamp in 8.4 simulation seconds, filed the Lantern correctly and verified clean replay. The faster steady-beam counterplay and normal later hunt despite the light were verified in the separate controlled fixture, not claimed as a measured live timing comparison.
- Signed Whole House v21 (0.1.37-wholehouse / code 38) retains the unchanged native wrapper, package and signing certificate of v20. Verified ZIP alignment, APK v2/v3 and byte-identical production web assets. SHA-256 `9048b3c3fad8047fcc516dba826da0b768a8e8fcd8b39fe32071a580cd631b98`. Native Tecno input, audio, performance and heat remain unverified.

## Phase 8u: The Drifter

- [Blackthorn plan](./PROJECT-PHANTOM-DRIFTER-PLAN.md). The Drifter follows a real navigation route between living room and east study. Genuine departure chills the previous room’s glass, not the ghost’s current location. An unconfirmed Cold Spot can relocate after another actual room transition, but the starter Thermometer confirms it only once. Keeps the old living-room Cold Spot intact for other cases, with no new walls, gear, passive model reveal or cooldown rules.
- Controlled Chromium confirms both actual departures and the same pending record moves; wrong tools, walls, one scan and reset verified. Ordinary earned touch verified below; native Tecno remains open.

### Whole House v22: Drifter complete on Chromium

- Normal earned mobile Chromium started an ordinary Drifter case on the post-Lantern save. The starter Thermometer was collected from its rack; normal touch entered through the front door and confirmed Cold Spot on the vacated living-room glass in 8.3 simulation seconds (20 seconds wall clock) from entry, then filed the correct report and verified a clean replay. Final earned save: 1,905 XP and 3,130 credits. Two separate real departures, relocation of the same unconfirmed reading, wrong tool and wall checks were verified in the separate controlled run.
- Signed Whole House v22 (0.1.38-wholehouse / code 39) retains v21's native wrapper, package and signing certificate. ZIP alignment, APK signatures v2/v3 and exact production web contents verified. SHA-256 `ff78ecfc5d9fad623e88dbaf040c67bac2d285271f5f7fa3c5f8a311add9e376`. Physical Tecno verification remains open. APK contains the Drifter build, not the later Wailer candidate.

## Phase 8v: The Wailer

- [Blackthorn plan](./PROJECT-PHANTOM-WAILER-PLAN.md). A real invisible foyer patrol causes a short, rising, positional wail and a physical stain near existing woodwork. The normal Residue Sampler rental (earned game credits) confirms Spectral Residue around the actual frame. The wail is not a hunt warning, does not disclose the model, and never records audio or needs a microphone. No new map/items/doors, no duplicated Echo clue, and ordinary later hunts and cooldown.
- Production, rental gate, unique evidence signature, controlled Chromium and real offline Web Audio signal test passed. Ordinary earned touch verified below; physical Tecno remains open.

### Whole House v23: Wailer complete on Chromium

- A normal case on the earned post-Drifter profile passed. Used game credits for the existing Residue Sampler rental, collected it from the rack, entered with ordinary touch controls, and confirmed a naturally generated Spectral Residue stain 5.7 simulation seconds after entry. Correct Wailer report and clean replay passed; earned profile 1,980 XP / 3,150 credits. Directional wail output validated separately with offline Web Audio, not physical phone listening.
- Signed Whole House v23 (0.1.39-wholehouse / code 40) retains the v22 package, certificate and native wrapper. Alignment, v2/v3 signatures and exact web assets verified. SHA-256 `ba8667bb5d7f6b1c44cbe2cc0ca3f3c4c5f25abb94af8837c31405980e3c5b5f`. Physical Tecno testing stays open. v23 does not contain the later Collector candidate.


## Phase 8w: The Collector

- [Blackthorn plan](./PROJECT-PHANTOM-COLLECTOR-PLAN.md). Clearance 4 starter-tool ghost. A genuine invisible foyer patrol gathers two small keepsakes toward one off-route pile using existing movement and collision. Soft floor scrapes lead to the pair; a directional UV inspection of the last piece reveals a small physical violet trace. No equipped tools, placed equipment, doors, or paths are taken or blocked. Keeps the first quiet interval bounded and preserves ordinary hunt and cooldown rules.
- Production build and separate controlled Chromium passed: two truly converging props, human handling alone cannot produce the evidence, directional UV, wrong tool, wall, one credit, ordinary later hunt, equipment untouched and clean reset. Ordinary earned touch case not yet run, and Tecno not verified. No Collector APK distributed.

### Whole House v24: Collector complete on Chromium

- Ordinary case on the earned post-Wailer save passed with an actual starter Flashlight and UV Light. Moved through the front door by touch, examined the foyer props, and confirmed the genuine Ultraviolet Trace in 7.2 simulation seconds after entry. The report was correct and replay cleared both props and evidence. Final earned save 2,070 XP / 3,310 credits. The prior separate controlled test verified both keepsakes actually converged, a player moving them cannot create the clue, it is aim/UV gated, walls block it, gear is unaffected, one award and ordinary later hunt.
- Signed Whole House v24 (0.1.40-wholehouse / code 41) verified exact web contents, APK v2/v3, alignment and unchanged wrapper/package/cert. SHA-256 `82f1812d200be31fadfad0a0c0aa98e479170810091882d8ae59bab2e152ca46`. Physical Tecno verification is still open. No equipment-relocation secret trait in this slice.


## Phase 8x: The Marrow

- [Blackthorn plan](./PROJECT-PHANTOM-MARROW-PLAN.md). Clearance 4 starter-only ghost. A genuine hunt teaches two directional dry clicks and a visible wind-up before a brief lunge and slower recovery. Breaking sight cancels an uncommitted lunge. Actual burst movement leaves a small floor splinter with Spirit Resonance, confirmable after escaping using starter EMF. Chase navigation, model invisibility outside hunts, contact, cooldown, other ghost profiles and equipment remain in place.
- Unique five-evidence signature checked; the first experimental list matching the Gravedigger was corrected before release. Corrected production and controlled Chromium passed: click order, visible cue, actual burst/slowdown, no pre-burst reading, reset, wrong tool, walls, no duplicate, trace persists after hunt. Separate cadence tests at three frame steps verify breaking sight. Browser touch verification of the exact corrected build and physical Tecno remain open. No Marrow APK distributed.


## Phase 8y: The Bound

- [Blackthorn plan](./PROJECT-PHANTOM-BOUND-PLAN.md). Clearance 4 starter-only ghost. An invisible patrol turns at the same real entry threshold after a brief pause; actual arrival puts tension on a small worn plate with spatial sound and a residual offset. Starter EMF reads its local Spirit Resonance. Players retain free passage; the limited circuit does not constrain an ordinary hunt and uses the existing bounded opening window without changing hunt cooldown or adding gear or rooms. The hidden movable-anchor switch is explicitly out of this slice.
- Production/unique signature and controlled Chromium passed real repeated boundary stops, ignored distant footstep, physically animated plate, wrong tool, walls, single record, normal hunt and replay. Ordinary earned touch and physical Tecno verification are still pending. No Bound APK distributed.


## Phase 8z: The Scribe

- [Blackthorn plan](./PROJECT-PHANTOM-SCRIBE-PLAN.md). Genuine invisible foyer patrol produces a visible line on the existing register. Handling the physical register after writing and setting it down lets a later real pass change the line. The existing Writing Book confirms one movable, physical clue and does not require carrying or modifying the register. No microphone or recorded player sound, no scripted messages outside the game, no new equipment. The Echo retains its search-driven writing.
- Production, distinct starter signature and controlled Chromium passed real writing, carry/put-down and later modification with the same record, no instant player-generated clue, wrong tool, walls, ordinary later hunt and reset. Ordinary earned touch and physical Tecno verification remain open. No Scribe APK distributed.


## Phase 8aa: The Fever

- [Blackthorn plan](./PROJECT-PHANTOM-FEVER-PLAN.md). Real company during a living-room patrol builds pressure, escalating a localized brass-cup tremor and quickening physical audio. Leaving the room quiets it without invalidating any lasting Spirit Resonance already left on the movable saucer. Starting EMF reads the correct object; carrying and walls block the scan. No new gear, notifications, map or passive ghost appearance; ordinary hunt/recovery remain.
- Production, roster regression and controlled Chromium passed: no outside buildup, growing audio rate during genuine nearby patrol, cooling, retained and movable reading, wrong tool, closed front door, one credit, later hunt and clean replay. Ordinary earned touch and physical Tecno verification are still pending; no Fever APK distributed.


## Phase 8ab: The Faceless

- [Blackthorn plan](./PROJECT-PHANTOM-FACELESS-PLAN.md). Hunt-only model with a readable core and a thinner hem when real sight is lost, no strobe and no new lighting. A successful escape into ordinary search leaves one physical UV shear at the last real observed pursuit location. The clue lasts; requires starter UV and aim, with no through-wall confirmation or tracker. Navigation, contact, doors, passive invisibility and objective UI are unchanged. Hidden camera and second trace traits are separate.
- Production, roster regression and controlled Chromium verified real hunt/visible form, trace only after sight is broken, untargeted or wrong-tool scans rejected, closed wall, one credit and clean replay. Ordinary earned touch and physical Tecno verification pending. No Faceless APK distributed.


### Marrow opening fairness retest

- Natural touch reached a real hunt. The first attempt escaped before the burst, then the next approach was caught before any fair reading. The ordinary test also exposed that an investigator can start a hunt too close to the entry patrol. Adjusted only the Marrow: move the passive opening patrol farther inside, prevent its very first hunt starting at point-blank range, and slow the visible click wind-up. The two-click tell, short actual burst, later hunt rules, basic chase contact/cooldown, other ghost profiles and ordinary movement are unchanged. From the corrected build the controlled proximity, real movement, wind-up, later recovery, used EMF, wall and reset all passed; normal earned touch now passed on the exact corrected build. With the regular Flashlight and EMF Reader, touched through the front door, survived the genuine hunt, confirmed the lunge's floor resonance in 7.2 simulation seconds after entry, filed the correct report and verified clean replay. Older hold APKs are superseded. Physical Tecno remains unverified.


## Phase 8ac: The Undertaker

- [Blackthorn plan](./PROJECT-PHANTOM-UNDERTAKER-PLAN.md). Normal specialist case; existing Residue Sampler rental uses earned game credits. Confirming the physical moved ledger using starter Motion Sensor activates a brief ordinary patrol return to that actual clue. Only a later real approach produces the physical residue alongside it. The original objective stays recorded and no tool, door or prop is lost; scenery and detection still block scans.
- Unique signature, production and controlled Chromium passed normal first objective, no early residue, genuine return, correct sampler, wall, one award, no stolen gear, normal hunt and reset. Ordinary earned touch, cumulative signed package and physical Tecno remain open.

### Final roster boundary

[Named roster audit](./PROJECT-PHANTOM-ROSTER-COMPLETION.md): the original 30 has three still-missing names (Mourner, Hollow, Widow). The existing additional Poltergeist remains; no one is removed to make the arithmetic round. Finish those agreed ghosts and outstanding ordinary playtests, then close this ghost phase without starting a new map or unrelated system.


## Phase 8ad: planned roster reconciliation

- Mourner: two actual audible footsteps in Blackthorn can draw it into a genuine study response. Starter Spirit Box confirms the local whisper; no microphone or external recordings. No new co-op logic.
- Hollow: a real bounded hunt warning audibly drains local ambience and displays a readable cue; if broken during warning, ambient restores without leaving evidence. A genuine subsequent hunt can leave one local RF reading; use the existing in-game RF rental. It remains invisible outside hunts.
- Widow: an invisible study-threshold patrol can disturb the floor near the boundary when it is not directly watched; a later aimed UV inspection finds the handlike trace. Doors, equipment and player hiding spots are unaffected. No auto marker or forced reveal.
- Production and the controlled story tests passed all three, including guards, wrong tool, walls, duplicate and replay. The roster regression proves all 30 originally named profiles plus the existing Poltergeist (31 distinct cases). Ordinary earned touch tests on the remaining ghosts are still underway. This is the final ghost implementation; no later map or system phase is started.


### The Bound: ordinary touch verified

- Genuine normally drawn Bound earned case used the starter flashlight and EMF Reader. Remaining inside near the real plate instead of stepping backwards out of the house gave the patrol time to turn. Confirmed Spirit Resonance 7.7 simulation seconds after entry, filed the correct report and verified replay cleared the plate and records. Earned save 2220 XP / 3590 credits. Independent open-door controlled case also passed, so no gameplay change to door or plate. Physical Tecno remains unverified.


### Earned touch proofs on the cumulative roster build

- Fever: in a normally drawn case, collected the starter Flashlight and EMF Reader, cooled the room by stepping away and returned to the living-room saucer for natural Spirit Resonance. Confirmed in 8.2 simulation seconds after entry, then filed the correct report and restarted with a clear case. Separate controlled test verified buildup and exit decay; no physical Android or device timing claim.
- Mourner: in a normally drawn independent case on an earned profile, picked up the actual Spirit Box, walked to the study threshold using touch, and confirmed the genuine response in 6.7 simulation seconds / 18 wall seconds from entry. Correct report and cleared replay. No audio was recorded or injected.
- The staged signed APK's extracted production web files also booted into a clean case and journal under mobile Chromium touch with no page errors. This is an embedded asset smoke test, not a native Tecno install test. APK is held while remaining ordinary cases run.


### Scribe opening readability and fair timing

- One ordinary run gathered the genuine writing before being caught; a second could not reach the writing before the first hunt. Moved only the Scribe’s active route nearer the physical register and allowed a short opening window of 8.2 seconds after it becomes active, using the same existing bounded opening mechanism. Actual hunting, cooldown, others’ balance and Echo writing are untouched. Repeated controlled pass verifies the revised physical message, earned interaction, wrong tool/wall, actual hunt and clean reset immediately before the fresh ordinary rerun. The final signed candidate must be rebuilt after this change.


### The Faceless: ordinary touch escape verified

- Normally drawn earned case: physically picked up UV, entered and saw an actual hunt, broke sight through the real front doorway, then stayed at the threshold to inspect the violet physical shear (the first route had walked past it). Confirmed the legitimate post-escape UV trace 10.5 simulation seconds after entry, filed the correct report and verified clean replay. No hidden positions, forced reveal, camera access or phone verification. This is an independent earned case on the same Faceless gameplay carried forward in the final roster build.


### The Widow: ordinary touch verified

- An earned normally drawn Widow case used the regular Flashlight and UV. The investigator kept the study threshold out of view for the actual patrol, stayed near the functionally reachable boards and found the true physical UV hand trace in 7.9 simulation seconds after entry. Correct report and clean replay passed. First approach walked past the marked boards; ordinary stationary UV sweep fixed the verification without a gameplay change.


### The Undertaker: real two-clue touch case verified

- Normally drawn on the genuine earned profile with the regular one-case Sampler rental (in-game credits only). The investigator acquired all instruments from the physical racks. Starter Motion Sensor confirmed a genuine displaced ledger, then the equipped Sampler confirmed the later visit's physical spectral residue. Both clues recorded, correct report filed and replay clean. 9.7 simulation seconds from entry to the two-clue confirmation. Hosted Chromium touch on the current production assets; no physical phone claim.


### The Hollow: visible warning, escape and radio trace verified

- Ordinary earned case used existing RF Detector rented with in-game credits. The visible Room Falls Silent warning was observed, then it began a real hunt, the investigator retreated through the entry, and found the genuine warning-site Radio Static with RF in 17.2 simulation seconds after entry. Correct report and clean replay passed. Separate controlled checks verified cancelled warnings restore ambience without leaving static; this is Chromium gameplay, not a physical phone audio measurement.


### The Scribe: normal visitor register verified

- A normally drawn case on an earned profile used the starter Flashlight and Writing Book. Approaching the reachable register instead of scanning from across the living-room runner let ordinary touch confirm its genuinely generated Automatic Writing in 3.5 simulation seconds after entering. Correct report and clean replay passed on the exact corrected production build. Physical carry/put-down and the later revision were verified separately in a controlled run.

## Blackthorn ghost roster complete: Whole House v30

- All 30 originally named investigation ghosts are playable on the Android/Web branch, plus the separately implemented Poltergeist: 31 distinct cases. Five-reading signatures, Mimic signatures, starter eligibility and specialist in-game rentals were checked. Multiplayer-dependent traits and Challenge-only types were not started, and no new maps or later systems are included.
- All nine final ordinary earned cases passed correct report and clean replay: Marrow 7.2s, Bound 7.7s, Scribe 3.5s, Fever 8.2s, Faceless 10.5s, Undertaker 9.7s (both clues), Mourner 6.7s, Widow 7.9s, Hollow 17.2s. Timings are simulation seconds after entry, not benchmarks. Opening route through the real racks, ghost-specific controlled checks, progression, inventory, evidence, equipment, front-door collision and production build were verified. Parallel QA cases used independently retained authentic earned saves; this is not one claimed uninterrupted progression. Earlier ghosts retain their recorded approvals and checks.
- Signing verified on the final APK: Whole House v30, `0.1.46-wholehouse` / versionCode `47`, same package and signing certificate as v24, unchanged native bytecode/resources, alignment and APK signature v2/v3 verified. Exact web assets compared with production build; extracted APK web smoke booted fresh game and journal in mobile Chromium. SHA-256 `66863f32ff90f98f705b38a3a6cf335a8a9abd8ed06c6d601e94d94b50d6d5f2`. No physical Tecno install, frame-rate, audio, touch latency, or thermal test was performed.
- This closes the named normal Blackthorn ghost pass. Later map, system and Challenge expansions remain on hold.

## Blackthorn ghost diary and behavior polish — first checkpoint (2026-12-16)

**Current direction:** Android/Web work on `Mergeable67-Chatbbt` only. Blackthorn stays the only map; do not start a new map or add ghosts. Use the existing rare-trait requirements above, not a separate guide. The following is a checkpoint, not completion of the whole diary roadmap.

- [x] Ghosts tab inside the investigation journal. All 31 playable identities have individual aged-paper pages with original lore, description and behavior, three yellow public notes, two individually sealed slots, and a separate list of actual playable evidence. The reference index includes locked and ruled-out entries, without adding them to the current suspect roster. Cross-outs remain editable without hiding an entry, influencing the scanner, or committing a guess. Case File and My Notes retain their existing flow.
- [x] Local Echo search now selects a clear nearby sweep instead of routing around a wall to the far side. Wraith finishes listening through repeated sounds at a single spot; a separate noise can still redirect it. Hunt speeds, ordinary cooldowns, hiding rules, map and signatures are untouched.
- [x] Rare-case roll supports 90% neither, 9% one (evenly split), 1% both for identities with an implemented pair. A real event must be witnessed in reach during play. Unlocks settle at case end so the open journal cannot leak the active identity; saved notes survive reload. Mimic does not reveal the borrowed ghost's secrets. No rare event awards evidence.
- [x] Four rare behaviors implemented and exercised in controlled Chromium: Wraith follows a dropped instrument or gives up early when footsteps go quiet; Echo echoes a footstep from the passage or checks both sides of a reachable last sighting. A narrow doorway or a player out of hearing range can prevent a selected rare trait from being witnessed.
- [ ] Implement and verify each remaining profile's two genuine solo rare traits (29 pairs). Use the original roster descriptions as design intent, but substitute faithful solo implementations where examples depend on extra players or tools the current game does not have. Do not fill sealed slots with text-only or randomly awarded discoveries.
- [ ] Recheck the locked/ruled-out entry UX and run final natural touch cases on the cumulative build; packaging and physical Android checks are separate.

Initial controlled Chromium tests: old build reproduced the blocked Echo sweep and Wraith relistening issue; both passed after the fix. Touch regression opened all 31 pages, crossed out and reopened Echo, checked compact landscape and portrait controls, and verified reading didn't create evidence or unlock filing. Rare behavior fixture fixed the rare draw to exercise all four paths and separately verified deferred disclosure, saved state, and no evidence. Physical Tecno not tested.

### Revenant rare-trait checkpoint

- [x] Real rare Revenant variants: after a hunt loses sight near an actual entered hiding place, it can check the exterior threshold, never enter the shelter or strike in search. The search uses its last visible position and a nearby reachable threshold, not the player's live location. In a separate rare case, holding a steady flashlight beam on the approaching Revenant from a few steps away for 0.72 seconds breaks the hunt into nonlethal search. Neither variant changes default chase acceleration, cooldown, or evidence.
- [x] Controlled Chromium tests now exercise six observed behaviors across Wraith, Echo and Revenant; flashlight counterplay, real closet entry, no ghost access to the shelter, settled persistence, ordinary evidence filtering, and hunt-only visibility. Production build and roster, scanner, progression, evidence, inventory and equipment checks passed in this diary pass.
- [ ] 28 playable ghosts still need their rare pairs. Next use authored Blackthorn interactions for the remaining single-player cases, not invented unlocks. The earlier 29-pair count is superseded. Natural browser retests on the latest build and native Tecno validation remain separate.

### Pilgrim rare-trait checkpoint

- [x] When its normal patrol stop is blocked, the rare Pilgrim can skip to the next eligible point rather than trying to walk through the obstacle. The ordinary circuit and hunt logic are unchanged. A separate rare variant pauses for a deliberate heel tap at the extra foyer stop; the ghost stays invisible and neither variant creates a new scanner reading.
- [x] Cumulative controlled Chromium test verifies both Pilgrim variants with real collision and arrival updates, as well as the previous six variants. Production web build passed; four ghosts have both rare diary entries implemented, 27 pairs remain.
- [ ] The old ordinary Revenant replay did not reach its clue: the touch route did not recover its front-door interact aim. No JS error or change to door code was observed; do not classify the case as a pass or change collision without reproducing a gameplay defect. A separate earned-save Wraith replay is underway. Native Android remains unverified.

### Knocker and Lurker rare-trait checkpoint

- [x] Knocker can respond to a premature reply with a slower code and a re-timed valid reply window. The rare far-side knock follows a genuinely accepted reply and is cancelled if the hunt starts; it does not grant a second UV trace.
- [x] Lurker can hurry forward at the edge of the investigator's attention, stopping short of contact while still passive. Another rare response holds its position briefly at the end of a real flashlight retreat. Its ordinary retreat now checks that the waypoint is reachable and is bounded when light is withdrawn; a retry throttle protects the pathfinder if furniture blocks every candidate. Existing hunt, hiding and scanner rules remain intact.
- [x] Production build and all 12 controlled rare behavior paths passed in Chromium. Ordinary controlled Knocker reply/scan/occlusion and Lurker approach/hunt/cooldown/replay passed as separate checks. Six complete rare pairs; 25 remain.
- [ ] The previous Wraith touch retest entered and found and scanned the actual UV trail without a JS error, but the older script stopped before reporting because it expected the obsolete two-suspect roster. Update its candidate expectation to use the full current signature catalog; do not count this run as a full report/replay pass. Natural Lurker touch and native Android status remain separate.

### Seamstress, Ashen, and Drowned rare-trait checkpoint

- [x] Genuine Seamstress curtain tension can recoil and draw tight again; unhooking that same cloth can release the pull without erasing or duplicating its existing stitch. The curtain remains movable and the evidence anchor follows it.
- [x] Ashen’s real, scuffed kitchen fixture can go dark again after ordinary recovery. A separate smouldering afterglow can be calmed with a steady flashlight without cancelling or duplicating the scorch.
- [x] Drowned can leave a short-lived, visible wet trail from real patrol movement after chilling the washer. During a hunt, leaving the laundry can produce a short stumble on dry ground, with no boost outside the laundry. The drops are not additional tool evidence and cost no dynamic lights.
- [x] Production build and six targeted controlled Chromium paths passed. Tests checked the actual fabric/light/pool updates, doorway movement, unchanged evidence IDs, and no automatically granted credit. Nine ghost profiles now have both rare traits implemented; 22 remain.
- [x] Ordinary earned-save Lurker touch retest (previous batch): reached the house, confirmed real Whispering 7 simulated seconds / 18 wall-clock seconds after entry, filed the correct report and replayed successfully. Native Tecno verification remains open.

### Bellman rare-trait checkpoint

- [x] Once the real bell has rung, the distant decoy can answer with a reverse three-note sequence. It is deliberately distinct from the real motif; it never relocates the existing EMF reading or creates a second one.
- [x] A close, unobstructed Spirit Box scan can cut the vibrating bell and its active audio short in a rare case. The existing resonance can still be confirmed with the EMF Reader. If both variants are enabled, the decoy may still answer during the resulting nonlethal investigation.
- [x] Controlled Chromium completed both rare paths, the regular Bellman patrol/scan/hunt/replay checks, and offline audio rendering verified the distinct late decoy strike. Ordinary Seamstress passed after running the existing patrol test with fixed simulation frames instead of relying on software-renderer wall time. Ten pairs now implemented; 21 remain.

### Hush and Drifter rare-trait checkpoint

- [x] Hush can swallow one real footstep during a local quiet patch, so that step does not draw the ghost. On leaving while the patch is still active, its separate rare variant trails the player briefly with room-tone attenuation and a breath from the boundary. Neither grants evidence or overrides an active hunt.
- [x] Actual equipment dropped in Drifter's current room can redirect its patrol across the reachable passage. When it leaves the previously chilled room again, its other rare variant clears and re-fogs the original pane, even after a confirmed reading. No new record or credit is issued.
- [x] The 12 floor, cloth, sound, light and room-transition rare cases added since the last rare browser fixture verified real updates, not random diary unlocks. Ordinary Hush RF/attenuation and Drifter cold/occlusion/replay checks passed. Together there are now 24 controlled rare paths for 12 profiles, 19 pairs still open. Physical Tecno verification and the cumulative final APK remain open.

### Fever rare-trait checkpoint

- [x] A real scan near an established rattling saucer can amplify the clatter briefly. A separate quiet interval can calm the saucer temporarily without erasing an existing resonance. The ordinary heat, hunt, physical recording and correct-instrument rules remain intact.
- [x] Both rare paths and ordinary heat/cooling/cue/occlusion/report-reset regressions passed in Chromium. The current production build passes. Thirteen profiles have both rare entries implemented, 18 remain. Native Android verification and publication of locally saved batches remain open.

### Wailer rare-trait checkpoint

- [x] After the first real resonant cry, its separate rare answer follows its actual movement and uses a shorter filtered wail, without leaving a second stain.
- [x] During the original cry, an unobstructed nearby Spirit Box scan can briefly delay the first approach. It neither consumes nor reclassifies the original physical residue. The existing normal case opener, hunt and cooldown remain.
- [x] Controlled Chromium verified both new paths, the existing passive cue, scanner, walls, replay and ordinary hunt. The production build passed. Fourteen pairs implemented, 17 still open; current write-access limitations leave these verified updates in a local commit series until publication is possible. Native Tecno verification and cumulative APK delivery remain open.

- [x] The cumulative ordinary Wraith rerun passed with the expanded candidate list: 25 seconds preparing outside, front-door clearance and entry, real UV at 83 wall-clock seconds, correct final report and clean replay. Chromium touchscreen only; not a Tecno test.

### Lantern and Pale Child rare-trait checkpoint

- [x] Lantern can drain a second real lamp after passing its first, visibly flaring before the lamp dims. The second lamp creates no additional field reading. Separately, steadying its chosen lamp with the flashlight can briefly halt its nearby passive patrol, without exposing it or interrupting a hunt.
- [x] The Pale Child can set its study toy rolling along an additional sideward leg before the first trace settles. Placing the moved toy back on the floor near the ghost can cause another real roll, while preserving the original single evidence record and moving its anchor.
- [x] Shared rare browser fixture passed all 20 room interactions including these four. Ordinary Lantern lamp/flashlight/tool/replay, Ashen kitchen ownership and Pale Child prop movement/tool/replay regressions passed separately. Sixteen profiles now have both rare diary traits implemented, 15 pairs remain. No APK or native Tecno verification is claimed.

### Gravedigger rare-trait checkpoint

- [x] A real footstep across an existing damp print can send the Gravedigger to inspect that last crossed place. It targets the track, not the player's new position, obeys walls and remains invisible unless it starts an ordinary hunt.
- [x] Placing an instrument across the damp tracks can temporarily redirect its patrol toward a reachable dry edge. The detour makes no additional evidence and does not change the safe yard, closet protection, normal hunt or cooldown rules.
- [x] Both new paths, the full 22-case controlled fixture suite, the ordinary Gravedigger UV/yard/wall/hunt/replay regression, and the production build passed in Chromium. Seventeen profiles have two implemented rare diary behaviors; 14 pairs remain. Physical Tecno and cumulative APK delivery remain open.

### Usher rare-trait checkpoint

- [x] After passing the first genuine latch, it can turn the latch back behind you without locking the doorway. The second genuine latch can give a distinct double clack if you leave and return within reach.
- [x] The new behaviors, the unchanged single evidence anchor, the ordinary ordered latch/tool/hunt/replay regression, and the production build passed in Chromium. Eighteen profiles have two implemented rare diary traits, 13 remaining. No APK or Tecno-device coverage in this checkpoint.

### Rattler and Collector rare-trait checkpoint

- [x] Rattler can wait for its first rolling object to settle before moving the second, or make the second react to an actual pickup of the first. Both use real prop movement and retain the same single evidence record.
- [x] Collector can sort the photograph first, or return a placed keepsake to the pile afterward. The UV trace stays attached to its original photograph and the ghost never moves field equipment.
- [x] The four new rare paths, the 28 fixture/room variants, and both ordinary prop/tool/hunt/reset browser fixtures passed, plus the production web build. Combined with the controlled chase/route fixture, 40 field behaviors are implemented across 20 profiles. Eleven pairs remain: Poltergeist, Mimic, Watcher, Marrow, Bound, Scribe, Faceless, Undertaker, Mourner, Hollow, and Widow. No native Tecno or new APK result.

### Marrow rare-trait checkpoint

- [x] If Marrow loses sight briefly and finds the player again at a safe distance, a new warning click can precede its charge. If an actual collision stalls a charge, it can break into a longer recovery instead of pushing through the obstruction.
- [x] Both controlled Chromium rare chase paths and the ordinary warning, burst, recovery, resonance, occlusion and replay regression passed. The production build passed. Twenty-one pairs are implemented; ten remain. No new APK or physical Tecno verification.

### Bound rare-trait checkpoint

- [x] On a repeat patrol stop, the Bound can pull its existing frame tag taut and remain inside the foyer boundary for longer. After confirming that frame, a second close EMF pulse can snap the tag back without generating another reading.
- [x] Controlled Chromium verified both real responses, a wrong tool, one evidence record and reset. Ordinary patrol, hunt and wall checks and the production build passed. Twenty-two profiles have both hidden behaviors; nine remain. No new APK or physical Tecno verification.

### Scribe rare-trait checkpoint

- [x] Staying near its settled original register without disturbing it can reveal fresh tally marks in the margin. A separate rare variant turns the revised writing into mirror script after the moved register is placed and the ghost makes its actual return pass.
- [x] Both physical canvas changes, the single Writing Book reading and normal wall, hunt and replay regressions passed controlled Chromium on the production web build. Twenty-three ghost profiles have both rare traits, eight remain. No new APK or physical Tecno verification.

### Faceless rare-trait checkpoint

- [x] Losing sight during a real chase can briefly stop the pursuit before the standard search. This does not extend the hunt, enable a hit through walls, or move the original after-hunt evidence.
- [x] Holding the UV beam on its actual after-hunt marks can make the existing streak fan out, without another scan record. The effect is not visible with the flashlight or through a wall.
- [x] Both rare paths and the ordinary hunt-only silhouette, aim, walls, single credit and reset regression passed controlled Chromium. Production build passed. Twenty-four profiles have both rare traits, seven remain. No new APK or physical Tecno verification.

### Undertaker rare-trait checkpoint

- [x] On reaching the physically verified ledger, the Undertaker can stop while the stain spreads, only then creating its normal residue reading. If a player picks up and places the stained ledger, the existing marks can slip toward the edge without a new reading.
- [x] Controlled Chromium verified both paths using the real patrol, ledger pickup/drop, two ordinary evidence records, a rented sampler, occlusion, the ordinary hunt and replay. Production build passed. Twenty-five profiles have both rare traits; six remain. No new APK or physical Tecno verification.

### Mourner, Hollow, and Widow rare-trait checkpoint

- [x] Mourner can echo the real interval between two footfalls, or return to its original answer instead of tracking a new step nearby. Hollow can keep the room muted after an interrupted warning, or pulse the existing static ring when held in an unobstructed RF sweep.
- [x] Under a steady gaze, Widow can physically move back from the empty threshold. Side-lighting its handprint with UV can pull the palm into a smear. Existing evidence anchors, one-credit rules, hiding, and hunt-only visibility stay intact.
- [x] All six rare paths and the ordinary three-profile Chromium routes passed: actual footfall, canceled and real hunts, observed/unwatched threshold, wrong tools, walls, single readings and replay. The production build passed. Twenty-eight profiles have both rare traits. Three remain: Watcher, Poltergeist and Mimic. No new APK or physical Tecno verification.

### Watcher rare-trait checkpoint

- [x] A direct gaze can produce a collision-checked sidestep, never an advance toward the observer. Looking sharply away after a steady gaze can yield a short quick-step burst. Both use gaze, not flashlight power, and leave the regular hunt trigger and single Whispering record intact.
- [x] Targeted controlled Chromium and ordinary no-rare gaze, evidence, hunt and replay tests passed. The web build passed. Twenty-nine rare pairs are complete; Poltergeist and Mimic remain. No new APK or physical Tecno verification.

### Poltergeist rare-trait checkpoint

- [x] After an actual furniture shove, the furniture can pull partly back along a collision-checked path. A different rare response can throw a loose prop after the shove, but only when there is a reachable prop. Neither grants scanner credit or creates another record.
- [x] Controlled Chromium confirmed genuine movement, no patrol shove outside its allowed interaction, no duplicate evidence and clean replay. The existing broken-grid, aim, wall, ordinary scan and journal test and the production build passed. Thirty profiles completed; Mimic is last. No APK or native Tecno result yet.

### Mimic and all hidden diary traits

- [x] When its hunt ends, the Mimic can briefly backtrack before resuming the same borrowed search. Repeating the correct scan on its already-confirmed borrowed trace can give a second instrument pulse without generating or awarding another record.
- [x] Controlled Chromium verified the real backstep, the repeated pulse, the original genuine RF reading, the normal report reveal and clean replay. All four ordinary disguises passed separate scanning, deduction, report and reset tests.
- [x] All 31 Blackthorn ghosts now have full diary entries, three visible traits, and two implemented and controlled-tested rare traits each. Verified the 90% neither / 9% one / 1% both per-case roll, spoiler-free in-case journal, deferred persisted unlocks, full catalog coverage, and a successful production web build. Blackthorn remains the only map.

### Whole House v31 Android preview

- Web build input matched the 73 versioned files at `52f3d66a96ebc26d73b6d9a35158c46c0d69243d`. The signed 0.1.47-wholehouse (versionCode 48) updates the prior preview app: unchanged package name, certificate and native wrapper. APK alignment and v2/v3 signatures verified; all four embedded web files matched the production build byte for byte.
- Exact embedded assets passed Chromium mobile boot, the 31-entry touch diary, cross-outs and separated evidence, and the cumulative 14 chase/route plus 28 fixture/room rare branches. The other profile-specific rare tests and all four ordinary Mimic disguises passed on the source builds. Earlier natural earned-save Wraith and Lurker touch cases passed separately.
- APK SHA-256: `bf32e40f4886c10a90782c75c253f1b2b885d8c709bffc8e25fa1fb9a5263c0e`. Actual Android WebView, frame pacing, thermals and device audio on the Tecno Spark 10 Pro remain unverified.

### Post-delivery v31 regression pass

- [x] Ran every targeted rare-path suite against the web files extracted from the signed v31 APK. All 62 actual behaviors passed in controlled Chromium: 14 chase/route paths, 28 room/fixture paths, and 20 paths covering Bound through the final trio, Watcher, Poltergeist and Mimic. Confirmed existing record ownership, single credit, replay and deferred unlock persistence.
- [x] The 12 mobile control checks also passed against the extracted APK: proportional joystick, simultaneous aim, release and recenter, focus loss and journal clearing, touch cancel, settings persistence and no runtime errors. These are Chromium results, not native device verification. No package bytes changed.

### Ordinary v31 Lurker playtest

- [x] Played a naturally rolled Clearance 4 Lurker case using touch controls in Chromium on the web files extracted from the signed v31 APK. Picked up the Spirit Box from its rack, entered Blackthorn and confirmed real Whispering 7.1 simulation seconds (17 wall-clock seconds) after entry. Filed the correct report and verified that replay cleared the clue, activity and retreat state.
- [x] The run used an earned save and no forced ghost, seeded rank or injected evidence. This verifies an ordinary field route separately from the 62 controlled rare-path checks. Native Tecno testing remains open. No APK bytes changed.

### Whole House v32: Blackthorn hunt and shelter polish

- [x] Reproduced a Revenant defect: a new hunt could inherit the hiding location from its previous hunt and try to inspect that old closet without a fresh visit. Each new hunt now starts without a prior closet target. Observing the player enter a closet during the new chase can still create the rare inspection, and the ghost cannot enter the protected interior. No changes to other abilities, maps, evidence, hunt timing or cooldown tuning.
- [x] Controlled mobile Chromium checked 204 scenarios: all 31 ghosts (including all four Mimic disguises), each of the three closets, open and closed. Search/visibility, the 10-second cooldown and the near-contact catch outside shelter checked separately. All three original closet doors opened, supported joystick entry, closed from inside, reopened and allowed an exit using actual Chromium touch inputs from staged starts.
- [x] v32 package 0.1.48-wholehouse, code 49: same package, signing certificate and native wrapper as v31. APK alignment and v2/v3 signatures verified; four embedded files match the production bundle. SHA-256 `52c8cfdd6c37a85d71483cc7686b01f9c0b5d9de16be036439a57a1c37251a84`. Browser validation only; physical Tecno testing remains open.

### Whole House v33: ten successive art passes

- [x] Completed ten cumulative model, design and VFX passes, each with its own production build, Chromium scene review and comparison. The exact iteration log and reproduction notes are in [the Blackthorn art review](PROJECT-PHANTOM-ART-REVIEW.md).
- [x] Redesigned all twelve field-kit items, including the original nine starter items and three specialist items, on racks and in hand. Device-specific details, casing finishes, labeling, tactile equip motion and visual scan feedback are wired to normal controls.
- [x] Implemented ten shared ghost looks, chosen independently of the 31 identities and held through the case. Existing behaviors, evidence, journal and hunt-only visibility stay intact. Ghost outfit motion and low-cost shroud dust are cosmetic; Performance reduces continuous effects. Blackthorn remains the sole map.
- [x] Signed v33: 0.1.49-wholehouse, code 50. Same app ID, cert and wrapper as v32; alignment and v2/v3 passed, and the four packaged web assets match the production build. SHA-256 `04a34e3d57b4ce69d6c1ce8d0f875e41d1911af2bf7a1ba87574f340613762ad`. All visual evidence is from Chromium, not a physical Tecno playtest.

### Whole House v34: shadow silhouettes and handheld feedback

- [x] Separate follow-up to the ten-pass sprint. Replaced the rounded hood with an open, layered cowl; gave the sleeves a folded shape, added low-poly frayed hems, and added restrained edge shading without placing extra lights. Tested the same ghost look in the same hallway with the flashlight on and off: differences were visible without changing ghost visibility, appearance assignment, timing or collision.
- [x] In-hand electronic tools have a recessed analog state strip. An actual matching scan sweeps the strip; confirmation holds its light briefly. Other tools' pulses cannot light it, and the strip produces no telemetry, evidence, or free clues. Lamps and the writing book retain their separate silhouettes.
- [x] Same-angle Chromium checks exercised real scan/confirmation state boundaries, idle reset, and unchanged evidence. In the matched dark shot, whole-scene submissions were 412 to 417; this is not a native frame-rate measurement. Blackthorn remains the only map.
- [x] Signed v34: 0.1.50-wholehouse, code 51. Same package, signing certificate and wrapper as v33; exact four embedded files, alignment and v2/v3 passed. SHA-256 `5785112149443de982b0a223c5e36beefd7578140f1530a91bc1ed33254e26cf`. Not tested on a physical Tecno.

### Whole House v35: chase follow-through and tool-specific feedback

- [x] Ghost sleeves, head, mantle and hems now respond to actual movement speed and turns: stop bobbing when a ghost stops moving, then let the fabric settle. This is a local pose change only. Navigation, hunt timing, movement speed, hitboxes, cooldown and existing behavior tells remain untouched; outside hunts the visual model stays invisible. Shared looks still do not identify a ghost.
- [x] Electronic instruments stop sharing a generic sweeping bar. The Spirit Box and RF Detector sweep waves, EMF draws segmented bars, the Motion Sensor opens brackets, the Thermometer rises, cameras and grid tools frame, and the Sampler highlights a central capture. In-hand hints show only an active scan or confirmed response, never fabricated data or clues. Performance suppresses a spare marker on scans.
- [x] Controlled Chromium checks verified measured cosmetic motion, unchanged navigation state, stopped sway, different scan patterns, no cross-tool confirmation, no evidence creation, and hunt-only visibility. The short MP4 demonstrates the rendered effects, not a natural case or a native mobile benchmark. Blackthorn remains the only map.
- [x] Signed v35: 0.1.51-wholehouse, code 52. Same package, signing certificate and wrapper as v34. Exact four embedded assets, alignment and v2/v3 verified. SHA-256 `01ebe4b757be001d883bdbb0b5617e66f4448a1bf47387682d91c61d85210634`. No physical Tecno test.

### Whole House v36: articulated ghost chase animation

- [x] Redid the v35 animation after feedback that it looked stiff. Grounded visual forms now take alternating steps with visible boots and knees. The supporting boot is held in world space through a turn while the other swings, then both settle when the original chase movement stops.
- [x] Real shoulder/elbow/wrist joints replace straight-arm sway. The visual torso leans and shifts weight separately from navigation, and the existing footless look retains its glide. The shared look remains independent of ghost identity. No extra lights, AI, timing, speed, collision, equipment, evidence or maps.
- [x] Checked support contact through a turn, zero movement after settling, actual rendered boot transforms, elbow range, and hunt-only visibility. Exact embedded v36 passed the 204 hiding and cooldown cases. Before/after uses the same controlled path, speed, camera and look on both builds. Browser fixtures, not a physical Tecno test.
- [x] Signed v36: 0.1.52-wholehouse, code 53. Same package/certificate/native wrapper as v35; alignment, v2/v3 and all four exact embedded assets verified. SHA-256 `91f7c0a5a1b6f59166116a99ba84c1894ce3d9f218135213440e2aa2bef5916f`.

### Whole House v37: grounded intruders and chase transitions

- [x] Reworked the ten independent looks into opaque, grounded masked figures with scavenged workwear. Cloth wraps, practical face guards, respirators, straps and pouch hardware replace the glowing faces and see-through shrouds; the former floating look is now a grounded long coat. No visible aura, shroud burst or dust around the figure. All original ghost identities still use the shared cosmetic pool and stay invisible outside hunts.
- [x] Kept the v36 articulated joints and world-locked support feet. Lean into acceleration and counter-rotate the upper body, widen the next placement around a corner without sliding the current support foot, and hold a braking crouch briefly before settling. This is visual only; no speed, pathing, hitbox, timing, evidence, abilities or map changes.
- [x] Controlled Chromium exercised all ten opaque grounded forms, identity independence, hunt-only visibility, turn and acceleration/braking accents, and rendered foot contact. Matching v36–v37 preview uses the same camera, path and speed. Existing Faceless visual tell still dims its coat as sight is lost; evidence rules do not change.
- [x] Signed v37: 0.1.53-wholehouse, code 54. Same package/certificate/native wrapper as v36. Alignment, v2/v3 and exact four embedded files verified. SHA-256 `f9e69403b4419c2d811e0daca50873b054c85ac6e721d99d9ac7b90fbd6b3506`. No physical Tecno test.

### Whole House v38: contact-driven chase animation

- [x] The same ten grounded masked figures now run with a longer, higher stride and place each boot before transferring weight. Shoulders and opposite arms follow those steps instead of an independent sine loop. The torso and hips dip on impact; the head leads the turn and the coat follows a little behind. The final step finishes before the animation settles.
- [x] The change is cosmetic only. No ghost speed, navigation, hitboxes, identities, abilities, equipment, evidence, map or hunt timing changes. Models remain invisible outside hunts.
- [x] Locomotion checks at 20, 30 and 60 updates per second passed alternating contacts, arm sync, head turn and rest. Exact signed APK assets passed Chromium mobile boot, all ten grounded looks, rendered boots staying planted through turns, independent elbows, Faceless's tell, and all 204 hunt shelter checks. No physical Tecno test.
- [x] Signed v38: 0.1.54-wholehouse, code 55. Matching package, signer and wrapper; v2/v3 signatures, alignment and all four exact assets verified. SHA-256 `cd5bdf2c185ae4575d2623ea04deebb5e8370c9d3865265974b0af407b4ac63d`.

### Whole House v39: eerie chase posture

- [x] Kept the opaque masked characters and v38 planted stride. The intruder hunches forward and guards one arm, while the head stays unnervingly steady against the twisting shoulders. Once the boots settle, the head holds still briefly and then tilts. The hood and face cover rotate together from the base of the neck. No speed, hunt timing, evidence, identity, map, lighting or audio changes.
- [x] Exact packaged Chromium checks verified head stabilization, delayed tilt, all ten fitted masks, planted boots, hunt-only visibility, Faceless, mobile touch boot, and 204 hiding/cooldown checks. Same-route/speed comparison rendered both versions in Chromium. No physical Tecno test.
- [x] Signed v39: 0.1.55-wholehouse, code 56. Same package, signer and wrapper as v38; alignment, v2/v3 and four exact embedded assets verified. SHA-256 `d99c3b7d0d66354992a2eba187988a8591f002b938c4d2cd51d8efe6a2736864`.

### Whole House v40: moving coats and corrected arm joints

- [x] Replaced rigid coat rotations with light garment deformation. The upper coat is pinned; the lower panels lift with steps, trail during the run and through turns, then settle after braking. The frayed trim deforms with the hem.
- [x] Fixed elbows bending backward. The shoulders carry the backswing; elbows flex forward, with fitted elbow sleeves and cuffs. Wrists stayed outside the coats in tested paths. Kept the guarded pose, steady gaze, delayed tilt, and planted feet.
- [x] Exact packaged Chromium checks passed the ten-look coat and arm tests, rendered foot contacts, eerie posture, Faceless, touch boot, and all 204 hiding/cooldown cases. Same-route comparison rendered in Chromium. No map, lighting, audio, evidence, speed, hitbox, AI or timing changes. No physical Tecno test.
- [x] Signed v40: 0.1.56-wholehouse code 57, same package, signer and native wrapper. v2/v3 signatures, alignment and all four embedded files verified. SHA-256 `ecc3d7b0cacc88610539dacaad89ff1fdd22918b4553d3c451fa09ef26083412`.

### Whole House v41: fourteen grounded intruder looks

- [x] Added four shared, opaque, grounded looks: Rainwatch (waxed slicker and overhanging storm brim), Cinder (work jacket and hinged-looking welding helmet), Groundskeeper (canvas cap and stitched face wrap), and Night Porter (tailored coat, flat cap and split ceramic guard).
- [x] Refitted the original ten coats with distinct hem lengths, widths and splits. All fourteen still use the animated cloth, corrected arm rig, steady gaze and planted chase. Wardrobe selection remains independent of the ghost identity; evidence, hiding, speed, AI, visibility rules and Blackthorn's layout did not change.
- [x] Exact signed APK Chromium checks rendered and compared all fourteen, verified distinct masks/cuts, tested arm and coat motion for every outfit, the Faceless clue, and all 204 hiding/cooldown checks. Wardrobe board uses actual packaged game renders. No physical Tecno test.
- [x] Signed v41: 0.1.57-wholehouse, code 58, same package, signing certificate and native wrapper as v40. Alignment, v2/v3 and exact four embedded assets verified. SHA-256 `45fdad824e1dd7bfba763e8899f0ba65603d7accd58b34897c08993bcde9fded`.

### Whole House v42: exactly ten models, each with its own build and gait

- [x] Corrected the v41 increase to fourteen. Four redesigned slots replace earlier looks; exactly ten are eligible in a case, randomly assigned independently of the 31 ghost identities. Replaced designs remain in Git history.
- [x] All ten have different masks, shoulders, proportions and locomotion. Work Cloth holds a stare; Short Coat runs low and quick; Heavy Duty plants wide; Bent Shoulder drags a foot; Rainwatch takes tucked strides; Cinder moves stiff and square; Groundskeeper rolls a shoulder unevenly; Long Coat shuffles narrow; Night Porter runs upright with almost no sway; Patched lurches asymmetrically. Animated cloth and forward-flexing elbows remain.
- [x] Read this Git memo first. Exact packaged Chromium checks verified all ten random slots, distinct masks, ten distinct body and animation traces on the same controlled route, no root movement changes or planted-boot slide, all ten coats/arms, Faceless, and 204 hiding/cooldown cases. No hunt speed, timing, pathing, hitbox, evidence, map or gameplay changes. No physical Tecno test.
- [x] Signed v42: 0.1.58-wholehouse code 59, same package, signer and native wrapper. Alignment, v2/v3 and four exact embedded assets verified. SHA-256 `e276124daadcfe87586bf14025096cc9fc96378b0baf4974775d1551c1ee8d01`.

### Whole House v43: separate meshes and signature poses for all ten

- [x] Read the Git memo before editing. Replaced the common robe and hood silhouette with ten independently modeled garment meshes, head outer shapes, details and animated cloth panels: Sealed Sack, Low Runner, Kiln Suit, Humped Carrier, Storm Cape, Furnace Frame, Harvest Apron, Split Duster, Station Uniform and One-Sided Padding. The existing ten-slot limit and separate pool of 31 ghost identities remain.
- [x] Added distinct foot-contact-driven pose logic rather than only varying animation amplitudes. Examples include the Low Runner's tucked elbow bursts, the Storm Cape's braced forearms, Furnace Frame's hold-and-catch turn, Station Uniform's hand behind its back, and One-Sided Padding's late shoulder dip. Maintained the planted foot rig and corrected elbow bends, with no AI, chase speed, timer, path, collision, map or evidence changes.
- [x] Exact packaged Chromium: inspected each model in-game and in front/side solid silhouettes with color and scale normalized. Across all 45 model pairs the closest averaged 74.8% silhouette overlap. All ten rendered motion traces differ on the same route; no root changes or planted-boot slide. Coat/arm, Faceless and 204 shelter/cooldown checks passed. No physical Tecno test.
- [x] Signed v43: 0.1.59-wholehouse code 60, same package, signer and native wrapper as v42. Alignment, v2/v3 and four exact embedded assets verified. SHA-256 `a660b2c000499c27d8781e7abafbdf2999d6a18ac4c6dee2c3a34713a3ce089b`.

### Whole House v44: unsettling features without adding models

- [x] Read the Git memo before editing. Still exactly ten opaque, grounded models, chosen independently of the 31 ghosts. Replaced the similar armored designs with the broad fabric-wrapped Carrier and the rail-thin Wire-Hood Runner. Reworked the rain veil's uneven tarp, the Harvest Effigy's dipped brim, and the Porcelain Usher's cracked mask. Added separate recessed/punched eyeholes, seams, face curtains, or wire geometry to every face instead of reusing the utility-mask look. No glowing eyes, floating figures, or global lighting changes.
- [x] The wrapped figure shoulders its weight, the wire-hood runner folds over its lead boot and catches its head up, and the harvest figure carries its arms wide and peeks beneath the brim. Existing planted feet, cloth and forward elbow hinges remain. The Faceless look-away dimming uses the outfit's own material color; evidence and gameplay are unchanged.
- [x] Compared all 45 silhouette pairs at normalized scale in front and profile. Overlap for the previously similar armored pair dropped from 71.9% to 45.1%. Exact packaged Chromium checked all ten static and chase renders, coats and arms, planted-foot stability, Faceless and all 204 hiding/cooldown paths. No physical Tecno test.
- [x] Signed v44: 0.1.60-wholehouse code 61. Same package, signer and native wrapper as v43. v2/v3, alignment and the four exact embedded assets verified. SHA-256 `ab50ad849cdb7c2f9dbb6785e64eb6c99de7a09c317722525285e9ab1c5e8681`.

### Whole House v45: a new silhouette and individually animated fabrics

- [x] Read the Git memo first. Replaced Wrapped Carrier with Split-Shoulder Mourner, a taller narrow figure with a raised shoulder, a diagonally stitched mask, and torn strips that hang at staggered lengths. A planted step pulls down the raised shoulder before the strips settle. No new slot: exactly ten opaque, grounded models, independently assigned across the 31 ghost identities.
- [x] Recut the cloth panels with pleats and irregular tips. Each panel has a pinned sewing edge; its weighted lower vertices follow stride, turn, and braking separately. Every outfit has its own weight and delay: the Rain Veil billows, Split Duster's tails lag and settle slowly, and Porcelain Usher's vent gives a short snap. No changes to speed, timing, root movement, AI, collision, evidence or map.
- [x] Exact packaged Chromium measured ten distinct cloth responses, anchored seams and forward-facing elbow joints through run, turn, and stop. Ten controlled chase traces kept support boots planted; all 45 normalized silhouette pairs, Faceless, 204 shelter checks and mobile touch boot passed. Gallery and same-route comparison use the actual game. No physical Tecno test.
- [x] Signed v45: 0.1.61-wholehouse code 62, same package, signer and native wrapper as v44. Alignment, v2/v3, and exact four embedded assets verified. SHA-256 `e09c9fe37f593f2b9731c651c0eb0656d07e71c4e3fbab038327c66ce5c7367b`.

### Whole House v46: the ten numbered concept-sheet forms

- [x] Read the Git memo and used Ronald's concept art and companion body-structure sheet. Replaced the old ten looks in the same order: Intruder, Porcelain, Crawler, Veiled, Mourner, Crooked, Watcher, Sleepless, Twisted, Marionette. These are low-poly in-game interpretations, not the reference paintings or 3D scans.
- [x] Modeled the long coat and blank mask, oversized cracked porcelain and squat, a backbend with hand targets and planted boots, layered legless veil, crooked long neck and mourning dress, exposed wooden arm, angular welder, low hair-covered figure, twisting ribbons and mannequin joints. The Veiled's legless float is an explicit cosmetic exception to the older all-grounded art direction. Appearance remains random across the same 31 ghost identities; ten slots, no map, chase speed, pathing, timing, hitbox, AI, clue or gameplay changes.
- [x] Exact packaged Chromium verified order, crawler hand targets, the Veiled's hidden legs, low-hand clearance, all ten outfit/coat poses and distinct route traces, 45 front/profile silhouette pairs, Faceless clue, mobile touch boot, and 204 hiding/cooldown scenarios. Gallery and numbered chase clip are controlled in-game captures. No physical Tecno test.
- [x] Signed v46: 0.1.62-wholehouse code 63, same package, signer and wrapper as v45. Alignment, v2/v3 and four exact embedded assets verified. SHA-256 `dcff0b1b8ff62743a3c673c29429ac140e5053c4961a3b10da2f4a723f338e72`.

### Whole House v47: worn surfaces and the beat after the stop

- [x] Read the Git memo first. Kept the ten numbered forms, body shapes, and independent case assignment from the reference sheet. Added a separate baked fabric finish for each look, worn metal and porcelain, subtle mask-rim chips, extra fabric layers on the Veiled, and split lace panels on the Mourner. No screen darkening, ghost aura, new particles, or new models.
- [x] All ten now react differently after the last contact. The Intruder fixes its gaze and slowly opens a hand; the Porcelain recoils low; the Crawler's arch settles; the Veiled leans and sinks; the Mourner's neck hinges late; the Crooked drops a shoulder; the Watcher's faceplate turns after a pause; the Sleepless curls its fingers; the Twisted coils once more; the Marionette snaps its elbows in sequence. Chase path, speed, state timing, evidence, visibility and hitbox are unchanged.
- [x] Exact packaged Chromium verified ten different textured surfaces and ten distinct post-stop traces, the numbered poses, invisible Veiled legs, 45 silhouette pairs, stable root and support-foot transforms, coat/arm behavior, Faceless, mobile touch boot, and all 204 hiding/cooldown checks. The gallery and before/after route clip are actual game captures. No physical Tecno test.
- [x] Signed v47: 0.1.63-wholehouse code 64, same package, signer, and native wrapper as v46. Exact four embedded assets, alignment and v2/v3 verified. SHA-256 `c2c25736dd175d0b52210b51d76983be8c0b24dae39945d2df2df650ea6c49a4`.

### Whole House v48: signature corner reveals and readable side profiles

- [x] Read the Git memo. Refined all ten side profiles with raised lapels, ties, shoulder details, welding-mask hardware, or ribbon cuts. Connected mask backs to the head so no faceplate hangs ahead of its hood in profile. Crawler and Sleepless have separately animated locks; the Veiled and Twisted have longer loose reverse-side panels.
- [x] Added ten cosmetic turning responses that use actual turn rate and follow-through. The Intruder's face leads its shoulders, the Mourner's neck follows late, the Watcher's plate ratchets, the Sleepless's hair lags, the Veiled drifts through the turn, and the Marionette braces its inside elbow. Retains v47 stop poses, the numbered ten, and no changes to speed, path, hitboxes, hunt timing, visibility, evidence or map.
- [x] Exact packaged Chromium ran all ten across a controlled, walkable 90-degree route with no root drift or planted-boot slide. Five looks ran the matching v47 path; the video compares three of those with v48. Also checked the numbered rigs, after-stop poses, coats, 45 silhouette pairs, Faceless behavior, all 204 shelter/cooldown cases, and touch boot. No physical Tecno test.
- [x] Signed v48: 0.1.64-wholehouse code 65, same package, signer, and native wrapper. v2/v3, alignment and four exact embedded assets verified. SHA-256 `2d6ed8e86bfda62b7f4656707fd4274c59798886633ec9c2ca16dd229021bb6a`.

### Whole House v49: ten first-second hunt poses and flashlight-readable faces

- [x] Read the Git memo. Kept the ten numbered models and independent identity assignment. Worked in features that read close up without glowing eyes or additional light: the Intruder's worn blank edges, chips on Porcelain, hair bindings, the Veiled's folded edges, stitching, painted cracks and recessed welding hardware.
- [x] Added a separate visual easing sequence for each model during the first 0.98 seconds of an existing visible hunt. The Crawler's arch tightens and lifts with the IK rig; the Mourner's head uncoils late; the Watcher's shoulder and face ratchet separately; the Marionette's elbows wake in sequence. No forced reveal, changes to hunt visibility/timing, speed/path/hitbox, map, camera, sound, evidence, or gameplay rules. v47 stop and v48 corner motion remain.
- [x] Exact APK Chromium captured the ten distinct poses at identical chase speed and camera; no root drift, hidden before the hunt, boots stayed planted during stance. Also tested numbered anatomy, after-stop poses, coat and arm movement, all 45 profile comparisons, Faceless, mobile touch boot and 204 shelter/cooldown checks. No physical Tecno test.
- [x] Signed v49: 0.1.65-wholehouse code 66, same package, signer, and native wrapper as v48. v2/v3 signatures, alignment and four byte-exact game assets verified. SHA-256 `92cad7a961af928fb6c7645396e6757f29ab58e6beadf4c8361ce9f0354f7bee`.

### Whole House v50: unsettling motion halfway through a chase

- [x] Read the Git memo. Kept the ten numbered reference models and their independent random assignment. Built two-segment fingers, angled thumbs, and individual glove proportions and frayed cuff cuts. The Veiled remains visually legless and keeps its hands covered.
- [x] Added ten separate pursuit beats driven by the planted boot or bridge-hand stance. The Intruder swings long sleeves beneath a held stare; the Crawler loads diagonal supports; the Crooked's exposed arm trails; the Sleepless reaches with low curling fingers; the Marionette holds one elbow then snaps the other. Entry, turning and stop poses from v47–v49 remain. No speed, root path, hitbox, evidence, AI, map, audio or state timing changes.
- [x] Exact packaged Chromium verified all ten sustained chase, articulated hand and cuff traces on one controlled route. The comparison uses the same route/camera/speed with v49. Numbered poses, post-stop and coat checks, 45 silhouette pairs, Faceless, 204 shelter/cooldown checks and mobile touch boot passed. No physical Tecno test.
- [x] Signed v50: 0.1.66-wholehouse code 67, matching v49 package, certificate and native wrapper. v2/v3, alignment and exactly four embedded assets verified. SHA-256 `c72bac3ab5f694ff2660aa016a8f412f8b249495843f1f922ddc8e962f022467`.

### Whole House v51: wrist and boot contact fixes

- [x] Read Git memo first. Reproduced clipping in v50 at 20/30/60 visual updates per second. The Crawler's IK put wrists above ground but let curled fingers extend below it; the Crooked and Twisted could reach below the boards, and some angled boot soles dipped during turns despite correct ankle coordinates.
- [x] Aligned the Crawler's palms to its support plane, added a softly blended low-hand clearance constraint for the Crooked and Twisted, and corrected boots by the lowest point of the rendered sole after heel/toe rotation. All adjustments affect only visible rigs, not the chase root, speed, hitbox, foot-plan X/Z, character roster, hunt timing, audio, evidence or map.
- [x] Exact signed APK Chromium replayed all ten at 20, 30 and 60 updates/s. Deepest visible hand/boot penetration improved from about 0.219/0.031 world units below the boards to no penetration; nearest measured hand/boot remained about 0.027/0.001 above the floor. Root state and planted X/Z remained unchanged. Checked numbered poses, coats and non-IK hinges, Faceless, all 204 hiding/cooldown scenarios and touch boot. The before/after movie repeats the same route at half speed. No physical Tecno test.
- [x] Signed v51: 0.1.67-wholehouse code 68, matching v50 package, signer and native wrapper. v2/v3, alignment and exactly four embedded assets verified. SHA-256 `fbc0c469e6dde684841c78287617dcb9d6522918ab9353951e9029049e5ed2e2`.

### Whole House v52: close-up model realism pass

- [x] Read Git memo at v51 and kept the same ten numbered silhouettes and independent case assignment. Replaced flat head surfaces with individually curved, asymmetric relief. Porcelain and Mourner have narrower recessed eye openings; the Intruder is still blank. The Watcher has a rolled steel profile, the Crooked's stitched face pulls unevenly, and the Marionette now has a separate wooden jaw instead of sharing the porcelain construction. The Crawler and Sleepless have tapered locks. Added baked local wear on faces and irregular cloth tension between mount points; no extra lights, eye glow, screen darkening or shader passes.
- [x] Compared all ten with v51 using matched in-game Chromium captures (controlled poses and identical flashlight settings per pair). No added draw calls in these views; Marionette used two fewer. Added no more than 1,046 triangles per view. This is a low-poly art pass, not photorealism or a device FPS benchmark.
- [x] Numbered anatomy, outfit and motion checks, 20/30/60 wrist and boot clearance, exact hunt root and planted support, Faceless, 204 shelter/cooldown scenarios and mobile touch boot all passed in Chromium against the packaged web assets. No change to model count, selection, hunt path/speed, state timing, floor contacts, evidence, map or collision. No physical Tecno test.
- [x] Signed v52: 0.1.68-wholehouse code 69, same package, signer and native wrapper as v51. Alignment, v2/v3 and exactly four embedded game assets verified. SHA-256 `120d2ae81ed86accb868c184cafa383a0af3f0b09ba890c4bbedbcbf1b1d3d3b`.

### Whole House v53: ten grounded outfits, not ten versions of the same costume

- [x] Read the Git memo at v52. Replaced the repeated floating chest bars and armor-like accents with fitted cloth trim and ten individually baked garment patterns. Intruder has a buttoned wool overcoat; Porcelain a patched Sunday jacket; Crawler a torn canvas work shirt; Veiled a pieced storm cape; Mourner a high-collar dress; Crooked a mended gardening vest; Watcher a scorched welding bib; Sleepless an institutional pinstripe; Twisted torn costume lining; Marionette a split-back tailcoat. Added fitted sleeve finishes and coordinated trousers/boots. Kept the ten body structures and faces from the numbered roster.
- [x] Sewn lines, pocket outlines, lapels, patches and wear follow the UVs of the moving shells instead of floating above them. Existing garment physics, footwork, hand poses, hunt timing and movement remain unchanged. Original procedural artwork, no new effects, lights, dynamic textures or runtime shader passes.
- [x] Captured matched v52 and v53 front views and v53 backs from built game files. Ten different garment maps, all 45 front/profile silhouette comparisons, isolated-model render checks (0–3 fewer draws; at most 28 added triangles in these views), individual cloth settling, 20/30/60 floor checks with byte-identical v52 metrics, numbered rigs, Faceless, 204 shelter/cooldown checks and touch boot passed. This is Chromium validation, not a Tecno performance test.
- [x] Signed v53: 0.1.69-wholehouse code 70, same package, signer and native wrapper as v52. Alignment, v2/v3 and exactly four embedded game assets verified. APK SHA-256 `201efdaa609fcc7c61e03475c81ed7f27d3a8606bf8fb9f0073dac8e21248e10`.

### Whole House v54: worn backs, shaped sleeves, and cloth floor contact

- [x] Read the Git memo at v53. Gave all ten garments distinct wear stories from the back: damp cape repairs, laced canvas, faded uniform marks, split coat seams and welding spatter. Replaced round limb tubes with low-poly asymmetric fabric cuts at shoulders and forearms; existing wrists, elbows, hands, stances and silhouette rules are unchanged.
- [x] The Porcelain and Crawler still had visible sleeve meshes penetrating flat boards in v53 even though the hands passed. Their cloth now compresses against the floor without moving the joints. Matched 20/30/60 Chromium measurements across all ten: lowest sampled main sleeve surface changed from about 0.138 world units below the floor to 0.002 above. v53 hand, boot, root and planted-support data stayed byte-identical.
- [x] Inspected matched backs and side views, 45 front/profile silhouette pairs, isolated model render counts (unchanged draw calls; up to 208 added triangles), fitted coats, different after-stop beats, numbered rigs, Faceless, all 204 shelter/cooldown checks and mobile touch boot. No gameplay, hunt rules, map, hitboxes, evidence or state timing changes. No physical Tecno test.
- [x] Signed v54: 0.1.70-wholehouse code 71, matching v53 package, certificate and native wrapper. Exactly four embedded web assets, alignment and v2/v3 verified. APK SHA-256 `447e4dbf887ddf58aadacc64a2bfc9924d59dda2fd3e47195338fc17ad0020dc`.

### Whole House v55: close-range head coverings and feet

- [x] Read Git memo at v54. Reworked the transition into the existing heads and masks: a deep wool cowl on the Intruder, a short mended bonnet on Porcelain, a loose waxed hood on the Veiled, a welding liner on the Watcher and a split collar on Marionette, with distinct cut and fabric on all ten. Faceplates, poses and randomized appearance assignment are unchanged.
- [x] Replaced the common shoe uppers with nine individually profiled pieces of footwear, including work-boot caps, narrower dress boots, ward slippers, and crossed wraps. The Veiled still has no visible feet. The support sole and envelope are unchanged, so planted contact, chase root and collision are unaffected. Original low-poly art.
- [x] Inspected matched v54/v55 close-ups and all 45 front/profile silhouette comparisons. Isolated model adds one draw call and up to 248 triangles. 20/30/60 wrist and boot metrics were byte-identical to v54; main sleeve clearance remained about 0.002 or higher. Numbered rigs, coats, after-stop motion, Faceless, 204 shelter checks and touch boot passed in Chromium. No physical Tecno test or measured Android FPS.
- [x] Signed v55: 0.1.71-wholehouse code 72, matching v54 package, signer and native wrapper. Alignment, v2/v3 and exactly four embedded assets verified. SHA-256 `f33aa98eac02a15d80f62223b5697262792470527342aa2ddb69fbf6eb8272bb`.

### Whole House v56: fitted mask rims and fabric knees

- [x] Read Git memo at v55. Reduced the slab-like sides on the cast, porcelain, welding and puppet masks; shaped retaining straps replaced broad blocks where visible. Kept the existing faces, anatomy, hunt poses and independent appearance assignment. The Intruder stays blank and the Veiled keeps its fabric face covering.
- [x] Replaced shared straight leg tubes with nine fitted leg patterns: tailored wool, canvas, mended gaiters, stockings, pinstripes or wraps. A bunched fabric knee in the same shin mesh hides exposed end caps without changing the knee pivot, shoe, sole or chase step. The Veiled is still legless.
- [x] Inspected matched v55/v56 mask and knee photos, all 45 silhouette comparisons, nine trouser cuts and ten appearances. Isolated render draw count was unchanged; up to 460 added triangles in these views. Main sleeve clearance remained about 0.002 and 20/30/60 hand, boot, support and root measurements were byte-identical to v55. Numbered rigs, Faceless, 204 shelter/cooldown scenarios and touch boot passed in Chromium. No gameplay changes or physical Tecno test.
- [x] Signed v56: 0.1.72-wholehouse code 73, same package, certificate and native wrapper as v55. Alignment, v2/v3 and exactly four embedded game assets verified. SHA-256 `acaa75639f83bd0706246cc29bc09e240cee42073d64a8cf4af5e4e026080f5a`.

### Whole House v57: fit the faces to the heads

- [x] Read Git memo at v56. Removed the uniform forward face offset and fitted each of the ten masks, veils, or hair-covered faces individually. Mask-to-head reference offset dropped from 0.181 to 0.059–0.136 world units depending on appearance; the Intruder stays blank and the Veiled remains covered and legless. Shortened the hidden mask backing so it belongs inside the cowl rather than reading as an exposed spacer.
- [x] Gave Porcelain an uneven lip, the Watcher inset visor glazing and the Crawler and Sleepless different sculpted face planes underneath their hair. Added interrupted stitch detail to the ten hood/collar edges. No glowing eyes, new particles, shaders, or screen effects. Existing clothing cut, head motion, roster and random assignment are unchanged.
- [x] Inspected matched v56/v57 front and turn photographs, all 45 silhouette comparisons and the ten measured fit offsets. Isolated model cost added 0–3 draw calls and up to 1,066 triangles in those views. Numbered rigs, coat response, after-stop poses, Faceless, all 204 shelter/cooldown checks and touch boot passed in exact packaged Chromium. Hand, boot, planted support and chase root measurements at 20/30/60 updates per second were byte-identical to v56. No physical Tecno test.
- [x] Signed v57: 0.1.73-wholehouse code 74, same package, signer, native wrapper and save path as v56. Alignment, v2/v3 and exactly four embedded game assets verified. APK SHA-256 `499ed2c7e92f8e2c011dbe23c6340126bf8b3052c739fb89803169efb0e9b6ff`.

### Whole House v58: sculpted hands and floor-safe cuffs

- [x] Read the Git memo at v57. Replaced smooth rod-like fingers and capsule palms with fitted palms, thumb pads and individual knuckle and fingertip sections. Added modeled proportions and surface shading for bare, glazed porcelain, lacquered wood, work gloves, wraps and lace. The Crooked's repair is wooden on one side only. The Veiled retains its covered, armless silhouette. No changes to faces, body proportions, or the ten-model randomization.
- [x] Redesigned cuffs with asymmetrical openings, cloth folds and interrupted stitching, instead of long jagged triangles across the knuckles. Crawler and Twisted cuffs could dip through the floor in the close-up audit; cuff fabric now compresses against the floor independently of the wrist, hand, and main sleeve.
- [x] Matched v57/v58 views under the same in-engine pose and light. Kept 20 render meshes per hand pair, with 2,280 more hand triangles and no added drawing calls, shaders, or textures for hands or cuffs. Across the 20/30/60 chase sweep, visible cuffs and sleeves stayed at least 0.00199 units above the floor; boot, planted support, wrist target, and root measurements matched v57. These checks are Chromium, not physical Tecno testing.
- [x] Signed v58: 0.1.74-wholehouse code 75, matching package, signer, native wrapper and save path. Alignment, v2/v3 and four packaged web assets verified. SHA-256 `3642832df2ce56b21d5bcd7559f9f9f6ba0e55169a494e5768f7c75852d5e338`.

### Whole House v59: fitted shoulders and clothing that reads in a flashlight

- [x] Read the Git memo at v58. From the ordinary in-game flashlight view, some upper arms appeared detached from their torso and several fabrics looked flat. Modeled shoulder gussets directly into the nine armed outfits so the sleeve joins remain visible during the chase; the Veiled is still armless and legless. Added different cut, folds, repair seams and damp-wear patterns to all ten. For example the Intruder wears a darker wool overcoat, the Watcher has a scorched bib, and Marionette has a fitted tailcoat. Kept the faces, underlying rigs, choices and random assignment from v58.
- [x] Matched all ten outfits at 3.0 m and 4.15 m plus beam-off controls with the actual game flashlight and room lighting, without boosting light or exposure. Across 30 matching captures the draw-call count did not change; the new shoulder fabric adds 144 triangles when arms are present and zero when absent. No new runtime texture, shader or light. Hand, boot, supports and chase-root values at 20/30/60 were byte-identical to v58; cuffs still clear the floor. No physical Tecno test.
- [x] Signed v59: 0.1.75-wholehouse code 76, same package, signer, native wrapper and save path. Alignment, v2/v3 signatures and exactly four packaged web assets verified. SHA-256 `3779ca6af081916cbf22ee424de5e7cd146370cbaa19c56cadd2d3a03687bb6d`.

### Whole House v60: three distinct hair rigs and fitted collars

- [x] Read the Git memo at v59. The Crawler and Sleepless had near-identical fixed tubular strands; the Mourner had a row of round lumps at the back of the head. Replaced those with asymmetric wet locks for the Crawler, long narrow hanging strands for the Sleepless, and a low pinned shape with a few short loose strands for the Mourner. Each has its own drape, turn lag and settling response. The other seven appearances are unchanged.
- [x] Re-cut the Crawler's torn neck cloth, the Sleepless's slipped shirt collar, and the Mourner's bonnet to sit differently against the hair. Each uses its existing cloth texture. No changes to face attachment, hunting behavior, collision, roots, masks or roster.
- [x] Inspected matched in-engine head and chase views. At 20/30/60 updates per second, the three hair roots and mask anchors stayed fixed, loose tips moved, and mesh clearance remained at least 0.115 units off the floor in the sampled poses. One animated hair mesh per altered model, at most 540 vertices; reuses the hair texture. Hand, boot, support and root measurements matched v59 byte for byte. Chromium checks only, not a physical Tecno test.
- [x] Signed v60: 0.1.76-wholehouse code 77, same package, signer and wrapper, same save path. Alignment, v2/v3 signature and exactly four packaged web assets verified. APK SHA-256 `6403a7a0c8bece0fc2f19ae23b345b4be4b4e665cbb1352ebb340ba719693b1a`.

### Whole House v61: fix immediate Android launch crash

- [x] Ronald reported v60 closed as soon as he opened it. Compared the Android launcher resolved from the final APK with the actual compiled DEX classes. The repacked preview changes the application ID but left the activity relative as `.MainActivity`. Android resolved `com.projectphantom.game.preview.wholehouse.MainActivity`, which is not packaged; the real class is `com.projectphantom.game.MainActivity`. This fails before the WebView or game can initialize. The earlier Chromium tests could not exercise that native entry point.
- [x] Use the fully qualified class in the source manifest and in the signed recovery build. Added a test that rejects an APK whose resolved launcher is absent from DEX, and a source script to produce the targeted repair. The regression rejected v60 and passed v61. Run `python3 scripts/verify-android-launcher.py APP.apk /path/to/android/sdk/build-tools/VERSION` for every future signed preview. Repack from v61 or a newer verified APK; previous preview baselines may retain the bad launcher.
- [x] v61 is 0.1.77-wholehouse, code 78, same application ID, signer and WebView save origin. The launcher and version fields are the only manifest changes; DEX, resources and all v60 game assets are byte-identical. Stored resource table, alignment, and v2/v3 signatures verified. Install this update over v60 without uninstalling or clearing storage. Physical Tecno launch is pending. APK SHA-256: `5ff56aeee2ea836b7eb7949feefccc83dac7061c4f5daa5c12bba7deceb88fd3`.

### Whole House v62: mobile journal reachability and hunt HUD priority

- [x] Ronald's three screenshots showed the Evidence Log, the lower Notes rows continuing beneath the footer, and a visible hunter with a red status chip still saying “SYSTEM ONLINE.” Kept suspect odds, evidence and spawn behavior untouched. The Case File explains that it only lists case-eligible suspects; the Ghosts tab is the full diary. Empty evidence now has a clear next step.
- [x] Added visible More/Top controls when content overflows, kept touch scrolling and the bottom navigation, and made the footer wrap on narrow portrait screens. Personal marks still do not change scanner evidence. While the journal pauses the game, the scene retains its last frame instead of drawing each refresh.
- [x] Separated context prompts from threat status. During warnings, hunts and searches, the threat message and cover objective take priority over pickup and system notices; normal objectives return automatically. No change to ghost movement, attack timing or flashlight rules.
- [x] Based on the v61 launcher repair. v62 is 0.1.78-wholehouse / code 79, preserving the package, signer, save origin, and native wrapper. Verified the signed APK resolves to the bundled Android activity. SHA-256: `52b7281932a885345bee459d11dbbf061bdc5539991c676d0e08ed9e890d7b60`. Install over v61. Exact packaged game assessed in Chromium; physical v62 Tecno verification pending.

### Whole House v63: ground floating props and repair equipment racks

- [x] Checked the Git memo and reproduced Ronald's floating-object report in the v62 source. The living-room sofa, armchair, bed, bookcase, island, grandfather clock and several other floor pieces had missing or raised bases. The tipped kitchen chair also intersected the floor. Yard props and fences were placed at house-floor level instead of the lower terrain. Added fitted feet/bases, grounded the chair at its actual pose, fixed loose shelf and bed clutter, and closed the void beneath the driveway without changing the walking map.
- [x] Equipment trays are fixed to the wall and stay there when picked up. All twelve devices rest on their rack shelf; dropped devices align their visible lowest point with the yard, driveway or house floor. The pickup target follows the new ground pose and resets to the rack on replay. Same tool inventory, starter availability, rack interaction proxies and first-person models.
- [x] Loose items now settle using their actual pose and registered physical surfaces, not half their old upright height or oversized movement bounds. A knocked-down frame lies flat; thrown yard props land at ground height; an item placed on a movable table follows that table. Kept scripted evidence, shape assignments, hunt logic, and player/furniture collision footprints.
- [x] The grounding regression reproduced gaps before the fix, then passed on the exact four web files extracted from the signed APK: 11 placed objects, 12 rack models, six equipment drops, painting landing, yard toss, tabletop placement/movement and reset. The exact package also passed mobile touch boot. Source Chromium coverage kept all 25 movable bodies and 91 registered loose props; the ledger, cold photo, register and Laser Grid still followed moved furniture. Walking/running contact and profile-gated furniture movement passed. No physical Tecno test.
- [x] Signed v63: 0.1.79-wholehouse / code 80, same application ID, signer, save origin and native wrapper as v62. Verified APK alignment, both v2/v3 signatures, and the DEX launcher. SHA-256 `8a891b525edd94251adc18da4fe8790fef178c21b91e1a804ed18ceebcbe7495`. Install over v62; do not uninstall.

### Whole House v64: clear the invisible blocker on the yard approach

- [x] An ordinary mobile-touch pass on the delivered v63 showed the player could pick up and recover the grounded flashlight but hit an invisible barrier when walking left from the rack toward the front path. The old freestanding flashlight stand moved to the wall racks, but its original yard rectangle was still in the player collision table.
- [x] Removed only that orphaned collision rectangle. Both real rack walls, the mailbox, porch posts, front door and house collision remain. No changes to house art, loose object physics, save data, hunt rules, journal, or ghost models.
- [x] On the exact v64 APK game files, real touchscreen input went from spawn to the wall rack, dropped and recovered the flashlight on the yard soil, crossed the former collision spot, opened the actual front door, and repeated the grounded drop and recovery in the foyer. Grounding regression and the front-door collision checks passed. No physical Tecno test.
- [x] Signed v64: 0.1.80-wholehouse / code 81, same application ID, certificate, save path and native wrapper as v63. APK alignment, v2/v3 signatures, exact embedded web files, and native launcher resolution verified. SHA-256 `0cc678af4e413d0a8732944b1d3af6f7bd41bc9f779bb440a225e85f806ab57c`.
