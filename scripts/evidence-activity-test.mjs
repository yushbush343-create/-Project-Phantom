import assert from 'node:assert/strict';
import { EvidenceActivity } from '../src/investigation/EvidenceActivity.js';
import { EVIDENCE } from '../src/investigation/CaseFiles.js';

const catalog = EVIDENCE;

const triggerKeys = new Set();
for (const [key, evidence] of Object.entries(catalog)) {
  assert.ok(evidence.trigger, `${key} must declare its matching activity trigger`);
  assert.equal(triggerKeys.has(evidence.trigger), false, `${evidence.trigger} must identify one evidence type`);
  triggerKeys.add(evidence.trigger);
  const isolated = new EvidenceActivity();
  assert.equal(isolated.emit({ x: 0, z: 0 }, [key], evidence.trigger, catalog)?.key, key,
    `${key} must be emitted by its own trigger`);
}

const activity = new EvidenceActivity();
const signature = ['cold', 'resonance', 'displaced', 'whisper'];

const cold = activity.emit({ x: 1, z: 2 }, signature, 'state:patrol', catalog);
assert.equal(cold.key, 'cold', 'patrol transition can only create its matching evidence');
assert.equal(activity.emit({ x: 1, z: 2 }, signature, 'state:patrol', catalog), null,
  'repeated state notifications cannot duplicate a pending clue');
assert.equal(activity.emit({ x: 1, z: 2 }, signature, 'state:hunt', catalog).key, 'resonance');
assert.equal(activity.emit({ x: 2, z: 2 }, signature, 'movement', catalog).key, 'displaced');
assert.equal(activity.emit({ x: 3, z: 2 }, signature, 'state:investigate', catalog).key, 'whisper');

assert.equal(activity.emit({ x: 0, z: 0 }, signature, 'state:search', catalog), null,
  'an event cannot fabricate evidence absent from the active signature');
assert.equal(activity.emit({ x: 0, z: 0 }, signature, 'unmapped-event', catalog), null,
  'unknown activity cannot be converted into random evidence');

const wrongTool = activity.scan({ x: 1, z: 2 }, 'uv-light', catalog, 2);
assert.equal(wrongTool.status, 'wrong-tool', 'wrong equipment cannot confirm evidence');
assert.equal(activity.pendingCount, 4, 'a wrong tool does not consume the clue');

const outOfRange = activity.scan({ x: 5, z: 5 }, 'thermometer', catalog, 2);
assert.equal(outOfRange.status, 'none', 'activity cannot be scanned from too far away');

const confirmed = activity.scan({ x: 1, z: 2 }, 'thermometer', catalog, 2);
assert.equal(confirmed.status, 'found');
assert.equal(confirmed.key, 'cold');
assert.equal(activity.confirmedKeys.has('cold'), true);

const duplicate = activity.scan({ x: 1, z: 2 }, 'thermometer', catalog, 2);
assert.equal(duplicate.status, 'wrong-tool', 'the consumed clue is gone; a distinct nearby clue still needs its own tool');
assert.equal(activity.emit({ x: 1, z: 2 }, signature, 'state:patrol', catalog), null,
  'confirmed evidence cannot be emitted again');

const boundary = new EvidenceActivity();
boundary.emit({ x: 2.8, z: 0 }, ['cold'], 'state:patrol', catalog);
assert.equal(boundary.scan({ x: 0, z: 0 }, 'emf-reader', catalog, 2.8).status, 'wrong-tool',
  'A trace exactly at maximum range is detectable with the wrong tool');
assert.equal(boundary.scan({ x: 0, z: 0 }, 'thermometer', catalog, 2.8).status, 'found',
  'A trace exactly at maximum range can be confirmed');

const screened = new EvidenceActivity();
screened.emit({ x: 1, z: 0 }, ['displaced'], 'movement', catalog);
assert.equal(screened.scan({ x: 0, z: 0 }, 'motion-sensor', catalog, 2.8, () => false).status, 'none',
  'A blocked location cannot be confirmed through a wall');
assert.equal(screened.pendingCount, 1, 'A blocked scan does not consume the record');
assert.equal(screened.scan({ x: 0, z: 0 }, 'motion-sensor', catalog, 2.8, () => true).status, 'found',
  'Moving to an unobstructed location exposes the same record');

activity.clear();
assert.equal(activity.pendingCount, 0);
assert.equal(activity.confirmedKeys.size, 0);
assert.equal(activity.nextId, 1, 'reset restarts evidence record IDs');
console.log('PASS: event-specific evidence generation, signature filtering, range, tool validation, and reset');
