import * as THREE from 'three';
import { inLaundry } from './BlackthornLayout.js';

// Four dim pools from actual patrol positions. No evidence record or new light.
export class DrownedWetTrail {
  constructor(scene){
    this.scene=scene;
    this.geometry=new THREE.CircleGeometry(.087,10);
    this.drops=Array.from({length:4},()=>{
      const material=new THREE.MeshBasicMaterial({color:0x789692,transparent:true,opacity:0,depthWrite:false});
      const mesh=new THREE.Mesh(this.geometry,material);
      mesh.rotation.x=-Math.PI/2;mesh.scale.set(1.32,.72,1);
      scene.add(mesh);mesh.visible=false;
      return {mesh,age:0};
    });
    this.reset();
  }
  reset(){
    this.next=0;this.ready=false;this.remaining=0;this.last=null;this.primeTime=0;
    this.drops.forEach(({mesh})=>{mesh.visible=false;mesh.material.opacity=0;});
  }
  prime(){this.ready=true;this.remaining=4;this.last=null;this.primeTime=8;}
  observe(position,watch){
    if(!this.ready||!inLaundry(position.x,position.z))return;
    if(this.last&&this.last.distanceToSquared(position)<.22)return;
    if(this.remaining===4&&!watch(position))return;
    const drop=this.drops[this.next++];
    drop.age=3.4;
    drop.mesh.material.opacity=.54;
    drop.mesh.position.set(position.x,.025,position.z);
    drop.mesh.visible=true;
    this.last=position.clone();
    if(--this.remaining<=0)this.ready=false;
  }
  dispose(){
    this.geometry.dispose();
    for(const {mesh} of this.drops){this.scene.remove(mesh);mesh.material.dispose();}
  }
  update(dt){
    if(this.ready&&(this.primeTime-=dt)<=0)this.ready=false;
    for(const drop of this.drops){
      if(!drop.mesh.visible)continue;
      drop.age-=dt;
      if(drop.age<=0){drop.mesh.visible=false;continue;}
      drop.mesh.material.opacity=.54*Math.min(1,drop.age/1.05);
    }
  }
}
