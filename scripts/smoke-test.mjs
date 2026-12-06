import { chromium, devices } from "playwright";

const base = "http://127.0.0.1:5173";
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } : {}) });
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
  await desktop.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  if (process.env.CHROMIUM_EXECUTABLE_PATH) await desktop.evaluate(() => { projectPhantom.renderer.setPixelRatio(.5); projectPhantom.onResize(); });
  check("desktop renderer starts without page errors", errors.length === 0);
  check("main menu appears before the investigation", await desktop.locator("#home-screen").isVisible());
  check("gameplay remains locked on the main menu", await desktop.evaluate(() => projectPhantom.session.phase === "menu" && projectPhantom.elapsed === 0));
  await desktop.screenshot({ path: "/tmp/project-phantom-home.png" });
  await desktop.locator("#menu-play").click();
  check("play opens the case briefing without starting gameplay", await desktop.locator("#begin-case").isVisible() && await desktop.evaluate(() => projectPhantom.session.phase === "briefing" && projectPhantom.elapsed === 0));
  await desktop.screenshot({ path: "/tmp/project-phantom-briefing.png" });
  await desktop.locator("#begin-case").click();
  check("gameplay starts only after explicit confirmation", await desktop.evaluate(() => projectPhantom.session.phase === "playing" && projectPhantom.running));
  check("investigator starts outside the house", await desktop.evaluate(() => projectPhantom.camera.position.z > 9));
  check("evidence has no visible marker objects", await desktop.evaluate(() => projectPhantom.session.markers === undefined));
  const firstTool = await desktop.locator("#tool-label").textContent();
  await desktop.locator("#tool-button").click();
  check("field tool selector cycles instruments", (await desktop.locator("#tool-label").textContent()) !== firstTool);
  await desktop.evaluate(() => projectPhantom.session.setTool("emf-reader"));
  await desktop.evaluate(() => { const g=projectPhantom;g.camera.position.copy(g.house.spawn);g.controls.yaw=0;g.controls.pitch=0;g.camera.rotation.order="YXZ";g.camera.rotation.y=0;g.camera.rotation.x=0;g.interact(); });
  check("outdoor flashlight pickup works", await desktop.evaluate(() => projectPhantom.hasFlashlight && !projectPhantom.house.flashlightPickup.visible));
  await desktop.evaluate(() => {
    const g=projectPhantom; g.camera.position.set(0,1.65,3.72);
    const required=g.session.requiredToolForSite(0);
    const wrong=g.session.tools.find(tool=>tool.id!==required);
    g.session.setTool(wrong.id); g.session.scan();
  });
  check("wrong field tool cannot record evidence", await desktop.evaluate(() => window.projectPhantom.session.found.size === 0));
  await desktop.evaluate(() => projectPhantom.session.setTool(projectPhantom.session.requiredToolForSite(0)));
  await desktop.locator("#scan-button").click();
  check("matching field tool records hidden evidence", await desktop.evaluate(() => window.projectPhantom.session.found.size === 1));
  await desktop.locator("#journal-button").click();
  check("journal shows collected evidence", await desktop.locator(".evidence-row.found").count() === 1);
  check("identification is locked until all evidence is found", await desktop.locator('[data-entity="0"]').isDisabled());
  await desktop.locator("#close-journal").click();

  const beforeZ = await desktop.evaluate(() => window.projectPhantom.camera.position.z);
  await desktop.keyboard.down("KeyW");
  await desktop.waitForTimeout(1500);
  await desktop.keyboard.up("KeyW");
  const afterZ = await desktop.evaluate(() => window.projectPhantom.camera.position.z);
  check("W key moves the player forward", afterZ < beforeZ);

  // Close the HUD settings overlay before interacting with the game HUD.
  if (await desktop.locator("#hud-settings").isVisible()) await desktop.locator("#hud-customize").click();
  await desktop.locator("#flashlight-button").click();
  check("flashlight button toggles the light", await desktop.evaluate(() => window.projectPhantom.flashlight.visible && window.projectPhantom.flashlightBeam.visible && window.projectPhantom.flashlightBeamCore.visible));
  check("flashlight beam geometry points forward", await desktop.evaluate(() => { const g=window.projectPhantom.flashlightBeam.geometry; g.computeBoundingBox(); return g.boundingBox.min.z < -7.9 && Math.abs(g.boundingBox.max.z) < 0.01; }));
  await desktop.screenshot({ path: "/tmp/project-phantom-desktop-flashlight.png" });

  await desktop.evaluate(() => window.projectPhantom.ghostAI.update(19));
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
    game.camera.position.set(-0.4, 1.65, 4.0);
    game.controls.yaw = Math.PI;
    game.controls.pitch = 0;
    game.controls.update(0);
    game.camera.updateMatrixWorld(true);
    game.house.door.updateMatrixWorld(true);
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", bubbles: true }));
  });
  check("door interaction changes the door state", await desktop.evaluate(() => window.projectPhantom.house.door.userData.open === true));

  await desktop.locator("#hud-customize").click({ force: true });
  check("HUD customization panel opens", await desktop.locator("#hud-settings").isVisible());
  await desktop.locator('[data-hud-preset="compact"]').click();
  check("HUD preset applies compact scale", (await desktop.locator("#game-hud").evaluate(el => el.style.getPropertyValue("--hud-scale"))) === "0.86");
  await desktop.locator('[data-hud-toggle="crosshair"]').uncheck();
  check("crosshair visibility toggle works", await desktop.locator("#crosshair").evaluate(el => el.hidden));
  await desktop.locator("#hud-scale").evaluate(el => { el.value = "1.15"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  check("HUD size slider updates scale", (await desktop.locator("#game-hud").evaluate(el => el.style.getPropertyValue("--hud-scale"))) === "1.15");
  await desktop.reload();
  await desktop.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  check("HUD preferences persist after reload", await desktop.locator("#crosshair").evaluate(el => el.hidden));
  await desktop.locator("#menu-play").click();
  await desktop.locator("#begin-case").click();
  await desktop.evaluate(() => { const g=projectPhantom;g.camera.position.set(0,1.65,3.72);g.session.setTool(g.session.requiredToolForSite(0)); });
  await desktop.locator("#scan-button").click();

  await desktop.evaluate(() => projectPhantom.stop());
  const mobile = await browser.newPage({ ...devices["iPhone 13"] });
  const mobileErrors = [];
  mobile.on("pageerror", error => mobileErrors.push(error.message));
  await mobile.goto(base);
  await mobile.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  if (process.env.CHROMIUM_EXECUTABLE_PATH) await mobile.evaluate(() => { projectPhantom.renderer.setPixelRatio(.5); projectPhantom.onResize(); });
  check("mobile touch viewport starts without page errors", mobileErrors.length === 0);
  await mobile.screenshot({ path: "/tmp/project-phantom-mobile-home.png" });
  await mobile.locator("#menu-play").click();
  await mobile.locator("#begin-case").click();
  await mobile.evaluate(() => { const g=projectPhantom;g.camera.position.copy(g.house.spawn);g.controls.yaw=0;g.controls.pitch=0;g.camera.rotation.order="YXZ";g.camera.rotation.y=0;g.camera.rotation.x=0;g.interact(); });
  check("mobile outdoor flashlight pickup works", await mobile.evaluate(() => projectPhantom.hasFlashlight));
  check("mobile feedback toast stays near the top edge", await mobile.locator("#scan-feedback").evaluate(el => el.getBoundingClientRect().top < window.innerHeight * 0.25));
  check("mobile joystick is visible", await mobile.locator("#move-stick").isVisible());

  const mobileStart = await mobile.evaluate(() => window.projectPhantom.camera.position.z);
  const stick = mobile.locator("#move-stick");
  const rect = await stick.boundingBox();
  await mobile.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await mobile.mouse.down();
  await mobile.mouse.move(rect.x + rect.width / 2, rect.y + rect.height * 0.22, { steps: 5 });
  await mobile.waitForTimeout(1500);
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
  await mobile.locator("#hud-customize").click({ force: true });
  check("mobile HUD customization opens", await mobile.locator("#hud-settings").isVisible());
  // Close the mobile HUD settings overlay so it cannot intercept the flashlight tap.
  if (await mobile.locator("#hud-settings").isVisible()) await mobile.locator("#hud-close").click();
  await mobile.locator("#flashlight-button").click();
  check("mobile flashlight toggles on", await mobile.evaluate(() => window.projectPhantom.flashlight.visible && window.projectPhantom.flashlightBeam.visible));
  await mobile.screenshot({ path: "/tmp/project-phantom-mobile-flashlight.png" });
  check("no mobile runtime errors", mobileErrors.length === 0);
  await mobile.locator("#scan-button").click();
  await mobile.locator("#journal-button").click();
  check("mobile journal opens", await mobile.locator("#close-journal").isVisible());
  await mobile.screenshot({ path: "/tmp/project-phantom-mobile-journal.png" });
  await mobile.locator("#close-journal").click();

  await mobile.close();
  await desktop.bringToFront();
  // Exercise the complete investigation and replay without reloading.
  await desktop.evaluate(() => {
    const g = window.projectPhantom;
    g.ghostAI.reset();
    const sites=[[-4.56,-2.4],[.84,-5.64],[-6.3,3.55],[4.55,-2.8]]; sites.forEach(([x,z],offset)=>{const i=offset+1;g.camera.position.set(x,1.65,z);g.session.setTool(g.session.requiredToolForSite(i));g.session.scan();});
  });
  check("all five disturbances can be recorded", await desktop.evaluate(() => window.projectPhantom.session.found.size === 5));
  await desktop.locator("#journal-button").click();
  const correct = await desktop.evaluate(() => projectPhantom.session.entityIndex);
  await desktop.locator(`[data-entity="${correct}"]`).click();
  check("correct identification completes the case", await desktop.getByText("INVESTIGATION COMPLETE").isVisible());
  await desktop.locator("#replay-case").click();
  check("replay resets evidence and returns to briefing", await desktop.evaluate(() => window.projectPhantom.session.found.size === 0 && window.projectPhantom.session.phase === "briefing"));
  await desktop.locator("#begin-case").click();
  await desktop.evaluate(() => {
    const g = window.projectPhantom;
    const sites=[[0,3.72],[-4.56,-2.4],[.84,-5.64],[-6.3,3.55],[4.55,-2.8]]; sites.forEach(([x,z],i)=>{g.camera.position.set(x,1.65,z);g.session.setTool(g.session.requiredToolForSite(i));g.session.scan();});
  });
  await desktop.locator("#journal-button").click();
  await desktop.locator("#toggle-audio").click();
  check("journal audio toggle persists", await desktop.evaluate(() => localStorage.getItem("phantom-muted") === "true"));
  const wrong = await desktop.evaluate(() => (projectPhantom.session.entityIndex + 1) % 3);
  await desktop.locator(`[data-entity="${wrong}"]`).click();
  check("wrong identification ends the case", await desktop.getByText("The wrong").isVisible());
  await desktop.locator("#replay-case").click();
  await desktop.locator("#begin-case").click();
  await desktop.evaluate(() => {
    const g = window.projectPhantom; g.ghostAI.group.visible = true; g.ghostAI.state = "hunt";
    g.ghostAI.group.position.set(g.camera.position.x, 0, g.camera.position.z);
    g.session.update(1.5);
  });
  check("entity contact ends the case", await desktop.getByText("You were").isVisible());

  console.log(results.join("\n"));
} finally {
  await browser.close();
}
