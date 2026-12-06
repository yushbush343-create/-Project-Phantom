import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) });
const check = (name, passed) => { if (!passed) throw new Error(`FAIL: ${name}`); console.log(`PASS: ${name}`); };

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(() => window.projectPhantom);
  await page.locator("#menu-play").click();
    await page.locator("#begin-case").click();
  await page.evaluate(() => projectPhantom.stop());

  const props = [
    ['living-room coffee table', 0, 0.54],
    ['overturned chair', -5.34, 0.6],
    ['bathroom sink', -4.92, 5.04],
    ['bedside cabinet', 7.02, -6.48],
    ['bedroom wardrobe', 7.94, -3.72],
    ['foyer console table', -2.64, 6.18],
    ['kitchen dining table', -6.66, -2.34],
    ['east-hall study desk', 7.74, 3.72],
    ['living-room piano', -0.24, -7.0],
    ['living-room armchair', -2.4, 0.36],
    ['living-room floor lamp', 2.4, -1.56]
  ];
  for (const [name, x, z] of props) {
    const blocked = await page.evaluate(({ x, z }) => {
      const game = projectPhantom;
      game.camera.position.set(x, 1.65, z);
      game.controls.tryMove(x + 0.04, z);
      return Math.abs(game.camera.position.x - x) < 0.001 && Math.abs(game.camera.position.z - z) < 0.001;
    }, { x, z });
    check(`${name} blocks player movement`, blocked);
  }

  const passage = await page.evaluate(() => {
    const game = projectPhantom;
    game.camera.position.set(3.36, 1.65, 0.6);
    game.controls.tryMove(3.24, 0.6);
    return Math.abs(game.camera.position.x - 3.24) < 0.001;
  });
  check('nearby room passage remains open beside the living-room table', passage);

  const roomDetails = await page.evaluate(() => {
    const game = projectPhantom;
    return {
      bathroomMirror: !!game.house.group.getObjectByName('BathroomMirror'),
      bathroomTowel: !!game.house.group.getObjectByName('BathroomHangingTowel'),
      kitchenBacksplash: !!game.house.group.getObjectByName('KitchenBacksplash'),
      bedroomWardrobe: !!game.house.group.getObjectByName('BedroomWardrobe'),
      bathroomLight: !!game.lighting.bathroom && game.lighting.bathroom.intensity > 0,
      foyerDressing: !!game.house.group.getObjectByName('FoyerDressing'),
      kitchenDining: !!game.house.group.getObjectByName('KitchenDining'),
      eastHallStudy: !!game.house.group.getObjectByName('EastHallStudy'),
      livingRoom: !!game.house.group.getObjectByName('LivingRoomDressing')
    };
  });
  for (const [key, label] of Object.entries({
    bathroomMirror: 'bathroom has a mirror detail',
    bathroomTowel: 'bathroom has hanging towel dressing',
    kitchenBacksplash: 'kitchen has a distinct backsplash',
    bedroomWardrobe: 'bedroom has wardrobe dressing',
    bathroomLight: 'bathroom has its own cool practical light',
    foyerDressing: 'foyer has an arrival console and coat rail',
    kitchenDining: 'kitchen has a dining table set for an unfinished meal',
    eastHallStudy: 'east hall has a study corner',
    livingRoom: 'living room has a piano focal point, armchair and floor lamp'
  })) check(label, roomDetails[key]);

  const clueReach = await page.evaluate(() => {
    const game = projectPhantom, sites = [[0,3.72],[-4.56,-2.4],[0.84,-5.64],[-5.55,4.45],[4.55,-2.8]];
    return sites.map(([x,z]) => { let ok = false;
      for (let a = 0; a < 24 && !ok; a++) for (const d of [0.4,0.8,1.2]) {
        const px = x + Math.cos(a/24*Math.PI*2)*d, pz = z + Math.sin(a/24*Math.PI*2)*d;
        game.camera.position.set(px - 0.01, 1.65, pz); const bx = game.camera.position.x;
        game.controls.tryMove(px, pz); if (Math.abs(game.camera.position.x - px) < 0.001) { ok = true; break; } game.camera.position.x = bx; }
      return ok; });
  });
  check('every scan clue site has a standable position within scan range', clueReach.every(Boolean));

  const portals = [
    ['kitchen doorway', { x: -3.84, z: -3.96 }, { x: -2.4, z: -3.96 }],
    ['bedroom doorway', { x: 3.66, z: -1.44 }, { x: 3.66, z: -2.88 }],
    ['bathroom doorway', { x: -3.36, z: 3.24 }, { x: -5.04, z: 3.24 }]
  ];
  for (const [name, from, to] of portals) {
    const open = await page.evaluate(({ from, to }) => {
      const game = projectPhantom;
      game.camera.position.set(from.x, 1.65, from.z);
      game.controls.tryMove(to.x, to.z);
      return Math.abs(game.camera.position.x - to.x) < 0.001 && Math.abs(game.camera.position.z - to.z) < 0.001;
    }, { from, to });
    check(`${name} is traversable`, open);
  }
  const newGameplay = await page.evaluate(() => {
    const game = projectPhantom;
    return {
      resized: Math.abs(game.house.group.scale.x - 1.2) < 0.001,
      outdoorSpawn: game.house.spawn.z > 9,
      flashlightStartsUncollected: game.hasFlashlight === false && game.house.flashlightPickup?.visible === true,
      closetExists: !!game.house.closet && game.house.closet.userData.hidePosition,
      closetHidesPlayer: (() => { game.enterCloset(); const hidden = game.isHiding; const doorsClosed = game.house.closet.userData.doors.visible; const sight = game.ghostAI.hasLineOfSight(game.camera.position); game.ghostAI.setState('hunt'); game.session.contactTime=0; game.session.update(2); const safeDuringHunt = game.session.contactTime===0; game.exitCloset(); game.ghostAI.reset(); return hidden && doorsClosed && !sight && safeDuringHunt && !game.isHiding; })()
    };
  });
  await page.locator('#flashlight-button').click();
  const flashlightLocked = await page.evaluate(() => !projectPhantom.flashlight.visible && document.querySelector('#runtime-status').textContent === 'FLASHLIGHT NOT FOUND');
  check('flashlight cannot be used before pickup', flashlightLocked);
  const flashlightInteraction = await page.evaluate(() => {
    const game = projectPhantom;
    game.camera.position.copy(game.house.spawn);
    game.controls.yaw = 0; game.controls.pitch = 0;
    game.camera.rotation.order = 'YXZ'; game.camera.rotation.y = 0; game.camera.rotation.x = 0;
    game.interact();
    return game.hasFlashlight && !game.house.flashlightPickup.visible;
  });
  for (const [key, label] of Object.entries({
    resized: 'house is enlarged to the planned scale',
    outdoorSpawn: 'investigation begins outside the house',
    flashlightStartsUncollected: 'flashlight must be picked up before use',
    closetExists: 'a designed hiding closet is present',
    closetHidesPlayer: 'hiding makes the player undetectable and can be exited'
  })) check(label, newGameplay[key]);
  const closetInteraction = await page.evaluate(() => {
    const game = projectPhantom;
    game.camera.position.set(1.86,1.65,3.36);
    game.controls.yaw=0;game.controls.pitch=0;
    game.camera.rotation.order='YXZ';game.camera.rotation.y=0;game.camera.rotation.x=0;
    game.interact();
    const entered=game.isHiding;
    game.interact();
    return entered&&!game.isHiding;
  });
  check('outdoor flashlight is collected by aiming and interacting', flashlightInteraction);
  await page.evaluate(() => {
    const game=projectPhantom;
    game.camera.position.copy(game.house.spawn);
    game.controls.yaw=0;game.controls.pitch=0;
    game.camera.rotation.order='YXZ';game.camera.rotation.y=0;game.camera.rotation.x=0;
    game.camera.updateMatrixWorld(true);
  });
  await page.screenshot({path:'/tmp/project-phantom-outdoor-pickup.png'});
  await page.evaluate(() => {
    const game=projectPhantom;
    game.camera.position.set(1.86,1.65,3.36);
    game.controls.yaw=0;game.controls.pitch=0;
    game.camera.rotation.order='YXZ';game.camera.rotation.y=0;game.camera.rotation.x=0;
    game.enterCloset();
  });
  await page.screenshot({path:'/tmp/project-phantom-closet-hide.png'});
  await page.evaluate(() => projectPhantom.exitCloset());

  check('closet doors can be interacted with to hide and exit', closetInteraction);
  check('no browser runtime errors', errors.length === 0);
  await page.close();
} finally {
  await browser.close();
}
