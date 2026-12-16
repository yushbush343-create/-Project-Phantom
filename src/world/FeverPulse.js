import * as THREE from 'three';
import {TraceSightline} from './TraceSightline.js';
export const FEVER_REASON='saucer-resonance';
const HOT_TIME=3.45;
const nearLiving=({x,z})=>x>-2.3&&x<2.48&&z>-.65&&z<3.83;

export class FeverPulse {
  constructor(game){
    this.game=game;
    const {cup,ring}=game.house.feverSaucer;
    this.cup=cup;this.ring=ring;
    this.sightline=new TraceSightline(game.house);
    this.anchor=new THREE.Vector3();
    this.source=new THREE.Vector3();
    this.reset();
  }
  reset(){
    this.heat=0;this.beat=0;this.age=0;this.recordId=null;
    this.cup.rotation.set(0,0,0);
    this.ring.visible=false;
  }
  refreshAnchor(){return this.ring.getWorldPosition(this.anchor);}
  update(dt,emit,play){
    const g=this.game,p=g.camera.position,a=this.refreshAnchor(),ghost=g.ghostAI;
    const held=g.looseProps.carrying(this.cup);
    this.source.copy(ghost.group.position).setY(a.y);
    const active=!held&&!g.isHiding&&ghost.state==='patrol'&&nearLiving(a)&&nearLiving(p)&&nearLiving(this.source)&&
      this.source.distanceTo(a)<2.65&&this.sightline.clear(this.source,a);
    this.heat=Math.max(0,Math.min(HOT_TIME+.5,this.heat+dt*(active?1:-1.2)));
    this.age+=dt;
    const tension=Math.min(1,this.heat/HOT_TIME);
    this.cup.rotation.x=Math.sin(this.age*(7+26*tension))*.085*tension;
    this.cup.rotation.z=Math.cos(this.age*(8+18*tension))*.061*tension;
    this.beat=Math.max(0,this.beat-dt);
    if(this.heat>.67&&!held&&!this.beat){
      play(a,tension);
      this.beat=1.25-.84*tension;
    }
    if(this.recordId===null&&active&&this.heat>=HOT_TIME){
      this.recordId=emit(a)?.id??null;
      this.ring.visible=this.recordId!==null;
    }
  }
  canScan(record,p){return record.id!==this.recordId||
    (!this.game.looseProps.carrying(this.cup)&&this.sightline.clear(p,this.refreshAnchor()));}
}
