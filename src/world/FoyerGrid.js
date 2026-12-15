import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';

const PROJECTOR = 'laser-projector';
const RATTLE_RADIUS = 3.6;
const LINGER_SECONDS = .50;
const SHIFT_SECONDS = .68;
const PROJECT_RADIUS = 3.5;
const AIM_DOT = .91;

function gridTexture(broken) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=144;
  const pen=canvas.getContext('2d');
  pen.strokeStyle='#a2ffc4';pen.lineWidth=2;
  for(let y=16;y<140;y+=18) {
    pen.beginPath();
    pen.moveTo(8,y);
    if(broken && y>=52 && y<=106){pen.lineTo(104,y);pen.moveTo(164,y+7);}
    pen.lineTo(248,broken && y>=52 && y<=106 ? y+7 : y);pen.stroke();
  }
  for(let x=16;x<249;x+=24) {
    pen.beginPath();pen.moveTo(x,8);
    if(broken && x>=112 && x<=160){pen.lineTo(x,43);pen.moveTo(x+4,117);}
    pen.lineTo(x,136);pen.stroke();
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

export class FoyerGrid {
  constructor(game) {
    this.game=game;
    const {anchor,vase}=game.house.projectorFoyer;
    this.vase=vase;
    this.rest=vase.position.clone();
    this.mount=anchor;
    this.vaseWorld=new THREE.Vector3();
    this.anchor=anchor.getWorldPosition(new THREE.Vector3());
    this.source=new THREE.Vector3();
    this.forward=new THREE.Vector3();
    this.aim=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.clean=gridTexture(false);
    this.broken=gridTexture(true);
    this.pattern=new THREE.Mesh(new THREE.PlaneGeometry(1.08,.62),new THREE.MeshBasicMaterial({
      map:this.clean,side:THREE.DoubleSide,toneMapped:false,transparent:true,depthWrite:false
    }));
    this.pattern.name='FoyerLaserProjection';
    anchor.add(this.pattern);
    this.reset();
  }

  reset() {
    this.recordId=null;
    this.shift=0;
    this.linger=0;
    this.age=0;
    this.vase.position.copy(this.rest);
    this.vase.rotation.set(0,0,0);
    this.pattern.visible=false;
    this.setPattern(false);
  }

  setPattern(broken) {
    const map=broken?this.broken:this.clean;
    if(this.pattern.material.map!==map) this.pattern.material.map=map;
    this.pattern.material.opacity=broken?.95:.76;
  }

  refreshAnchor(){this.mount.getWorldPosition(this.anchor);return this.anchor;}

  tryLinger(position,dt,emit) {
    this.refreshAnchor();
    if(this.recordId!==null || this.game.looseProps?.carrying(this.vase)) return null;
    if(this.vase.getWorldPosition(this.vaseWorld).distanceTo(this.anchor)>1.2)return null;
    this.source.copy(position);this.source.y=this.anchor.y;
    if(Math.hypot(position.x-this.anchor.x,position.z-this.anchor.z)>RATTLE_RADIUS ||
        !this.sightline.clear(this.source,this.anchor)) {
      this.linger=0;
      return null;
    }
    this.linger+=dt;
    if(this.linger<LINGER_SECONDS) return null;
    const record=emit(this.anchor);
    if(record) this.recordId=record.id;
    return record;
  }

  aimed(player,tool) {
    this.refreshAnchor();
    if(tool!==PROJECTOR || this.game.isHiding) return false;
    this.aim.subVectors(this.anchor,player);
    if(Math.hypot(this.aim.x,this.aim.z)>PROJECT_RADIUS || this.aim.lengthSq()<.01) return false;
    this.game.camera.getWorldDirection(this.forward);
    return this.forward.dot(this.aim.normalize())>=AIM_DOT && this.sightline.clear(player,this.anchor);
  }

  canScan(record,player,tool) {
    return record.id!==this.recordId || (this.shift>=SHIFT_SECONDS && this.aimed(player,tool));
  }

  update(dt,tool) {
    if(this.recordId!==null && this.shift<SHIFT_SECONDS) {
      this.shift=Math.min(SHIFT_SECONDS,this.shift+dt);
      const t=this.shift/SHIFT_SECONDS, u=t*t*(3-2*t), wobble=Math.sin(t*16)*Math.sin(Math.PI*t);
      this.vase.position.x=this.rest.x-.17*u+.024*wobble;
      this.vase.rotation.z=-.34*u+.07*wobble;
    }
    this.pattern.visible=this.aimed(this.game.camera.position,tool);
    if(!this.pattern.visible) return;
    this.age=(this.age+dt)%1;
    const broken=this.recordId!==null && this.shift>=SHIFT_SECONDS;
    this.setPattern(broken);
    if(broken && this.age>.80) this.pattern.material.opacity=.53;
  }
}
