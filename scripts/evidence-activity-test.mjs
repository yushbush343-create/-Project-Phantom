import assert from 'node:assert/strict';
import { EvidenceActivity } from '../src/investigation/EvidenceActivity.js';

const catalog = {
  cold: { name: 'Cold Spot', tool: 'thermometer' },
  resonance: { name: 'Spirit Resonance', tool: 'emf-reader' }
};
const activity = new EvidenceActivity({ random: () => 0 });
const signature = ['cold', 'resonance'];

const first = activity.emit({ x: 1, z: 2 }, signature, 'patrol');
assert.equal(first.key, 'cold', 'activity creates evidence from the active entity signature');

const wrongTool = activity.scan({ x: 1, z: 2 }, 'uv-light', catalog, 2);
assert.equal(wrongTool.status, 'wrong-tool', 'wrong equipment cannot confirm evidence');
assert.equal(activity.pendingCount, 1, 'a wrong tool does not consume the clue');

const outOfRange = activity.scan({ x: 5, z: 5 }, 'thermometer', catalog, 2);
assert.equal(outOfRange.status, 'none', 'activity cannot be scanned from too far away');

const confirmed = activity.scan({ x: 1, z: 2 }, 'thermometer', catalog, 2);
assert.equal(confirmed.status, 'found');
assert.equal(confirmed.key, 'cold');
assert.equal(activity.confirmedKeys.has('cold'), true);

const duplicate = activity.scan({ x: 1, z: 2 }, 'thermometer', catalog, 2);
assert.equal(duplicate.status, 'none', 'confirmed activity cannot be recorded twice');

activity.emit({ x: -2, z: 3 }, signature, 'investigate');
assert.equal(activity.pendingCount, 1);
activity.clear();
assert.equal(activity.pendingCount, 0);
assert.equal(activity.confirmedKeys.size, 0);
console.log('PASS: activity-driven evidence generation, range, tool validation, and reset');
