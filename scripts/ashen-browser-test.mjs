import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';

const identity=ENTITIES.findIndex(e=>e.profile==='ashen');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.67});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  const tap=id=>page.locator(id).tap({timeout:10000});
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');
  await tap('#menu-play');await tap('#begin-case');
  // Controlled coverage, not the live route. Place the player in the ordinary
  // foyer and select the profile, then advance the normal update loop at fixed frame intervals.
  const start=await page.evaluate(id=>{
    const g=projectPhantom,s=g.session;
    g.stop();g.camera.position.set(0,1.65,4.65);
    s.setEntity(id);s.rareDiary.enabled=0;g.ghostAI.reset();
    s.addEquipment('emf-reader');s.addEquipment('uv-light');s.setTool('emf-reader');
    const initial={dark:!s.ashenFixture.fixture.stain.visible,hidden:!g.ghostAI.group.visible,
      reachable:g.ghostAI.waypoints.every(p=>!g.ghostAI.isBlocked(p.x,p.z))};
    window.testFixtureSamples=[];
    for(let i=0; i<800 && s.ashenFixture.age<2.25; i++){
      g.update(.05);
      window.testFixtureSamples.push(g.lighting.kitchen.intensity);
    }
    if(s.ashenFixture.age<2.25)throw new Error(JSON.stringify({elapsed:g.elapsed,state:g.ghostAI.state,position:g.ghostAI.group.position.toArray(),anchor:s.ashenFixture.anchor.toArray(),linger:s.ashenFixture.linger,records:s.activity.records}));
    return initial;
  },identity);
  assert.deepEqual(start,{dark:true,hidden:true,reachable:true});
  await page.waitForFunction(()=>projectPhantom.session.ashenFixture.age>=2.25,null,{timeout:130000});
  const first=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,f=s.ashenFixture,r=s.activity.records.find(x=>x.id===f.recordId);
    g.stop();
    const a=f.anchor.clone();
    g.camera.position.set(a.x,1.65,a.z-.7);g.camera.lookAt(a);g.camera.updateMatrixWorld(true);
    const throughWall=f.canScan(r,g.camera.position);
    if(throughWall)throw new Error('Fixture can be scanned through the laundry wall');
    g.camera.position.set(a.x+1.49,1.65,a.z+.88);g.camera.lookAt(a);g.camera.updateMatrixWorld(true);
    s.setTool('uv-light');s.scan();
    const protectedFromUV=!r.consumed;
    s.setTool('emf-reader');
    g.updateEquipmentBearing();s.updateHUD();g.renderer.render(g.scene,g.camera);
    return { reason:r.reason,mark:f.fixture.stain.visible,hidden:!g.ghostAI.group.visible,pulsed:Math.min(...testFixtureSamples)<f.normalIntensity*.5,
      restored:g.lighting.kitchen.intensity===f.normalIntensity,protectedFromUV,visibleFromRoom:f.aimed(g.camera) };
  });
  assert.deepEqual(first,{reason:'fixture-surge',mark:true,hidden:true,pulsed:true,restored:true,protectedFromUV:true,visibleFromRoom:true});
  await tap('#scan-button');
  assert.match(await page.locator('#scan-feedback').innerText(),/evidence confirmed.*electrical scorch/is);
  if(process.env.ASHEN_SCREENSHOT)await page.screenshot({path:process.env.ASHEN_SCREENSHOT});
  await tap('#scan-button');await tap('#journal-button');
  const row=page.locator('.evidence-row.found').filter({hasText:'Electrical Scorch'});
  assert.equal(await row.count(),1);
  assert.match(await row.innerText(),/field confirmed.*emf reader/is);
  assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Ashen']);
  await tap('.entity-choice:enabled');await tap('#submit-identification');
  assert.match(await page.locator('#session-title').innerText(),/case closed/i);
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session,f=s.ashenFixture;
    return [s.found.size,s.activity.records.length,f.recordId,f.fixture.stain.visible,f.light.intensity===f.normalIntensity];
  }),[0,0,null,false,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS: real Ashen patrol darkens the kitchen and makes soot; wrong tool, wall, credit, journal, report, replay');
} finally {await browser.close();}
