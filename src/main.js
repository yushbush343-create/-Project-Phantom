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
    }

    function renderStore() {
      refreshProfileUI();
      storeItems.innerHTML = TOOL_CATALOG.map(tool => {
        const owned = progression.ownsTool(tool.id);
        const locked = progression.level < tool.level;
        const poor = progression.credits < tool.price;
        const state = owned ? "IN INVENTORY" : locked ? "LEVEL " + tool.level + " REQUIRED" : poor ? "INSUFFICIENT CREDITS" : credits(tool.price) + " CREDITS";
        const action = owned ? "OWNED" : locked ? "LOCKED" : poor ? "UNAVAILABLE" : "PURCHASE";
        return `<article class="supply-card ${owned ? "is-owned" : locked ? "is-locked" : ""}">
          <div class="supply-card-top"><span>${tool.category}</span><b>${owned ? "✓" : "FIELD UNIT"}</b></div>
          <div class="supply-glyph" aria-hidden="true">${tool.id === "emf-reader" ? "ϟ" : tool.id === "uv-light" ? "◉" : tool.id === "thermometer" ? "♨" : tool.id === "motion-sensor" ? "⌁" : tool.id === "spirit-box" ? "∿" : tool.id === "rf-detector" ? "⌇" : tool.id === "writing-book" ? "▤" : "◇"}</div>
          <h3>${tool.label}</h3><p>${tool.description}</p>
          <div class="supply-card-foot"><span>${state}</span><button type="button" data-buy-tool="${tool.id}" ${owned || locked || poor ? "disabled" : ""}>${action}</button></div>
        </article>`;
      }).join("");
      storeItems.querySelectorAll("[data-buy-tool]").forEach(button => {
        button.addEventListener("click", () => {
          const result = progression.buyTool(button.dataset.buyTool);
          if (result.ok) {
            game.session.refreshTools();
            renderStore();
          } else {
            button.textContent = result.reason === "level" ? "LEVEL LOCKED" : result.reason === "credits" ? "NEED CREDITS" : "UNAVAILABLE";
          }
        });
      });
    }

    game.refreshProfileUI = refreshProfileUI;
    refreshProfileUI();

    document.querySelector("#menu-play").addEventListener("click", () => {
      home.hidden = true;
      hud.hidden = false;
      game.session.reset();
    });
    document.querySelector("#menu-open-store").addEventListener("click", () => {
      renderStore();
      store.hidden = false;
    });
    document.querySelector("#store-close").addEventListener("click", () => { store.hidden = true; });
    document.querySelector("#store-return").addEventListener("click", () => { store.hidden = true; });
    document.querySelector("#menu-settings").addEventListener("click", () => { game.hud.panel.hidden = false; });
    document.querySelector("#menu-howto").addEventListener("click", () => {
      help.hidden = false;
      help.querySelector("[data-menu-help-title]").textContent = "FIELD MANUAL";
      help.querySelector("[data-menu-help-copy]").textContent = "Your agency issues a five-tool starter kit. Complete investigations to earn research XP and credits, then visit Field Supply to buy specialist instruments as your clearance level rises. Find the flashlight outside, search the house for hidden traces, and use the closet when the hunt begins.";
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
