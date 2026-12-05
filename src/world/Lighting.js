import * as THREE from "three";

export function createLighting(scene) {
  // Lift midtones and room separation while keeping corners deliberately dark.
  const ambient = new THREE.HemisphereLight(0xb8c9ce, 0x292b2b, 0.82);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0xa9c2d0, 0.72);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  // Warm practical light anchors the main room and gives nearby surfaces depth.
  const practical = new THREE.PointLight(0xd9ad7d, 1.48, 10, 1.65);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  // Cool entry spill separates the doorway from the interior silhouette.
  const entryGlow = new THREE.PointLight(0x9bbdca, 0.9, 12, 1.75);
  entryGlow.position.set(0, 2.4, 5.0);
  scene.add(entryGlow);

  // Low-energy fill prevents furniture from collapsing into black on mobile.
  const roomFill = new THREE.PointLight(0x829eaa, 0.52, 14, 2);
  roomFill.position.set(4.4, 2.2, -2.8);
  scene.add(roomFill);

  return { ambient, moon, practical, entryGlow, roomFill };
}
