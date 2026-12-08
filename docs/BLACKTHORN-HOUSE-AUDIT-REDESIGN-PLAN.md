# Blackthorn House — Live Audit & Visual Redesign Plan

> **Project:** Project Phantom  
> **Target:** Roblox Studio  
> **Repository:** `yushbush343-create/-Project-Phantom`  
> **Branch:** `True-Mergeable67` only  
> **Status:** Research and planning recorded; no world or gameplay edits are authorized by this document alone.  
> **Date:** 2026-12-08

## 1. Purpose

The current Blackthorn House pass is not accepted as visually finished. Previous automated checks and part counts did not prove that the environment looked cohesive, navigated cleanly, or behaved reliably in a real player session. This plan establishes a more careful workflow: diagnose first, create a clear art direction, make small reversible changes, and verify each change in the live Roblox Studio place.

The goal is not to add more parts for their own sake. The goal is a memorable, readable, atmospheric investigation location with intentional architecture, strong room identities, controlled visual storytelling, and reliable interactions.

## 2. Evidence and confidence

### Confirmed project context

- The active project branch is `True-Mergeable67`; no other branch is in scope.
- The project targets Roblox Studio and Luau, not a browser-first game.
- The house baseline has six named areas: foyer, living room, kitchen/dining, hallway, bedroom, and utility/storage.
- Existing house interactions include the front door, a closet hiding interaction, and a flashlight pickup/beam.
- The previous build history records HouseDesign-9 and a refinement pass, but the user has since reported visible design defects. That prior acceptance is therefore not final visual approval.
- The live Studio session was identified by Rust Studio MCP as a place named `test`, with no file path reported by the session metadata. It contains Phantom house scripts, but the session identity should continue to be checked before any save/export operation.

### Reported observations requiring re-verification

Prior live inspection notes recorded:
- An attic-like interior camera view that appeared rough and unfinished.
- Repeated Output messages involving `AutomaticUpdating` nil-index errors and `RBXScriptConnection.connected` member access.
- The current place contained house builder, art-pass, refinement, interaction, server, shared-config, and client-controller scripts.
- The generic Output errors were not conclusively attributed to Project Phantom. Do not label them Phantom defects until stack traces, script ownership, and reproduction confirm that.

### Confidence rule

Every future finding must be tagged as one of:
- **Observed:** directly visible in Studio, Output, script source, or a reproducible test.
- **Inferred:** likely explanation supported by observations but not yet proven.
- **Unknown:** not yet inspected or not reproducible.

Do not convert an inference into a confirmed defect. Capture before/after screenshots and exact Output excerpts for any defect that is fixed.

## 3. Ranked defect register

| Priority | Area | Current concern | Required proof |
|---|---|---|---|
| P0 | Session and source integrity | Studio session metadata previously showed `test` and `file: null`; the intended saved place identity must be certain before editing/saving | Confirm Studio session, active DataModel, expected place file, branch tip, and File Sync state |
| P0 | Player route and spawn | Prior notes reported spawn orientation and foyer access problems | Spawn facing, collision inspection, and repeatable spawn-to-foyer path test |
| P1 | Door and prop collisions | Reported furniture overlap, floating props, closet/door leaf clipping, and questionable collider settings | Inspect each doorway and room at player height; collision/raycast/path tests |
| P1 | Interaction reliability | Door prompt distance and interaction behavior have had regressions in earlier tests | Test each prompt at intended range, on keyboard and touch where supported; verify state resets |
| P1 | Runtime errors | Generic updater/connection errors were visible but not attributed | Capture full stack traces; map each to script path/owner; reproduce in a clean Play test |
| P2 | Architectural composition | Flat elevations, weak roof/gable treatment, and sparse landscaping were reported | Front/rear/left/right elevation screenshots and silhouette review |
| P2 | Room composition | Some furniture placement reportedly blocked circulation or felt generic | Six-room walkthrough, player-scale clearances, sightline and focal-point review |
| P2 | Material quality | Uniform plaster/wood treatment and low material contrast were reported | Material swatches and lighting-neutral inspection |
| P2 | Lighting and atmosphere | Darkness reportedly obscured navigation and important objects | Check visibility at player eye level; interaction and clue readability under gameplay lighting |
| P3 | Performance | More decoration risks increasing instance, draw, and physics cost | Measure baseline and post-pass performance on target hardware; avoid arbitrary part-count targets |

## 4. Chosen visual direction

### Design read

**A decaying Victorian country manor that once belonged to a respected family, now quietly consumed by neglect and an unexplained presence.** The house should feel authored and inhabited before it feels haunted. Horror comes from contrast, negative space, evidence of interrupted routines, and controlled moments of visual unease—not indiscriminate clutter or darkness.

### Art direction

- **Architecture:** asymmetrical Victorian massing, steep multi-gabled roof forms, deep window reveals, a legible entrance porch, substantial foundation, layered fascia, restrained ornamental trim, and believable side/rear elevations.
- **Materials:** aged painted timber, smoke-darkened plaster, worn oak, tarnished brass, damp stone, faded wallpaper, and selective water damage. Use a small, consistent material family rather than many unrelated textures.
- **Palette:** soot charcoal, aged ivory, desaturated olive, tobacco brown, oxblood accents, and restrained cold moonlight. Warm amber is reserved for practical light sources and meaningful focal points.
- **Lighting:** readable warm pools near lamps and safe navigation landmarks; cooler moonlit edges and corridors; shadow pockets for suspense. Darkness must never hide essential navigation or interaction affordances.
- **Props:** fewer, stronger narrative props. Every hero prop should imply an owner, a time, and a reason for being there. Avoid filler clutter and repeated prop arrangements.
- **Horror language:** subtle environmental anomalies first—misaligned portraits, a chair facing the wrong way, a recently disturbed object, a light that should not be on—then stronger supernatural effects only when gameplay calls for them.
- **Player readability:** clear silhouettes, open travel lanes, visible prompts, and controlled contrast around usable objects.

### Room identity matrix

| Room | Visual identity | Storytelling anchor | Gameplay/readability rule |
|---|---|---|---|
| Foyer | Formal, imposing, once-grand entrance; aged stone/wood and a clear vertical focal point | Family portrait or damaged chandelier | Keep the entry-to-hall route wide and obvious |
| Living room | Heavy upholstery, dark timber, cold fireplace, dust and fabric wear | A seat or object arranged as if someone just left | Preserve a readable central circulation loop |
| Kitchen/dining | Functional, neglected domestic space; pale tile/aged cabinetry with tarnished metal | Meal interrupted, kettle, scattered papers or one broken chair | Keep island, counters, and door approach clear |
| Hallway | Narrower, colder, portrait rhythm and strong perspective | One portrait or wall detail subtly out of place | Avoid props intruding into the player capsule path |
| Bedroom | More intimate, faded textile palette and personal objects | Open drawer, personal keepsake, disturbed bedding | Keep wardrobe, trunk, and closet access independent |
| Utility/storage | Practical, cramped, rougher materials and low practical lighting | Maintenance notes or an abandoned tool setup | Maintain a clear aisle and readable interaction zones |

These are design targets, not claims that every listed prop currently exists.

## 5. Model-assisted design workflow

Use model reasoning as a design director and critic, not as a substitute for observing the Roblox world. Before building a room or façade, produce a short design brief containing:
1. Player-facing purpose and intended emotional beat.
2. Camera/viewpoint and composition target.
3. Primary, secondary, and background forms.
4. Material palette and lighting plan.
5. Hero prop and its environmental-storytelling logic.
6. Walkable clearance and interaction constraints.
7. Performance budget and collision policy.
8. Screenshot-based acceptance criteria.

Generate or compare materially different concept directions before choosing a final direction. Use reference images for mood and architectural language, but translate them into Roblox-scale geometry and material choices rather than copying a photograph literally.

### Plugin and skill application

- **Impeccable:** apply its audit-first, strong-point-of-view, bounded visual QA principles. Its core workflows target frontend/native interfaces, so do not pretend its browser-specific commands directly author Roblox 3D geometry. Apply the relevant craft, critique, hierarchy, clarity, and finish principles to the world and its UI.
- **Taste:** use its brief-first design read, anti-generic-design discipline, and visual variance/motion/density thinking as creative prompts. Its default scope is frontend design; adapt only the principles that transfer to 3D environment design.
- **Awesome DESIGN.md:** use the design-reference library as a source of visual-system thinking. Do not transplant web typography, card layouts, CSS tokens, or component systems into a Roblox manor. Extract only transferable ideas such as hierarchy, contrast, rhythm, material restraint, and consistency.
- **Andrej Karpathy guidelines:** keep changes surgical, state assumptions, avoid speculative abstractions, and define measurable success before editing.
- **Rust Studio Roblox MCP:** use the live Studio tools for Explorer/script inspection, Output capture, screenshots, controlled edits, Play testing, and save-state verification. The Studio scene—not a generated mockup—is the source of truth.
- **Deep Research:** use external research for architectural references, horror-level design principles, and evidence-backed design choices. Research findings inform the plan; they do not replace direct Studio inspection.

## 6. Staged implementation plan

### Stage 0 — Establish a trusted baseline

- Confirm the active Studio process, place identity, file path, DataModel, and current save state.
- Confirm Git branch is `True-Mergeable67` and inspect working-tree/source sync status.
- Capture the current exterior and every room from consistent player-height viewpoints.
- Capture full Output errors and warnings with stack traces.
- Record baseline instance counts, scripts, room/door/prompt counts, and performance observations.

**Gate:** No editing until the intended place and source baseline are unambiguous.

### Stage 1 — Reproduce and isolate bugs

- Reproduce spawn, route, collision, door, closet, and flashlight issues individually.
- Attribute each Output message to a script and determine whether it is Studio/plugin noise or Project Phantom runtime behavior.
- Write or extend a focused acceptance test before changing behavior.
- Fix only the proven root cause; do not bundle unrelated cleanup.

**Gate:** Each reported blocker has a reproduction, a narrow fix, and a passing regression test.

### Stage 2 — Spatial and architectural corrections

- Correct player-scale clearances, doorway approaches, pivots, floor contact, and collision settings.
- Refine exterior massing only after the footprint and structural constraints are understood.
- Add architectural depth where it improves silhouette and scale; avoid decorative spam.
- Keep all new decorative geometry non-blocking unless it is intentionally structural.

**Gate:** All six rooms remain reachable; door and closet interactions work; no new collision blockers; exterior reads coherently from all four sides.

### Stage 3 — Art direction and room-by-room dressing

- Lock the palette, material family, trim language, and prop scale.
- Build and review one representative room as a quality benchmark before dressing all rooms.
- Give each room one dominant focal point, one secondary story beat, and supporting details.
- Use authored meshes/models where they materially improve silhouette; do not use complex geometry for details that are invisible at player scale.

**Gate:** Room identities are distinct but belong to one house; no obvious overlaps, floating props, repeated filler clusters, or blocked routes.

### Stage 4 — Lighting, effects, and sound staging

- Establish global exposure/ambient baseline before placing local lights.
- Use practical warm sources and cool environmental fill with intentional contrast.
- Add flicker, dust, fog, particles, or subtle environmental motion only when they reinforce a specific beat.
- Keep effects bounded and avoid constant motion/noise that reduces readability or performance.

**Gate:** Every room is navigable; prompts and evidence remain readable; horror mood is present without hiding essential information.

### Stage 5 — Full QA and handoff

- Run edit-mode acceptance tests and Play-mode traversal/interaction tests.
- Inspect the complete house from exterior elevations and all room viewpoints.
- Review Output for new project-owned errors and warnings.
- Measure performance on target hardware, including mobile if that is a supported target.
- Save a recoverable place backup, verify Studio reports no unsaved changes, and commit the source/docs to the approved branch.
- Update the project memo and cross out completed or obsolete tasks only after verification.

**Gate:** No unresolved P0/P1 defects, no new project-owned runtime errors, all critical interactions pass, and the user accepts the visuals.

## 7. Non-negotiable build safeguards

1. **One bounded change set at a time.** Do not run large blind builder passes across the whole house.
2. **Inspect before and after.** Capture screenshots and structural evidence for each pass.
3. **No blind duplication.** Check existing instances and target paths before creating folders, parts, scripts, or effects.
4. **Use stable pivots and references.** Avoid guessed world coordinates for interactive assemblies; derive positions from model pivots/attachments where possible.
5. **Separate decorative and gameplay geometry.** Decorative parts should not accidentally block, trigger, or obscure interactions.
6. **Make changes reversible.** Use named undo labels, backups, and small commits.
7. **Never trust counts alone.** Part counts and automated assertions cannot certify visual quality.
8. **No false green status.** If a test was not run, mark it not run. If a warning is unattributed, mark it unresolved.
9. **Stop on identity or sync mismatch.** Do not save to an uncertain Studio session or commit a source snapshot that does not match the intended branch.
10. **No Phase 3 ghost work** until the house passes the visual and functional acceptance gates and receives user approval.

## 8. Acceptance checklist

### Source and session
- [x] Correct Studio session and place identity confirmed.
- [x] Correct Git branch: `True-Mergeable67`.
- [ ] Source sync and saved-place identity verified.
- [x] Before screenshots and baseline Output captured.

### Functionality
- [ ] Spawn position and facing are correct.
- [ ] Spawn-to-foyer and all six room routes pass.
- [ ] All doors open/close around correct pivots.
- [ ] Closet hide/exit restores player state correctly.
- [ ] Flashlight pickup and beam work.
- [ ] Prompts are reachable and readable.
- [ ] No new Project Phantom errors or warnings.

### Visual quality
- [ ] Exterior silhouette reads from front, rear, left, and right.
- [ ] Each room has a clear visual identity and focal point.
- [ ] Materials share one coherent aged-manor language.
- [ ] Props sit correctly and do not overlap or float.
- [ ] Lighting supports mood and navigation simultaneously.
- [ ] Environmental storytelling is deliberate, not cluttered.
- [ ] Screenshots have been reviewed at player height.

### Performance and delivery
- [ ] Target-device performance checked.
- [ ] No unnecessary collision/query/touch work on decorative props.
- [x] Pre-edit and post-edit recovery copies saved and verified.
- [ ] Studio reports no unsaved changes.
- [x] Memo, build README, and acceptance docs updated.
- [x] Commit exists on `True-Mergeable67` and branch tip is verified.
- [ ] User has reviewed and accepted the result.

## 9. Research references

- [Haunted Houses: How Victorian Homes Became the Default for Ghosts & Ghouls](https://thesquarephx.org/blog/haunted-houses/) — architectural cues such as steep gables, ornament, asymmetry, and imposing massing.
- [Phasmophobia: Level Designs](https://www.patchworkfez.co.uk/portfolio/phasmophobia-level-designs/) — room identity, hiding spaces, and navigability as horror-level design concerns.
- [Environmental Storytelling in Horror Game Design](https://altheragames.com/en/blog/environmental-storytelling-horror-games) — focused prop storytelling and lighting/color temperature as narrative direction.
- [Roblox Studio Live agent guide](https://github.com/gurmyd/roblox-studio-live/blob/main/docs/agent-guide.md) — examples of path-based interaction validation and the distinction between temporary Play DataModel edits and saved Edit DataModel changes.

## 10. Current status

- [x] Research summary and staged plan written.
- [x] Scope restricted to `True-Mergeable67`.
- [x] Fresh live baseline captured: place 100609045865870, File Sync attached, zero file/place differences, pre-edit backup saved.
- [x] Stage 1 initial defect classification: no Blackthorn/Project Phantom source errors surfaced; Studio plugin updater/connection errors and Roblox CoreScript startup timeouts are external to the project scripts and remain unresolved.
- [ ] Stage 1 full bug isolation/fixes (external Studio/CoreScript startup issue still blocks clean Play verification).
- [ ] Stage 2 architectural silhouette and spatial correction pass beyond the existing HouseDesign-10 structure.
- [x] Stage 3 first authored model slice: five room-vignette Models / 81 anchored non-interactive parts; builder and acceptance source updated.
- [ ] Stage 3 remaining hall/utility composition review, prop scale refinement, and user visual acceptance.
- [x] Stage 4 first global dusk-lighting tune applied and wired into the refinement builder pass; four dynamic lights retained.
- [x] Edit-mode house acceptance passed after the new vignette assertions: six rooms, five doors, seven prompts, 358 art parts, 320 refinement parts, five models, 81 vignette parts.
- [ ] Stage 5 Play traversal/interaction verification (CoreScripts timed out during startup), target-device performance review, and final saved-place verification.
- [ ] Final visual acceptance by the user.

**Important:** this is a partial live implementation, not a completed house acceptance. The active cloud place was not published or overwritten; Studio still reports unsaved changes. A pre-edit backup exists. Play-mode CoreScript startup errors remain visible and unmodified. Mobile readiness and Phase 3 are not approved.
