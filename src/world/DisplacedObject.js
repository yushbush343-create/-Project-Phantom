import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';

const ROOM_INFLUENCE = 5.65; // The length of the open living area; walls still block it.
const SHIFT_SECONDS = .72;

/** One physical disturbance in the opening room, driven only by real movement. */
export class DisplacedObject {
  constructor(game) {
    this.game = game;
    this.prop = game.house.displacedBook;
    this.rest = this.prop.position.clone();
    this.restYaw = this.prop.rotation.y;
    this.offset = new THREE.Vector3(.86, 0, .10);
    this.anchor = new THREE.Vector3();
    this.listener = new THREE.Vector3();
    this.sightline = new TraceSightline(game.house);
    this.reset();
  }

  reset() {
    this.recordId = null;
    this.active = false;
    this.age = 0;
    this.prop.position.copy(this.rest);
    this.prop.rotation.set(0, this.restYaw, 0);
    this.refreshAnchor();
  }

  refreshAnchor(){
    if(this.active && this.age > 0)return this.prop.getWorldPosition(this.anchor);
    this.anchor.copy(this.rest).add(this.offset);
    return this.prop.parent.localToWorld(this.anchor);
  }
  tryMovement(position, emit) {
    this.refreshAnchor();
    if(this.game.looseProps?.carrying(this.prop))return null;
    const player = this.game.camera.position;
    // Do not place the only noticeable movement trace while the investigator
    // is still in the yard. Genuine later movement is checked as usual.
    if (this.active || this.game.isHiding ||
        Math.abs(player.x) >= 8.04 || player.z >= 6.06 || player.z <= -8.04) return null;
    if (Math.hypot(position.x-this.anchor.x, position.z-this.anchor.z) > ROOM_INFLUENCE) return null;
    this.listener.copy(position); this.listener.y = this.anchor.y;
    if (!this.sightline.clear(this.listener, this.anchor)) return null;
    const record = emit(this.anchor);
    if (!record) return null;
    this.recordId = record.id;
    this.active = true;
    return record;
  }

  canScan(record, player) {
    this.refreshAnchor();
    if(record.id===this.recordId && this.game.looseProps?.carrying(this.prop))return false;
    return record.id !== this.recordId || this.sightline.clear(player, this.anchor);
  }

  update(dt) {
    if (!this.active || this.age >= SHIFT_SECONDS) return;
    this.age = Math.min(SHIFT_SECONDS, this.age + dt);
    const t = this.age / SHIFT_SECONDS;
    const u = t*t*(3-2*t);
    this.prop.position.copy(this.rest).addScaledVector(this.offset, u);
    this.prop.position.y += Math.sin(Math.PI*t) * .018;
    this.prop.rotation.y = this.restYaw + .77*u;
  }
}
