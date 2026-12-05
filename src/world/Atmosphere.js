import * as THREE from "three";

// A tiny, bounded dust field: one draw call and no per-particle objects.
export function createAtmosphere(scene) {
  const count = 48;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i=0;i<count;i++) {
    const seed = i + 1;
    positions[i*3] = ((seed * 37) % 100) / 100 * 12 - 6;
    positions[i*3+1] = 0.35 + ((seed * 19) % 100) / 100 * 2.2;
    positions[i*3+2] = ((seed * 53) % 100) / 100 * 10 - 5;
    speeds[i] = 0.035 + (seed % 5) * 0.012;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const material = new THREE.PointsMaterial({
    color: 0xb5c0bd, size: 0.025, transparent: true, opacity: 0.24,
    depthWrite: false, sizeAttenuation: true
  });
  const dust = new THREE.Points(geometry,material);
  dust.frustumCulled = false;
  scene.add(dust);
  return {
    update(delta) {
      const attribute = geometry.attributes.position;
      for(let i=0;i<count;i++){
        const y=i*3+1;
        attribute.array[y] += speeds[i] * delta;
        if(attribute.array[y] > 3.0) attribute.array[y] = 0.25;
      }
      attribute.needsUpdate = true;
    },
    dispose() { geometry.dispose(); material.dispose(); scene.remove(dust); }
  };
}
