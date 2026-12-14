import { GRAPHICS_PRESETS, loadGraphicsPreset, saveGraphicsPreset } from "./Settings.js";

const defaults={scale:1,opacity:0.9,preset:"standard",status:true,crosshair:true,brand:true,lookSensitivity:1,stickSize:118};
export class HUD {
  constructor(game){
    this.game=game;
    this.root=document.querySelector("#game-hud");this.panel=document.querySelector("#hud-settings");
    this.settings={...defaults};try{this.settings={...defaults,...JSON.parse(localStorage.getItem("phantom-hud")||"{}")};}catch{}
    this.graphicsPreset=loadGraphicsPreset();
    this.bind();this.apply();this.applyGraphics();
  }
  bind(){
    document.querySelector("#hud-customize").addEventListener("click", event => this.setPanel(this.panel.hidden, event.currentTarget));
    document.querySelector("#hud-close").addEventListener("click", () => this.setPanel(false));
    this.panel.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      this.setPanel(false);
    });
    const scale=document.querySelector("#hud-scale"),opacity=document.querySelector("#hud-opacity");
    const sensitivity=document.querySelector("#look-sensitivity"),stickSize=document.querySelector("#stick-size");
    scale.value=this.settings.scale;opacity.value=this.settings.opacity;
    sensitivity.value=this.settings.lookSensitivity;stickSize.value=this.settings.stickSize;
    sensitivity.addEventListener("input",()=>{this.settings.lookSensitivity=Number(sensitivity.value);this.apply();});
    stickSize.addEventListener("input",()=>{this.game.controls.resetInput();this.settings.stickSize=Number(stickSize.value);this.apply();});
    scale.addEventListener("input",()=>{this.settings.scale=Number(scale.value);this.apply();});
    opacity.addEventListener("input",()=>{this.settings.opacity=Number(opacity.value);this.apply();});
    document.querySelectorAll("[data-hud-toggle]").forEach(el=>{el.checked=this.settings[el.dataset.hudToggle];el.addEventListener("change",()=>{this.settings[el.dataset.hudToggle]=el.checked;this.apply();});});
    document.querySelectorAll("[data-hud-preset]").forEach(el=>el.addEventListener("click",()=>{this.settings.preset=el.dataset.hudPreset;this.settings.scale=el.dataset.hudPreset==="compact"?.86:el.dataset.hudPreset==="cinematic"?1.12:1;scale.value=this.settings.scale;this.apply();}));
    document.querySelectorAll("[data-graphics-preset]").forEach(el=>el.addEventListener("click",()=>this.setGraphicsPreset(el.dataset.graphicsPreset)));
    document.querySelector("#hud-reset").addEventListener("click",()=>{this.settings={...defaults};scale.value=1;opacity.value=.9;sensitivity.value=1;stickSize.value=118;this.game.controls.resetInput();this.panel.querySelectorAll("[data-hud-toggle]").forEach(el=>el.checked=this.settings[el.dataset.hudToggle]);this.apply();});
    this.updateGraphicsSelection();
  }
  setPanel(open, trigger) {
    this.panel.hidden = !open;
    document.querySelector("#home-screen").inert = open;
    this.root.inert = open;
    if (open) {
      this.panelTrigger = trigger;
      this.game.controls.resetInput();
      this.panel.querySelector(".settings-body").scrollTop = 0;
      this.panel.querySelector("#hud-close").focus({ preventScroll: true });
    } else {
      this.panelTrigger?.focus({ preventScroll: true });
      this.panelTrigger = null;
    }
  }
  setGraphicsPreset(value){
    if(!Object.hasOwn(GRAPHICS_PRESETS,value))return;
    this.graphicsPreset=saveGraphicsPreset(value);
    this.applyGraphics();
  }
  applyGraphics(){
    const profile=GRAPHICS_PRESETS[this.graphicsPreset];
    const pixelRatio=Math.min(window.devicePixelRatio||1,profile.pixelRatioCap);
    this.game.renderer.setPixelRatio(pixelRatio);
    this.game.renderer.toneMappingExposure=profile.exposure;
    if(this.game.scene.fog)this.game.scene.fog.far=profile.fogFar;
    this.game.renderer.render(this.game.scene,this.game.camera);
    this.updateGraphicsSelection();
    const status=document.querySelector("#graphics-status");
    if(status)status.textContent=`${profile.label} · ${pixelRatio.toFixed(2)}× RENDER`;
  }
  updateGraphicsSelection(){
    document.querySelectorAll("[data-graphics-preset]").forEach(el=>{
      const selected=el.dataset.graphicsPreset===this.graphicsPreset;
      el.setAttribute("aria-pressed",String(selected));
      el.classList.toggle("is-selected",selected);
    });
  }
  apply(){
    this.root.style.setProperty("--hud-scale",this.settings.scale);this.root.style.setProperty("--hud-opacity",this.settings.opacity);
    const sensitivity = Math.min(2, Math.max(.5, Number(this.settings.lookSensitivity) || 1));
    const stickSize = Math.min(150, Math.max(90, Number(this.settings.stickSize) || 118));
    this.game.controls.setTouchSensitivity(sensitivity);
    this.root.style.setProperty("--stick-size", `${stickSize}px`);
    this.root.dataset.preset=this.settings.preset;
    for(const [key,id] of [["brand","#hud-brand"],["status","#hud-status"],["crosshair","#crosshair"]])document.querySelector(id).hidden=!this.settings[key];
    try{localStorage.setItem("phantom-hud",JSON.stringify(this.settings));}catch{}
  }
}
