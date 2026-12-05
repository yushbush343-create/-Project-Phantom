import * as THREE from "three";

export function createLighting(scene) {
  // Lift shadow detail without flattening the abandoned-house mood.
  const ambient = new THREE.HemisphereLight(0xa9bbc3, 0x34302a, 0.72);
  scene.add(ambient);

  const moon = new THREE.DirectionalLight(0x9db7c7, 0.62);
  moon.position.set(-7, 12, -4);
  moon.castShadow = false;
  scene.add(moon);

  const practical = new THREE.PointLight(0xd0a477, 1.28, 9, 1.7);
  practical.position.set(-1.7, 2.45, -1.6);
  scene.add(practical);

  const entryGlow = new THREE.PointLight(0x91b3c4, 0.72, 11, 1.8);
  entryGlow.position.set(0, 2.4, 5.0);
  scene.add(entryGlow);

  // Soft, cool fill makes furniture and room edges readable on small screens.
  const roomFill = new THREE.PointLight(0x718a98, 0.38, 13, 2);
  roomFill.position.set(4.4, 2.2, -2.8);
  scene.add(roomFill);

  return { ambient, moon, practical, entryGlow, roomFill };
}
