import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { FootContacts } from '../src/ai/FootContacts.js';

const feet=new FootContacts(),dt=.025;
let x=0,z=0,yaw=Math.PI,strongDrive=0,strongBrake=0,duringTurn=0;
for(let i=0;i<125;i++){
  const yawRate=i>30&&i<52?-2.3:0;
  const speed=i<20?i*.115:i<75?2.18:i<90?(90-i)*.145:0;
  yaw+=yawRate*dt;x-=Math.sin(yaw)*speed*dt;z-=Math.cos(yaw)*speed*dt;
  feet.advance(dt,x,z,yaw,speed,yawRate);
  if(i<20)strongDrive=Math.max(strongDrive,feet.drive);
  if(i>=75)strongBrake=Math.max(strongBrake,feet.brake);
  if(yawRate&&feet.swing>=0) duringTurn++;
}
assert.ok(strongDrive>.25&&strongBrake>.30&&duringTurn>=12);
assert.equal(feet.swing,-1);

const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.55});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5301));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const out=await p.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI;g.stop();
  const root=a.group,kit=root.userData.intruderKit,ids=[];
  let opaque=true,grounded=true,hidden=true,detachedFromIdentity=true;
  for(let i=0;i<root.userData.construction.wardrobe.length;i++){
   a.setAppearance(i);const id=a.appearance.id;ids.push(id);
   a.setProfile(i%2?'revenant':'echo');detachedFromIdentity&&=id===a.appearance.id;
   a.setState('hunt');a.updateGhostVisuals(.04,0,0);
   opaque&&=!root.userData.parts.robe.material.transparent&&!root.userData.parts.head.visible&&
    [kit.flap,kit.grille,kit.visor,...kit.variants].filter(x=>x.visible).length===1&&!root.userData.air.visible&&!root.userData.entranceFX.visible;
   grounded&&=root.userData.walkRig.legs.every(l=>l.foot.visible);
   a.setState('search');a.updateGhostVisuals(.04,0,0);
   hidden&&=!root.visible;
  }
  return {opaque,grounded,hidden,detachedFromIdentity,ids:ids.length===14&&new Set(ids).size===ids.length};
 });
 assert.deepEqual(errors,[]);
 assert.ok(Object.values(out).every(Boolean),JSON.stringify(out));
 console.log('PASS opaque physical looks, all fourteen grounded, visual-only acceleration and braking',out);
}finally{await b.close();}
