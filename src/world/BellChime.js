import * as THREE from 'three';
import { HOUSE_SCALE, inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

const DECOY = new THREE.Vector3(2.8,1.15,0).multiplyScalar(HOUSE_SCALE);
const RING_INTERVAL = 6.8;
export const BELL_REASON = 'caretaker-chime';

export class BellChime {
  constructor(game) {
    this.game = game;
    this.cap = game.house.caretakerBell;
    this.anchor = this.cap.getWorldPosition(new THREE.Vector3());
    this.sightline = new TraceSightline(game.house);
    this.source = new THREE.Vector3();
    this.reset();
  }

  refreshAnchor() { return this.cap.getWorldPosition(this.anchor); }

  reset() {
    this.cutRing?.();
    this.cutRing=null;
    this.recordId = null;
    this.cooldown = 0;
    this.decoy = 0;
    this.count = 0;
    this.vibration = 0;
    this.cap.rotation.z = 0;
  }

  tryMovement(position, emit, play) {
    const p = this.game.camera.position;
    if (this.cooldown > 0 || !inHouse(p.x,p.z) || this.game.isHiding) return;
    const anchor = this.refreshAnchor();
    if (Math.hypot(position.x-anchor.x,position.z-anchor.z) > 2.45) return;
    this.source.copy(position);
    this.source.y = anchor.y;
    if (!this.sightline.clear(this.source, anchor)) return;
    if (this.recordId === null) {
      const record = emit(anchor);
      if (!record) return;
      this.recordId = record.id;
    }
    this.vibration = 1.05;
    this.cooldown = RING_INTERVAL;
    if (++this.count % 2 === 1) this.decoy = 1.75;
    this.cutRing=play(anchor,true)??null;
  }

  canScan(record,p) {
    return record.id !== this.recordId || this.sightline.clear(p,this.refreshAnchor());
  }

  canInterrupt(player){
    return this.vibration>.20&&Math.hypot(player.x-this.anchor.x,player.z-this.anchor.z)<2.35&&
      this.sightline.clear(player,this.refreshAnchor());
  }

  interrupt(){
    this.cutRing?.();
    this.cutRing=null;this.vibration=0;this.cap.rotation.z=0;
  }

  update(dt, passive, play, reverseAnswer) {
    this.cooldown = Math.max(0,this.cooldown-dt);
    if (this.vibration > 0) {
      this.vibration = Math.max(0,this.vibration-dt);
      this.cap.rotation.z = Math.sin(this.vibration*39)*this.vibration*.16;
    }
    if (!passive) this.decoy = 0;
    if (this.decoy <= 0) return;
    this.decoy -= dt;
    if (this.decoy <= 0) play(DECOY,reverseAnswer?.(DECOY)?"reverse":false);
  }
}
