import { chromium, devices } from 'playwright';

const browser = await chromium.launch({ headless:true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath:process.env.CHROMIUM_EXECUTABLE_PATH, args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] } : {}) });
const check = (name, result) => { if(!result) throw new Error(`FAIL: ${name}`); console.log(`PASS: ${name}`); };
try {
  for (const [name, options] of [['desktop',{viewport:{width:1280,height:800}}], ['mobile', devices['iPhone 13']]]) {
    const page = await browser.newPage(options);
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5173');
    await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
    await page.locator("#menu-play").click();
    await page.locator("#begin-case").click();
    await page.evaluate(() => {
      const g=projectPhantom; g.stop();
      if (window.devicePixelRatio > 1) { g.renderer.setPixelRatio(.5); g.onResize(); }
      g.camera.position.set(0,1.65,5.4); g.controls.yaw=Math.PI; g.controls.pitch=0; g.controls.update(0); g.camera.updateMatrixWorld(true); g.house.door.updateMatrixWorld(true);
      for(let i=0;i<25;i++)g.controls.tryMove(0,g.camera.position.z+.05);
    });
    check(`${name}: closed front door blocks movement`, await page.evaluate(() => projectPhantom.camera.position.z < 6.1));
    await page.locator('#interact-button').click();
    check(`${name}: interaction opens front door`, await page.evaluate(() => projectPhantom.house.door.userData.open));
    await page.evaluate(() => {const g=projectPhantom; for(let i=0;i<130;i++)g.controls.tryMove(0,g.camera.position.z+.05); g.update(.016); g.camera.updateMatrixWorld(true); g.renderer.render(g.scene,g.camera);});
    check(`${name}: doorway leads into the yard`, await page.evaluate(() => projectPhantom.camera.position.z > 10));
    check(`${name}: roof is visible outside`, await page.evaluate(() => projectPhantom.house.roofGroup.visible));
    await page.evaluate(() => { const g=projectPhantom; g.camera.position.set(0,1.65,11.5);g.controls.yaw=0;g.controls.pitch=0;g.controls.update(0);g.camera.updateMatrixWorld(true);g.renderer.render(g.scene,g.camera); });
    await page.screenshot({path:`/tmp/project-phantom-${name}-yard.png`});
    await page.evaluate(() => {const g=projectPhantom; for(let i=0;i<160;i++)g.controls.tryMove(0,g.camera.position.z-.05); g.update(.016);});
    check(`${name}: player can return inside`, await page.evaluate(() => projectPhantom.camera.position.z < 4));
    check(`${name}: roof hides again indoors`, await page.evaluate(() => !projectPhantom.house.roofGroup.visible));
    await page.evaluate(() => { const g=projectPhantom;g.camera.position.set(3,1.65,4.6);for(let i=0;i<30;i++)g.controls.tryMove(3,g.camera.position.z+.05); });
    check(`${name}: front walls block passage`, await page.evaluate(() => projectPhantom.camera.position.z < 6.3));
    await page.evaluate(() => { const g=projectPhantom;g.camera.position.set(0,1.65,13.8);for(let i=0;i<100;i++)g.controls.tryMove(0,g.camera.position.z+.05); });
    check(`${name}: yard has a bounded gate`, await page.evaluate(() => projectPhantom.camera.position.z <= 14.56));
    await page.evaluate(() => {
      const g=projectPhantom;
      g.camera.position.set(-0.6,1.65,8.2);g.camera.lookAt(-0.936,1.65,7.32);g.camera.updateMatrixWorld(true);g.house.door.updateMatrixWorld(true);
      g.interact();
    });
    check(`${name}: open door can be closed from the yard`, await page.evaluate(() => !projectPhantom.house.door.userData.open));
    await page.evaluate(() => {
      const g=projectPhantom; g.house.door.userData.open=true;g.house.door.rotation.y=-Math.PI/2;
      g.camera.position.set(-0.6,1.65,6.5);g.camera.lookAt(-0.936,1.65,7.32);g.camera.updateMatrixWorld(true);g.house.door.updateMatrixWorld(true);g.interact();
    });
    check(`${name}: door cannot close onto the player`, await page.evaluate(() => projectPhantom.house.door.userData.open && document.querySelector('#runtime-status').textContent === 'STEP CLEAR OF THE DOOR'));
    await page.evaluate(() => projectPhantom.session.reset());
    check(`${name}: replay restores the closed door`, await page.evaluate(() => !projectPhantom.house.door.userData.open && projectPhantom.house.door.rotation.y===0));
    check(`${name}: no runtime errors`, errors.length===0);
    await page.close();
  }
} finally { await browser.close(); }
