import assert from 'node:assert/strict';
import { ENTITIES,EVIDENCE,caseRoster,entityEligible,evidenceVariants,rollGhostCase,selectEntity } from '../src/investigation/CaseFiles.js';
import { EvidenceActivity } from '../src/investigation/EvidenceActivity.js';
import { STARTER_TOOLS } from '../src/progression/Progression.js';
import { GHOST_PROFILES,BASE_TUNING } from '../src/ai/GhostProfiles.js';

const seam=ENTITIES.find(e=>e.profile==='seamstress');
assert.ok(seam,'Seamstress is a normal investigation ghost');
assert.equal(seam.minClearance,4);
assert.equal(entityEligible(seam,STARTER_TOOLS,3),false);
assert.equal(entityEligible(seam,STARTER_TOOLS,4),true);
assert.ok(!caseRoster(3).some(x=>x.entity===seam));
assert.equal(ENTITIES[selectEntity(-1,()=>.9999,STARTER_TOOLS,4)],seam);
assert.equal(EVIDENCE.thread.tool,'uv-light');
assert.equal(EVIDENCE.thread.trigger,'fabric-tension');
assert.equal(new Set(seam.evidence).size,5);
assert.ok(seam.evidence.includes('thread'));
assert.deepEqual(ENTITIES.filter(e=>evidenceVariants(e).some(s=>s.includes('thread'))),[seam]);
assert.equal(rollGhostCase(seam).behaviorProfile,'seamstress');
assert.equal(GHOST_PROFILES.seamstress.tuning.cooldownDuration??BASE_TUNING.cooldownDuration,10);
assert.ok(GHOST_PROFILES.seamstress.tuning.huntSpeed<BASE_TUNING.huntSpeed);
const activity=new EvidenceActivity();
activity.emit({x:.5,z:0},seam.evidence,'state:manifest',EVIDENCE);
activity.emit({x:1.5,z:0},seam.evidence,'fabric-tension',EVIDENCE);
assert.equal(activity.scan({x:0,z:0},'uv-light',EVIDENCE,2.6,()=>true,'thread').key,'thread',
  'an aimed visible thread clue wins over a closer anonymous UV reading');
assert.equal(activity.scan({x:0,z:0},'uv-light',EVIDENCE).key,'imprint');
console.log('PASS: normal clearance and starter instruments, unique Thread Imprint, unchanged recovery');
