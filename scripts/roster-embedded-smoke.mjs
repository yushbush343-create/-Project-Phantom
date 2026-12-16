import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5196));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});
  await page.locator('#begin-case').tap({timeout:24000});
  await page.locator('#move-stick').waitFor({state:'visible',timeout:12000});
  await page.locator('#journal-button').tap({timeout:10000});
  assert.ok(await page.locator('#journal-panel').isVisible().catch(()=>false)||await page.locator('.evidence-row').count()>0);
  assert.deepEqual(errors,[]);
  console.log('PASS: APK-embedded web assets, mobile touch menu, fresh case and journal boot without JS errors');
}finally{await browser.close();}
