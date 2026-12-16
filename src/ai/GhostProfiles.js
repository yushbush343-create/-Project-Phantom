// Small, bounded differences keep every encounter fair: all profiles obey the
// same walls, line-of-sight rules, indoor boundary and cooldown safety window.
export const BASE_TUNING = Object.freeze({
  manifestDelay: 18, detectionRange: 7.2, investigateRange: 6.4, sightRange: 8.5,
  patrolSpeed: .78, investigateSpeed: 1.05, huntSpeed: 1.9,
  sightGrace: 1.5, searchDuration: 6, cooldownDuration: 10, replanInterval: .75,
  hearingMultiplier: 1, huntAcceleration: 0, huntAccelerationTime: 1.2, huntAccelerationDecay: 1.8,
  firstHuntWarning: 0, investigateLinger: .35, searchSweepRadius: 0, searchSweepDelay: 1.8
});

export const GHOST_PROFILES = Object.freeze({
  revenant: {
    tuning: { huntSpeed: 2.1, huntAcceleration: .9, huntAccelerationTime: 1.15 },
    appearance: { width: 1.13, hoodWidth: 1.08, armLength: .93, robe: 0x302725, hood: 0x302927, arm: 0x382c2a, face: 0x96867b, aura: 0x94776f, eyes: 0xdec0a1, halo: false }
  },
  wraith: {
    tuning: { hearingMultiplier: 1.35, investigateSpeed: 1.2, investigateLinger: 2.2 },
    appearance: { width: .83, hoodWidth: .92, armLength: 1.13, robe: 0x172d32, hood: 0x20383e, arm: 0x223b40, face: 0x87a9a8, aura: 0x76aeb4, eyes: 0xc8edec, halo: false }
  },
  echo: {
    tuning: { sightGrace: 2.1, searchDuration: 9, searchSweepRadius: 1.25, searchSweepDelay: 1.6 },
    appearance: { width: 1, hoodWidth: 1, armLength: 1, robe: 0x252831, hood: 0x30343e, arm: 0x333741, face: 0xa2a5b2, aura: 0x8d94b1, eyes: 0xd8deef, halo: true }
  },
  poltergeist: {
    tuning: { huntSpeed: 1.68, patrolSpeed: .94, sightGrace: 1.3 },
    appearance: { width: 1.22, hoodWidth: .90, armLength: 1.06, robe: 0x343238, hood: 0x403738, arm: 0x413737, face: 0xb6a18c, aura: 0x948377, eyes: 0xf1c694, halo: false }
  },
  ashen: {
    tuning: { patrolSpeed:.72, huntSpeed:1.81, detectionRange:4.65, investigateRange:4.3, hearingMultiplier:.88 },
    appearance: { width:1.05, hoodWidth:1.04, armLength:.98, robe:0x292624, hood:0x37312a, arm:0x42372d, face:0x8b6f58, aura:0x927159, eyes:0xf1ba78, halo:false }
  },
  mourner: {
    tuning: {patrolSpeed:.79, detectionRange:2.42, investigateRange:2.32, huntSpeed:1.77, hearingMultiplier:1.10},
    appearance: {width:.95, hoodWidth:1.07, armLength:1.14, robe:0x343038, hood:0x403742, arm:0x473d42, face:0xad9a92, aura:0x857786, eyes:0xe7d1d5, halo:false}
  },
  hollow: {
    tuning: {patrolSpeed:.83, detectionRange:2.94, investigateRange:2.65, huntSpeed:1.78, hearingMultiplier:.82, firstHuntWarning:1.32},
    appearance: {width:1.04, hoodWidth:1.04, armLength:1.13, robe:0x222126, hood:0x2d2a31, arm:0x3a3238, face:0x827681, aura:0x67586d, eyes:0xbca5bb, halo:false}
  },
  widow: {
    tuning: {patrolSpeed:.76, detectionRange:2.41, investigateRange:2.25, huntSpeed:1.81, hearingMultiplier:.77},
    appearance: {width:.91, hoodWidth:.94, armLength:1.15, robe:0x37302f, hood:0x47373b, arm:0x503943, face:0xb09a97, aura:0x90717b, eyes:0xe4bac9, halo:false}
  },
  undertaker: {
    tuning: {patrolSpeed:.81, detectionRange:2.42, investigateRange:2.36, huntSpeed:1.82, hearingMultiplier:.85},
    appearance: {width:1.13, hoodWidth:1.10, armLength:1.08, robe:0x2b2827, hood:0x373117, arm:0x443931, face:0xa29577, aura:0x7b7057, eyes:0xe4cba2, halo:false}
  },
  faceless: {
    tuning: {patrolSpeed:.92, detectionRange:2.62, investigateRange:2.4, huntSpeed:1.79, hearingMultiplier:.83, sightGrace:1.04},
    appearance: {width:.90, hoodWidth:1.07, armLength:1.05, robe:0x2d2935, hood:0x353041, arm:0x453a47, face:0xac9da4, aura:0x867189, eyes:0xb2a5a5, halo:false}
  },
  fever: {
    tuning: {patrolSpeed:.95, detectionRange:2.44, investigateRange:2.32, huntSpeed:1.87, hearingMultiplier:.87},
    appearance: {width:1.03, hoodWidth:.96, armLength:1.10, robe:0x342626, hood:0x3a2d29, arm:0x41322b, face:0xad8b7d, aura:0x90685b, eyes:0xeecbb6, halo:false}
  },
  scribe: {
    tuning: {patrolSpeed:.77, detectionRange:2.34, investigateRange:2.23, huntSpeed:1.79, hearingMultiplier:.80},
    appearance: {width:1.10, hoodWidth:.90, armLength:1.06, robe:0x332e29, hood:0x3d3631, arm:0x49423a, face:0xb3a28c, aura:0x85795d, eyes:0xeed9a6, halo:false}
  },
  bound: {
    tuning: {patrolSpeed:.82, detectionRange:2.4, investigateRange:2.28, huntSpeed:1.80, hearingMultiplier:.81},
    appearance: {width:1.05, hoodWidth:.93, armLength:.98, robe:0x2c2925, hood:0x373033, arm:0x40383a, face:0x91838a, aura:0x796573, eyes:0xebccd8, halo:false}
  },
  marrow: {
    tuning: {patrolSpeed:.91, detectionRange:3.26, investigateRange:3.08, huntSpeed:1.64, hearingMultiplier:.85},
    appearance: {width:.86, hoodWidth:.89, armLength:1.18, robe:0x2d2a25, hood:0x39352c, arm:0x473f34, face:0xa99d83, aura:0x8d8065, eyes:0xefddba, halo:false}
  },
  collector: {
    tuning: {patrolSpeed:.85, detectionRange:2.25, investigateRange:2.20, huntSpeed:1.83, hearingMultiplier:.86},
    appearance: {width:1.01, hoodWidth:1.03, armLength:1.18, robe:0x342d28, hood:0x3c342c, arm:0x463b31, face:0xa79b88, aura:0x8b796a, eyes:0xe8cfa6, halo:false}
  },
  wailer: {
    tuning: {patrolSpeed:.91, detectionRange:2.45, investigateRange:2.35, huntSpeed:1.84, hearingMultiplier:.84},
    appearance: {width:.94, hoodWidth:1.10, armLength:1.11, robe:0x312a35, hood:0x372e3d, arm:0x423743, face:0xa396a5, aura:0x8b778d, eyes:0xe3d0e6, halo:false}
  },
  drifter: {
    tuning: {patrolSpeed:1.03, detectionRange:2.35, investigateRange:2.35, huntSpeed:1.78, hearingMultiplier:.90},
    appearance: {width:.92, hoodWidth:.97, armLength:1.09, robe:0x27312f, hood:0x2d3835, arm:0x3a4743, face:0x8fa09c, aura:0x759690, eyes:0xcde3d9, halo:false}
  },
  lantern: {
    tuning: {patrolSpeed:.87, detectionRange:2.42, investigateRange:2.5, huntSpeed:1.87, hearingMultiplier:.81},
    appearance: {width:1.05, hoodWidth:1.08, armLength:1.02, robe:0x342b29, hood:0x3b2e2b, arm:0x433630, face:0x9c7d6a, aura:0x947963, eyes:0xf0c998, halo:false}
  },
  hush: {
    tuning: {patrolSpeed:.81, detectionRange:2.5, investigateRange:2.45, huntSpeed:1.80, hearingMultiplier:.82},
    appearance: {width:.88, hoodWidth:1.07, armLength:1.07, robe:0x272a34, hood:0x2a2b35, arm:0x3b3b47, face:0x8a8991, aura:0x777789, eyes:0xcfd5e1, halo:false}
  },
  rattler: {
    tuning: {patrolSpeed:1.03, detectionRange:2.40, investigateRange:2.65, huntSpeed:1.81, hearingMultiplier:.89},
    appearance: {width:1.04, hoodWidth:1.06, armLength:1.12, robe:0x292d2a, hood:0x31332b, arm:0x3b3b33, face:0x9b998b, aura:0x89907c, eyes:0xdde1bb, halo:false}
  },
  watcher: {
    tuning: {patrolSpeed:.89, detectionRange:2.15, investigateRange:2.4, huntSpeed:1.83, hearingMultiplier:.87},
    appearance: {width:.94, hoodWidth:.99, armLength:1.13, robe:0x283036, hood:0x263039, arm:0x36404a, face:0x879da9, aura:0x78929f, eyes:0xb8dce7, halo:false}
  },
  usher: {
    tuning: {patrolSpeed:.88, detectionRange:2.3, investigateRange:2.3, huntSpeed:1.82, hearingMultiplier:.83},
    appearance: {width:1.03, hoodWidth:.94, armLength:1.02, robe:0x24292c, hood:0x2b3032, arm:0x454143, face:0x9e9991, aura:0x7e8484, eyes:0xe0d1b6, halo:false}
  },
  grave: {
    tuning: {patrolSpeed:.77, detectionRange:2.55, investigateRange:2.55, huntSpeed:1.77, hearingMultiplier:.84},
    appearance: {width:1.16, hoodWidth:1.02, armLength:1.04, robe:0x312a25, hood:0x372e26, arm:0x453c35, face:0x97897a, aura:0x86776b, eyes:0xe3cbac, halo:false}
  },
  pale: {
    tuning: {patrolSpeed:.99, detectionRange:2.65, investigateRange:2.55, huntSpeed:1.72, sightGrace:1.36},
    appearance: {width:.84, hoodWidth:.90, armLength:1.10, robe:0x2b3032, hood:0x313638, arm:0x353d3d, face:0x9aa5a4, aura:0x809095, eyes:0xcfe2df, halo:false}
  },
  knocker: {
    tuning: {patrolSpeed:.79, detectionRange:2.9, investigateRange:2.75, huntSpeed:1.79, hearingMultiplier:.86},
    appearance: {width:.89, hoodWidth:.96, armLength:1.13, robe:0x262b25, hood:0x30352d, arm:0x373c31, face:0x8e9585, aura:0x7a836f, eyes:0xd6debf, halo:false}
  },
  bellman: {
    tuning: {patrolSpeed:.82, detectionRange:3.6, investigateRange:3.4, huntSpeed:1.78, hearingMultiplier:.88},
    appearance: {width:1.09, hoodWidth:1.03, armLength:1.07, robe:0x342e25, hood:0x363328, arm:0x494137, face:0x95826a, aura:0x8a7760, eyes:0xe4ca91, halo:false}
  },
  drowned: {
    tuning: {patrolSpeed:.78, detectionRange:3.8, investigateRange:3.6, huntSpeed:1.62, hearingMultiplier:.88, sightGrace:1.45},
    appearance: {width:1.03, hoodWidth:1.04, armLength:1.12, robe:0x1d3336, hood:0x263638, arm:0x263a3c, face:0x768d83, aura:0x698a83, eyes:0xc0d9c4, halo:false}
  },
  pilgrim: {
    tuning: {patrolSpeed:1.10, detectionRange:2.4, huntSpeed:1.75, sightGrace:1.4},
    appearance: {width:.98, hoodWidth:.96, armLength:1.04, robe:0x2e3026, hood:0x37382f, arm:0x414035, face:0x918a75, aura:0x777d61, eyes:0xdacfaa, halo:false}
  },
  lurker: {
    tuning: { patrolSpeed:.84, huntSpeed:1.73, detectionRange:2.25, sightGrace:1.35 },
    appearance: { width:.78, hoodWidth:1.02, armLength:1.21, robe:0x242932, hood:0x2c303b, arm:0x303642, face:0x778389, aura:0x637a80, eyes:0xc8d8c9, halo:false }
  },
  seamstress: {
    tuning: { patrolSpeed:.85, huntSpeed:1.74, detectionRange:5.85, investigateRange:5.3, sightGrace:1.28, hearingMultiplier:.9, firstHuntWarning:1.5 },
    appearance: { width:.91, hoodWidth:.86, armLength:1.12, robe:0x3b292d, hood:0x493437, arm:0x3c2b2c, face:0x9e837c, aura:0x967374, eyes:0xe6aaa1, halo:false }
  }
});
