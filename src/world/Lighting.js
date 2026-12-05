import * as THREE from "three";

export function createLighting(scene) {
  // A readable exposure baseline: surfaces stay legible, while corners retain contrast.
  const ambient = new THREE.HemisphereLight(0xc5d5dc, 0x34302b, 1.18);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0xb6cad8, 0.82);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  // Warm practicals create pools of light instead of flattening the whole house.
  const practical = new THREE.PointLight(0xffc98f, 2.15, 13, 1.45);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  const hallway = new THREE.PointLight(0xc0d4df, 1.05, 10, 1.7);
  hallway.position.set(0.1, 2.25, 2.25);
  scene.add(hallway);

  const kitchen = new THREE.PointLight(0xd3dce0, 1.0, 9, 1.8);
  kitchen.position.set(-5.0, 2.35, -3.9);
  scene.add(kitchen);

  const bedroom = new THREE.PointLight(0xb5c8d8, 0.9, 8, 1.8);
  bedroom.position.set(4.8, 2.25, -3.2);
  scene.add(bedroom);

  const entryGlow = new THREE.PointLight(0x9fc9d8, 1.0, 12, 1.65);
  entryGlow.position.set(0, 2.4, 5.0);
  scene.add(entryGlow);

  return { ambient, moon, practical, hallway, kitchen, bedroom, entryGlow };
}
