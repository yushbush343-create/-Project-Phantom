import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) });
try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto('http://127.0.0.1:5173');
  await desktop.waitForFunction(() => window.projectPhantom && !document.querySelector('#home-screen').hidden);
  await desktop.screenshot({ path: '/tmp/project-phantom-home.png' });
  assert.equal(await desktop.locator('#home-screen').isVisible(), true);
  await desktop.locator('#menu-play').click();
  await desktop.locator('#begin-case').click();
  assert.equal(await desktop.evaluate(() => projectPhantom.session.phase), 'playing');

  const evidence = await desktop.evaluate(() => {
    const game = projectPhantom, session = game.session;
    session.addEquipment('thermometer');
    session.addEquipment('emf-reader');
    session.setEntity(0);
    const record = session.emitActivity('state:patrol', game.camera.position);
    const correctTool = session.activity.records.find(item => item.id === record.id);
    const evidenceTool = ({ cold: 'thermometer', imprint: 'uv-light', resonance: 'emf-reader', displaced: 'motion-sensor', whisper: 'spirit-box', static: 'rf-detector', ultraviolet: 'uv-light', writing: 'writing-book', ectoplasm: 'residue-sampler' })[correctTool.key];
    const wrong = session.tools.find(tool => tool.id !== evidenceTool);
    session.setTool(wrong.id); session.scan();
    const rejected = session.found.size === 0 && session.activity.pendingCount > 0;
    session.setTool(evidenceTool); session.scan();
    return { rejected, found: session.found.size, key: correctTool.key };
  });
  assert.equal(evidence.rejected, true, 'wrong tool leaves the activity unconfirmed');
  assert.equal(evidence.found, 1, 'correct tool confirms the activity');
  await desktop.locator('#journal-button').click();
  assert.equal(await desktop.locator('.evidence-row.found').count(), 1);
  assert.equal(await desktop.locator('[data-entity]').evaluateAll(items => items.some(item => !item.disabled)), true, 'partial evidence allows identification');
  await desktop.screenshot({ path: '/tmp/project-phantom-activity-journal.png' });
  await desktop.screenshot({ path: '/tmp/project-phantom-desktop-case-journal.png' });
  await desktop.locator('#close-journal').click();

  const startZ = await desktop.evaluate(() => projectPhantom.camera.position.z);
  await desktop.keyboard.down('KeyW'); await desktop.waitForTimeout(700); await desktop.keyboard.up('KeyW');
  assert.ok((await desktop.evaluate(() => projectPhantom.camera.position.z)) < startZ, 'desktop keyboard moves the investigator');

  await desktop.close();
  const mobile = await browser.newPage({ ...devices['iPhone 13'] });
  const mobileErrors = [];
  mobile.on('pageerror', error => mobileErrors.push(error.message));
  await mobile.goto('http://127.0.0.1:5173', { waitUntil: 'domcontentloaded' });
  await mobile.waitForFunction(() => window.projectPhantom && !document.querySelector('#home-screen').hidden);
  await mobile.screenshot({ path: '/tmp/project-phantom-mobile-home.png' });
  await mobile.locator('#menu-play').click();
  await mobile.locator('#begin-case').click();
  assert.equal(await mobile.locator('#move-stick').isVisible(), true);
  const rect = await mobile.locator('#move-stick').boundingBox();
  const before = await mobile.evaluate(() => projectPhantom.camera.position.z);
  await mobile.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await mobile.mouse.down();
  await mobile.mouse.move(rect.x + rect.width / 2, rect.y + rect.height * .2, { steps: 5 });
  await mobile.waitForTimeout(700);
  await mobile.mouse.up();
  assert.ok((await mobile.evaluate(() => projectPhantom.camera.position.z)) < before, 'mobile joystick moves the investigator');
  await mobile.locator('#journal-button').click();
  assert.equal(await mobile.locator('#close-journal').isVisible(), true);
  await mobile.screenshot({ path: '/tmp/project-phantom-mobile-case-journal.png' });
  assert.deepEqual(errors, []);
  assert.deepEqual(mobileErrors, []);
  console.log('PASS: desktop/mobile smoke, activity evidence, tool validation, partial identification, and controls');
} finally {
  await browser.close();
}
