import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';
export const UNDERTAKER_REASON='settled-ledger-residue';

export class UndertakerFocus {
  constructor(game){
    this.game=game;
    this.ledger=game.house.displacedBook;
    this.sightline=new TraceSightline(game.house);
    this.anchor=new THREE.Vector3();
    this.source=new THREE.Vector3();
    this.goal=new THREE.Vector3();
    this.stain=new THREE.Group();this.stain.name='UndertakerLedgerResidue';
    const material=new THREE.MeshBasicMaterial({color:0x94836e,transparent:true,opacity:.67,depthWrite:false});
    for(const [x,z,r] of [[-.06,-.01,.07],[.02,.035,.045],[.085,-.044,.026]]){
      const dot=new THREE.Mesh(new THREE.CircleGeometry(r,9).rotateX(-Math.PI/2),material);
      dot.scale.z=.52;dot.position.set(x,.095,z);this.stain.add(dot);
    }
    this.ledger.add(this.stain);this.reset();
  }
  reset(){this.recordId=null;this.remaining=0;this.started=false;this.stain.visible=false;}
  acknowledge(recordId){
    if(this.started||recordId===null)return;
    this.started=true;this.remaining=7.2;
  }
  refreshAnchor(){return this.stain.getWorldPosition(this.anchor);}
  update(dt){this.remaining=Math.max(0,this.remaining-dt);}
  approach(position,emit){
    if(this.remaining<=0||this.recordId!==null||this.game.looseProps.carrying(this.ledger))return null;
    const a=this.refreshAnchor();
    if(!inHouse(a.x,a.z))return null;
    this.source.copy(position).setY(a.y);
    if(this.source.distanceTo(a)<1.76&&this.sightline.clear(this.source,a)){
      const record=emit(a);
      if(record){
        this.recordId=record.id;this.stain.visible=true;this.remaining=0;
        return null;
      }
    }
    // Try reachable adjacent boards, not the physical position inside the table.
    for(const [dx,dz] of [[.73,1.09],[1.05,.63],[-.89,.90],[.06,1.31]]){
      const x=a.x+dx,z=a.z+dz;
      if(inHouse(x,z)&&!this.game.ghostAI.isBlocked(x,z))return this.goal.set(x,0,z);
    }
    return null;
  }
  canScan(record,p){return record.id!==this.recordId||
    (!this.game.looseProps.carrying(this.ledger)&&this.sightline.clear(p,this.refreshAnchor()));}
}
