import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';
const index=ENTITIES.findIndex(e=>e.profile==='seamstress');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.75});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  const tap=selector=>page.locator(selector).tap({timeout:8000});
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');
  await tap('#menu-play');await tap('#begin-case');
  // Controlled placement/identity for coverage. The trace itself must come from
  // real nearby ghost movement; nothing is granted to the evidence system.
  const pre=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.stop();g.camera.position.set(0,1.65,4.48);
    // Ordinary player interaction cannot mint this clue, nor can another actor.
    s.setEntity(3);
    const wrongEntity=s.emitThreadActivity(s.sewingThread.refreshAnchor().clone(),1);
    s.setEntity(index);s.rareDiary.enabled=0;a.reset();
    s.addEquipment('flashlight');s.addEquipment('uv-light');s.setTool('flashlight');
    const stages={wrongEntity:!!wrongEntity,hidden:!a.group.visible,before:s.sewingThread.recordId,
      start:a.group.position.toArray(),first:a.waypoints.every(p=>!a.isBlocked(p.x,p.z))};
    // Deterministic fixture time, not a natural run: run normal fixed-step
    // game updates on the real patrol so SwiftShader wall time cannot hide a regression.
    for(let i=0;i<1400&&s.sewingThread.age<.76&&s.phase==='playing';i++)g.update(.05);
    if(s.sewingThread.age<.76)throw new Error(JSON.stringify({elapsed:g.elapsed,state:a.state,phase:s.phase,position:a.group.position.toArray(),waypoint:a.waypoint,linger:s.sewingThread.linger}));
    return stages;
  },index);
  assert.deepEqual({...pre,start:undefined},{wrongEntity:false,hidden:true,before:null,first:true,start:undefined});
  await page.waitForFunction(()=>window.projectPhantom.session.sewingThread.age>=.76,null,{timeout:95000});
  const test=await page.evaluate(start=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,t=s.sewingThread;
    g.stop();
    const scanRecord=s.activity.records.find(r=>r.id===t.recordId);
    const inRange=[...a.group.position.toArray()].some((v,i)=>Math.abs(v-start[i])>.20);
    const hidden=!a.group.visible;
    const props=g.looseProps.props.find(p=>p.mesh===t.object);
    const anchor=t.refreshAnchor().clone();
    // A player on the opposite side of the external wall is within range
    // but cannot see the thread or scan it through the wall.
    g.camera.position.set(anchor.x+.82,1.65,anchor.z);
    g.camera.lookAt(anchor);g.camera.updateMatrixWorld(true);
    s.setTool('uv-light');t.update(0,s.activeTool);
    const blocked=!t.stitch.visible&&!t.canScan(scanRecord,g.camera.position,s.activeTool);
    s.scan();
    const wallDidNotConsume=!scanRecord.consumed;
    g.camera.position.set(anchor.x-1.79,1.65,anchor.z+.24);
    g.camera.lookAt(anchor);g.camera.updateMatrixWorld(true);
    s.setTool('flashlight');t.update(0,s.activeTool);s.scan();
    const normal=!t.stitch.visible&&!scanRecord.consumed;
    s.setTool('uv-light');t.update(0,s.activeTool);
    const uv=t.stitch.visible;
    const hangMoved=Math.abs(t.panels[0].rotation.z)>.08;
    g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.copy(anchor);
    g.hasFlashlight=true;
    g.flashlight.visible=true;g.updateEquipmentBearing();s.updateHUD();
    g.renderer.render(g.scene,g.camera);
    return {hidden,inRange,profile:a.profileKey,blocked,wallDidNotConsume,normal,uv,hangMoved,
      hanging:props.hanging,trigger:scanRecord.reason};
  },pre.start);
  assert.deepEqual(test,{hidden:true,inRange:true,profile:'seamstress',blocked:true,wallDidNotConsume:true,normal:true,uv:true,hangMoved:true,hanging:true,trigger:'fabric-tension'});
  await tap('#scan-button');
  assert.match(await page.locator('#scan-feedback').textContent(),/evidence confirmed.*thread imprint/is);
  if(process.env.SEAMSTRESS_SCREENSHOT)await page.screenshot({path:process.env.SEAMSTRESS_SCREENSHOT});
  await tap('#scan-button');
  assert.equal(await page.evaluate(()=>[...projectPhantom.session.found].filter(k=>k==='thread').length),1);
  // Detaching the existing prop leaves the same record and moves its anchor.
  const physical=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,t=s.sewingThread,obj=t.object;
    const old=t.refreshAnchor().clone();
    const p=g.looseProps.props.find(p=>p.mesh===obj);
    const id=t.recordId;
    const unhook=g.looseProps.interact(p);
    for(let i=0;i<22;i++)g.looseProps.update(.03);
    const moved=t.refreshAnchor().distanceTo(old)>.18;
    const sameRecord=t.recordId===id;
    const grab=g.looseProps.interact(p);
    t.update(0,'uv-light');
    const safeCarry=g.looseProps.carrying(obj)&&!t.stitch.visible;
    return {unhook,moved,sameRecord,grab,safeCarry};
  });
  assert.equal(physical.unhook,'HANGING KNOCKED DOWN');
  assert.ok(physical.moved&&physical.sameRecord&&physical.safeCarry);
  await tap('#journal-button');
  assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Seamstress']);
  assert.match(await page.locator('.evidence-row.found').filter({hasText:'Thread Imprint'}).innerText(),/thread imprint/i);
  await tap('.entity-choice:enabled');await tap('#submit-identification');
  assert.match(await page.locator('#session-title').innerText(),/case closed/i);
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,t=s.sewingThread;
    const p=g.looseProps.props.find(p=>p.mesh===t.object);
    return [s.found.size,s.activity.records.length,t.recordId,t.stitch.visible,p.unhooked,Math.abs(t.panels[0].rotation.z)];
  }),[0,0,null,false,false,0]);
  assert.deepEqual(errors,[]);
  console.log('PASS: real local patrol, invisible Seamstress, fabric pull, UV and wall gating, single credit, detachable trace, report and replay');
}finally{await browser.close();}
