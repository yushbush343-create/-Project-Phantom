import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';
import { BASE_TUNING, GHOST_PROFILES } from '../src/ai/GhostProfiles.js';

const baseEntities=ENTITIES.filter(e=>e.profile!=='mimic');
assert.deepEqual(new Set(baseEntities.map(e=>e.profile)), new Set(Object.keys(GHOST_PROFILES)));
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{})});
try {
 for (const [label,options] of [['desktop',{viewport:{width:1280,height:800}}],['mobile',devices['iPhone 13']]]) {
  const page=await browser.newPage(options), errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5173');
  await page.evaluate(() => localStorage.setItem('project-phantom-profile-v1', JSON.stringify({ownedTools:['emf-reader','uv-light','thermometer','motion-sensor','spirit-box','rf-detector','writing-book','residue-sampler'],xp:1000,credits:0})));
  await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  await page.locator("#menu-play").click();
    await page.locator("#begin-case").click();await page.evaluate(()=>{
      projectPhantom.stop();projectPhantom.renderer.setPixelRatio(.5);projectPhantom.onResize();
      // A profile-behavior fixture needs the two run-only specialist tools;
      // the retired permanent ownedTools save field no longer unlocks them.
      projectPhantom.session.progression.runPurchases = ['rf-detector','residue-sampler'];
    });
  const results = [];
  for(const entity of baseEntities) {
   const index=ENTITIES.indexOf(entity);
   const key=entity.profile;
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
    return {key:a.profileKey,heard,displacement,searchAfterSix,cooldown,width:a.group.scale.x,appearance:a.appearance,halo:a.group.userData.parts.halo.visible};
   }, index);
   results.push(result);
   assert.equal(result.key,key);
   assert.equal(result.heard,key==='wraith',`${key} hearing`);
   assert.ok(result.displacement>0 && result.displacement<=(((GHOST_PROFILES[key].tuning.huntSpeed ?? BASE_TUNING.huntSpeed)+(GHOST_PROFILES[key].tuning.huntAcceleration ?? BASE_TUNING.huntAcceleration))*.5)+.001, `${key} speed bounded`);
   assert.equal(result.searchAfterSix,key==='echo',`${key} search length`);
   assert.ok(result.cooldown,`${key} reaches cooldown`);
   assert.equal(result.width,result.appearance.width);
   assert.equal(result.halo,false,'No profile-specific silhouette marker');
   await page.evaluate(index=>{
    const g=projectPhantom;g.session.setEntity(index);g.ghostAI.reset();g.ghostAI.group.visible=true;g.ghostAI.setState('hunt');
    g.camera.position.set(0,1.65,2.8);g.controls.yaw=0;g.controls.pitch=0;g.controls.update(0);g.camera.updateMatrixWorld(true);
    g.ghostAI.group.position.set(0,0,-.2);g.ghostAI.group.rotation.y=Math.PI;
    g.renderer.render(g.scene,g.camera);
   },index);
   await page.screenshot({path:`/tmp/project-phantom-${label}-${key}.png`});
  }
  const personality = await page.evaluate(() => {
    const g=projectPhantom,a=g.ghostAI;
    a.setProfile('revenant');a.reset();a.group.visible=true;a.setState('hunt');
    a.group.position.set(0,0,-2);g.camera.position.set(0,1.65,4.8);a.hasLineOfSight=()=>true;
    const first=a.group.position.clone();for(let i=0;i<10;i++)a.update(.05);
    const early=a.group.position.distanceTo(first);
    for(let i=0;i<30;i++)a.update(.05);
    const second=a.group.position.clone();for(let i=0;i<10;i++)a.update(.05);
    const late=a.group.position.distanceTo(second);
    const lingerFor=key=>{
      a.setProfile(key);a.reset();a.group.visible=true;a.group.position.set(0,0,0);
      a.hasLineOfSight=()=>false;a.setState('investigate');a.noiseTarget=a.group.position.clone();a.noiseTimer=.5;
      a.update(.05);for(let i=0;i<20;i++)a.update(.05);return a.state;
    };
    const wraithLinger=lingerFor('wraith')==='investigate';
    const ordinaryLinger=lingerFor('revenant')==='investigate';
    a.setProfile('echo');a.reset();a.group.visible=true;a.group.position.set(0,0,3.9); // Clear foyer; (0,0) now sits inside the coffee table collider.
    a.lastKnownPosition=a.group.position.clone();a.hasLineOfSight=()=>false;g.camera.position.set(10,1.65,10);a.setState('search');
    for(let i=0;i<70;i++)a.update(.05);
    const echoSweep=a.searchSweepStarted===true && a.group.position.distanceTo(a.lastKnownPosition)>.5;
    a.reset();return {early,late,wraithLinger,ordinaryLinger,echoSweep};
  });
  assert.ok(personality.late > personality.early + .05, 'Revenant accelerates after maintaining visual pursuit');
  assert.equal(personality.wraithLinger,true,'Wraith lingers at a sound source');
  assert.equal(personality.ordinaryLinger,false,'other ghosts do not share Wraith sound fixation');
  assert.equal(personality.echoSweep,true,'Echo sweeps around the last-known position');
  assert.ok(results[0].displacement > results[1].displacement + .05, 'Revenant closes distance faster than Wraith');
  // Controlled patrol-entry fixture for specialist profiles; the separate
  // touch playtest leaves the ghost identity, state and simulation alone.
  const patrolClues = await page.evaluate(() => {
    const g=projectPhantom, s=g.session, a=g.ghostAI;
    return [0,1,2].map(index=>{
      s.setEntity(index);
      s.activity.clear();
      s.coldSpot.reset();
      a.reset();
      g.camera.position.set(0,1.65,2);
      a.setState('patrol');
      const record=s.activity.records.find(item=>item.key==='cold');
      return {profile:a.profileKey, cold:!!record, pane:s.coldSpot.pane.visible,
        anchored:!!record && record.x===s.coldSpot.anchor.x && record.z===s.coldSpot.anchor.z};
    });
  });
  assert.deepEqual(patrolClues,[
    {profile:'revenant', cold:true, pane:true, anchored:true},
    {profile:'wraith', cold:true, pane:true, anchored:true},
    {profile:'echo', cold:false, pane:false, anchored:false}
  ], 'Actual patrol event routes Cold spot to compatible ghosts only');
  const connection = await page.evaluate(() => {
    const s=projectPhantom.session, a=projectPhantom.ghostAI;
    s.finish('wrong');s.reset();
    return {index:s.entityIndex,key:a.profileKey,behavior:s.ghostCase.behaviorProfile,state:a.state};
  });
  assert.equal(connection.key,connection.behavior, 'replay applies the newly selected behavior');
  if (ENTITIES[connection.index].profile!=='mimic') assert.equal(connection.key,ENTITIES[connection.index].profile);
  assert.equal(connection.state,'manifest');
  assert.deepEqual(errors,[]);console.log(`PASS: ${label} profile behavior, reset and identity-independent appearance`);
  await page.close();
 }
} finally {await browser.close();}
