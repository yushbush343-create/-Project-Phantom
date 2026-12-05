import * as THREE from "three";
import { SETTINGS } from "./Settings.js";
import { createEnvironment } from "../world/Environment.js";
import { createLighting } from "../world/Lighting.js";
import { createHouse } from "../world/House.js";
import { createAtmosphere } from "../world/Atmosphere.js";
import { Controls } from "./Controls.js";
import { HUD } from "./HUD.js";

export class Game {
  constructor(canvas) {
    if (!canvas) throw new Error("Game canvas was not found.");
    this.canvas=canvas;this.clock=new THREE.Clock();this.running=false;this.frameId=0;this.elapsed=0;
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(SETTINGS.backgroundColor);this.scene.fog=new THREE.Fog(SETTINGS.fogColor,SETTINGS.fogNear,SETTINGS.fogFar);
    this.camera=new THREE.PerspectiveCamera(70,1,.1,100);this.camera.position.set(0,1.65,3.8);
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:SETTINGS.antialias,alpha:false,powerPreference:"high-performance"});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,SETTINGS.pixelRatioCap));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.32;
    this.onResize=this.onResize.bind(this);this.tick=this.tick.bind(this);
  }
  async init(){
    createEnvironment(this.scene);this.house=createHouse(this.scene);this.lighting=createLighting(this.scene);this.atmosphere=createAtmosphere(this.scene);
    this.camera.position.copy(this.house.spawn);this.controls=new Controls(this);this.hud=new HUD();

    // Real spotlight lights surfaces; a subtle camera-local cone makes its beam visible in dusty air.
    this.flashlight=new THREE.SpotLight(0xe5f1ff,38,22,Math.PI/7,0.62,1.35);
    this.flashlight.position.copy(this.camera.position);
    this.flashlightTarget=new THREE.Object3D();
    this.flashlightTarget.position.copy(this.camera.position).add(new THREE.Vector3(0,0,-8));
    this.scene.add(this.flashlight,this.flashlightTarget);
    this.flashlight.target=this.flashlightTarget;
    this.flashlight.visible=false;

    // Two low-poly cone shells with a radial/axial opacity gradient create a focused
    // flashlight shaft without expensive volumetric rendering or post-processing.
    const makeBeam = (radius, opacity, color) => {
      const geometry = new THREE.ConeGeometry(radius, 8, 24, 1, true);
      geometry.translate(0, -4, 0);
      geometry.rotateX(Math.PI / 2);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
          uRadius: { value: radius }
        },
        vertexShader: `
          varying vec3 vBeamPosition;
          void main() {
            vBeamPosition = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uRadius;
          varying vec3 vBeamPosition;
          void main() {
            float depth = clamp(-vBeamPosition.z / 8.0, 0.0, 1.0);
            // ConeGeometry is a single transparent shell: every surface fragment
            // lies on its outer radius, so radial edge-fading would erase the whole beam.
            // Fade along the shaft instead; the cone silhouette supplies its soft direction.
            float centerFade = smoothstep(0.015, 0.16, depth);
            float alpha = uOpacity * centerFade * (1.0 - depth * 0.22);
            if (alpha < 0.002) discard;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, -0.06, -0.18);
      mesh.visible = false;
      this.camera.add(mesh);
      return mesh;
    };
    this.flashlightBeam = makeBeam(1.28, 0.28, 0x9fc9e8);
    this.flashlightBeamCore = makeBeam(0.52, 0.38, 0xd4eaff);

    this.raycaster=new THREE.Raycaster();this.interactables=[this.house.door];this.bindActions();
    this.onResize();window.addEventListener("resize",this.onResize,{passive:true});window.addEventListener("orientationchange",this.onResize,{passive:true});
  }
  bindActions(){
    const toggle=()=>{
      const enabled=!this.flashlight.visible;
      this.flashlight.visible=enabled;
      this.flashlightBeam.visible=enabled;
      this.flashlightBeamCore.visible=enabled;
      document.querySelector("#runtime-status").textContent=enabled?"FLASHLIGHT ON":"SYSTEM ONLINE";
    };
    const interact=()=>this.interact();
    document.querySelector("#flashlight-button").addEventListener("click",toggle);document.querySelector("#interact-button").addEventListener("click",interact);
    window.addEventListener("keydown",e=>{if(e.code==="KeyF")toggle();if(e.code==="KeyE")interact();});
  }
  interact(){
    this.raycaster.setFromCamera(new THREE.Vector2(0,0),this.camera);
    const hits=this.raycaster.intersectObjects(this.interactables,true);
    const door=this.house.door;
    if(hits.length&&hits[0].distance<3.1){door.userData.open=!door.userData.open;door.rotation.y=door.userData.open?-.42-Math.PI/2:-.42;document.querySelector("#runtime-status").textContent=door.userData.open?"DOOR OPEN":"DOOR CLOSED";}
    else document.querySelector("#runtime-status").textContent="NOTHING IN REACH";
  }
  onResize(){const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
  start(){if(this.running)return;this.running=true;this.clock.start();this.tick();}
  tick(){
    if(!this.running)return;this.frameId=window.requestAnimationFrame(this.tick);
    const dt=Math.min(this.clock.getDelta(),SETTINGS.maxDeltaSeconds);this.update(dt);this.renderer.render(this.scene,this.camera);
  }
  update(dt){
    this.elapsed+=dt;this.controls.update(dt);this.atmosphere?.update(dt);
    // Show the pitched roof only after the investigator leaves the interior.
    const outside=Math.abs(this.camera.position.x)>7.8||this.camera.position.z>7.6||this.camera.position.z< -7.6;
    if(this.house?.roofGroup)this.house.roofGroup.visible=outside;
    const p=this.camera.position,d=new THREE.Vector3();this.camera.getWorldDirection(d);
    this.flashlight.position.copy(p);
    this.flashlightTarget.position.copy(p).add(d.multiplyScalar(8));
    if(this.flashlightBeamCore?.visible){
      this.flashlightBeamCore.material.uniforms.uOpacity.value = 0.38 + Math.sin(this.elapsed * 3.2) * 0.018;
    }
    if(this.lighting?.practical){const pulse=Math.sin(this.elapsed*2.1)*.045+Math.sin(this.elapsed*5.7)*.018;this.lighting.practical.intensity=3.15+pulse;}
  }
  stop(){this.running=false;window.cancelAnimationFrame(this.frameId);}
  dispose(){this.stop();this.atmosphere?.dispose();window.removeEventListener("resize",this.onResize);window.removeEventListener("orientationchange",this.onResize);this.renderer.dispose();}
}
