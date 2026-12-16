import * as THREE from "three";
import { attachToolReadout } from "./ToolReadout.js";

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
  // Rack lenses face the investigator; a held flashlight or UV lamp faces into the room.
  if(itemId==="flashlight"||itemId==="uv-light")device.rotation.y=Math.PI;
  const bounds = new THREE.Box3().setFromObject(device);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const compact=['flashlight','uv-light','thermometer','rf-detector'].includes(itemId);
  const unit = (compact?.265:.287) / Math.max(size.x, size.y, size.z);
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
  const seam=new THREE.MeshStandardMaterial({color:0x7b7a63,roughness:1});
  for(let i=0;i<3;i++)part(new THREE.BoxGeometry(.011,.043,.012),seam,.049+i*.016,-.153,.102,.39);
  const finger=part(new THREE.CapsuleGeometry(.018,.040,2,5),glove,.033,-.016,.078,-.32);finger.rotation.x=.3;
  const tilt=itemId==='writing-book' ? -.46 : compact ? .13 : -.15;
  const yaw=compact ? -.29 : -.10;
  const roll=compact ? -.12 : .082;
  held.userData.pose={tilt,yaw,roll};
  held.rotation.set(tilt,yaw,roll);
  attachToolReadout(held,itemId);
  return held;
}

export function updateHeldPose(held,t,travel=0,settle=1){
 if(!held)return;
 const p=held.userData.pose;
 const move=Math.min(1,Math.max(0,travel));
 const eased=1-(1-settle)**3;
 held.position.set(Math.sin(t*6.3)*.006*move,Math.sin(t*2.3)*.003+Math.cos(t*9.6)*.010*move-(1-eased)*.063,0);
 held.rotation.set(p.tilt+(1-eased)*.18,p.yaw+Math.sin(t*4.6)*.025*move,p.roll+Math.sin(t*6.3)*.034*move);
}
