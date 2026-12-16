import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export const MARROW_REASON='marrow-split';
const LINES=[[-.13,-.27,.007,.29,.48],[.02,-.05,.011,.28,-.19],[.17,.16,.008,.27,.69],[-.08,.10,.005,.17,-.56]];

export class MarrowMark {
  constructor(game){
    this.game=game;
    this.sightline=new TraceSightline(game.house);
    this.mesh=new THREE.Group();
    this.mesh.name='MarrowFloorSplinter';
    const dark=new THREE.MeshBasicMaterial({color:0x26201b,transparent:true,opacity:.83,depthWrite:false});
    const pale=new THREE.MeshBasicMaterial({color:0x956b43,transparent:true,opacity:.64,depthWrite:false});
    for(const [x,z,w,l,yaw] of LINES){
      for(const [material,offset] of [[dark,0],[pale,w*1.6]]){
        const strip=new THREE.Mesh(new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2),material);
        strip.position.set(x+offset,offset*.04,z);strip.rotation.y=yaw;this.mesh.add(strip);
      }
    }
    game.scene.add(this.mesh);
    this.reset();
  }
  reset(){this.recordId=null;this.mesh.visible=false;}
  tryBurst(position,dx,dz,emit){
    if(this.recordId!==null||!inHouse(position.x,position.z)||this.game.isHiding)return false;
    // Position comes from an actual nonzero burst stride, never a fixed prop.
    this.mesh.position.copy(position).setY(.048);
    this.mesh.rotation.y=Math.atan2(dx,dz);
    const record=emit(this.mesh.position);
    if(!record)return false;
    this.recordId=record.id;
    this.mesh.visible=true;
    return true;
  }
  canScan(record,p){return record.id!==this.recordId||this.sightline.clear(p,this.mesh.position);}
}
