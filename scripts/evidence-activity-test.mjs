import assert from 'node:assert/strict';
import { EvidenceActivity } from '../src/investigation/EvidenceActivity.js';

const catalog = {
  cold: { name: 'Cold Spot', tool: 'thermometer', trigger: 'state:patrol' },
  imprint: { name: 'Residual Imprint', tool: 'uv-light', trigger: 'state:manifest' },
  resonance: { name: 'Spirit Resonance', tool: 'emf-reader', trigger: 'state:hunt' },
  displaced: { name: 'Displaced Objects', tool: 'motion-sensor', trigger: 'movement' },
  whisper: { name: 'Whispering', tool: 'spirit-box', trigger: 'state:investigate' },
  static: { name: 'Radio Static', tool: 'rf-detector', trigger: 'state:search' },
  ultraviolet: { name: 'Ultraviolet Trace', tool: 'uv-light', trigger: 'movement:trail' },
  writing: { name: 'Automatic Writing', tool: 'writing-book', trigger: 'writing-disturbance' },
  ectoplasm: { name: 'Spectral Residue', tool: 'residue-sampler', trigger: 'state:cooldown' }
};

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

activity.clear();
assert.equal(activity.pendingCount, 0);
assert.equal(activity.confirmedKeys.size, 0);
assert.equal(activity.nextId, 1, 'reset restarts evidence record IDs');
console.log('PASS: event-specific evidence generation, signature filtering, range, tool validation, and reset');
