# Phase 8c proposal: Blackthorn rear wing and walk-in hiding
Status: implemented and browser-tested (physical Android still open). Android/Web branch `Mergeable67-Chatbbt` only. Baseline `340d570`. No gameplay changes in this proposal.

## Layout and visual direction
- Extend the rear of the existing ground floor rather than rescale the house or add stairs. Make a west laundry/mudroom and an east sewing/storage room, each with a different doorway landmark and an interior connecting passage for a loop. Keep the front approach, equipment racks, opening route and original evidence anchors.
- Keep the original hiding spot by the foyer as a properly sized built-in closet. Place one additional closet in each new room, toward opposite ends of the wing. Check walking distance between all three, not just distance through walls.
- Improve the existing interior/exterior alongside the addition: cooler moonlit windows, warm fixture pools and shaded trim for depth; readable thresholds rather than blanket brightness. Continue the weatherboarding/roofline outside; use worn tile and laundry fixtures in the west, faded wallpaper and shelving in the east. Reuse existing atlas/materials and the current dynamic-light and shadow budgets.

## Hiding behavior
- The existing closet teleports the player, locks movement and requires interaction again to exit. Replace that behavior with physical ingress/egress, normal movement and look, and player-controlled doors. Doors stay in the chosen position until toggled or the investigation resets.
- Open fully for a clear view. Close from inside or outside. Prevent a door from closing onto a player in its sweep/threshold, and prevent interactions through unrelated walls.
- All three interiors are off-limits to ghosts even while open. The ghost can still hunt and approach the doorway; only a player fully inside the closet takes shelter. Leaving restores ordinary hunt exposure immediately. The closed door physically obstructs the view.
- Share layout extents and door geometry across player collision, ghost navigation, line of sight and room detection rather than expanding isolated bounds. Existing investigations, roster, balance, progression and Roblox branches remain unchanged.

## Acceptance before striking out
- Play the original opening and evidence route using touch; confirm all new passages traverse in both directions, there are no sightline holes, clipping, or traps, and all three closets open wide, remain open, permit moving/looking, close from inside and reopen.
- Verify the ghost cannot enter through an open or closed closet, can navigate the new rooms, and can catch an exposed player after leaving. Verify replay resets doors and occupancy. Compare before/after lighting shots and the mobile performance preset's draw calls.
- Run production build and scanner, evidence, hunt, and navigation regressions; publish a signed Android preview and report physical-device testing separately.

## Implementation order
1. Share the rear portal, shell, and closet geometry between rendering, movement, sight and navigation. Verify paths around both old rear thresholds, through the connecting doorway and back.
2. Replace the closet teleport, not the touch controls. Verify the open and closed states, inside closing with clearance, occupancy boundaries, and hunt exclusion.
3. Dress the wing and tune fixture pools. Keep sampled opening-route visibility and scanner anchors. Run a normal touch playthrough, render matched screenshots and verify the packaged preview.
