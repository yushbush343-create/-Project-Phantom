import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export const DRIFT_REASON='room-departure';
const roomAt=(x,z)=>{
  if(z<.7||z>4.15)return null;
  if(x>-1.8&&x<2.05)return 'living';
  if(x>3.4&&x<6.7)return 'study';
  return null;
};

export class DriftCold {
  constructor(game){
    this.game=game;this.panes=game.house.driftPanes;
    this.anchor=new THREE.Vector3();this.sightline=new TraceSightline(game.house);
    this.reset();
  }
  reset(){
    this.recordId=null;this.room=null;this.previous=null;this.active=null;this.age=0;
    for(const pane of Object.values(this.panes)){pane.visible=false;pane.material.opacity=0;}
  }
  observe(position,emit){
    const room=roomAt(position.x,position.z);
    if(!room||this.room===room)return;
    const previous=this.room;
    this.room=room;
    const p=this.game.camera.position;
    if(!previous||!inHouse(p.x,p.z)||this.game.isHiding)return;
    const pane=this.panes[previous];
    if(!pane)return;
    const record=emit(pane.getWorldPosition(this.anchor));
    if(!record)return;
    for(const item of Object.values(this.panes))item.visible=false;
    this.recordId=record.id;this.previous=previous;this.active=pane;this.active.visible=true;
    this.age=0;pane.material.opacity=.25;
  }
  refreshAnchor(){
    if(this.active)this.active.getWorldPosition(this.anchor);
    return this.anchor;
  }
  canScan(record,p){
    return record.id!==this.recordId||this.sightline.clear(p,this.refreshAnchor());
  }
  update(dt){
    if(!this.active||this.age>=1)return;
    this.age=Math.min(1,this.age+dt);
    this.active.material.opacity=.25+.67*this.age;
  }
}
