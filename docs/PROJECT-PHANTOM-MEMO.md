# Project Phantom — Working Memo

Last updated: 2026-12-06
Active branch: `dev/phase-2-environment-refresh`

## Ghost diary requirements (clarified)

- The game has three standard ghost types in the current roster. Do not interpret the requested hidden content as two additional secret ghosts.
- Every ghost entry has exactly five yellow-highlighted trait statements, similar in purpose and presentation to Demonology's Aswang journal traits.
- Three traits are visible by default. Two begin undiscovered and unlock individually only after the player experiences the associated mechanic/behavior during gameplay.
- Per investigation, the two hidden-trait events use this distribution: **90% neither occurs, 9% exactly one occurs, 1% both occur**. In the 9% case, choose either hidden trait at random. These are chances for hidden trait behaviors to occur in a game, not ghost spawn chances.
- Discovered traits are saved persistently and remain readable in the diary on later sessions.
- Trait statements describe concrete mechanics: strengths, weaknesses, habits, hunt modifiers, counters, and other behavior rules. They must correspond to real implemented gameplay.
- Keep traits distinct from evidence. Each ghost also has its own five possible evidence types; these are not the five highlighted traits.
- Each diary entry includes ghost name, story/lore, physical description, behavior summary, five highlighted traits, and five evidence types.
- Visual direction: investigator's diary / archival notebook, aged paper, handwriting-inspired details, yellow marker highlights, sealed/unknown treatment for undiscovered traits, polished mobile layout.

## Explicitly discarded misunderstanding

The earlier idea of three regular ghosts plus two secret ghost entities is incorrect and must not be implemented. The 90% / 9% / 1% distribution applies only to whether the two hidden trait behaviors occur during an investigation.

## Evidence identification note

The current branch still requires all five evidence clues before identification. The desired future behavior is that players can make an educated guess earlier (after one, two, or three clues), with the journal narrowing candidates and Instinct helping interpret clues; wrong guesses should carry consequences. Keep this separate from trait discovery.

## Current repo status

- Branch tip before this documentation update: `8d41f008f2e27ee54096b9e7596fa92328139df2`.
- This update records design and progress only; no gameplay implementation or tests are claimed.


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
