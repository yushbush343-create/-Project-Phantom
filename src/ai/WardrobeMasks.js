import * as T from 'three';
import {batchDecor} from '../world/BatchDecor.js';
import {wornSurface} from './WornSurfaces.js';
import {sculptFace,subdividePlate} from './FaceRelief.js';

const cloth=0x3c3831, raw=0x77675a, bone=0x8b7e68, soot=0x1f2120, ink=0x131312, rust=0x574137, nickel=0x534c44;
const mats=new Map();
function mat(c) {
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(.79),roughness:c===bone?.69:c===nickel?.73:.98,metalness:c===nickel?.20:.02,side:T.DoubleSide,vertexColors:c!==0x151516&&c!==0x2b2726,map:wornSurface(c===bone?'porcelain':c===nickel?'iron':c===woodDust()?'wood':(c===0x151516||c===0x2b2726)?'hair':'linen')}));
 return mats.get(c);
}
function put(parent,g,c,x=0,y=0,z=0){
 const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);parent.add(m);return m;
}
function plate(parent,c,points,holes=[],z=-.052,depth=.042){
 const path=new T.Shape(points.map(v=>new T.Vector2(...v)));
 for(const [x,y,rx,ry,w] of holes){
  const cut=new T.Path();
  cut.absellipse(x,y,rx,ry,0,Math.PI*2,true,w??0);
  path.holes.push(cut);
 }
 return put(parent,subdividePlate(new T.ExtrudeGeometry(path,{depth,steps:1,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,
  bevelSegments:1,curveSegments:5})),c,0,0,z);
}
function box(parent,c,x,y,z,w,h,d,roll=0){
 const m=put(parent,new T.BoxGeometry(w,h,d),c,x,y,z);m.rotation.z=roll;return m;
}
function round(parent,c,x,y,z,rx,ry,rz){
 const p=put(parent,new T.SphereGeometry(1,9,6),c,x,y,z);p.scale.set(rx,ry,rz);return p;
}
function cord(parent,c,a,b,r=.007){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),delta=q.clone().sub(p);
 const m=put(parent,new T.CylinderGeometry(r,r,delta.length(),5),c);
 m.position.copy(p).lerp(q,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
}
function anchor(o,c,side,span,y,fall,depth){
 const xyz=[],uv=[],indices=[];
 const profile=[[span,y,-.055],[span*1.035,y+fall*.32,.008],[span*.97,y+fall*.72,depth*.65],[span*.77,y+fall,depth]];
 for(const [i,[x,h,z]] of profile.entries()){
  const w=.013+(1-i/3)*.005;
  xyz.push(side*x,h-w,z,side*x,h+w,z+.004);
  uv.push(0,i/3,1,i/3);
  if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
 }
 const g=new T.BufferGeometry();g.setIndex(indices);
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 put(o,g,c);
}
function seam(p,c,a,b,n,lean=.024,z=-.072){
 for(let i=0;i<n;i++){
  const t=i/Math.max(1,n-1),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
  cord(p,c,[x-lean*.5,y-.009,z],[x+lean*.5,y+.009,z]);
 }
}
const woodDust=()=>0x775d44;
function backing(o,rx=.15,ry=.18){round(o,ink,0,0,.053,rx,ry,.087);}
function porcelain(o,rx,ry,withEyes=false,damage=0){
 const cx=[[-.42,.99],[.35,.97],[.81,.61],[.96,.18],[.81,-.39],[.52,-.78],
  [-.025,-1],[-.53,-.84],[-.87,-.42],[-1,.15],[-.83,.62]].map(([x,y])=>[x*rx,y*ry]);
 round(o,ink,0,0,.015,rx*.81,ry*.84,.074);
 const cuts=withEyes?[[-.36*rx,.10*ry,.225*rx,.115*ry,-.42],[.40*rx,.145*ry,.164*rx,.086*ry,.32]]:[];
 const shell=plate(o,bone,cx,cuts,-.073,damage===1?.026:damage===2?.032:.024);
 const rim=wearRim(o,cx,damage);
 rim.rotation.z=damage*.065;
 shell.rotation.z=damage*.065;
 if(damage){
  for(const [a,b] of [[[-.35,.94],[-.20,.61]],[[-.20,.61],[-.43,.35]],[[.67,.66],[.49,.36]],[[.49,.36],[.76,.28]]]){
   cord(o,cloth,[a[0]*rx,a[1]*ry,-.087],[b[0]*rx,b[1]*ry,-.087],.004);
  }
 }
 return shell;
}
function wearRim(parent,points,damage){
 const o=new T.Group();parent.add(o);
 if(!damage)return o;
 for(const [i,[x,y]] of points.entries()){
  if(i%3!==0)continue;
  const scale=.91+(i%2)*.04;
  cord(o,i%2?cloth:raw,[x*scale,y*scale,-.083],[x*.97,y*.91,-.084],.006);
 }
 return o;
}
function hair(o,length,volume,seed){
 const locks=new T.Group();locks.name='Trailing locks';o.add(locks);
 // Modeled dark locks, not alpha cards. Separate tip paths break the outline.
 for(let i=0;i<23;i++){
  const phase=i*.417+seed,spread=Math.sin(phase),z=.035+.145*Math.cos(phase);
  const x=spread*volume*.86,top=.155+.065*Math.sin(i*1.21);
  const end=length*(.66+.31*(.5+.5*Math.sin(i*2.51+seed)));
  const path=new T.CatmullRomCurve3([[x,top,z],[x*1.22,top-.137,z-.031],
    [x*1.02+.019*Math.sin(phase*3),top-end*.62,z-.07],
    [x*.68+.046*Math.cos(i*2.3),top-end,z-.09]].map(v=>new T.Vector3(...v)));
  const tube=new T.TubeGeometry(path,9,.008+(i%6)*.0017,5,false);
  const positions=tube.attributes.position, center=new T.Vector3(),v=new T.Vector3();
  for(let row=0;row<=9;row++){
   const t=row/9;path.getPointAt(t,center);
   for(let j=0;j<=5;j++){
    const idx=row*6+j;
    v.fromBufferAttribute(positions,idx).sub(center).multiplyScalar(1-.91*t*t).add(center);
    positions.setXYZ(idx,v.x,v.y,v.z);
   }
  }
  tube.computeVertexNormals();
  put(locks,tube,i%6===0?0x2b2726:0x151516);
 }
 batchDecor(locks);
}
// Soft-tissue face planes behind the modeled hair. Physical socket shadows
// are intentionally asymmetric; neither face adds luminous eyes or gore.
function buriedFace(o,sleepless){
 const skin=sleepless?0x655e55:0x554840;
 const points=sleepless?
   [[-.123,.116],[-.056,.152],[.079,.136],[.122,.062],[.109,-.066],[.065,-.144],[-.028,-.158],[-.092,-.106]]:
   [[-.138,.095],[-.085,.134],[.067,.126],[.131,.088],[.111,-.058],[.077,-.131],[-.050,-.151],[-.103,-.092]];
 const slots=sleepless?[[.038,.039,.030,.010,.16],[-.050,.029,.025,.007,-.16]]:
   [[-.045,.028,.037,.012,-.32],[.042,.040,.026,.008,.29]];
 plate(o,skin,points,slots,sleepless?-.099:-.110,.042);
 const sign=sleepless?1:-1,z=sleepless?-.113:-.121;
 // A narrow nose bridge physically changes the grazing silhouette.
 round(o,skin,sign*.010,-.005,z,.016,.048,.014);
 const lip=sleepless?-.081:-.092;
 cord(o,ink,[-.027,lip,z],[.035,lip+(sleepless?.005:.016),z],.0036);
 if(sleepless)cord(o,cloth,[.035,-.017,z],[.062,-.047,z+.005],.0038);
 else cord(o,raw,[-.077,-.035,z+.007],[-.039,-.051,z],.0062);
}
const faces={
 shroud(o){porcelain(o,.112,.193,false,0);
  for(const side of [-1,1])anchor(o,soot,side,.105,.048,-.018,.173);
  // An empty face stays empty: worn edges, never drawn-in eyes.
  cord(o,raw,[-.088,.077,-.084],[-.077,-.079,-.083],.005);
  cord(o,cloth,[-.059,-.159,-.083],[-.032,-.178,-.083],.006);
 },
 small(o){porcelain(o,.242,.269,true,1);
  for(const side of [-1,1])anchor(o,cloth,side,.204,.014,.014,.192);
  cord(o,cloth,[.102,.157,-.086],[.065,.103,-.086],.006);
  cord(o,rust,[-.107,-.195,-.088],[-.071,-.151,-.087],.008);
  cord(o,cloth,[-.044,-.102,-.089],[.036,-.115,-.093],.004);
  cord(o,raw,[.036,-.115,-.093],[.064,-.103,-.089],.0032);
 },
 heavy(o){backing(o,.139,.151);buriedFace(o,false);hair(o,.71,.170,1.3);
  const locks=o.getObjectByName('Trailing locks');
  cord(locks,cloth,[-.100,.083,-.092],[.103,.057,-.108],.009);
  cord(locks,ink,[-.098,.037,-.104],[-.059,-.127,-.130],.012);
 },
 rainwatch(o){
  backing(o,.111,.222);
  plate(o,ink,[[-.114,.145],[.087,.164],[.113,-.174],[-.035,-.234],[-.119,-.093]],[],-.060,.028);
  for(const side of [-1,1]){
   plate(o,raw,[[side*.086,.185],[side*.211,.13],[side*.167,-.28],[side*.104,-.22],[side*.089,-.061]],[],-.082,.055);
   cord(o,cloth,[side*.118,.117,-.093],[side*.137,-.214,-.091],.007);
  }
 },
 'night-porter'(o){
  porcelain(o,.097,.143,true,1);
  for(const side of [-1,1])anchor(o,ink,side,.088,.068,-.021,.118);
  box(o,ink,.015,-.063,-.093,.050,.010,.013,-.31);
  cord(o,soot,[-.054,-.079,-.085],[-.007,-.101,-.086],.005);
  cord(o,raw,[-.068,.112,-.086],[-.036,.129,-.087],.005);
 },
 groundskeeper(o){
  backing(o,.151,.159);
  plate(o,raw,[[-.17,.151],[.135,.163],[.181,.095],[.143,-.126],[.054,-.188],[-.111,-.154],[-.176,-.069]],
    [[-.093,.067,.024,.034,-.18],[.060,.044,.017,.025,.25]],-.066,.024);
  for(let k=0;k<7;k++){
   const x=-.16+k*.044;
   cord(o,cloth,[x,.142,-.06],[x-.046*Math.sin(k),.192+.049*Math.cos(k),-.045],.008);
  }
  seam(o,ink,[-.096,-.075],[.106,-.118],6,.026,-.08);
  cord(o,soot,[-.156,.087,-.086],[-.133,-.072,-.087],.009);
  cord(o,rust,[-.132,-.058,-.092],[.048,-.17,-.082],.006);
 },
 cinder(o){
  backing(o,.131,.197);
  plate(o,nickel,[[-.126,.194],[.117,.162],[.162,.107],[.134,-.129],[.082,-.202],[-.13,-.179],[-.158,.052]],
   [[-.003,.086,.095,.038,-.06]],-.071,.039);
  box(o,soot,-.009,.086,-.030,.194,.071,.010,-.06);
  // A sliver of old glazing reads only when a flashlight grazes the visor.
  cord(o,0x504d44,[-.077,.091,-.054],[.065,.079,-.054],.004);
  for(const x of [-.117,.116])cord(o,raw,[x,.154,-.078],[x*.94,.036,-.077],.006);
  box(o,ink,.007,-.077,-.079,.121,.013,.019,.06);
  for(const side of [-1,1]){
   const pin=put(o,new T.CylinderGeometry(.041,.041,.039,7),nickel,side*.162,.018,.070);
   pin.rotation.z=Math.PI/2;
   anchor(o,ink,side,.145,.043,-.032,.215);
  }
  cord(o,raw,[-.113,-.095,-.082],[-.065,-.152,-.082],.006);
 },
 stoop(o){backing(o,.151,.161);buriedFace(o,true);hair(o,.79,.176,2.28);
  const locks=o.getObjectByName('Trailing locks');
  cord(locks,0x2b2726,[.044,.158,-.092],[-.021,-.29,-.145],.011);
  cord(locks,ink,[.086,.132,-.102],[.059,-.34,-.116],.008);
 },
 drifter(o){porcelain(o,.139,.207,false,2);
  for(const side of [-1,1])anchor(o,rust,side,.128,-.004,side*.031,.150);
  cord(o,rust,[.012,.196,-.085],[.051,.030,-.086],.006);
  cord(o,ink,[.050,.032,-.089],[.016,-.063,-.088],.005);
 },
 warped(o){
  backing(o,.127,.167);
  plate(o,woodDust(),[[-.112,.161],[.069,.183],[.131,.097],[.129,-.049],[.092,-.089],
    [-.084,-.078],[-.127,-.024]],[[.045,.045,.031,.023,-.18]],-.071,.034);
  plate(o,woodDust(),[[-.098,-.100],[.091,-.110],[.075,-.159],[.025,-.191],[-.055,-.168]],[],-.068,.034);
  cord(o,ink,[-.091,-.091,-.086],[.085,-.106,-.086],.010);
  for(const x of [-.109,.109]){
   round(o,woodDust(),x,-.143,.026,.039,.042,.048);
   cord(o,soot,[x,.059,-.086],[x*.77,-.109,-.087],.005);
  }
  cord(o,raw,[.036,-.11,-.086],[.085,-.154,-.086],.005);
 }
};
// Dark backing joins the mask physically to the skull in profile; the thin
// face shell and visor should never appear to hover ahead of the cowl.
const mount={
 shroud:[.106,.143,cloth],small:[.177,.185,cloth],rainwatch:[.131,.175,soot],
 'night-porter':[.092,.123,soot],groundskeeper:[.133,.146,cloth],cinder:[.136,.175,soot],
 drifter:[.110,.158,cloth],warped:[.112,.154,cloth]
};
export function makeWardrobeMasks(parent){
 const all={};
 for(const [key,make] of Object.entries(faces)){
  const group=new T.Group();group.name='Face-'+key;make(group);
  const shape=mount[key];
  if(shape)round(group,shape[2],0,.018,.110,shape[0],shape[1],.098);
  sculptFace(group,key);batchDecor(group);group.visible=false;
  parent.add(group);all[key]=group;
 }
 return all;
}
