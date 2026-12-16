import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';
import { inHouse } from './BlackthornLayout.js';

export const LATCH_REASON = 'latch-follow';
const INTERACTION_REACH = 1.75;
const NEXT_LATCH_DELAY = .72;

export class LatchSequence {
  constructor(game) {
    this.game=game;
    this.latches=game.house.usherLatches;
    this.points=this.latches.map(latch=>latch.getWorldPosition(new THREE.Vector3()));
    this.source=new THREE.Vector3();
    this.anchor=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.reset();
  }
  reset() {
    this.next=0;this.recordId=null;this.delay=0;
    this.timers=[0,0];
    for(const latch of this.latches)latch.rotation.z=0;
  }
  tryMovement(position,emit,rattle) {
    if(this.next>=this.latches.length||this.delay>0||this.game.isHiding)return;
    const p=this.game.camera.position;
    if(!inHouse(p.x,p.z))return;
    const point=this.points[this.next];
    if(Math.hypot(position.x-point.x,position.z-point.z)>INTERACTION_REACH ||
       Math.hypot(p.x-point.x,p.z-point.z)>5.3)return;
    this.source.copy(position);this.source.y=point.y;
    if(!this.sightline.clear(this.source,point))return;
    if(this.next===this.latches.length-1){
      const record=emit(point);
      if(!record)return;
      this.recordId=record.id;this.anchor.copy(point);
    }
    this.timers[this.next]=.72;
    this.next++;
    this.delay=NEXT_LATCH_DELAY;
    rattle(point,this.next);
  }
  update(dt) {
    this.delay=Math.max(0,this.delay-dt);
    for(let i=0;i<this.next;i++){
      if(this.timers[i]===0)continue;
      this.timers[i]=Math.max(0,this.timers[i]-dt);
      const p=1-this.timers[i]/.72;
      this.latches[i].rotation.z=p*.62+Math.sin(p*19)*.26*(1-p);
    }
  }
  canScan(record,player){
    return record.id!==this.recordId||this.sightline.clear(player,this.anchor);
  }
}
