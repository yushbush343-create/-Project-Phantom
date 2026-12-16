import assert from 'node:assert/strict';
import {FootContacts} from '../src/ai/FootContacts.js';
import {ChaseMotion} from '../src/ai/ChaseMotion.js';

for (const interval of [1/20,1/30,1/60]){
 const feet=new FootContacts(), chase=new ChaseMotion();
 let x=0,z=0,yaw=0,steps=0,prev=0,maxLoad=0,maxTwist=0,maxHead=0,armAgreement=0,stopped;
 for(let time=0;time<6;time+=interval){
  const speed=time<.4?time*5:time<3.25?2:time<3.65?2*(3.65-time)/.4:0;
  const turn=time>1.6&&time<2.1?2.8:0;
  yaw+=turn*interval;
  x-=Math.sin(yaw)*speed*interval;z-=Math.cos(yaw)*speed*interval;
  feet.advance(interval,x,z,yaw,speed,turn);
  chase.advance(interval,speed,turn,feet);
  const pose=chase.pose('default',time,feet);
  maxTwist=Math.max(maxTwist,Math.abs(pose.twist));
  maxLoad=Math.max(maxLoad,pose.impact);
  maxHead=Math.max(maxHead,Math.abs(pose.headTurn));
  if(feet.landings!==prev){
   assert.notEqual(feet.support,stopped);
   stopped=feet.support;steps+=1;prev=feet.landings;
   assert.equal(feet.feet[feet.support].t,1);
  }
  if(feet.swing>=0&&feet.feet[feet.swing].t>.72&&speed>1.8){
   assert.ok(Math.sign(pose.swing)===(feet.swing===0?1:-1));
   armAgreement++;
  }
 }
 assert.ok(steps>=10&&steps<=14,steps);
 assert.ok(maxLoad>.26 && maxTwist>.1 && maxHead>.15 && armAgreement>7,JSON.stringify({maxLoad,maxTwist,maxHead,armAgreement,steps}));
 assert.ok(feet.swing===-1&&Math.abs(feet.pump)<.001&&feet.loading<.001&&Math.abs(chase.headTurn)<.001);
 console.log((1/interval)+' Hz: '+steps+' alternating plants; opposite arm, weight transfer, head lead and rest passed');
}
