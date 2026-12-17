import * as THREE from "three";
import { SETTINGS } from "./Settings.js";
import { createEnvironment } from "../world/Environment.js";
import { createLighting } from "../world/Lighting.js";
import { LooseHouseProps } from "../world/LooseHouseProps.js";
import { MovableFurniture } from "../world/MovableFurniture.js";
import { createHouse } from "../world/House.js";
import { HOUSE_SCALE, WING_BACK, WING_HALF } from "../world/BlackthornLayout.js";
import { createAtmosphere } from "../world/Atmosphere.js";
import { Controls } from "./Controls.js";
import { HUD } from "./HUD.js";
import { GhostAI } from "../ai/GhostAI.js";
import { Session } from "../investigation/Session.js";
import { createEquipmentStation } from "../world/EquipmentStation.js";
import { createHeldEquipment, updateHeldPose } from "./HeldEquipment.js";
import { FieldVisuals } from "./FieldVisuals.js";

const SPRINT_NOISE_RADIUS=8.4; // Scout reduces walking noise only.

export class Game {
  constructor(canvas) {
    if (!canvas) throw new Error("Game canvas was not found.");
    this.canvas=canvas;this.clock=new THREE.Clock();this.running=false;this.frameId=0;this.elapsed=0;this.interactionPromptTime=0;this.lastInteractionPrompt="";
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(SETTINGS.backgroundColor);this.scene.fog=new THREE.Fog(SETTINGS.fogColor,SETTINGS.fogNear,SETTINGS.fogFar);
    this.camera=new THREE.PerspectiveCamera(70,1,.1,100);this.camera.position.set(0,1.65,3.8);
    // Add the camera to the scene so camera-attached flashlight beam meshes are rendered.
    this.scene.add(this.camera);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:SETTINGS.antialias,alpha:false,powerPreference:"high-performance"});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,SETTINGS.pixelRatioCap));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.32;
    this.onResize=this.onResize.bind(this);this.tick=this.tick.bind(this);
  }
  async init(){
    this.environment=createEnvironment(this.scene);this.house=createHouse(this.scene);this.equipmentStation=createEquipmentStation({houseGroup:this.house.group,flashlightPickup:this.house.flashlightPickup});this.equipmentPickups=this.equipmentStation.pickups;this.lighting=createLighting(this.scene);this.atmosphere=createAtmosphere(this.scene);
    this.camera.position.copy(this.house.spawn);this.hasFlashlight=false;this.isHiding=false;this.controls=new Controls(this);const stationScale=this.house.group.scale.x||1;this.controls.colliders.push(...this.equipmentStation.colliders.map(bounds=>bounds.map(value=>value*stationScale)));this.furniture=new MovableFurniture(this,this.house.movableFurniture);this.looseProps=new LooseHouseProps(this,this.house.looseProps);this.hud=new HUD(this);
    this.ghostAI=new GhostAI(this);this.lastFootstepPosition=this.camera.position.clone();this.footstepDistance=0;

    // Real spotlight lights surfaces; a subtle camera-local cone makes its beam visible in dusty air.
    this.flashlight=new THREE.SpotLight(0xeaf1ff,32,22,Math.PI/7,0.70,1.35);
    this.flashlight.position.copy(this.camera.position);
    this.flashlightTarget=new THREE.Object3D();
    this.flashlightTarget.position.copy(this.camera.position).add(new THREE.Vector3(0,0,-8));
    this.scene.add(this.flashlight,this.flashlightTarget);
    this.flashlight.target=this.flashlightTarget;
    this.flashlight.visible=false;

    // Layered camera-local cone shells create a readable flashlight shaft.
    // Basic materials are deliberately used here: the earlier custom shader passed
    // tests but produced no clearly visible cone in real desktop/mobile captures.
    const makeBeam = (radius, opacity, color) => {
      const geometry = new THREE.ConeGeometry(radius, 8, 32, 1, true);
      geometry.translate(0, -4, 0);
      geometry.rotateX(Math.PI / 2);
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        toneMapped: false
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.06, -0.18);
      mesh.renderOrder = 2;
      mesh.visible = false;
      this.camera.add(mesh);
      return mesh;
    };
    this.flashlightBeam = makeBeam(1.30, 0.012, 0xa6bec5);
    this.flashlightBeamMid = makeBeam(0.78, 0.008, 0xcbdad9);
    this.flashlightBeamCore = makeBeam(0.44, 0.006, 0xe6ecdf);

    this.heldAnchor = new THREE.Group();
    this.camera.add(this.heldAnchor);
    this.heldModels = new Map();
    this.fieldVisuals=new FieldVisuals(this);
    this.equipmentBearing = document.querySelector("#equipment-bearing");
    this.rackWorldPosition = new THREE.Vector3();
    this.equipmentBearingTime = 0;
    this.touchUI = window.matchMedia("(pointer: coarse)");

    this.raycaster=new THREE.Raycaster();this.interactables=[this.house.door,this.house.knockerFrame,...this.house.closets.map(closet=>closet.handle),...this.equipmentPickups,...this.furniture.props.map(p=>p.mesh),...this.looseProps.props.map(p=>p.mesh)];this.bindActions();
    this.session=new Session(this);
    this.equipmentStation.setRunPurchases(this.session.progression.runPurchases);
    this.onResize();window.addEventListener("resize",this.onResize,{passive:true});window.addEventListener("orientationchange",this.onResize,{passive:true});
  }
  bindActions(){
    const toggle=()=>{
      if (this.session && (this.session.phase !== "playing" || !this.hud.panel.hidden)) return;
      if(!this.hasFlashlight){document.querySelector('#runtime-status').textContent='FLASHLIGHT NOT FOUND';return;}
      const enabled=!this.flashlight.visible;
      this.flashlight.visible=enabled;
      this.flashlightBeam.visible=enabled;
      this.flashlightBeamMid.visible=enabled;
      this.flashlightBeamCore.visible=enabled;
      document.querySelector("#runtime-status").textContent=enabled?"FLASHLIGHT ON":"SYSTEM ONLINE";
    };
    const interact=()=>{ if (!this.session || (this.session.phase === "playing" && this.hud.panel.hidden)) this.interact(); };
    document.querySelector("#flashlight-button").addEventListener("click",toggle);document.querySelector("#interact-button").addEventListener("click",interact);
    window.addEventListener("keydown",e=>{if(e.code==="KeyF")toggle();if(e.code==="KeyE")interact();});
  }
  emitNoise(position=this.camera.position,radius=6,source=null){
    if(this.isHiding)return;
    if(source==='footstep'){
      if(this.session?.hushFootstep?.(position))return;
      this.session?.observeMournerStep?.(position,radius);
    }
    this.ghostAI?.hear(position,radius,source);
  }
  collectEquipment(itemId, pickup){
    const result=this.session?.addEquipment(itemId);
    if(!result?.ok){
      this.session?.message("INVENTORY FULL","Drop an item before collecting more equipment.");
      return false;
    }
    pickup.visible=false;
    if(itemId==="flashlight"){
      this.hasFlashlight=true;
      document.querySelector("#runtime-status").textContent=this.touchUI.matches?"FLASHLIGHT ACQUIRED":"FLASHLIGHT ACQUIRED · PRESS F";
      this.session.updateHUD();
      this.updateEquipmentBearing();
    }else{
      document.querySelector("#runtime-status").textContent="EQUIPMENT ACQUIRED · "+itemId.replaceAll("-"," ").toUpperCase();
    }
    return true;
  }
  collectFlashlight(){
    return this.collectEquipment("flashlight",this.house.flashlightPickup);
  }
  dropEquipment(itemId){
    const pickup=this.equipmentPickups.find(item=>item.userData.itemId===itemId);
    if(!pickup)return;
    const scale=this.house.group.scale.x||1.2;
    const {x,z}=this.camera.position;
    const floor=this.looseProps.surfaceAt(x,z,0,Infinity,true).height;
    this.equipmentStation.placeOnFloor(pickup,x/scale,floor/scale,z/scale);
    if(this.session?.rareDiaryActive("wraith",0))this.emitNoise(this.camera.position,6,"dropped-kit");
    this.ghostAI?.noticeDrifterDrop(this.camera.position);
    this.session?.observeKitPlaced(this.camera.position);
    if(itemId==="flashlight"){
      this.hasFlashlight=false;
      this.flashlight.visible=false;
      this.flashlightBeam.visible=false;
      this.flashlightBeamMid.visible=false;
      this.flashlightBeamCore.visible=false;
    }
    this.updateEquipmentBearing();
  }
  updateShelter(){
    const previous=this.isHiding, p=this.camera.position, r=this.controls.radius;
    const shelter=this.house.closets.find(closet=>closet.contains(p,r));
    this.isHiding=!!shelter;
    if(shelter&&!previous&&this.ghostAI.state==="hunt"&&this.session?.rareDiaryActive("revenant",0))
      this.lastUsedShelter=shelter;
    if(previous!==this.isHiding){
      this.footstepDistance=0;
      if(!this.isHiding) this.emitNoise(p,this.session.caseClass.footstepRadius,"footstep");
    }
  }
  interactionTarget(){
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(new THREE.Vector2(0,0),this.camera);
    const hits=this.raycaster.intersectObjects(this.interactables.filter(object=>object.visible && !this.looseProps.carrying(object)),true);
    if(!hits.length || hits[0].distance>=3.1)return null;
    let target=hits[0].object;
    while(target && !target.userData?.interactionType && target!==this.house.door)target=target.parent;
    if(["closet","house-prop","push-furniture","knock-frame"].includes(target?.userData?.interactionType)){
      const obstruction=this.raycaster.intersectObjects(this.house.occluders,false)[0];
      if(obstruction && obstruction.distance+.03<hits[0].distance)return null;
    }
    return target;
  }
  interact(){
    if(this.looseProps.held){
      document.querySelector("#runtime-status").textContent=this.looseProps.drop()?"PROP SET DOWN":"NO CLEAR PLACE TO SET IT DOWN";
      return;
    }
    const target=this.interactionTarget();
    const type=target?.userData?.interactionType;
    if(type==="house-prop" || type==="push-furniture"){
      const prop=target.userData.prop;
      const status=type==="house-prop"?this.looseProps.interact(prop):
        this.furniture.pull(prop)?"PULLING "+target.name.toUpperCase():"FURNITURE NEEDS CLEARANCE";
      document.querySelector("#runtime-status").textContent=status;
      return;
    }
    if(type==="knock-frame"){
      const answered=this.session.replyToKnocker();
      this.emitNoise(this.camera.position,this.session?.interactNoise ?? 8);
      document.querySelector("#runtime-status").textContent=answered?"A KNOCK ANSWERS":"KNOCKED ON FRAME";
      return;
    }
    if(type==="closet"){
      const closet=target.userData.closet;
      const p=this.camera.position, r=this.controls.radius;
      if(!closet.sweepClear(p,r) || !closet.sweepClear(this.ghostAI.group.position,.30)){
        document.querySelector("#runtime-status").textContent="STEP CLEAR OF THE CLOSET DOORS";return;
      }
      const wasHidden=this.isHiding;
      closet.setOpen(!closet.open);
      if(!wasHidden)this.emitNoise(p,this.session?.interactNoise ?? 8);
      document.querySelector("#runtime-status").textContent=closet.open?"CLOSET OPEN":"CLOSET CLOSED";
      return;
    }
    this.emitNoise(this.camera.position,this.session?.interactNoise ?? 8);
    if(target){
      if(type==="equipment"){this.collectEquipment(target.userData.itemId,target);return;}
      if(type==="flashlight"){this.collectFlashlight();return;}
      const door=this.house.door,p=this.camera.position;
      const opening=!door.userData.open;
      const inClosingBuffer=!opening&&Math.abs(p.x)<1.38&&Math.abs(p.z-6.38)<.58;
      if(inClosingBuffer || this.controls.frontDoorOverlaps(p.x,p.z,opening)){
        document.querySelector("#runtime-status").textContent="STEP CLEAR OF THE DOOR";return;
      }
      door.userData.open=opening;
      door.rotation.y=door.userData.open?-Math.PI/2:0;
      document.querySelector("#runtime-status").textContent=door.userData.open?"DOOR OPEN":"DOOR CLOSED";
    }else document.querySelector("#runtime-status").textContent="NOTHING IN REACH";
  }
  updateInteractionPrompt(dt){
    this.interactionPromptTime-=dt;
    if(this.interactionPromptTime>0)return;
    this.interactionPromptTime=.12;
    const target=this.interactionTarget();
    let prompt=this.isHiding?"HIDING · STAY QUIET":"";
    if(this.looseProps.held)prompt="INTERACT · SET DOWN PROP";
    else if(target){
      const key=this.touchUI.matches?"":"E · ";
      if(target?.userData?.interactionType==="equipment"){
        const label=target.userData.itemId.replaceAll("-"," ").toUpperCase();
        prompt=key+"PICK UP "+label;
      }else if(target?.userData?.interactionType==="house-prop"){
        const prop=target.userData.prop;
        prompt=key+(prop.hanging&&!prop.unhooked?"TAKE DOWN ":"PICK UP ")+target.name.toUpperCase();
      }else if(target?.userData?.interactionType==="push-furniture")prompt=key+"PULL "+target.name.toUpperCase();
      else if(target?.userData?.interactionType==="knock-frame")prompt=key+"KNOCK ON FRAME";
      else if(target?.userData?.interactionType==="closet")prompt=key+(target.userData.closet.open?"CLOSE CLOSET":"OPEN CLOSET");
      else if(target?.userData?.interactionType==="flashlight")prompt=key+"PICK UP FLASHLIGHT";
      else prompt=key+"INTERACT";
    }
    if(prompt!==this.lastInteractionPrompt){
      const label=document.querySelector("#interaction-prompt");
      label.textContent=prompt;
      label.hidden=!prompt;
      this.lastInteractionPrompt=prompt;
    }
  }
  setHeldEquipment(itemId) {
    if(this.heldEquipment?.userData.itemId===itemId)return;
    this.heldChangedAt=this.elapsed;
    this.heldAnchor.clear();
    this.heldEquipment = null;
    if (!itemId) return;
    if (!this.heldModels.has(itemId)) {
      const pickup = this.equipmentPickups.find(p => p.userData.itemId === itemId);
      if (pickup) this.heldModels.set(itemId, createHeldEquipment(pickup, itemId));
    }
    this.heldEquipment = this.heldModels.get(itemId) ?? null;
    if (this.heldEquipment){this.heldAnchor.add(this.heldEquipment);this.fieldVisuals?.trigger("equip",itemId);}
  }
  updateHeldVisuals(time,dt){
    if(!this.heldEquipment)return;
    const moving=Math.min(1,(this.lastMovementDistance??0)/Math.max(.001,dt*2.8));
    const settle=Math.max(0,Math.min(1,(time-(this.heldChangedAt??time))/.23));
    updateHeldPose(this.heldEquipment,time,moving,settle);
  }
  flashlightAtRack() {
    const pickup = this.house.flashlightPickup;
    return pickup.position.distanceToSquared(pickup.userData.spawnPosition) < .1;
  }
  updateEquipmentBearing() {
    const pickup=this.house.flashlightPickup;
    const visible=this.session?.phase==="playing"&&!this.hasFlashlight&&pickup.visible&&!this.isHiding;
    this.equipmentBearing.hidden=!visible;
    if (!visible) return;
    const p=this.camera.position, target=pickup.getWorldPosition(this.rackWorldPosition);
    const dx=target.x-p.x, dz=target.z-p.z;
    const distance = Math.hypot(dx,dz);
    const atRack = this.flashlightAtRack();
    const atFeet = !atRack && distance < .75;
    const angle = atFeet ? Math.PI : Math.atan2(dx,-dz)+this.controls.yaw;
    this.equipmentBearing.firstElementChild.style.transform = `rotate(${angle}rad)`;
    const name = atRack ? "FIELD RACK" : "FLASHLIGHT";
    this.equipmentBearing.lastElementChild.textContent =
      `${name} · ${atFeet ? "AT YOUR FEET" : Math.max(1,Math.round(distance))+" m"}`;
  }
  onResize(){const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);this.sceneFramePending=true;if(this.heldAnchor)this.heldAnchor.position.set(this.camera.aspect*(w<h?.145:.162),w<h?-.172:-.230,-.72);}
  start(){if(this.running)return;this.running=true;this.clock.start();this.tick();}
  tick(){
    if(!this.running)return;this.frameId=window.requestAnimationFrame(this.tick);
    const dt=Math.min(this.clock.getDelta(),SETTINGS.maxDeltaSeconds);
    this.update(dt);
    // The scene is already paused behind the journal. Keep the last frame
    // while a phone is reading or scrolling, and redraw if it resizes.
    if(this.session?.phase!=="journal"||this.sceneFramePending){
      this.renderer.render(this.scene,this.camera);
      this.sceneFramePending=false;
    }
  }
  update(dt){
    if (this.session.phase !== "playing" || !this.hud.panel.hidden || document.hidden) return;
    this.elapsed+=dt;this.controls.update(dt);this.furniture.update(dt);this.looseProps.update(dt);this.updateShelter();this.updateInteractionPrompt(dt);
    this.equipmentBearingTime-=dt;if(this.equipmentBearingTime<=0){this.equipmentBearingTime=.13;this.updateEquipmentBearing();}
    this.updateHeldVisuals(this.elapsed,dt);this.fieldVisuals?.update(dt);this.atmosphere?.update(dt);this.environment?.update(dt);
    const stepDistance=this.camera.position.distanceTo(this.lastFootstepPosition);this.lastMovementDistance=stepDistance;this.footstepDistance+=stepDistance;this.lastFootstepPosition.copy(this.camera.position);
    if(this.footstepDistance>1.8){this.emitNoise(this.camera.position,this.controls.isRunning?SPRINT_NOISE_RADIUS:this.session.caseClass.footstepRadius,"footstep");this.footstepDistance=0;}
    this.ghostAI?.update(dt);this.session.update(dt);
    this.updateArchitectureVisibility();
    const p=this.camera.position,d=new THREE.Vector3();this.camera.getWorldDirection(d);
    this.flashlight.position.copy(p);
    this.flashlightTarget.position.copy(p).add(d.multiplyScalar(8));
    if(this.flashlightBeamCore?.visible){
      this.flashlightBeamCore.material.opacity = 0.006 + Math.sin(this.elapsed * 3.2) * 0.002;
    }
    if(this.lighting?.practical){const pulse=Math.sin(this.elapsed*2.1)*.045+Math.sin(this.elapsed*5.7)*.018;this.lighting.practical.intensity=3.15+pulse;}
  }
  updateArchitectureVisibility(){
    const {x,z}=this.camera.position;
    const outside=z>6.84 || Math.abs(x)>(z<-7*HOUSE_SCALE?WING_HALF*HOUSE_SCALE:8.46) || z<WING_BACK*HOUSE_SCALE;
    this.house.roofGroup.visible=outside;
    const directlyOutFront=z>6.84 && Math.abs(x)<7.95;
    this.house.wing.exterior.visible=outside&&!directlyOutFront;
    // The only exterior sightline into the wing is through the open front entrance.
    this.house.wing.interior.visible=!outside || (this.house.door.userData.open && z<=12.9 && Math.abs(x)<2.4);
  }
  stop(){this.running=false;window.cancelAnimationFrame(this.frameId);}
  dispose(){this.stop();this.controls?.dispose();this.fieldVisuals?.dispose();this.ghostAI?.dispose();this.session?.drownedWetTrail.dispose();this.atmosphere?.dispose();this.environment?.dispose();window.removeEventListener("resize",this.onResize);window.removeEventListener("orientationchange",this.onResize);this.renderer.dispose();}
}
