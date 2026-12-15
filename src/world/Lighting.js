import * as THREE from "three";

export function createLighting(scene) {
  // Lift midtones enough to read surfaces while keeping corners deliberately subdued.
  const ambient = new THREE.HemisphereLight(0xbacbde, 0x4d422f, 1.34);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0xb0c8e6, .98);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  // Local pools retain the contrast and unevenness of an abandoned house. Each room keeps its own cast
  // (cold hall, sickly kitchen, blue bedroom, teal bathroom); mood is tuned here rather than by adding lights.
  const practical = new THREE.PointLight(0xffc797, 3.15, 12, 1.55);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  const hallway = new THREE.PointLight(0xb4cbe3, 1.51, 9.5, 1.7);
  hallway.position.set(0.1, 2.25, 2.25);
  scene.add(hallway);

  const kitchen = new THREE.PointLight(0xb8d8cf, 2.20, 9, 1.8);
  kitchen.position.set(-5.0, 2.35, -3.9);
  scene.add(kitchen);

  const bedroom = new THREE.PointLight(0xa3bde9, 1.80, 9, 1.82);
  bedroom.position.set(4.8, 2.25, -3.2);
  scene.add(bedroom);

  const bathroom = new THREE.PointLight(0x9fcfc9, 1.25, 7, 1.9);
  bathroom.position.set(-5.55, 2.55, 4.55);
  scene.add(bathroom);

  const entryGlow = new THREE.PointLight(0xf5b774, 3.9, 9.5, 1.65);
  entryGlow.position.set(1.18, 2.55, 7.05);
  scene.add(entryGlow);

  return { ambient, moon, practical, hallway, kitchen, bedroom, bathroom, entryGlow };
}
