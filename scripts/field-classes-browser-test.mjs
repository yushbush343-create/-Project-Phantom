import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const key='project-phantom-profile-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({xp:250,credits:600,rewardedCases:[]}));
  });
  const el=s=>page.locator(s), tap=s=>el(s).tap(), text=s=>el(s).innerText();
  const cls=id=>`[data-class-action="${id}"]`;
  const credits=()=>page.evaluate(()=>projectPhantom.session.progression.credits);
  const equipped=()=>page.evaluate(()=>projectPhantom.session.progression.equippedClass.id);
  const enter=async()=>{await tap('#store-close');await tap('#menu-play');await tap('#begin-case');};
  const classes=async()=>{await tap('#menu-open-store');await tap('[data-store-tab="classes"]');};
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await classes();
  assert.equal(await el('.class-card').count(),4);
  assert.equal(await el(cls('quartermaster')).isDisabled(),true);
  assert.match(await el(cls('scout')).innerText(),/BUY PERMANENTLY/);
  await tap(cls('scout'));
  assert.equal(await credits(),480);
  assert.equal(await equipped(),'investigator');
  assert.match(await el(cls('scout')).innerText(),/^EQUIP$/);
  await tap(cls('scout'));assert.equal(await equipped(),'scout');
  if(process.env.CLASSES_SCREENSHOT)await page.screenshot({path:process.env.CLASSES_SCREENSHOT});
  await page.reload(); await page.waitForFunction(()=>window.projectPhantom);
  assert.equal(await credits(),480);
  assert.equal(await equipped(),'scout');
  await classes();
  assert.match(await el(cls('scout')).innerText(),/EQUIPPED/);
  await tap('#store-close');await tap('#menu-play');
  assert.match(await el('.brief-field-class').innerText(),/Scout/i);
  await tap('#begin-case');
  await page.evaluate(()=>{
    const g=projectPhantom, old=g.emitNoise.bind(g);
    window.noiseRadii=[];
    g.emitNoise=(p,r)=>{noiseRadii.push(r);return old(p,r);};
  });
  const cdp=await page.context().newCDPSession(page);
  const box=await el('#move-stick').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-box.width*.37,id:1}]});
  await page.waitForFunction(()=>noiseRadii.includes(4.6),null,{timeout:12000});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tap('#interact-button');
  assert.ok(await page.evaluate(()=>noiseRadii.includes(8)),'Scout does not mute Interact');
  assert.equal(await page.evaluate(()=>projectPhantom.session.progression.equipClass('investigator').reason),'active-case');
  await page.evaluate(()=>projectPhantom.session.finish('caught'));
  await tap('#return-base');await classes();
  await tap(cls('analyst'));await tap(cls('analyst'));
  assert.equal(await equipped(),'analyst');
  await enter();
  const setup=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;g.stop();
    const a=s.displaced.anchor;
    g.camera.position.set(a.x,1.65,a.z+2.95);
    g.scene.updateMatrixWorld(true);
    const placed=s.emitMovementActivity(a);
    s.addEquipment('uv-light');
    s.emitActivity('state:manifest',a);
    return {record:placed?.key, distance:g.camera.position.z-a.z, role:s.caseClass.id};
  });
  assert.equal(setup.record,'displaced');
  assert.equal(setup.role,'analyst');assert.ok(setup.distance>2.8&&setup.distance<3.1);
  await tap('#scan-button');
  assert.match(await text('#scan-feedback'),/WRONG INSTRUMENT.*MOTION SENSOR/is);
  assert.equal(await page.evaluate(()=>projectPhantom.session.found.size),0,'Generic EM/UV record beyond 2.8 is not boosted');
  await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    s.addEquipment('motion-sensor');
    // Reuse an architectural wall's actual geometry as a test partition.
    const wall=g.house.occluders[0].clone();
    wall.rotation.set(0,Math.PI/2,0);
    wall.position.set(g.camera.position.x,1.35,g.camera.position.z-1.25);
    g.scene.add(wall);g.scene.updateMatrixWorld(true);
    g.house.occluders.push(wall);
  });
  await tap('#scan-button');
  assert.equal(await page.evaluate(()=>projectPhantom.session.found.size),0,'Analyst cannot scan through the partition');
  await page.evaluate(()=>{const g=projectPhantom,w=g.house.occluders.pop();g.scene.remove(w);});
  await tap('#scan-button');
  assert.match(await text('#scan-feedback'),/EVIDENCE CONFIRMED.*DISPLACED OBJECTS/is);
  await page.evaluate(()=>projectPhantom.session.finish('success'));
  await tap('#return-base');
  await page.evaluate(()=>{const g=projectPhantom;g.session.progression.awardCase({caseId:'class-tier-fixture',correct:true,evidenceCount:5});g.refreshProfileUI();});
  await classes();
  assert.equal(await el(cls('quartermaster')).isEnabled(),true);
  await tap(cls('quartermaster'));await tap(cls('quartermaster'));
  assert.equal(await equipped(),'quartermaster');
  await tap('[data-store-tab="equipment"]');await tap('[data-buy-tool="backpack"]');
  await enter();
  assert.equal(await el('[data-inventory-slot]:visible').count(),5);
  await page.evaluate(()=>{
    const s=projectPhantom.session;
    for(const id of ['flashlight','uv-light','thermometer','emf-reader','motion-sensor'])s.addEquipment(id);
  });
  assert.equal(await page.evaluate(()=>projectPhantom.session.addEquipment('writing-book').reason),'full');
  await tap('[data-inventory-slot="4"]');await tap('#drop-item-button');
  assert.equal(await page.evaluate(()=>projectPhantom.session.inventory.count),4);
  await page.evaluate(()=>{const g=projectPhantom;g.collectEquipment('backpack',g.equipmentPickups.find(p=>p.userData.itemId==='backpack'));});
  assert.equal(await el('[data-inventory-slot]:visible').count(),8);
  await page.evaluate(()=>projectPhantom.session.finish('caught'));
  await tap('#replay-case');
  assert.equal(await page.evaluate(()=>projectPhantom.session.inventory.capacity),5,'replay keeps the class but clears Backpack');
  assert.deepEqual(errors,[]);
  console.log('PASS: touch buy/equip/reload/briefing, Scout movement, Analyst physical range and wall, Quartermaster 5/8 and replay');
}finally{await browser.close();}
