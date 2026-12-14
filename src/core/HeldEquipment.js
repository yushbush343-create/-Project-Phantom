import * as THREE from "three";

// Use the same silhouettes as the real pickups, not inventory icons or rack geometry.
export function createHeldEquipment(pickup, itemId) {
  const device = new THREE.Group();
  const rackModel = pickup.getObjectByName("PickupToolModel");
  if (rackModel) device.add(rackModel.clone());
  else if (itemId === "flashlight") {
    for (const part of pickup.children) {
      if (part.geometry?.type === "CylinderGeometry") device.add(part.clone());
    }
  }
  if (!device.children.length) return null;
  const bounds = new THREE.Box3().setFromObject(device);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const unit = .245 / Math.max(size.x, size.y, size.z);
  device.scale.setScalar(unit);
  device.position.copy(center.multiplyScalar(-unit));
  const held = new THREE.Group();
  held.name = "Held-" + itemId;
  held.userData.itemId = itemId;
  held.add(device);

  const cloth = new THREE.MeshStandardMaterial({color:0x43504b,roughness:.95});
  const glove = new THREE.MeshStandardMaterial({color:0x323735,roughness:.83});
  const strap = new THREE.MeshStandardMaterial({color:0x807560,roughness:.78});
  function part(geometry, material, x, y, z, rz) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    mesh.rotation.z = rz;
    held.add(mesh);
    return mesh;
  }
  const cuff = part(new THREE.CylinderGeometry(.05,.067,.22,8),cloth,.065,-.17,.045,.34);
  cuff.rotation.x = -.29;
  part(new THREE.BoxGeometry(.10,.05,.092),strap,.044,-.096,.045,.32);
  part(new THREE.CapsuleGeometry(.04,.065,3,7),glove,.022,-.052,.04,.39);
  part(new THREE.CapsuleGeometry(.014,.062,2,6),glove,-.028,-.009,.058,-.58);
  held.rotation.set(itemId==="flashlight"?.10:-.13,-.10,.10);
  return held;
}
