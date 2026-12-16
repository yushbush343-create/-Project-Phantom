import assert from 'node:assert/strict';
import { ENTITIES, EVIDENCE, entityEligible, evidenceVariants, selectEntity } from '../src/investigation/CaseFiles.js';
import { STARTER_TOOLS, TOOL_CATALOG } from '../src/progression/Progression.js';

const fingerprints=new Map();
const equipment=new Set(TOOL_CATALOG.map(tool=>tool.id));
for(const entry of ENTITIES){
  const clearance=entry.minClearance??1;
  assert.equal(entityEligible(entry,null,clearance),true);
  assert.equal(entityEligible(entry,null,clearance-1),false);
  for(const signature of evidenceVariants(entry)){
    assert.equal(signature.length,5,entry.profile+' must have five readings');
    assert.equal(new Set(signature).size,signature.length,entry.profile+' repeats a reading');
    for(const key of signature)assert.ok(equipment.has(EVIDENCE[key]?.tool),entry.profile+' has an unavailable evidence instrument: '+key);
    const fingerprint=[...signature].sort().join('|');
    assert.ok(!fingerprints.has(fingerprint),entry.profile+' cannot be distinguished from '+fingerprints.get(fingerprint)+' by evidence');
    fingerprints.set(fingerprint,entry.profile);
  }
}

const starters=ENTITIES.map((entry,index)=>({entry,index})).filter(({entry})=>entityEligible(entry,STARTER_TOOLS,5));
const actual=starters.map((_,i)=>selectEntity(-1,()=>(i+.5)/starters.length,STARTER_TOOLS,5));
assert.deepEqual(actual,starters.map(({index})=>index),'all eligible starter profiles must be reachable');
assert.equal(actual.includes(ENTITIES.findIndex(e=>e.profile==='wailer')),false,'specialist case cannot roll without its rental');
assert.equal(actual.includes(ENTITIES.findIndex(e=>e.profile==='marrow')),true);
assert.equal(actual.includes(ENTITIES.findIndex(e=>e.profile==='bound')),true);

console.log('PASS: unique five-reading variants, valid instruments, clearance and ordinary starter-case eligibility');

const planned=[
  'revenant','wraith','echo','mourner','hollow','widow','bellman','drowned','ashen','lurker','pilgrim','knocker',
  'pale','seamstress','grave','usher','mimic','watcher','rattler','hush','lantern','drifter','wailer','collector',
  'marrow','bound','scribe','fever','faceless','undertaker'
];
assert.equal(planned.length,30);
assert.deepEqual(new Set(ENTITIES.map(e=>e.profile)),new Set([...planned,'poltergeist']));
assert.equal(ENTITIES.length,31);
console.log('PASS: all 30 named roadmap ghosts plus the existing Poltergeist, no replacements');
