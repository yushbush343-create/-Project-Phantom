import assert from 'node:assert/strict';
import * as THREE from 'three';
import { EQUIPMENT_BAYS, createEquipmentStation } from '../src/world/EquipmentStation.js';

const starterIds = [
  'emf-reader', 'uv-light', 'thermometer', 'motion-sensor', 'spirit-box',
  'flashlight', 'laser-projector', 'writing-book', 'video-camera'
];
const paidIds = ['rf-detector', 'residue-sampler', 'backpack'];

assert.equal(EQUIPMENT_BAYS.length, 12, 'station reserves twelve individual equipment bays');
assert.deepEqual(EQUIPMENT_BAYS.filter(bay => bay.starter).map(bay => bay.id).sort(), [...starterIds].sort(), 'all nine starter tools have dedicated bays');
assert.deepEqual(EQUIPMENT_BAYS.filter(bay => !bay.starter).map(bay => bay.id).sort(), [...paidIds].sort(), 'three paid items have reserved bays');
assert.equal(new Set(EQUIPMENT_BAYS.map(bay => bay.id)).size, 12, 'every bay has a unique item id');
assert.ok(EQUIPMENT_BAYS.every(bay => ['instruments', 'recording'].includes(bay.wall)), 'each bay belongs to one of the two walls');

const houseGroup = new THREE.Group();
const flashlightPickup = new THREE.Group();
flashlightPickup.add(new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.6)));
flashlightPickup.userData = { interactionType: 'flashlight', itemId: 'flashlight' };
const station = createEquipmentStation({ houseGroup, flashlightPickup });

assert.equal(station.pickups.length, 12, 'all twelve pickups are returned to the interaction list');
assert.equal(station.colliders.length, 2, 'both equipment walls provide player collision bounds');
assert.ok(station.colliders.every(([minX,maxX]) => maxX < -1.5 || minX > 1.5), 'equipment wall collision stays outside the central doorway route');
assert.ok(station.colliders.every(([minX,maxX,minZ,maxZ]) => (maxX < 0 || minX > 0) && minZ < 8.1 && maxZ > 8.1), 'side-wall collision spans the station area without blocking the doorway');
assert.ok(station.pickups.every(item => Math.abs(item.position.x) > 5.4 && Math.abs(item.position.x) < 5.9), 'pickup models sit in front of the wall panels, facing the yard');
assert.ok(station.pickups.every(item => Math.abs(Math.abs(item.rotation.y) - Math.PI/2) < 1e-6), 'equipment models face inward from both side walls');
assert.equal(station.group.parent, houseGroup, 'wall structure is attached to the house group');
assert.equal(flashlightPickup.parent, houseGroup, 'existing flashlight pickup remains a direct house child for world-space dropping');
assert.equal(station.pickups.find(item => item.userData.itemId === 'flashlight'), flashlightPickup, 'existing flashlight pickup is reused');
assert.ok(station.pickups.every(item => item.userData.interactionType === 'equipment'), 'all station items use the equipment interaction path');
assert.ok(station.pickups.every(item => item.userData.spawnPosition instanceof THREE.Vector3), 'every pickup stores its original bay position');
assert.ok(station.pickups.every(item => {
 const tool=item.getObjectByName('PickupToolModel');
 return tool?.children.some(mesh=>mesh.isMesh&&mesh.visible&&mesh.geometry.attributes.position.count>0);
}), 'all twelve bays have a real, nonempty tool passed to first-person art');
assert.equal(houseGroup.children.filter(child => child.isLight).length, 0, 'station adds no dynamic lights');

station.setRunPurchases([]);
assert.ok(station.pickups.filter(item => starterIds.includes(item.userData.itemId)).every(item => item.visible), 'all starter items are visible by default');
assert.ok(station.pickups.filter(item => paidIds.includes(item.userData.itemId)).every(item => !item.visible), 'paid bays stay hidden until purchased');
station.pickups.find(item => item.userData.itemId === 'emf-reader').visible = false;
station.setRunPurchases(['backpack', 'rf-detector']);
assert.equal(station.pickups.find(item => item.userData.itemId === 'backpack').visible, true, 'purchased backpack appears at its reserved bay');
assert.equal(station.pickups.find(item => item.userData.itemId === 'rf-detector').visible, true, 'purchased specialist tool appears at its reserved bay');
assert.equal(station.pickups.find(item => item.userData.itemId === 'residue-sampler').visible, false, 'unbought specialist tool stays hidden');
assert.equal(station.pickups.find(item => item.userData.itemId === 'emf-reader').visible, true, 'run refresh restores collected starter items');
console.log('PASS: two equipment walls, nine starter bays, three purchase-only bays, flashlight reuse, and run visibility');
