import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { TOOL_CATALOG } from '../src/progression/Progression.js';
import { EVIDENCE, ENTITIES, evidenceVariants, selectEntity } from '../src/investigation/CaseFiles.js';

const variants = ENTITIES.flatMap(evidenceVariants);
assert.equal(new Set(variants.map(keys=>[...keys].sort().join(','))).size, variants.length, 'every complete case signature is unique');
for (const signature of variants) {
  assert.equal(new Set(signature).size, 5, 'each case has five possible evidence types');
  for (const key of signature) assert.ok(EVIDENCE[key]?.name && EVIDENCE[key]?.description);
}
const fieldTools = new Set(TOOL_CATALOG.map(tool=>tool.id));
for (const [key, item] of Object.entries(EVIDENCE)) assert.ok(fieldTools.has(item.tool), `${key} must use a defined field tool`);
for (let previous = -1; previous < ENTITIES.length; previous++) {
  const possible = new Set();
  for (let i = 0; i < 100; i++) {
    const chosen = selectEntity(previous, () => i / 100, null, Math.max(...ENTITIES.map(e=>e.minClearance??1)));
    assert.notEqual(chosen, previous);
    possible.add(chosen);
  }
  assert.equal(possible.size, ENTITIES.length - (previous < 0 ? 0 : 1));
}

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) });
try {
  for (const [label, options] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['mobile', devices['iPhone 13']]]) {
    const page = await browser.newPage(options), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => localStorage.setItem('project-phantom-profile-v1', JSON.stringify({ xp: 700, credits: 10000, ownedTools: ['emf-reader', 'uv-light', 'thermometer', 'motion-sensor', 'spirit-box', 'rf-detector', 'writing-book', 'residue-sampler'], rewardedCases: [] })));
    await page.goto('http://127.0.0.1:5173');
    await page.waitForFunction(() => window.projectPhantom && !document.querySelector('#home-screen').hidden);
    await page.evaluate(() => projectPhantom.stop());
    await page.locator('#menu-play').click();

    for (let index = 0; index < ENTITIES.length; index++) {
      await page.evaluate(({ index, toolIds }) => {
        const session = projectPhantom.session;
        session.progression.runPurchases = toolIds.filter(id => !['emf-reader','uv-light','thermometer','motion-sensor','spirit-box','flashlight','laser-projector','writing-book','video-camera'].includes(id));
        session.inventory.setBackpack(true);
        for (const toolId of toolIds) session.inventory.add(toolId);
        session.refreshTools();
        session.setEntity(index);
      }, { index, toolIds: [...new Set(ENTITIES[index].evidence.map(key => EVIDENCE[key].tool))] });
      await page.locator('#begin-case').click();
      // page.evaluate runs in the browser, so the Node-side EVIDENCE import must be passed in.
      const firstKey = await page.evaluate(({ tools, triggers, signature }) => {
        const game = projectPhantom, session = game.session;
        const key = signature[0];
        const record = session.emitActivity(triggers[key], game.camera.position);
        session.setTool(tools[record.key]);
        session.scan();
        session.journal();
        return record.key;
      }, {
        tools: Object.fromEntries(Object.entries(EVIDENCE).map(([key, item]) => [key, item.tool])),
        triggers: Object.fromEntries(Object.entries(EVIDENCE).map(([key, item]) => [key, item.trigger])),
        signature: ENTITIES[index].evidence
      });
      assert.ok(ENTITIES[index].evidence.includes(firstKey), 'activity evidence belongs to the active identity signature');
      assert.equal(await page.locator('.evidence-row.found').count(), 1, 'a single activity can produce one confirmed clue');
      assert.equal(await page.locator(`[data-entity="${index}"]`).isEnabled(), true, 'partial evidence permits an early identification');
      await page.locator(`[data-entity="${index}"]`).click();
      assert.equal(await page.locator("#replay-case").isVisible(), false, "Tapping a suspect should not immediately complete the case");
      await page.locator("#submit-identification").click();
      assert.ok(await page.getByText('INVESTIGATION COMPLETE').isVisible());
      await page.locator('#replay-case').click();
      assert.equal(await page.evaluate(() => projectPhantom.session.found.size), 0, 'replay clears evidence');
      assert.equal(await page.evaluate(() => projectPhantom.session.phase), 'briefing');
    }
    assert.deepEqual(errors, []);
    console.log(`PASS: ${label} activity evidence, partial identification, ${ENTITIES.length} ghost identities, and replay`);
    await page.close();
  }
} finally {
  await browser.close();
}
