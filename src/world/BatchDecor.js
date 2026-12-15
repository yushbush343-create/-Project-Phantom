import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Batch a small landmark or moving door leaf, not the entire house: one bound
// per material in each cluster preserves room-scale frustum culling.
export function batchDecor(group){
  const materials=new Map();
  for(const mesh of group.children){
    if(!mesh.isMesh || Array.isArray(mesh.material) || mesh.children.length)continue;
    const batch=materials.get(mesh.material)||[];
    batch.push(mesh);materials.set(mesh.material,batch);
  }
  for(const [material,meshes] of materials){
    if(meshes.length<2)continue;
    const parts=meshes.map(mesh=>{
      mesh.updateMatrix();
      return mesh.geometry.clone().applyMatrix4(mesh.matrix);
    });
    const merged=mergeGeometries(parts,false);
    for(const part of parts)part.dispose();
    if(!merged)continue;
    for(const mesh of meshes){group.remove(mesh);mesh.geometry.dispose();}
    group.add(new THREE.Mesh(merged,material));
  }
}
