import * as THREE from "three";

export function createLighting(scene) {
  // Lift midtones enough to read surfaces while keeping corners deliberately subdued.
  const ambient = new THREE.HemisphereLight(0xcbdbe2, 0x49443b, 1.85);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0xc6d7e2, 1.12);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  // Local pools retain the contrast and unevenness of an abandoned house. Each room keeps its own cast
  // (cold hall, sickly kitchen, blue bedroom, teal bathroom); mood is tuned here rather than by adding lights.
  const practical = new THREE.PointLight(0xffd09b, 3.15, 14, 1.45);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  const hallway = new THREE.PointLight(0xbdd2e8, 1.65, 11, 1.7);
  hallway.position.set(0.1, 2.25, 2.25);
  scene.add(hallway);

  const kitchen = new THREE.PointLight(0xd0e3da, 1.55, 10, 1.8);
  kitchen.position.set(-5.0, 2.35, -3.9);
  scene.add(kitchen);

  const bedroom = new THREE.PointLight(0xb4c6e6, 1.4, 9, 1.8);
  bedroom.position.set(4.8, 2.25, -3.2);
  scene.add(bedroom);

  const bathroom = new THREE.PointLight(0x9fcfc9, 1.25, 7, 1.9);
  bathroom.position.set(-5.55, 2.55, 4.55);
  scene.add(bathroom);

  const entryGlow = new THREE.PointLight(0xb5d7e5, 1.5, 13, 1.65);
  entryGlow.position.set(0, 2.4, 5.0);
  scene.add(entryGlow);

  return { ambient, moon, practical, hallway, kitchen, bedroom, bathroom, entryGlow };
}
