import * as THREE from "three";
import { PLAY_REAR_LIMIT } from "../world/BlackthornLayout.js";
import { intersects } from "../world/WalkInClosets.js";

// One pointer owns each control. Releasing/cancelling either one never affects
// the other, so moving and looking can be used at the same time on a phone.
export class Controls {
  constructor(game) {
    this.game = game;
    this.keys = new Set();
    this.move = { x: 0, y: 0 };
    this.lookPointer = null;
    this.stickPointer = null;
    this.lastLook = null;
    this.yaw = 0;
    this.pitch = 0;
    this.speed = 3.1;
    this.radius = 0.34;
    this.runSpeed = 4.85;
    this.runReserve = 1;
    this.runExhausted = false;
    this.isRunning = false;
    this.runPointer = null;
    this.runButton = document.querySelector("#run-button");
    this.touchSensitivity = 1;
    this.stick = document.querySelector("#move-stick");
    this.knob = document.querySelector("#move-knob");
    this.listeners = new AbortController();
    this.colliders = [
      [-7,-.84,5.39,5.72],[.84,7,5.39,5.72],[-7.0,-6.72,-6.7,5.5],[6.72,7,-6.7,5.5],
      [-1.84,-1.65,6.72,6.92],[1.65,1.84,6.72,6.92],
      [-4.62,-3.78,12.72,13.28],
      // Partition segments deliberately stop at the kitchen and bedroom door openings.
      [-2.78,-2.52,-5.2,-3.85],[-2.78,-2.52,-2.75,-1.0],
      [2.08,2.32,2.2,5.3],[2.55,2.65,-2.05,-1.78],[3.55,6.95,-2.05,-1.78],
      // Bathroom privacy wall; the south-end passage remains clear.
      [-3.64,-3.46,3.2,5.5],
      [-1.55,1.55,-2.0,-1.48],[-1.55,1.55,-0.1,0.12],
      [-6.45,-3.75,-4.25,-3.35], [3.45,5.65,-4.35,-1.15],[-1.7,1.7,-1.9,-1.0],
      [-6.1,-4.1,1.0,2.0], [6.3,7.0,-0.2,1.4], [-6.8,-4.6,3.7,5.2],
      // Remaining fixed props: coffee table, bathroom sink and bedside cabinet.
      [-0.92,0.92,-0.12,1.02], [-4.45,-3.75,3.85,4.55], [5.5,6.2,-5.75,-5.05], [6.3,6.95,-3.7,-2.5],
      // Fixed room identity props: foyer console, kitchen dining table and east-hall study desk.
      [-2.8,-1.6,4.9,5.4], [1.77,2.10,4.29,4.83], [-6.25,-4.90,-2.45,-1.45], [6.06,6.9,2.4,3.8],
      // Fixed living-room dressing: piano, stool and floor lamp.
      [-1.05,0.65,-6.9,-5.45], [1.8,2.2,-1.5,-1.1],
      [0.33,0.83,8.0,8.7]
    ];
    const houseScale = this.game.house?.group.scale.x || 1.2;
    this.colliders = this.colliders.map(([minX,maxX,minZ,maxZ]) => [minX*houseScale,maxX*houseScale,minZ*houseScale,maxZ*houseScale]);
    this.colliders.push(...this.game.house.wingColliders.map(bounds=>bounds.map(value=>value*houseScale)),...this.game.house.closetWalls);
    this.bind();
  }
  inputEnabled() {
    return this.game.session?.phase === "playing" && (this.game.hud?.panel?.hidden ?? true) && !document.hidden;
  }
  bind() {
    const { signal } = this.listeners;
    const canvas = this.game.canvas;
    const run=this.runButton;
    run.addEventListener("pointerdown",event=>{
      if(!this.inputEnabled() || this.runPointer!==null || event.button!==0)return;
      event.preventDefault();
      this.runPointer=event.pointerId;
      run.setPointerCapture(event.pointerId);
    },{signal});
    const releaseRun=event=>{
      if(this.runPointer===event.pointerId)this.runPointer=null;
    };
    for(const type of ["pointerup","pointercancel","lostpointercapture"])run.addEventListener(type,releaseRun,{signal});
    window.addEventListener("keydown", event => {
      if (!this.inputEnabled() || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      this.keys.add(event.code);
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
    }, { signal });
    window.addEventListener("keyup", event => this.keys.delete(event.code), { signal });
    window.addEventListener("blur", () => this.resetInput(), { signal });
    window.addEventListener("pagehide", () => this.resetInput(), { signal });
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.resetInput(); }, { signal });
    canvas.addEventListener("click", () => {
      if (this.inputEnabled() && !this.isTouch() && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
    }, { signal });
    document.addEventListener("mousemove", event => {
      if (this.inputEnabled() && document.pointerLockElement === canvas) {
        this.yaw -= event.movementX * 0.0022;
        this.pitch -= event.movementY * 0.0022;
        this.clampPitch();
      }
    }, { signal });
    canvas.addEventListener("pointerdown", event => {
      if (!this.inputEnabled() || event.pointerType === "mouse" || this.lookPointer !== null) return;
      this.lookPointer = event.pointerId;
      this.lastLook = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    }, { signal });
    canvas.addEventListener("pointermove", event => {
      if (!this.inputEnabled() || event.pointerId !== this.lookPointer || !this.lastLook) return;
      this.yaw -= (event.clientX - this.lastLook.x) * 0.004 * this.touchSensitivity;
      this.pitch -= (event.clientY - this.lastLook.y) * 0.004 * this.touchSensitivity;
      this.lastLook = { x: event.clientX, y: event.clientY };
      this.clampPitch();
    }, { signal });
    const endLook = event => {
      if (event.pointerId === this.lookPointer) { this.lookPointer = null; this.lastLook = null; }
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(type, endLook, { signal });
    this.stick.addEventListener("pointerdown", event => {
      if (!this.inputEnabled() || this.stickPointer !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
      this.stickPointer = event.pointerId;
      this.stick.setPointerCapture(event.pointerId);
      this.updateStick(event);
    }, { signal });
    this.stick.addEventListener("pointermove", event => {
      if (this.inputEnabled() && event.pointerId === this.stickPointer) this.updateStick(event);
    }, { signal });
    const endStick = event => { if (event.pointerId === this.stickPointer) this.clearStick(); };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) this.stick.addEventListener(type, endStick, { signal });
  }
  isTouch() { return matchMedia("(pointer: coarse)").matches; }
  setTouchSensitivity(value) { this.touchSensitivity = THREE.MathUtils.clamp(Number(value) || 1, .5, 2); }
  updateStick(event) {
    const rect = this.stick.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    const max = rect.width * .32;
    const visual = Math.min(1, max / (length || 1));
    // A small dead zone removes accidental drift; the rest retains analog speed.
    const magnitude = THREE.MathUtils.clamp((length / max - .08) / .92, 0, 1);
    this.move.x = length ? dx / length * magnitude : 0;
    this.move.y = length ? dy / length * magnitude : 0;
    this.knob.style.transform = `translate(${dx * visual}px, ${dy * visual}px)`;
  }
  clearStick() {
    this.stickPointer = null;
    this.move.x = 0; this.move.y = 0;
    this.knob.style.transform = "translate(0, 0)";
  }
  resetInput() {
    const stickPointer = this.stickPointer, lookPointer = this.lookPointer;
    const runPointer=this.runPointer;
    this.runPointer=null;this.isRunning=false;
    if(runPointer!==null && this.runButton.hasPointerCapture(runPointer))this.runButton.releasePointerCapture(runPointer);
    this.renderRun();
    this.clearStick(); this.lookPointer = null; this.lastLook = null; this.keys.clear();
    if (stickPointer !== null && this.stick.hasPointerCapture(stickPointer)) this.stick.releasePointerCapture(stickPointer);
    if (lookPointer !== null && this.game.canvas.hasPointerCapture(lookPointer)) this.game.canvas.releasePointerCapture(lookPointer);
  }
  resetRun(){
    this.runReserve=1;this.runExhausted=false;this.isRunning=false;
    this.renderRun();
  }
  renderRun(){
    this.runButton.style.setProperty("--run-reserve",this.runReserve.toFixed(2));
    this.runButton.dataset.runState=this.isRunning?"active":this.runExhausted?"recovering":"ready";
  }
  clampPitch() { this.pitch = THREE.MathUtils.clamp(this.pitch, -1.35, 1.35); }
  update(dt) {
    const forward = (this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0) - (this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0) - this.move.y;
    const side = (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0) - (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0) + this.move.x;
    const len = Math.max(1, Math.hypot(forward, side)), f = forward / len, s = side / len;
    const wantsRun=this.runPointer!==null || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    if(this.runExhausted && !wantsRun && this.runReserve>=.27)this.runExhausted=false;
    this.isRunning=wantsRun && Math.hypot(f,s)>.27 && !this.runExhausted && this.runReserve>0;
    this.runReserve=THREE.MathUtils.clamp(this.runReserve+dt*(this.isRunning?-1/3.8:1/5.1),0,1);
    if(this.runReserve===0)this.runExhausted=true;
    this.renderRun();
    const speed=this.isRunning?this.runSpeed:this.speed;
    // The camera looks down its local -Z axis; movement must use the same yaw.
    const dx = (-Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) * speed * dt;
    const dz = (-Math.cos(this.yaw) * f - Math.sin(this.yaw) * s) * speed * dt;
    const p = this.game.camera.position;
    if(dx)this.tryMove(p.x + dx,p.z,dt);
    if(dz)this.tryMove(p.x,p.z + dz,dt);
    this.game.camera.rotation.order = "YXZ"; this.game.camera.rotation.y = this.yaw; this.game.camera.rotation.x = this.pitch;
  }
  tryMove(x, z, inputDt=0) {
    const p = this.game.camera.position, r = this.radius;
    if (x < -9.3+r || x > 9.3-r || z < PLAY_REAR_LIMIT+r || z > 14.9-r) return;
    for(const bounds of this.colliders)if(intersects(bounds,x,z,r)){
      if(inputDt>0)this.game.furniture?.playerContact(bounds,x-p.x,z-p.z,this.isRunning,inputDt);
      return;
    }
    for(const closet of this.game.house.closets) {
      const leaves=closet.open ? closet.openBounds : [closet.closedBounds];
      if(leaves.some(bounds=>intersects(bounds,x,z,r)))return;
    }
    const door = this.game.house?.door;
    if (door) {
      // Closed leaf spans the threshold; the open leaf rests along the left jamb.
      const bounds = door.userData.open ? [-.90, -.66, 5.30, 6.88].map(v=>v*1.2) : [-.78, .78, 5.26, 5.38].map(v=>v*1.2);
      if (x+r > bounds[0] && x-r < bounds[1] && z+r > bounds[2] && z-r < bounds[3]) return;
    }
    p.x = x; p.z = z;
  }
  dispose() { this.resetInput(); this.listeners.abort(); }
}
