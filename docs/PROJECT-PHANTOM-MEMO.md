# Project Phantom — Current Working Memo

Last verified: 2026-12-06
Active work branch: `Mergeable67` only. Do not inspect, switch to, modify, merge, or delete other branches. Keep `main` untouched.

## Product and technical direction

Project Phantom is a first-person paranormal investigation horror game. It is browser-first, built with HTML/CSS/JavaScript, Vite, Three.js/WebGL, and Web Audio API; Android packaging uses the existing Android WebView project. Target test device: Tecno Spark 10 Pro, Helio G88, Mali-G52, Android 13. Mobile performance and real-device touch feel must be verified on-device; desktop/mobile browser emulation is not a substitute.

## Current verified implementation baseline

The current branch contains:
- Main menu, case briefing, Blackthorn House environment, desktop and touch controls, HUD customization, graphics presets, flashlight pickup, door and closet interactions.
- One playable ghost investigation with three implemented profiles: Revenant, Wraith, and Echo.
- Ghost AI states: manifestation, patrol, investigate, hunt, search, and cooldown; navigation and line-of-sight checks.
- A journal, field-tool selection, evidence recording, entity identification, case results, replay, and persistent progression.
- Progression profile key: `project-phantom-profile-v1`; starter tools: EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box. Specialist tools: RF Detector (180 credits, level 2), Spirit Writing Book (240 credits, level 3), Residue Sampler (400 credits, level 4). Classes, perks, skills, and maps are placeholders marked SOON, not implemented systems.
- Existing test scripts cover smoke, case files, ghost AI/profiles, mobile controls, environment/collision, graphics settings, and progression. The package currently exposes only `npm run test:progression` plus `npm run build`; do not claim the other scripts ran unless they are explicitly executed in a suitable environment.

## Investigation and evidence — required direction

- Original Investigation mode is ghost-only. Challenge-only entities, tools, and evidence must never leak into it.
- Evidence is **not** a visible marker, glowing ring, or fixed room-location objective. Fixed `CLUE_SITES` have been removed. `GhostAI` now emits activity records on state transitions and meaningful movement; `Session` confirms nearby records with the correct tool. Continue refining event-to-evidence mapping so each evidence type is tied to a distinct observable behavior, not only a generic activity event.
- Preserve five possible evidence types per ghost as an identity signature; this does **not** mean five fixed sites or five mandatory pickups. Evidence must be discoverable as activity occurs. A player should be able to make an educated identification from partial evidence; the journal should narrow candidates after each confirmed clue. Avoid requiring 5/5 before identification.
- Wrong tools must not record evidence. Tool responses must be fair and distinguish evidence, non-evidence reactions, weaknesses, and no reaction.
- Current code has nine implemented evidence definitions: Cold Spot, Residual Imprint, Spirit Resonance, Displaced Objects, Whispering, Radio Static, Ultraviolet Trace, Automatic Writing, Spectral Residue. The approved long-term vocabulary has 20 types:
  1. Cold Spot — thermometer
  2. Residual Imprint — UV surface-imprint mode
  3. Spirit Resonance — EMF reader
  4. Displaced Objects — direct observation / motion sensor
  5. Whispering — spirit box
  6. Radio Static — RF detector
  7. Ultraviolet Trace — UV trail mode
  8. Automatic Writing — writing book
  9. Spectral Residue — ectoplasm detector / residue lens
  10. Spirit Orb — video camera
  11. Laser Interruption — laser/DOTS projector
  12. Salt Disturbance — salt line / sensor
  13. Photographic Anomaly — photo camera
  14. Flame Reaction — candle / flame observation
  15. Ouija Response — valid planchette answer
  16. Electrical Interference — electrical monitor / circuit panel
  17. Kinetic Manifestation — kinetic detector / controlled object test
  18. Water Anomaly — water sensor / prepared basin
  19. Recorded Voice Anomaly — digital voice recorder
  20. Mirror Anomaly — designated mirror / mirror camera
- Keep distinctions clear: Radio Static is not Electrical Interference; Displaced Objects is not Kinetic Manifestation; Residual Imprint, Ultraviolet Trace, and Spectral Residue are separate; live Spirit Box response differs from recorded voice; a mirror-only event differs from an ordinary video anomaly.

## Ghost identity and diary framework

- Long-term roster target: 30 behavior/evidence identities, not 30 exclusive models. Current implemented roster is only Revenant, Wraith, and Echo. The remaining concepts are design work, not implemented content.
- Provisional identity pool: Revenant, Wraith, Echo, Mourner, Hollow, Widow, Bellman, Drowned, Ashen, Lurker, Pilgrim, Knocker, Pale Child, Seamstress, Gravedigger, Usher, Mimic, Watcher, Rattler, Hush, Lantern, Drifter, Wailer, Collector, Marrow, Bound, Scribe, Fever, Faceless, Undertaker.
- Ten shared visual models are planned and randomized independently of identity. Appearance must not reveal ghost identity, evidence, strengths, or weaknesses. Use normalized gameplay collision bounds.
- Each completed diary entry must have lore, behavior, description, five concrete trait statements, and five possible evidence types. Traits are distinct from evidence.
- Three traits are visible by default; two are hidden until their associated behaviors are personally experienced. Per investigation, hidden behavior occurrence is 90% neither, 9% exactly one (randomly choose H1/H2), and 1% both. This controls trait-event occurrence, not ghost spawn chance. Discovered traits persist.
- Trait statements must correspond to implemented, testable mechanics and include fair counterplay.

## Challenge-only supernatural expansion — approved design

Challenge mode may include the following eight extra categories, three entities each:
- Mythical Beasts: Griffin, Manticore, Basilisk
- Demons: Asmodeus, Lilith, Astaroth
- Angels: Seraphim, Cherubim, Fallen Angel
- Folkloric Beings: Kitsune, Tikbalang, Domovoi
- Legendary Creatures: Dullahan, Yeti, Kraken
- Gods/Deities: Anubis, Susanoo, Hecate
- Elemental Beings: Djinn, Ifrit, Nymph
- Cryptids: Mothman, Chupacabra, Jersey Devil

Challenge setup has nine independent category toggles (Ghosts plus the eight categories). Defaults: Ghosts ON; all added categories OFF. Disabled categories cannot spawn or contribute evidence and exclusive tools. Keep challenge journal/evidence separate from the original ghost-only investigation. Design unique behaviors, abilities, weaknesses, tells, counters, and category-specific confirmation rules before implementation. These are not currently implemented.

## Progression and equipment baseline

- Profile persists locally under `project-phantom-profile-v1`; level starts at 1, credits at 0.
- Starter kit: EMF Reader, UV Light, Thermometer, Motion Sensor, Spirit Box.
- XP thresholds: 0, 100, 250, 450, 700, 1000, 1400, 1850, 2350, 2900.
- Successful case: 15 XP and 20 credits per confirmed evidence plus 60 XP and 120 credits success bonus.
- Incorrect/caught cases receive partial evidence and participation rewards according to `Progression.js`.
- Case IDs prevent duplicate payouts. Purchases check ownership, level, and credits. Entity selection must remain compatible with owned equipment.
- Keep current working progression behavior intact during investigation refactors.

## World pickups — approved, not implemented

- Spawn 2–4 optional items per map (inclusive), selected with configurable weights/probabilities. Failed rolls may omit items, but a fallback pass guarantees at least two and the system stops at four.
- Use authored safe/reachable spawn points; avoid walls, blocked areas, player spawn, objectives, and evidence interactions. Map-specific pools/weights are allowed.
- Items are world pickups, distinct from evidence and permanent equipment purchases unless explicitly approved later. No pickup visuals may act as evidence markers.
- Future multiplayer must spawn the set once per match and define pickup ownership/availability.
- Tests should cover count bounds, weighted distribution, fallback, duplicate policy, valid locations, map-pool isolation, and seeded reproducibility.

## Cleanup and implementation rules

- All work in this cleanup is restricted to `Mergeable67`. Do not inspect or modify other branches. Do not rewrite history, merge, or touch `main`.
- Remove stale documentation/assets only after verifying they are obsolete. Do not delete source files based only on their names; verify imports/references on this branch.
- The old checked-in `Project-Phantom-debug.apk` is known to predate the investigation prototype; builds should come from the Android workflow or a local rebuild.
- Before behavior changes, add a focused failing test, implement the smallest safe change, then run focused tests, full available tests, and build. Be explicit about tests that could not be run.
- Keep this memo as the concise source of truth. The full game plan is a broader roadmap; check this memo and actual code before treating roadmap statuses as current.
- Report approximate overall and subsystem progress in each project update. Progress estimates are planning estimates, not test coverage.

## Phase 2 environment log (Mergeable67)

- Bedroom wardrobe rebuilt flush to the east wall with a collider (it was built sideways and clipped through the wall).
- Room dressing added with low-poly boxes and colliders, no new lights: foyer (console, coat rail, boots), kitchen (dining table set for an unfinished meal), east hall (study corner), living room (upright piano as the front-door sightline focal point, armchair, floor lamp). Colliders live in `src/core/Controls.js`; blocking and presence checks live in `scripts/environment-collision-test.mjs`.
- Verified statically only (`node --check`, collider geometry calculations: patrol waypoints and routes clear, armchair-to-table gap 0.76 m vs 0.68 m player diameter). Not built, not browser-tested, no screenshots: package installs were blocked in the working session. Prop scale and placement need CI screenshot review.
- Fixed clue-site check removed from the collision test now that `CLUE_SITES` no longer exists.
- Still open: hallway sightline and lighting-mood pass; screenshot review; confirm the test workflow passes on this branch.
