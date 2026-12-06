import assert from 'node:assert/strict';
import { Inventory } from '../src/investigation/Inventory.js';

const inventory = new Inventory();
assert.equal(inventory.capacity, 4, 'standard inventory has four slots');
assert.equal(inventory.add('emf-reader').slot, 0, 'pickup fills the first free slot');
assert.equal(inventory.add('uv-light').slot, 1, 'next pickup fills the next free slot');
assert.equal(inventory.add('uv-light').reason, 'duplicate', 'the same tool cannot occupy two slots');
assert.equal(inventory.add('thermometer').slot, 2);
assert.equal(inventory.add('motion-sensor').slot, 3);
assert.equal(inventory.add('spirit-box').reason, 'full', 'fifth pickup is rejected at base capacity');
assert.equal(inventory.select(2), true, 'an occupied slot can be selected');
assert.equal(inventory.activeItem, 'thermometer');
assert.equal(inventory.drop(1), 'uv-light', 'dropping returns the removed item');
assert.equal(inventory.add('spirit-box').slot, 1, 'pickup reuses the first free slot');
assert.equal(inventory.drop(8), null, 'dropping an invalid slot is harmless');

const backpack = new Inventory({ backpack: true });
assert.equal(backpack.capacity, 8, 'temporary backpack adds exactly four slots');
for (const id of ['emf-reader','uv-light','thermometer','motion-sensor','spirit-box','flashlight','laser-projector','writing-book']) {
  assert.equal(backpack.add(id).ok, true, id + ' fits in backpack inventory');
}
assert.equal(backpack.add('video-camera').reason, 'full', 'ninth item is rejected at backpack capacity');
assert.equal(backpack.setBackpack(false), false, 'backpack cannot be removed while its extra slots are occupied');
backpack.reset();
assert.equal(backpack.capacity, 4, 'reset removes temporary backpack capacity');
assert.equal(backpack.count, 0, 'reset clears the investigation loadout');
assert.equal(backpack.activeItem, null, 'reset clears selected equipment');

console.log('PASS: four/eight-slot inventory, pickup, full-capacity rejection, selection, dropping, and run reset');
