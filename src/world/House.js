import * as THREE from "three";

// Shared geometry/materials keep the first environment inexpensive on mobile.
export function createHouse(scene) {
  const group = new THREE.Group();
  group.name = "AbandonedSuburbanHouse";
  const mat = {
    plaster: new THREE.MeshStandardMaterial({ color: 0x77766e, roughness: 0.96 }),
    dirtyPlaster: new THREE.MeshStandardMaterial({ color: 0x4e5551, roughness: 1 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x3b3028, roughness: 1 }),
    board: new THREE.MeshStandardMaterial({ color: 0x514337, roughness: 1 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x171d1d, roughness: 1 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x292d2a, roughness: 0.95 }),
    glass: new THREE.MeshBasicMaterial({ color: 0x344d58, transparent: true, opacity: 0.48 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0x343d3d, roughness: 1 }),
    faded: new THREE.MeshStandardMaterial({ color: 0x655b4c, roughness: 1 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x353d3e, roughness: 0.72, metalness: 0.28 })
  };
  const box = (w,h,d, material, x,y,z, target=group) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z); mesh.castShadow = false; mesh.receiveShadow = false;
    target.add(mesh); return mesh;
  };
  const wall = (w,h,d,x,y,z, material=mat.plaster) => box(w,h,d,material,x,y,z);
  const floor = box(14,0.22,13,mat.floor,0,-0.11,-0.5);
  floor.name = "InteriorFloor";

  // Scuffed floorboard seams: one merged-looking set of thin strips, not individual planks.
  for (let z=-6.35; z<=5.4; z+=0.72) box(13.7,0.012,0.018,mat.dark,0,0.006,z);
  // Exterior shell; the front wall is split around the entry opening.
  wall(0.22,3.1,13,-7,1.55,-0.5,mat.dirtyPlaster);
  wall(0.22,3.1,13,7,1.55,-0.5,mat.dirtyPlaster);
  wall(14,3.1,0.22,0,1.55,-7,mat.dirtyPlaster);
  wall(5.8,3.1,0.22,-4.1,1.55,5.5,mat.dirtyPlaster);
  wall(5.8,3.1,0.22,4.1,1.55,5.5,mat.dirtyPlaster);
  wall(2.4,0.45,0.22,0,2.88,5.5,mat.dirtyPlaster);

  // Interior partitions define a living room, kitchen and side room without blocking sightlines.
  wall(0.14,2.75,4.1,-2.65,1.38,-3.05,mat.plaster);
  wall(4.4,2.75,0.14,4.75,1.38,-1.9,mat.plaster);
  wall(0.14,2.75,3.4,2.2,1.38,3.9,mat.plaster);
  // Dark ceiling slab with a broad open center for visibility during this greybox stage.
  box(13.8,0.16,2.6,mat.dark,0,3.02,-5.55);
  box(2.6,0.16,7.4,mat.dark,-5.55,3.02,-1.2);
  box(2.6,0.16,7.4,mat.dark,5.55,3.02,-1.2);

  // Entry frame and a partly-open, battered front door.
  box(0.12,2.55,0.18,mat.trim,-0.83,1.28,5.36);
  box(0.12,2.55,0.18,mat.trim,0.83,1.28,5.36);
  box(1.78,0.12,0.18,mat.trim,0,2.55,5.36);
  const door = new THREE.Group(); door.position.set(-0.78,0,5.32); door.rotation.y=-0.42;
  box(0.82,2.32,0.12,mat.faded,0.41,1.16,0,door);
  box(0.06,0.06,0.035,mat.metal,0.72,1.05,-0.08,door);
  group.add(door);

  // Window recesses, muted glass and simple frames.
  for (const x of [-5.0,5.0]) {
    box(0.06,1.25,2.0,mat.trim,x,1.9,-6.86);
    box(0.035,1.08,1.82,mat.glass,x,1.9,-6.82);
    box(0.08,0.06,2.05,mat.trim,x,1.9,-6.72);
  }
  box(2.15,1.18,0.045,mat.glass,-6.86,1.88,1.0);
  box(0.12,1.32,0.12,mat.trim,-6.78,1.88,1.0);
  box(0.12,1.32,0.12,mat.trim,-6.78,1.88,1.0);

  // Living room: low sofa, coffee table, rug and a crooked picture frame.
  box(3.0,0.52,0.9,mat.fabric,0,0.38,-1.2);
  box(3.0,0.78,0.28,mat.fabric,0,0.82,-1.68);
  for (const x of [-1.2,1.2]) box(0.34,0.62,0.9,mat.fabric,x,0.58,-1.2);
  box(1.7,0.08,1.0,mat.faded,0,0.48,0.45);
  for (const x of [-0.72,0.72]) for (const z of [0.1,0.8]) box(0.07,0.42,0.07,mat.dark,x,0.22,z);
  box(3.6,0.025,2.2,mat.dark,0,0.015,-0.55);
  box(0.9,0.08,0.06,mat.trim,-1.5,2.15,-6.84);
  box(0.82,0.62,0.05,mat.faded,-1.5,2.48,-6.82);

  // Kitchen counters and cabinets in the left rear section.
  box(2.5,0.22,0.72,mat.faded,-5.1,0.95,-3.8);
  box(2.5,0.78,0.68,mat.dirtyPlaster,-5.1,0.48,-3.8);
  for (let x=-6.0;x<=-4.2;x+=0.9) box(0.78,0.72,0.12,mat.trim,x,2.1,-6.72);
  box(0.8,0.08,0.55,mat.metal,-4.3,1.12,-3.8);

  // Side-room bed and nightstand.
  box(2.1,0.32,3.0,mat.dark,4.55,0.35,-2.8);
  box(2.0,0.18,2.9,mat.faded,4.55,0.56,-2.8);
  box(0.78,0.24,0.52,mat.fabric,4.55,0.72,-3.75);
  box(0.55,0.9,0.55,mat.trim,5.85,0.45,-5.4);
  box(0.62,0.06,0.62,mat.faded,5.85,0.92,-5.4);

  // Exposed beams and scattered debris add silhouette without costly textures.
  for (let x=-6.4;x<=6.4;x+=3.2) box(0.13,0.18,12.4,mat.trim,x,2.91,-0.5);
  for (let i=0;i<16;i++) {
    const x=-6.1+(i*1.73)%12.2, z=-5.8+(i*2.37)%10.8;
    const shard=box(0.16+(i%3)*0.08,0.035,0.12, i%2?mat.trim:mat.faded,x,0.035,z);
    shard.rotation.y=(i*0.73)%Math.PI;
  }

  // Front porch, steps and a small exterior stoop.
  box(4.2,0.18,1.8,mat.dirtyPlaster,0,-0.08,6.25);
  box(3.1,0.14,0.55,mat.faded,0,-0.17,7.25);
  const house = { group, materials: mat, spawn: new THREE.Vector3(0,1.65,3.8) };
  scene.add(group);
  return house;
}
