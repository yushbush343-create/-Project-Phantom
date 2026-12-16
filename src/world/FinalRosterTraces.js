import * as THREE from 'three';
import { HOUSE_SCALE, inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export const FINAL_REASONS={mourner:'mourn-response',hollow:'vacuum-static',widow:'threshold-handtrace'};
const TYPES={
  mourner:{point:[3.45,.041,1.39],tone:0x695956},
  hollow:{point:[0,.044,2.4],tone:0x6a6550},
  widow:{point:[3.06,.051,1.55],tone:0x9e62bb}
};

export class FinalRosterTrace {
  constructor(game,kind){
    this.game=game;this.kind=kind;this.sightline=new TraceSightline(game.house);
    this.source=new THREE.Vector3();this.delta=new THREE.Vector3();this.look=new THREE.Vector3();
    const def=TYPES[kind];
    this.mesh=new THREE.Group();
    this.mesh.name='FinalGhostTrace-'+kind;
    this.rest=new THREE.Vector3(...def.point).multiplyScalar(HOUSE_SCALE);
    let material=new THREE.MeshBasicMaterial({color:def.tone,transparent:true,opacity:.63,depthWrite:false});
    if(kind==='widow'){
      for(const [x,z,w,h] of [[-.10,-.03,.038,.18],[-.04,-.09,.036,.21],[.024,-.092,.035,.22],[.094,-.055,.036,.18],[-.01,.045,.16,.10]]){
        const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),material);
        p.position.set(x,.001,z);this.mesh.add(p);
      }
    }else{
      for(const [x,z,r,w] of [[-.02,.03,.17,.036],[.16,.10,.074,.018],[-.11,-.061,.061,.011]]){
        const trace=new THREE.Mesh(new THREE.RingGeometry(r-w,r,14,1,kind==='mourner'?.73:0,kind==='mourner'?4.10:5.78).rotateX(-Math.PI/2),material);
        trace.position.set(x,0,z);this.mesh.add(trace);
      }
    }
    game.scene.add(this.mesh);this.reset();
  }
  reset(){
    this.recordId=null;this.stepAt=-99;this.steps=0;this.ready=false;this.pending=null;
    this.mesh.position.copy(this.rest);this.mesh.visible=false;
    this.stepInterval=.42;this.afterBeat=0;this.equipmentHold=0;this.uvOrigin=null;
    this.mesh.scale.set(1,1,1);
    for(const part of this.mesh.children)part.rotation.y=0;
  }
  step(p,radius){
    const g=this.game,a=g.ghostAI.group.position;
    if(this.kind!=='mourner'||this.recordId!==null||g.isHiding||!inHouse(p.x,p.z) ||
      Math.hypot(p.x-a.x,p.z-a.z)>Math.min(radius*1.10,5.4))return;
    const gap=g.elapsed-this.stepAt;
    this.steps=gap<=4.2?this.steps+1:1;
    if(this.steps>=2)this.stepInterval=THREE.MathUtils.clamp(gap,.22,.72);
    this.stepAt=g.elapsed;
    if(this.steps>=2)this.ready=true;
  }
  warning(position){
    if(this.kind==='hollow'&&this.recordId===null&&inHouse(position.x,position.z))
      this.pending=position.clone().setY(.052);
  }
  beginHunt(emit){
    if(this.kind!=='hollow'||!this.pending||this.recordId!==null)return false;
    this.mesh.position.copy(this.pending);
    this.pending=null;
    return this.commit(emit);
  }
  commit(emit){
    const r=emit(this.mesh.position);
    if(!r)return false;
    this.recordId=r.id;this.mesh.visible=this.kind!=='widow';
    return true;
  }
  visit(position,emit){
    const p=this.game.camera.position,a=this.mesh.position;
    if(this.recordId!==null||!inHouse(p.x,p.z)||this.game.isHiding)return false;
    if(this.kind==='mourner'&&(!this.ready||this.game.elapsed-this.stepAt>7.5))return false;
    if(this.kind==='widow'&&this.isAimed(p)&&p.distanceTo(a)<2.72)return false;
    this.source.copy(position).setY(a.y);
    if(this.source.distanceTo(a)>(this.kind==='mourner'?2.55:2.06)||
      Math.hypot(p.x-a.x,p.z-a.z)>5.15||!this.sightline.clear(this.source,a))return false;
    return this.commit(emit);
  }
  isAimed(p){
    this.delta.copy(this.mesh.position).sub(p);
    return this.delta.lengthSq()<22&&this.game.camera.getWorldDirection(this.look).dot(this.delta.normalize())>.76;
  }
  update(tool,dt=0,rare=null){
    const p=this.game.camera.position,a=this.mesh.position;
    if(this.kind==='mourner'&&this.afterBeat>0){
      this.afterBeat=Math.max(0,this.afterBeat-dt);
      if(this.afterBeat<=0)rare?.witness(0,a,"The reply repeats the gap between your steps.");
      return;
    }
    if(this.kind==='hollow'){
      if(this.mesh.scale.x>1)this.mesh.scale.setScalar(Math.max(1,this.mesh.scale.x-dt*.75));
      const aimed=this.recordId!==null&&tool==='rf-detector'&&rare?.active(1)&&
        this.isAimed(p)&&this.sightline.clear(p,a);
      this.equipmentHold=aimed?this.equipmentHold+dt:0;
      if(this.equipmentHold>=.58&&rare.witness(1,a,"Steady RF makes the static ring pulse.")){
        this.mesh.scale.setScalar(1.72);
        this.equipmentHold=0;
      }
      return;
    }
    if(this.kind!=='widow')return;
    this.mesh.visible=this.recordId!==null&&tool==='uv-light'&&
      this.isAimed(p)&&this.sightline.clear(p,a)&&!this.game.isHiding;
    if(!this.mesh.visible||!rare?.active(1)){this.uvOrigin=null;return;}
    if(!this.uvOrigin){this.uvOrigin=p.clone();return;}
    if(Math.hypot(p.x-this.uvOrigin.x,p.z-this.uvOrigin.z)>.48&&
       rare.witness(1,a,"The side-lit handprint pulls into a hooked smear.")){
      this.mesh.children[4].rotation.y=.72;
      this.uvOrigin=null;
    }
  }
  canScan(record,p,tool){return record.id!==this.recordId||this.sightline.clear(p,this.mesh.position)&&
    (this.kind!=='widow'||tool!=='uv-light'||this.isAimed(p));}
}
