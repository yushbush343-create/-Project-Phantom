import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export const HUSH_REASON='room-hush';
const SPAN=3.8;
const HEAR_RADIUS=3.15;

export class HushZone {
  constructor(game){
    this.game=game;
    this.paper=game.house.hushPaper;
    this.anchor=this.paper.getWorldPosition(new THREE.Vector3());
    this.source=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.reset();
  }
  reset(){
    this.recordId=null;this.timeLeft=0;this.cooldown=0;
    this.underHush=false;this.afterHush=0;this.paper.rotation.z=0;
  }
  attempt(position,emit){
    const p=this.game.camera.position;
    if(this.timeLeft>0||this.cooldown>0||this.game.isHiding||!inHouse(p.x,p.z))return;
    if(Math.hypot(p.x-this.anchor.x,p.z-this.anchor.z)>HEAR_RADIUS||
       Math.hypot(position.x-this.anchor.x,position.z-this.anchor.z)>1.86)return;
    this.source.copy(position);this.source.y=this.anchor.y;
    if(!this.sightline.clear(this.source,this.anchor)||!this.sightline.clear(p,this.anchor))return;
    if(this.recordId===null){
      const record=emit(this.anchor);
      if(!record)return;
      this.recordId=record.id;
    }
    this.timeLeft=SPAN;
    this.cooldown=8.7;
  }
  update(dt,allowed,edge=null){
    this.cooldown=Math.max(0,this.cooldown-dt);
    const wasTrailing=this.afterHush>0;
    this.afterHush=allowed?Math.max(0,this.afterHush-dt):0;
    this.timeLeft=allowed ? Math.max(0,this.timeLeft-dt) : 0;
    this.paper.rotation.z=this.timeLeft>0 ? Math.sin((SPAN-this.timeLeft)*18)*.22*(this.timeLeft/SPAN) : 0;
    const p=this.game.camera.position;
    const audible=this.timeLeft>0&&Math.hypot(p.x-this.anchor.x,p.z-this.anchor.z)<HEAR_RADIUS&&
      this.sightline.clear(p,this.anchor);
    const changed=audible!==this.underHush;
    if(changed&&this.underHush&&!audible&&this.timeLeft>0&&
       Math.hypot(p.x-this.anchor.x,p.z-this.anchor.z)<HEAR_RADIUS+.65&&edge?.(this.anchor)){
      this.afterHush=.65;
    }
    this.underHush=audible;
    return changed||wasTrailing!==(this.afterHush>0);
  }
  canScan(record,player){
    return record.id!==this.recordId||this.sightline.clear(player,this.anchor);
  }
}
