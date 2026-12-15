# Blackthorn whole-house movable props
Status: implemented and browser-tested; physical Android validation remains open. Android/Web branch `Mergeable67-Chatbbt` only, baseline `3c160c8`. The last build uses shared player/ghost collision for five movable seating pieces; do not mark the broader pass complete until each room is audited and tested.

## Meaning of movable
- Loose objects in every room are eligible: table settings, books, lamps, vases, photos, blankets, supplies, and equipment. Contact moves light objects, running gives a stronger bump, and Interact can pick up and place small props. Existing tool pickup/drop and inventory limits stay intact; decorative props do not become equipment.
- Move freestanding tables, desks, cabinets, wardrobes, beds, sofa, piano, stools, laundry and sewing furniture. Walking continues to nudge light pieces; the largest pieces shift slowly under deliberate pressure rather than flying. Move objects resting on a surface with that surface until they are displaced independently.
- Wall paintings, mirrors and other loose hangings swing or tilt at first and can be taken down with Interact. Preserve mounted architecture and services: walls, flooring, plumbing, installed lights, built-in closet shells, and door frames stay in place; existing door and closet leaves continue to open. Do not let furniture permanently block exits, closets, equipment access, or a required clue.
- Keep the approved behavior rules. Poltergeists can shove or throw nearby loose props during qualified interactions or hunts. Revenants can knock light objects aside only during an accelerated hunt. Wraiths can hear but not shove; Echo retains its existing behavior. No new global anger timer, ghosts, wall hacks, or temporary damage effects.

## Room-by-room migration
1. **Foyer and living room:** console, visitor register, vase and projector target, couch, coffee table, ledger, cold-spot photo, piano and stool, lamps, loose pictures and wall paintings.
2. **Kitchen and study:** dining table, dishes and chair, loose cabinet and countertop props, desk, study chair, papers, frames and postcards.
3. **Bedroom and bath:** bed and linens, freestanding wardrobe and side furniture, mirror, towel and loose storage items; installed plumbing stays fixed.
4. **Laundry, sewing room and porch/rack area:** freestanding laundry and sewing pieces, tools, supplies, loose planters/boxes and hall pieces. Racks or shelves mounted to the structure stay fixed without excluding the loose objects they support.

## Integrity and acceptance
- Use a common prop registry with mass/attachment classification, collision shared with ghost navigation, bounded motion, and case reset. Keep resting props asleep; do not add a simulation for floors, wall meshes or decorative trim. Track carried objects and collisions as true live transforms.
- Existing evidence fixtures hold several world positions captured at setup. Convert active ledger/book, photograph/temperature, writing/register and projector-console anchors to follow those props, including after the supporting furniture moves. Only genuine ghost activity creates or validates evidence. Player motion alone may make noise and change location, never fabricate a clue or award duplicate credit. Test evidence relocation before and after the object shifts, wrong-tool and through-wall checks, and reset.
- Require a per-room inventory of loose props, a movement or detachment demonstration per family, protection against trapping routes, browser touch coverage for slow walking and running, profile-specific ghost tests, and an in-place signed Android preview. Native device performance remains open until tested.

## Approved execution order
Registered furniture first (shared collider and protected travel), then small objects and wall hangings (carry, place, tumble), then live trace resolution and reset order. Verify the same evidence records follow moved furniture without new evidence, and verify all seven indoor zones plus outdoor loose objects before reporting coverage.
