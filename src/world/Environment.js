import * as THREE from "three";

export function createEnvironment(scene) {
  const groundGeometry = new THREE.PlaneGeometry(120, 120, 1, 1);
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x151b1d,
    roughness: 1,
    metalness: 0
  });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  ground.receiveShadow = false;
  scene.add(ground);

  // Temporary horizon marker; the actual suburban property arrives in Phase 2.
  const marker = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.08, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x252d30, roughness: 1 })
  );
  base.position.y = 0.04;
  marker.add(base);
  scene.add(marker);

  return { ground, marker };
}
