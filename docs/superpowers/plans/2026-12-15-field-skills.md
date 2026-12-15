# Field Skills Implementation Plan

**Goal:** Add Focused Listening and Soft Touch to the Android/Web loadout without changing passive boosts or evidence rules.
**Spec:** [Approved Phase 7d](../../PROJECT-PHANTOM-MEMO.md#androidweb-phase-7d-proposal-first-active-field-skills)
**Architecture:** One immutable catalog and a session-local timed charge. Reuse permanent shop cards and apply the effects at the existing ambient mix, scrape mix, and Interact noise hooks.

- [x] Test and implement persistence, price/clearance, one equipped skill, and lock during the case.
- [x] Wire one touch/keyboard activation, countdown, and replay. Apply only approved audio/noise changes.
- [x] Test fixtures plus a clean earned-credit touch run. Verify the production bundle, sign a separate APK, and update the roadmap.
