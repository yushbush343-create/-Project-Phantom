import * as THREE from "three";
import { TraceSightline } from "./TraceSightline.js";
import { HOUSE_SCALE } from "./BlackthornLayout.js";

const FINISH = .76, DISTURB_REACH = 2.7, LINGER = .58;
const FABRIC_WIDTH = .69, FABRIC_HEIGHT = 1.32;

function fabricTexture() {
  const canvas=document.createElement("canvas");canvas.width=96;canvas.height=160;
  const ink=canvas.getContext("2d");
  ink.fillStyle="#6f5b51";ink.fillRect(0,0,96,160);
  for(let y=0;y<160;y+=3){
    ink.strokeStyle=y%9?"rgba(222,191,152,.15)":"rgba(48,28,26,.20)";
    ink.beginPath();ink.moveTo(0,y);ink.lineTo(96,y);ink.stroke();
  }
  for(let x=0;x<96;x+=4){
    ink.strokeStyle=x%12?"rgba(55,34,30,.18)":"rgba(190,163,130,.19)";
    ink.beginPath();ink.moveTo(x,0);ink.lineTo(x,160);ink.stroke();
  }
  const fade=ink.createLinearGradient(0,55,0,160);
  fade.addColorStop(0,"rgba(58,25,25,0)");fade.addColorStop(1,"rgba(58,25,25,.63)");
  ink.fillStyle=fade;ink.fillRect(0,55,96,105);
  ink.strokeStyle="#a4886c";ink.globalAlpha=.66;ink.lineWidth=1.4;
  for(const y of [6,142,151]){ink.beginPath();ink.moveTo(0,y);ink.lineTo(96,y+2);ink.stroke();}
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
}

function stitchTexture() {
  const canvas=document.createElement("canvas");canvas.width=128;canvas.height=192;
  const ctx=canvas.getContext("2d");
  ctx.lineCap="round";ctx.lineJoin="round";
  const seam=y=>55+Math.sin(y*.045)*9+(y-61)*.125;
  const stroke=(color,width,blur)=>{
    ctx.strokeStyle=color;ctx.shadowColor="#9d70ed";ctx.shadowBlur=blur;ctx.lineWidth=width;
    for(let i=0;i<14;i++){
      const y=16+i*11.4, x=seam(y);
      const step=i===8?4:11;
      ctx.beginPath();ctx.moveTo(x-step,y-3);ctx.lineTo(x+8,y+5);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+7,y-4);ctx.lineTo(x-step,y+4);ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(seam(18)-11,17);ctx.bezierCurveTo(8,27,28,55,49,52);ctx.stroke();
    ctx.beginPath();ctx.moveTo(seam(150)+6,149);ctx.bezierCurveTo(100,151,113,175,99,183);ctx.stroke();
  };
  stroke("rgba(156,106,249,.68)",6,3);
  stroke("#e4c1ff",2.2,0);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
}

// The rod belongs to the room. The fabric is a regular detachable prop with
// an attached local clue plane, so knocking it down cannot desync the scan.
export function createSewingCurtain(room,box,mat,props) {
  const drape=new THREE.Group();drape.name="SewingWindowDrape";
  drape.position.set(6.13,2.57,-8.0);drape.rotation.y=-Math.PI/2;room.add(drape);
  box(.115,.085,1.60,mat.metal,6.21,2.61,-8.0,room);
  for(const z of [-8.72,-7.28])box(.21,.09,.11,mat.rust,6.22,2.61,z,room);
  const material=new THREE.MeshStandardMaterial({map:fabricTexture(),color:0xd6bead,side:THREE.DoubleSide,roughness:1});
  const panels=[-1,1].map(sign=>{
    const panel=new THREE.Group();drape.add(panel);
    panel.position.x=sign*.35;
    const geometry=new THREE.PlaneGeometry(FABRIC_WIDTH,FABRIC_HEIGHT,14,6);
    geometry.translate(0,-FABRIC_HEIGHT/2,0);
    const p=geometry.attributes.position;
    for(let n=0;n<p.count;n++){
      const x=p.getX(n),y=p.getY(n),t=-y/FABRIC_HEIGHT;
      p.setZ(n,Math.sin(x*36)*(.023+.035*t)+.031*t);
      p.setY(n,y+(Math.sin(x*31+sign)*.030+Math.cos(x*67)*.012)*t*t);
    }
    geometry.computeVertexNormals();
    panel.add(new THREE.Mesh(geometry,material));
    return panel;
  });
  const stitch=new THREE.Mesh(new THREE.PlaneGeometry(.38,.86),new THREE.MeshBasicMaterial({
    map:stitchTexture(),transparent:true,opacity:.93,depthWrite:false,side:THREE.DoubleSide,toneMapped:false
  }));
  stitch.name="SewingThreadImprint";stitch.position.set(.01,-.76,.097);panels[1].add(stitch);
  stitch.visible=false;
  const object=props.item("Sewing room curtain",[drape],{hanging:true});
  return {object,panels,stitch};
}

export class SewingThread {
  constructor(game) {
    this.game=game;
    const {object,panels,stitch}=game.house.wing.sewingCurtain;
    Object.assign(this,{object,panels,stitch});
    this.anchor=new THREE.Vector3();this.source=new THREE.Vector3();this.forward=new THREE.Vector3();this.direction=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);
    this.reset();
  }

  reset() {
    this.recordId=null;this.linger=0;this.age=0;this.recoil=0;this.released=false;
    this.stitch.visible=false;this.pose(0);
  }

  pose(t) {
    const pull=t*t*(3-2*t);
    this.panels.forEach((panel,i)=>{
      const side=i?1:-1;
      panel.position.x=side*(.35-.085*pull);
      panel.scale.set(1+.07*pull,1+.058*pull,1-.73*pull);
      panel.rotation.set(.065*Math.sin(t*Math.PI)*side,.075*pull*side,.12*pull*side);
    });
  }

  refreshAnchor() { return this.stitch.getWorldPosition(this.anchor); }

  tryLinger(ghostPosition,dt,emit) {
    if(this.recordId!==null)return null;
    this.refreshAnchor();
    this.source.copy(ghostPosition);this.source.y=this.anchor.y;
    // It responds to the local fabric even if taken down, but not while a
    // player holds it or after it has been carried away from the sewing wing.
    if(this.game.looseProps.carrying(this.object) ||
        this.anchor.x<.22 || this.anchor.z>-7.14*HOUSE_SCALE ||
        Math.hypot(this.anchor.x-this.source.x,this.anchor.z-this.source.z)>DISTURB_REACH ||
        !this.sightline.clear(this.source,this.anchor)){
      this.linger=0;return null;
    }
    this.linger+=dt;
    if(this.linger<LINGER)return null;
    const record=emit(this.anchor);
    if(record)this.recordId=record.id;
    return record;
  }

  aimed(player,tool) {
    if(this.recordId===null || this.age<FINISH || tool!=="uv-light" ||
        this.game.isHiding || this.game.looseProps.carrying(this.object))return false;
    this.refreshAnchor();
    this.direction.subVectors(this.anchor,player);
    if(this.direction.lengthSq()>4.65**2)return false;
    this.game.camera.getWorldDirection(this.forward);
    return this.forward.dot(this.direction.normalize())>=.83 && this.sightline.clear(player,this.anchor);
  }

  canScan(record,player,tool) {
    return record.id!==this.recordId || this.aimed(player,tool);
  }

  update(dt,tool,traits) {
    if(this.recordId===null)return;
    if(this.age<FINISH){
      this.age=Math.min(FINISH,this.age+dt);
      this.pose(this.age/FINISH);
    }
    const part=this.object.userData.prop;
    const player=this.game.camera.position;
    if(this.age>=FINISH&&traits?.passive){
      this.refreshAnchor();
      const nearby=this.anchor.x>.22&&this.anchor.z<-7.14*HOUSE_SCALE&&
        this.anchor.distanceToSquared(player)<3.4**2&&this.sightline.clear(player,this.anchor);
      if(nearby&&part?.unhooked&&!this.released&&!this.game.looseProps.carrying(this.object)&&
         traits.witness(1,this.anchor,"The tension releases as the curtain falls.")){
        this.released=true;this.recoil=0;this.pose(0);
      }else if(nearby&&!part?.unhooked&&!this.released&&traits.witness(0,this.anchor,"The cloth snaps slack, then starts to draw tight again.")){
        this.recoil=1.15;
      }
    }
    if(this.recoil>0){
      this.recoil=Math.max(0,this.recoil-dt);
      this.pose(1-Math.sin(Math.PI*this.recoil/1.15)*.93);
    }
    this.stitch.visible=this.aimed(player,tool);
  }
}
