import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
 await page.goto('http://127.0.0.1:'+(process.env.DRIFTER_TEST_PORT||5184));await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI,d=s.driftCold;
   g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();a.hasLineOfSight=()=>false;
   g.camera.position.set(.16,1.65,3.02);a.setState('patrol');
   const step=()=>{a.update(.05);s.update(.05);};
   for(let i=0;i<210&&!d.recordId;i++)step();
   const first=Boolean(d.recordId&&d.previous==='living'&&d.panes.living.visible&&!d.panes.study.visible);
   const id=d.recordId,arrival=d.room;
   const c=s.activity.records.find(r=>r.id===id);
   const countBefore=s.activity.records.filter(r=>r.key==='cold').length;
   for(let i=0;i<280&&d.previous!=='study';i++)step();
   const moved=Boolean(id&&d.recordId===id&&d.previous==='study'&&d.panes.study.visible&&!d.panes.living.visible);
   const notLedger=s.coldSpot.recordId===null&&!s.coldSpot.pane.visible;
   const q=d.refreshAnchor().clone();
   g.camera.position.set(q.x+1.4,1.65,q.z);
   s.activeTool='thermometer';s.scan();const wall=!!c&&!c.consumed;
   g.camera.position.set(q.x-1.10,1.65,q.z-.10);
   s.activeTool='uv-light';s.scan();const wrong=!!c&&!c.consumed;
   s.activeTool='thermometer';s.scan();s.scan();
   const one=!!c&&c.consumed&&s.found.has('cold')&&countBefore===1&&s.activity.records.filter(r=>r.key==='cold').length===1;
   const stayedInvisible=!a.group.visible;
   const detail={arrival,room:d.room,previous:d.previous,where:a.group.position.toArray(),
      route:a.waypoints.map(p=>[p.x,p.z,a.isBlocked(p.x,p.z)]),point:q.toArray()};
   s.finish('wrong');s.reset();
   const reset=d.recordId===null&&!d.panes.living.visible&&!d.panes.study.visible&&!s.found.size&&!s.activity.records.length;
   return {checks:{first,moved,notLedger,wall,wrong,one,stayedInvisible,reset},detail};
 },ENTITIES.findIndex(e=>e.profile==='drifter'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 assert.deepEqual(errors,[]);
 console.log('PASS: real two-room departures, clue follows old rooms, occlusion, one credit and replay',result.checks);
}finally{await browser.close();}
