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
