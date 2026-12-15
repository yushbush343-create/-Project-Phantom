# Blackthorn movable furniture: gameplay proposal
Status: built and browser-tested; physical Android playtest open. Android/Web branch `Mergeable67-Chatbbt` only; baseline `82dd496`. This is a follow-up to Phase 8c, not a roster or map expansion.

## Player movement
- Start with the overturned chair, kitchen chair, living-room armchair study chair, and a small foyer stool. Contact moves furniture; no separate grab interaction. The small chairs slide more readily than the armchair. Hold **Run** on touch or Shift on desktop for a short, louder sprint.
- Keep mesh, player collision and ghost navigation in sync. Each movable has a clear floor zone; reject movement into walls, an occupied body, furniture, doorways or closet entrances. No mandatory path can become barricaded. Keep the evidence tables and built-in closets fixed. Reset positions and held state on replay.
- Movement can make a localized scrape and be heard, but ordinary player movement does not generate a ghost clue.

## Ghost behavior and memo constraints
- The current memo establishes the Poltergeist's actual nearby foyer rattle (Phase 8a), the Revenant's sustained line-of-sight acceleration, the Wraith's hearing, and the Echo's prolonged search and writing. There is no general Enraged state in the live AI. Do not invent a global anger meter or wake new ghosts from the concept roster for this phase.
- **Poltergeist:** the one with deliberate control of props. It may shift nearby furniture during a qualified interaction or a hunt; no periodic idle furniture motion. The existing foyer vase and Laser Grid trace remain independent and unchanged.
- **Revenant:** a small local bump only when an accelerated hunt actually brings it into reach of a light chair. No telekinetic activity, hidden player tracking or hunt-speed change.
- **Wraith:** may investigate the sound of movement through its existing hearing behavior, but does not physically shove furniture. **Echo:** no physical furniture movement added; retain its existing hunt/search and writing behavior.
- Require range, sight and per-ghost cooldown. No pushing a chair through walls, hitting the player, or moving furniture from outside the house. Ordinary prop motion remains distinct from the planned Kinetic Manifestation evidence. Moving a chair sets no evidence flag, award, or new signature; the existing natural ledger, cold spot, UV, writing and projector paths stay unchanged.

## Acceptance
- In Chromium on simulated touch, shoulder a light chair while walking and running and verify that the heavier armchair responds less; walk around their new positions and reopen or enter nearby doors and closets. Verify rule-of-room limits and that replay restores furniture.
- Exercise Poltergeist interaction and hunt movement and the Revenant's accelerated-hunt bump; verify idle, Wraith and Echo restrictions and no movement through obstructions. Verify player scrapes never become evidence, and rerun the natural opening, scanner and existing ghost regressions. Build an in-place signed Android preview. Record Chromium and physical-device results separately.

## Approved adjustment: contact and running
Replace the proposed grab/release control with automatic physical contact, per the follow-up. Walking nudges eligible furniture a short distance; running can move it farther and can start a heavy piece at a glancing angle that would not move it at walking speed. Hold Run on mobile (or Shift on desktop) while moving. Running uses a short rechargeable reserve and makes footsteps louder. Keep the agreed ghost-specific behavior and evidence separation.

Implementation order: register selected furniture with shared, bounded floor colliders; add hold-to-run input and recharge; feed player contact and genuine ghost events into the same collision-checked motion; verify mobile multi-touch, desktop input, ghost gates, and case reset.

The natural opening touch regression passed with Revenant: 21 seconds of simulated yard preparation, Displaced Objects 27 wall-clock seconds after entry, Cold Spot at 33 seconds, wrong tool rejected and report/replay reset passed. That no-sprint route used the integration build before the final Scout sprint-noise adjustment, which does not affect walking; the final package repeated the dedicated contact, sprint, ghost, and reset checks.
