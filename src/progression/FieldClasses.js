export const STANDARD_SCAN_RANGE = 2.8;

const baseline = {footstepRadius:5.8,physicalRange:STANDARD_SCAN_RANGE,baseCapacity:4};
export const FIELD_CLASSES = Object.freeze([
  Object.freeze({...baseline,id:'investigator',name:'Field Investigator',glyph:'◇',level:1,price:0,
    role:'Standard kit',description:'Four slots, standard footsteps and normal scan range.'}),
  Object.freeze({...baseline,id:'scout',name:'Scout',glyph:'≋',level:2,price:120,footstepRadius:4.6,
    role:'Quiet approach',description:'Walking noise carries 4.6 m instead of 5.8 m. Interactions, scanning and ghost sight stay unchanged.'}),
  Object.freeze({...baseline,id:'analyst',name:'Analyst',glyph:'⌁',level:3,price:180,physicalRange:3.1,
    role:'Physical evidence',description:'Scan physical traces out to 3.1 m instead of 2.8 m. Correct tools, clear sightlines and other evidence ranges still apply.'}),
  Object.freeze({...baseline,id:'quartermaster',name:'Quartermaster',glyph:'▣',level:4,price:250,baseCapacity:5,
    role:'Extra carry',description:'Carry five tools instead of four. The optional Backpack still caps total capacity at eight.'})
]);

export const DEFAULT_FIELD_CLASS = FIELD_CLASSES[0];
export const findFieldClass = id => FIELD_CLASSES.find(entry=>entry.id===id);
export const fieldClass = id => findFieldClass(id) ?? DEFAULT_FIELD_CLASS;
