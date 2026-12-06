import { chromium, devices } from 'playwright';

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) });
const check = (message, passed) => { if (!passed) throw new Error(`FAIL: ${message}`); console.log(`PASS: ${message}`); };
try {
  const page = await browser.newPage({ ...devices['iPhone 13'] });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  await page.locator("#menu-play").click();
    await page.locator("#begin-case").click();
  await page.evaluate(() => { const g = window.projectPhantom; g.stop(); g.controls.colliders = []; });
  const client = await page.context().newCDPSession(page);
  const box = await page.locator('#move-stick').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const first = { x: cx, y: cy, id: 1 };
  await client.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[first]});
  await client.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{ ...first, y: cy - box.width * .01 }]});
  await page.waitForTimeout(50);
  check('joystick dead zone prevents accidental drift', await page.evaluate(() => projectPhantom.controls.move.y === 0));
  const stickMoved = { ...first, y: cy - box.width * .25 };
  await client.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[stickMoved]});
  check('joystick reports a proportional forward input', await page.evaluate(() => projectPhantom.controls.move.y < -.6 && projectPhantom.controls.move.y > -.9));
  const look = { x: 210, y: 300, id: 2 };
  await client.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[stickMoved, look]});
  const lookMoved = { ...look, x: look.x + 70, y: look.y + 20 };
  await client.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[stickMoved, lookMoved]});
  await page.waitForTimeout(100);
  const both = await page.evaluate(() => ({ yaw: projectPhantom.controls.yaw, pitch: projectPhantom.controls.pitch, move: projectPhantom.controls.move.y }));
  check('a second finger looks while the joystick remains held', both.yaw < -.2 && both.pitch < 0 && both.move < -.6);
  await client.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[lookMoved]});
  await page.waitForTimeout(100);
  check('lifting the look finger does not stop the joystick', await page.evaluate(() => projectPhantom.controls.lookPointer === null && projectPhantom.controls.move.y < -.6));
  await client.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  check('lifting the joystick finger stops movement and recenters the knob', await page.evaluate(() => projectPhantom.controls.stickPointer === null && projectPhantom.controls.move.x === 0 && projectPhantom.controls.move.y === 0 && document.querySelector('#move-knob').style.transform.includes('0px')));

  const direction = await page.evaluate(() => {
    const g = projectPhantom, c = g.controls;
    g.camera.position.set(0, 1.65, 0); c.yaw = Math.PI / 2; c.move.y = -1; c.update(.1);
    return { x: g.camera.position.x, z: g.camera.position.z };
  });
  check('forward movement follows the direction of view after turning', direction.x < -.3 && Math.abs(direction.z) < .001);
  await page.evaluate(() => projectPhantom.controls.resetInput());

  await client.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[first]});
  await client.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[stickMoved]});
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  check('focus loss clears held movement', await page.evaluate(() => projectPhantom.controls.move.y === 0 && projectPhantom.controls.stickPointer === null));
  await client.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  await client.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[first]});
  await client.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[stickMoved]});
  await page.evaluate(() => projectPhantom.session.journal());
  check('opening the journal clears held controls', await page.evaluate(() => projectPhantom.controls.move.y === 0 && projectPhantom.controls.stickPointer === null));
  await client.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  await page.locator('#close-journal').click();
  await client.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[first]});
  await client.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[stickMoved]});
  await client.send('Input.dispatchTouchEvent', {type:'touchCancel', touchPoints:[]});
  check('touch cancellation stops and recenters the joystick', await page.evaluate(() => projectPhantom.controls.move.y === 0 && projectPhantom.controls.stickPointer === null));

  await page.locator('#hud-customize').click();
  await page.screenshot({path:'/tmp/project-phantom-mobile-controls-settings.png'});
  await page.locator('#look-sensitivity').evaluate(el => { el.value = '1.5'; el.dispatchEvent(new Event('input', { bubbles:true })); });
  await page.locator('#stick-size').evaluate(el => { el.value = '140'; el.dispatchEvent(new Event('input', { bubbles:true })); });
  check('touch settings update controls', await page.evaluate(() => projectPhantom.controls.touchSensitivity === 1.5 && Math.round(document.querySelector('#move-stick').getBoundingClientRect().width) === 140));
  await page.reload();
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  await page.locator("#menu-play").click();
  check('touch settings persist across reload', await page.evaluate(() => projectPhantom.controls.touchSensitivity === 1.5 && Math.round(document.querySelector('#move-stick').getBoundingClientRect().width) === 140));
  check('no mobile runtime errors', errors.length === 0);
} finally { await browser.close(); }
