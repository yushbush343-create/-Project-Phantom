import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5178));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000}); await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,t=s.graveTrail;
    g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();
    a.hasLineOfSight=()=>false;a.setState('patrol');
    const step=()=>{a.update(.05);s.update(.05);};
    for(let i=0;i<115;i++)step();
    const safeYard=t.recordId===null&&!s.activity.records.some(r=>r.key==='ultraviolet');
    g.camera.position.set(0,1.65,5.52);
    a.reset();a.hasLineOfSight=()=>true;
    a.entryGraceTime=5.6;a.stateTime=18.1;step();
    const start=a.group.position.clone();
    for(let i=0;i<180&&t.recordId===null;i++)step();
    const moved=a.group.position.distanceTo(start)>.3;
    const record=s.activity.records.find(r=>r.key==='ultraviolet');
    const byPorch=!!record&&record.id===t.recordId&&t.anchor.z>3.6&&t.anchor.z<5.9&&!s.wraithTrail.recordId;
    const invisible=!a.group.visible&&a.state==='patrol';
    g.camera.position.set(t.anchor.x,1.65,t.anchor.z+.87);g.camera.lookAt(t.anchor);g.camera.updateMatrixWorld(true);
    s.activeTool='flashlight';s.update(.05);s.scan();const absentOrdinary=!!record&&!record.consumed&&!t.group.visible;
    s.activeTool='uv-light';
    g.camera.position.set(0,1.65,7.8);g.camera.lookAt(t.anchor);g.camera.updateMatrixWorld(true);
    s.scan();const closedDoor=!!record&&!record.consumed;
    g.camera.position.set(t.anchor.x,1.65,t.anchor.z+.78);g.camera.lookAt(t.anchor);g.camera.updateMatrixWorld(true);
    s.update(.05);const visible=t.group.visible;
    s.scan();s.scan();
    const oneCredit=!!record&&record.consumed&&s.found.has('ultraviolet')&&s.activity.records.filter(r=>r.key==='ultraviolet').length===1;
    for(let i=0;i<130&&a.state!=='hunt';i++){
      const p=a.group.position;
      g.camera.position.set(p.x,1.65,p.z-.75);step();
    }
    const ordinaryHunt=a.state==='hunt';
    s.finish('wrong');s.reset();
    const reset=t.recordId===null&&!t.group.visible&&!s.activity.records.length;
    return {safeYard,moved,byPorch,invisible,absentOrdinary,closedDoor,visible,oneCredit,ordinaryHunt,reset};
  },ENTITIES.findIndex(e=>e.profile==='grave'));
  for(const [key,passed] of Object.entries(result))assert.equal(passed,true,key+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: real indoor movement, yard safety, damp tread by porch, UV only, walls, credit and replay',result);
}finally{await browser.close();}
