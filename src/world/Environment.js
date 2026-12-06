import * as THREE from "three";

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
  ground.rotation.x=-Math.PI/2; ground.position.y=-0.25; group.add(ground);
  // Cracked path and broken gate line the route toward the front steps.
  addBox(3.4,0.08,16,asphaltMat,0,-0.18,14);
  for(let i=0;i<7;i++){
    const slab=addBox(2.7,0.045,1.25,i%2?wood:asphaltMat,(i%2?0.12:-0.1),-0.12,8.5+i*2.1);
    slab.rotation.y=(i%3-1)*0.025;
  }
  for(const side of [-1,1]){
    for(let i=0;i<8;i++){
      const x=side*(5.3+i*1.05);
      addBox(0.13,0.9,0.13,wood,x,0.2,15.2);
      addBox(0.12,0.12,7.4,wood,side*9.0,0.5,15.2);
    }
  }
  // Mailbox and scattered yard debris give the property a lived-in history.
  const mailboxMat=new THREE.MeshStandardMaterial({color:0x343a38,roughness:0.8,metalness:0.25});
  addBox(0.12,1.0,0.12,wood,-4.2,0.35,13.0);
  addBox(0.72,0.46,0.42,mailboxMat,-4.2,0.95,13.0);
  addBox(0.5,0.025,0.32,deadGrass,3.6,-0.08,12.4);
  addBox(0.38,0.03,0.25,wood,4.1,-0.07,12.0);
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
    trunk.position.set(x,h/2-0.22,z); group.add(trunk);
    for(let j=0;j<3;j++){
      const branch=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.11,h*0.43,4),branchMat);
      branch.position.set(x+(j-1)*0.75,h*0.73-0.22,z+(j%2?0.45:-0.35));
      branch.rotation.z=(j-1)*0.55; branch.rotation.x=(j-1)*0.24; group.add(branch);
    }
  }
  // Distant neighboring silhouettes anchor the horizon.
  addBox(8,3.8,6,wood,-22,1.65,-18);
  addBox(8,3.8,6,wood,24,1.65,-20);
  scene.add(group);
  return { ground, group };
}
