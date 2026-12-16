import * as THREE from 'three';
import {inHouse} from './BlackthornLayout.js';
import {TraceSightline} from './TraceSightline.js';
export const FACELESS_REASON='pursuit-shear';

export class FacelessShear {
  constructor(game){
    this.game=game;
    this.sightline=new TraceSightline(game.house);
    this.look=new THREE.Vector3();this.toward=new THREE.Vector3();
    this.mesh=new THREE.Group();this.mesh.name='FacelessAfterHuntTrace';
    const material=new THREE.MeshBasicMaterial({color:0xad7abc,transparent:true,opacity:.63,depthWrite:false});
    const shape=new THREE.BufferGeometry();
    shape.setAttribute('position',new THREE.Float32BufferAttribute([
      -.19,0,-.11,-.11,0,-.084,-.02,0,.113,
      -.10,0,-.05,.01,0,-.021,.12,0,.21,
      .02,0,-.18,.11,0,-.17,.24,0,.086
    ],3));
    material.side=THREE.DoubleSide;
    this.mesh.add(new THREE.Mesh(shape,material));game.scene.add(this.mesh);
    this.reset();
  }
  reset(){this.recordId=null;this.mesh.visible=false;}
  leave(anchor,yaw,emit){
    if(this.recordId!==null||!anchor||!inHouse(anchor.x,anchor.z))return false;
    this.mesh.position.copy(anchor).setY(.052);
    this.mesh.rotation.y=yaw;
    const r=emit(this.mesh.position);if(!r)return false;
    this.recordId=r.id;return true;
  }
  aimed(player){
    const a=this.mesh.position;
    this.toward.copy(a).sub(player);
    return this.toward.lengthSq()<14.44&&this.game.camera.getWorldDirection(this.look).dot(this.toward.normalize())>.73&&
      this.sightline.clear(player,a);
  }
  update(tool){
    this.mesh.visible=this.recordId!==null&&tool==='uv-light'&&!this.game.isHiding&&this.aimed(this.game.camera.position);
  }
  canScan(record,p,tool){
    return record.id!==this.recordId||(!this.game.isHiding&&this.sightline.clear(p,this.mesh.position)&&
      (tool!=='uv-light'||this.aimed(p)));
  }
}
