import assert from 'node:assert/strict';
import { GridNavigator } from '../src/ai/GridNavigator.js';

// A wall with an opening at its far end: a direct chase would pass through it.
const blocked=(x,z)=>x < -5 || x > 5 || z < -5 || z > 5 || (x > -.35 && x < .35 && z > -4.4 && z < 2.4);
const navigator=new GridNavigator(blocked,{minX:-4.9,maxX:4.9,minZ:-4.9,maxZ:4.9,step:.35});
const start={x:-2,z:0}, target={x:2,z:0};
const path=navigator.findPath(start,target);
assert.ok(path.length>1,'route goes around the wall');
let point=start;
for(const next of path){assert.ok(navigator.clearSegment(point,next),'each segment avoids walls');point=next;}
assert.ok(Math.hypot(point.x-target.x,point.z-target.z)<.1,'route reaches the destination');
assert.deepEqual(navigator.findPath(start,target),path,'route is deterministic');
assert.deepEqual(navigator.findPath({x:-4,z:4},{x:-3,z:4}),[{x:-3,z:4}],'clear route uses a direct segment');
const sealed=new GridNavigator((x,z)=>x < -5 || x > 5 || z < -5 || z > 5 || (x > -.4 && x < .4),{minX:-4.9,maxX:4.9,minZ:-4.9,maxZ:4.9,step:.35});
assert.deepEqual(sealed.findPath(start,target),[],'unreachable destination never teleports through a sealed wall');
console.log('PASS: deterministic A* finds a collision-free route around a wall and rejects sealed routes');
