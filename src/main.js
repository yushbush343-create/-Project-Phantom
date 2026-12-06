import "./styles.css";
import { Game } from "./core/Game.js";
const status=document.querySelector("#boot-status"),bootScreen=document.querySelector("#boot-screen"),hud=document.querySelector("#game-hud"),runtimeStatus=document.querySelector("#runtime-status");
async function start(){
 try{status.textContent="STARTING RENDERER";const game=new Game(document.querySelector("#game-canvas"));await game.init();status.textContent="SYSTEMS READY";await new Promise(r=>window.setTimeout(r,500));bootScreen.classList.add("boot-screen--hidden");hud.hidden=true;game.start();window.projectPhantom=game;
  const home=document.querySelector("#home-screen"),help=document.querySelector("#menu-help");
  document.querySelector("#menu-play").addEventListener("click",()=>{home.hidden=true;hud.hidden=false;game.session.briefing();});
  document.querySelector("#menu-settings").addEventListener("click",()=>{game.hud.panel.hidden=false;});
  document.querySelector("#menu-howto").addEventListener("click",()=>{help.hidden=false;help.querySelector("[data-menu-help-title]").textContent="FIELD MANUAL";help.querySelector("[data-menu-help-copy]").textContent="Find the equipment crate outside and collect the flashlight. Search the house for five hidden traces, switch field tools with T or the TOOL button, and scan when you are close enough. No evidence is marked for you. Identify the entity in your journal, move quietly, and use the closet when the hunt begins.";});
  document.querySelector("#menu-credits").addEventListener("click",()=>{help.hidden=false;help.querySelector("[data-menu-help-title]").textContent="THE ARCHIVE";help.querySelector("[data-menu-help-copy]").textContent="PROJECT PHANTOM — an independent paranormal investigation experience. Built with Three.js, Web Audio, and a little too much curiosity about what waits in abandoned places.";});
  document.querySelector("#menu-help-close").addEventListener("click",()=>{help.hidden=true;});}
 catch(error){console.error("[Project Phantom] Startup failed:",error);status.textContent="STARTUP ERROR — CHECK CONSOLE";runtimeStatus.textContent="RENDERER ERROR";}
}
start();
