import * as THREE from "three";
import { SETTINGS } from "./Settings.js";
import { createEnvironment } from "../world/Environment.js";
import { createLighting } from "../world/Lighting.js";
import { createHouse } from "../world/House.js";
import { createAtmosphere } from "../world/Atmosphere.js";
import { Controls } from "./Controls.js";
import { HUD } from "./HUD.js";
import { GhostAI } from "../ai/GhostAI.js";
import { Session } from "../investigation/Session.js";

export class Game {
  constructor(canvas) {
    if (!canvas) throw new Error("Game canvas was not found.");
    this.canvas=canvas;this.clock=new THREE.Clock();this.running=false;this.frameId=0;this.elapsed=0;
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(SETTINGS.backgroundColor);this.scene.fog=new THREE.Fog(SETTINGS.fogColor,SETTINGS.fogNear,SETTINGS.fogFar);
    this.camera=new THREE.PerspectiveCamera(70,1,.1,100);this.camera.position.set(0,1.65,3.8);
    // Add the camera to the scene so camera-attached flashlight beam meshes are rendered.
    this.scene.add(this.camera);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:SETTINGS.antialias,alpha:false,powerPreference:"high-performance"});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,SETTINGS.pixelRatioCap));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.32;
    this.onResize=this.onResize.bind(this);this.tick=this.tick.bind(this);
  }
  async init(){
    this.environment=createEnvironment(this.scene);this.house=createHouse(this.scene);this.equipmentPickups=this.createEquipmentPickups();this.lighting=createLighting(this.scene);this.atmosphere=createAtmosphere(this.scene);
    this.camera.position.copy(this.house.spawn);this.hasFlashlight=false;this.isHiding=false;this.preHidePosition=null;this.preHideYaw=0;this.preHidePitch=0;this.controls=new Controls(this);this.hud=new HUD(this);
    this.ghostAI=new GhostAI(this);this.lastFootstepPosition=this.camera.position.clone();this.footstepDistance=0;

    // Real spotlight lights surfaces; a subtle camera-local cone makes its beam visible in dusty air.
    this.flashlight=new THREE.SpotLight(0xe5f1ff,38,22,Math.PI/7,0.62,1.35);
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
    this.flashlightBeam = makeBeam(1.42, 0.012, 0x8dbde3);
    this.flashlightBeamMid = makeBeam(0.92, 0.008, 0xb8d8f3);
    this.flashlightBeamCore = makeBeam(0.48, 0.006, 0xe0f1ff);

    this.raycaster=new THREE.Raycaster();this.interactables=[this.house.door,this.house.closet,...this.equipmentPickups];this.bindActions();
    this.session=new Session(this);
    this.onResize();window.addEventListener("resize",this.onResize,{passive:true});window.addEventListener("orientationchange",this.onResize,{passive:true});
  }
  createEquipmentPickups(){
    const ids=["emf-reader","uv-light","thermometer","motion-sensor","spirit-box","laser-projector","writing-book","video-camera","rf-detector","residue-sampler","backpack"];
    const positions=[-4.0,-3.2,-2.4,-1.6,-0.8,1.4,2.2,3.0,3.8,4.6,5.4];
    const flashlight=this.house.flashlightPickup;
    flashlight.position.x=0;
    flashlight.userData={interactionType:"equipment",itemId:"flashlight",spawnPosition:flashlight.position.clone()};
    const flashlightTarget=flashlight.children.find(child=>child.geometry?.parameters?.radius===0.9);
    if(flashlightTarget){flashlightTarget.position.y=1.1;flashlightTarget.scale.setScalar(.48);}
    const pickups=ids.map((itemId,index)=>{
      const pickup=new THREE.Group();
      pickup.name="EquipmentPickup-"+itemId;
      pickup.position.set(positions[index],0,8.35);
      const base=new THREE.Mesh(new THREE.BoxGeometry(.52,.26,.52),new THREE.MeshStandardMaterial({color:0x202927,roughness:.92}));
      base.position.y=.13;pickup.add(base);
      const rim=new THREE.Mesh(new THREE.BoxGeometry(.55,.035,.55),new THREE.MeshStandardMaterial({color:0x69483a,metalness:.55,roughness:.68}));
      rim.position.y=.28;pickup.add(rim);
      const accent=new THREE.MeshStandardMaterial({color:[0x8eb4c5,0x8d82b6,0x9ab9a0,0xb4a17b,0x9b9b9b,0x78b6a8,0x9e8b70,0x8b9eaa,0x6f9b9b,0x927f9d,0x8b735d][index],roughness:.55,metalness:.35,emissive:0x101b20});
      if(itemId==="backpack"){
        const bag=new THREE.Mesh(new THREE.BoxGeometry(.38,.48,.24),accent);bag.position.y=.52;pickup.add(bag);
        const pocket=new THREE.Mesh(new THREE.BoxGeometry(.27,.19,.045),new THREE.MeshStandardMaterial({color:0x273a39,roughness:.88}));pocket.position.set(0,.43,-.145);pickup.add(pocket);
        const flap=new THREE.Mesh(new THREE.BoxGeometry(.31,.07,.055),new THREE.MeshStandardMaterial({color:0x7d6549,roughness:.9}));flap.position.set(0,.64,-.15);pickup.add(flap);
        for(const x of [-.16,.16]){const strap=new THREE.Mesh(new THREE.BoxGeometry(.055,.38,.06),new THREE.MeshStandardMaterial({color:0x4d5148,roughness:.95}));strap.position.set(x,.51,.13);pickup.add(strap);}
      }else if(itemId==="writing-book"){
        const book=new THREE.Mesh(new THREE.BoxGeometry(.38,.1,.46),accent);book.position.y=.48;pickup.add(book);
      }else if(itemId==="video-camera"){
        const body=new THREE.Mesh(new THREE.BoxGeometry(.42,.28,.3),accent);body.position.y=.48;pickup.add(body);
        const lens=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.12,10),new THREE.MeshStandardMaterial({color:0x9fb5bd,metalness:.8}));lens.rotation.x=Math.PI/2;lens.position.set(0,.5,-.2);pickup.add(lens);
      }else if(itemId==="thermometer"||itemId==="emf-reader"){
        const body=new THREE.Mesh(new THREE.BoxGeometry(.25,.48,.12),accent);body.position.y=.5;pickup.add(body);
        const screen=new THREE.Mesh(new THREE.BoxGeometry(.17,.13,.015),new THREE.MeshBasicMaterial({color:itemId==="emf-reader"?0x75e6a0:0x9bd5e8}));screen.position.set(0,.56,-.068);pickup.add(screen);
      }else{
        const body=new THREE.Mesh(new THREE.BoxGeometry(.4,.26,.28),accent);body.position.y=.48;pickup.add(body);
        const light=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:0x9fe6b1}));light.position.set(0,.64,-.12);pickup.add(light);
      }
      const target=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      target.position.y=1.1;pickup.add(target);
      pickup.userData={interactionType:"equipment",itemId,spawnPosition:pickup.position.clone(),specialist:["rf-detector","residue-sampler","backpack"].includes(itemId)};
      if(pickup.userData.specialist)pickup.visible=false;
      this.house.group.add(pickup);
      return pickup;
    });
    return [...pickups,flashlight];
  }
  bindActions(){
    const toggle=()=>{
      if (this.session && this.session.phase !== "playing") return;
      if(!this.hasFlashlight){document.querySelector('#runtime-status').textContent='FLASHLIGHT NOT FOUND';return;}
      const enabled=!this.flashlight.visible;
      this.flashlight.visible=enabled;
      this.flashlightBeam.visible=enabled;
      this.flashlightBeamMid.visible=enabled;
      this.flashlightBeamCore.visible=enabled;
      document.querySelector("#runtime-status").textContent=enabled?"FLASHLIGHT ON":"SYSTEM ONLINE";
    };
    const interact=()=>{ if (!this.session || this.session.phase === "playing") this.interact(); };
    document.querySelector("#flashlight-button").addEventListener("click",toggle);document.querySelector("#interact-button").addEventListener("click",interact);
    window.addEventListener("keydown",e=>{if(e.code==="KeyF")toggle();if(e.code==="KeyE")interact();});
  }
  emitNoise(position=this.camera.position,radius=6){if(!this.isHiding)this.ghostAI?.hear(position,radius);}
  collectEquipment(itemId, pickup){
    const result=this.session?.addEquipment(itemId);
    if(!result?.ok){
      this.session?.message("INVENTORY FULL","Drop an item before collecting more equipment.");
      return false;
    }
    pickup.visible=false;
    if(itemId==="flashlight"){
      this.hasFlashlight=true;
      document.querySelector("#runtime-status").textContent="FLASHLIGHT ACQUIRED · PRESS F";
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
    pickup.position.set(this.camera.position.x/scale,0,this.camera.position.z/scale);
    pickup.visible=true;
    if(itemId==="flashlight"){
      this.hasFlashlight=false;
      this.flashlight.visible=false;
      this.flashlightBeam.visible=false;
      this.flashlightBeamMid.visible=false;
      this.flashlightBeamCore.visible=false;
    }
  }
  enterCloset(){
    if(this.isHiding)return;
    this.preHidePosition=this.camera.position.clone();this.preHideYaw=this.controls.yaw;this.preHidePitch=this.controls.pitch;
    this.isHiding=true;
    this.camera.position.copy(this.house.closet.userData.hidePosition);
    this.controls.yaw=Math.PI;this.controls.pitch=0;this.camera.rotation.order='YXZ';this.camera.rotation.y=Math.PI;this.camera.rotation.x=0;this.camera.updateMatrixWorld(true);
    this.lastFootstepPosition.copy(this.camera.position);this.footstepDistance=0;this.controls.resetInput();
    document.querySelector("#runtime-status").textContent="HIDING · STAY QUIET";
  }
  exitCloset(){
    if(!this.isHiding)return;
    this.isHiding=false;this.camera.position.copy(this.house.closet.userData.exitPosition);
    this.controls.yaw=this.preHideYaw;this.controls.pitch=this.preHidePitch;this.camera.rotation.order='YXZ';this.camera.rotation.y=this.preHideYaw;this.camera.rotation.x=this.preHidePitch;
    this.lastFootstepPosition.copy(this.camera.position);this.footstepDistance=0;
    document.querySelector("#runtime-status").textContent="YOU LEFT THE CLOSET";
  }
  interact(){
    if(this.isHiding){this.exitCloset();return;}
    this.emitNoise(this.camera.position,8);
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(new THREE.Vector2(0,0),this.camera);
    const hits=this.raycaster.intersectObjects(this.interactables.filter(object=>object.visible),true);
    if(hits.length&&hits[0].distance<3.1){
      let target=hits[0].object;
      while(target&&!target.userData?.interactionType)target=target.parent;
      const type=target?.userData?.interactionType;
      if(type==="equipment"){this.collectEquipment(target.userData.itemId,target);return;}
      if(type==="flashlight"){this.collectFlashlight();return;}
      if(type==="closet"){this.enterCloset();return;}
      const door=this.house.door,p=this.camera.position;
      if(door.userData.open&&Math.abs(p.x)<1.38&&Math.abs(p.z-6.38)<.58){
        document.querySelector("#runtime-status").textContent="STEP CLEAR OF THE DOOR";return;
      }
      door.userData.open=!door.userData.open;
      door.rotation.y=door.userData.open?-Math.PI/2:0;
      document.querySelector("#runtime-status").textContent=door.userData.open?"DOOR OPEN":"DOOR CLOSED";
    }else document.querySelector("#runtime-status").textContent="NOTHING IN REACH";
  }
  onResize(){const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
  start(){if(this.running)return;this.running=true;this.clock.start();this.tick();}
  tick(){
    if(!this.running)return;this.frameId=window.requestAnimationFrame(this.tick);
    const dt=Math.min(this.clock.getDelta(),SETTINGS.maxDeltaSeconds);this.update(dt);this.renderer.render(this.scene,this.camera);
  }
  update(dt){
    if (this.session.phase !== "playing" || !this.hud.panel.hidden || document.hidden) return;
    this.elapsed+=dt;this.controls.update(dt);this.atmosphere?.update(dt);this.environment?.update(dt);
    const stepDistance=this.camera.position.distanceTo(this.lastFootstepPosition);this.footstepDistance+=stepDistance;this.lastFootstepPosition.copy(this.camera.position);
    if(this.footstepDistance>1.8){this.emitNoise(this.camera.position,5.8);this.footstepDistance=0;}
    this.ghostAI?.update(dt);this.session.update(dt);
    // Show the pitched roof only after the investigator leaves the interior.
    const outside=Math.abs(this.camera.position.x)>8.46||this.camera.position.z>6.84;
    if(this.house?.roofGroup)this.house.roofGroup.visible=outside;
    const p=this.camera.position,d=new THREE.Vector3();this.camera.getWorldDirection(d);
    this.flashlight.position.copy(p);
    this.flashlightTarget.position.copy(p).add(d.multiplyScalar(8));
    if(this.flashlightBeamCore?.visible){
      this.flashlightBeamCore.material.opacity = 0.006 + Math.sin(this.elapsed * 3.2) * 0.002;
    }
    if(this.lighting?.practical){const pulse=Math.sin(this.elapsed*2.1)*.045+Math.sin(this.elapsed*5.7)*.018;this.lighting.practical.intensity=3.15+pulse;}
  }
  stop(){this.running=false;window.cancelAnimationFrame(this.frameId);}
  dispose(){this.stop();this.controls?.dispose();this.ghostAI?.dispose();this.atmosphere?.dispose();this.environment?.dispose();window.removeEventListener("resize",this.onResize);window.removeEventListener("orientationchange",this.onResize);this.renderer.dispose();}
}
