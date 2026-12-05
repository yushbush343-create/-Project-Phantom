import "./styles.css";
import { Game } from "./core/Game.js";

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
    await new Promise((resolve) => window.setTimeout(resolve, 500));
    bootScreen.classList.add("boot-screen--hidden");
    hud.hidden = false;

    game.start();
    window.projectPhantom = game;
  } catch (error) {
    console.error("[Project Phantom] Startup failed:", error);
    status.textContent = "STARTUP ERROR — CHECK CONSOLE";
    runtimeStatus.textContent = "RENDERER ERROR";
  }
}

start();
