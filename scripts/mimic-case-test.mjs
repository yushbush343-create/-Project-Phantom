import assert from 'node:assert/strict';
import * as cases from '../src/investigation/CaseFiles.js';
import { JournalNotes } from '../src/investigation/JournalNotes.js';
import { EvidenceActivity } from '../src/investigation/EvidenceActivity.js';

const { ENTITIES, EVIDENCE, caseRoster, selectEntity, entityEligible, rollGhostCase } = cases;
const mimic = ENTITIES.find(e=>e.profile==='mimic');
assert.ok(mimic,'Mimic is in the standard case catalog');
const index = ENTITIES.indexOf(mimic);
const all = [...new Set(Object.values(EVIDENCE).map(e=>e.tool))];
const noRF = all.filter(x=>x!=='rf-detector');
assert.equal(caseRoster(2).some(row=>row.index===index), false);
assert.equal(entityEligible(mimic,noRF,3), false);
assert.equal(entityEligible(mimic,all,3), true);
assert.equal(selectEntity(-1,()=>.9999,noRF,3)<index,true);
assert.equal(selectEntity(-1,()=>.9999,all,3),index);

const expected = [
  ['revenant','whisper'], ['wraith','ultraviolet'],
  ['echo','writing'], ['poltergeist','grid']
];
for (const [[donor,key],i] of expected.map((entry,i)=>[entry,i])) {
  const result = rollGhostCase(mimic,()=> (i+.1)/4);
  assert.equal(result.behaviorProfile,donor);
  assert.equal(result.borrowedEvidence,key);
  assert.equal(ENTITIES.find(e=>e.profile===donor).evidence.includes(key),true);
  assert.deepEqual(result.signature,[...mimic.evidence,key]);
  assert.equal(new Set(result.signature).size,5);
  const log=new EvidenceActivity();
  const pos={x:1,z:3};
  for(const [,other] of expected.filter((_,n)=>n!==i)) {
    assert.equal(log.emit(pos,result.signature,EVIDENCE[other].trigger,EVIDENCE),null);
  }
  assert.equal(log.emit(pos,result.signature,EVIDENCE[key].trigger,EVIDENCE).key,key);
  assert.equal(log.emit(pos,result.signature,EVIDENCE[key].trigger,EVIDENCE),null);
  assert.equal(log.scan(pos,'flashlight',EVIDENCE).status,'wrong-tool');
  assert.equal(log.scan(pos,EVIDENCE[key].tool,EVIDENCE).status,'found');
  assert.equal(log.emit(pos,result.signature,EVIDENCE[key].trigger,EVIDENCE),null);
  log.clear();
  assert.equal(log.pendingCount,0);
}
const notes = new JournalNotes();
assert.equal(notes.assess(mimic,new Set(['static','grid'])).verifiedConflict,null);
assert.equal(notes.assess(mimic,new Set(['writing','ultraviolet'])).verifiedConflict,'ultraviolet');
assert.equal(notes.assess(mimic,new Set(['resonance'])).verifiedConflict,'resonance');
notes.cycle('writing');
notes.cycle('ultraviolet');
assert.equal(notes.assess(mimic,new Set()).noteConflict,'ultraviolet');
const original=ENTITIES.find(e=>e.profile==='revenant');
assert.deepEqual(rollGhostCase(original),{behaviorProfile:'revenant',borrowedEvidence:null,signature:original.evidence});
console.log('PASS: roster and rental gates, four disguises, one convincing false trace, and evidence deduction');
