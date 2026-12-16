import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5181));await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:22000});await page.locator('#begin-case').tap({timeout:22000});
 const result=await page.evaluate(index=>{
  const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.rattleCascade;
  g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();
  const at=f.refreshAnchor().clone(),original=f.first.mesh.getWorldPosition(at.clone());
  g.camera.position.set(1.54,1.65,1.76);
  const picked=g.looseProps.interact(f.second).includes('CARRYING');
  g.camera.lookAt(.88,1.10,2.36);g.camera.updateMatrixWorld(true);
  const putDown=g.looseProps.drop();
  s.update(.05);
  const noPlayerEvidence=picked&&putDown&&!s.activity.records.length&&f.recordId===null;
  g.looseProps.reset();
  g.camera.position.set(.9,1.65,3.6);
  a.hasLineOfSight=()=>true;a.stateTime=18.17;a.entryGraceTime=5.6;a.update(.05);
  let twoStages=false;
  for(let n=0;n<115&&f.recordId===null;n++){
   g.looseProps.update(.05);a.update(.05);s.update(.05);
   if(f.firstJob&&!f.lastJob&&!s.activity.records.some(r=>r.key==='displaced'))twoStages=true;
  }
  const r=s.activity.records.find(x=>x.key==='displaced');
  const now=f.refreshAnchor().clone();
  const movedBoth=now.distanceTo(at)>.21&&f.first.mesh.getWorldPosition(at.clone()).distanceTo(original)>.21;
  const realClue=!!r&&r.id===f.recordId&&!s.displaced.active&&!a.group.visible&&!f.lastJob;
  g.camera.position.set(now.x,1.65,now.z+.71);
  s.activeTool='uv-light';s.scan();const wrong=!!r&&!r.consumed;
  s.activeTool='motion-sensor';s.scan();s.scan();
  const single=!!r&&r.consumed&&s.found.has('displaced')&&s.activity.records.filter(x=>x.key==='displaced').length===1;
  for(let i=0;i<160&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:.72});a.update(.05);s.update(.05);}
  const laterHunt=a.state==='hunt'&&a.group.visible;
  const detail={at:at.toArray(),now:now.toArray(),original:original.toArray(),picked,putDown,state:a.state,where:a.group.position.toArray()};
  s.finish('wrong');s.reset();
  const reset=!s.found.size&&!s.activity.records.length&&!f.lastJob&&!f.firstJob&&f.recordId===null&&f.refreshAnchor().distanceTo(at)<.02;
  return {checks:{noPlayerEvidence,twoStages,movedBoth,realClue,wrong,single,laterHunt,reset},detail};
 },ENTITIES.findIndex(e=>e.profile==='rattler'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 assert.deepEqual(errors,[]);
 console.log('PASS: genuine ordered two-prop movement, human action excluded, settled trace, ordinary hunt and reset',result.checks);
}finally{await browser.close();}
