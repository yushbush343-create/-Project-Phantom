import * as THREE from 'three';

const up=new THREE.Vector3(0,1,0),forward=new THREE.Vector3(0,0,-1);
const sleeve=new THREE.CylinderGeometry(.118,.088,1,7);
const fore=new THREE.CylinderGeometry(.099,.064,1,7);
const elbowCloth=new THREE.SphereGeometry(.096,7,5);
const cuffBand=new THREE.CylinderGeometry(.069,.064,.074,7);
const bootBody=new THREE.BoxGeometry(.133,.091,.294);
const bootSole=new THREE.BoxGeometry(.145,.026,.304);
const shinBody=new THREE.CylinderGeometry(.077,.055,1,7);
const thighBody=new THREE.CylinderGeometry(.118,.076,1,7);
const palmBody=new THREE.CapsuleGeometry(.039,.072,2,5);
const digitBody=new THREE.CylinderGeometry(.012,.009,.049,5);
const digitTip=new THREE.CylinderGeometry(.009,.005,.041,5);
const thumbBody=new THREE.CapsuleGeometry(.012,.037,1,5);
function mesh(g,m,x=0,y=0,z=0){const p=new THREE.Mesh(g,m);p.position.set(x,y,z);return p;}

export function articulatedArm(side,material,bone){
 const shoulder=mesh(sleeve,material,side*.42,1.19,0);
 // Upper mesh centered down the shoulder pivot; the elbow has a separate
 // joint so the wrist does not swing like a single rigid bar.
 shoulder.geometry=sleeve.clone().translate(0,-.5,0).scale(1,.42,1);
 const elbow=new THREE.Group();elbow.position.y=-.402;shoulder.add(elbow);
 elbow.add(mesh(elbowCloth,material));
 const lower=mesh(fore,material,0,-.169,0);lower.scale.y=.358;elbow.add(lower);
 elbow.add(mesh(cuffBand,material,0,-.337,0));
 const hand=new THREE.Group();hand.position.set(0,-.375,-.011);elbow.add(hand);
 hand.add(mesh(palmBody,bone,0,-.026,0));
 const digits=[],tips=[];
 for(let j=0;j<4;j++){
  const finger=new THREE.Group();finger.position.set(side*(j-1.5)*.021,-.062+Math.abs(j-1.5)*.004,-.012);
  finger.rotation.z=side*(j-1.5)*.071;finger.rotation.x=.51;hand.add(finger);digits.push(finger);
  finger.add(mesh(digitBody,bone,0,-.021,0));
  const hinge=new THREE.Group();hinge.position.y=-.042;hinge.add(mesh(digitTip,bone,0,-.018,0));
  finger.add(hinge);tips.push(hinge);
 }
 const thumb=mesh(thumbBody,bone,-side*.038,-.031,-.016);
 thumb.rotation.z=-side*.67;thumb.rotation.x=.49;hand.add(thumb);
 const rag=mesh(cuffBand,material,0,-.312,.006);elbow.add(rag);
 const skin=new THREE.MeshStandardMaterial({color:0x766c60,roughness:.94,emissive:0x211c18,emissiveIntensity:.10});
 const wooden=new THREE.MeshStandardMaterial({color:0x564d40,roughness:.96,emissive:0x211c18,emissiveIntensity:.10});
 const tube=new THREE.CylinderGeometry(.034,.028,1,6), elbowCap=new THREE.SphereGeometry(.052,7,4);
 const bars=new THREE.Group();elbow.add(bars);bars.visible=false;
 for(const x of [-.033,.031]){
  const rod=mesh(tube,wooden,x,-.163,0);rod.scale.y=.305;bars.add(rod);
 }
 bars.add(mesh(elbowCap,skin),mesh(elbowCap,wooden,0,-.318,0));
 const bands=[];
 for(const y of [-.07,-.219,-.305]){
  const ring=mesh(cuffBand,wooden,0,y,0);ring.scale.set(.83,.22,.83);bars.add(ring);bands.push(ring);
 }
 return {shoulder,elbow,hand,digits,tips,thumb,rag,lower,bars,bands,skin,wooden};
}

function makeLeg(ghost,material,leather,sole){
 const upper=mesh(thighBody,material), lower=mesh(shinBody,material);
 const foot=new THREE.Group();
 foot.add(mesh(bootBody,leather,0,-.013,-.077),mesh(bootSole,sole,0,-.061,-.079));
 ghost.add(upper,lower,foot);
 return {upper,lower,foot,ankle:new THREE.Vector3(),hip:new THREE.Vector3(),knee:new THREE.Vector3(),
  axis:new THREE.Vector3(),bend:new THREE.Vector3(),scratch:new THREE.Vector3(),
  rot:new THREE.Quaternion()};
}

export function installGhostLimbs(ghost){
 const material=new THREE.MeshStandardMaterial({color:0x373d31,roughness:.97,vertexColors:true,emissive:0x261f15,emissiveIntensity:.12});
 const sole=new THREE.MeshStandardMaterial({color:0x342c26,roughness:.95,emissive:0x261f15,emissiveIntensity:.12});
 const leather=new THREE.MeshStandardMaterial({color:0x53483c,roughness:.90,side:THREE.DoubleSide,vertexColors:true,emissive:0x262018,emissiveIntensity:.12});
 ghost.userData.walkRig={legs:[makeLeg(ghost,material,leather,sole),makeLeg(ghost,material,leather,sole)],
  material,leather,inverse:new THREE.Matrix4(),rotation:new THREE.Quaternion(),yaw:new THREE.Quaternion()};
}
function bone(mesh,a,b,delta){
 delta.copy(a).sub(b);const length=delta.length();
 mesh.position.copy(a).add(b).multiplyScalar(.5);
 mesh.scale.y=length;
 mesh.quaternion.setFromUnitVectors(up,delta.divideScalar(Math.max(length,.001)));
}

// Fit the *sole*, not the ankle pivot, to the floor. The two boot meshes
// have a toe offset, so a tilted swinging boot can otherwise cross the floor
// even while its pivot is above it.
const bootBounds=[
 {x:.0665,y:-.013,z:-.077,hy:.0455,hz:.147},
 {x:.0725,y:-.061,z:-.079,hy:.013,hz:.152}
];
function soleClearance(foot){
 foot.updateWorldMatrix(false,false);
 const e=foot.matrixWorld.elements;
 let bottom=Infinity;
 for(const b of bootBounds){
  bottom=Math.min(bottom,e[13]+b.y*e[5]+b.z*e[9]-Math.abs(e[1])*b.x-Math.abs(e[5])*b.hy-Math.abs(e[9])*b.hz);
 }
 return Math.max(0,.001-bottom);
}

export function placeGhostFeet(ghost,contacts,look,pose){
 const rig=ghost.userData.walkRig;
 const build=look.motion.body;
 const living=look.id!=='rainwatch';
 ghost.updateWorldMatrix(true,false);
 rig.inverse.copy(ghost.matrixWorld).invert();
 ghost.getWorldQuaternion(rig.rotation).invert();
 for(let i=0;i<2;i++){
  const leg=rig.legs[i],f=contacts[i],side=i===0?-1:1;
  leg.upper.visible=leg.lower.visible=leg.foot.visible=living;
  if(!living)continue;
  leg.ankle.set(f.x,f.y,f.z).applyMatrix4(rig.inverse);
  leg.foot.scale.x=1+(build.legs-1)*.50;
  leg.foot.position.copy(leg.ankle);
  rig.yaw.setFromAxisAngle(up,f.yaw);
  leg.foot.quaternion.copy(rig.rotation).multiply(rig.yaw);
  if(f.t<1)leg.foot.rotateX(-Math.sin(f.t*Math.PI*2)*.29);
  const lift=soleClearance(leg.foot);
  if(lift>0){
   leg.ankle.set(f.x,f.y+lift,f.z).applyMatrix4(rig.inverse);
   leg.foot.position.copy(leg.ankle);
  }
  leg.hip.set(side*.144*build.hips+pose.weightShift*.027,.733*look.height*build.chest+pose.rise,.008+pose.brake*.035);
  const dx=leg.axis.copy(leg.ankle).sub(leg.hip),length=dx.length();
  dx.divideScalar(Math.max(length,.0001));
  leg.bend.copy(forward).addScaledVector(dx,-forward.dot(dx)).normalize();
  const intended=.405*look.height*build.chest;
  const bend=Math.sqrt(Math.max(.001,intended*intended-length*length*.25));
  leg.knee.copy(leg.hip).add(leg.ankle).multiplyScalar(.5).addScaledVector(leg.bend,bend);
  bone(leg.upper,leg.hip,leg.knee,leg.scratch);bone(leg.lower,leg.knee,leg.ankle,leg.scratch);
  leg.upper.scale.x=leg.upper.scale.z=build.legs;
  leg.lower.scale.x=leg.lower.scale.z=build.legs;
 }
}

const down=new THREE.Vector3(0,-1,0);
const handTarget=new THREE.Vector3(),line=new THREE.Vector3(),bendDir=new THREE.Vector3(),elbowAt=new THREE.Vector3();
const invUpper=new THREE.Quaternion();
const palmBasis=new THREE.Matrix4(), palmY=new THREE.Vector3(), palmZ=new THREE.Vector3(0,-1,0),palmX=new THREE.Vector3();
const aimPalm=new THREE.Quaternion(),invWristParent=new THREE.Quaternion();
const beforeShoulder=new THREE.Quaternion(),beforeElbow=new THREE.Quaternion(),beforePalm=new THREE.Quaternion();
function palmAlongFloor(hand,yaw){
 // Fingers are drawn down the local -Y. Keep that axis horizontal for
 // hands in contact and face the curled knuckles away from the floor.
 palmY.set(Math.sin(yaw),0,Math.cos(yaw));
 palmX.crossVectors(palmY,palmZ);
 aimPalm.setFromRotationMatrix(palmBasis.makeBasis(palmX,palmY,palmZ));
 hand.parent.getWorldQuaternion(invWristParent).invert();
 hand.quaternion.copy(invWristParent).multiply(aimPalm);
}
function aimArm(torso,joint,target,side,uniform){
 const {shoulder,elbow,hand}=joint;
 torso.worldToLocal(target);
 if(uniform)shoulder.scale.setScalar(1.38);
 hand.position.z=0;
 line.copy(target).sub(shoulder.position);
 const upper=.402*shoulder.scale.y,lower=.375*shoulder.scale.y;
 const dist=Math.min(upper+lower-.006,Math.max(.10,line.length()));
 line.normalize();
 const along=(upper*upper+dist*dist-lower*lower)/(2*dist);
 bendDir.set(side,.19,0).addScaledVector(line,-bendDir.dot(line)).normalize();
 elbowAt.copy(shoulder.position).addScaledVector(line,along).addScaledVector(bendDir,Math.sqrt(Math.max(0,upper*upper-along*along)));
 shoulder.quaternion.setFromUnitVectors(down,bendDir.copy(elbowAt).sub(shoulder.position).normalize());
 invUpper.copy(shoulder.quaternion).invert();
 bendDir.copy(shoulder.position).addScaledVector(line,dist).sub(elbowAt).applyQuaternion(invUpper).normalize();
 elbow.quaternion.setFromUnitVectors(down,bendDir);
 hand.rotation.set(.49,side*.15,side*.09);
}
export function placeBridgeHands(ghost,contacts){
 const torso=ghost.userData.torso;
 ghost.updateWorldMatrix(true,true);
 for(let i=0;i<2;i++){
  const joint=ghost.userData.parts.armRig[i],f=contacts[i],side=i===0?-1:1;
  aimArm(torso,joint,handTarget.set(f.x,f.y+.060,f.z),side,true);
  palmAlongFloor(joint.hand,f.yaw);
 }
}
export function holdLowHands(ghost,id){
 const torso=ghost.userData.torso,mourner=id==='night-porter';
 ghost.updateWorldMatrix(true,true);
 for(let i=0;i<2;i++){
  const joint=ghost.userData.parts.armRig[i],side=i===0?-1:1;
  if(mourner){
   handTarget.set(side*.047,.775,-.315).applyMatrix4(torso.matrixWorld);
   aimArm(torso,joint,handTarget,side,false);
   continue;
  }
  joint.hand.getWorldPosition(handTarget);
  const contactHeight=.182, freeHeight=.275, wristHeight=handTarget.y;
  if(wristHeight>=freeHeight)continue;
  const t=Math.min(1,Math.max(0,(freeHeight-wristHeight)/(freeHeight-contactHeight)));
  const weight=t*t*(3-2*t);
  const offset=joint.hand.position.z;
  beforeShoulder.copy(joint.shoulder.quaternion);
  beforeElbow.copy(joint.elbow.quaternion);
  beforePalm.copy(joint.hand.quaternion);
  handTarget.y=Math.max(wristHeight,contactHeight);
  aimArm(torso,joint,handTarget,side,false);
  palmAlongFloor(joint.hand,ghost.rotation.y);
  joint.shoulder.quaternion.slerp(beforeShoulder,1-weight);
  joint.elbow.quaternion.slerp(beforeElbow,1-weight);
  joint.hand.quaternion.slerp(beforePalm,1-weight);
  joint.hand.position.z=offset*(1-weight);
 }
}
