import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const key='project-phantom-profile-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({xp:450,credits:500,ownedClasses:['scout'],equippedClassId:'scout'}));
  });
  const el=s=>page.locator(s),tap=s=>el(s).tap(),txt=s=>el(s).innerText();
  const perk=id=>`[data-perk-action="${id}"]`;
  const profile=()=>page.evaluate(()=>{const p=projectPhantom.session.progression;return [p.equippedPerk.id,p.credits,p.equippedClass.id];});
  const shop=async()=>{await tap('#menu-open-store');await tap('[data-store-tab="perks"]');};
  const start=async()=>{await tap('#store-close');await tap('#menu-play');await tap('#begin-case');};
  const returnBase=async()=>{await page.evaluate(()=>projectPhantom.session.finish('caught'));await tap('#return-base');};
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await shop();
  assert.equal(await el('[data-perk]').count(),4);
  await tap(perk('quiet-scan'));
  assert.deepEqual(await profile(),['none',410,'scout']);
  assert.match(await txt(perk('quiet-scan')),/^EQUIP$/);
  await tap(perk('quiet-scan'));
  await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  assert.deepEqual(await profile(),['quiet-scan',410,'scout']);
  await shop();
  if(process.env.PERKS_SCREENSHOT)await page.screenshot({path:process.env.PERKS_SCREENSHOT});
  await start();
  await page.evaluate(()=>{
    const g=projectPhantom;
    window.testNoise=[];
    const emit=g.emitNoise.bind(g);
    g.emitNoise=(p,r)=>{testNoise.push(r);return emit(p,r);};
    g.session.addEquipment('motion-sensor');
  });
  await tap('#scan-button');await tap('#interact-button');
  assert.deepEqual(await page.evaluate(()=>testNoise),[4,8]);
  assert.equal(await page.evaluate(()=>projectPhantom.session.caseClass.footstepRadius),4.6);
  assert.equal(await page.evaluate(()=>projectPhantom.session.progression.equipPerk('none').reason),'active-case');
  const contact=async(seconds)=>page.evaluate(dt=>{
    const g=projectPhantom,s=g.session;
    g.stop();
    g.ghostAI.group.visible=true;
    g.ghostAI.group.position.copy(g.camera.position);
    g.ghostAI.state='hunt';
    s.lastGhostState='hunt';
    const sight=g.ghostAI.hasLineOfSight;
    g.ghostAI.hasLineOfSight=()=>true;
    s.update(dt);
    g.ghostAI.hasLineOfSight=sight;
    return s.phase;
  },seconds);
  assert.notEqual(await contact(1.55),'playing','Default contact threshold still catches');
  await tap('#return-base');await shop();await tap(perk('long-beam'));await tap(perk('long-beam'));
  await start();
  assert.match(await txt('.brief-field-perk'),/Long Beam/i);
  assert.deepEqual(await page.evaluate(()=>{
    const g=projectPhantom;return [g.flashlight.distance,g.session.casePerk.scanNoise,g.session.casePerk.contactSeconds];
  }),[25,5,1.4]);
  await returnBase();await shop();await tap(perk('steady-nerves'));await tap(perk('steady-nerves'));
  await start();
  assert.equal(await page.evaluate(()=>projectPhantom.flashlight.distance),22);
  assert.equal(await contact(1.55),'playing','Steady Nerves gives the extra escape window');
  assert.notEqual(await contact(.17),'playing','Sustained contact still catches');
  await tap('#return-base');await shop();await tap(perk('none'));await start();
  assert.equal(await page.evaluate(()=>projectPhantom.session.casePerk.id),'none');
  assert.deepEqual(errors,[]);
  console.log('PASS: touch perk shop and persistence; 4 m scans, existing 25 m light, 1.7 s hunt threshold and reverting to None');
}finally{await browser.close();}
