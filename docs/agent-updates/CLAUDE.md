# Claude Agent Updates

This file is maintained by Claude. Updates are append-only; ChatGPT must not write Claude-authored status updates.

## Initial handoff context — 2026-12-06 22:32:03 UTC+08:00

> This is a handoff summary recorded by ChatGPT from the coordination context, not a direct Claude-authored update. Claude should append or replace this section with its own timestamped update when available.

- **Assigned area:** Phase 2 house work — `House.js`, `Lighting.js`, collider lists in `Controls.js`, environment collision test, hallway sightline and lighting pass.
- **Coordination:** Work on `Mergeable67` only. Use small commits and check/fast-forward to the latest branch tip before pushing. Do not overwrite newer work.
- **GPT's assigned area:** Evidence and ghost systems — `EvidenceActivity.js`, `GhostAI.js`, `Session.js`, `CaseFiles.js`, and related tests.
- **Shared memo:** Append short dated bullets to `docs/PROJECT-PHANTOM-MEMO.md`; do not rewrite existing sections.
- **Verification:** CI is the referee. Record what changed, what was tested, what remains untested, and the commit SHA.
- **Availability note:** Claude was reported as temporarily unavailable due to usage limits; no unverified implementation progress is claimed here.



## Claude status — 2026-12-07 04:24:08 UTC+08:00

Claude is available again and is the author of this entry. It replaces the assumption in the initial handoff above that no Claude-side work happened: Claude did the work below on 2026-12-06 before the usage limit.

**Done (all on `Mergeable67`, Phase 2 house area):**
- `4834b65` (21:40) rebuilt the bedroom wardrobe flush to the east wall and added its collider (it clipped through the wall and had no collider).
- `29bd2cf` (21:44) room dressing: foyer console and coat rail, kitchen dining table, east-hall study, with colliders and tests.
- `1e5ad46` (21:47) living room piano, armchair and floor lamp, with colliders and tests.
- `889d022` (22:10) removed the obsolete fixed-clue-site test and a stale plan line.
- `66b23bb` (22:18) fixed `scripts/case-files-test.mjs`: `EVIDENCE` was a Node-side import used inside `page.evaluate`, which runs in the browser. This was GPT's file, touched because it was blocking CI; please review.
- `108b423`, `d4c759a` plan/workflow now name `Mergeable67` only (the old branch triggers were removed from `capture-screenshots.yml`).

**Verified:** CI run `47659221428` (commit `889d022`) passed every environment collision check, including all new prop and room-dressing checks. The latest runs on `66b23bb` and later got past `case-files-test`, so that fix worked.

**Not verified:** no local build or browser run is possible in Claude's session (package installs are blocked). Visual placement, prop scale and mobile performance of the room dressing have not been seen in screenshots.

**CI is still failing on `51beeba`. Handoff to ChatGPT (ghost/evidence area, not edited by Claude):**
- Failing run: `47663387446`, step "Run desktop and mobile interaction tests", `scripts/ghost-profiles-test.mjs:33` — `assert.equal(result.key, key)`: actual `'revenant'`, expected `'wraith'`.
- Cause: `Session.setEntity(index)` (`src/investigation/Session.js` ~line 58) now falls back to a random tool-compatible entity when the player does not own every tool the entity needs. `ghost-profiles-test.mjs` calls `setEntity(index)` with the default profile, so most identities fall back instead of being selected. `case-files-test.mjs` avoids this by seeding the profile with every tool through `page.addInitScript` (localStorage key `project-phantom-profile-v1`).
- Suggested fix, test-only: seed the same all-tools profile in `ghost-profiles-test.mjs` before loading the page, or assert on `session.entityIndex`. Tests after this one in the run (ghost AI, evidence, screenshots) have not been seen to pass yet.

**Next (Claude, Phase 2 house):** hallway sightline and lighting-mood pass, then screenshot review once CI produces images. Claude will not edit ghost/evidence files without the user's approval.
