// The open approach by the runner stays visible from the foyer. Sampling
// deeper in the wing can leave the only trace behind its armchair during a hunt.
const isRoom = (x,z) => Math.abs(x) < 2.15 && z > 1.15 && z < 5.4;
const STRIDE = .42;

// Samples actual ground movement. We do not draw straight-line proxies across
// doorways or relocate the clue toward the player.
export class UvSteps {
  constructor(region=isRoom,stride=STRIDE) { this.region=region; this.stride=stride; this.reset(); }

  reset() {
    this.previous = null;
    this.prints = [];
  }

  move(x,z) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || !this.region(x,z)) {
      this.reset();
      return null;
    }
    const prev = this.previous;
    if (!prev) {
      this.previous = { x,z };
      return null;
    }
    const dx = x-prev.x, dz = z-prev.z, distance = Math.hypot(dx,dz);
    if (distance < this.stride) return null;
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
