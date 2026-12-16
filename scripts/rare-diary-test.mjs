import assert from 'node:assert/strict';
import { rollDiaryTraits, RareDiaryTraits, RARE_DIARY_TRAITS } from '../src/investigation/RareDiaryTraits.js';
import { GHOST_DIARY } from '../src/investigation/GhostDiaryData.js';
import { ENTITIES } from '../src/investigation/CaseFiles.js';
const counts=[0,0,0,0];
for(let i=0;i<100;i++) {
  const draw=(i+.5)/100;
  const values=[draw,i%2 ? .75 : .25];
  counts[rollDiaryTraits(()=>values.shift())]++;
}
assert.equal(counts[0],90);
assert.equal(counts[1]+counts[2],9);
assert.equal(counts[3],1);
assert.equal(rollDiaryTraits(()=>.01),1);
assert.equal(rollDiaryTraits(()=>.10),0);

let save;
const mock={getItem:()=>save,setItem:(_key,value)=>save=value};
const diary=new RareDiaryTraits(mock);
diary.start('echo',()=>0);
assert.equal(diary.active('echo',0),true);
assert.equal(diary.active('echo',1),true);
assert.equal(diary.active('wraith',0),false);
assert.equal(diary.witness('echo',1),true);
assert.equal(diary.witness('echo',1),false,'An observed behavior only queues once');
assert.deepEqual(diary.descriptions('echo'),[null,null],'Do not expose active case identity in the open journal');
assert.equal(diary.settle(),1);
assert.deepEqual(new RareDiaryTraits(mock).descriptions('echo'),[null,'After a failed hunt it can check both sides of its last sighting before leaving.']);
diary.start('wraith',()=>0);
diary.witness('wraith',0);
diary.start('unknown-profile',()=>0);
assert.equal(diary.settle(),0,'A new case cannot credit a previous case or unimplemented pair');
assert.deepEqual(diary.descriptions('wraith'),[null,null]);
const catalog=new Set(ENTITIES.map(e=>e.profile));
assert.deepEqual(new Set(Object.keys(GHOST_DIARY)),catalog);
assert.deepEqual(new Set(Object.keys(RARE_DIARY_TRAITS)),catalog,'Every playable ghost has both hidden behaviors');
assert.ok(Object.values(RARE_DIARY_TRAITS).every(traits=>traits.length===2&&traits.every(t=>t.trim())&&new Set(traits).size===2));
assert.ok(Object.values(GHOST_DIARY).every(e=>e.traits.length===3&&new Set(e.traits).size===3));
console.log('PASS: 31 profile data entries, rare-case distribution, identity secrecy, settled persistence and reset');
