import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';
import { inHouse } from './BlackthornLayout.js';

export class PaleSpool {
  constructor(game) {
    this.game = game;
    this.mesh = game.house.studySpool;
    this.prop = this.mesh.userData.prop;
    this.anchor = this.mesh.getWorldPosition(new THREE.Vector3());
    this.origin = new THREE.Vector3();
    this.sightline = new TraceSightline(game.house);
    this.reset();
  }

  reset() { this.recordId = null; this.rolling = false; }

  refreshAnchor() { return this.mesh.getWorldPosition(this.anchor); }

  tryMovement(position) {
    const p = this.game.camera.position;
    if (this.rolling || this.recordId !== null || this.game.isHiding || !inHouse(p.x,p.z)) return;
    this.refreshAnchor();
    if (this.anchor.y > .34 || Math.hypot(p.x-this.anchor.x,p.z-this.anchor.z) > 5.1) return;
    if (Math.hypot(position.x-this.anchor.x,position.z-this.anchor.z) > 2.25) return;
    this.origin.copy(position);
    this.origin.y = this.anchor.y;
    if (!this.sightline.clear(this.origin,this.anchor)) return;
    this.rolling = this.game.looseProps.start(this.prop,-1,0,.77,false,false,true);
  }

  update(emit, tap) {
    if (!this.rolling) return;
    if (this.game.looseProps.carrying(this.mesh)) { this.rolling = false; return; }
    if (this.game.looseProps.jobs.has(this.prop)) return;
    this.rolling = false;
    const anchor = this.refreshAnchor();
    const record = emit(anchor);
    if (!record) return;
    this.recordId = record.id;
    tap(anchor);
  }

  canScan(record,p) {
    return record.id!==this.recordId || (!this.game.looseProps.carrying(this.mesh) && this.sightline.clear(p,this.refreshAnchor()));
  }
}
