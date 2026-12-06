import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}) });
const check = (name, passed) => { if (!passed) throw new Error(`FAIL: ${name}`); console.log(`PASS: ${name}`); };

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(() => window.projectPhantom);
  await page.locator('#begin-case').click();
  await page.evaluate(() => projectPhantom.stop());

  const props = [
    ['living-room coffee table', 0, 0.45],
    ['overturned chair', -4.45, 0.5],
    ['bathroom sink', -4.1, 4.2],
    ['bedside cabinet', 5.85, -5.4]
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
    game.camera.position.set(2.8, 1.65, 0.5);
    game.controls.tryMove(2.7, 0.5);
    return Math.abs(game.camera.position.x - 2.7) < 0.001;
  });
  check('nearby room passage remains open beside the living-room table', passage);

  const roomDetails = await page.evaluate(() => {
    const game = projectPhantom;
    return {
      bathroomMirror: !!game.house.group.getObjectByName('BathroomMirror'),
      bathroomTowel: !!game.house.group.getObjectByName('BathroomHangingTowel'),
      kitchenBacksplash: !!game.house.group.getObjectByName('KitchenBacksplash'),
      bedroomWardrobe: !!game.house.group.getObjectByName('BedroomWardrobe'),
      bathroomLight: !!game.lighting.bathroom && game.lighting.bathroom.intensity > 0
    };
  });
  for (const [key, label] of Object.entries({
    bathroomMirror: 'bathroom has a mirror detail',
    bathroomTowel: 'bathroom has hanging towel dressing',
    kitchenBacksplash: 'kitchen has a distinct backsplash',
    bedroomWardrobe: 'bedroom has wardrobe dressing',
    bathroomLight: 'bathroom has its own cool practical light'
  })) check(label, roomDetails[key]);

  const portals = [
    ['kitchen doorway', { x: -3.2, z: -3.3 }, { x: -2.0, z: -3.3 }],
    ['bedroom doorway', { x: 3.05, z: -1.2 }, { x: 3.05, z: -2.4 }],
    ['bathroom doorway', { x: -2.8, z: 2.7 }, { x: -4.2, z: 2.7 }]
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
      closetHidesPlayer: (() => { game.enterCloset(); const hidden = game.isHiding; const sight = game.ghostAI.hasLineOfSight(game.camera.position); game.exitCloset(); return hidden && !sight && !game.isHiding; })()
    };
  });
  for (const [key, label] of Object.entries({
    resized: 'house is enlarged to the planned scale',
    outdoorSpawn: 'investigation begins outside the house',
    flashlightStartsUncollected: 'flashlight must be picked up before use',
    closetExists: 'a designed hiding closet is present',
    closetHidesPlayer: 'hiding makes the player undetectable and can be exited'
  })) check(label, newGameplay[key]);
  check('no browser runtime errors', errors.length === 0);
  await page.close();
} finally {
  await browser.close();
}
