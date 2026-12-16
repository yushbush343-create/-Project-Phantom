import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT || 5173));
  await page.waitForFunction(()=>window.projectPhantom);
  const tap=selector=>page.locator(selector).tap({timeout:5000});
  await tap('#menu-play');await tap('#begin-case');await tap('#journal-button');
  await tap('#journal-ghosts');
  assert.equal(await page.locator('[data-diary-profile]').count(),ENTITIES.length);
  for (const entity of ENTITIES) {
    await page.locator('[data-diary-profile="'+entity.profile+'"]').evaluate(el=>el.click());
    assert.equal(await page.locator('#session-title').innerText(),entity.name);
    assert.ok((await page.locator('[data-diary-description]').innerText()).length > 25);
    assert.equal(await page.locator('.diary-traits mark').count(),3);
    assert.equal(await page.locator('.diary-traits [data-sealed]').count(),2);
    assert.equal(await page.locator('.diary-readings li').count(),5);
    await page.locator('#diary-index').evaluate(el=>el.click());
  }
  await tap('[data-diary-profile="echo"]');
  if(process.env.DIARY_SCREENSHOT) await page.screenshot({path:process.env.DIARY_SCREENSHOT});
  await tap('#diary-cross');
  assert.match(await page.locator('[data-diary-status]').innerText(),/crossed out/i);
  assert.equal(await page.locator('[data-diary-description]').isVisible(),true,'Crossed-out profiles remain readable');
  await tap('#diary-index');
  assert.match(await page.locator('[data-diary-profile="echo"]').innerText(),/crossed out/i);
  await tap('#journal-ghosts');
  assert.equal(await page.locator('[data-entity]:enabled').count(),0,'Reference pages do not award evidence or unlock reporting');
  await tap('#journal-notes');assert.ok(await page.locator('[data-evidence-note]').count()>0);
  for (const viewport of [{width:393,height:852},{width:680,height:300}]) {
    await page.setViewportSize(viewport);
    for (const id of ['#close-journal','#journal-notes','#journal-ghosts','#toggle-audio']) {
      assert.ok(await page.locator(id).evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=44;}),id+' fits touch viewport');
    }
  }
  await tap('#close-journal');
  assert.equal(await page.evaluate(()=>projectPhantom.session.phase),'playing');
  assert.deepEqual(errors,[]);
  console.log('PASS: 31 Blackthorn diaries, cross-outs, touch layouts and separated evidence');
} finally {await browser.close();}
