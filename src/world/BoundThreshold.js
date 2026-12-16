import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';
export const BOUND_REASON='threshold-tension';

export class BoundThreshold {
  constructor(game){
    this.game=game;
    this.frame=game.house.boundFrame;
    this.sightline=new TraceSightline(game.house);
    this.anchor=new THREE.Vector3();
    this.source=new THREE.Vector3();
    this.reset();
  }
  reset(){
    this.recordId=null;
    this.age=0;
    this.frame.tag.rotation.z=0;
    this.frame.tag.position.x=0;
  }
  refreshAnchor(){return this.frame.tag.getWorldPosition(this.anchor);}
  tension(ghost,emit){
    const p=this.game.camera.position;
    if(this.game.isHiding||!inHouse(p.x,p.z))return false;
    const a=this.refreshAnchor();
    this.source.copy(ghost).setY(a.y);
    if(this.source.distanceTo(a)>1.5||Math.hypot(p.x-a.x,p.z-a.z)>4.4||
       !this.sightline.clear(this.source,a))return false;
    this.age=0;
    if(this.recordId===null)this.recordId=emit(a)?.id??null;
    return this.recordId!==null;
  }
  update(dt){
    if(this.recordId===null)return;
    this.age=Math.min(1.34,this.age+dt);
    const decay=Math.max(0,1-this.age/1.34);
    this.frame.tag.rotation.z=-.14+Math.sin(this.age*18)*.28*decay;
    this.frame.tag.position.x=.028+Math.sin(this.age*21)*.016*decay;
  }
  canScan(record,p){return record.id!==this.recordId||
    (!this.game.isHiding&&this.sightline.clear(p,this.refreshAnchor()));}
}
