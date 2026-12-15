const isRoom = (x,z) => Math.abs(x) < 2.72 && z > -2.25 && z < 4.85;
const STRIDE = .42;

// Samples actual ground movement. We do not draw straight-line proxies across
// doorways or relocate the clue toward the player.
export class UvSteps {
  constructor() { this.reset(); }

  reset() {
    this.previous = null;
    this.prints = [];
  }

  move(x,z) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || !isRoom(x,z)) {
      this.reset();
      return null;
    }
    const prev = this.previous;
    if (!prev) {
      this.previous = { x,z };
      return null;
    }
    const dx = x-prev.x, dz = z-prev.z, distance = Math.hypot(dx,dz);
    if (distance < STRIDE) return null;
    if (distance > 1.5) this.prints.length = 0;
    else this.prints.push({ x,z, side:this.prints.length % 2 ? 1 : -1, yaw:Math.atan2(-dx,-dz) });
    this.previous = { x,z };
    if (this.prints.length < 3) return null;
    const path = this.prints;
    this.prints = [];
    return path;
  }
}

export function uvFootprintsExposed(tool,hiding,inBeam) {
  return tool === 'uv-light' && !hiding && inBeam;
}
