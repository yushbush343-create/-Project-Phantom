import * as THREE from "three";

export function createLighting(scene) {
  // Lift midtones enough to read surfaces while keeping corners deliberately subdued.
  const ambient = new THREE.HemisphereLight(0xcbdbe2, 0x39342e, 1.32);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0xb9ccda, 0.88);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  // Local pools retain the contrast and unevenness of an abandoned house.
  const practical = new THREE.PointLight(0xffc98f, 2.35, 14, 1.45);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  const hallway = new THREE.PointLight(0xc0d4df, 1.25, 11, 1.7);
  hallway.position.set(0.1, 2.25, 2.25);
  scene.add(hallway);

  const kitchen = new THREE.PointLight(0xd3dce0, 1.2, 10, 1.8);
  kitchen.position.set(-5.0, 2.35, -3.9);
  scene.add(kitchen);

  const bedroom = new THREE.PointLight(0xb5c8d8, 1.05, 9, 1.8);
  bedroom.position.set(4.8, 2.25, -3.2);
  scene.add(bedroom);

  const entryGlow = new THREE.PointLight(0x9fc9d8, 1.15, 13, 1.65);
  entryGlow.position.set(0, 2.4, 5.0);
  scene.add(entryGlow);

  return { ambient, moon, practical, hallway, kitchen, bedroom, entryGlow };
}
