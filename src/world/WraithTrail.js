import * as THREE from 'three';
import { TraceSightline } from './TraceSightline.js';
import { UvSteps, uvFootprintsExposed } from './UvSteps.js';

const GROUND = .048;
const UV_REACH = 6.5;
const UV_HALF_ANGLE_COS = .64;

function printMaterial(damp) {
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  let seed = 42;
  const rand = () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(32,38,15,25,-.22,0,Math.PI*2);
  ctx.ellipse(27,92,10,15,.16,0,Math.PI*2);
  ctx.clip();
  ctx.fillStyle = damp ? 'rgba(86,168,173,.63)' : 'rgba(158,103,231,.77)';
  ctx.fillRect(0,0,64,128);
  for (let y=23; y<100; y+=8) {
    ctx.fillStyle = damp ? 'rgba(149,210,198,.73)' : 'rgba(218,177,251,.83)';
    if(damp){
      ctx.fillRect(17,y,13,4);
      ctx.fillRect(35,y+2,13,4);
    }else ctx.fillRect(16,y,34,2);
  }
  for (let i=0; i<165; i++) {
    const x=rand()*64, y=rand()*128, r=.4+rand()*2.2;
    ctx.clearRect(x,y,r,r);
  }
  ctx.restore();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map, transparent:true, depthWrite:false, toneMapped:false, opacity:.88});
}

export class WraithTrail {
  constructor(game,{damp=false}={}) {
    this.game = game;
    this.steps = damp ? new UvSteps((x,z)=>Math.abs(x)<1.7 && z>3.6 && z<5.9,.37) : new UvSteps();
    this.anchor = new THREE.Vector3();
    this.forward = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.sightline = new TraceSightline(game.house);
    this.group = new THREE.Group();
    this.group.name = damp ? 'GravediggerDampFootprints' : 'WraithUvFootprints';
    const material = printMaterial(damp);
    const geometry = new THREE.PlaneGeometry(damp?.30:.27,damp?.52:.49).rotateX(-Math.PI/2);
    this.prints = Array.from({length:3},()=>{
      const mesh = new THREE.Mesh(geometry,material);
      this.group.add(mesh);
      return mesh;
    });
    game.scene.add(this.group);
    this.reset();
  }

  reset() {
    this.steps.reset();
    this.recordId = null;
    this.group.visible = false;
  }

  tryMovement(position, emit) {
    if (this.recordId !== null) return null;
    // An active ghost can leave its path while the player takes cover.
    // The AI supplies only visible, genuine movement; the footprints
    // themselves are spatially limited to the indoor approach.
    const path = this.steps.move(position.x, position.z);
    if (!path) return null;
    const center = path[1];
    this.anchor.set(center.x,GROUND,center.z);
    const record = emit(this.anchor);
    if (!record) return null;
    this.recordId = record.id;
    path.forEach(({x,z,side,yaw},i)=>{
      const mesh = this.prints[i];
      mesh.position.set(x+.11*side*Math.cos(yaw),GROUND,z-.11*side*Math.sin(yaw));
      mesh.rotation.y = yaw + .12*side;
      mesh.scale.x = side;
    });
    return record;
  }

  inBeam(player) {
    this.direction.subVectors(this.anchor,player);
    if (this.direction.lengthSq() > UV_REACH*UV_REACH) return false;
    this.game.camera.getWorldDirection(this.forward);
    return this.direction.normalize().dot(this.forward) >= UV_HALF_ANGLE_COS;
  }

  update(tool) {
    this.group.visible = this.recordId !== null && tool === 'uv-light' && !this.game.isHiding &&
      this.inBeam(this.game.camera.position);
  }

  canScan(record,player,tool) {
    if (record.id !== this.recordId) return true;
    if (tool === 'uv-light' && !uvFootprintsExposed(tool,this.game.isHiding,this.inBeam(player))) return false;
    return this.sightline.clear(player,this.anchor);
  }
}
