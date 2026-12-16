import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:5176');
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,trace=s.knockerTrace;
    g.stop();
    g.camera.position.set(3.2,1.65,-.94);
    s.setEntity(index);s.rareDiary.enabled=0;a.reset();
    a.hasLineOfSight=()=>true;
    a.setState('patrol');
    const knocks=[];
    const strike=s.knockerStrike.bind(s);
    s.knockerStrike=n=>{knocks.push(n);strike(n);};
    const step=()=>{a.update(.05);s.update(.05);};
    const premature=!s.replyToKnocker() && !s.activity.records.some(r=>r.key==='imprint');
    const starting=a.group.position.clone();
    for(let i=0;i<80&&!trace.exchange.canReply();i++)step();
    const natural=knocks.join(',')==='0,1,2'&&!a.group.visible;
    const at=trace.anchor;
    const cast = new g.camera.position.constructor(a.group.position.x,at.y,a.group.position.z);
    const diagnostics={starting:starting.toArray(),p:a.group.position.toArray(),at:at.toArray(),profile:a.profileKey,
      state:a.state,session:s.phase,knocks,waypoint:a.waypoint,blocked:a.isBlocked(starting.x,starting.z),
      routes:[[1.55,-.58],[1.92,-.62],[2.85,-.54],[3.07,-.72],[3.10,-1.10],[3.18,-1.45],[3.2,-2.30],[3.4,.32]].map(([x,z])=>[x,z,a.isBlocked(x*1.2,z*1.2)]),ray:trace.sightline.clear(cast,at),age:trace.exchange.age};
    if (!natural) return {premature,natural,diagnostics};
    g.camera.position.set(at.x,1.65,at.z-1.1);
    const blockedResponse=!s.replyToKnocker();
    g.camera.position.set(at.x,1.65,at.z+1.05);
    const response=s.replyToKnocker();
    const record=s.activity.records.find(r=>r.key==='imprint');
    const grounded=Boolean(record&&response&&record.id===trace.recordId);
    s.activeTool='flashlight';s.update(.05);s.scan();
    const wrong=!!record&&!record.consumed&&!trace.mark.visible;
    s.activeTool='uv-light';s.update(.05);
    const uvOnly=trace.mark.visible;
    g.camera.position.set(at.x,1.65,at.z-1.1);s.scan();
    const blockedScan=!!record&&!record.consumed;
    g.camera.position.set(at.x,1.65,at.z+1.05);s.scan();s.scan();
    const oneCredit=!!record&&record.consumed&&s.found.size===1&&s.found.has('imprint');
    for(let i=0;i<190 && a.state!=='hunt';i++){a.update(.05);s.update(.05);}
    const ordinaryHunt=a.state==='hunt';
    s.finish('wrong');s.reset();
    const reset=trace.recordId===null&&!trace.mark.visible&&!trace.exchange.canReply()&&!s.activity.records.length;
    return {premature,natural,blockedResponse,grounded,wrong,uvOnly,blockedScan,oneCredit,ordinaryHunt,reset};
  },ENTITIES.findIndex(e=>e.profile==='knocker'));
  for(const [key,passed] of Object.entries(result))assert.equal(passed,true,key+': '+JSON.stringify(result));
  // Check the actual reticle, contextual prompt and touch handler, not
  // only the exchange methods. Separated from the ordinary earned run.
  const control=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,trace=s.knockerTrace;
    g.stop();s.phase='playing';s.overlay.hidden=true;
    s.setEntity(index);s.rareDiary.enabled=0;a.reset();a.hasLineOfSight=()=>false;a.setState('patrol');
    const at=trace.anchor;
    g.camera.position.set(at.x,1.65,at.z+1.05);
    g.camera.lookAt(at);
    for(let i=0;i<80&&!trace.exchange.canReply();i++){a.update(.05);s.update(.05);}
    g.updateInteractionPrompt(1);
    return {window:trace.exchange.canReply(),target:g.interactionTarget()?.name,
      prompt:document.querySelector('#runtime-status').textContent};
  },ENTITIES.findIndex(e=>e.profile==='knocker'));
  assert.equal(control.window,true);
  assert.equal(control.target,'Study Jamb');
  assert.match(control.prompt,/KNOCK ON FRAME/);
  await page.locator('#interact-button').tap({timeout:24000});
  const fromTouch=await page.evaluate(()=>projectPhantom.session.activity.records.some(r=>r.key==='imprint'&&r.reason==='frame-reply'));
  assert.equal(fromTouch,true,'ordinary touchscreen Interact reaches the open replay window');
  assert.deepEqual(errors,[]);
  console.log('PASS: natural coded call, physical reply, UV trace, occlusion, one credit and replay',result);
}finally{await browser.close();}
