import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';
import { BASE_TUNING, GHOST_PROFILES } from '../src/ai/GhostProfiles.js';

assert.deepEqual(ENTITIES.map(e=>e.profile), Object.keys(GHOST_PROFILES));
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{})});
try {
 for (const [label,options] of [['desktop',{viewport:{width:1280,height:800}}],['mobile',devices['iPhone 13']]]) {
  const page=await browser.newPage(options), errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5173');await page.waitForFunction(()=>window.projectPhantom);
  await page.locator("#menu-play").click();
    await page.locator("#begin-case").click();await page.evaluate(()=>{projectPhantom.stop();projectPhantom.renderer.setPixelRatio(.5);projectPhantom.onResize();});
  const results = [];
  for(let index=0;index<ENTITIES.length;index++) {
   const key=ENTITIES[index].profile;
   const result=await page.evaluate(index=>{
    const g=projectPhantom,a=g.ghostAI;g.session.setEntity(index);a.reset();a.group.visible=true;a.setState('patrol');
    a.group.position.set(0,0,2);const realSight=a.hasLineOfSight.bind(a);a.hasLineOfSight=()=>false;
    a.hear(g.camera.position.clone().set(6.5,1.65,2),5.8);
    const heard=a.state==='investigate';
    a.setState('hunt');a.group.position.set(0,0,2);g.camera.position.set(0,1.65,3.5);a.hasLineOfSight=()=>true;
    for(let i=0;i<20;i++) a.update(.025);const displacement=Math.hypot(a.group.position.x,a.group.position.z-2);
    a.setState('search');a.hasLineOfSight=()=>false;a.lastKnownPosition=null;
    for(let i=0;i<130;i++)a.update(.05);
    const searchAfterSix=a.state==='search';
    for(let i=0;i<75;i++)a.update(.05);
    const cooldown=a.state==='cooldown';
    a.hasLineOfSight=realSight;a.reset();
    return {key:a.profileKey,heard,displacement,searchAfterSix,cooldown,width:a.group.scale.x,halo:a.group.userData.parts.halo.visible};
   }, index);
   results.push(result);
   assert.equal(result.key,key);
   assert.equal(result.heard,key==='wraith',`${key} hearing`);
   assert.ok(result.displacement>0 && result.displacement<=((GHOST_PROFILES[key].tuning.huntSpeed ?? BASE_TUNING.huntSpeed)*.5)+.001, `${key} speed bounded`);
   assert.equal(result.searchAfterSix,key==='echo',`${key} search length`);
   assert.ok(result.cooldown,`${key} reaches cooldown`);
   assert.equal(result.width,GHOST_PROFILES[key].appearance.width);
   assert.equal(result.halo,key==='echo');
   await page.evaluate(index=>{
    const g=projectPhantom;g.session.setEntity(index);g.ghostAI.reset();g.ghostAI.group.visible=true;g.ghostAI.setState('hunt');
    g.camera.position.set(0,1.65,2.8);g.controls.yaw=0;g.controls.pitch=0;g.controls.update(0);g.camera.updateMatrixWorld(true);
    g.ghostAI.group.position.set(0,0,-.2);g.ghostAI.group.rotation.y=Math.PI;
    g.renderer.render(g.scene,g.camera);
   },index);
   await page.screenshot({path:`/tmp/project-phantom-${label}-${key}.png`});
  }
  assert.ok(results[0].displacement > results[1].displacement + .05, 'Revenant closes distance faster than Wraith');
  const connection = await page.evaluate(() => {
    const s=projectPhantom.session, a=projectPhantom.ghostAI;
    s.finish('wrong');s.reset();
    return {index:s.entityIndex,key:a.profileKey,state:a.state};
  });
  assert.equal(connection.key,ENTITIES[connection.index].profile, 'replay applies the newly selected profile');
  assert.equal(connection.state,'manifest');
  assert.deepEqual(errors,[]);console.log(`PASS: ${label} profile behavior, reset, silhouette and halo`);
  await page.close();
 }
} finally {await browser.close();}
