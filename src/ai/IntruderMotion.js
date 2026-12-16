// Body proportions and motion belong only to the appearance. Never use this
// table for speed, pathing, evidence, hitboxes or ghost profile selection.
const baseBody={chest:1,shoulders:1,arms:1,armBulk:1,legs:1,hips:1,head:1};
const baseGait={cadence:1,span:1,lift:1,stance:1,limp:0,rise:1};
const basePose={lean:0,sway:1,twist:1,bob:1,arm:1,guard:1,wrist:0,roll:0,chin:0,
 headLock:.82,turnLag:20,tilt:.235,hold:.27,accent:0};
const style=(label,body={},gait={},pose={})=>Object.freeze({
 label,body:Object.freeze({...baseBody,...body}),gait:Object.freeze({...baseGait,...gait}),pose:Object.freeze({...basePose,...pose})
});
export const INTRUDER_MOTION=Object.freeze({
 shroud:style('Held stare'),
 small:style('Low, rapid steps',{chest:.91,shoulders:.82,arms:.87,armBulk:.84,legs:.83,hips:.92,head:1.08},
  {cadence:.78,span:.76,lift:1.07,stance:.91,rise:.66},{lean:-.19,sway:.59,arm:.79,guard:1.22,chin:.07,tilt:.19,hold:.17}),
 heavy:style('Held shoulder and late snap',{chest:1.04,shoulders:.94,arms:1.07,armBulk:.84,legs:.86,hips:.88,head:.89},
  {cadence:1.07,span:.94,lift:.97,stance:1.04,rise:.64,limp:-.23},
  {lean:-.09,sway:.75,twist:.86,bob:.77,arm:.74,guard:.85,roll:.094,chin:-.08,tilt:.26,hold:.38}),
 stoop:style('One dragging foot',{chest:.94,shoulders:1.02,arms:1.06,armBulk:1.02,legs:.96,hips:.98,head:.95},
  {cadence:1.10,span:1.03,lift:.83,stance:1.08,limp:.57,rise:.87},{lean:-.24,sway:1.07,twist:1.16,arm:.67,guard:.59,roll:.17,chin:-.055,wrist:.13,tilt:.29,hold:.24,accent:.08}),
 rainwatch:style('Long, tucked stride',{chest:.98,shoulders:1.10,arms:.96,armBulk:1.14,legs:1.10,hips:1.05,head:1.03},
  {cadence:1.19,span:1.03,lift:1.27,stance:1.02,rise:1.06},{lean:-.14,sway:.62,twist:1.13,arm:1.10,guard:.72,chin:-.13,tilt:.14,hold:.42}),
 cinder:style('Folded spine and quick catches',{chest:1.08,shoulders:.88,arms:1.04,armBulk:.72,legs:.78,hips:.87,head:.99},
  {cadence:1.07,span:.94,lift:.68,stance:1.27,rise:.37},{lean:-.03,sway:.35,twist:.37,bob:1.43,arm:.52,guard:1.22,wrist:.15,chin:.05,headLock:.65,turnLag:8,tilt:.17,hold:.58}),
 groundskeeper:style('Uneven shoulder roll',{chest:1.01,shoulders:1.06,arms:1.05,armBulk:1.09,legs:1.17,hips:1.05,head:.98},
  {cadence:1.02,span:.95,lift:.99,stance:1.21,limp:-.39,rise:1.04},{lean:-.10,sway:1.40,twist:1.29,arm:1.14,guard:.60,roll:-.11,wrist:-.08,chin:-.06,tilt:.24,hold:.30,accent:.10}),
 drifter:style('Long, narrow shuffle',{chest:1.11,shoulders:.87,arms:1.23,armBulk:.76,legs:.83,hips:.85,head:.88},
  {cadence:1.17,span:1.12,lift:.75,stance:.79,rise:.75},{lean:-.09,sway:.36,twist:.52,arm:.43,guard:.36,chin:-.11,wrist:.26,headLock:.91,tilt:.265,hold:.40}),
 'night-porter':style('Upright, almost no sway',{chest:1.08,shoulders:.96,arms:1.06,armBulk:.88,legs:.91,hips:.91,head:.89},
  {cadence:.93,span:.85,lift:.88,stance:.85,rise:.34},{lean:.11,sway:.27,twist:.46,bob:.43,arm:.49,guard:1.14,chin:.105,headLock:.96,turnLag:25,tilt:.13,hold:.67}),
 warped:style('Asymmetric lurch',{chest:1.01,shoulders:1.08,arms:1.07,armBulk:1.08,legs:1.04,hips:1.05,head:1.05},
  {cadence:1.06,span:1.00,lift:1.15,stance:1.12,limp:.43,rise:1.16},{lean:-.12,sway:1.25,twist:1.32,bob:1.30,arm:1.04,guard:.85,roll:-.11,chin:-.02,wrist:.14,headLock:.65,tilt:.32,hold:.21,accent:.17})
});
