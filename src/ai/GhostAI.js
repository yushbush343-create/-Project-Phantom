import {poseBlackthornHair} from './BlackthornHair.js';
import * as THREE from "three";
import { ChaseMotion } from "./ChaseMotion.js";
import { FootContacts } from "./FootContacts.js";
import { CoatMotion } from "./CoatMotion.js";
import {pressFloorSleeves} from "./SleeveCuts.js";
import { installIntruderSilhouettes,fitIntruderSilhouette } from "./IntruderSilhouettes.js";
import { poseSignature } from "./IntruderSignatures.js";
import { poseAfterbeat } from "./IntruderAfterbeat.js";
import { IntruderTurn,poseIntruderTurn } from "./IntruderTurn.js";
import { poseIntruderArrival } from "./IntruderArrival.js";
import { poseIntruderPursuit } from "./IntruderPursuit.js";
import { addIntruderKit } from "./IntruderKit.js";
import { articulatedArm, installGhostLimbs, placeGhostFeet,placeBridgeHands,holdLowHands } from "./GhostLimbs.js";
import { MarrowCadence } from './MarrowCadence.js';
import { GridNavigator } from "./GridNavigator.js";

import { BASE_TUNING, GHOST_PROFILES } from "./GhostProfiles.js";

import { HOUSE_SCALE, WING_BACK, inHouse, inLaundry } from "../world/BlackthornLayout.js";
import { driftRoomAt } from '../world/DriftCold.js';
import { intersects } from "../world/WalkInClosets.js";
const FIRST_ENTRY_GRACE = 5.5;
const ASHEN_OPENING_SECONDS = 6;
const DROWNED_APPROACH_SECONDS = 5.5;
const DROWNED_DRY_STUMBLE = 1.08;
const BELLMAN_OPENING_SECONDS = 5.2;
const KNOCKER_APPROACH_SECONDS = 6.4;
const GRAVE_OPENING_SECONDS = 5;
const USHER_OPENING_SECONDS = 10.5;
const WATCHER_OPENING_SECONDS = 6.2;
const RATTLER_OPENING_SECONDS = 5.8;
const HUSH_OPENING_SECONDS = 6.3;
const LANTERN_OPENING_SECONDS = 6.6;
const DRIFT_OPENING_SECONDS = 8.2;
const WAIL_OPENING_SECONDS = 5.6;
const PALE_APPROACH_SECONDS = 5.5;
const HUNT_WARNING_RETRY = .65;
const HUNT_WARNING_STATUS = "FABRIC RIPS · TAKE COVER";
const WAYPOINTS = [
  new THREE.Vector3(-0.8, 0, -3.7).multiplyScalar(HOUSE_SCALE),
  new THREE.Vector3(1.15, 0, -3.45).multiplyScalar(HOUSE_SCALE),
  new THREE.Vector3(0.6, 0, 1.35).multiplyScalar(HOUSE_SCALE),
  new THREE.Vector3(-1.15, 0, 1.35).multiplyScalar(HOUSE_SCALE)
];

const FOYER_PATROL = [WAYPOINTS[0],new THREE.Vector3(-.75,0,4.18).multiplyScalar(HOUSE_SCALE),...WAYPOINTS.slice(1)];
// Keep clear of the rear closet and leave the sewing doorway traversable.
const SEAMSTRESS_PATROL = [[4.10,-8.02],[5.48,-7.96],[3.47,-9.19],[3.19,-7.73],[3.20,-5.66]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));

const ASHEN_PATROL = [[-4.15,-5.58],[-3.08,-5.75],[-3.04,-3.98],[-3.12,-2.27]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const LURKER_PATROL = [[-.75,3.85],[-1.45,2.65],[-.8,1.35],[.6,1.35]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
// The eastern turn uses the room opening north of the study divider.
const PILGRIM_PATROL = [[-.75,3.85],[-1.15,1.35],[.60,1.35],[3.35,1.58],[.60,1.35],[.50,3.68]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const PILGRIM_STOPS = new Set([1,3]);
const DROWNED_PATROL = [[-1.32,-9.78],[-2.25,-9.26],[-3.02,-8.05],[-1.36,-8.5]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const BELLMAN_PATROL = [[-1.60,4.40],[-1.12,3.42],[.42,2.18],[-1.04,2.76]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const KNOCKER_PATROL = [[2.85,-.54],[3.10,-1.10],[3.20,-2.30],[3.18,-1.45],[1.92,-.62]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const PALE_PATROL = [[4.40,1.66],[5.28,2.53],[5.32,1.10],[4.08,1.36]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const GRAVE_PATROL = [[-.48,4.56],[-.56,3.71],[.31,3.20],[.58,3.65],[.46,4.55]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const USHER_PATROL = [[.60,3.9],[.10,2.38],[1.63,1.82],[2.85,.93],[3.18,-.74],[3.18,-1.35],[2.84,-.02],[1.43,1.36]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const WATCHER_PATROL = [[1.27,1.86],[2.71,1.54],[3.36,1.65],[2.82,.93],[1.65,1.27]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const RATTLER_PATROL = [[.56,2.70],[1.42,1.44],[2.18,1.33],[2.68,.84],[1.74,.42]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const HUSH_PATROL = [[1.44,.44],[1.82,-.95],[2.52,-1.40],[2.87,-.81],[2.17,.29]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const LANTERN_PATROL = [[1.64,.34],[2.44,-.42],[2.78,-1.28],[2.23,-2.20],[1.13,-3.18],[-1.46,-3.33],[-2.81,-3.39],[-3.7,-4.22],[-4.4,-5.83]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const DRIFT_PATROL = [[.55,1.46],[1.55,1.44],[3.48,1.52],[4.34,2.38],[3.48,1.52],[1.55,1.44]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const WAIL_PATROL = [[-.68,4.30],[-1.29,3.70],[-1.42,3.04],[-.23,2.73],[.42,3.28]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const BOUND_PATROL = [[-.55,3.03],[-.68,3.87],[-.61,4.63],[-.55,3.80]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const FEVER_PATROL = [[.31,1.71],[1.1,1.45],[1.32,.66],[1.32,2.39],[.55,2.08]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const FACELESS_PATROL = [[-.58,3.1],[-.29,4.0],[.45,4.06],[.82,3.13],[.30,2.58]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const MARROW_PATROL = [[.12,2.67],[-.39,2.47],[-.78,3.28],[-.49,3.79],[.11,3.40]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const WIDOW_PATROL = [[1.18,1.51],[2.17,1.56],[3.07,1.50],[3.58,2.18],[2.73,1.48]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const SCRIBE_PATROL = [[-1.24,4.17],[-1.60,3.88],[-1.62,3.32],[-.96,3.36],[-.85,3.93]]
  .map(([x,z])=>new THREE.Vector3(x,0,z).multiplyScalar(HOUSE_SCALE));
const LOCAL_PATROLS = {mourner:WIDOW_PATROL,hollow:MARROW_PATROL,widow:WIDOW_PATROL,undertaker:FEVER_PATROL,faceless:FACELESS_PATROL,fever:FEVER_PATROL,scribe:SCRIBE_PATROL,bound:BOUND_PATROL,marrow:MARROW_PATROL,collector:RATTLER_PATROL,wailer:WAIL_PATROL,drifter:DRIFT_PATROL,lantern:LANTERN_PATROL,hush:HUSH_PATROL,rattler:RATTLER_PATROL,watcher:WATCHER_PATROL,usher:USHER_PATROL,grave:GRAVE_PATROL,pale:PALE_PATROL,knocker:KNOCKER_PATROL,bellman:BELLMAN_PATROL,drowned:DROWNED_PATROL,pilgrim:PILGRIM_PATROL,lurker:LURKER_PATROL,poltergeist:FOYER_PATROL,seamstress:SEAMSTRESS_PATROL,ashen:ASHEN_PATROL};

import { addGhostConstruction, addGhostEntranceFX, applyGhostLook, makeGhostFace, makeGhostMantle, rollGhostLook } from "./GhostLook.js";

import { addFrayedHems, makeGhostSleeve, makeHoodShell } from "./ShroudDepth.js";

export class GhostAI {
  constructor(game) {
    this.game = game;
    this.chaseMotion=new ChaseMotion();
    this.footContacts=new FootContacts();
    this.bridgeContacts=new FootContacts();
    this.intruderTurn=new IntruderTurn();
    this.facelessAnchor = new THREE.Vector3();this.facelessHadSight=false;this.facelessPause=0;
    this.boundPause = 0;this.widowRecoil=null;
    this.marrowCadence = new MarrowCadence();
    this.marrowStartPending = false;
    this.marrowSignal = signal => {
      if(signal==='burst')this.marrowStartPending=true;
      else this.game.session?.playMarrowCue?.(this.group.position,signal);
    };
    this.state = "manifest";
    this.stateTime = 0;
    this.entryGraceTime = 0;
    this.ashenOpeningTime = 0; this.drownedApproachTime = 0; this.drownedWasWet=false; this.drownedStumble=0; this.bellmanOpeningTime = 0; this.knockerApproachTime = 0; this.paleApproachTime = 0; this.graveOpeningTime = 0; this.usherOpeningTime = 0; this.watcherOpeningTime = 0; this.watcherStride = 0; this.propOpeningTime = 0; this.hushOpeningTime = 0; this.lanternOpeningTime = 0; this.driftOpeningTime = 0; this.wailOpeningTime = 0;
    this.pilgrimStop = 0; this.pilgrimStride = 0; this.pilgrimDetourWait=0;
    this.driftDiversion=null;this.lanternRareHold=0;this.graveDetour=null;
    this.whisperCooldown = 0;
    this.lurkerRetreat = null; this.lurkerHold=0; this.lurkerRetreatLimit=0; this.lurkerRetry=0; this.lurkerBurst=0;
    this.cameraForward = new THREE.Vector3();
    this.waypoint = 0;
    this.noiseTarget = null; this.noiseSource=null; this.rareQuietTime=0; this.rareEchoPhase=0; this.rareSecondSweep=false;this.shelterSearch=null;
    this.noiseTimer = 0;
    this.lostSightTime = 0;
    this.statusCooldown = 0;
    this.raycaster = new THREE.Raycaster();
    this.direction = new THREE.Vector3();
    this.target = new THREE.Vector3();
    this.lastKnownPosition = null;
    this.huntSightTime = 0; this.hasHunted = false; this.warningRange = 0; this.warningRetry = 0; this.investigateReached = false;
    this.searchSweepStarted = false; this.searchSweepTarget = null;
    this.path = []; this.pathTarget = null; this.pathTimer = 0; this.pathDoorOpen = false;
    this.activityCooldown = 0;
    this.lastActivityPosition = new THREE.Vector3();
    this.writingActivityEmitted = false;
    this.navigator = new GridNavigator((x,z) => this.isBlocked(x,z), { minX:-7.32, maxX:7.32, minZ:WING_BACK*HOUSE_SCALE, maxZ:5.76, step:.42 });
    this.group = this.createGhost();
    this.game.scene.add(this.group);
    this.setAppearance(0);
    this.setProfile("revenant");
    this.group.position.copy(this.waypoints[0]);
    this.lastActivityPosition.copy(this.group.position);
    this.group.visible = false;
  }

  createGhost() {
    const ghost = new THREE.Group();
    ghost.name = "WanderingEntity";
    const robe = new THREE.Mesh(
      makeGhostMantle(),
      new THREE.MeshStandardMaterial({color:0x5e503c,roughness:.92,emissive:0x2a2318,emissiveIntensity:.19,side:THREE.DoubleSide,vertexColors:true})
    );
    robe.position.y = 0;
    robe.rotation.y = 0.3;
    ghost.add(robe);
    // A recessed face and torn, asymmetrical shoulders keep the silhouette readable
    // without relying on expensive skinned meshes or screen-space effects.
    const hood = new THREE.Mesh(
      makeHoodShell(),
      new THREE.MeshStandardMaterial({color:0x4b4030,roughness:.94,emissive:0x282017,emissiveIntensity:.17,side:THREE.DoubleSide,vertexColors:true})
    );
    hood.position.y = 1.56; hood.scale.set(.85, 1.18, .86); ghost.add(hood);
    const head = new THREE.Mesh(
      makeGhostFace(),
      new THREE.MeshBasicMaterial({ color: 0x728686, transparent: true, opacity: 0.94, vertexColors:true })
    );
    head.position.set(0, 1.55, -0.19); head.scale.set(.76, 1.15, .55); ghost.add(head);
    const socketMaterial = new THREE.MeshBasicMaterial({ color: 0x0a161a });
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0xa9ceca });
    const faceDetails=[];
    for (const x of [-0.083, 0.083]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.039, 7, 5), socketMaterial);
      socket.position.set(x, 1.59, -0.313); socket.scale.set(1.1, .55, 1); ghost.add(socket);faceDetails.push(socket);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 4), eyeMaterial);
      eye.position.set(x, 1.59, -0.36); ghost.add(eye);faceDetails.push(eye);
    }
    // A pair of hairline fractures suggest a face without an exaggerated expression.
    const fracture = new THREE.Mesh(new THREE.BoxGeometry(.1,.009,.012), socketMaterial);
    fracture.name="old-mouth-left";fracture.position.set(.012,1.45,-.326); fracture.rotation.z=-.12; ghost.add(fracture);faceDetails.push(fracture);
    const split = new THREE.Mesh(new THREE.BoxGeometry(.04,.008,.012), socketMaterial);
    split.name="old-mouth-right";split.position.set(.055,1.438,-.326); split.rotation.z=-.65; ghost.add(split);faceDetails.push(split);
    const limbMaterial=new THREE.MeshStandardMaterial({color:0x4b4434,roughness:.96,emissive:0x29251b,emissiveIntensity:.17,side:THREE.DoubleSide});
    const handMaterial=new THREE.MeshStandardMaterial({color:0x786447,roughness:.9,emissive:0x27201a,emissiveIntensity:.12});
    const armRig=[-1,1].map(side=>articulatedArm(side,limbMaterial,handMaterial));
    const arms=armRig.map(r=>r.shoulder);
    for(const arm of arms)ghost.add(arm);
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x63818b, transparent: true, opacity: 0.075, depthWrite: false })
    );
    aura.position.y = 0.95;
    ghost.add(aura);
    // Echo's broken halo reads as a silhouette, not a costly screen-space glow.
    const halo = new THREE.Group();
    for (const [start, length] of [[.18,1.65],[2.2,1.3],[3.8,1.75]]) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(.47, .012, 4, 18, length),
        new THREE.MeshBasicMaterial({color: 0xaab5ce, transparent: true, opacity: .65, depthWrite: false}));
      arc.rotation.z = start; halo.add(arc);
    }
    halo.position.set(0,1.57,.1); ghost.add(halo);
    for(const mesh of faceDetails)mesh.userData.faceRest=mesh.position.toArray();
    ghost.userData.faceDetails=faceDetails;
    ghost.userData.parts = { robe, hood, head, arms, aura, halo, eyeMaterial, armRig, handMaterial };
    addGhostConstruction(ghost);
    addIntruderKit(ghost);
    addGhostEntranceFX(ghost);
    ghost.userData.frayedHems=addFrayedHems(ghost);
    ghost.userData.coatMotion=new CoatMotion(robe,ghost.userData.frayedHems);
    const torso=new THREE.Group();torso.name="VisualTorso";
    for(const part of [...ghost.children])torso.add(part);
    ghost.add(torso);ghost.userData.torso=torso;
    const neck=new THREE.Group();neck.name="IntruderNeck";
    torso.add(neck);neck.add(hood,ghost.userData.intruderKit.mask);ghost.userData.neck=neck;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.029,.053,.367,7),new THREE.MeshStandardMaterial({color:0x3e3431,roughness:.96}));
    stem.name="Mourner collar stem";stem.rotation.z=-.37;stem.position.set(.063,1.52,.035);stem.visible=false;
    torso.add(stem);ghost.userData.mournerStem=stem;
    ghost.userData.silhouettes=installIntruderSilhouettes(torso,neck);
    installGhostLimbs(ghost);
    return ghost;
  }

  setProfile(key) {
    const profile = GHOST_PROFILES[key];
    if (!profile) throw new Error(`Unknown ghost profile: ${key}`);
    this.profileKey = key;
    this.waypoints = LOCAL_PATROLS[key] ?? WAYPOINTS;
    this.tuning = { ...BASE_TUNING, ...profile.tuning };
  }

  setAppearance(index=rollGhostLook()) {
    this.appearance=applyGhostLook(this.group,index);
    const {neck,parts,intruderKit}=this.group.userData;
    neck.position.copy(parts.hood.position);
    neck.position.y-=.16;
    parts.hood.position.sub(neck.position);
    intruderKit.mask.position.sub(neck.position);
    neck.scale.setScalar(this.appearance.motion.body.head);
    if(this.appearance.id==='night-porter'){
      neck.position.y+=.265;neck.position.x+=.134;
      for(const item of intruderKit.mask.children)item.rotation.z=-.16;
    }else for(const item of intruderKit.mask.children)item.rotation.z=0;
    this.group.userData.mournerStem.visible=this.appearance.id==='night-porter';
    this.group.userData.torso.scale.y=this.appearance.motion.body.chest;
    fitIntruderSilhouette(this.group,this.appearance);
  }

  hear(position, radius = 6, source = null) {
    if (["hunt", "warning", "manifest", "search", "cooldown"].includes(this.state)) return;
    if (this.profileKey === "lurker" || this.profileKey === "pilgrim" || this.profileKey === "bound" || this.bellmanOpeningTime > 0) return;
    if (this.profileKey === "pale" && !this.hasHunted && this.paleApproachTime < PALE_APPROACH_SECONDS) return;
    if (this.profileKey === "knocker" && !this.hasHunted && this.knockerApproachTime < KNOCKER_APPROACH_SECONDS) return;
    if (this.profileKey === "grave" && this.graveOpeningTime > 0) return;
    if (this.profileKey === "usher" && this.usherOpeningTime > 0) return;
    if (this.profileKey === "watcher" && this.watcherOpeningTime > 0) return;
    if (this.propOpeningTime > 0) return;
    if (this.profileKey === "hush" && this.hushOpeningTime > 0) return;
    if (this.profileKey === "lantern" && this.lanternOpeningTime > 0) return;
    if (this.profileKey === "drifter" && this.driftOpeningTime > 0) return;
    if (this.profileKey === "wailer" && this.wailOpeningTime > 0) return;
    // Finish the opening fixture interaction before following a footstep away.
    if (this.ashenOpeningTime > 0 && this.game.session?.ashenFixture?.recordId === null) return;
    if (Math.hypot(this.group.position.x - position.x, this.group.position.z - position.z) > radius * this.tuning.hearingMultiplier) return;
    // Repeated pulses at the same source do not restart Wraith's bounded listening pause.
    if (this.profileKey === "wraith" && this.state === "investigate" && this.investigateReached &&
        this.noiseTarget && Math.hypot(position.x-this.noiseTarget.x,position.z-this.noiseTarget.z) < .65) return;
    // A selected rare landing response commits to the actual kit instead of
    // being overwritten by the footsteps made as the investigator leaves it.
    const rareKit=this.profileKey==="wraith"&&this.game.session?.rareDiaryActive("wraith",0);
    if(rareKit&&this.state==="investigate"&&this.noiseSource==="dropped-kit"&&!this.investigateReached&&source!=="dropped-kit")return;
    if(this.profileKey==="mourner"&&source==="footstep"){
      const s=this.game.session,t=s?.mournerTrace,mark=t?.mesh.position;
      if(mark&&t.recordId!==null&&s.rareDiaryActive("mourner",1)&&
         Math.hypot(position.x-mark.x,position.z-mark.z)<2.3&&
         !this.isBlocked(mark.x,mark.z)&&this.navigator.clearSegment(this.group.position,mark)&&
         s.witnessRareDiary("mourner",1,mark,"The new step draws the footsteps back to the old answer.","heel"))
        position=mark;
    }
    this.noiseSource=source;this.rareQuietTime=0;this.rareEchoPhase=0;
    this.noiseTarget = position.clone();
    this.noiseTimer = 5.5;
    this.investigateReached = false;
    if (this.state !== "investigate") this.setState("investigate");
  }

  hasLineOfSight(playerPosition) {
    if (this.game.isHiding) return false;
    const origin = this.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    this.direction.copy(playerPosition).sub(origin);
    const distance = this.direction.length();
    if (distance <= 0.01) return true;
    this.raycaster.set(origin, this.direction.normalize());
    this.raycaster.far = distance;
    const walls = [...this.game.house.occluders,...this.game.house.closets.flatMap(closet=>closet.leaves)];
    const door = this.game.house.door;
    if (door) door.updateMatrixWorld(true);
    return this.raycaster.intersectObjects(door ? [...walls,door] : walls, true).length === 0;
  }

  setState(next) {
    if (this.state === next) return;
    if(next!=="patrol"){this.driftDiversion=null;this.lanternRareHold=0;this.graveDetour=null;this.widowRecoil=null;this.watcherLookTime=0;this.watcherSide=null;this.watcherRarePace=0;}
    const stoppedHunt=this.state==="hunt"&&next!=="hunt";
    if(stoppedHunt)this.huntSightTime=0;
    this.mimicBackstep=null;
    this.state = next;
    this.group.visible = next === "hunt";
    if (!this.group.visible) { this.group.position.y = 0;this.group.rotation.x = 0;this.group.scale.y = 1; }
    this.stateTime = 0;
    if (next === 'patrol') { this.boundPause=0;this.game.session?.emitPatrolActivity?.(this.group.position); }
    else if (next !== 'warning') this.game.session?.emitActivity?.('state:' + next, this.group.position);
    this.path = []; this.pathTimer = 0; this.pathTarget = null;
    const indicator = document.querySelector("#hud-status");
    if (indicator) indicator.dataset.threat = next;
    const hud=document.querySelector("#game-hud");
    if(hud)hud.dataset.threat=next;
    if (next === "warning") {
      this.setStatus(this.profileKey==="hollow"?"ROOM FALLS SILENT · TAKE COVER":HUNT_WARNING_STATUS);
    } else if (next === "hunt") {
      // A Revenant may inspect only the shelter used during this chase.
      this.game.lastUsedShelter = null;
      this.chaseMotion.reset();this.footContacts.reset();this.bridgeContacts.reset();this.intruderTurn.reset();this.group.userData.coatMotion.reset();
      this.marrowCadence.reset();this.marrowStartPending=false;this.marrowHadSight=false;this.marrowStall=0;this.facelessHadSight=false;this.facelessPause=0;
      this.hasHunted = true;
      this.warningRange = 0;
      this.huntSightTime = 0;this.rareBeamTime=0;this.drownedWasWet=false;this.drownedStumble=0;
      this.statusCooldown = 0;
      this.setStatus("ENTITY HUNTING");
    } else if (next === "investigate") {
      this.investigateReached = false;
      this.setStatus("UNUSUAL SOUND DETECTED");
    } else if (next === "search") {
      this.nextWritingCheck = 2;
      this.writingActivityEmitted = false;
      this.searchSweepStarted = false;this.rareSecondSweep=false;this.shelterSearch=null;
      if(this.profileKey==="revenant"&&this.game.lastUsedShelter&&this.lastKnownPosition&&
         this.game.session?.rareDiaryActive("revenant",0)){
        const approach=this.game.lastUsedShelter.group.localToWorld(new THREE.Vector3(0,0,.65));
        const last=this.lastKnownPosition;
        if(Math.hypot(last.x-approach.x,last.z-approach.z)<1.5&&!this.isBlocked(approach.x,approach.z)&&
           this.navigator.clearSegment(last,approach))this.shelterSearch=approach;
      }
      const radius = this.tuning.searchSweepRadius;
      this.searchSweepTarget = radius > 0 ? this.localSweepTarget(this.lastKnownPosition,radius) : null;
      this.setStatus("ENTITY SEARCHING");
      const s=this.game.session;
      if(stoppedHunt&&s?.rareDiaryActive("mimic",0)){
        const here=this.group.position,yaw=this.group.rotation.y;
        const back=here.clone().add(new THREE.Vector3(Math.sin(yaw)*.53,0,Math.cos(yaw)*.53));
        if(inHouse(back.x,back.z)&&!this.isBlocked(back.x,back.z)&&this.navigator.clearSegment(here,back)&&
           s.witnessRareDiary("mimic",0,here,"The retreating footsteps briefly retrace themselves.","heel"))
          this.mimicBackstep={point:back,time:.65};
      }
    } else if (next === "cooldown") {
      this.setStatus("PRESENCE FADING");
    } else if (next === "patrol") {
      this.setStatus("AREA QUIET");
    }
  }

  localSweepTarget(origin, radius) {
    if (!origin || this.isBlocked(origin.x,origin.z)) return null;
    const inward = origin.x > 0 ? -1 : 1;
    // A local sweep stays on the same clear stretch instead of taking an
    // A* detour into a different room around a wall. Keep the range bounded.
    for (const distance of [radius,radius*.6]) {
      for (const [dx,dz] of [[inward,0],[0,-1],[0,1],[-inward,0]]) {
        const point = origin.clone().add(new THREE.Vector3(dx*distance,0,dz*distance));
        if (this.navigator.clearSegment(origin,point)) return point;
      }
    }
    return null;
  }

  setStatus(message) {
    const status = document.querySelector("#runtime-status");
    if (status && status.textContent !== message) status.textContent = message;
    if (["hunt","warning","search"].includes(this.state)){
      const urgent=document.querySelector("#threat-status");
      if(urgent&&urgent.textContent!==message)urgent.textContent=message;
    }
  }

  requestHunt(player, range) {
    if (this.tuning.firstHuntWarning > 0 && !this.hasHunted) {
      this.warningRange = range;
      this.setState("warning");
    } else {
      this.lastKnownPosition = player.clone();
      this.setState("hunt");
    }
  }

  isBlocked(x, z) {
    const r=.24;
    if(!inHouse(x,z) || Math.abs(x)>6.35*HOUSE_SCALE-r || z<WING_BACK*HOUSE_SCALE+r) return true;
    if(this.game.house.closets.some(closet=>intersects(closet.ghostBounds,x,z,r) ||
      (closet.outward && closet.open && closet.openBounds.some(bounds=>intersects(bounds,x,z,r)))))return true;
    if(this.game.controls.colliders.some(([a,b,c,d]) => x+r>a && x-r<b && z+r>c && z-r<d)) return true;
    const door=this.game.house.door;
    if(!door) return false;
    const [a,b,c,d]=door.userData.open ? [-.90,-.66,5.30,6.88].map(v=>v*HOUSE_SCALE) : [-.78,.78,5.26,5.38].map(v=>v*HOUSE_SCALE);
    return x+r>a && x-r<b && z+r>c && z-r<d;
  }

  moveToward(target, speed, dt) {
    const here={x:this.group.position.x,z:this.group.position.z};
    const goal={x:target.x,z:target.z};
    const distance=Math.hypot(goal.x-here.x,goal.z-here.z);
    if(distance<.28) return true;
    this.pathTimer-=dt;
    const doorOpen=!!this.game.house.door?.userData.open;
    // Keep a valid route through tight corners. A periodic rebuild in the
    // middle of a turn can keep snapping back to the previous grid cell.
    if((this.pathTimer<=0 && !this.path.length) || !this.pathTarget || Math.hypot(goal.x-this.pathTarget.x,goal.z-this.pathTarget.z)>.65 || this.pathDoorOpen!==doorOpen) {
      this.path=this.navigator.findPath(here,goal);
      this.pathTarget=goal;this.pathTimer=this.tuning.replanInterval;this.pathDoorOpen=doorOpen;
    }
    while(this.path.length && Math.hypot(this.path[0].x-here.x,this.path[0].z-here.z)<.08) this.path.shift();
    if(!this.path.length) return false;
    const next=this.path[0], dx=next.x-here.x, dz=next.z-here.z, length=Math.hypot(dx,dz);
    const step=Math.min(length,speed*dt);
    const destination={x:here.x+dx/length*step,z:here.z+dz/length*step};
    if(!this.navigator.clearSegment(here,destination)) {this.path=[];this.pathTimer=0;return false;}
    this.group.position.x=destination.x;this.group.position.z=destination.z;
    this.group.rotation.y=Math.atan2(-dx,-dz);
    return distance<.3;
  }

  tryWidowRecoil(mark){
    if(this.widowRecoil)return;
    const here=this.group.position;
    const away=here.clone().sub(mark).setY(0);
    if(away.lengthSq()<.04)return;
    const fallback=away.normalize().multiplyScalar(.56).add(here).setY(0);
    if(!this.isBlocked(fallback.x,fallback.z)&&this.navigator.clearSegment(here,fallback)&&
       this.game.session?.witnessRareDiary("widow",0,here,"The footsteps pull away from the watched threshold.","fabric"))
      this.widowRecoil={point:fallback,time:.85};
  }

  updatePilgrim(player, distance, inside, visible, dt) {
    // A bounded first opening makes one encounter readable without changing
    // other ghosts or making the circuit a standing safe zone.
    if (visible && distance < this.tuning.detectionRange && (this.hasHunted || this.stateTime >= 12)) {
      this.pilgrimStop = 0; this.pilgrimStride = 0; this.pilgrimDetourWait=0;
      this.requestHunt(player,this.tuning.detectionRange);
      return;
    }
    if (this.pilgrimStop > 0) {
      this.pilgrimStop = Math.max(0,this.pilgrimStop-dt);
      return;
    }
    const p=this.group.position, x=p.x, z=p.z;
    const session=this.game.session;
    const goal=this.waypoints[this.waypoint];
    if(session?.rareDiaryActive("pilgrim",0)&&this.isBlocked(goal.x,goal.z)){
      this.pilgrimDetourWait+=dt;
      if(this.pilgrimDetourWait>=.8){
        const next=(this.waypoint+1)%this.waypoints.length;
        const candidate=this.waypoints[next];
        if(!this.isBlocked(candidate.x,candidate.z)&&this.navigator.findPath(p,candidate).length&&
           session.witnessRareDiary("pilgrim",0,p,"The footsteps leave the blocked stretch and take a different turn.")){
          this.waypoint=next;this.pilgrimDetourWait=0;return;
        }
        this.pilgrimDetourWait=0;
      }
    }else this.pilgrimDetourWait=0;
    const arrived=this.moveToward(goal,this.tuning.patrolSpeed,dt);
    this.pilgrimStride += Math.hypot(p.x-x,p.z-z);
    if (this.pilgrimStride >= .82) {
      this.pilgrimStride -= .82;
      if (inside) this.game.session?.scrapeAt?.(p,'heel');
    }
    if (!arrived) return;
    if(this.waypoint===5&&session?.rareDiaryActive("pilgrim",1)&&
       session.witnessRareDiary("pilgrim",1,p,"The circuit pauses. One heavy heel taps the foyer floor."))this.pilgrimStop=1.3;
    if (PILGRIM_STOPS.has(this.waypoint)) {
      this.pilgrimStop = .82;
      if (inside) this.game.session?.emitPilgrimCrossing?.(p,this.waypoint === 1);
    }
    this.waypoint=(this.waypoint+1)%this.waypoints.length;
  }

  followGraveCrossing(point){
    if(this.profileKey!=="grave"||this.state!=="patrol"||this.graveDetour||this.isBlocked(point.x,point.z))return false;
    if(!this.navigator.findPath(this.group.position,point).length)return false;
    if(!this.game.session.witnessRareDiary("grave",0,this.group.position,"Gravel shifts back toward the tracks you crossed.","threshold"))return false;
    this.noiseSource="grave-crossing";this.noiseTarget=point.clone();this.noiseTimer=4;
    this.setState("investigate");
    return true;
  }

  turnFromGraveKit(point){
    if(this.profileKey!=="grave"||this.state!=="patrol"||this.graveDetour)return;
    const current=this.group.position;
    const candidates=this.waypoints.filter(at=>Math.hypot(at.x-point.x,at.z-point.z)>1.2&&
      !this.isBlocked(at.x,at.z)&&this.navigator.findPath(current,at).length);
    const target=candidates.sort((a,b)=>b.distanceToSquared(point)-a.distanceToSquared(point))[0];
    if(target)this.graveDetour={point:target,time:2.7,start:current.clone()};
  }

  noticeDrifterDrop(position){
    if(this.profileKey!=="drifter"||this.state!=="patrol"||this.driftDiversion||
       !this.game.session?.rareDiaryActive("drifter",0))return;
    const current=this.group.position, room=driftRoomAt(current.x,current.z);
    if(!room||room!==driftRoomAt(position.x,position.z)||Math.hypot(position.x-current.x,position.z-current.z)>4)return;
    const index=this.waypoints.findIndex(point=>{
      const target=driftRoomAt(point.x,point.z);
      return target&&target!==room&&!this.isBlocked(point.x,point.z)&&this.navigator.findPath(current,point).length;
    });
    if(index>=0){this.driftDiversion={room,time:6.5};this.waypoint=index;}
  }

  updateLurker(player, distance, inside, visible, dt) {
    const position = this.group.position;
    this.whisperCooldown = Math.max(0, this.whisperCooldown - dt);
    this.lurkerRetry=Math.max(0,this.lurkerRetry-dt);
    this.direction.set(position.x-player.x, 1.35-player.y, position.z-player.z).normalize();
    const facing = this.game.camera.getWorldDirection(this.cameraForward).dot(this.direction);
    const lit = visible && distance < 7 && this.game.flashlight.visible &&
      facing >= Math.cos(this.game.flashlight.angle);
    const session=this.game.session;
    if(lit||this.lurkerRetreat||this.lurkerHold>0){
      this.lurkerBurst=0;
      if(this.lurkerHold>0){
        this.lurkerHold=Math.max(0,this.lurkerHold-dt);
        return;
      }
      if(!this.lurkerRetreat){
        if(this.lurkerRetry>0)return;
        this.lurkerRetry=.5;
        // Pick the furthest waypoint with a usable route, not one blocked by movable props.
        const options=[...this.waypoints].sort((a,b)=>b.distanceToSquared(player)-a.distanceToSquared(player));
        this.lurkerRetreat=options.find(point=>!this.isBlocked(point.x,point.z)&&
          this.navigator.findPath(position,point).length)??null;
        this.lurkerRetreatLimit=4;
      }
      if(!this.lurkerRetreat)return;
      const moved=this.moveToward(this.lurkerRetreat,1.25,dt);
      this.lurkerRetreatLimit-=dt;
      if(!lit&&(moved||this.lurkerRetreatLimit<=0)){
        this.lurkerRetreat=null;
        if(moved&&session?.rareDiaryActive("lurker",1)&&session.witnessRareDiary("lurker",1,position,"A breath catches at the far end. Nothing follows.","breath"))
          this.lurkerHold=1.4;
      }
      return;
    }

    const closing = inside && distance < 5.5 && (!visible || facing < .82);
    const x = position.x, z = position.z;
    if(this.lurkerBurst>0){
      this.lurkerBurst=Math.max(0,this.lurkerBurst-dt);
      if(closing&&visible&&distance>2.35){
        const safeTime=Math.min(dt,(distance-2.35)/1.5);
        this.moveToward(player,1.5,safeTime);
        return;
      }
      this.lurkerBurst=0;
    }else if(closing&&visible&&facing>.05&&distance>3&&distance<4.9&&
      this.navigator.clearSegment(position,player)&&session?.rareDiaryActive("lurker",0)&&
      session.witnessRareDiary("lurker",0,position,"Quick steps close in just beyond the edge of your view.","heel")){
      this.lurkerBurst=.62;
      return;
    }
    if (closing && visible && distance < this.tuning.detectionRange && this.whisperCooldown > 0 && this.whisperCooldown < 4.75) {
      this.requestHunt(player,this.tuning.detectionRange);
      return;
    }
    if (closing && visible) this.moveToward(player, .97, dt);
    else if (this.moveToward(this.waypoints[this.waypoint], this.tuning.patrolSpeed, dt))
      this.waypoint=(this.waypoint+1)%this.waypoints.length;

    // A new breath comes from real movement, not a timer-driven ghost reveal.
    if (inside && distance < 5.5 && (!visible || facing < .94) &&
        this.whisperCooldown <= 0 && (x !== position.x || z !== position.z)) {
      this.game.session?.emitLurkerWhisper?.(position);
      this.whisperCooldown = 6;
    }
  }

  updateWatcher(player,distance,inside,visible,dt) {
    this.whisperCooldown=Math.max(0,this.whisperCooldown-dt);
    this.watcherRarePace=Math.max(0,this.watcherRarePace-dt);
    const p=this.group.position,s=this.game.session;
    if(visible && distance<this.tuning.detectionRange && this.watcherOpeningTime<=0){
      this.requestHunt(player,this.tuning.detectionRange);
      return;
    }
    if(visible && distance>=.05){
      this.game.camera.getWorldDirection(this.cameraForward);
      // Camera aim, not whether a flashlight happens to be switched on.
      const dy=1.35-player.y;
      const dot=((p.x-player.x)*this.cameraForward.x+dy*this.cameraForward.y+(p.z-player.z)*this.cameraForward.z)/
        Math.max(.001,Math.hypot(distance,dy));
      if(dot>=.81){
        this.watcherLookTime=Math.min(2,this.watcherLookTime+dt);
        if(this.watcherSide){
          if(this.moveToward(this.watcherSide,this.tuning.patrolSpeed,dt))this.watcherSide=null;
        }else if(this.watcherLookTime>=.57&&distance>1.3&&s?.rareDiaryActive("watcher",0)){
          const dx=(p.x-player.x)/distance,dz=(p.z-player.z)/distance;
          const side=[1,-1].map(sign=>p.clone().set(p.x-dz*.48*sign,0,p.z+dx*.48*sign))
            .find(q=>!this.isBlocked(q.x,q.z)&&this.navigator.clearSegment(p,q));
          if(side&&s.witnessRareDiary("watcher",0,p,"The footsteps slide sideways under your gaze.","fabric"))
            this.watcherSide=side;
        }
        return;
      }
      if(dot<.25&&this.watcherLookTime>=.48&&s?.rareDiaryActive("watcher",1)&&
         s.witnessRareDiary("watcher",1,p,"Two quick steps break the stillness.","heel"))
        this.watcherRarePace=.56;
    }
    this.watcherLookTime=0;this.watcherSide=null;
    const x=p.x,z=p.z;
    if(this.moveToward(this.waypoints[this.waypoint],this.tuning.patrolSpeed*(this.watcherRarePace>0?1.64:1),dt))
      this.waypoint=(this.waypoint+1)%this.waypoints.length;
    this.watcherStride += Math.hypot(p.x-x,p.z-z);
    if(inside && distance<5.3 && this.watcherStride>.58 && this.whisperCooldown<=0){
      if(this.game.session?.emitWatcherBreath?.(p)){
        this.watcherStride=0;
        this.whisperCooldown=6;
      }
    }
  }

  update(dt) {
    this.stateTime += dt;
    this.activityCooldown = Math.max(0, this.activityCooldown - dt);
    this.statusCooldown = Math.max(0, this.statusCooldown - dt);
    this.warningRetry = Math.max(0, this.warningRetry - dt);
    this.ashenOpeningTime = Math.max(0, this.ashenOpeningTime - dt);
    this.bellmanOpeningTime = Math.max(0, this.bellmanOpeningTime - dt);
    this.graveOpeningTime = Math.max(0,this.graveOpeningTime-dt);
    this.usherOpeningTime = Math.max(0,this.usherOpeningTime-dt);
    this.watcherOpeningTime = Math.max(0,this.watcherOpeningTime-dt);
    this.propOpeningTime = Math.max(0,this.propOpeningTime-dt);
    this.hushOpeningTime = Math.max(0,this.hushOpeningTime-dt);
    this.lanternOpeningTime = Math.max(0,this.lanternOpeningTime-dt);
    this.driftOpeningTime = Math.max(0,this.driftOpeningTime-dt);
    this.wailOpeningTime = Math.max(0,this.wailOpeningTime-dt);
    const player = this.game.camera.position;
    const previousX = this.group.position.x, previousZ = this.group.position.z;
    const previousYaw=this.group.rotation.y;
    const distance = Math.hypot(this.group.position.x-player.x,this.group.position.z-player.z);
    // The yard is a temporary safe area; never pursue an unreachable exterior target.
    const inside = !this.game.isHiding && inHouse(player.x,player.z);
    const visible = inside && distance < this.tuning.sightRange && this.hasLineOfSight(player);
    if(this.driftDiversion&&(this.driftDiversion.time-=dt)<=0)this.driftDiversion=null;
    const drownedOpening = this.profileKey === "drowned" && !this.hasHunted &&
      this.drownedApproachTime < DROWNED_APPROACH_SECONDS;
    const paleOpening = this.profileKey === "pale" && !this.hasHunted && this.paleApproachTime < PALE_APPROACH_SECONDS;
    if(paleOpening && this.state !== "manifest" && inside && distance<5.1)this.paleApproachTime += dt;
    const knockerOpening = this.profileKey === "knocker" && !this.hasHunted && this.knockerApproachTime < KNOCKER_APPROACH_SECONDS;
    if(knockerOpening && this.state !== "manifest" && inside && distance<4.4)this.knockerApproachTime += dt;
    if(drownedOpening && this.state !== "manifest" && inside && (inLaundry(player.x,player.z) || visible))
      this.drownedApproachTime += dt;

    // Do not start this ghost's first chase already on top of the investigator.
    const marrowCrowded = this.profileKey==='marrow'&&!this.hasHunted&&distance<2.12;
    if (this.state === "manifest") {
      // Yard preparation still counts toward the old timer, but cannot
      // leave a fresh investigator walking into a hunt at the doorway.
      if (inside) this.entryGraceTime += dt;
      if (inside && this.entryGraceTime >= FIRST_ENTRY_GRACE && this.stateTime > this.tuning.manifestDelay) {
        // The live Ashen gets one bounded passive opening. Let the actual local
        // patrol make the soot; a missing fixture cannot disable hunts.
        if (this.profileKey === "ashen" && this.game.session?.ghostCase?.signature.includes("scorch"))
          this.ashenOpeningTime = ASHEN_OPENING_SECONDS;
        // Let the opening chime occur even when a player waits at the console.
        // A misplaced bell can't keep hunts disabled beyond this short window.
        if (this.profileKey === "bellman") this.bellmanOpeningTime = BELLMAN_OPENING_SECONDS;
        if (this.profileKey === "grave") this.graveOpeningTime = GRAVE_OPENING_SECONDS;
        if (this.profileKey === "usher") this.usherOpeningTime = USHER_OPENING_SECONDS;
        if (this.profileKey === "watcher") this.watcherOpeningTime = WATCHER_OPENING_SECONDS;
        if (this.profileKey === "rattler" || this.profileKey === "collector" || this.profileKey === "bound" || this.profileKey === "scribe" || this.profileKey === "fever" || this.profileKey === "undertaker" || this.profileKey === "mourner" || this.profileKey === "widow")
          this.propOpeningTime = this.profileKey === "scribe" ? 8.2 : RATTLER_OPENING_SECONDS;
        if (this.profileKey === "hush") this.hushOpeningTime = HUSH_OPENING_SECONDS;
        if (this.profileKey === "lantern") this.lanternOpeningTime = LANTERN_OPENING_SECONDS;
        if (this.profileKey === "drifter") this.driftOpeningTime = DRIFT_OPENING_SECONDS;
        if (this.profileKey === "wailer") this.wailOpeningTime = WAIL_OPENING_SECONDS;
        this.game.session?.emitActivity?.('state:manifest', this.group.position);
        this.setState("patrol");
      }
    } else if (this.state === "patrol") {
      if(this.profileKey==="lantern"&&this.lanternRareHold>0)this.lanternRareHold=Math.max(0,this.lanternRareHold-dt);
      else if(this.profileKey==="grave"&&this.graveDetour){
        const d=this.graveDetour;
        d.time-=dt;
        if(this.moveToward(d.point,this.tuning.patrolSpeed,dt)||d.time<=0){
          if(d.start.distanceToSquared(this.group.position)>.26)this.game.session?.witnessRareDiary?.(
            "grave",1,this.group.position,"The gravel scrape shifts away from the instrument.","threshold");
          this.graveDetour=null;
        }
      }
      else if (this.profileKey === "pilgrim") this.updatePilgrim(player,distance,inside,visible,dt);
      else if (this.profileKey === "undertaker") {
        if(visible&&distance<this.tuning.detectionRange&&!this.warningRetry&&!this.propOpeningTime){
          this.requestHunt(player,this.tuning.detectionRange);
        }else{
          const focus=this.game.session?.undertakerApproach?.(this.group.position,dt);
          if(focus)this.moveToward(focus,this.tuning.patrolSpeed,dt);
          else if(this.moveToward(this.waypoints[this.waypoint],this.tuning.patrolSpeed,dt))
            this.waypoint=(this.waypoint+1)%this.waypoints.length;
        }
      }
      else if (this.profileKey === "bound") {
        if(visible&&distance<this.tuning.detectionRange&&!this.warningRetry&&!this.propOpeningTime){
          this.requestHunt(player,this.tuning.detectionRange);
        }else if(this.boundPause>0)this.boundPause=Math.max(0,this.boundPause-dt);
        else if(this.moveToward(this.waypoints[this.waypoint],this.tuning.patrolSpeed,dt)){
          if(this.waypoint===2){
            this.boundPause=this.game.session?.emitBoundArrival?.(this.group.position)===true?1.9:.83;
          }
          this.waypoint=(this.waypoint+1)%this.waypoints.length;
        }
      }
      else if (this.profileKey === "lurker") this.updateLurker(player,distance,inside,visible,dt);
      else if (this.profileKey === "watcher") this.updateWatcher(player,distance,inside,visible,dt);
      else if (this.profileKey === "widow"&&this.widowRecoil&&(!visible||distance>=this.tuning.detectionRange)){
        const r=this.widowRecoil;r.time-=dt;
        if(this.moveToward(r.point,this.tuning.patrolSpeed,dt)||r.time<=0)this.widowRecoil=null;
      }
      else if (visible && distance < this.tuning.detectionRange && !marrowCrowded && !this.warningRetry && !this.ashenOpeningTime && !this.bellmanOpeningTime && !drownedOpening && !paleOpening && !knockerOpening && !this.graveOpeningTime && !this.usherOpeningTime && !this.propOpeningTime && !this.hushOpeningTime && !this.lanternOpeningTime && !this.driftOpeningTime && !this.wailOpeningTime) {
        this.requestHunt(player,this.tuning.detectionRange);
      } else if (this.moveToward(this.waypoints[this.waypoint],this.tuning.patrolSpeed,dt)) {
        this.waypoint=(this.waypoint+1)%this.waypoints.length;
      }
    } else if (this.state === "investigate") {
      this.noiseTimer-=dt;
      const session=this.game.session;
      if(this.noiseTarget&&!this.investigateReached){
        const before=Math.hypot(this.group.position.x-this.noiseTarget.x,this.group.position.z-this.noiseTarget.z);
        if(this.profileKey==="wraith"&&this.noiseSource==="footstep"&&session?.rareDiaryActive("wraith",1)){
          const stationary=(this.game.lastMovementDistance??0)<.004 && Math.hypot(player.x-this.noiseTarget.x,player.z-this.noiseTarget.z)<.6;
          this.rareQuietTime=stationary?this.rareQuietTime+dt:0;
          if(!visible&&before>1.55&&this.rareQuietTime>=.95&&session.witnessRareDiary("wraith",1,this.group.position,"The approaching steps stop short behind the wall.","breath")){
            this.noiseTarget=null;this.setState("patrol");return;
          }
        }
        if(this.profileKey==="echo"&&this.noiseSource==="footstep"&&!visible&&before>1.1&&
           session?.rareDiaryActive("echo",0)){
          this.rareEchoPhase+=dt;
          if(this.rareEchoPhase>=.6)session.witnessRareDiary("echo",0,this.group.position,"One footstep sounds again from the passage.");
        }
        if(this.moveToward(this.noiseTarget,this.tuning.investigateSpeed,dt)){
          this.investigateReached=true;
          this.noiseTimer=this.tuning.investigateLinger;
          if(this.profileKey==="wraith"&&this.noiseSource==="dropped-kit")
            session?.witnessRareDiary?.("wraith",0,this.group.position,"Something stops to listen where your equipment landed.","threshold");
        }
      }
      if(visible && distance<this.tuning.investigateRange && !marrowCrowded && !this.warningRetry && !this.ashenOpeningTime && !this.bellmanOpeningTime && !drownedOpening && !paleOpening && !knockerOpening && !this.graveOpeningTime && !this.usherOpeningTime && !this.propOpeningTime && !this.hushOpeningTime && !this.lanternOpeningTime && !this.driftOpeningTime && !this.wailOpeningTime) {this.requestHunt(player,this.tuning.investigateRange);}
      else if(this.noiseTimer<=0) {this.noiseTarget=null;this.setState("patrol");}
    } else if (this.state === "warning") {
      // Hold the public cue above transient pickup/interaction messages. This
      // state cannot chase, reveal the model, or deal contact damage.
      this.setStatus(this.profileKey==="hollow"?"ROOM FALLS SILENT · TAKE COVER":HUNT_WARNING_STATUS);
      if (this.stateTime >= this.tuning.firstHuntWarning) {
        if (visible && distance < this.warningRange) {
          this.lastKnownPosition = player.clone();
          this.setState("hunt");
        } else {
          this.warningRange = 0;
          this.warningRetry = HUNT_WARNING_RETRY;
          this.setState("patrol");
        }
      }
    } else if (this.state === "hunt") {
      const marrow = this.profileKey==='marrow';
      if(marrow&&visible&&this.marrowHadSight&&this.lostSightTime>=.22&&
         this.marrowCadence.phase!=="burst"&&this.marrowCadence.phase!=="tell"&&distance>2.2&&
         this.game.session?.rareDiaryActive("marrow",0)&&
         this.game.session.witnessRareDiary("marrow",0,this.group.position,"The clicking starts again as it spots you.",null)){
        this.marrowCadence.recoverExtra=0;
        this.marrowCadence.beginWarning(this.marrowSignal);
      }
      const cadence = marrow ? this.marrowCadence.advance(dt,visible,this.marrowSignal) : 0;
      if(marrow&&this.marrowCadence.phase!=='burst')this.marrowStartPending=false;
      if(visible) {
        if(marrow)this.marrowHadSight=true;
        this.lastKnownPosition=player.clone();this.lostSightTime=0;
        if(this.profileKey==="revenant"&&this.game.session?.rareDiaryActive("revenant",1)){
          const lamp=this.game.flashlight;
          const facing=this.game.camera.getWorldDirection(this.cameraForward);
          const toward=this.direction.copy(this.group.position).sub(player);
          toward.y+=1.35;toward.normalize();
          const beam=lamp.visible&&distance>1.3&&distance<6&&facing.dot(toward)>=Math.cos(lamp.angle);
          this.rareBeamTime=beam?this.rareBeamTime+dt:0;
          if(this.rareBeamTime>=.72&&this.game.session.witnessRareDiary("revenant",1,this.group.position,"The shape pulls away from the steady light.","heel")){
            this.setState("search");return;
          }
        }
        if(this.profileKey==='faceless'){
          this.facelessHadSight=true;this.facelessPause=0;
          this.facelessAnchor.copy(this.group.position);
        }
        this.huntSightTime += dt;
        this.game.furniture?.ghostContact(this,"hunt",true);
        const ramp = Math.min(1, this.huntSightTime / this.tuning.huntAccelerationTime);
        let dampBoost=0,dryPenalty=0;
        if(this.profileKey==="drowned"){
          const at=this.group.position,wet=inLaundry(at.x,at.z);
          if(this.drownedWasWet&&!wet&&this.game.session?.rareDiaryActive("drowned",1)&&
             this.game.session.witnessRareDiary("drowned",1,at,"Wet footsteps stumble on the dry side.","drip"))
            this.drownedStumble=DROWNED_DRY_STUMBLE;
          this.drownedWasWet=wet;
          this.drownedStumble=wet?0:Math.max(0,this.drownedStumble-dt);
          dampBoost=wet?.29:0;dryPenalty=this.drownedStumble>0?.42:0;
        }
        const huntSpeed = this.tuning.huntSpeed + this.tuning.huntAcceleration * ramp + dampBoost + cadence - dryPenalty;
        this.moveToward(player,huntSpeed,dt);
        if(marrow&&this.marrowCadence.phase==="burst"&&this.game.session?.rareDiaryActive("marrow",1)){
          const stalled=distance>1.05&&Math.hypot(this.group.position.x-previousX,this.group.position.z-previousZ)<dt*.25&&
            !this.navigator.clearSegment(this.group.position,player);
          this.marrowStall=stalled?this.marrowStall+dt:0;
          if(this.marrowStall>=.16&&this.game.session.witnessRareDiary("marrow",1,this.group.position,
            "The lunge catches. It takes longer to get moving again.",null)){
            this.marrowCadence.recoverFromStall(this.marrowSignal);
            this.marrowStartPending=false;this.marrowStall=0;
          }
        }else if(marrow)this.marrowStall=0;
        if(marrow&&this.marrowStartPending){
          const dx=this.group.position.x-previousX,dz=this.group.position.z-previousZ;
          if(Math.hypot(dx,dz)>.02){
            this.marrowStartPending=false;
            this.game.session?.emitMarrowBurst?.(this.group.position,dx,dz);
          }
        }
        if(distance<2.1 && this.statusCooldown<=0) {this.setStatus("ENTITY IS NEARBY");this.statusCooldown=2.2;}
      } else {
        this.game.furniture?.ghostContact(this,"hunt");
        this.rareBeamTime=0;
        this.lostSightTime+=dt;
        this.huntSightTime = Math.max(0, this.huntSightTime - dt * this.tuning.huntAccelerationDecay);
        if(this.profileKey==="faceless"&&this.facelessHadSight&&this.lostSightTime>=.18&&this.lostSightTime<=.35&&
           this.game.session?.rareDiaryActive("faceless",0)&&this.game.session.witnessRareDiary(
             "faceless",0,this.group.position,"The pursuer stops dead for a breath.","breath")){
          this.facelessPause=.38;
        }
        if(this.facelessPause>0)this.facelessPause=Math.max(0,this.facelessPause-dt);
        else if(this.lastKnownPosition) this.moveToward(this.lastKnownPosition,this.tuning.huntSpeed+cadence,dt);
        if(this.lostSightTime>=this.tuning.sightGrace) {
          if(this.profileKey==='faceless'&&this.facelessHadSight)
            this.game.session?.emitFacelessShear?.(this.facelessAnchor,this.group.rotation.y);
          this.lostSightTime=0;this.setState("search");
        }
      }
    } else if (this.state === "search") {
      // Finish the non-lethal search and recovery even if the player is seen again.
      if(this.mimicBackstep){
        const r=this.mimicBackstep;r.time-=dt;
        if(this.moveToward(r.point,this.tuning.investigateSpeed,dt)||r.time<=0)this.mimicBackstep=null;
      }else if(this.lastKnownPosition) {
        const destination = this.shelterSearch ?? (this.searchSweepStarted && this.searchSweepTarget
          ? this.searchSweepTarget : this.lastKnownPosition);
        const arrived=this.moveToward(destination,this.tuning.investigateSpeed,dt);
        if(arrived&&this.shelterSearch){
          this.game.session?.witnessRareDiary?.("revenant",0,this.group.position,"Heavy footsteps stop outside the closet.","threshold",true);
          this.shelterSearch=null;
        }
        if(arrived&&this.profileKey==="echo"&&this.searchSweepStarted&&!this.rareSecondSweep&&
           this.game.session?.rareDiaryActive("echo",1)){
          const origin=this.lastKnownPosition, first=this.searchSweepTarget;
          const opposite=origin.clone().sub(first.clone().sub(origin));
          if(this.navigator.clearSegment(origin,opposite)&&this.navigator.clearSegment(first,opposite)&&
             this.game.session.witnessRareDiary("echo",1,this.group.position,"The footsteps turn back and check the other side.")){
            this.searchSweepTarget=opposite;this.rareSecondSweep=true;
          }
        }
        if (!this.searchSweepStarted && this.searchSweepTarget &&
            this.stateTime >= this.tuning.searchSweepDelay &&
            Math.hypot(this.group.position.x - this.lastKnownPosition.x, this.group.position.z - this.lastKnownPosition.z) <= .55) {
          if (!this.navigator.clearSegment(this.lastKnownPosition,this.searchSweepTarget))
            this.searchSweepTarget=this.localSweepTarget(this.lastKnownPosition,this.tuning.searchSweepRadius);
          this.searchSweepStarted = !!this.searchSweepTarget;
        }
      }
      if (this.stateTime >= this.nextWritingCheck && !this.writingActivityEmitted) {
        this.nextWritingCheck = this.stateTime + .35;
        this.writingActivityEmitted = Boolean(this.game.session?.emitWritingActivity?.(this.group.position));
      }
      if(this.stateTime>=this.tuning.searchDuration) this.setState("cooldown");
    } else if (this.state === "cooldown") {
      if (this.moveToward(this.waypoints[this.waypoint],this.tuning.patrolSpeed,dt)) {
        this.waypoint=(this.waypoint+1)%this.waypoints.length;
      }
      if(this.stateTime>=this.tuning.cooldownDuration) {this.lastKnownPosition=null;this.setState("patrol");}
    }

    // Being invisible does not stop the ghost from leaving physical evidence.
    if (this.state !== "manifest") {
      const activityDistance = Math.hypot(this.group.position.x - this.lastActivityPosition.x, this.group.position.z - this.lastActivityPosition.z);
      const movedThisFrame = previousX !== this.group.position.x || previousZ !== this.group.position.z;
      if (this.profileKey !== "pilgrim" && this.profileKey !== "pale" && this.profileKey !== "rattler" && movedThisFrame && activityDistance >= 1.15 && this.activityCooldown <= 0) {
        const disturbance = this.game.session?.emitMovementActivity?.(this.group.position);
        if (disturbance) this.lastActivityPosition.copy(this.group.position);
        // An outdoor or out-of-room movement doesn't spend the opportunity.
        // Check again on real movement rather than skipping a whole hunt stride.
        this.activityCooldown = disturbance || this.game.session?.displaced?.active ? 2.5 : .32;
      }
      if (movedThisFrame) this.game.session?.emitTrailMovement?.(this.group.position);
      if(movedThisFrame&&((this.profileKey==="mourner"&&(this.state==="patrol"||this.state==="investigate"))||
         (this.profileKey==="widow"&&this.state==="patrol")))
        this.game.session?.emitLastRosterMovement?.(this.profileKey,this.group.position);
      if(this.profileKey==="scribe"&&movedThisFrame&&this.state==="patrol")
        this.game.session?.emitScribePass?.(this.group.position);
      if (this.profileKey === "wailer" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitWailMovement?.(this.group.position);
      if (this.profileKey === "drifter" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitRoomDeparture?.(this.group.position);
      if (this.profileKey === "lantern" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitLanternMovement?.(this.group.position);
      if (this.profileKey === "hush" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitHushMovement?.(this.group.position);
      if (this.profileKey === "rattler" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitRattleMovement?.(this.group.position);
      if (this.profileKey === "usher" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitLatchMovement?.(this.group.position);
      if (this.profileKey === "pale" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitSpoolMovement?.(this.group.position);
      if (this.profileKey === "knocker" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitKnockerCall?.(this.group.position);
      if (this.profileKey === "bellman" && movedThisFrame && this.state === "patrol")
        this.game.session?.emitBellmanChime?.(this.group.position);
      if (this.profileKey === "drowned" && movedThisFrame && this.state === "patrol"){
        this.game.session?.emitWasherCondensation?.(this.group.position);
        this.game.session?.followDrownedPatrol?.(this.group.position);
      }
      if (this.profileKey === "ashen" && (this.state === "patrol" || this.state === "investigate"))
        this.game.session?.emitFixtureActivity?.(this.group.position,dt);
      if (this.profileKey === "poltergeist") this.game.session?.emitFoyerRattle?.(this.group.position,dt);
      if (this.profileKey === "seamstress" && this.state !== "hunt" && this.state !== "warning")
        this.game.session?.emitThreadActivity?.(this.group.position,dt);
    }
    if (this.state === "hunt") {
      this.group.position.y = Math.sin(this.stateTime * 7) * 0.055;
      if(this.profileKey==='marrow'){
        const phase=this.marrowCadence.phase;
        // The wind-up is readable even for players with sound off.
        const pitch=phase==='tell'?.17:phase==='burst'?-.22:phase==='recover'?.08:0;
        const height=phase==='tell'?.89:phase==='recover'?.91:1;
        this.group.rotation.x+=(pitch-this.group.rotation.x)*Math.min(1,dt*16);
        this.group.scale.y+=(height-this.group.scale.y)*Math.min(1,dt*14);
      }
      const turn=this.group.rotation.y-previousYaw;
      const angular=Math.atan2(Math.sin(turn),Math.cos(turn))/Math.max(.016,dt);
      const travel=Math.hypot(this.group.position.x-previousX,this.group.position.z-previousZ);
      const parts = this.group.userData.parts;
      parts.robe.material.opacity = 0.94 + Math.sin(this.stateTime * 4) * 0.035;
      parts.aura.material.opacity = 0.1 + Math.sin(this.stateTime * 2.8) * 0.012;
      if(this.profileKey==='faceless'){
        // Keep a legible core throughout the hunt; only the hem thins as its
        // line of sight fails. No whole-screen flicker or map/lighting changes.
        const loss=Math.min(1,this.lostSightTime/this.tuning.sightGrace);
        parts.robe.material.opacity=.89-.22*loss;
        parts.robe.material.color.setHex(this.group.userData.silhouettes[this.appearance.id].color).multiplyScalar(1-.32*loss);
        parts.aura.material.opacity=.10+.10*loss;
        this.group.rotation.x=.09*Math.sin(this.stateTime*7)*(loss+.24);
      }
      this.updateGhostVisuals(dt,travel/Math.max(.016,dt),angular);
    }
  }

  updateGhostVisuals(dt=.05, speed=1.65, yawRate=0){
    const {armRig,robe}=this.group.userData.parts;
    const t=this.stateTime, ghost=this.group, look=this.appearance, torso=ghost.userData.torso;
    const hunting=this.state==="hunt";
    const f=this.footContacts,style=look.motion.pose;
    const contacts=hunting?f.advance(dt,ghost.position.x,ghost.position.z,ghost.rotation.y,speed,yawRate,look.motion.gait):f.feet;
    if(hunting)this.chaseMotion.advance(dt,speed,yawRate,f,style);
    else this.chaseMotion.reset();
    const p=this.chaseMotion.pose(look.id,t,f);
    p.rise=f.rise;p.brake=f.brake;
    const hipDrop=p.impact*.095*style.bob;
    const hitch=p.impact*style.accent*(f.support===0?-1:1);
    torso.position.set(p.weightShift*.071*style.sway-p.bank*.13,f.rise*style.bob-hipDrop-f.brake*.115-ghost.position.y/ghost.scale.y,p.brake*.20-f.drive*.09);
    torso.rotation.set(-.052+style.lean-f.ease*.118-f.drive*.24+f.brake*.31+p.impact*.055,
      p.bank*.55+p.twist*style.twist+hitch,p.weightShift*.06*style.sway-p.bank*.91-.036*f.ease+style.roll+hitch*.55);
    p.rise=p.rise*style.bob-hipDrop;
    // Pin the shoulders to the body. Hem and coat share a pose and deform
    // together below the belt instead of rolling like two solid shells.
    robe.rotation.set(0,0,0);
    const hem=ghost.userData.frayedHems,coat=ghost.userData.coatMotion;
    hem.rotation.copy(robe.rotation);
    hem.scale.copy(robe.scale);
    hem.position.copy(robe.position);
    if(hunting)coat.advance(dt,speed,yawRate,f);
    // A braced head reads as a stare even as the shoulders twist. The
    // fitted mask and hood move together from the base of the neck.
    ghost.userData.neck.rotation.set(-torso.rotation.x*style.headLock-.080+style.chin+p.breath*.19,
      p.headTurn-torso.rotation.y*.89, p.headTilt-torso.rotation.z*style.headLock);
    armRig.forEach((joint,i)=>{
      const side=i===0?-1:1,guard=i===0;
      const swing=side*p.swing;
      // Positive hinge angle flexes forward (actor forward is local -Z).
      // Move the shoulder past neutral on the backswing, not the elbow.
      joint.shoulder.rotation.set(swing*(guard?.42:.68)*style.arm-.12-(guard?.16*f.ease*style.guard:0)-f.drive*.13+hitch*side,
        side*(guard?.11*f.ease:0),side*(.23+.064*f.ease+.04*p.impact)+p.bank*.17);
      joint.elbow.rotation.set(.21+.54*Math.max(0,swing)+(guard?.51*f.ease*style.guard:.10*f.ease)+f.drive*.14+f.brake*.15,0,-side*.10);
      joint.hand.position.z=-.011;
      joint.hand.rotation.set(-.07-swing*.07-(guard?.13*f.ease:0)+style.wrist,side*.07,-side*.06);
    });
    if(hunting){
      const hipY=torso.position.y;
      poseSignature(look.id,torso,ghost.userData.neck,armRig,f,p);
      poseAfterbeat(look.id,torso,ghost.userData.neck,armRig,f,this.chaseMotion.stillFor,p);
      this.intruderTurn.advance(dt,speed,yawRate);
      poseIntruderTurn(look.id,this.intruderTurn,torso,ghost.userData.neck,armRig,
        ghost.userData.intruderKit.faces[look.id],f);
      poseIntruderArrival(look.id,t,torso,ghost.userData.neck,armRig);
      poseIntruderPursuit(look.id,torso,ghost.userData.neck,armRig,f,p,t,this.bridgeContacts);
      if(look.id!=='heavy')p.rise+=torso.position.y-hipY;
      else {
        p.rise+=.14;
        const yaw=ghost.rotation.y,offset=.62,reach=this.bridgeContacts.advance(dt,
          ghost.position.x+Math.sin(yaw)*offset,ghost.position.z+Math.cos(yaw)*offset,yaw,speed,yawRate,
          {cadence:.91,span:.82,lift:.60,stance:1.40,limp:-.10,rise:1});
        placeBridgeHands(ghost,reach);
      }
      if(['small','stoop','night-porter','drifter','groundskeeper'].includes(look.id))holdLowHands(ghost,look.id);
      placeGhostFeet(ghost,contacts,look,p);
      pressFloorSleeves(armRig);
    }
    poseBlackthornHair(ghost.userData.intruderKit.faces[look.id],dt,speed,yawRate,f.brake,hunting);
    this.group.userData.entranceFX.visible=false;
    this.group.userData.air.visible=false;
  }

  reset() {
    this.chaseMotion.reset();this.footContacts.reset();this.bridgeContacts.reset();this.intruderTurn.reset();this.group.userData.coatMotion.reset();
    this.boundPause=0;this.widowRecoil=null;this.mimicBackstep=null;this.driftDiversion=null;
    this.watcherLookTime=0;this.watcherSide=null;this.watcherRarePace=0;this.lanternRareHold=0;this.graveDetour=null;this.marrowCadence.reset();this.marrowStartPending=false;this.marrowHadSight=false;this.marrowStall=0;this.facelessHadSight=false;this.facelessPause=0;
    this.state = "manifest"; this.stateTime = 0; this.entryGraceTime = 0; this.ashenOpeningTime = 0; this.bellmanOpeningTime = 0; this.knockerApproachTime = 0; this.paleApproachTime = 0; this.graveOpeningTime = 0; this.usherOpeningTime = 0; this.watcherOpeningTime = 0; this.watcherStride = 0; this.propOpeningTime = 0; this.hushOpeningTime = 0; this.lanternOpeningTime = 0; this.driftOpeningTime = 0; this.wailOpeningTime = 0; this.waypoint = 0;
    this.whisperCooldown = 0; this.lurkerRetreat = null; this.lurkerHold=0; this.lurkerRetreatLimit=0; this.lurkerRetry=0; this.lurkerBurst=0; this.drownedApproachTime = 0; this.drownedWasWet=false; this.drownedStumble=0;
    this.pilgrimStop = 0; this.pilgrimStride = 0; this.pilgrimDetourWait=0;
    this.noiseTarget = null; this.noiseSource=null; this.rareQuietTime=0; this.rareEchoPhase=0; this.rareSecondSweep=false;this.shelterSearch=null;this.rareBeamTime=0; this.noiseTimer = 0; this.lostSightTime = 0; this.statusCooldown = 0;
    this.lastKnownPosition = null;
    this.huntSightTime = 0; this.hasHunted = false; this.warningRange = 0; this.warningRetry = 0; this.investigateReached = false;
    this.searchSweepStarted = false; this.searchSweepTarget = null; this.activityCooldown = 0; this.writingActivityEmitted = false; this.group.scale.set(this.appearance.width, 1, 1); this.path = []; this.pathTarget = null; this.pathTimer = 0; this.pathDoorOpen = false;
    const indicator = document.querySelector("#hud-status"); if (indicator) indicator.dataset.threat = "manifest";
    this.group.rotation.x=0;this.group.position.copy(this.waypoints[0]); this.lastActivityPosition.copy(this.group.position); this.group.visible = false;
    this.setStatus("SYSTEM ONLINE");
  }

  dispose() {
    this.game.scene.remove(this.group);
    this.group.traverse(object => {
      if (!object.isMesh&&!object.isPoints) return;
      object.geometry.dispose();
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
      else object.material.dispose();
    });
  }
}
