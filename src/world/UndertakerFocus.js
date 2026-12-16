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
    this.baseOffsets=this.stain.children.map(dot=>dot.position.x);
    this.ledger.add(this.stain);this.reset();
  }
  reset(){
    this.recordId=null;this.remaining=0;this.started=false;this.stain.visible=false;
    this.forming=0;this.wasCarried=false;this.dropWindow=0;
    this.stain.scale.set(1,1,1);
    this.stain.children.forEach((dot,index)=>{dot.position.x=this.baseOffsets[index];});
  }
  acknowledge(recordId){
    if(this.started||recordId===null)return;
    this.started=true;this.remaining=7.2;
  }
  refreshAnchor(){return this.stain.getWorldPosition(this.anchor);}
  update(dt,rare=null){
    this.remaining=Math.max(0,this.remaining-dt);
    if(this.recordId===null){
      if(this.forming>0&&(!rare||this.remaining<=0||this.game.looseProps.carrying(this.ledger))){
        this.forming=0;this.stain.visible=false;this.stain.scale.set(1,1,1);
      }
      return;
    }
    if(!rare?.active(1)){this.wasCarried=false;this.dropWindow=0;return;}
    const carried=this.game.looseProps.carrying(this.ledger);
    if(carried)this.dropWindow=0;
    else if(this.wasCarried)this.dropWindow=1.35;
    else this.dropWindow=Math.max(0,this.dropWindow-dt);
    this.wasCarried=carried;
    if(this.dropWindow<=0||this.dropWindow>1.04)return;
    const a=this.refreshAnchor(),p=this.game.camera.position;
    if(Math.hypot(a.x-p.x,a.z-p.z)>2.05||!this.sightline.clear(p,a))return;
    if(rare.witness(1,a,"The old residue slides toward the edge of the ledger.")){
      this.dropWindow=0;
      this.stain.children.forEach(dot=>{dot.position.x+=.095;});
    }
  }
  approach(position,emit,dt=0,rare=null){
    if(this.remaining<=0||this.recordId!==null||this.game.looseProps.carrying(this.ledger))return null;
    const a=this.refreshAnchor();
    if(!inHouse(a.x,a.z))return null;
    this.source.copy(position).setY(a.y);
    if(this.source.distanceTo(a)<1.76&&this.sightline.clear(this.source,a)){
      if(this.forming>0){
        this.forming=Math.max(0,this.forming-dt);
        this.stain.scale.setScalar(1-this.forming/.62*.69);
        if(this.forming>0)return this.goal.copy(position).setY(0);
      }else if(rare?.active(0)){
        const p=this.game.camera.position;
        if(this.sightline.clear(p,a)&&rare.witness(0,a,"A stain slowly spreads while the footsteps stop.")){
          this.forming=.62;this.remaining=Math.max(this.remaining,.74);
          this.stain.scale.setScalar(.31);this.stain.visible=true;
          return this.goal.copy(position).setY(0);
        }
      }
      const record=emit(a);
      if(record){
        this.recordId=record.id;this.stain.visible=true;this.remaining=0;
        return null;
      }
      this.stain.visible=false;this.stain.scale.set(1,1,1);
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
