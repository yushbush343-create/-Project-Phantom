import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';

const seam=ENTITIES.findIndex(e=>e.profile==='seamstress');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0}));
    localStorage.setItem('phantom-muted','true');
  });
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  // Controlled browser fixture to prove both actual state transitions and sight
  // checks. This does not substitute for an unassisted spawn-to-report run.
  const gate=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.stop();s.setEntity(index);a.reset();
    a.group.position.set(0,0,2);g.camera.position.set(.55,1.65,2);
    a.hasLineOfSight=()=>true;
    a.setState('patrol');
    const before=s.activity.records.length;
    a.update(.05);s.update(2);
    g.renderer.render(g.scene,g.camera);
    const badge=document.querySelector('#hud-status');
    return {state:a.state,visible:a.group.visible,muted:s.muted,sound:!!s.huntWarningBuffer,
      alive:s.phase==='playing',contact:s.contactTime,newRecords:s.activity.records.length-before,
      chip:badge.dataset.threat,label:badge.textContent.trim()};
  },seam);
  assert.deepEqual(gate,{state:'warning',visible:false,muted:true,sound:false,alive:true,contact:0,newRecords:0,
    chip:'warning',label:'FABRIC RIPS · TAKE COVER'});
  if(process.env.HUNT_WARNING_SCREENSHOT)await page.screenshot({path:process.env.HUNT_WARNING_SCREENSHOT});
  const rest=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    const tick=(n,dt=.05)=>{for(let i=0;i<n;i++)a.update(dt);};
    tick(28);
    const notEarly=a.state==='warning'&&!a.group.visible;
    a.hasLineOfSight=()=>false;tick(4);
    const canceled=a.state==='patrol'&&!a.group.visible;
    tick(14);
    a.group.position.set(0,0,2);g.camera.position.set(1,1.65,2);
    a.hasLineOfSight=()=>true;a.hear(g.camera.position,5);tick(1);
    const investigateWarns=a.state==='warning'&&!a.group.visible;
    g.camera.position.set(5.55,1.65,2);tick(31);
    const recheckedRange=a.state==='patrol'&&!a.group.visible;
    a.hasLineOfSight=()=>false;tick(14);a.hasLineOfSight=()=>true;
    a.group.position.set(0,0,2);g.camera.position.set(1,1.65,2);tick(1);
    const secondWarning=a.state==='warning';
    document.querySelector('#runtime-status').textContent='EQUIPMENT ACQUIRED';
    tick(1);
    const statusPersists=document.querySelector('#runtime-status').textContent==='FABRIC RIPS · TAKE COVER';
    const remaining=a.stateTime;
    s.journal();g.update(.5);
    const pauses=a.stateTime===remaining;
    s.journal();tick(31);
    const huntVisible=a.state==='hunt'&&a.group.visible;
    a.hasLineOfSight=()=>false;tick(30);
    const search=a.state==='search'&&!a.group.visible;
    tick(122);
    const recovering=a.state==='cooldown'&&!a.group.visible;
    tick(100);const noEarlyRepeat=a.state==='cooldown';
    tick(105);
    const returned=a.state==='patrol';
    a.group.position.set(0,0,2);g.camera.position.set(1,1.65,2);a.hasLineOfSight=()=>true;tick(1);
    const secondHuntImmediate=a.state==='hunt'&&a.group.visible;
    a.reset();a.group.position.set(0,0,2);a.setState('patrol');tick(1);
    const replayWarns=a.state==='warning'&&!a.group.visible;
    s.setEntity(0);a.reset();a.group.position.set(0,0,2);a.setState('patrol');tick(1);
    const otherGhostUnchanged=a.state==='hunt'&&a.group.visible;
    return {notEarly,canceled,investigateWarns,recheckedRange,secondWarning,statusPersists,pauses,
      huntVisible,search,recovering,noEarlyRepeat,returned,secondHuntImmediate,replayWarns,otherGhostUnchanged};
  },seam);
  for(const [key,value] of Object.entries(rest))assert.equal(value,true,key);
  await page.locator('#journal-button').tap();
  await page.locator('#toggle-audio').tap();
  await page.locator('#close-journal').tap();
  const audio=await page.evaluate(async index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    await s.audio.context.resume();
    s.setEntity(index);a.reset();s.update(0);
    a.group.position.set(0,0,2);g.camera.position.set(1,1.65,2);a.hasLineOfSight=()=>true;
    a.setState('patrol');a.update(.05);s.update(.05);
    const wave=s.huntWarningBuffer?.getChannelData(0);
    return {heard:!!wave?.some(value=>Math.abs(value)>.05),warned:a.state==='warning',muted:s.muted};
  },seam);
  assert.deepEqual(audio,{heard:true,warned:true,muted:false});
  assert.deepEqual(errors,[]);
  console.log('PASS: 1.5-second hidden warning, both triggers, muted label, no contact/evidence, fresh sight/range, pause/replay and unchanged later hunts');
}finally{await browser.close();}
