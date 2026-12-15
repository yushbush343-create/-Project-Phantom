import * as THREE from 'three';

// Architectural occlusion for physical evidence. Reuses its vectors and ray.
export class TraceSightline {
  constructor(house) {
    this.house = house;
    this.direction = new THREE.Vector3();
    this.ray = new THREE.Raycaster();
  }

  clear(from, to) {
    this.direction.subVectors(to, from);
    const distance = this.direction.length();
    if (distance < .05) return true;
    this.ray.set(from, this.direction.multiplyScalar(1 / distance));
    this.ray.far = distance - .04;
    const { occluders, door, closets } = this.house;
    if (this.ray.intersectObjects(occluders, false).length) return false;
    if (closets?.some(closet=>this.ray.intersectObjects(closet.leaves,true).length))return false;
    if (!door) return true;
    door.updateWorldMatrix(true, true);
    return this.ray.intersectObject(door, true).length === 0;
  }
}
