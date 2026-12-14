import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
  for (const [name, options] of [['desktop', {viewport:{width:1280,height:720}}], ['touch', devices['iPhone 13']]]) {
    const page = await browser.newPage(options);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5173');
    await page.waitForFunction(() => window.projectPhantom);
    const press = selector => name === 'touch' ? page.locator(selector).tap() : page.locator(selector).click();
    const feedback = () => page.locator('#scan-feedback').innerText();
    await page.evaluate(() => projectPhantom.stop());
    await press('#menu-play');
    await press('#begin-case');
    await press('#scan-button');
    assert.match(await feedback(), /equip an investigation instrument/i, 'Scanning empty-handed explains what to do');
    const record = await page.evaluate(() => {
      const g = projectPhantom, s = g.session;
      s.setEntity(0);
      s.addEquipment('emf-reader');
      return s.emitActivity('state:patrol', g.camera.position);
    });
    assert.equal(record.key, 'cold', 'Use a Cold spot that requires the standard Thermometer');
    await press('#scan-button');
    const missing = await feedback();
    assert.match(missing, /thermometer/i, 'The missing instrument is named even when not carried');
    assert.match(missing, /pick.*up.*equipment rack/i, 'A missing starter tool points to the equipment rack');
    assert.equal(await page.evaluate(() => projectPhantom.session.activity.pendingCount), 1);
    await page.evaluate(() => {
      const s = projectPhantom.session;
      projectPhantom.collectEquipment('thermometer', projectPhantom.equipmentPickups.find(item => item.userData.itemId === 'thermometer'));
      s.setTool('emf-reader');
    });
    await press('#scan-button');
    const carried = await feedback();
    assert.match(carried, /thermometer/i);
    if (name === 'touch') {
      assert.match(carried, /tap TOOL/i);
      assert.doesNotMatch(carried, /\bpress T\b|\bwith T\b/i);
    } else {
      assert.match(carried, /press T/i);
    }
    await press('#tool-button');
    await press('#scan-button');
    assert.match(await feedback(), /evidence confirmed.*cold spot/is);
    assert.equal(await page.evaluate(() => projectPhantom.session.activity.pendingCount), 0);
    await press('#drop-item-button');
    await page.evaluate(() => {
      const g = projectPhantom;
      g.session.activity.clear();
      g.session.emitActivity('state:patrol', g.camera.position);
    });
    await press('#scan-button');
    assert.match(await feedback(), /thermometer.*recover it where you dropped it/is,
      'A dropped instrument does not send the player back to the rack');
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS ${name}: empty hand, missing instrument, correct controls, and successful scan`);
  }
} finally { await browser.close(); }
