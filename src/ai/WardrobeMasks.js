import * as THREE from 'three';
import {batchDecor} from '../world/BatchDecor.js';

const colors={oil:0x211d18,cloth:0x53412e,brass:0x756343,rust:0x633e30,
 green:0x4f5139,gray:0x4d5255,slate:0x262c31,ceramic:0x918473,glass:0x181a17};
const m=Object.fromEntries(Object.entries(colors).map(([name,color])=>[name,new THREE.MeshStandardMaterial({
 color,roughness:name==='glass'?.64:.92,metalness:name==='brass'?.24:.03
})]));
function add(parent,geometry,key,x,y,z){
 const mesh=new THREE.Mesh(geometry,m[key]);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function box(parent,key,w,h,d,x,y,z,roll=0){
 const mesh=add(parent,new THREE.BoxGeometry(w,h,d),key,x,y,z);mesh.rotation.z=roll;return mesh;
}
function panel(parent,key,points,x,y,z,depth=.039){
 const shape=new THREE.Shape(points.map(([a,b])=>new THREE.Vector2(a,b)));
 return add(parent,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.012,bevelSize:.011,
  bevelSegments:1,steps:1,curveSegments:2}),key,x,y,z);
}
function crown(parent,key,x,y,z,w,h,depth){
 const mesh=add(parent,new THREE.SphereGeometry(1,8,5),key,x,y,z);mesh.scale.set(w,h,depth);return mesh;
}
function pin(parent,key,x,y,z){
 const dot=add(parent,new THREE.CylinderGeometry(.011,.011,.012,6),key,x,y,z);dot.rotation.x=Math.PI/2;
}
function cap(parent,key,y,scale=1){
 crown(parent,key,0,y,.228,.193*scale,.097*scale,.214*scale);
 const brim=panel(parent,key,[[-.183,.010],[-.121,-.039],[.112,-.044],[.191,.008],[.141,.034],[-.125,.036]],
   0,y-.039,-.124,.276);
 brim.rotation.x=.19;
}
export function makeWardrobeMasks(parent){
 const rain=new THREE.Group();rain.name='OverhangRainMask';parent.add(rain);
 panel(rain,'cloth',[[-.178,.151],[.167,.15],[.156,-.091],[.106,-.171],[-.084,-.167],[-.163,-.071]],0,0,-.025,.061);
 panel(rain,'oil',[[-.165,.087],[.157,.092],[.145,.023],[-.150,.034]],0,0,-.051,.016);
 const bill=panel(rain,'green',[[-.228,.037],[-.165,-.019],[.151,-.025],[.222,.029],[.145,.062],[-.143,.054]],0,.151,-.179,.258);
 bill.rotation.x=.31;
 for(const side of [-1,1])pin(rain,'brass',side*.12,-.071,-.043);
 
 const cinder=new THREE.Group();cinder.name='AshWeldingHelmet';parent.add(cinder);
 crown(cinder,'oil',0,.02,.224,.213,.228,.215);
 panel(cinder,'gray',[[-.158,.192],[.154,.171],[.194,.089],[.171,-.153],[.002,-.204],[-.173,-.169],[-.190,.081]],0,0,-.072,.106);
 box(cinder,'oil',.251,.092,.021,.005,.068,-.084,-.045);
 box(cinder,'glass',.205,.050,.015,.006,.068,-.100,-.045);
 box(cinder,'brass',.18,.014,.018,.02,-.117,-.086,.076);
 for(const side of [-1,1]){
  const hinge=add(cinder,new THREE.CylinderGeometry(.043,.043,.048,7),'brass',side*.185,.024,.061);
  hinge.rotation.z=Math.PI/2;
  pin(cinder,'ceramic',side*.131,-.105,-.087);
 }
 
 const field=new THREE.Group();field.name='CanvasCapAndBinding';parent.add(field);
 crown(field,'cloth',0,.01,.239,.182,.205,.207);cap(field,'green',.179);
 panel(field,'green',[[-.167,.117],[.168,.098],[.137,-.070],[-.150,-.054]],0,0,-.020,.060);
 panel(field,'oil',[[-.150,.075],[.149,.061],[.147,.023],[-.142,.034]],0,0,-.051,.018);
 panel(field,'rust',[[-.173,.018],[.151,.011],[.166,-.119],[.086,-.191],[-.090,-.166],[-.162,-.099]],0,0,-.049,.068);
 for(let i=0;i<5;i++)box(field,'cloth',.022,.013,.012,-.109+i*.043,-.069+i*.006,-.064,.46);
 box(field,'rust',.09,.14,.055,.174,-.098,.151,-.33);
 
 const porter=new THREE.Group();porter.name='PorterCapAndPorcelain';parent.add(porter);
 crown(porter,'slate',0,.019,.239,.174,.212,.208);cap(porter,'slate',.178,.96);
 panel(porter,'ceramic',[[-.143,.151],[.146,.127],[.157,-.012],[.088,-.182],[-.088,-.174],[-.160,-.026]],0,0,-.033,.064);
 panel(porter,'glass',[[-.135,.10],[-.025,.085],[-.043,.038],[-.128,.047]],0,0,-.052,.012);
 panel(porter,'glass',[[.019,.085],[.135,.095],[.122,.039],[.038,.037]],0,0,-.052,.012);
 box(porter,'gray',.018,.155,.009,-.030,-.079,-.052,-.28);
 box(porter,'oil',.077,.020,.009,.034,-.111,-.052,-.04);
 for(const side of [-1,1])pin(porter,'brass',side*.112,-.079,-.051);
 const list=[rain,cinder,field,porter];
 for(const piece of list){piece.visible=false;batchDecor(piece);}
 return list;
}
