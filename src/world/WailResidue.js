import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';
import { inHouse } from './BlackthornLayout.js';
export const WAIL_REASON='wail-stain';

export class WailResidue {
 constructor(game){
    this.game=game;
    this.patch=game.house.wailPatch;
    this.anchor=this.patch.getWorldPosition(new THREE.Vector3());
    this.source=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.reset();
 }
 reset(){
    this.recordId=null;this.t=0;this.cryAge=Infinity;this.cryOrigin=null;this.patch.visible=false;this.patch.material.opacity=0;
 }
 refreshAnchor(){ return this.patch.getWorldPosition(this.anchor); }
 tryMovement(position,emit){
    const p=this.game.camera.position;
    if(this.recordId!==null||!inHouse(p.x,p.z)||this.game.isHiding)return null;
    const a=this.refreshAnchor();
    if(Math.hypot(position.x-a.x,position.z-a.z)>2.25||Math.hypot(p.x-a.x,p.z-a.z)>4.65)return null;
    this.source.copy(position).setY(a.y);
    if(!this.sightline.clear(this.source,a))return null;
    const record=emit(a);
    if(!record)return null;
    this.recordId=record.id;this.cryAge=0;this.cryOrigin=position.clone();this.patch.visible=true;return record;
 }
 canScan(record,p){return record.id!==this.recordId||this.sightline.clear(p,this.refreshAnchor());}
 update(dt){
    this.cryAge+=dt;
    if(!this.patch.visible||this.t>=.75)return;
    this.t=Math.min(.75,this.t+dt);
    this.patch.material.opacity=.23+.67*this.t/.75;
 }
}
