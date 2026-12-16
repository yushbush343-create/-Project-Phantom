import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await b.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const result=await p.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   a.setProfile('echo');a.reset();
   const radius=a.tuning.searchSweepRadius;
   let origin=null;
   for(let z=-12;z<5&&!origin;z+=.2) for(let x=-6;x<6&&!origin;x+=.2) {
      const from={x,z}, inward={x:x+(x>0?-radius:radius),z};
      if(!a.isBlocked(x,z)&&!a.navigator.clearSegment(from,inward)&&
         a.navigator.clearSegment(from,{x,z:z+radius})) origin=from;
   }
   if(!origin) throw new Error('Expected an actual Blackthorn wall beside a clear route');
   a.group.position.set(origin.x,0,origin.z);a.lastKnownPosition=a.group.position.clone();
   a.setState('hunt');a.setState('search');
   const localEchoSweep=!!a.searchSweepTarget&&a.navigator.clearSegment(origin,a.searchSweepTarget);
   const invisibleSearch=!a.group.visible;
   a.setProfile('wraith');a.reset();a.setState('patrol');
   a.group.position.set(0,0,4);g.camera.position.set(0,1.65,12);
   const source=a.group.position.clone();
   a.hear(source,6);a.update(.05);
   for(let i=0;i<12;i++){a.hear(source,6);a.update(.2);}
   const letsLocalSoundExpire=a.state==='patrol';
   a.hear(source,6);a.update(.05);
   const newSound=source.clone().add({x:1.5,y:0,z:0});
   a.hear(newSound,6);
   const retargetsDistinctSound=a.noiseTarget?.distanceTo(newSound)<.01;
   return {localEchoSweep,invisibleSearch,letsLocalSoundExpire,retargetsDistinctSound};
 });
 assert.deepEqual(result,{localEchoSweep:true,invisibleSearch:true,letsLocalSoundExpire:true,retargetsDistinctSound:true});
 console.log('PASS: Echo searches a reachable local stretch; Wraith finishes repeated sound and still retargets distinct noise');
}finally{await b.close();}
