import * as T from 'three';
import {batchDecor} from '../world/BatchDecor.js';

const cloth=0x3c3831, raw=0x77675a, bone=0x8b7e68, soot=0x1f2120, ink=0x131312, rust=0x574137, nickel=0x534c44;
const mats=new Map();
function mat(c) {
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(.72),roughness:.96,metalness:.04,side:T.DoubleSide}));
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
 return put(parent,new T.ExtrudeGeometry(path,{depth,steps:1,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,
  bevelSegments:1,curveSegments:4}),c,0,0,z);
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
function seam(p,c,a,b,n,lean=.024,z=-.072){
 for(let i=0;i<n;i++){
  const t=i/Math.max(1,n-1),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
  cord(p,c,[x-lean*.5,y-.009,z],[x+lean*.5,y+.009,z]);
 }
}
const oval=[[-.142,.147],[.095,.173],[.154,.091],[.133,-.058],[.079,-.178],[-.067,-.167],[-.143,-.087],[-.155,.055]];
function backing(o,rx=.15,ry=.18){round(o,ink,0,0,.053,rx,ry,.087);}
const faces={
 shroud(o){ // stitched blindfold, one puncture and no painted teeth
  backing(o,.149,.19);
  plate(o,raw,[[-.154,.188],[.083,.167],[.142,.119],[.136,-.11],[.071,-.180],[-.137,-.153]],
   [[-.049,.045,.019,.014,.11],[.053,.032,.009,.019,.34]]);
  box(o,soot,-.009,-.082,-.062,.150,.016,.013,-.15);
  seam(o,cloth,[-.063,-.094],[.084,-.072],5,.012);
  seam(o,cloth,[-.107,.154],[-.085,-.143],9,.035);
 },
 small(o){ // low narrow scavenged hood, long center ridge and angled eyes
  backing(o,.16,.14);
  plate(o,soot,[[-.174,.104],[-.108,.158],[.100,.157],[.172,.076],[.122,-.103],[-.074,-.137],[-.145,-.059]],
   [[-.088,.067,.043,.015,-.14],[.069,.044,.048,.012,.19]]);
  plate(o,nickel,[[-.043,.111],[.032,.107],[.050,-.071],[-.015,-.124],[-.052,-.066]],[],-.077,.039);
  cord(o,raw,[-.146,-.026,-.059],[-.072,-.114,-.071],.011);
 },
 heavy(o){ // narrow stitched veil, recessed splits instead of a padded helmet
  backing(o,.135,.211);
  plate(o,cloth,[[-.113,.227],[.096,.207],[.141,.049],[.104,-.140],[.039,-.228],[-.081,-.183],[-.136,-.083]],
   [[-.031,.053,.025,.014,-.32],[.046,.067,.017,.019,.27]],-.049,.047);
  plate(o,rust,[[-.130,.191],[-.034,.217],[-.053,-.169],[-.102,-.127]],[],-.072,.029);
  seam(o,raw,[-.027,-.149],[.090,-.056],8,.018,-.065);
  cord(o,ink,[.045,-.061,-.060],[.067,-.126,-.061],.011);
 },
 stoop(o){
  backing(o,.16,.19);
  plate(o,raw,[[-.176,.162],[.074,.171],[.132,.092],[.118,-.131],[-.013,-.198],[-.169,-.144]],
    [[-.016,.053,.042,.021,-.34]],-.051,.067);
  plate(o,rust,[[-.182,.185],[-.067,.182],[-.083,-.146],[-.171,-.099]],[],-.064,.044);
  seam(o,cloth,[-.055,-.154],[.084,-.096],7,.016);
 },
 rainwatch(o){ // an overhang and ribbed face curtain, no reflective eye stripe
  backing(o,.17,.19);
  plate(o,soot,[[-.167,.127],[.165,.132],[.147,-.161],[.040,-.188],[-.124,-.145]],[],-.069,.052);
  const brim=plate(o,cloth,[[-.266,.045],[-.199,-.032],[.150,-.039],[.250,.020],[.147,.064],[-.182,.061]],[],-.191,.275);
  brim.position.y=.154;brim.rotation.x=.32;brim.rotation.z=-.085;
  for(let i=0;i<7;i++)box(o,i%2?cloth:nickel,-.119+i*.040,-.026,-.084,.010,.240-(i%3)*.026,.023,.04);
 },
 cinder(o){ // long wire oval, black hood beneath. No visor or solid forehead.
  backing(o,.129,.203);
  round(o,soot,0,.027,.112,.142,.244,.157);
  for(let j=0;j<2;j++){
   const y=j===0?-.175:.206;
   for(let i=0;i<10;i++){
    const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
    cord(o,nickel,[Math.sin(a)*.159,y,.049+Math.cos(a)*.143],[Math.sin(b)*.159,y,.049+Math.cos(b)*.143],.012);
   }
  }
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   cord(o,nickel,[Math.sin(a)*.156,-.175,.049+Math.cos(a)*.143],
    [Math.sin(a+.10)*.157,.206,.049+Math.cos(a+.10)*.144],.009);
  }
  cord(o,rust,[-.105,-.124,-.070],[.13,.14,-.045],.012);
 },
 groundskeeper(o){ // stitched canvas wedge and a broad worn felt brim
  backing(o,.16,.18);
  plate(o,raw,[[-.149,.160],[.125,.127],[.160,.065],[.093,-.129],[-.011,-.216],[-.131,-.089]],[],
    -.047,.052);
  plate(o,soot,[[-.124,.072],[.108,.052],[.075,.020],[-.087,.016]],[],-.062,.019);
  const brim=plate(o,cloth,[[-.328,.008],[-.247,-.059],[.232,-.057],[.302,.024],[.184,.056],[-.232,.038]],[],-.150,.350);
  brim.position.y=.152;brim.rotation.x=.25;brim.rotation.z=-.14;
  seam(o,rust,[-.077,-.069],[.055,-.118],6,.018);
 },
 drifter(o){
  backing(o,.123,.20);
  plate(o,soot,[[-.111,.18],[.094,.161],[.132,.058],[.079,-.143],[.033,-.212],[-.086,-.169]],
   [[-.042,.081,.026,.011,-.14],[.046,.064,.016,.017,.35]],-.064,.052);
  plate(o,nickel,[[-.061,.030],[.064,.019],[.067,-.115],[.000,-.187],[-.053,-.098]],[],-.084,.047);
  box(o,ink,.013,-.081,-.096,.012,.101,.018,-.16);
 },
 'night-porter'(o){ // porcelain is modeled with actual asymmetric eye holes
  backing(o,.146,.182);
  round(o,soot,0,.022,.162,.171,.191,.163);
  plate(o,bone,oval,[[ -.064,.057,.041,.020,-.21],[.065,.041,.025,.032,.25]],-.059,.048);
  plate(o,raw,[[-.029,.065],[.032,.059],[.038,-.024],[-.013,-.060],[-.038,-.013]],[],-.089,.045);
  cord(o,ink,[-.101,-.086,-.072],[-.048,-.111,-.072],.008);
  cord(o,ink,[-.048,-.111,-.072],[.102,-.087,-.072],.008);
  cord(o,rust,[.098,.129,-.068],[.071,.086,-.068],.005);
  cord(o,rust,[.071,.086,-.068],[.126,.033,-.068],.005);
 },
 warped(o){
  backing(o,.149,.193);
  plate(o,rust,[[-.159,.154],[.085,.179],[.154,.091],[.141,-.161],[-.042,-.177],[-.157,-.095]],
   [[.070,.051,.034,.020,-.29]],-.056,.055);
  plate(o,raw,[[-.165,.134],[.029,.145],[.028,-.063],[-.107,-.121],[-.153,-.072]],[],-.070,.047);
  seam(o,soot,[-.047,-.133],[.111,-.101],6,.019,-.083);
 }
};
export function makeWardrobeMasks(parent){
 const all={};
 for(const [key,make] of Object.entries(faces)){
  const group=new T.Group();group.name='Face-'+key;make(group);batchDecor(group);group.visible=false;
  parent.add(group);all[key]=group;
 }
 return all;
}
