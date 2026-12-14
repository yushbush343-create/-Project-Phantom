import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({viewport:{width:900,height:470}});
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(() => window.projectPhantom);
  const exterior = await page.evaluate(() => {
    const g = projectPhantom;
    g.stop();
    return {
      spawnOutside: g.house.spawn.z > 6.84,
      driveway: Boolean(g.house.group.getObjectByName('DrivewayApproach')),
      roof: g.house.roofGroup.children.some(child => child.isMesh),
      rackGuide: g.equipmentStation.routeMarker.children.some(child => child.isMesh),
      entryLandmark: Boolean(g.house.group.getObjectByName('BlackthornHallLandmark')),
    };
  });
  assert.deepEqual(exterior,{spawnOutside:true,driveway:true,roof:true,rackGuide:true,entryLandmark:true});
  console.log('PASS: exterior spawn, driveway, roof, guided rack and foyer landmark');
} finally { await browser.close(); }
