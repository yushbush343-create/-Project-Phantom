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
    this.timers=[0,0];this.rareFromSide=0;this.reverseTime=0;this.echoTime=0;this.echoClack=false;this.echoAway=false;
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
  update(dt,traits) {
    this.delay=Math.max(0,this.delay-dt);
    for(let i=0;i<this.next;i++){
      if(this.timers[i]===0)continue;
      this.timers[i]=Math.max(0,this.timers[i]-dt);
      const p=1-this.timers[i]/.72;
      this.latches[i].rotation.z=p*.62+Math.sin(p*19)*.26*(1-p);
    }
    if(this.reverseTime>0){
      this.reverseTime=Math.max(0,this.reverseTime-dt);
      this.latches[0].rotation.z=.62*this.reverseTime/.48;
    }
    if(this.echoTime>0){
      this.echoTime=Math.max(0,this.echoTime-dt);
      if(this.echoClack&&this.echoTime<.26){
        traits?.clack?.(this.points[1]);this.echoClack=false;
      }
      this.latches[1].rotation.z=.62+Math.abs(Math.sin(this.echoTime*16))*.21*(this.echoTime/.47);
    }
    if(!traits||this.next<1)return;
    const p=this.game.camera.position, first=this.points[0], second=this.points[1];
    const side=Math.sign(p.z-first.z), across=Math.abs(p.z-first.z)>.09;
    if(traits.active(0)&&Math.abs(p.x-first.x)<1.0&&Math.abs(p.z-first.z)<1.15&&across){
      if(!this.rareFromSide)this.rareFromSide=side;
      else if(side!==this.rareFromSide&&traits.witness(0,first,"The first latch clicks back behind you.")){
        this.timers[0]=0;this.reverseTime=.48;
      }
    }
    if(this.recordId!==null&&traits.active(1)){
      const range=Math.hypot(p.x-second.x,p.z-second.z);
      if(range>2.2)this.echoAway=true;
      if(this.echoAway&&range<1.25&&this.sightline.clear(p,second)&&
         traits.witness(1,second,"The last latch clacks twice when you come back.")){
        this.timers[1]=0;this.echoTime=.47;this.echoClack=true;this.echoAway=false;
      }
    }
  }
  canScan(record,player){
    return record.id!==this.recordId||this.sightline.clear(player,this.anchor);
  }
}
