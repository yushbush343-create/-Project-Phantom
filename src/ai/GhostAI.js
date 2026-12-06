import * as THREE from "three";

const WAYPOINTS = [
  new THREE.Vector3(-0.8, 0, -3.7),
  new THREE.Vector3(1.15, 0, -3.45),
  new THREE.Vector3(1.15, 0, 1.35),
  new THREE.Vector3(-1.15, 0, 1.35)
];

export class GhostAI {
  constructor(game) {
    this.game = game;
    this.state = "manifest";
    this.stateTime = 0;
    this.waypoint = 0;
    this.noiseTarget = null;
    this.noiseTimer = 0;
    this.lostSightTime = 0;
    this.statusCooldown = 0;
    this.raycaster = new THREE.Raycaster();
    this.direction = new THREE.Vector3();
    this.target = new THREE.Vector3();
    this.group = this.createGhost();
    this.game.scene.add(this.group);
    this.group.position.set(-0.8, 0, -3.7);
    this.group.visible = false;
  }

  createGhost() {
    const ghost = new THREE.Group();
    ghost.name = "WanderingEntity";
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 1.45, 7, 1),
      new THREE.MeshBasicMaterial({ color: 0x182329, transparent: true, opacity: 0.82, depthWrite: false })
    );
    robe.position.y = 0.78;
    robe.rotation.y = 0.3;
    ghost.add(robe);
    // A recessed face and torn, asymmetrical shoulders keep the silhouette readable
    // without relying on expensive skinned meshes or screen-space effects.
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x1a282d, transparent: true, opacity: .95 })
    );
    hood.position.y = 1.56; hood.scale.set(1, 1.18, .86); ghost.add(hood);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 9, 7),
      new THREE.MeshBasicMaterial({ color: 0x728686, transparent: true, opacity: 0.7 })
    );
    head.position.set(0, 1.55, -0.19); head.scale.set(.76, 1.15, .55); ghost.add(head);
    const socketMaterial = new THREE.MeshBasicMaterial({ color: 0x0a161a });
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xa9ceca });
    for (const x of [-0.083, 0.083]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 5), socketMaterial);
      socket.position.set(x, 1.59, -0.313); socket.scale.y = 1.3; ghost.add(socket);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), eyeMaterial);
      eye.position.set(x, 1.59, -0.36); ghost.add(eye);
    }
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.ConeGeometry(.19, 1.15, 6),
        new THREE.MeshBasicMaterial({ color: 0x1d2b30, transparent: true, opacity: .76, depthWrite: false }));
      arm.position.set(side * .43, .83, 0); arm.rotation.z = side * -.22; ghost.add(arm);
    }
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x63818b, transparent: true, opacity: 0.075, depthWrite: false })
    );
    aura.position.y = 0.95;
    ghost.add(aura);
    ghost.userData.parts = { robe, head, aura };
    return ghost;
  }

  hear(position, radius = 6) {
    if (this.state === "hunt" || this.state === "manifest") return;
    if (Math.hypot(this.group.position.x - position.x, this.group.position.z - position.z) > radius) return;
    this.noiseTarget = position.clone();
    this.noiseTimer = 5.5;
    if (this.state !== "investigate") this.setState("investigate");
  }

  hasLineOfSight(playerPosition) {
    const origin = this.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    this.direction.copy(playerPosition).sub(origin);
    const distance = this.direction.length();
    if (distance <= 0.01) return true;
    this.raycaster.set(origin, this.direction.normalize());
    this.raycaster.far = distance;
    const walls = this.game.house.occluders || [];
    return this.raycaster.intersectObjects(walls, false).length === 0;
  }

  setState(next) {
    if (this.state === next) return;
    this.state = next;
    this.stateTime = 0;
    if (next === "hunt") {
      this.statusCooldown = 0;
      this.setStatus("ENTITY HUNTING");
    } else if (next === "investigate") {
      this.setStatus("UNUSUAL SOUND DETECTED");
    } else if (next === "patrol") {
      this.setStatus("AREA QUIET");
    }
  }

  setStatus(message) {
    const status = document.querySelector("#runtime-status");
    if (status) status.textContent = message;
  }

  moveToward(target, speed, dt) {
    this.target.copy(target);
    this.target.y = 0;
    this.direction.copy(this.target).sub(this.group.position);
    const distance = this.direction.length();
    if (distance < 0.12) return true;
    this.direction.normalize();
    // Do not pursue through the same solid walls and furniture that block the player.
    const step = Math.min(distance, speed * dt);
    const angle = Math.atan2(this.direction.z, this.direction.x);
    const obstacles = this.game.controls.colliders;
    for (const turn of [0, .55, -.55, 1.1, -1.1, 1.57, -1.57]) {
      const x = this.group.position.x + Math.cos(angle + turn) * step;
      const z = this.group.position.z + Math.sin(angle + turn) * step;
      const r = .24;
      const blocked = x < -6.35 + r || x > 6.35 - r || z < -6.35 + r || z > 5.05 ||
        obstacles.some(([minX, maxX, minZ, maxZ]) => x+r > minX && x-r < maxX && z+r > minZ && z-r < maxZ);
      if (!blocked) {
        this.group.position.x = x; this.group.position.z = z;
        this.group.rotation.y = Math.atan2(-Math.cos(angle + turn), -Math.sin(angle + turn));
        break;
      }
    }
    return distance < 0.3;
  }

  update(dt) {
    this.stateTime += dt;
    this.statusCooldown = Math.max(0, this.statusCooldown - dt);
    const player = this.game.camera.position;
    const distance = this.group.position.distanceTo(new THREE.Vector3(player.x, 0, player.z));
    const visible = distance < 8.5 && this.hasLineOfSight(player);

    if (this.state === "manifest") {
      if (this.stateTime > 18) {
        this.group.visible = true;
        this.setState("patrol");
      }
    } else if (this.state === "patrol") {
      if (visible && distance < 7.2) {
        this.setState("hunt");
      } else {
        const point = WAYPOINTS[this.waypoint];
        if (this.moveToward(point, 0.78, dt)) this.waypoint = (this.waypoint + 1) % WAYPOINTS.length;
      }
    } else if (this.state === "investigate") {
      this.noiseTimer -= dt;
      if (this.noiseTarget && this.moveToward(this.noiseTarget, 1.05, dt)) this.noiseTimer = Math.min(this.noiseTimer, 0.8);
      if (visible && distance < 6.4) this.setState("hunt");
      else if (this.noiseTimer <= 0) {
        this.noiseTarget = null;
        this.setState("patrol");
      }
    } else if (this.state === "hunt") {
      if (visible) {
        this.lostSightTime = 0;
        this.moveToward(player, 1.9, dt);
        if (distance < 2.1 && this.statusCooldown <= 0) {
          this.setStatus("ENTITY IS RIGHT BEHIND YOU");
          this.statusCooldown = 2.2;
        }
      } else {
        this.lostSightTime += dt;
        if (this.lostSightTime > 5 || distance > 15) {
          this.lostSightTime = 0;
          this.setState("investigate");
          this.noiseTarget = player.clone();
          this.noiseTimer = 3;
        }
      }
    }

    if (this.group.visible) {
      const bob = Math.sin(this.stateTime * (this.state === "hunt" ? 7 : 2.2)) * 0.055;
      this.group.position.y = bob;
      const alpha = this.state === "hunt" ? 0.94 : 0.72;
      const parts = this.group.userData.parts;
      parts.robe.material.opacity = alpha + Math.sin(this.stateTime * 4) * 0.035;
      parts.aura.material.opacity = 0.055 + (this.state === "hunt" ? 0.045 : 0) + Math.sin(this.stateTime * 2.8) * 0.012;
    }
  }

  reset() {
    this.state = "manifest"; this.stateTime = 0; this.waypoint = 0;
    this.noiseTarget = null; this.noiseTimer = 0; this.lostSightTime = 0; this.statusCooldown = 0;
    this.group.position.set(-0.8, 0, -3.7); this.group.visible = false;
    this.setStatus("SYSTEM ONLINE");
  }

  dispose() {
    this.game.scene.remove(this.group);
    this.group.traverse(object => {
      if (!object.isMesh) return;
      object.geometry.dispose();
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
      else object.material.dispose();
    });
  }
}
