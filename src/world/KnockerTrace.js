import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';
import { inHouse } from './BlackthornLayout.js';
import { KnockExchange } from './KnockExchange.js';

export const KNOCKER_REASON = 'frame-reply';

export class KnockerTrace {
  constructor(game) {
    this.game = game;
    this.frame = game.house.knockerFrame;
    this.mark = this.frame.userData.mark;
    this.anchor = this.frame.getWorldPosition(new THREE.Vector3());
    this.sightline = new TraceSightline(game.house);
    this.source = new THREE.Vector3();
    this.exchange = new KnockExchange();
    this.reset();
  }

  reset() {
    this.recordId = null;
    this.tremor = 0;
    this.frame.rotation.y = 0;
    this.mark.visible = false;
    this.exchange.reset();
    this.rareTail = null;
  }

  tryMovement(position, strike) {
    const p = this.game.camera.position;
    if (!inHouse(p.x,p.z) || this.game.isHiding || this.exchange.cooldown || this.exchange.age!==null || this.recordId!==null || Math.hypot(p.x-this.anchor.x,p.z-this.anchor.z)>3.7) return;
    if (Math.hypot(position.x-this.anchor.x,position.z-this.anchor.z)>2.1) return;
    this.source.copy(position);
    this.source.y = this.anchor.y;
    if (this.sightline.clear(this.source,this.anchor)) this.exchange.call(strike);
  }

  canReach(player) { return Math.hypot(player.x-this.anchor.x,player.z-this.anchor.z)<=2.15 && this.sightline.clear(player,this.anchor); }

  queueFarSide(player) {
    const far=this.frame.localToWorld(new THREE.Vector3(0,0,-.19));
    const near=this.frame.localToWorld(new THREE.Vector3(0,0,.19));
    this.rareTail={time:.55,point:far.distanceToSquared(player)>near.distanceToSquared(player)?far:near};
  }

  reply(player, emit) {
    if (!this.canReach(player)) return false;
    return this.exchange.reply(()=>{
      const record = emit(this.anchor);
      if (!record) return false;
      this.recordId = record.id;
      return true;
    });
  }

  canScan(record,p) {
    return record.id !== this.recordId || this.sightline.clear(p,this.anchor);
  }

  update(dt, passive, ultraviolet, strike, farSide) {
    this.exchange.step(dt,passive,strike);
    if(this.rareTail){
      this.rareTail.time-=dt;
      if(!passive)this.rareTail=null;
      else if(this.rareTail.time<=0){
        farSide?.(this.rareTail.point);
        this.rareTail=null;
      }
    }
    this.tremor = Math.max(0,this.tremor-dt);
    this.frame.rotation.y = Math.sin(this.tremor*71)*this.tremor*.21;
    this.mark.visible = ultraviolet && this.recordId!==null;
  }
}
