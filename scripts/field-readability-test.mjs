import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({ viewport: { width: 915, height: 401 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(() => window.projectPhantom);
  await page.evaluate(() => projectPhantom.stop());
  await page.locator('#menu-settings').tap();
  const withinViewport = (selector) => page.$eval(selector, el => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth;
  });
  assert.ok(await withinViewport('#hud-close'), 'Landscape Settings close stays onscreen');
  await page.locator('#hud-close').tap();
  await page.locator('#menu-play').tap();
  assert.ok(!/WASD/.test(await page.locator('.case-footer:visible').innerText()), 'Touch briefing shows touch instructions');
  await page.locator('#begin-case').tap();
  assert.match(await page.locator('#case-objective').innerText(), /pick up.*flashlight/i);
  assert.ok(await page.locator('#equipment-bearing').isVisible(), 'The rack direction is visible at spawn');

  const metrics = await page.evaluate(() => {
    const g = projectPhantom;
    g.collectFlashlight();
    return { carried: g.hasFlashlight, held: g.heldEquipment?.userData?.itemId, marker: !document.querySelector('#equipment-bearing').hidden };
  });
  assert.deepEqual(metrics, { carried: true, held: 'flashlight', marker: false });
  await page.setViewportSize({width:393,height:852});
  await page.evaluate(() => projectPhantom.session.addEquipment('thermometer'));
  assert.equal(await page.evaluate(() => projectPhantom.heldEquipment.userData.itemId), 'thermometer');
  const hit = () => page.$eval('#drop-item-button', el => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button')?.id;
  });
  assert.equal(await hit(), 'drop-item-button', 'Drop owns its touch target with a selected instrument');
  await page.locator('#drop-item-button').tap();
  assert.ok(await page.evaluate(() => !projectPhantom.session.inventory.slots.includes('thermometer')), 'Tapping Drop removes the selected instrument');
  await page.evaluate(() => projectPhantom.session.addEquipment('backpack'));
  await page.setViewportSize({width:360,height:780});
  assert.equal(await hit(), 'drop-item-button', 'Drop remains tappable with eight visible slots');
  await page.setViewportSize({width:915,height:401});
  await page.locator('#journal-button').tap();
  assert.ok(await withinViewport('#close-journal'), 'Journal return is visible without scrolling');
  assert.equal(await page.locator('.entity-choice:disabled').first().evaluate(el => getComputedStyle(el).opacity), '1', 'Unselectable profiles stay readable');
  await page.locator('#close-journal').tap();
  assert.equal(await page.evaluate(() => projectPhantom.session.phase), 'playing');
  assert.deepEqual(errors, []);
  console.log('PASS: settings, touch briefing, rack direction, held tools, drop, and journal on touch');
} finally { await browser.close(); }
