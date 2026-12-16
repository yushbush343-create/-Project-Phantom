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

  reset() {
    this.recordId=null;this.rolling=false;
    this.turnWait=0;this.turnChecked=false;this.placedTime=0;
  }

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

  notePlacement(mesh){
    if(mesh===this.mesh&&this.recordId!==null)this.placedTime=2.1;
  }

  update(dt, emit, tap, traits) {
    const loose=this.game.looseProps;
    if(this.placedTime>0){
      this.placedTime=Math.max(0,this.placedTime-dt);
      const a=this.refreshAnchor(),g=this.game.ghostAI.group.position;
      const dx=a.x-g.x,dz=a.z-g.z;
      this.origin.copy(g).setY(a.y);
      if(traits?.active(1)&&a.y<.36&&Math.hypot(dx,dz)<2.6&&this.sightline.clear(this.origin,a)&&
         loose.start(this.prop,dx,dz,.30,false,false,true)){
        this.placedTime=0;
        traits.witness(1,a,"The toy rolls again as you set it down.");
      }
    }
    if(!this.rolling)return;
    if(loose.carrying(this.mesh)){this.rolling=false;this.turnWait=0;return;}
    if(loose.jobs.has(this.prop))return;
    const a=this.refreshAnchor();
    if(!this.turnChecked){
      this.turnChecked=true;
      if(traits?.active(0))this.turnWait=1.0;
    }
    if(this.turnWait>0){
      this.turnWait=Math.max(0,this.turnWait-dt);
      if(!traits?.active(0))this.turnWait=0;
      else if(([1,-1]).some(side=>loose.start(this.prop,0,side,.43,false,false,true))){
        this.turnWait=0;
        traits.witness(0,a,"The toy pauses, then rolls sideways.");
        return;
      }
      if(this.turnWait>0)return;
    }
    this.rolling=false;
    const record=emit(a);
    if(!record)return;
    this.recordId=record.id;
    tap(a);
  }

  canScan(record,p) {
    return record.id!==this.recordId || (!this.game.looseProps.carrying(this.mesh) && this.sightline.clear(p,this.refreshAnchor()));
  }
}
