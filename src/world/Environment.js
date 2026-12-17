import * as THREE from "three";
import { YARD_GROUND_Y } from "./BlackthornLayout.js";

export function createEnvironment(scene) {
  const group = new THREE.Group();
  group.name = "SuburbanProperty";
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x151b19, roughness: 1 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x202526, roughness: 1 });
  const deadGrass = new THREE.MeshStandardMaterial({ color: 0x303a31, roughness: 1 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x292c29, roughness: 1 });
  const addBox=(w,h,d,mat,x,y,z)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    m.position.set(x,y,z); group.add(m); return m;
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120,120),groundMat);
  ground.rotation.x=-Math.PI/2; ground.position.y=YARD_GROUND_Y; group.add(ground);
  // Cracked path and broken gate line the route toward the front steps.
  addBox(3.4,0.115,16,asphaltMat,0,YARD_GROUND_Y+.0575,14);
  for(let i=0;i<7;i++){
    const slab=addBox(2.7,0.045,1.25,i%2?wood:asphaltMat,(i%2?0.12:-0.1),-0.12,8.5+i*2.1);
    slab.rotation.y=(i%3-1)*0.025;
  }
  // A broken picket boundary and closed gate make the walkable yard legible.
  for(const side of [-1,1]) {
    for(let i=0;i<6;i++) {
      const x=side*(2.1+i*1.4);
      const post=addBox(.12,1.05,.12,wood,x,.29,15.05);
      post.rotation.z=(i%3-1)*.035;
    }
    for(const y of [.14,.62]) addBox(7.15,.09,.1,wood,side*5.65,y,15.05);
    for(let z=-5.5;z<=14.5;z+=2) addBox(.12,1,.12,wood,side*9.3,.27,z);
    for(const y of [.14,.62]) addBox(.1,.09,20.7,wood,side*9.3,y,4.7);
    for(let i=0;i<7;i++) addBox(.09,.9,.09,wood,side*(.22+i*.27),.27,15.05);
    for(const y of [.1,.62]) addBox(1.9,.08,.1,wood,side*1.05,y,15.05);
  }
  // Instanced dead grass breaks up the yard in two draw calls instead of hundreds.
  const grassGeometry = new THREE.ConeGeometry(.045,.38,3);
  const grass = new THREE.InstancedMesh(grassGeometry, deadGrass, 150);
  const dummy = new THREE.Object3D();
  let seed=12345;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<150;i++) {
    const side=i%2 ? 1 : -1;
    dummy.position.set(side*(2.25+random()*6.6),YARD_GROUND_Y,7.8+random()*6.6);
    dummy.rotation.set((random()-.5)*.2,random()*Math.PI,(random()-.5)*.3);
    dummy.scale.set(.65+random()*.5,.55+random()*.9,.65+random()*.5);
    dummy.position.y+=.17*dummy.scale.y;
    dummy.updateMatrix(); grass.setMatrixAt(i,dummy.matrix);
  }
  grass.instanceMatrix.needsUpdate=true; group.add(grass);
  // Mailbox and scattered yard debris give the property a lived-in history.
  const mailboxMat=new THREE.MeshStandardMaterial({color:0x343a38,roughness:0.8,metalness:0.25});
  addBox(0.12,1.0,0.12,wood,-4.2,.25,13.0);
  addBox(0.72,0.46,0.42,mailboxMat,-4.2,0.95,13.0);
  addBox(0.5,0.025,0.32,deadGrass,3.6,YARD_GROUND_Y+.0125,12.4);
  addBox(0.38,0.03,0.25,wood,4.1,YARD_GROUND_Y+.015,12.0);
  // Sparse dead shrubs, each built from a few tapered low-poly stems.
  const shrubMat=new THREE.MeshStandardMaterial({color:0x343b31,roughness:1});
  for(const [x,z] of [[-5,9],[5,10],[-11,13],[11,12],[-8,23],[8,25]]){
    for(let j=0;j<4;j++){
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.045,0.8+(j%2)*0.25,4),shrubMat);
      stem.position.set(x+(j-1.5)*0.16,0.32,z+(j%2)*0.12);
      stem.rotation.z=(j-1.5)*0.32; group.add(stem);
    }
  }
  // Sparse dead trees kept outside the immediate play space.
  const trunkMat=new THREE.MeshStandardMaterial({color:0x292b28,roughness:1});
  const branchMat=new THREE.MeshStandardMaterial({color:0x343632,roughness:1});
  for(const [x,z,h] of [[-13,2,5.8],[13,-2,6.5],[-15,18,5.2],[15,20,6.1],[-9,27,4.8],[10,31,5.5]]){
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.34,h,5),trunkMat);
    trunk.position.set(x,h/2-.25,z); group.add(trunk);
    for(let j=0;j<3;j++){
      const branch=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.11,h*0.43,4),branchMat);
      branch.position.set(x+(j-1)*0.75,h*0.73-0.22,z+(j%2?0.45:-0.35));
      branch.rotation.z=(j-1)*0.55; branch.rotation.x=(j-1)*0.24; group.add(branch);
    }
  }
  // Distant neighboring silhouettes anchor the horizon.
  addBox(8,3.8,6,wood,-22,1.65,-18);
  addBox(8,3.8,6,wood,24,1.65,-20);

  // Thin airborne flecks catch the light outside without a full-screen effect.
  const count=36, positions=new Float32Array(count*3), speeds=new Float32Array(count);
  for(let i=0;i<count;i++) {
    positions[i*3]=-8.5+random()*17;
    positions[i*3+1]=.15+random()*2.5;
    positions[i*3+2]=7.7+random()*6.8;
    speeds[i]=.018+random()*.025;
  }
  const particleGeometry=new THREE.BufferGeometry();
  particleGeometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const particleMaterial=new THREE.PointsMaterial({color:0x9bafa6,size:.035,transparent:true,opacity:.3,depthWrite:false});
  const motes=new THREE.Points(particleGeometry,particleMaterial); group.add(motes);
  scene.add(group);
  return {
    ground, group,
    update(dt) {
      const attribute=particleGeometry.attributes.position;
      for(let i=0;i<count;i++) {
        const y=i*3+1;
        attribute.array[y]+=speeds[i]*dt;
        if(attribute.array[y]>2.9) attribute.array[y]=.15;
      }
      attribute.needsUpdate=true;
    },
    dispose() { particleGeometry.dispose(); particleMaterial.dispose(); grassGeometry.dispose(); }
  };
}
