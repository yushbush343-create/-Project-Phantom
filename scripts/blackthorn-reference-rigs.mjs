import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {GHOST_LOOKS} from '../src/ai/GhostLook.js';
import {REFERENCE_ORDER} from '../src/ai/ReferenceBodies.js';
assert.deepEqual(GHOST_LOOKS.map(x=>x.id),REFERENCE_ORDER);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.55});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5301));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const out=await p.evaluate(()=>{
  const game=projectPhantom,a=game.ghostAI;game.stop();
  const group=a.group,{torso,neck,parts,mournerStem,walkRig}=group.userData;const probes=[0,1].map(()=>group.position.clone());
  function sample(i){
   a.setState('search');a.setAppearance(i);a.setState('hunt');
   group.rotation.set(0,Math.PI,0);group.position.set(0,0,1.4);
   let handLow=100,handMax=0,maxMove=0,back=0,handTargets=0,hips=0;
   const dt=1/45;
   for(let t=0;t<108;t++){
    const speed=t<20||t>76?0:1.75;group.position.z+=dt*speed;
    const before=group.position.clone(),yaw=group.rotation.y;
    a.stateTime=t*dt;a.updateGhostVisuals(dt,speed,0);
    maxMove=Math.max(maxMove,before.distanceTo(group.position)+Math.abs(yaw-group.rotation.y));
    parts.armRig.forEach((j,k)=>j.hand.getWorldPosition(probes[k]));
    handLow=Math.min(handLow,...probes.map(v=>v.y));handMax=Math.max(handMax,...probes.map(v=>v.y));
    back=Math.max(back,torso.rotation.x);
    handTargets=Math.max(handTargets,a.bridgeContacts.landings);
    hips=torso.position.y;
   }
   const feet=walkRig.legs.filter(x=>x.foot.visible).length;
   a.setState('search');
   return {handLow,handMax,maxMove,back,handTargets,hips,feet,hidden:!group.visible};
  }
  const tall=sample(0),porcelain=sample(1),crawler=sample(2),veiled=sample(3),mourner=sample(4),sleepless=sample(7);
  return {tall,porcelain,crawler,veiled,mourner,sleepless,stem:mournerStem.visible};
 });
 assert.deepEqual(errors,[]);
 assert.ok(Object.values(out).filter(x=>typeof x==='object').every(x=>x.maxMove===0&&x.hidden));
 assert.ok(out.crawler.back>=1.36&&out.crawler.handLow<.19&&out.crawler.handTargets>=3,JSON.stringify(out));
 assert.ok(out.veiled.feet===0&&out.veiled.hips>.12&&out.crawler.feet===2,JSON.stringify(out));
 assert.ok(out.porcelain.hips<-.19&&out.porcelain.handLow>.035&&out.sleepless.handLow>.035&&out.sleepless.handLow<out.tall.handLow,JSON.stringify(out));
 console.log('PASS concept order, sustained crouch, inverted hands-and-boots rig, legless float and chase-root invariants',out);
}finally{await b.close();}
