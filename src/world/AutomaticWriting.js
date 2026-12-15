import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';

const SEARCH_REACH = 5.2;
const INK_SECONDS = 1.3;

export class AutomaticWriting {
  constructor(game) {
    this.game = game;
    const {folio,ink} = game.house.writingFolio;
    this.ink = ink;
    this.anchor = folio.getWorldPosition(new THREE.Vector3());
    this.source = new THREE.Vector3();
    this.sightline = new TraceSightline(game.house);
    this.reset();
  }

  reset() {
    this.recordId = null;
    this.age = 0;
    this.ink.visible = false;
    this.ink.material.opacity = 0;
  }

  refreshAnchor(){this.ink.parent.getWorldPosition(this.anchor);return this.anchor;}

  trySearch(position, emit) {
    this.refreshAnchor();
    if(this.game.looseProps?.carrying(this.ink.parent))return null;
    if (this.recordId !== null || Math.hypot(position.x-this.anchor.x, position.z-this.anchor.z) > SEARCH_REACH) return null;
    this.source.copy(position);
    this.source.y = this.anchor.y;
    if (!this.sightline.clear(this.source,this.anchor)) return null;
    const record = emit(this.anchor);
    if (!record) return null;
    this.recordId = record.id;
    this.ink.visible = true;
    return record;
  }

  canScan(record, player) {
    this.refreshAnchor();
    if(record.id===this.recordId && this.game.looseProps?.carrying(this.ink.parent))return false;
    return record.id !== this.recordId || (this.age >= INK_SECONDS && this.sightline.clear(player,this.anchor));
  }

  update(dt) {
    if (this.recordId === null || this.age >= INK_SECONDS) return;
    this.age = Math.min(INK_SECONDS,this.age+dt);
    const t=this.age/INK_SECONDS;
    this.ink.material.opacity = t*t*(3-2*t);
  }
}
