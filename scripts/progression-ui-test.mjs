import { chromium } from "playwright";

const base = "http://127.0.0.1:5173";
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
const check = (name, condition) => {
  if (!condition) throw new Error("FAIL: " + name);
  process.stdout.write("PASS: " + name + "\n");
};

try {
  await page.goto(base);
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  check("progression menu loads without browser errors", errors.length === 0);
  check("new profile starts at level one", (await page.locator("#profile-level").textContent()).trim() === "LVL 01");

  await page.locator("#menu-open-store").click();
  check("field supply shop opens", await page.locator("#menu-store").isVisible());
  check("nine starter tools, two specialists, and backpack are listed", await page.locator(".supply-card").count() === 12);
  check("backpack is level-locked at level one", await page.locator('[data-buy-tool="backpack"]').isDisabled());
  check("specialist RF detector is level locked at level one", await page.locator('[data-buy-tool="rf-detector"]').isDisabled());
  await page.screenshot({ path: "/tmp/project-phantom-field-supply.png" });
  await page.locator("#store-close").click();

  await page.locator("#menu-play").click();
  const starterPickups = await page.evaluate(() => {
    const pickups = projectPhantom.equipmentPickups;
    return {
      starter: pickups.filter(pickup => !pickup.userData.specialist && pickup.visible).length,
      hiddenSpecialists: pickups.filter(pickup => pickup.userData.specialist && !pickup.visible).length
    };
  });
  check("nine starter pickups appear while both specialists and the backpack stay hidden", starterPickups.starter === 9 && starterPickups.hiddenSpecialists === 3);
  await page.locator("#begin-case").click();
  const inventoryResult = await page.evaluate(() => {
    const session = window.projectPhantom.session;
    for (const id of ["emf-reader","uv-light","thermometer","motion-sensor"]) session.addEquipment(id);
    const fifth = session.addEquipment("spirit-box");
    return { count: session.inventory.count, capacity: session.inventory.capacity, fifth: fifth.reason };
  });
  check("four equipment slots fill and reject a fifth pickup", inventoryResult.count === 4 && inventoryResult.capacity === 4 && inventoryResult.fifth === "full");
  check("four slot controls are visible", await page.locator("[data-inventory-slot]:visible").count() === 4);
  await page.locator('[data-inventory-slot="1"]').click();
  check("slot tap selects the matching equipment", await page.evaluate(() => projectPhantom.session.activeTool) === "uv-light");
  await page.locator("#drop-item-button").click();
  check("dropping selected equipment frees its slot", await page.evaluate(() => projectPhantom.session.inventory.count) === 3);
  const backpackSlots = await page.evaluate(() => {
    const session = projectPhantom.session;
    session.addEquipment("backpack");
    return { capacity: session.inventory.capacity, visible: [...document.querySelectorAll("[data-inventory-slot]")].filter(button => !button.hidden).length };
  });
  check("temporary backpack expands the HUD to eight visible slots", backpackSlots.capacity === 8 && backpackSlots.visible === 8);
  await page.evaluate(() => { projectPhantom.session.inventory.reset(); projectPhantom.session.refreshTools(); });
  await page.evaluate(() => {
    const session = window.projectPhantom.session;
    session.found = new Set([0, 1, 2, 3, 4]);
    session.finish("success");
  });
  check("completed research displays credit and XP rewards", await page.locator(".reward-grid").isVisible());
  check("level-up notification is shown after first successful case", await page.locator(".level-up-note").textContent().then(text => text.includes("LEVEL 2")));
  await page.locator("#return-base").click();
  check("home profile updates to level two", (await page.locator("#profile-level").textContent()).trim() === "LVL 02");
  check("earned credits appear in the home profile", (await page.locator("#profile-credits").textContent()).includes("220"));

  const backpackFunds = await page.evaluate(() => {
    const progression = projectPhantom.session.progression;
    progression.awardCase({ caseId: "backpack-ui-funds", evidenceCount: 5, correct: true });
    projectPhantom.refreshProfileUI();
    return { level: progression.level, credits: progression.credits };
  });
  check("additional completed case funds the backpack test", backpackFunds.level >= 2 && backpackFunds.credits >= 250);

  await page.locator("#menu-open-store").click();
  check("backpack unlocks at level two", await page.locator('[data-buy-tool="backpack"]').isEnabled());
  check("backpack price is shown as 250 credits for one run", await page.locator('[data-buy-tool="backpack"]').evaluate(button => button.closest(".supply-card").textContent.includes("250 CREDITS")));
  await page.locator('[data-buy-tool="backpack"]').click();
  check("backpack is marked as purchased for this run", await page.locator('[data-buy-tool="backpack"]').textContent().then(text => text === "PURCHASED"));
  check("backpack purchase deducts exactly 250 credits", (await page.locator("#store-credits").textContent()).trim() === String(backpackFunds.credits - 250));
  check("RF detector unlocks after reaching level two", await page.locator('[data-buy-tool="rf-detector"]').isEnabled());
  await page.locator('[data-buy-tool="rf-detector"]').click();
  check("RF detector is marked as purchased for this run", await page.locator(`[data-buy-tool="rf-detector"]`).textContent().then(text => text === "PURCHASED"));
  check("RF detector purchase deducts the correct credits", (await page.locator("#store-credits").textContent()).trim() === String(backpackFunds.credits - 350));

  await page.reload();
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  check("level persists while temporary equipment remains pending after reload", (await page.locator("#profile-level").textContent()).trim() === "LVL 03");
  await page.locator("#menu-open-store").click();
  check("pending backpack purchase survives reload before the case starts", await page.locator('[data-buy-tool="backpack"]').textContent().then(text => text === "PURCHASED"));
  check("pending RF detector purchase survives reload before the case starts", await page.locator(`[data-buy-tool="rf-detector"]`).textContent().then(text => text === "PURCHASED"));
  check("saved credits remain correct after reload", (await page.locator("#store-credits").textContent()).trim() === String(backpackFunds.credits - 350));
  check("no browser runtime errors occurred", errors.length === 0);

  await page.locator("#store-close").click();
  await page.locator("#menu-play").click();
  const purchasedPickups = await page.evaluate(() => Object.fromEntries(["backpack","rf-detector"].map(id => [id, projectPhantom.equipmentPickups.find(pickup => pickup.userData.itemId === id)?.visible])));
  check("purchased backpack and specialist appear as world pickups", purchasedPickups.backpack === true && purchasedPickups["rf-detector"] === true);
  await page.locator("#begin-case").click();
  const backpackCollected = await page.evaluate(() => {
    const game = projectPhantom;
    const pickup = game.equipmentPickups.find(item => item.userData.itemId === "backpack");
    const collected = game.collectEquipment("backpack", pickup);
    return { collected, capacity: game.session.inventory.capacity, pickupHidden: !pickup.visible };
  });
  check("collecting the backpack expands capacity to eight slots", backpackCollected.collected && backpackCollected.capacity === 8 && backpackCollected.pickupHidden);
  await page.reload();
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  await page.locator("#menu-open-store").click();
  check("temporary backpack expires if an active investigation is interrupted", await page.locator('[data-buy-tool="backpack"]').textContent().then(text => text === "UNAVAILABLE"));
  check("temporary RF detector expires if an active investigation is interrupted", await page.locator(`[data-buy-tool="rf-detector"]`).textContent().then(text => text === "UNAVAILABLE"));
  await page.locator("#store-close").click();
  check("admin terminal and password gate are hidden before secret activation", await page.locator("#admin-panel").isHidden() && await page.locator("#admin-auth").isHidden());
  for (let tap = 0; tap < 7; tap += 1) await page.locator(".home-wordmark").click({ delay: 70 });
  check("seven quick logo taps reveal only the password gate", await page.locator("#admin-auth").isVisible() && await page.locator("#admin-panel").isHidden());
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await page.locator("#admin-password").fill("incorrect-password");
    await page.locator("#admin-auth-submit").click();
  }
  check("five incorrect passwords trigger a temporary lockout", await page.locator("#admin-auth-feedback").textContent().then(text => text.includes("locked")));
  await page.reload();
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  for (let tap = 0; tap < 7; tap += 1) await page.locator(".home-wordmark").click({ delay: 70 });
  await page.evaluate(async () => {
    const expected = "bf79303baef9cf7aa96534f0e544429190c7d683a5b1cd455e0ce4eb60377e70";
    const bytes = new Uint8Array(expected.match(/.{2}/g).map(pair => Number.parseInt(pair, 16)));
    Object.defineProperty(window.crypto.subtle, "digest", {
      configurable: true,
      value: async () => bytes.buffer
    });
  });
  await page.locator("#admin-password").fill("authorized-test-entry");
  await page.locator("#admin-auth-submit").click();
  check("correct password opens the admin terminal", await page.locator("#admin-panel").isVisible() && await page.locator("#admin-auth").isHidden());
  const expectedCreditGrant = (await page.evaluate(() => projectPhantom.session.progression.credits)) + 777;
  const creditText = expectedCreditGrant.toLocaleString("en-US") + " CREDITS";
  await page.locator("#admin-levels").fill("2");
  await page.locator("#admin-credits").fill("777");
  await page.locator("#admin-grant").click();
  check("admin terminal grants levels through the normal progression thresholds", (await page.locator("#profile-level").textContent()).trim() === "LVL 05");
  check("admin terminal grants credits to the normal profile", (await page.locator("#profile-credits").textContent()).trim() === creditText);
  check("admin terminal confirms the saved override", await page.locator("#admin-feedback").textContent().then(text => text.includes("Override saved")));
  await page.locator("#admin-close").click();
  await page.reload();
  await page.waitForFunction(() => window.projectPhantom && !document.querySelector("#home-screen").hidden);
  check("admin level and credit grants persist after reload", (await page.locator("#profile-level").textContent()).trim() === "LVL 05" && (await page.locator("#profile-credits").textContent()).trim() === creditText);
} finally {
  await browser.close();
}
