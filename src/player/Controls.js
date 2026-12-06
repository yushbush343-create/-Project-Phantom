// Phase 3 implementation: unify touch controls and desktop keyboard/mouse input.
export class Controls {
  constructor(game) {
    this.game = game; this.keys = new Set(); this.move = {x:0,y:0}; this.lookPointer = null;
    this.yaw = 0; this.pitch = 0; this.speed = 3.1; this.radius = 0.34;
    this.colliders = [
      [-7,7,-7.0,-6.72],[-7,7,5.48,5.72],[-7.0,-6.72,-6.7,5.5],[6.72,7,-6.7,5.5],
      [-2.78,-2.52,-5.2,-1.0], [2.08,2.32,2.2,5.3], [2.55,6.95,-2.05,-1.78],
      [-1.55,1.55,-2.0,-1.0],[-1.55,1.55,-0.1,0.12], [-6.45,-3.75,-4.25,-3.35],
      [3.45,5.65,-4.35,-1.15],[-1.7,1.7,-1.9,-1.0]
    ];
    this.bind();
  }
  bind() {
    window.addEventListener("keydown", e => {
      this.keys.add(e.code);
      if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
    });
    window.addEventListener("keyup", e => this.keys.delete(e.code));
    const canvas = this.game.canvas;
    canvas.addEventListener("click", () => {
      if (!this.isTouch() && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
    });
    document.addEventListener("mousemove", e => {
      if (document.pointerLockElement === canvas) {
        this.yaw -= e.movementX * 0.0022;
        this.pitch -= e.movementY * 0.0022;
        this.clampPitch();
      }
    });
    canvas.addEventListener("touchstart", e => {
      if (e.target.closest(".touch-controls")) return;
      const t = e.changedTouches[0];
      this.lookPointer = t.identifier;
      this.lastLook = {x: t.clientX, y: t.clientY};
    }, {passive: true});
    canvas.addEventListener("touchmove", e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookPointer) {
          this.yaw -= (t.clientX - this.lastLook.x) * 0.004;
          this.pitch -= (t.clientY - this.lastLook.y) * 0.004;
          this.clampPitch();
        }
      }
    }, {passive: true});
    const end = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookPointer) this.lookPointer = null;
      }
    };
    canvas.addEventListener("touchend", end, {passive: true});
    canvas.addEventListener("touchcancel", end, {passive: true});
    const stick = document.querySelector("#move-stick");
    const knob = document.querySelector("#move-knob");
    let stickId = null, rect = null;
    stick.addEventListener("pointerdown", e => {
      stickId = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      rect = stick.getBoundingClientRect();
      this.updateStick(e, rect, knob);
    });
    stick.addEventListener("pointermove", e => {
      if (e.pointerId === stickId) this.updateStick(e, rect, knob);
    });
    const release = e => {
      if (e.pointerId === stickId) {
        stickId = null;
        this.move = {x: 0, y: 0};
        knob.style.transform = "translate(0,0)";
      }
    };
    stick.addEventListener("pointerup", release);
    stick.addEventListener("pointercancel", release);
    stick.addEventListener("pointermove", e => {
      if (e.pointerId === stickId) this.updateStick(e, rect, knob);
    });
  }
  isTouch() { return matchMedia("(pointer: coarse)").matches; }
  updateStick(e, r, knob) {
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    const max = r.width * 0.32;
    const k = Math.min(1, len ? max / (len || 1) : 1);
    this.move = { x: dx * k / max, y: dy * k / max };
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  }
  clampPitch() { this.pitch = THREE.MathUtils.clamp(this.pitch, -1.35, 1.35); }
  update(dt) {
    const forward = (this.keys.has("KeyW") || this.keys.has("ArrowUp")) ? 1 : 0 - (this.keys.has("KeyS") || this.keys.has("ArrowDown")) ? 1 : 0 - this.move.y;
    const side = (this.keys.has("KeyD") || this.keys.has("ArrowRight")) ? 1 : 0 - (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) ? 1 : 0 + this.move.x;
    const len = Math.hypot(forward, side) || 1;
    const f = forward / len;
    const s = side / len;
    const dx = (Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) * this.speed * dt;
    const dz = (-Math.cos(this.yaw) * f + Math.sin(this.yaw) * s) * this.speed * dt;
    const p = this.game.camera.position;
    this.tryMove(p.x + dx, p.z + dz);
    this.game.camera.rotation.order = "YXZ";
    this.game.camera.rotation.y = this.yaw;
    this.game.camera.rotation.x = this.pitch;
  }
  tryMove(x, z) {
    const p = this.game.camera.position, r = this.radius;
    if (x < -6.35 + r || x > 6.35 - r || z < -6.35 + r || z > 5.05) return;
    for (const [minX, maxX, minZ, maxZ] of this.colliders) {
      if (x + r > minX && x - r < maxX && z + r > minZ && z - r < maxZ) return;
    }
    p.x = x;
    p.z = z;
  }
}