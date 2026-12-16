import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5179));
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI,l=s.usherLatches;
   g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();a.hasLineOfSight=()=>true;
   g.camera.position.set(1.76,1.65,1.85);
   a.entryGraceTime=5.6;a.stateTime=18.15;a.update(.05);

   let firstOnly=false,best=[100,100],clear=[0,0];
   const start=a.group.position.clone();
   for(let i=0;i<395 && l.recordId===null;i++){
     a.update(.05);s.update(.05);
     for(let j=0;j<2;j++){
       const q=l.points[j];
       const d=Math.hypot(a.group.position.x-q.x,a.group.position.z-q.z);
       best[j]=Math.min(d,best[j]);
       const from=a.group.position.clone();from.y=q.y;
       if(d<1.75&&l.sightline.clear(from,q))clear[j]++;
     }
     firstOnly ||= l.next===1&&!s.activity.records.some(r=>r.key==='resonance');
   }
   const r=s.activity.records.find(r=>r.key==='resonance');
   const traveled=a.group.position.distanceTo(start);
   const invisible=!a.group.visible&&a.state==='patrol';
   const sequence=Boolean(r&&r.id===l.recordId&&traveled>1&&l.next===2);
   const q=l.anchor.clone();
   const lastAtFrame=Boolean(r&&Math.abs(r.x-q.x)<.01&&Math.abs(r.z-q.z)<.01);
   g.camera.position.set(q.x,1.65,q.z-1);
   s.activeTool='emf-reader';s.scan();const occluded=!!r&&!r.consumed;
   g.camera.position.set(q.x,1.65,q.z+1);
   s.activeTool='thermometer';s.scan();const wrong=!!r&&!r.consumed;
   s.activeTool='emf-reader';s.scan();s.scan();
   const single=!!r&&r.consumed&&s.found.has('resonance')&&s.activity.records.filter(r=>r.key==='resonance').length===1;
   for(let i=0;i<215&&a.state!=='hunt';i++){
     const p=a.group.position;
     g.camera.position.set(p.x,1.65,p.z+.76);a.update(.05);s.update(.05);
   }
   const huntVisible=a.state==='hunt'&&a.group.visible;
   const route=a.waypoints.map(p=>[...p.toArray(),a.isBlocked(p.x,p.z)]), point=l.points.map(p=>p.toArray());
   const where=a.group.position.toArray(),waypoint=a.waypoint,next=l.next;
   s.finish('wrong');s.reset();
   const reset=l.next===0&&l.recordId===null&&l.latches.every(x=>x.rotation.z===0)&&!s.activity.records.length;
   return {checks:{firstOnly,invisible,sequence,lastAtFrame,occluded,wrong,single,huntVisible,reset},
     detail:{start:start.toArray(),traveled,where,waypoint,next,route,point,best,clear}};
 },ENTITIES.findIndex(e=>e.profile==='usher'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 assert.deepEqual(errors,[]);
 console.log('PASS: real ordered latch path, second-frame resonance, wall, single credit and replay',result.checks);
}finally{await browser.close();}
