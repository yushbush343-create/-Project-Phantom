import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:800})));
 await page.goto('http://127.0.0.1:'+(process.env.HUSH_TEST_PORT||5182));await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI,h=s.hushZone;
   g.stop();
   s.progression.runPurchases=['rf-detector'];
   s.setEntity(index);s.rareDiary.enabled=0;a.reset();a.hasLineOfSight=()=>true;
   const p=g.camera.position;
   p.set(1.65,1.65,.31);
   const audio=s.audio, muted=s.muted, gainTargets=[]; s.muted=true;
   s.audio={context:{currentTime:0,state:'suspended'},ambientMix:{gain:{setTargetAtTime:v=>gainTargets.push(v)}}};
   a.entryGraceTime=5.6;a.stateTime=18.15;a.update(.05);
   const step=()=>{a.update(.05);s.update(.05);};
   let lifted=false;
   for(let i=0;i<90&&!h.recordId;i++){step();lifted ||= Math.abs(h.paper.rotation.z)>.005;}
   const r=s.activity.records.find(x=>x.reason==='room-hush'),moved=a.group.position.toArray();
   const early=Boolean(r&&r.key==='static'&&h.underHush&&!a.group.visible&&a.state==='patrol');
   const localAudio=gainTargets.includes(.13)&&!gainTargets.includes(0);
   p.set(-3.23,1.65,-4.7);s.update(.05);
   const leavesQuiet=!h.underHush&&gainTargets.at(-1)===1;
   const q=h.anchor;
   p.set(q.x,1.65,q.z+.89);
   s.activeTool='emf-reader';s.scan();
   const wrong=!!r&&!r.consumed;
   s.activeTool='rf-detector';s.scan();s.scan();
   const one=!!r&&r.consumed&&s.found.has('static')&&s.activity.records.filter(x=>x.key==='static').length===1;
   for(let i=0;i<190&&a.state!=='hunt';i++){
     const near=a.group.position;p.set(near.x,1.65,near.z+.7);step();
   }
   const later=a.state==='hunt'&&a.group.visible&&!h.underHush;
   s.audio=audio;s.muted=muted;
   s.finish('wrong');s.reset();
   const reset=!h.underHush&&!h.recordId&&h.paper.rotation.z===0&&!s.activity.records.length;
   return {checks:{early,localAudio,lifted,leavesQuiet,wrong,one,later,reset},detail:{moved,gainTargets}};
 },ENTITIES.findIndex(e=>e.profile==='hush'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 assert.deepEqual(errors,[]);
 console.log('PASS: localized ambient attenuation, visible tag, RF clue, later normal hunt and reset',result.checks);
}finally{await browser.close();}
