# Blackthorn: visual improvement log

Scope: existing item art, ghost models and related VFX on Android/Web, starting from Whole House v32. Every pass was built into a separate bundle and reviewed against its immediate predecessor at 915×401 in Chromium. This sprint did not change the map, spawn rules, abilities, journal, equipment ownership, evidence or hitboxes. All models, shapes, lettering and textures in this sprint are original procedural assets.

| Pass | Equipment / world items | Ghosts |
| --- | --- | --- |
| 01 | Twelve distinct physical housings; the torch gets its own rack and hand model. | Cone placeholder replaced by torn cloth construction. Ten shared, per-case looks independently of identity. |
| 02 | Gripping rings, bezels, guards, physical controls, optical housings and reinforced cases. | Shoulder structure, lapels, wrinkled forearms, articulated hand silhouettes and mask brow. |
| 03 | Analog kit palette, ground-metal accents, coated shells and diffused lenses. | Vertex-shaded mantle folds and a sculpted angular jaw, shaded against the hood. |
| 04 | One atlas for twelve dedicated instrument faceplates and marks. | Look-specific garments: veils, collars, weights, layered tabs and torn cloth. |
| 05 | Reworked first-person silhouettes, strap and stitching, with equip settle and step motion. | Local motion across arms, hood and cloth over existing state timing; no changes to chase movement. |
| 06 | Analog pulses for real equip/scan/confirm events without manufacturing evidence. | Short, subtle shroud streaks only after the existing hunt state begins. |
| 07 | Distinct pulse shapes, a warmer shaft and a short UV beam with no new light source. | Hunt-only cold dust kept close to the existing figure. |
| 08 | Moved the held model clear of Run. Reworked dark, high-contrast rack labeling. | Recessed the mask into a deeper cowl, with more readable brow, face and cloth contrast. |
| 09 | Batched individual devices by material; dulled glare and trimmed performance-preset effects. | Reduced static garment submissions and disabled continuous dust on Performance. |
| 10 | Stamped faceplate details, clean labels clear of bay numbers, and correctly forward-facing held lamps. | Sharper mantle value hierarchy, more defined cowl and three patterned seam treatments. All ten looks separately reviewed. |

At the same camera poses, batching reduced sampled instrument rack scene submissions from 261 to 224 and recording rack submissions from 274 to 239 (Pass 08 to final). v32’s figures were 216 and 225; the added detail still costs a few more submissions than v32. Counts include the scene, not just gear, and are not frame-rate or native Android measurements.

The final review separately verifies: all twelve original rack positions and slot rules; the ghost look remains stable during a case and does not change when applying another behavior profile; no silhouette, dust or shroud is visible outside a hunt; and exactly one ordinary scanner confirmation still grants the matching evidence. Graphics Performance restrains the additional visual effects without changing sound, evidence or hunt tells.
