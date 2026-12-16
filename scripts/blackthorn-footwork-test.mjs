import assert from 'node:assert/strict';
import {FootContacts} from '../src/ai/FootContacts.js';
const feet=new FootContacts(), dt=.025;
let x=0,z=0,yaw=Math.PI,lastSupport=null,lastPlant=null,heldFrames=0,lifted=0,heldThroughTurn=0;
for(let i=0;i<116;i++){
 const turning=i>=38&&i<61;
 const yawRate=turning?-2.15:0;
 yaw+=yawRate*dt;
 const speed=i<87?2.24:0;
 x-=Math.sin(yaw)*speed*dt;z-=Math.cos(yaw)*speed*dt;
 const result=feet.advance(dt,x,z,yaw,speed,yawRate);
 if(feet.swing>=0){
  const f=result[feet.support],plant=[f.x,f.y,f.z,f.yaw];
  if(lastSupport===feet.support){
   assert.deepEqual(plant,lastPlant,'Supporting boot must not move in world space');
   heldFrames++;
   if(turning)heldThroughTurn++;
  }
  lastSupport=feet.support;lastPlant=plant;
  if(result[feet.swing].y>.14)lifted++;
 } else lastSupport=null;
}
assert.ok(heldFrames>=30&&heldThroughTurn>=6&&lifted>=14,{heldFrames,heldThroughTurn,lifted});
const ended=feet.feet.map(f=>[f.x,f.y,f.z,f.yaw]);
for(let i=0;i<25;i++)feet.advance(dt,x,z,yaw,0,0);
assert.deepEqual(feet.feet.map(f=>[f.x,f.y,f.z,f.yaw]),ended,'No new steps after stopping');
assert.equal(feet.swing,-1);
console.log('PASS: true world-space foot contacts through a turn, swinging step clearance, and planted stop', {heldFrames,heldThroughTurn,lifted});
