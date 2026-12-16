import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';

const ROOM_REACH = 5.65;
const CONDENSE_SECONDS = 1.1;

export class ColdSpot {
  constructor(game, {pane=game.house.coldPane, reach=ROOM_REACH, eligible=null}={}) {
    this.game = game;
    this.pane = pane;
    this.reach=reach;
    this.eligible=eligible;
    this.anchor = this.pane.getWorldPosition(new THREE.Vector3());
    this.source = new THREE.Vector3();
    this.sightline = new TraceSightline(game.house);
    this.reset();
  }

  reset() {
    this.recordId = null;
    this.age = 0;
    this.pane.visible = false;
    this.pane.material.opacity = 0;
  }

  refreshAnchor(){this.pane.getWorldPosition(this.anchor);return this.anchor;}

  tryPatrol(position, emit) {
    this.refreshAnchor();
    if(this.game.looseProps?.carrying(this.pane))return null;
    const player = this.game.camera.position;
    if (this.recordId !== null || this.game.isHiding ||
        (this.eligible ? !this.eligible(player.x,player.z) :
          Math.abs(player.x) >= 8.04 || player.z >= 6.06 || player.z <= -8.04)) return null;
    if (Math.hypot(position.x-this.anchor.x, position.z-this.anchor.z) > ROOM_REACH) return null;
    this.source.copy(position);
    this.source.y = this.anchor.y;
    if (!this.sightline.clear(this.source,this.anchor)) return null;
    const record = emit(this.anchor);
    if (!record) return null;
    this.recordId = record.id;
    this.pane.visible = true;
    return record;
  }

  canScan(record, player) {
    this.refreshAnchor();
    if(record.id===this.recordId && this.game.looseProps?.carrying(this.pane))return false;
    return record.id !== this.recordId || this.sightline.clear(player,this.anchor);
  }

  update(dt) {
    if (this.recordId === null || this.age >= CONDENSE_SECONDS) return;
    this.age = Math.min(CONDENSE_SECONDS,this.age+dt);
    const t = this.age / CONDENSE_SECONDS;
    this.pane.material.opacity = .94 * t * (2-t);
  }
}
