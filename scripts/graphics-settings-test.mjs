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
  await page.locator('#hud-customize').click({ force: true });

  check('graphics quality controls are available in settings', await page.locator('#graphics-quality').isVisible());
  check('balanced graphics is the safe default', await page.locator('[data-graphics-preset="balanced"]').getAttribute('aria-pressed') === 'true');
  await page.screenshot({ path: '/tmp/project-phantom-graphics-settings.png' });

  await page.locator('[data-graphics-preset="performance"]').click();
  check('performance preset reduces render resolution', await page.evaluate(() => projectPhantom.renderer.getPixelRatio() <= 1));
  check('performance preset updates its selected state', await page.locator('[data-graphics-preset="performance"]').getAttribute('aria-pressed') === 'true');

  await page.locator('[data-graphics-preset="quality"]').click();
  const quality = await page.evaluate(() => ({
    pixelRatio: projectPhantom.renderer.getPixelRatio(),
    fogFar: projectPhantom.scene.fog.far,
    exposure: projectPhantom.renderer.toneMappingExposure
  }));
  check('quality preset raises the render resolution cap', quality.pixelRatio > 1);
  check('quality preset applies its visual profile', quality.fogFar > 48 && quality.exposure > 1.32);

  await page.reload();
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  check('graphics preference persists after reload', await page.evaluate(() => projectPhantom.renderer.getPixelRatio() > 1 && projectPhantom.scene.fog.far > 48));
  check('graphics settings load without runtime errors', errors.length === 0);
} finally {
  await browser.close();
}
