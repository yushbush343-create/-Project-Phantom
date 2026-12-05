import * as THREE from "three";
import { SETTINGS } from "./Settings.js";
import { createEnvironment } from "../world/Environment.js";
import { createLighting } from "../world/Lighting.js";
import { createHouse } from "../world/House.js";

export class Game {
  constructor(canvas) {
    if (!canvas) throw new Error("Game canvas was not found.");
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.running = false;
    this.frameId = 0;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SETTINGS.backgroundColor);
    this.scene.fog = new THREE.Fog(SETTINGS.fogColor, SETTINGS.fogNear, SETTINGS.fogFar);
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 100);
    this.camera.position.set(0, 1.65, 3.8);
    this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: SETTINGS.antialias, alpha: false, powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SETTINGS.pixelRatioCap));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.88;
    this.onResize = this.onResize.bind(this);
    this.tick = this.tick.bind(this);
  }

  async init() {
    createEnvironment(this.scene);
    this.house = createHouse(this.scene);
    createLighting(this.scene);
    this.camera.position.copy(this.house.spawn);
    this.onResize();
    window.addEventListener("resize", this.onResize, { passive: true });
    window.addEventListener("orientationchange", this.onResize, { passive: true });
  }

  onResize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  start() {
    if (this.running) return;
    this.running = true; this.clock.start(); this.tick();
  }

  tick() {
    if (!this.running) return;
    this.frameId = window.requestAnimationFrame(this.tick);
    const delta = Math.min(this.clock.getDelta(), SETTINGS.maxDeltaSeconds);
    this.update(delta);
    this.renderer.render(this.scene, this.camera);
  }

  update(_delta) {}

  stop() { this.running = false; window.cancelAnimationFrame(this.frameId); }

  dispose() {
    this.stop();
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("orientationchange", this.onResize);
    this.renderer.dispose();
  }
}
