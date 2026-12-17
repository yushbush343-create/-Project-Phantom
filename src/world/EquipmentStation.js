import * as THREE from 'three';
import { batchDecor } from './BatchDecor.js';
import { addEquipmentConstruction, addEquipmentStructure, equipmentFinish, makeEquipmentFaceplate } from './EquipmentArt.js';

const SHELF_TOP=.415;
const C = { wood:0x554638, woodDark:0x302b25, metal:0x343b3a, rust:0x76513d, paper:0xb8aa8c, label:0xd2c6a8, amber:0xd39a4f, green:0x8ac59b, glass:0x9dc7d4, black:0x151c1c, leather:0x51483b };

export const EQUIPMENT_BAYS = Object.freeze([
 {id:'emf-reader',label:'EMF READER',wall:'instruments',starter:true,x:-4.25,y:2.02},
 {id:'uv-light',label:'UV LIGHT',wall:'instruments',starter:true,x:-2.65,y:2.02},
 {id:'thermometer',label:'THERMOMETER',wall:'instruments',starter:true,x:-1.05,y:2.02},
 {id:'motion-sensor',label:'MOTION SENSOR',wall:'instruments',starter:true,x:-3.45,y:.94},
 {id:'spirit-box',label:'SPIRIT BOX',wall:'instruments',starter:true,x:-1.85,y:.94},
 {id:'flashlight',label:'FLASHLIGHT',wall:'recording',starter:true,x:.85,y:2.02},
 {id:'laser-projector',label:'LASER PROJECTOR',wall:'recording',starter:true,x:2.05,y:2.02},
 {id:'writing-book',label:'SPIRIT WRITING BOOK',wall:'recording',starter:true,x:3.25,y:2.02},
 {id:'video-camera',label:'VIDEO CAMERA',wall:'recording',starter:true,x:4.45,y:2.02},
 {id:'rf-detector',label:'RF DETECTOR',wall:'recording',starter:false,x:1.45,y:.94},
 {id:'residue-sampler',label:'RESIDUE SAMPLER',wall:'recording',starter:false,x:2.65,y:.94},
 {id:'backpack',label:'BACKPACK',wall:'recording',starter:false,x:3.85,y:.94}
]);

const mat=(color,roughness=.88,metalness=.08,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;}
function cylinder(parent,rt,rb,height,material,x,y,z,rotation=[Math.PI/2,0,0],segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,height,segments),material);m.position.set(x,y,z);m.rotation.set(...rotation);parent.add(m);return m;}
function labelTexture(text, highlighted=false){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
 const ctx=canvas.getContext('2d'),outer=highlighted?'#a77d47':'#a29477';
 ctx.fillStyle=outer;ctx.fillRect(0,0,512,128);
 ctx.fillStyle=highlighted?'#edcd8d':'#2a2928';ctx.fillRect(7,7,498,114);
 if(!highlighted){
  ctx.fillStyle='#8c9c83';ctx.fillRect(19,22,9,84);
  ctx.fillStyle='#3f423c';ctx.fillRect(38,99,442,3);
  for(const x of [20,482]){ctx.fillStyle='#706751';ctx.fillRect(x,11,8,7);}
 }
 ctx.fillStyle=highlighted?'#24190f':'#e0d4ad';
 ctx.font=highlighted?'bold 51px sans-serif':'bold 47px sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,highlighted?256:265,61,highlighted?475:445);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function buildTool(p,id,m){
 const b=(w,h,d,ma,x,y,z)=>box(p,w,h,d,ma,x,y,z);
 if(['emf-reader','thermometer','rf-detector'].includes(id)){
  b(.3,.54,.16,m.dark,0,.52,0);b(.23,.17,.018,m.glass,0,.62,.091);b(.19,.035,.018,m.metal,0,.37,.091);
  for(let i=0;i<(id==='emf-reader'?5:3);i++){const led=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:id==='thermometer'?0x83c9e5:i>2?C.amber:C.green}));led.position.set(-.12+i*.06,.76,.08);p.add(led);}
  if(id==='rf-detector'){cylinder(p,.012,.018,.5,m.metal,.12,.92,0,[0,0,-.12],8);b(.08,.06,.05,m.amber,.12,.29,.02);}
  if(id==='thermometer')b(.12,.045,.02,m.amber,0,.29,.09);
 }else if(id==='uv-light'){
  cylinder(p,.105,.13,.65,m.metal,0,.55,0);cylinder(p,.14,.14,.11,m.accent,0,.55,.33);cylinder(p,.085,.085,.015,new THREE.MeshBasicMaterial({color:0x9c83d7}),0,.55,.39);
 }else if(id==='motion-sensor'){
  cylinder(p,.2,.2,.2,m.dark,0,.56,0);cylinder(p,.13,.13,.025,m.glass,0,.56,.115);b(.32,.06,.2,m.metal,0,.39,0);
 }else if(id==='spirit-box'){
  b(.5,.34,.28,m.dark,0,.5,0);b(.24,.11,.02,m.glass,0,.57,.151);
  for(let i=0;i<5;i++)cylinder(p,.018,.018,.035,m.metal,-.16+i*.08,.38,.16,[Math.PI/2,0,0],8);
  cylinder(p,.012,.012,.4,m.metal,.2,.83,-.04,[0,0,-.12],8);
 }else if(id==='laser-projector'){
  b(.42,.32,.32,m.dark,0,.5,0);cylinder(p,.12,.12,.04,m.glass,0,.56,.18);b(.12,.07,.025,m.green,0,.72,.17);
 }else if(id==='writing-book'){
  b(.48,.1,.56,m.leather,0,.48,0);b(.42,.035,.5,m.paper,0,.55,.02);b(.035,.12,.56,m.dark,-.2,.5,0);
  for(let i=0;i<4;i++)b(.28,.008,.012,m.metal,.015,.575,-.14+i*.09);
 }else if(id==='video-camera'){
  b(.48,.32,.34,m.dark,0,.5,0);b(.22,.15,.025,m.glass,0,.56,.185);cylinder(p,.11,.11,.15,m.metal,0,.5,.25);cylinder(p,.075,.075,.018,new THREE.MeshBasicMaterial({color:0x8bbbd0}),0,.5,.33);b(.18,.08,.2,m.metal,.18,.72,-.04);
 }else if(id==='residue-sampler'){
  cylinder(p,.09,.09,.48,m.glass,0,.56,0,[0,0,0],10);cylinder(p,.105,.105,.09,m.amber,0,.84,0,[0,0,0],10);cylinder(p,.07,.07,.035,m.dark,0,.29,0,[0,0,0],10);b(.3,.06,.2,m.metal,0,.29,0);
 }else if(id==='backpack'){
  b(.48,.56,.28,m.leather,0,.57,0);b(.36,.22,.045,m.dark,0,.43,.16);b(.4,.08,.05,m.accent,0,.82,.16);
  for(const x of [-.19,.19])b(.06,.45,.07,m.metal,x,.55,-.16);b(.1,.08,.035,m.amber,0,.59,.19);
 }
}
const WALL_LAYOUT=Object.freeze({instruments:{x:-6.15,z:8.1,rotation:Math.PI/2,center:-2.65},recording:{x:6.15,z:8.1,rotation:-Math.PI/2,center:2.65}});
function transformBayPosition(bay,localZ=0){const layout=WALL_LAYOUT[bay.wall],localX=bay.x-layout.center,c=Math.cos(layout.rotation),s=Math.sin(layout.rotation);return {x:layout.x+c*localX+s*localZ,z:layout.z-s*localX+c*localZ,rotation:layout.rotation};}
function makePickup(bay,houseGroup,flashlightPickup,m){
 const pickup=bay.id==='flashlight'?flashlightPickup:new THREE.Group();
 pickup.name='EquipmentPickup-'+bay.id;const pickupPosition=transformBayPosition(bay,.62);pickup.position.set(pickupPosition.x,bay.y-.52,pickupPosition.z);pickup.rotation.y=pickupPosition.rotation;
 pickup.userData={interactionType:'equipment',itemId:bay.id,specialist:!bay.starter,stationBay:bay.wall,spawnPosition:pickup.position.clone()};
 const finish=equipmentFinish(bay.id,m);
 const target=bay.id==='flashlight'
  ?pickup.children.find(child=>child.geometry?.type==='SphereGeometry')
  :new THREE.Mesh(new THREE.SphereGeometry(.46,8,6),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 if(target){
  target.position.set(0,bay.id==='flashlight'?.86:.92,.02);pickup.add(target);
 }
 if(bay.id==='flashlight')for(const old of [...pickup.children])if(old!==target)pickup.remove(old);
 const model=new THREE.Group();model.name='PickupToolModel';pickup.add(model);
 if(bay.id!=='flashlight')buildTool(model,bay.id,finish);
 const device=pickup.getObjectByName('PickupToolModel');
 const decorative=(mesh)=>{mesh.raycast=()=>{};return mesh;};
 const modeler={m:finish,box:(...args)=>decorative(box(device,...args)),cylinder:(...args)=>decorative(cylinder(device,...args))};
 addEquipmentStructure(bay.id,modeler);
 addEquipmentConstruction(bay.id,modeler);
 const mark=makeEquipmentFaceplate(bay.id);if(mark)device.add(mark);
 // This small per-item batch preserves the separate pickup proxy and keeps
 // the exact same source silhouette in hand after cloning.
 pickup.updateWorldMatrix(true,true);
 const nativeBottom=(new THREE.Box3().setFromObject(device,true).min.y-pickup.getWorldPosition(new THREE.Vector3()).y)
  /pickup.getWorldScale(new THREE.Vector3()).y;
 device.position.y=SHELF_TOP-nativeBottom;
 pickup.userData.rackModelY=device.position.y;
 pickup.userData.rackTargetY=target?.position.y;
 if(target)target.name="EquipmentPickupTarget";
 batchDecor(device);
 houseGroup.add(pickup);
 return pickup;
}

export function createEquipmentStation({houseGroup,flashlightPickup}){
 if(!houseGroup?.isObject3D||!flashlightPickup?.isObject3D)throw new TypeError('Equipment station requires the house group and existing flashlight pickup.');
 const group=new THREE.Group();group.name='EquipmentWallStation';houseGroup.add(group);
 const m={
  wood:mat(C.wood,1),woodDark:mat(C.woodDark,1),metal:mat(C.metal,.72,.32),rust:mat(C.rust,.94,.12),
  shelf:mat(C.woodDark,.98),dark:mat(C.black,.7,.22),glass:mat(C.glass,.25,.18),
  amber:mat(C.amber,.42,.18,{emissive:0x30200c}),green:mat(C.green,.5,.12,{emissive:0x17351f}),
  leather:mat(C.leather,.96),paper:mat(C.paper,1),accent:mat(0x6f807b,.76,.24)
 };
 for(const [name,layout] of Object.entries(WALL_LAYOUT)){
  const wall=new THREE.Group();wall.name='EquipmentWall-'+name;wall.position.set(layout.x,0,layout.z);wall.rotation.y=layout.rotation;group.add(wall);
  box(wall,5.15,2.78,.2,m.wood,0,1.42,0);
  for(let i=0;i<5;i++){const x=-2.05+i*1.025;box(wall,1,2.7,.025,m.woodDark,x,1.42,.115);box(wall,.92,2.61,.018,m.wood,x,1.42,.132);}
  for(const y of [.1,2.74])box(wall,5.25,.08,.26,m.metal,0,y,.08);
  for(const x of [-2.52,2.52])box(wall,.08,2.72,.26,m.metal,x,1.42,.08);
  for(let x=-2.28;x<=2.29;x+=.76)for(const y of [.22,2.62]){const screw=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.018,8),m.rust);screw.position.set(x,y,.225);screw.rotation.x=Math.PI/2;wall.add(screw);}
  const plate=box(wall,2.4,.24,.045,m.metal,0,2.96,.14);plate.name=name==='instruments'?'INVESTIGATION INSTRUMENTS':'RECORDING & SPECIALIST';
  for(let i=0;i<4;i++){const led=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:i===0?C.amber:C.green}));led.position.set(-1.05+i*.7,2.96,.19);wall.add(led);}
 }
 const mountSet=new THREE.Group();mountSet.name='FixedEquipmentShelves';group.add(mountSet);
 const pickups=EQUIPMENT_BAYS.map(bay=>{
  const pickup=makePickup(bay,houseGroup,flashlightPickup,m);
  const mount=new THREE.Group();mount.position.copy(pickup.position);mount.rotation.y=pickup.rotation.y;mountSet.add(mount);
  box(mount,.79,.072,.92,m.shelf,0,SHELF_TOP-.036,-.065);
  for(const x of [-.28,.28])box(mount,.063,.19,.66,m.metal,x,SHELF_TOP-.139,-.22);
  const texture=labelTexture(bay.label);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.72,.174),new THREE.MeshBasicMaterial({color:C.label,...(texture ? {map:texture} : {})}));
  const platePosition=transformBayPosition(bay,.78);plate.position.set(platePosition.x,bay.y-.31,platePosition.z);plate.rotation.y=platePosition.rotation;houseGroup.add(plate);pickup.userData.labelPlate=plate;
  const number=new THREE.Mesh(new THREE.BoxGeometry(.16,.12,.035),m.metal);const numberPosition=transformBayPosition({...bay,x:bay.x-.28},.79);number.position.set(numberPosition.x,bay.y-.435,numberPosition.z);number.rotation.y=numberPosition.rotation;number.name='Bay-'+String(EQUIPMENT_BAYS.indexOf(bay)+1).padStart(2,'0');houseGroup.add(number);
  const pip=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:bay.starter?C.green:C.amber}));const pipPosition=transformBayPosition({...bay,x:bay.x+.3},.8);pip.position.set(pipPosition.x,bay.y-.31,pipPosition.z);houseGroup.add(pip);
  return pickup;
 });
 batchDecor(mountSet);
 const flashlight=pickups.find(p=>p.userData.itemId==='flashlight');
 const routeMarker=new THREE.Group();routeMarker.name='FlashlightGuide';houseGroup.add(routeMarker);
 routeMarker.position.copy(flashlight.position);routeMarker.position.y+=1.02;routeMarker.rotation.y=flashlight.rotation.y;
 const guideMap=labelTexture('FLASHLIGHT');
 const guideMat=new THREE.MeshBasicMaterial({color:0xe8b671,side:THREE.DoubleSide,...(guideMap?{map:guideMap}:{})});
 box(routeMarker,1.18,.30,.075,m.woodDark,0,0,0);
 const guide=new THREE.Mesh(new THREE.PlaneGeometry(1.10,.24),guideMat);guide.position.z=.047;routeMarker.add(guide);
 const pipMat=new THREE.MeshBasicMaterial({color:0xf0b85d});
 for(const x of [-.63,.63])box(routeMarker,.055,.22,.06,pipMat,x,0,.02);
 // A reflective direction plate bolted to the existing right porch post.
 // It faces the approach; the equipment wall itself faces across the yard.
 const wayfinder=new THREE.Group();wayfinder.name='FieldRackWayfinder';
 wayfinder.position.set(1.75,1.49,6.93);houseGroup.add(wayfinder);
 box(wayfinder,1.16,.32,.045,m.woodDark,0,0,0);
 const wayfinderMap=labelTexture('FIELD RACK  →',true);
 const wayfinderFace=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.28),
  new THREE.MeshBasicMaterial({color:wayfinderMap?0xffffff:0xeac78a,map:wayfinderMap,toneMapped:false}));
 wayfinderFace.position.z=.025;wayfinder.add(wayfinderFace);
 for(const x of [-.49,.49])box(wayfinder,.018,.018,.012,m.metal,x,0,.028);
 const colliders=[[-6.29,-6.01,5.42,10.78],[6.01,6.29,5.42,10.78]];
 function setRunPurchases(runPurchases=[]){
  const purchased=new Set(Array.isArray(runPurchases)?runPurchases:[]);
  for(const pickup of pickups){const bay=EQUIPMENT_BAYS.find(item=>item.id===pickup.userData.itemId);pickup.visible=Boolean(bay?.starter||purchased.has(bay?.id));pickup.position.copy(pickup.userData.spawnPosition);
    const model=pickup.getObjectByName("PickupToolModel");model.position.y=pickup.userData.rackModelY;
    const target=pickup.getObjectByName("EquipmentPickupTarget");if(target)target.position.y=pickup.userData.rackTargetY;if(pickup.userData.labelPlate)pickup.userData.labelPlate.visible=pickup.visible;}
 }
 setRunPurchases([]);
 function placeOnFloor(pickup,x,height,z){
  const device=pickup.getObjectByName("PickupToolModel");
  pickup.position.set(x,height+.002,z);
  device.position.y=pickup.userData.rackModelY-SHELF_TOP;
  const target=pickup.getObjectByName("EquipmentPickupTarget");if(target)target.position.y=.26;
  pickup.visible=true;
 }
 return {group,pickups,setRunPurchases,placeOnFloor,colliders,routeMarker};
}
