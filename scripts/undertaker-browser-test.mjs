import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:380})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5192));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-open-store').tap();await page.locator('[data-buy-tool="residue-sampler"]').tap();
  await page.locator('#store-close').tap();
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.undertakerFocus;
    g.stop();s.setEntity(index);a.reset();a.hasLineOfSight=()=>false;
    const tick=n=>{for(let i=0;i<n;i++){g.elapsed+=.05;a.update(.05);s.update(.05);}};
    g.camera.position.set(.42,1.65,2.49);
    a.setState('patrol');
    for(let i=0;i<170&&(!s.displaced.recordId||s.displaced.age<.72);i++)tick(1);
    const move=s.activity.records.find(r=>r.id===s.displaced.recordId);
    const opening=g.ghostAI.profileKey==='undertaker'&&s.progression.runPurchases.includes('residue-sampler')&&
      !!move&&!move.consumed&&!f.started&&!f.stain.visible;
    const before=g.equipmentPickups.map(prop=>[prop.visible,...prop.position.toArray()]);
    s.activeTool='residue-sampler';s.scan();const noEarly=!!move&&!move.consumed&&!f.started&&!f.recordId;
    s.activeTool='motion-sensor';s.scan();
    const ordinary=!!move&&move.consumed&&s.found.has('displaced')&&f.started&&!f.recordId;
    for(let i=0;i<125&&!f.recordId;i++)tick(1);
    const r=s.activity.records.find(x=>x.id===f.recordId);
    const arrived=!!r&&r.reason==='settled-ledger-residue'&&r.key==='ectoplasm'&&f.stain.visible&&
      s.found.has('displaced')&&!a.group.visible;
    const original=f.refreshAnchor().clone();
    const clear=[[.5,1],[.89,.34],[0,1.33]].find(([dx,dz])=>{
      g.camera.position.set(original.x+dx,1.65,original.z+dz);return f.sightline.clear(g.camera.position,original);
    });
    if(clear)g.camera.position.set(original.x+clear[0],1.65,original.z+clear[1]);
    s.activeTool='motion-sensor';s.scan();const wrong=!!r&&!r.consumed;
    const root=f.ledger.parent,at=f.ledger.position.clone();
    g.scene.add(f.ledger);f.ledger.position.set(0,.60,5.87);g.camera.position.set(0,1.65,7.27);
    s.activeTool='residue-sampler';s.scan();const wall=!!r&&!r.consumed;
    root.add(f.ledger);f.ledger.position.copy(at);
    if(clear)g.camera.position.set(original.x+clear[0],1.65,original.z+clear[1]);
    s.scan();s.scan();
    const single=!!r&&r.consumed&&s.found.has('displaced')&&s.found.has('ectoplasm')&&
      s.activity.records.filter(x=>x.key==='ectoplasm').length===1;
    const equipment=JSON.stringify(before)===JSON.stringify(g.equipmentPickups.map(prop=>[prop.visible,...prop.position.toArray()]));
    a.hasLineOfSight=()=>true;
    for(let i=0;i<100&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:1.09});tick(1);}
    const hunt=a.state==='hunt'&&a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!f.recordId&&!f.started&&!f.stain.visible&&!s.found.size&&!s.activity.records.length;
    return {checks:{opening,noEarly,ordinary,arrived,wrong,wall,single,equipment,hunt,reset},
      details:{clear,origin:original.toArray(),progression:s.progression.runPurchases}};
  },ENTITIES.findIndex(e=>e.profile==='undertaker'));
  for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: real physical objective verified first, actual patrol approaches, separate rented residue, one award, hunt and replay',result.checks);
}finally{await browser.close();}
