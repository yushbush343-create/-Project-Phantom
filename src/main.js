import { FIELD_SKILLS } from './progression/FieldSkills.js';
import { FIELD_PERKS } from './progression/FieldPerks.js';
import { FIELD_CLASSES } from './progression/FieldClasses.js';
import "./styles.css";
import "./progression.css";
import { Game } from "./core/Game.js";
import { TOOL_CATALOG } from "./progression/Progression.js";

const status = document.querySelector("#boot-status");
const bootScreen = document.querySelector("#boot-screen");
const hud = document.querySelector("#game-hud");
const runtimeStatus = document.querySelector("#runtime-status");

async function start() {
  try {
    status.textContent = "STARTING RENDERER";
    const game = new Game(document.querySelector("#game-canvas"));
    await game.init();
    status.textContent = "SYSTEMS READY";
    await new Promise(resolve => window.setTimeout(resolve, 500));
    bootScreen.classList.add("boot-screen--hidden");
    hud.hidden = true;
    game.start();
    window.projectPhantom = game;

    const home = document.querySelector("#home-screen");
    const help = document.querySelector("#menu-help");
    const store = document.querySelector("#menu-store");
    const storeItems = document.querySelector("#store-items");
    const classNote = document.querySelector("#store-class-note");
    const storeRentalSpend = document.querySelector("#store-case-spend").parentElement;
    const storeTabs = [...document.querySelectorAll("[data-store-tab]")];
    let storeCategory = "equipment";
    const progression = game.session.progression;
    const credits = value => value.toLocaleString("en-US");

    function refreshProfileUI() {
      const percent = progression.levelProgress + "%";
      document.querySelector("#profile-level").textContent = "LVL " + String(progression.level).padStart(2, "0");
      document.querySelector("#profile-credits").textContent = credits(progression.credits) + " CREDITS";
      document.querySelector("#profile-xp-fill").style.width = percent;
      document.querySelector("#store-level").textContent = "CLEARANCE LEVEL " + String(progression.level).padStart(2, "0");
      document.querySelector("#store-xp-label").textContent = progression.nextLevelXP === null
        ? credits(progression.xp) + " XP · MAX CLEARANCE"
        : credits(progression.xp) + " / " + credits(progression.nextLevelXP) + " XP";
      document.querySelector("#store-xp-fill").style.width = percent;
      document.querySelector("#store-credits").textContent = credits(progression.credits);
      document.querySelector("#store-case-spend").textContent = credits(progression.runRentalSpend);
    }

    function renderPermanentLoadout(kind) {
      const [catalog, selected, owns, buy, equip] = ({
        class: [FIELD_CLASSES, progression.equippedClass, progression.ownsClass, progression.buyClass, progression.equipClass],
        perk: [FIELD_PERKS, progression.equippedPerk, progression.ownsPerk, progression.buyPerk, progression.equipPerk],
        skill: [FIELD_SKILLS, progression.equippedSkill, progression.ownsSkill, progression.buySkill, progression.equipSkill]
      })[kind];
      storeItems.innerHTML = catalog.map(item=>{
        const owned=owns.call(progression,item.id), equipped=selected.id===item.id;
        const locked=!owned&&progression.level<item.level;
        const poor=!owned&&!locked&&progression.credits<item.price;
        const action=equipped?"EQUIPPED":owned?"EQUIP":locked?"LEVEL LOCKED":poor?"NEED CREDITS":"BUY PERMANENTLY";
        const detail=equipped?"ACTIVE FOR NEXT CASE":owned?(item.price===0?"FREE BY DEFAULT":"PERMANENTLY OWNED"):
          "LEVEL " + item.level + " · " + credits(item.price) + " CREDITS";
        return `<article class="supply-card class-card ${owned?"is-owned":locked?"is-locked":""}" data-${kind}="${item.id}">
          <div class="supply-card-top"><span>${item.role}</span><b>${equipped?"EQUIPPED":owned?"OWNED":locked?"LOCKED":"AVAILABLE"}</b></div>
          <div class="supply-glyph" aria-hidden="true">${item.glyph}</div>
          <h3>${item.name}</h3><p>${item.description}</p>
          <div class="supply-card-foot"><span>${detail}</span>
          <button type="button" data-${kind}-action="${item.id}" aria-label="${action}: ${item.name}" ${equipped||locked||poor?"disabled":""}>${action}</button></div></article>`;
      }).join("");
      storeItems.querySelectorAll(`[data-${kind}-action]`).forEach(button=>{
        button.addEventListener("click",()=>{
          const id=button.getAttribute(`data-${kind}-action`);
          const result=(owns.call(progression,id)?equip:buy).call(progression,id);
          if(!result.ok){button.textContent=result.reason==="active-case"?"AVAILABLE BETWEEN CASES":"UNAVAILABLE";return;}
          renderStore();
          const next=storeItems.querySelector(`[data-${kind}-action="${id}"]`);
          (next&&!next.disabled?next:storeTabs.find(tab=>tab.classList.contains("active")))?.focus({preventScroll:true});
        });
      });
    }

    function renderStore() {
      refreshProfileUI();
      for(const tab of storeTabs) {
        const selected=tab.dataset.storeTab===storeCategory;
        tab.classList.toggle("active",selected);
        tab.setAttribute("aria-pressed",String(selected));
      }
      const showPerks=storeCategory==="perks";
      const showSkills=storeCategory==="skills";
      const permanent=showSkills||showPerks||storeCategory==="classes";
      store.dataset.view=storeCategory;
      classNote.hidden=!permanent;
      classNote.textContent=showSkills
        ? "Clearance lets you buy a skill once. Equip one alongside your class and perk. Use it once per case."
        : showPerks
        ? "Reach the clearance level to buy a perk. Pay once, then equip one perk alongside your class, or choose None."
        : "Reach the clearance level to buy a class. Buy it once, then equip one owned class before each case.";
      storeRentalSpend.hidden=permanent;
      storeItems.classList.toggle("class-items",permanent);
      if(permanent){renderPermanentLoadout(showSkills?"skill":showPerks?"perk":"class");return;}
      storeItems.innerHTML = TOOL_CATALOG.map(tool => {
        const starter = Boolean(tool.starter);
        const purchased = progression.runPurchases.includes(tool.id);
        const unpriced = tool.price === null || tool.level === null;
        const locked = !unpriced && progression.level < tool.level;
        const poor = !unpriced && progression.credits < tool.price;
        const state = starter ? "ISSUED EACH INVESTIGATION" : purchased ? credits(progression.paidFor(tool.id)) + " CREDITS PAID · THIS CASE" : unpriced ? "PRICE / UNLOCK NOT SET" : locked ? "LEVEL " + tool.level + " REQUIRED · " + credits(tool.price) + " CREDITS" : poor ? "INSUFFICIENT CREDITS" : credits(tool.price) + " CREDITS · ONE CASE";
        const action = starter ? "STARTER" : purchased ? "PURCHASED" : unpriced ? "COMING SOON" : locked ? "LOCKED" : poor ? "UNAVAILABLE" : "PURCHASE";
        return `<article class="supply-card ${starter || purchased ? "is-owned" : locked ? "is-locked" : ""}">
          <div class="supply-card-top"><span>${tool.category}</span><b>${starter ? "ISSUED" : purchased ? "✓ RUN ONLY" : "FIELD UNIT"}</b></div>
          <div class="supply-glyph" aria-hidden="true">${tool.id === "emf-reader" ? "ϟ" : tool.id === "uv-light" ? "◉" : tool.id === "thermometer" ? "♨" : tool.id === "motion-sensor" ? "⌁" : tool.id === "spirit-box" ? "∿" : tool.id === "rf-detector" ? "⌇" : tool.id === "writing-book" ? "▤" : tool.id === "backpack" ? "▣" : "◇"}</div>
          <h3>${tool.label}</h3><p>${tool.description}</p>
          <div class="supply-card-foot"><span>${state}</span><button type="button" data-buy-tool="${tool.id}" ${starter || purchased || unpriced || locked || poor ? "disabled" : ""}>${action}</button></div>
        </article>`;
      }).join("");
      storeItems.querySelectorAll("[data-buy-tool]").forEach(button => {
        button.addEventListener("click", () => {
          const result = progression.buyTool(button.dataset.buyTool);
          if (result.ok) {
            game.equipmentStation?.setRunPurchases(progression.runPurchases);
            renderStore();
          } else {
            button.textContent = result.reason === "level" ? "LEVEL LOCKED" : result.reason === "credits" ? "NEED CREDITS" : "UNAVAILABLE";
          }
        });
      });
    }

    for(const tab of storeTabs)tab.addEventListener("click",()=>{
      storeCategory=tab.dataset.storeTab;
      renderStore();
      storeItems.scrollTop=0;
    });

    game.refreshProfileUI = refreshProfileUI;
    refreshProfileUI();

    const adminPanel = document.querySelector("#admin-panel");
    const adminAuth = document.querySelector("#admin-auth");
    const adminAuthForm = document.querySelector("#admin-auth-form");
    const adminPassword = document.querySelector("#admin-password");
    const adminAuthFeedback = document.querySelector("#admin-auth-feedback");
    const adminLevels = document.querySelector("#admin-levels");
    const adminCredits = document.querySelector("#admin-credits");
    const adminFeedback = document.querySelector("#admin-feedback");
    const adminLevelValue = document.querySelector("#admin-current-level");
    const adminCreditsValue = document.querySelector("#admin-current-credits");
    const adminWordmark = document.querySelector(".home-wordmark");
    let adminTapCount = 0;
    let adminTapReset = 0;

    function refreshAdminProfile() {
      adminLevelValue.textContent = String(progression.level).padStart(2, "0");
      adminCreditsValue.textContent = credits(progression.credits);
    }

    function closeAdminPanel() {
      adminPanel.hidden = true;
      adminFeedback.classList.remove("is-error", "is-success");
    }

    // Seven quick taps on the PHANTOM wordmark reveal the internal terminal.
    // This gesture works with mouse clicks and Android touch-generated clicks.
    adminWordmark.addEventListener("click", () => {
      if (home.hidden || !store.hidden || !help.hidden) return;
      adminTapCount += 1;
      window.clearTimeout(adminTapReset);
      if (adminTapCount >= 7) {
        adminTapCount = 0;
        adminAuth.hidden = false;
        adminPassword.value = "";
        adminAuthFeedback.textContent = "Credentials required.";
        adminAuthFeedback.classList.remove("is-error", "is-success");
        adminPassword.focus();
        return;
      }
      adminTapReset = window.setTimeout(() => { adminTapCount = 0; }, 2400);
    });

    const ADMIN_PASSWORD_SHA256 = "bf79303baef9cf7aa96534f0e544429190c7d683a5b1cd455e0ce4eb60377e70";
    let adminFailedAttempts = 0;
    let adminLockUntil = 0;

    async function verifyAdminPassword(value) {
      if (!window.crypto?.subtle || !window.TextEncoder) return false;
      const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
      const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      let difference = actual.length ^ ADMIN_PASSWORD_SHA256.length;
      for (let i = 0; i < ADMIN_PASSWORD_SHA256.length; i += 1) {
        difference |= actual.charCodeAt(i) ^ ADMIN_PASSWORD_SHA256.charCodeAt(i);
      }
      return difference === 0;
    }

    function closeAdminAuth() {
      adminAuth.hidden = true;
      adminPassword.value = "";
      adminAuthFeedback.classList.remove("is-error", "is-success");
    }

    document.querySelector("#admin-auth-close").addEventListener("click", closeAdminAuth);
    adminAuthForm.addEventListener("submit", async event => {
      event.preventDefault();
      const now = Date.now();
      if (now < adminLockUntil) {
        adminAuthFeedback.textContent = "Terminal locked. Wait 30 seconds before trying again.";
        adminAuthFeedback.classList.add("is-error");
        return;
      }
      if (adminLockUntil) {
        adminLockUntil = 0;
        adminFailedAttempts = 0;
      }
      const submit = document.querySelector("#admin-auth-submit");
      submit.disabled = true;
      try {
        if (await verifyAdminPassword(adminPassword.value)) {
          adminFailedAttempts = 0;
          adminLockUntil = 0;
          closeAdminAuth();
          adminPanel.hidden = false;
          adminLevels.value = "1";
          adminCredits.value = "500";
          adminFeedback.textContent = "Identity verified. Choose profile adjustments.";
          adminFeedback.classList.remove("is-error", "is-success");
          refreshAdminProfile();
          adminLevels.focus();
        } else {
          adminFailedAttempts += 1;
          adminPassword.value = "";
          if (adminFailedAttempts >= 5) {
            adminLockUntil = Date.now() + 30000;
            adminAuthFeedback.textContent = "Access denied. Terminal locked for 30 seconds.";
          } else {
            adminAuthFeedback.textContent = `Access denied. ${5 - adminFailedAttempts} attempts remaining.`;
          }
          adminAuthFeedback.classList.add("is-error");
        }
      } catch (error) {
        adminAuthFeedback.textContent = "Secure password verification is unavailable on this device.";
        adminAuthFeedback.classList.add("is-error");
      } finally {
        submit.disabled = false;
      }
    });

    document.querySelector("#admin-close").addEventListener("click", closeAdminPanel);
    document.querySelector("#admin-grant").addEventListener("click", () => {
      const levelsText = adminLevels.value.trim();
      const creditsText = adminCredits.value.trim();
      if (!levelsText || !creditsText) {
        adminFeedback.textContent = "Enter a whole-number amount for both fields.";
        adminFeedback.classList.add("is-error");
        adminFeedback.classList.remove("is-success");
        return;
      }
      const result = progression.grantAdminRewards({
        levels: Number(levelsText),
        credits: Number(creditsText)
      });
      if (!result.ok) {
        adminFeedback.textContent = result.reason === "limit"
          ? "That grant exceeds the profile's maximum clearance or credit limit."
          : "Invalid amount. Use non-negative whole numbers only.";
        adminFeedback.classList.add("is-error");
        adminFeedback.classList.remove("is-success");
        return;
      }
      refreshProfileUI();
      refreshAdminProfile();
      game.session.refreshTools();
      adminFeedback.textContent = `Override saved · Level ${result.level} · +${credits(result.creditsGranted)} credits.`;
      adminFeedback.classList.add("is-success");
      adminFeedback.classList.remove("is-error");
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !adminPanel.hidden) closeAdminPanel();
      if (event.key === "Escape" && !adminAuth.hidden) closeAdminAuth();
    });

    document.querySelector("#menu-play").addEventListener("click", () => {
      home.hidden = true;
      hud.hidden = false;
      game.session.reset();
    });
    document.querySelector("#menu-open-store").addEventListener("click", () => {
      storeCategory="equipment";
      renderStore();
      store.hidden = false;
    });
    document.querySelector("#store-close").addEventListener("click", () => { store.hidden = true; });
    document.querySelector("#store-return").addEventListener("click", () => { store.hidden = true; });
    document.querySelector("#menu-settings").addEventListener("click", event => game.hud.setPanel(true, event.currentTarget));
    document.querySelector("#menu-howto").addEventListener("click", () => {
      help.hidden = false;
      help.querySelector("[data-menu-help-title]").textContent = "FIELD MANUAL";
      help.querySelector("[data-menu-help-copy]").textContent = "Your agency issues nine free starter tools every investigation. Carry four tools normally, or five as Quartermaster. The Backpack raises either to eight. Select a slot to equip its tool or drop it to make room. RF Detector and Residue Sampler are temporary specialist purchases; credits, XP, and clearance persist. The Backpack is optional. Rentals expire when the case ends, and the report shows the cost already paid.";
    });
    document.querySelector("#menu-credits").addEventListener("click", () => {
      help.hidden = false;
      help.querySelector("[data-menu-help-title]").textContent = "THE ARCHIVE";
      help.querySelector("[data-menu-help-copy]").textContent = "PROJECT PHANTOM — an independent paranormal investigation experience. Built with Three.js, Web Audio, and a little too much curiosity about what waits in abandoned places.";
    });
    document.querySelector("#menu-help-close").addEventListener("click", () => { help.hidden = true; });
  } catch (error) {
    console.error("[Project Phantom] Startup failed:", error);
    status.textContent = "STARTUP ERROR — CHECK CONSOLE";
    runtimeStatus.textContent = "RENDERER ERROR";
  }
}
start();
