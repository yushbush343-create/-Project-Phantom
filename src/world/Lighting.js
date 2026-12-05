import * as THREE from "three";

export function createLighting(scene) {
  const ambient = new THREE.HemisphereLight(0x9aafbd, 0x171b1b, 0.65);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0x8095a8, 0.45);
  moon.position.set(-5, 9, 4);
  moon.castShadow = false;
  scene.add(moon);

  return { ambient, moon };
}
