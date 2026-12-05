import * as THREE from "three";

export function createLighting(scene) {
  const ambient = new THREE.HemisphereLight(0x91a7b2, 0x171b19, 0.38);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0x8ca5b5, 0.34);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  // One restrained warm practical light gives the living room a focal point.
  const practical = new THREE.PointLight(0xb58b5d, 1.05, 7, 2);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  const entryGlow = new THREE.PointLight(0x7895a5, 0.48, 9, 2);
  entryGlow.position.set(0, 2.4, 5.0);
  scene.add(entryGlow);
  return { ambient, moon, practical, entryGlow };
}
