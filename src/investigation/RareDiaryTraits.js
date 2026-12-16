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
