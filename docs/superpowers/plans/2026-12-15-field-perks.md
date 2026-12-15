# Field Perks Implementation Plan

**Goal:** Ship three optional passive perks on the Android/Web branch.
**Architecture:** Reuse the permanent loadout purchase model and supply cards. Snapshot one perk independently of the class in each case; apply each perk at its existing gameplay call site.
**Spec:** [Phase 7c brief](../../PROJECT-PHANTOM-MEMO.md#androidweb-phase-7c-proposal-first-field-perks)

- [x] Pin migration, clearance, affordability, purchase, selection, and case-lock behavior in the progression regression.
- [x] Add an immutable catalog, persistent ownership, selection, and a transparent Field Supply Perks tab.
- [x] Snapshot the perk on case reset and use its values for scanner noise, existing flashlight distance, and hunt contact tolerance.
- [x] Verify each effect in Chromium and run a clean touch campaign that buys a perk using case earnings. Run existing regressions and package the verified production bundle.
