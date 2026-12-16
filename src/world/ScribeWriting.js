import * as THREE from 'three';
import { inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';
export const SCRIBE_REASON='scribe-page';
const LINES=['COUNT THE STEPS','ONE CAME BACK'];

export class ScribeWriting {
  constructor(game){
    this.game=game;
    const {folio,ink}=game.house.writingFolio;
    this.folio=folio;
    this.ink=ink.clone();
    this.ink.material=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,opacity:0});
    this.ink.position.y+=.001;
    this.ink.name='ScribeRegisterInk';
    folio.add(this.ink);
    this.sightline=new TraceSightline(game.house);
    this.anchor=new THREE.Vector3();
    this.source=new THREE.Vector3();
    this.canvas=null;
    this.texture=null;
    this.reset();
  }
  reset(){
    this.recordId=null;this.age=0;this.touched=false;this.revised=false;
    this.marginMarked=false;this.mirrored=false;this.witnessTime=0;
    this.ink.visible=false;this.ink.material.opacity=0;
  }
  refreshAnchor(){return this.folio.getWorldPosition(this.anchor);}
  setPage(revised) {
    if(!this.canvas){
      this.canvas=document.createElement('canvas');
      this.canvas.width=256;this.canvas.height=160;
      this.texture=new THREE.CanvasTexture(this.canvas);
      this.texture.colorSpace=THREE.SRGBColorSpace;
      this.ink.material.map=this.texture;
      this.ink.material.needsUpdate=true;
    }
    const ctx=this.canvas.getContext('2d'),words=(LINES[revised?1:0]).split(' ');
    ctx.clearRect(0,0,256,160);ctx.textBaseline='middle';
    ctx.save();
    if(this.mirrored){ctx.translate(256,0);ctx.scale(-1,1);}
    for(const [line,top] of [[words.slice(0,2).join(' '),51],[words[2],109]]){
      for(let i=0;i<line.length;i++){
        ctx.save();
        ctx.translate(17+i*25,top+Math.sin(i*1.81)*3);
        ctx.rotate(-.06+Math.sin(i*2.1)*.10);
        ctx.font='italic bold 31px Georgia, serif';ctx.fillStyle='#4f1435';
        ctx.fillText(line[i],0,0);ctx.restore();
      }
    }
    ctx.strokeStyle='#76344f';ctx.lineWidth=revised?5:2;
    ctx.beginPath();ctx.moveTo(17,133);ctx.quadraticCurveTo(96,143,153,127);ctx.stroke();
    ctx.restore();
    if(this.marginMarked&&!revised){
      ctx.strokeStyle='#76344f';ctx.lineWidth=3;
      for(let i=0;i<3;i++){
        const x=219+i*9;
        ctx.beginPath();ctx.moveTo(x,84+i*4);ctx.lineTo(x-5,112+i*2);ctx.stroke();
      }
    }
    this.texture.needsUpdate=true;
  }
  observe(position,emit){
    const g=this.game,p=g.camera.position;
    if(this.revised||g.isHiding||!inHouse(p.x,p.z)||g.looseProps.carrying(this.folio))return false;
    const a=this.refreshAnchor();
    // The register is near the threshold: ownership stays physical even after relocation.
    if(Math.hypot(a.x-p.x,a.z-p.z)>4.4)return false;
    this.source.copy(position).setY(a.y);
    if(this.source.distanceTo(a)>2.38||!this.sightline.clear(this.source,a))return false;
    if(this.recordId===null){
      const record=emit(a);
      if(!record)return false;
      this.recordId=record.id;
    }else{
      if(!this.touched||this.age<1.21)return false;
      this.revised=true;
    }
    this.age=0;this.witnessTime=0;this.setPage(this.revised);this.ink.visible=true;
    return true;
  }
  canScan(record,p){return record.id!==this.recordId||(!this.game.looseProps.carrying(this.folio)&&
    this.age>=.95&&this.sightline.clear(p,this.refreshAnchor()));}
  update(dt,rare=null) {
    if(this.recordId===null)return;
    const carried=this.game.looseProps.carrying(this.folio);
    if(!this.touched&&this.age>=.95&&carried)this.touched=true;
    if(this.age<1.25){
      this.age=Math.min(1.25,this.age+dt);
      const t=this.age/1.25;
      this.ink.material.opacity=t*t*(3-2*t);
      return;
    }
    const index=this.revised?1:0;
    if(!rare?.active(index)||carried||(!this.revised&&this.touched)){this.witnessTime=0;return;}
    const a=this.refreshAnchor(),p=this.game.camera.position;
    const nearby=Math.hypot(p.x-a.x,p.z-a.z)<2.05&&this.sightline.clear(p,a);
    this.witnessTime=nearby?this.witnessTime+dt:0;
    if(this.witnessTime<.64)return;
    const cue=this.revised?"The revised line turns to mirror writing.":"Fresh tally marks scratch into the margin.";
    if(!rare.witness(index,a,cue))return;
    if(this.revised)this.mirrored=true;
    else this.marginMarked=true;
    this.witnessTime=0;
    this.setPage(this.revised);
  }
}
