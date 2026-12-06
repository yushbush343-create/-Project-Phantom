import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { EVIDENCE, ENTITIES, selectEntity } from '../src/investigation/CaseFiles.js';

assert.equal(new Set(ENTITIES.map(e => [...e.evidence].sort().join(','))).size, ENTITIES.length, 'each entity has a unique signature');
for (const entity of ENTITIES) {
  assert.equal(new Set(entity.evidence).size, 5, 'each entity requires five distinct evidence types');
  for (const key of entity.evidence) assert.ok(EVIDENCE[key]?.name && EVIDENCE[key]?.description);
}
const fieldTools = new Set(['thermometer', 'uv-light', 'emf-reader', 'motion-sensor', 'spirit-box', 'rf-detector', 'writing-book', 'residue-sampler']);
for (const [key, evidence] of Object.entries(EVIDENCE)) {
  assert.ok(fieldTools.has(evidence.tool), `${key} must require a real investigation tool`);
}
for (let previous = -1; previous < ENTITIES.length; previous++) {
  const possible = new Set();
  for (let i = 0; i < 100; i++) {
    const chosen = selectEntity(previous, () => i / 100);
    assert.notEqual(chosen, previous);
    possible.add(chosen);
  }
  assert.equal(possible.size, ENTITIES.length - (previous < 0 ? 0 : 1));
}
console.log('PASS: distinct evidence signatures and non-repeating random selection');
const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? {executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']} : {})});
try {
  for (const [label,options] of [['desktop',{viewport:{width:1440,height:900}}],['mobile',devices['iPhone 13']]]) {
    const page = await browser.newPage(options); const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5173');
    await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
    if (process.env.CHROMIUM_EXECUTABLE_PATH) await page.evaluate(() => { projectPhantom.renderer.setPixelRatio(.5);projectPhantom.onResize(); });
    await page.evaluate(() => projectPhantom.stop());
    assert.equal(await page.evaluate(() => projectPhantom.ghostAI.profileKey), ENTITIES[await page.evaluate(() => projectPhantom.session.entityIndex)].profile, 'initial case configures the entity');
    for (let index = 0; index < ENTITIES.length; index++) {
      // Force each case in turn so the whole field guide is exercised, not a random subset.
      await page.evaluate(index => {projectPhantom.session.setEntity(index);}, index);
      if (index === 0) await page.locator("#menu-play").click();
      await page.locator("#begin-case").click();
      await page.evaluate(() => { const g=projectPhantom; const sites=[[0,3.72],[-4.56,-2.4],[.84,-5.64],[-6.3,3.55],[4.55,-2.8]]; sites.forEach(([x,z],i)=>{g.camera.position.set(x,1.65,z);g.session.setTool(g.session.requiredToolForSite(i));g.session.scan();}); });
      await page.locator('#journal-button').click();
      const displayed = await page.locator('.evidence-row.found strong').allTextContents();
      assert.deepEqual(displayed, ENTITIES[index].evidence.map(key => EVIDENCE[key].name));
      const profiles = await page.locator('.entity-choice small:not(.entity-tell)').allTextContents();
      assert.deepEqual(profiles, ENTITIES.map(e => e.evidence.map(key => EVIDENCE[key].name).join(' · ')));
      if (index === 1) await page.screenshot({path:`/tmp/project-phantom-${label}-case-journal.png`});
      await page.locator(`[data-entity="${index}"]`).click();
      assert.ok(await page.getByText('INVESTIGATION COMPLETE').isVisible());
      assert.equal(await page.locator('.case-panel').evaluate(el => el.scrollTop), 0, 'result opens at the top');
      assert.ok((await page.locator('.case-lead').textContent()).includes(ENTITIES[index].name));
      await page.locator('#replay-case').click();
      assert.notEqual(await page.evaluate(() => projectPhantom.session.entityIndex), index);
      assert.equal(await page.evaluate(() => projectPhantom.session.found.size), 0);
      assert.equal(await page.locator('.case-panel').evaluate(el => el.scrollTop), 0, 'briefing opens at the top');
    }
    assert.deepEqual(errors, []);
    console.log(`PASS: ${label} records five clues and identifies all three profiles, and replay resets`);
    await page.close();
  }
} finally { await browser.close(); }
