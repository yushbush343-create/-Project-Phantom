import { chromium, devices } from "playwright";

const base = "http://127.0.0.1:5173";
const browser = await chromium.launch({ headless: true });
const results = [];
const check = (name, condition) => {
  if (!condition) throw new Error("FAIL: " + name);
  results.push("PASS: " + name);
};

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  desktop.on("pageerror", error => errors.push(error.message));
  await desktop.goto(base);
  await desktop.waitForFunction(() => window.projectPhantom && !document.querySelector("#game-hud").hidden);
  check("desktop renderer starts without page errors", errors.length === 0);

  const beforeZ = await desktop.evaluate(() => window.projectPhantom.camera.position.z);
  await desktop.keyboard.down("KeyW");
  await desktop.waitForTimeout(350);
  await desktop.keyboard.up("KeyW");
  const afterZ = await desktop.evaluate(() => window.projectPhantom.camera.position.z);
  check("W key moves the player forward", afterZ < beforeZ);

  // Close the HUD settings overlay before interacting with the game HUD.
  if (await desktop.locator("#hud-settings").isVisible()) await desktop.locator("#hud-customize").click();
  await desktop.locator("#flashlight-button").click();
  check("flashlight button toggles the light", await desktop.evaluate(() => window.projectPhantom.flashlight.visible && window.projectPhantom.flashlightBeam.visible && window.projectPhantom.flashlightBeamCore.visible));
  check("flashlight beam geometry points forward", await desktop.evaluate(() => { const g=window.projectPhantom.flashlightBeam.geometry; g.computeBoundingBox(); return g.boundingBox.min.z < -7.9 && Math.abs(g.boundingBox.max.z) < 0.01; }));
  await desktop.screenshot({ path: "/tmp/project-phantom-desktop-flashlight.png" });

  await desktop.evaluate(() => window.projectPhantom.ghostAI.update(4));
  check("ghost manifests after its arrival delay", await desktop.evaluate(() => window.projectPhantom.ghostAI.group.visible));
  await desktop.evaluate(() => {
    const game = window.projectPhantom;
    const ghost = game.ghostAI.group.position;
    game.camera.position.set(ghost.x, 1.65, ghost.z + 1.1);
    game.house.occluders = [];
    game.camera.updateMatrixWorld(true);
    game.ghostAI.update(0.016);
  });
  check("ghost enters hunting state when it sees the player", await desktop.evaluate(() => window.projectPhantom.ghostAI.state === "hunt"));
  await desktop.screenshot({ path: "/tmp/project-phantom-ghost-hunt.png" });

  await desktop.evaluate(() => {
    const game = window.projectPhantom;
    game.camera.position.set(-0.4, 1.65, 2.5);
    game.controls.yaw = Math.PI;
    game.controls.pitch = 0;
    game.controls.update(0);
    game.camera.updateMatrixWorld(true);
    game.house.door.updateMatrixWorld(true);
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", bubbles: true }));
  });
  check("door interaction changes the door state", await desktop.evaluate(() => window.projectPhantom.house.door.userData.open === true));

  await desktop.locator("#hud-customize").click();
  check("HUD customization panel opens", await desktop.locator("#hud-settings").isVisible());
  await desktop.locator('[data-hud-preset="compact"]').click();
  check("HUD preset applies compact scale", (await desktop.locator("#game-hud").evaluate(el => el.style.getPropertyValue("--hud-scale"))) === "0.86");
  await desktop.locator('[data-hud-toggle="crosshair"]').uncheck();
  check("crosshair visibility toggle works", await desktop.locator("#crosshair").evaluate(el => el.hidden));
  await desktop.locator("#hud-scale").evaluate(el => { el.value = "1.15"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  check("HUD size slider updates scale", (await desktop.locator("#game-hud").evaluate(el => el.style.getPropertyValue("--hud-scale"))) === "1.15");
  await desktop.reload();
  await desktop.waitForFunction(() => window.projectPhantom && !document.querySelector("#game-hud").hidden);
  check("HUD preferences persist after reload", await desktop.locator("#crosshair").evaluate(el => el.hidden));

  const mobile = await browser.newPage({ ...devices["iPhone 13"] });
  const mobileErrors = [];
  mobile.on("pageerror", error => mobileErrors.push(error.message));
  await mobile.goto(base);
  await mobile.waitForFunction(() => window.projectPhantom && !document.querySelector("#game-hud").hidden);
  check("mobile touch viewport starts without page errors", mobileErrors.length === 0);
  check("mobile joystick is visible", await mobile.locator("#move-stick").isVisible());

  const mobileStart = await mobile.evaluate(() => window.projectPhantom.camera.position.z);
  const stick = mobile.locator("#move-stick");
  const rect = await stick.boundingBox();
  await mobile.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await mobile.mouse.down();
  await mobile.mouse.move(rect.x + rect.width / 2, rect.y + rect.height * 0.22, { steps: 5 });
  await mobile.waitForTimeout(350);
  await mobile.mouse.up();
  const mobileEnd = await mobile.evaluate(() => window.projectPhantom.camera.position.z);
  check("mobile joystick drag moves the player", mobileEnd < mobileStart);
  const yawBefore = await mobile.evaluate(() => window.projectPhantom.controls.yaw);
  const session = await mobile.context().newCDPSession(mobile);
  const canvasBox = await mobile.locator("#game-canvas").boundingBox();
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: canvasBox.x + canvasBox.width * 0.7, y: canvasBox.y + canvasBox.height * 0.5, id: 7 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: canvasBox.x + canvasBox.width * 0.78, y: canvasBox.y + canvasBox.height * 0.5, id: 7 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  const yawAfter = await mobile.evaluate(() => window.projectPhantom.controls.yaw);
  check("mobile touch drag rotates the camera", yawAfter !== yawBefore);
  await mobile.locator("#hud-customize").click();
  check("mobile HUD customization opens", await mobile.locator("#hud-settings").isVisible());
  // Close the mobile HUD settings overlay so it cannot intercept the flashlight tap.
  if (await mobile.locator("#hud-settings").isVisible()) await mobile.locator("#hud-customize").click();
  await mobile.locator("#flashlight-button").click();
  check("mobile flashlight toggles on", await mobile.evaluate(() => window.projectPhantom.flashlight.visible && window.projectPhantom.flashlightBeam.visible));
  await mobile.screenshot({ path: "/tmp/project-phantom-mobile-flashlight.png" });
  check("no mobile runtime errors", mobileErrors.length === 0);

  console.log(results.join("\n"));
} finally {
  await browser.close();
}
