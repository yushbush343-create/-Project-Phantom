import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.55});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5296));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const out=await p.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI;g.stop();a.setAppearance(0);a.setState('hunt');
  const root=a.group, rig=root.userData.walkRig, probe=root.position.clone(),dt=.035;
  root.position.set(-.4,0,1.55);root.rotation.y=Math.PI;
  let maxSkate=0,skew=0,maxElbow=-1,minElbow=1,previousSupport=null,previousPlant=null,sameSide=0,minGround=10;
  for(let i=0;i<95;i++){
   const yawRate=i>25&&i<43?-2.1:0;root.rotation.y+=yawRate*dt;
   const speed=i<65?1.8:0;
   root.position.x-=Math.sin(root.rotation.y)*speed*dt;
   root.position.z-=Math.cos(root.rotation.y)*speed*dt;
   root.position.y=.047*Math.sin(i*.41);root.rotation.x=.105*Math.cos(i*.12);
   a.stateTime=.8+i*dt;
   a.updateGhostVisuals(dt,speed,yawRate);
   const elbow=root.userData.parts.armRig[0].elbow.rotation.x;
   maxElbow=Math.max(elbow,maxElbow);minElbow=Math.min(elbow,minElbow);
   const contact=a.footContacts, support=contact.support,f=contact.feet[support];
   rig.legs[support].foot.getWorldPosition(probe);
   if(contact.swing>=0){
    maxSkate=Math.max(maxSkate,Math.hypot(probe.x-f.x,probe.z-f.z));
    minGround=Math.min(minGround,probe.y);
    if(previousSupport===support){
     sameSide++;skew=Math.max(skew,Math.hypot(probe.x-previousPlant.x,probe.z-previousPlant.z));
    }
    previousSupport=support;previousPlant=probe.clone();
   }else previousSupport=null;
  }
  const stopped=a.footContacts.swing===-1;
  a.setAppearance(7);a.updateGhostVisuals(.04,0,0);
  const allGrounded=rig.legs.every(l=>l.foot.visible&&l.upper.visible&&l.lower.visible);
  a.setState('search');a.updateGhostVisuals(.04,0,0);
  return {maxSkate,skew,sameSide,minGround,elbowRange:maxElbow-minElbow,stopped,allGrounded,hidden:!root.visible};
 });
 assert.deepEqual(errors,[]);
 assert.ok(out.sameSide>20&&out.maxSkate<.0001&&out.skew<.0001&&out.minGround>.06,JSON.stringify(out));
 assert.ok(out.elbowRange>.35&&out.stopped&&out.allGrounded&&out.hidden,JSON.stringify(out));
 console.log('PASS actual rendered boot world transform, independent elbow, and grounded long-coat look',out);
}finally{await b.close();}
