import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';

const REACH = 2.5, LINGER = .56, LIGHT_RETURN = 2.25;
const DIPS = [[0,.24], [1.07,1.46]];

function sootTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(48, 57);
  ctx.scale(1, 1.25);
  const ash = ctx.createRadialGradient(0, -3, 2, 0, -8, 35);
  ash.addColorStop(0, 'rgba(19,12,10,.99)');
  ash.addColorStop(.4, 'rgba(33,23,18,.88)');
  ash.addColorStop(.74, 'rgba(51,34,24,.47)');
  ash.addColorStop(1, 'rgba(51,34,24,0)');
  ctx.fillStyle = ash;
  ctx.fillRect(-48,-47,96,71);
  ctx.restore();
  // Repeatable fine speckles and a few soot streaks, all in the same decal.
  for (let i=0; i<94; i++) {
    const x=(i*37)%83+6, y=(i*29)%72+8;
    if (Math.hypot((x-48)*1.2,y-49)>38) continue;
    ctx.fillStyle = i%4 ? 'rgba(37,26,20,.39)' : 'rgba(18,15,14,.66)';
    ctx.fillRect(x,y,1+i%3,1+i%2);
  }
  ctx.strokeStyle='rgba(24,17,14,.73)';
  ctx.lineWidth=1.35;
  for(const x of [29,42,51,61]) {
    ctx.beginPath();ctx.moveTo(48,70);ctx.quadraticCurveTo(x+9,47,x,20+x%9);ctx.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createAshenFixture(group, box, materials) {
  const frame = new THREE.Group();
  frame.name = 'Kitchen wall fixture';
  frame.position.set(-4.55, 2.22, -6.83);
  group.add(frame);
  const stain = new THREE.Mesh(new THREE.PlaneGeometry(.78,.94), new THREE.MeshBasicMaterial({
    map:sootTexture(), transparent:true, depthWrite:false, toneMapped:false
  }));
  stain.position.set(0,.13,.007);
  frame.add(stain);
  box(.42,.20,.072,materials.dark,0,-.055,.043,frame);
  const bulb = new THREE.MeshStandardMaterial({color:0xdaaf69,emissive:0xd8ab63,emissiveIntensity:.34,roughness:.68});
  box(.30,.104,.068,bulb,0,-.035,.087,frame);
  for (const x of [-.133,0,.133]) box(.014,.13,.022,materials.metal,x,-.035,.127,frame);
  const anchor=new THREE.Object3D();
  anchor.position.set(0,-.03,.15);
  frame.add(anchor);
  stain.visible=false;
  return {anchor,stain,bulb};
}

export class AshenFixture {
  constructor(game) {
    this.game = game;
    this.fixture = game.house.ashenFixture;
    this.light = game.lighting.kitchen;
    this.normalIntensity = this.light.intensity;
    this.sightline = new TraceSightline(game.house);
    this.anchor = new THREE.Vector3();
    this.source = new THREE.Vector3();
    this.forward = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.reset();
  }

  reset() {
    this.recordId=null;
    this.age=0;
    this.linger=0;
    this.darkTime=0;this.ember=0;this.steadyTime=0;this.emberUsed=false;
    this.fixture.stain.visible=false;
    this.light.intensity=this.normalIntensity;
    this.fixture.bulb.emissiveIntensity=.34;
  }

  tryLinger(position, dt, emit) {
    if(this.recordId!==null)return null;
    this.fixture.anchor.getWorldPosition(this.anchor);
    this.source.copy(position).setY(this.anchor.y);
    if(this.source.distanceToSquared(this.anchor)>REACH**2 || !this.sightline.clear(this.source,this.anchor)) {
      this.linger=0;
      return null;
    }
    this.linger+=dt;
    if(this.linger<LINGER)return null;
    const record=emit(this.anchor);
    if(record) {
      this.recordId=record.id;
      this.fixture.stain.visible=true;
    }
    return record;
  }

  canScan(record, player) {
    return record.id!==this.recordId || this.sightline.clear(player,this.anchor);
  }

  aimed(camera) {
    if(this.recordId===null || !this.sightline.clear(camera.position,this.anchor))return false;
    this.direction.subVectors(this.anchor,camera.position).normalize();
    return camera.getWorldDirection(this.forward).dot(this.direction)>=.83;
  }

  update(dt,traits) {
    if(this.recordId===null)return;
    let brightness=1;
    if(this.age<LIGHT_RETURN){
      this.age=Math.min(LIGHT_RETURN,this.age+dt);
      for(const [start,end] of DIPS){
        if(this.age>=start&&this.age<end)brightness=Math.min(brightness,1-.82*Math.sin(Math.PI*(this.age-start)/(end-start)));
      }
    }else if(traits?.passive){
      const camera=this.game.camera, player=camera.position;
      const nearby=this.anchor.distanceToSquared(player)<4.1**2&&this.sightline.clear(player,this.anchor);
      if(nearby&&traits.witness(0,this.anchor,"The settled kitchen lamp drops completely dark."))this.darkTime=.58;
      if(nearby&&this.darkTime<=0&&!this.emberUsed&&traits.active(1)&&
         this.game.flashlight.visible&&this.aimed(camera)){
        this.emberUsed=true;this.ember=3.1;
      }
      if(this.ember>0){
        this.ember=Math.max(0,this.ember-dt);
        const held=nearby&&this.game.flashlight.visible&&this.aimed(camera);
        this.steadyTime=held?this.steadyTime+dt:0;
        if(this.steadyTime>=.7&&traits.witness(1,this.anchor,"The steady beam calms the glowing fixture."))this.ember=0;
      }
    }else{
      this.darkTime=0;this.ember=0;this.steadyTime=0;
    }
    if(this.darkTime>0){this.darkTime=Math.max(0,this.darkTime-dt);brightness=.025;}
    else if(this.ember>0)brightness=1.36+Math.sin(this.ember*19)*.11;
    this.light.intensity=this.normalIntensity*brightness;
    this.fixture.bulb.emissiveIntensity=.34*brightness;
  }
}
