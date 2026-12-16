import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];
  await page.addInitScript(()=>localStorage.setItem("project-phantom-profile-v1",JSON.stringify({xp:460,credits:0})));
  page.on('pageerror', error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();
  await page.locator('#begin-case').tap();
  // Controlled behavior fixture. The live script rolls its own identity and
  // moves exclusively with the game UI.
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.stop();
    s.setEntity(index);s.rareDiary.enabled=0; // Verify ordinary behavior here; rare variants have their own fixture.
    if(a.profileKey!=='lurker')throw new Error('Lurker fixture needs Clearance 4');a.reset();a.setState('patrol');
    a.group.position.set(0,0,2.9);
    g.camera.position.set(0,1.65,4.4);
    g.camera.rotation.set(0,0,0);
    g.flashlight.visible=true;
    s.muted=true;
    const distance=()=>Math.hypot(g.camera.position.x-a.group.position.x,g.camera.position.z-a.group.position.z);
    const near=distance(), initiallyClear=a.hasLineOfSight(g.camera.position);
    for(let n=0;n<8;n++)a.update(.05);
    const beamRetreat=a.lurkerRetreat!==null && distance()>near+.2 && a.state==='patrol' && !a.group.visible;
    g.camera.rotation.set(0,Math.PI,0);
    g.flashlight.visible=false;
    for(let n=0;n<80&&a.lurkerRetreat;n++)a.update(.05);
    const beforeApproach=distance();
    let record;
    for(let n=0;n<12&&!record;n++){
      a.update(.05);
      record=s.activity.records.find(r=>r.reason==='lurker-whisper');
    }
    const approached=!a.lurkerRetreat && distance()<beforeApproach && a.state==='patrol' && !a.group.visible;
    const cue=!!record && document.querySelector('#runtime-status').textContent==='FAINT WHISPER NEARBY';
    for(let n=0;n<12;n++)a.update(.05);
    s.activeTool='uv-light';s.scan();
    const wrongTool=!!record&&!record.consumed;
    s.activeTool='spirit-box';
    const oldPlayer=g.camera.position.clone(), oldX=record.x, oldZ=record.z;
    g.camera.position.set(0,1.65,6.95);record.x=0;record.z=5.1;
    s.scan();
    const closedDoorBlocks=!record.consumed && !s.found.has('whisper');
    g.camera.position.copy(oldPlayer);record.x=oldX;record.z=oldZ;
    s.scan();s.scan();
    const oneCredit=s.found.has('whisper') && s.activity.records.filter(r=>r.key==='whisper'&&r.consumed).length===1;
    for(let n=0;n<90&&a.state!=='hunt';n++)a.update(.05);
    const hunted=a.state==='hunt'&&a.group.visible;
    g.flashlight.visible=true;g.camera.rotation.set(0,0,0);a.update(.05);
    const noCancel=a.state==='hunt';
    g.isHiding=true;
    for(let n=0;n<32;n++)a.update(.05);
    const safeSearch=a.state==='search'&&!a.group.visible;
    for(let n=0;n<120;n++)a.update(.05);
    for(let n=0;n<170;n++)a.update(.05);
    const recovery=a.state==='cooldown'&&!a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!s.found.size && !s.activity.records.length && !a.whisperCooldown && !a.lurkerRetreat;
    return {initiallyClear,beamRetreat,approached,cue,wrongTool,closedDoorBlocks,oneCredit,hunted,noCancel,safeSearch,recovery,reset};
  }, ENTITIES.findIndex(e=>e.profile==='lurker'));
  for(const [label,passed] of Object.entries(result))assert.equal(passed,true,label+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: Lurker cover, cue, scanner, hunt-only visibility, recovery and replay',result);
}finally{await browser.close();}
