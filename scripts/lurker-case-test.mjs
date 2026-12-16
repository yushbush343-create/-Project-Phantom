import assert from 'node:assert/strict';
import { ENTITIES, entityEligible, evidenceVariants } from '../src/investigation/CaseFiles.js';
import { STARTER_TOOLS } from '../src/progression/Progression.js';
import { GHOST_PROFILES, BASE_TUNING } from '../src/ai/GhostProfiles.js';

const ghost = ENTITIES.find(({profile}) => profile === 'lurker');
assert.ok(ghost, 'Lurker is a regular Blackthorn case');
assert.equal(entityEligible(ghost, STARTER_TOOLS, 3), false);
assert.equal(entityEligible(ghost, STARTER_TOOLS, 4), true);
assert.deepEqual(ghost.evidence, ['displaced','whisper','resonance','writing','imprint']);
const signatures = ENTITIES.flatMap(evidenceVariants).map(keys => [...keys].sort().join(','));
assert.equal(new Set(signatures).size, signatures.length);
assert.equal(GHOST_PROFILES.lurker.tuning.cooldownDuration ?? BASE_TUNING.cooldownDuration, 10);
console.log('PASS: Lurker starter case, distinct evidence and standard cooldown');
