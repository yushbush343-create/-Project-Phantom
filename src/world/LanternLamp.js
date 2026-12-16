import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export const LANTERN_REASON='lamp-dim';
export class LanternLamp {
  constructor(game){
    this.game=game;
    const floor=game.house.lanternShade;
    const kitchen=game.house.ashenFixture;
    this.lamps=[{anchor:floor,material:floor.material,base:floor.material.emissiveIntensity,pulse:.46},
      {anchor:kitchen.anchor,material:kitchen.bulb,base:kitchen.bulb.emissiveIntensity,pulse:.34}];
    this.point=new THREE.Vector3();this.source=new THREE.Vector3();this.anchor=new THREE.Vector3();
    this.forward=new THREE.Vector3();this.ray=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.reset();
  }
  reset(){
    this.selected=null;this.recordId=null;this.age=0;this.steady=0;
    for(const lamp of this.lamps)lamp.material.emissiveIntensity=lamp.base;
  }
  refreshAnchor(){
    if(this.selected)this.selected.anchor.getWorldPosition(this.anchor);
    return this.anchor;
  }
  tryMovement(position){
    const p=this.game.camera.position;
    if(this.selected || this.game.isHiding || !inHouse(p.x,p.z))return;
    for(const lamp of this.lamps){
      lamp.anchor.getWorldPosition(this.point);
      if(Math.hypot(position.x-this.point.x,position.z-this.point.z)>2.45||
         Math.hypot(p.x-this.point.x,p.z-this.point.z)>4.8)continue;
      this.source.copy(position).setY(this.point.y);
      if(!this.sightline.clear(this.source,this.point))continue;
      this.selected=lamp;
      this.anchor.copy(this.point);
      return;
    }
  }
  update(dt,emit){
    if(!this.selected||this.recordId!==null)return;
    this.age+=dt;
    const a=this.refreshAnchor(),p=this.game.camera.position;
    this.ray.subVectors(a,p);
    const lit=this.game.flashlight.visible&&this.ray.lengthSq()<36&&
      this.game.camera.getWorldDirection(this.forward).dot(this.ray.normalize())>=.88&&this.sightline.clear(p,a);
    this.steady=lit ? this.steady+dt : 0;
    const readable=this.steady>=.65||this.age>=2.25;
    let gain;
    if(readable)gain=.78;
    else if(this.age<.25)gain=1+1.1*Math.sin(Math.PI*this.age/.25);
    else gain=.22+.16*Math.max(0,Math.sin(this.age*19));
    this.selected.material.emissiveIntensity=this.selected.pulse*gain;
    if(readable){
      const r=emit(a);
      if(r)this.recordId=r.id;
    }
  }
  canScan(record,player){
    return record.id!==this.recordId||this.sightline.clear(player,this.refreshAnchor());
  }
}
