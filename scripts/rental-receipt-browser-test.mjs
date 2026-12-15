import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Store/register fixture: begin with an eligible balance. No in-game
  // currency is added outside the reported settlement being verified.
  await page.addInitScript(()=>{
    const key='project-phantom-profile-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({xp:450,credits:500,rewardedCases:[]}));
  });
  const tap=(selector)=>page.locator(selector).tap();
  const text=(selector)=>page.locator(selector).innerText();
  const credits=()=>page.evaluate(()=>projectPhantom.session.progression.credits);
  const visible=(id)=>page.evaluate(id=>projectPhantom.equipmentPickups.find(e=>e.userData.itemId===id).visible,id);
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-open-store');
  const card=id=>page.locator(`[data-buy-tool="${id}"]`).locator('..').locator('..');
  assert.match(await card('residue-sampler').innerText(),/120 CREDITS.*ONE CASE/is);
  assert.match(await card('rf-detector').innerText(),/100 CREDITS.*ONE CASE/is);
  assert.match(await card('backpack').innerText(),/250 CREDITS.*ONE CASE/is);
  assert.match(await text('.store-header p'),/Backpack is optional/i);
  await tap('[data-buy-tool="residue-sampler"]');
  assert.equal(await text('#store-case-spend'),'120');
  assert.equal(await credits(),380);
  await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-open-store');
  assert.equal(await text('#store-case-spend'),'120');
  assert.equal(await credits(),380,'Reload does not re-charge the rental');
  await tap('#store-close');await tap('#menu-play');await tap('#begin-case');
  assert.equal(await visible('residue-sampler'),true);
  assert.equal(await visible('backpack'),false);
  assert.equal(await page.evaluate(()=>projectPhantom.session.inventory.capacity),4);
  await page.evaluate(()=>{
    const s=projectPhantom.session;projectPhantom.stop();
    // Pin only this receipt fixture to the eligible Echo; ordinary
    // profile selection is independently exercised by the case tests.
    if(!s.progression.ownsTool('residue-sampler'))throw new Error('Missing paid Echo rental');
    s.setEntity(2);s.found.add('writing');
  });
  await tap('#journal-button');
  await tap('.entity-choice:enabled');await tap('#submit-identification');
  assert.match(await text('#session-title'),/case closed/i);
  assert.deepEqual(await Promise.all(['gross','spend','net'].map(k=>text(`[data-case-${k}]`))),['+140','−120','+20']);
  assert.equal(await credits(),520,'The result credits only the gross: the rental was already charged');
  for(const selector of ['.case-receipt','#replay-case','#return-base']){
    assert.equal(await page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}),true,`${selector} fits without scrolling in short landscape`);
  }
  if(process.env.RECEIPT_SCREENSHOT)await page.screenshot({path:process.env.RECEIPT_SCREENSHOT});
  await tap('#return-base');await tap('#menu-open-store');
  assert.equal(await text('#store-case-spend'),'0');
  await tap('[data-buy-tool="rf-detector"]');await tap('[data-buy-tool="backpack"]');
  assert.equal(await text('#store-case-spend'),'350');
  await tap('#store-close');await tap('#menu-play');await tap('#begin-case');
  assert.equal(await visible('residue-sampler'),false);
  for(const id of ['backpack','rf-detector'])assert.equal(await visible(id),true);
  await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    g.collectEquipment('backpack',g.equipmentPickups.find(p=>p.userData.itemId==='backpack'));
    s.found.add('displaced');s.finish('caught');
  });
  assert.deepEqual(await Promise.all(['gross','spend','net'].map(k=>text(`[data-case-${k}]`))),['+50','−350','−300']);
  assert.equal(await credits(),220);
  assert.equal(await page.evaluate(()=>projectPhantom.session.inventory.capacity),8);
  await page.setViewportSize({width:393,height:852});
  assert.equal(await page.locator('.case-receipt').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}),true);
  assert.equal(await credits(),220);
  await tap('#replay-case');
  assert.equal(await visible('backpack'),false);
  assert.equal(await visible('rf-detector'),false);
  assert.equal(await page.evaluate(()=>projectPhantom.session.inventory.capacity),4);
  assert.deepEqual(errors,[]);
  console.log('PASS: mobile rental rates, persisted receipt, net win/loss, no double debit, rack expiry, 4/8 slots and portrait layout');
}finally{await browser.close();}
