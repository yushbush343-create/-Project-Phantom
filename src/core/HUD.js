const defaults={scale:1,opacity:0.9,preset:"standard",status:true,crosshair:true,brand:true};
export class HUD {
  constructor(){
    this.root=document.querySelector("#game-hud");this.panel=document.querySelector("#hud-settings");
    this.settings={...defaults};try{this.settings={...defaults,...JSON.parse(localStorage.getItem("phantom-hud")||"{}")};}catch{}
    this.bind();this.apply();
  }
  bind(){
    document.querySelector("#hud-customize").addEventListener("click",()=>this.panel.hidden=!this.panel.hidden);
    document.querySelector("#hud-close").addEventListener("click",()=>this.panel.hidden=true);
    const scale=document.querySelector("#hud-scale"),opacity=document.querySelector("#hud-opacity");
    scale.value=this.settings.scale;opacity.value=this.settings.opacity;
    scale.addEventListener("input",()=>{this.settings.scale=Number(scale.value);this.apply();});
    opacity.addEventListener("input",()=>{this.settings.opacity=Number(opacity.value);this.apply();});
    document.querySelectorAll("[data-hud-toggle]").forEach(el=>{el.checked=this.settings[el.dataset.hudToggle];el.addEventListener("change",()=>{this.settings[el.dataset.hudToggle]=el.checked;this.apply();});});
    document.querySelectorAll("[data-hud-preset]").forEach(el=>el.addEventListener("click",()=>{this.settings.preset=el.dataset.hudPreset;this.settings.scale=el.dataset.hudPreset==="compact"?.86:el.dataset.hudPreset==="cinematic"?1.12:1;scale.value=this.settings.scale;this.apply();}));
    document.querySelector("#hud-reset").addEventListener("click",()=>{this.settings={...defaults};scale.value=1;opacity.value=.9;this.panel.querySelectorAll("[data-hud-toggle]").forEach(el=>el.checked=this.settings[el.dataset.hudToggle]);this.apply();});
  }
  apply(){
    this.root.style.setProperty("--hud-scale",this.settings.scale);this.root.style.setProperty("--hud-opacity",this.settings.opacity);
    this.root.dataset.preset=this.settings.preset;
    for(const [key,id] of [["brand","#hud-brand"],["status","#hud-status"],["crosshair","#crosshair"]])document.querySelector(id).hidden=!this.settings[key];
    try{localStorage.setItem("phantom-hud",JSON.stringify(this.settings));}catch{}
  }
}
