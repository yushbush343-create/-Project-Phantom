const baseline = {scanNoise:5,flashlightDistance:22,contactSeconds:1.4};
export const FIELD_PERKS = Object.freeze([
  Object.freeze({...baseline,id:'none',name:'None',glyph:'◇',level:1,price:0,
    role:'Standard kit',description:'Run the case with your class and no active perk.'}),
  Object.freeze({...baseline,id:'quiet-scan',name:'Quiet Scan',glyph:'⌁',level:2,price:90,scanNoise:4,
    role:'Scanner noise',description:'Ghosts hear scans within 4 m instead of 5 m. Walking and interactions stay unchanged.'}),
  Object.freeze({...baseline,id:'long-beam',name:'Long Beam',glyph:'◈',level:3,price:135,flashlightDistance:25,
    role:'Flashlight reach',description:'Your flashlight reaches 25 m instead of 22 m. UV and evidence scans stay unchanged.'}),
  Object.freeze({...baseline,id:'steady-nerves',name:'Steady Nerves',glyph:'◉',level:4,price:180,contactSeconds:1.7,
    role:'Hunt survival',description:'You have 1.7 seconds instead of 1.4 to break close visual contact during a hunt.'})
]);
export const DEFAULT_FIELD_PERK = FIELD_PERKS[0];
export const findFieldPerk = id => FIELD_PERKS.find(entry=>entry.id===id);
export const fieldPerk = id => findFieldPerk(id) ?? DEFAULT_FIELD_PERK;
