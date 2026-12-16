import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5180));
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI;
   g.stop();s.setEntity(index);s.rareDiary.start('watcher',()=>0);a.reset();
   const p=g.camera.position;
   p.set(.28,1.65,1.45);
   a.hasLineOfSight=()=>true;
   a.entryGraceTime=5.6;a.stateTime=18.15;a.update(.05);
   const start=a.group.position.clone();
   const step=()=>{a.update(.05);s.update(.05);};
   g.camera.lookAt(start.x,1.35,start.z);g.camera.updateMatrixWorld(true);
   g.flashlight.visible=false;
   for(let i=0;i<22;i++)step();
   const sideStep=(s.rareDiary.witnessed&1)!==0&&a.group.position.distanceTo(start)>.12&&!a.group.visible&&
     Math.hypot(a.group.position.x-p.x,a.group.position.z-p.z)>=Math.hypot(start.x-p.x,start.z-p.z)-.02;
   g.camera.lookAt(2*p.x-a.group.position.x,1.65,2*p.z-a.group.position.z);g.camera.updateMatrixWorld(true);g.flashlight.visible=true;
   const catchUpStart=a.group.position.clone();
   for(let i=0;i<5;i++)step();
   const quick=(s.rareDiary.witnessed&2)!==0&&a.watcherRarePace>0&&a.group.position.distanceTo(catchUpStart)>.14&&!a.group.visible;
   for(let i=0;i<74&&!s.activity.records.some(r=>r.reason==='watcher-breath');i++)step();
   const movesWhenUnseen=a.group.position.distanceTo(start)>.38&&!a.group.visible;
   const r=s.activity.records.find(r=>r.reason==='watcher-breath');
   const genuine=!!r&&r.key==='whisper';
   if(r){
     g.camera.position.set(r.x-.45,1.65,r.z+.58);
     g.camera.lookAt(r.x,1.35,r.z);
   }
   s.activeTool='uv-light';s.scan();
   const wrong=!!r&&!r.consumed;
   s.activeTool='spirit-box';s.scan();s.scan();
   const one=!!r&&r.consumed&&s.found.has('whisper')&&s.activity.records.filter(a=>a.key==='whisper').length===1;
   for(let i=0;i<155&&a.state!=='hunt';i++){
     const q=a.group.position;p.set(q.x,1.65,q.z+.68);step();
   }
   const laterHunt=a.state==='hunt'&&a.group.visible;
   const detail={start:start.toArray(),at:a.group.position.toArray(),blocked:a.isBlocked(start.x,start.z),
     records:s.activity.records.map(x=>x.reason)};
   s.finish('wrong');s.reset();
   const reset=!s.found.size&&!s.activity.records.length&&!a.group.visible;
   return {checks:{sideStep,quick,movesWhenUnseen,genuine,wrong,one,laterHunt,reset},detail};
 },ENTITIES.findIndex(e=>e.profile==='watcher'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 assert.deepEqual(errors,[]);
 console.log('PASS: Watcher true peripheral sidestep and quick look-away steps, one clue, hunt and replay',result.checks);
}finally{await browser.close();}
