import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export class RattleCascade {
  constructor(game) {
    this.game=game;
    this.first=game.house.rattleProps[0].userData.prop;
    this.second=game.house.rattleProps[1].userData.prop;
    this.point=new THREE.Vector3();
    this.anchor=new THREE.Vector3();
    this.from=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.reset();
  }
  reset() { this.recordId=null;this.firstJob=null;this.lastJob=null;this.delay=0;this.lateResponse=false; }
  refreshAnchor() { return this.second.mesh.getWorldPosition(this.anchor); }
  tryMovement(position,lateResponse=false) {
    const g=this.game,p=g.camera.position,loose=g.looseProps;
    if(this.recordId!==null || this.firstJob || this.lastJob || this.delay>0 || g.isHiding || !inHouse(p.x,p.z)) return;
    if(loose.held===this.first||loose.held===this.second||loose.jobs.has(this.second)) return;
    const one=this.first.mesh.getWorldPosition(this.point),two=this.refreshAnchor();
    if(one.y>.32||two.y>.26||Math.hypot(one.x-two.x,one.z-two.z)>1.42||
       Math.hypot(position.x-one.x,position.z-one.z)>1.9||Math.hypot(p.x-two.x,p.z-two.z)>4.8)return;
    this.from.copy(position);this.from.y=one.y;
    if(!this.sightline.clear(this.from,one))return;
    if(loose.start(this.first,-1,-.30,.38,false,false,'roll')){
      this.firstJob=loose.jobs.get(this.first);this.lateResponse=lateResponse;this.delay=lateResponse?.93:.31;
    }
  }
  answerPickup(mesh,witness){
    const g=this.game, loose=g.looseProps, player=g.camera.position;
    if(mesh!==this.first.mesh||this.recordId===null||loose.held!==this.first||g.isHiding)return;
    const at=this.refreshAnchor(), ghost=g.ghostAI.group.position;
    this.from.copy(ghost).setY(at.y);
    if(at.y>.3||Math.hypot(ghost.x-at.x,ghost.z-at.z)>3.1||Math.hypot(player.x-at.x,player.z-at.z)>3.3||
       !this.sightline.clear(this.from,at)||!this.sightline.clear(player,at))return;
    if([[-1,-.25],[0,-1],[1,0]].some(([dx,dz])=>loose.start(this.second,dx,dz,.28,false,false,'skitter')))
      witness(at);
  }
  update(dt,emit,delayedWitness) {
    const loose=this.game.looseProps;
    this.delay=Math.max(0,this.delay-dt);
    if(this.firstJob && this.delay===0){
      const expected=this.firstJob;
      const near=this.first.mesh.getWorldPosition(this.point), target=this.refreshAnchor();
      this.firstJob=null;
      const firstWasGhost=loose.jobs.get(this.first)===expected||near.distanceTo(expected.to)<.06;
      const paired=near.distanceTo(target)<1.47&&target.y<.26&&this.sightline.clear(near,target);
      if(firstWasGhost && paired && loose.held!==this.first && loose.held!==this.second &&
         loose.start(this.second,-1,-.42,.51,false,false,'skitter')){
        this.lastJob=loose.jobs.get(this.second);
        if(this.lateResponse)delayedWitness?.(target);
      }else this.delay=2.3;
      this.lateResponse=false;
    }
    if(!this.lastJob)return;
    if(loose.jobs.get(this.second)===this.lastJob)return;
    const destination=this.lastJob.to;
    this.lastJob=null;
    const current=this.refreshAnchor();
    if(loose.held===this.second||current.distanceTo(destination)>.08){this.delay=2.3;return;}
    const record=emit(current);
    if(record)this.recordId=record.id;
  }
  canScan(record,p) {
    return record.id!==this.recordId ||
      (!this.game.looseProps.carrying(this.second.mesh)&&this.sightline.clear(p,this.refreshAnchor()));
  }
}
