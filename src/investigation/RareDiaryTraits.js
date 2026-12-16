// Keep these unlocked only after genuine observed events. Until a pair is
// implemented and tested, its profile has no rare roll and shows sealed lines.
export const RARE_DIARY_TRAITS = {
  revenant: [
    'If it saw you near a hiding place, it can check the entrance after losing sight. It cannot enter.',
    'A steady flashlight beam can break an active pursuit if it is still a few steps away.'
  ],
  wraith: [
    'Follows a dropped instrument to its landing spot, leaving other noises behind.',
    'If you stand still after attracting it, it can abandon the sound before reaching it.'
  ],
  mimic: [
    'After a chase ends, it can retrace a step before resuming the borrowed ghost’s search.',
    'Scanning the same borrowed trace again can make the instrument give one extra pulse without storing another clue.'
  ],
  poltergeist: [
    'Furniture it shoves can scrape part of the way back after the first movement.',
    'A loose object can be thrown a beat after an actual furniture shove.'
  ],
  watcher: [
    'If you hold it within your gaze, it can sidestep rather than advance, even without a flashlight.',
    'Looking sharply away after watching it can bring a couple of quick steps before it resumes its usual pace.'
  ],
  mourner: [
    'After answering two footsteps, it can echo the gap between those actual steps with a second breath.',
    'A new step near its old answer can draw it back to that spot, not to the new step.'
  ],
  hollow: [
    'When its hunt warning is broken, the room can stay muted for a short time without producing static.',
    'A steady RF sweep over its real after-warning trace can make the original static ring pulse.'
  ],
  widow: [
    'If you keep watching the empty threshold, the approaching footsteps can turn away from it.',
    'Moving sideways while aiming UV at the handprint can make its palm pull into a hooked smear.'
  ],
  undertaker: [
    'When it reaches a confirmed ledger, it can stop while the first stain spreads slowly across the page.',
    'After the residue is there, picking up and setting down the ledger can send the stain sliding to the edge.'
  ],
  faceless: [
    'After losing sight of you mid-chase, it can stop for a breath instead of immediately following your last position.',
    'Hold UV on its after-hunt streak and the scratches can fan apart. They still count as one reading.'
  ],
  scribe: [
    'Stay near its finished first page, without moving the register, and new tally marks can appear in the margin.',
    'After the Scribe revises a moved register, the new line can turn into mirror writing as you watch nearby.'
  ],
  bound: [
    'When it returns to a marked frame, the tag can pull taut as its footsteps stop for longer.',
    'An EMF pulse at close range after you confirm the frame can make its tag snap against the pull.'
  ],
  marrow: [
    'Seeing you again after a break in sight can bring on its warning clicks early, but the full warning still plays.',
    'A lunge that stalls against an obstacle can leave it recovering for longer.'
  ],
  collector: [
    'Sometimes it sorts the photograph before the other keepsake. The photograph still carries the UV trace.',
    'If a keepsake is moved after the pile is complete, it can put that object back without changing the reading.'
  ],
  rattler: [
    'The second object can wait until the first has fully settled before it skitters in answer.',
    'Picking up the first prop after the exchange can make the second skitter again, without creating another reading.'
  ],
  usher: [
    'After you pass its first latch, it can turn that latch back behind you. It never locks the doorway.',
    'The second latch can answer with a double clack when approached again. The reading stays on the same latch.'
  ],
  grave: [
    'Walking over its damp prints can make it inspect the place you crossed, not where you went after.',
    'An instrument left across the prints can turn its patrol aside along the dry edge of the foyer.'
  ],
  pale: [
    'The study toy can pause after its first roll, then turn onto a different line. Check where it finally stops.',
    'After the study toy has moved, setting it back down near the ghost can make it roll again without creating a second clue.'
  ],
  lantern: [
    'After one lamp settles, a second lamp can flare and drop dark. The second lamp leaves no new reading.',
    'A steady flashlight can hold it briefly beside the lamp it disturbed, before it resumes its route.'
  ],
  wailer: [
    'A shorter echo can follow the Wailer along the foyer after the first cry. It leaves no second stain.',
    'A Spirit Box pulse during the original cry can delay the Wailer’s approach without clearing its stain.'
  ],
  fever: [
    'A scan beside its rattling saucer can set off a short burst of faster clattering.',
    'If you stay still and quiet beside the agitated saucer, the fever can break for a moment without clearing its trace.'
  ],
  drifter: [
    'If you set down an instrument while it is roaming your room, it can leave for the other room.',
    'When it leaves the same room again, the old cold pane can clear and fog over a second time.'
  ],
  hush: [
    'One footstep in the quiet patch can be swallowed completely, so it cannot draw an investigation.',
    'If you step out while the room is still quiet, a breath follows from the edge before outside sound returns.'
  ],
  bellman: [
    'A distant bell can answer with all three notes in reverse order. The distant answer leaves no reading.',
    'Scanning with a Spirit Box beside the ringing bell can cut the chime short. The EMF trace remains.'
  ],
  drowned: [
    'A trail of wet drops can follow its patrol after it chills the washer. The drops dry quickly.',
    'After sprinting out of the laundry, it can briefly stumble on the dry side of the doorway.'
  ],
  seamstress: [
    'A curtain it has just drawn can snap slack and tighten again without a hand on it.',
    'Knocking down the tightened cloth can make the pull release. The same stitch remains on the cloth.'
  ],
  ashen: [
    'The kitchen lamp can go fully dark once, just after its usual flicker has settled.',
    'A steady flashlight can quiet a smouldering afterglow without erasing the scorch.'
  ],
  knocker: [
    'If you answer before its first call finishes, it can answer with a slower code. Wait for that code to finish.',
    'A correctly timed reply can be followed by a softer knock on the far side of the frame.'
  ],
  lurker: [
    'When you look past it without lighting it, it can close the distance in a short burst but stops short of contact.',
    'After retreating from a held flashlight, it can stay back briefly after the beam goes away.'
  ],
  pilgrim: [
    'If a stop on its circuit is blocked, it can skip to the next reachable stop instead of waiting at the obstruction.',
    'It sometimes makes an extra stop near the foyer and marks it with a deliberate heel tap.'
  ],
  echo: [
    'Sometimes repeats a footstep from a nearby passage after the original goes quiet.',
    'After a failed hunt it can check both sides of its last sighting before leaving.'
  ]
};

const STORAGE_KEY='phantom-diary-observed-v1';

export function rollDiaryTraits(random = Math.random) {
  const roll=random();
  if(roll < .01) return 3;
  if(roll < .10) return random()<.5 ? 1 : 2;
  return 0;
}

export class RareDiaryTraits {
  constructor(storage) {
    this.storage=storage;
    this.observed={};
    try {
      const saved=JSON.parse(storage?.getItem(STORAGE_KEY)||'{}');
      for(const key of Object.keys(RARE_DIARY_TRAITS)){
        if(Number.isInteger(saved?.[key]))this.observed[key]=saved[key]&3;
      }
    } catch {}
    this.start(null);
  }
  start(profile,random = Math.random) {
    this.profile=profile;
    this.enabled=Object.hasOwn(RARE_DIARY_TRAITS,profile)?rollDiaryTraits(random):0;
    this.witnessed=0;
  }
  active(profile,index){
    const bit=1<<index;
    return this.profile===profile&&(this.enabled&bit)!==0&&(this.witnessed&bit)===0;
  }
  witness(profile,index){
    if(!this.active(profile,index))return false;
    this.witnessed|=1<<index;
    return true;
  }
  settle(){
    if(!this.witnessed)return 0;
    const already=this.observed[this.profile]||0;
    const fresh=this.witnessed&~already;
    this.observed[this.profile]=already|this.witnessed;
    try{this.storage?.setItem(STORAGE_KEY,JSON.stringify(this.observed));}catch{}
    this.witnessed=0;
    return Number(Boolean(fresh&1))+Number(Boolean(fresh&2));
  }
  descriptions(profile){
    return (RARE_DIARY_TRAITS[profile]||[]).map((trait,i)=>(this.observed[profile]&(1<<i))?trait:null);
  }
}
