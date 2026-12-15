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
  // Controlled fixture. A separate normal-input browser campaign makes the
  // actual purchase and draws a clue from the simulation without these calls.
  const initial=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,p=s.progression;
    g.stop();
    const starter=s.entityIndex;
    for(let i=0;i<5;i++)p.awardCase({caseId:'echo-contract-fixture-'+i,evidenceCount:2,correct:true});
    const bought=p.buyTool('residue-sampler');
    s.reset();
    return {starter,bought:bought.ok,chosen:s.entityIndex};
  });
  assert.equal(initial.starter,0);
  assert.equal(initial.bought,true);
  assert.ok([2,3,5].includes(initial.chosen), "At Clearance 4, Echo, Poltergeist and Seamstress can enter the specialist-ready pool");
  await tap('#begin-case');
  const result=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.camera.position.set(0,1.65,7.6);
    const record=()=>s.activity.records.some(r=>r.key==='writing');
    const search=(index)=>{
      s.setEntity(index);a.reset();a.group.visible=true;
      a.group.position.set(-.5,0,4.6);
      a.lastKnownPosition=a.group.position.clone();a.setState('search');
      for(let n=0;n<95;n++)g.update(.04);
      return record();
    };
    const revenant=search(0);
    s.progression.runPurchases.push('rf-detector'); // Existing Wraith eligibility in this fixture.
    const wraith=search(1),echo=search(2);
    const dark=s.automaticWriting.ink.visible&&s.automaticWriting.ink.material.opacity>.8;
    s.addEquipment('writing-book');s.scan();
    const outside=s.found.has('writing');
    g.camera.position.set(-.4,1.65,4.9);
    s.addEquipment('flashlight');s.scan();
    const pending=s.activity.records.some(r=>r.key==='writing'&&!r.consumed);
    s.setTool('writing-book');s.scan();s.scan();
    return {revenant,wraith,echo,dark,outside,pending,found:[...s.found]};
  });
  assert.deepEqual(result,{revenant:false,wraith:false,echo:true,dark:true,outside:false,pending:true,found:['writing']});
  await tap('#journal-button');
  assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Echo','The Mimic']);
  await tap('.entity-choice:enabled[data-entity="2"]');await tap('#submit-identification');await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return {trace:s.activity.records.some(r=>r.key==='writing'),visible:s.automaticWriting.ink.visible,found:s.found.size};
  }),{trace:false,visible:false,found:0});
  assert.deepEqual(errors,[]);
  console.log('PASS: Echo eligibility, genuine search-event routing, writing-only signature, wall block, scan and replay');
}finally{await b.close();}
