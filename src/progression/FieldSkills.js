export const FIELD_SKILLS = Object.freeze([
  Object.freeze({id:'none',name:'None',glyph:'◇',role:'Standard kit',level:1,price:0,duration:0,
    description:'Run the case without an active skill.'}),
  Object.freeze({id:'focused-listening',name:'Focused Listening',glyph:'≋',role:'Listen for a disturbance',level:2,price:100,duration:12,
    description:'For 12 seconds, soften the ambient hum and make real ledger scrapes easier to hear. Once per case.'}),
  Object.freeze({id:'soft-touch',name:'Soft Touch',glyph:'⌁',role:'Quiet interaction',level:3,price:140,duration:8,
    description:'For 8 seconds, ghosts hear Interact from 4 m instead of 8 m. Walking and scans stay unchanged. Once per case.'})
]);
export const DEFAULT_FIELD_SKILL = FIELD_SKILLS[0];
export const findFieldSkill = id => FIELD_SKILLS.find(entry=>entry.id===id);
export const fieldSkill = id => findFieldSkill(id) ?? DEFAULT_FIELD_SKILL;
