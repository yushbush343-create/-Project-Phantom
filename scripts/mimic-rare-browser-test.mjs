import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES, EVIDENCE } from '../src/investigation/CaseFiles.js';
import { BASE_TUNING, GHOST_PROFILES } from '../src/ai/GhostProfiles.js';

const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
const mimic=ENTITIES.findIndex(e=>e.profile==='mimic');
const disguises=[['revenant','whisper'],['wraith','ultraviolet'],['echo','writing'],['poltergeist','grid']];
try {
  for (const [i,[profile,key]] of disguises.entries()) {
    if(profile!=='poltergeist')continue;
    // Controlled setup isolates each donor. Actual scanner, Journal and report
    // use the public touch controls. This is not a natural investigation.
    const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    const tap=selector=>page.locator(selector).tap();
    await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:250,credits:500})));
    await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
    await page.waitForFunction(()=>window.projectPhantom);
    await tap('#menu-open-store'); await tap('[data-buy-tool="rf-detector"]'); await tap('#store-close');
    await tap('#menu-play'); await tap('#begin-case');
    const pending=await page.evaluate(({i,mimic,key})=>{
      const g=projectPhantom,s=g.session,a=g.ghostAI;
      g.stop();g.renderer.setPixelRatio(.65);
      const random=Math.random;
      Math.random=()=> (i+.2)/4;
      try { s.setEntity(mimic); } finally { Math.random=random; }
      s.rareDiary.start('mimic',()=>0);a.reset();s.activity.clear();
      g.scene.updateMatrixWorld(true);
      const camera=g.camera;
      if (key==='whisper') {
        a.group.position.set(0,0,3.9); a.setState('patrol');
        camera.position.set(0,1.65,4.4);
        a.hear(camera.position,5);
      } else if(key==='ultraviolet') {
        a.setState('patrol');
        camera.position.set(0,1.65,3.25);
        g.controls.yaw=0;g.controls.pitch=-.85;g.controls.update(0);
        for(const x of [-1,-.5,0,.5])s.emitTrailMovement({x,z:2});
      } else if(key==='writing') {
        a.group.position.set(-.5,0,4.6);
        camera.position.set(0,1.65,7.6);
        a.lastKnownPosition=a.group.position.clone();
        a.setState('search');
        for(let n=0;n<95;n++)g.update(.04);
        camera.position.set(-.4,1.65,4.9);
      } else {
        a.group.position.set(-1.3,0,4.8);
        camera.position.set(-1.1,1.65,4.5);
        camera.lookAt(s.foyerGrid.anchor);camera.updateMatrixWorld(true);
        a.setState('patrol');
        for(let n=0;n<35;n++)s.emitFoyerRattle(a.group.position,.03);
        s.foyerGrid.update(.72,'laser-projector');
      }
      s.addEquipment('flashlight');s.setTool('flashlight');
      const record=s.activity.records.find(r=>r.key===key);
      for(const other of ['state:investigate','movement:trail','writing-disturbance','foyer-rattle'])
        s.emitActivity(other,a.group.position);
      return {identity:s.entityIndex,profile:a.profileKey,hidden:!a.group.visible,
        tuning:a.tuning,record:!!record,borrowedCount:s.activity.records.filter(r=>['whisper','ultraviolet','writing','grid'].includes(r.key)).length};
    },{i,mimic,key});
    assert.equal(pending.identity,mimic);
    assert.equal(pending.profile,profile);
    assert.deepEqual(pending.tuning,{...BASE_TUNING,...GHOST_PROFILES[profile].tuning});
    assert.equal(pending.hidden,true);
    assert.equal(pending.record,true,key);
    assert.equal(pending.borrowedCount,1);
    await tap('#scan-button');
    assert.equal(await page.evaluate(key=>projectPhantom.session.found.has(key),key),false);
    await page.evaluate(tool=>{
      const s=projectPhantom.session;
      s.addEquipment(tool);s.setTool(tool);
      s.wraithTrail.update(tool);s.foyerGrid.update(0,tool);
    },EVIDENCE[key].tool);
    await tap('#scan-button');await tap('#scan-button');
    assert.equal(await page.evaluate(key=>{
      const s=projectPhantom.session;
      return (s.rareDiary.witnessed&2)!==0&&s.activity.records.filter(r=>r.key===key).length===1;
    },key),true,'second real pulse on the same borrowed trace');
    assert.deepEqual(await page.evaluate(()=>[...projectPhantom.session.found]),[key]);
    const backstep=await page.evaluate(()=>{
      const g=projectPhantom,s=g.session,a=g.ghostAI;
      a.group.position.set(0,0,3.6);
      g.camera.position.set(.3,1.65,4.45);
      a.setState('hunt');
      a.group.rotation.y=0;
      a.lastKnownPosition=a.group.position.clone().setZ(2.8);
      a.setState('search');a.hasLineOfSight=()=>false;
      for(let i=0;i<9;i++)a.update(.04);
      const backed=(s.rareDiary.witnessed&1)!==0&&a.group.position.z>3.76&&!a.group.visible;
      s.addEquipment('rf-detector');s.setTool('rf-detector');
      return backed;
    });
    assert.equal(backstep,true,'safe movement backwards after an actual hunt-to-search transition');
    await tap('#scan-button');
    assert.deepEqual(await page.evaluate(()=>[...projectPhantom.session.found]),[key,'static']);
    await tap('#journal-button');
    const fieldRow=page.locator('.evidence-row.found').filter({hasText:EVIDENCE[key].name});
    await fieldRow.getByText('FIELD CONFIRMED',{exact:false}).waitFor();
    assert.match(await fieldRow.textContent(),new RegExp(EVIDENCE[key].name,'i'));
    assert.doesNotMatch(await fieldRow.textContent(),/fake|borrowed|mimic/i);
    const suspect=page.locator(`[data-entity="${mimic}"]`);
    assert.equal(await suspect.isEnabled(),true);
    await suspect.tap();await tap('#submit-identification');
    await page.getByText('Borrowed trace:',{exact:false}).waitFor();
    await tap('#replay-case');
    assert.deepEqual(await page.evaluate(()=>{
      const g=projectPhantom,s=g.session;
      return {found:s.found.size,records:s.activity.records.length,hidden:!g.ghostAI.group.visible,borrowed:s.ghostCase.borrowedEvidence};
    }),{found:0,records:0,hidden:true,borrowed:null});
    assert.deepEqual(errors,[]);
    console.log('PASS: physical Mimic backstep and same borrowed pulse; true second evidence, report disclosure, clean reset');
    await page.close();
  }
} finally {await browser.close();}
