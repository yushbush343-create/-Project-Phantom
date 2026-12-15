import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{const key='project-phantom-profile-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({xp:250,credits:0}));
  });
  const tap=selector=>page.locator(selector).tap();
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-play');await tap('#begin-case');
  const fixture=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.foyerGrid;
    g.stop();
    const source=a.group.position.clone().set(-1.3,0,4.8);
    g.camera.position.set(-1.1,1.65,4.5);
    g.camera.lookAt(f.anchor);g.camera.updateMatrixWorld(true);
    s.addEquipment('laser-projector');s.addEquipment('flashlight');
    s.setTool('laser-projector');
    f.update(0,s.activeTool);
    const regular=f.pattern.visible && f.pattern.material.map===f.clean;
    s.setEntity(0);
    const wrongGhost=s.emitFoyerRattle(source,1);
    s.setEntity(3);
    const outside=s.emitFoyerRattle(source.clone().set(-2.84,0,7.45),1);
    a.group.position.copy(source);a.group.visible=true;
    a.setState('cooldown');
    for(let i=0;i<35;i++)a.update(.03);
    f.update(.72,s.activeTool);
    return {regular,wrongGhost:!!wrongGhost,outside:!!outside,state:a.profileKey,shift:f.rest.x-f.vase.position.x,
      broken:f.pattern.visible&&f.pattern.material.map===f.broken,record:s.activity.records.find(x=>x.key==='grid')?.reason};
  });
  assert.deepEqual({...fixture,shift:Math.round(100*fixture.shift)},{regular:true,wrongGhost:false,outside:false,state:'poltergeist',shift:17,broken:true,record:'foyer-rattle'});
  await page.evaluate(()=>{const g=projectPhantom,s=g.session;s.setTool('flashlight');s.scan();s.setTool('laser-projector');
    // Across the exterior wall; point directly at the trace and scan in radius.
    g.camera.position.set(-2.84,1.65,7.4);g.camera.lookAt(s.foyerGrid.anchor);g.camera.updateMatrixWorld(true);s.scan();
    g.camera.position.set(-1.1,1.65,4.5);g.camera.lookAt(0,1.65,0);g.camera.updateMatrixWorld(true);s.scan();
  });
  assert.equal(await page.evaluate(()=>projectPhantom.session.activity.records.find(x=>x.key==='grid').consumed),false);
  await page.evaluate(()=>{const g=projectPhantom;g.camera.lookAt(g.session.foyerGrid.anchor);g.camera.updateMatrixWorld(true);g.session.foyerGrid.update(0,'laser-projector');g.renderer.render(g.scene,g.camera);});
  if(process.env.POLTER_SCREENSHOT)await page.screenshot({path:process.env.POLTER_SCREENSHOT});
  await tap('#scan-button');await tap('#scan-button');
  assert.equal(await page.evaluate(()=>[...projectPhantom.session.found].filter(key=>key==='grid').length),1);
  await tap('#journal-button');
  assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Poltergeist']);
  await tap('.entity-choice:enabled');await tap('#submit-identification');await tap('#replay-case');
  const reset=await page.evaluate(()=>{const s=projectPhantom.session,f=s.foyerGrid;
    return {grid:f.recordId,hidden:!f.pattern.visible,rest:f.vase.position.equals(f.rest),found:s.found.size};
  });
  assert.deepEqual(reset,{grid:null,hidden:true,rest:true,found:0});
  assert.deepEqual(errors,[]);
  console.log('PASS: Poltergeist-only rattle, persistent shift, normal/broken projection, wall/aim/tool checks, one evidence, journal and reset');
}finally{await browser.close();}
