import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
try{
  const page=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=id=>page.locator(id).tap();
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-play'); await tap('#begin-case');
  // Controlled integration fixture, not a natural playthrough. Use the game
  // reward/purchase APIs to check ordinary eligibility, then known footprints.
  const initial=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,p=s.progression;
    g.stop();
    const starter=s.entityIndex;
    for(let i=0;i<2;i++)p.awardCase({caseId:'uv-contract-fixture-'+i,evidenceCount:2,correct:true});
    const bought=p.buyTool('rf-detector');
    s.reset();
    return {starter,bought:bought.ok,chosen:s.entityIndex};
  });
  assert.deepEqual(initial,{starter:0,bought:true,chosen:1});
  await tap('#begin-case');
  const result=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    g.camera.position.set(0,1.65,3.25);
    g.controls.yaw=0;g.controls.pitch=-.85;g.controls.update(0);
    g.scene.updateMatrixWorld(true);
    const lay=()=>{
      for(const x of [-1,-.5,0,.5])s.emitTrailMovement({x,z:2});
      return s.activity.records.some(r=>r.key==='ultraviolet');
    };
    s.setEntity(0); const revenant=lay();
    s.progression.runPurchases.push('residue-sampler'); // Exercise the already-existing Echo signature.
    s.setEntity(2); const echo=lay();
    s.setEntity(1); const wraith=lay();
    s.addEquipment('flashlight'); s.wraithTrail.update(s.activeTool);
    const normalLight=s.wraithTrail.group.visible;
    s.scan();
    const wrongToolLeftClue=s.activity.records.some(r=>r.key==='ultraviolet'&&!r.consumed);
    s.addEquipment('uv-light');s.wraithTrail.update(s.activeTool);
    const uvLight=s.wraithTrail.group.visible;
    s.scan();s.scan();
    return {revenant,echo,wraith,normalLight,wrongToolLeftClue,uvLight,found:[...s.found]};
  });
  assert.deepEqual(result,{revenant:false,echo:false,wraith:true,normalLight:false,wrongToolLeftClue:true,uvLight:true,found:['ultraviolet']});
  await tap('#journal-button');
  assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Wraith']);
  await tap('.entity-choice:enabled');
  await tap('#submit-identification');await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return {trace:s.activity.records.some(r=>r.key==='ultraviolet'),visible:s.wraithTrail.group.visible,found:s.found.size};
  }),{trace:false,visible:false,found:0});
  assert.deepEqual(errors,[]);
  console.log('PASS: Wraith shop eligibility, UV gating, clue confirmation, Journal deduction, and replay');
}finally{await b.close();}
