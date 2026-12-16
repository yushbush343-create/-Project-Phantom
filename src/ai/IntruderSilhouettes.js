import * as T from 'three';
import {batchDecor} from '../world/BatchDecor.js';
import {COAT_STYLE} from './CoatStyles.js';
import {garmentSurface,wornSurface,mapWornGarment} from './WornSurfaces.js';

import {REFERENCE_BODY as specs} from './ReferenceBodies.js';
const materials={};
function mat(hex,roughness=.93){return materials[hex]??=new T.MeshStandardMaterial({color:hex,roughness,side:T.DoubleSide,
 emissive:0x211e18,emissiveIntensity:.075});}
function mesh(g,c,x,y,z){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);return m;}
function solid(o,c,w,h,d,x,y,z,rz=0,rx=0){
 const p=mesh(new T.BoxGeometry(w,h,d),c,x,y,z);p.rotation.set(rx,0,rz);o.add(p);return p;
}
function oval(o,c,rx,ry,rz,x,y,z,r=0){
 const p=mesh(new T.SphereGeometry(1,8,5),c,x,y,z);p.scale.set(rx,ry,rz);p.rotation.z=r;o.add(p);return p;
}
function geometry(p,ix,c){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
const clothPressure=[.014,.024,.037,.033,.021,.043,.012,.034,.031,.010];
function easedRings(rings){
 const out=[];
 for(let j=0;j<rings.length-1;j++){
  const a=rings[j],b=rings[j+1];
  out.push(a,Array.from({length:5},(_,k)=>((a[k]??0)+(b[k]??0))*.5));
 }
 return [...out,rings.at(-1)];
}
function shell(s,i){
 const p=[],ix=[],c=[],n=s.sides,rings=easedRings(s.rings);
 for(const [row,[y,w,d,dz=0,dx=0]] of rings.entries()){
  for(let k=0;k<n;k++){
   const a=(k+.5)*Math.PI*2/n,nx=Math.sin(a),nz=Math.cos(a),fold=1+.047*Math.cos(k*2.4+row*.58+i);
   const pow=v=>Math.sign(v)*Math.abs(v)**(1/s.form);
   const uneven=row===0?(i===3?.14*nx:i===9?.17*nx:.03*Math.cos(k*2.9+i)):0;
   // Pucker between the original stitch/rig lines; do not move attachment rows.
   const pressure=row%2?clothPressure[i]*Math.sin((k/n)*Math.PI*(i%3+2)+row*.72+i):0;
   p.push(dx+(w*fold+pressure*.62)*pow(nx),y+uneven,dz+(d*fold+pressure)*pow(nz));
   const weather=Math.sin(k*7.63+row*2.8+i)*.065;
   const pinstripe=i===7&&k%2===0?.18:0;
   const shade=Math.max(.22,.63+.20*nz-.16*(row/rings.length)+.11*Math.cos(k*2.8+i)+weather+pinstripe);
   c.push(shade,shade*.98,shade*.94);
   if(row<rings.length-1){const a=row*n+k,b=row*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
  }
 }
 const top=p.length/3,last=s.rings.at(-1);
 p.push(last[4]??0,last[0],last[3]??0);c.push(.66,.65,.62);
 for(let k=0;k<n;k++)ix.push(top,top-n+k,top-n+(k+1)%n);
 return mapWornGarment(geometry(p,ix,c));
}
function panels(s,style,id){
 const p=[],ix=[],c=[],pins=[],strips=[],rows=6,cols=5;
 for(const [piece,[x,top,z,h,w,sweep]] of s.tails.entries()){
  const b=p.length/3,leaf=(piece%2===0?1:-1)*(piece===0?1:.83);
  for(let row=0;row<rows;row++){
   const t=row/(rows-1);
   for(let q=0;q<cols;q++){
    const u=q/2-1, end=row===rows-1, pleat=Math.cos(q*2.87+piece*1.2)*.044*style.pleat;
    const thread=end?(q===1||q===3?.080:-.053)*style.fray:0;
    const drag=sweep*t*t+pleat*(.48+t*.52);
    p.push(x+u*w*(.43+.15*t+leaf*.06*t),top-h*t+thread+(end?.03*u:0),z+drag);
    const tone=.51-t*.18+(q%2?.12:0)+.07*Math.sin(piece*1.3+row*.65);
    const pale=id==='heavy'?1.07:1;
    c.push(tone*pale,tone*.93,tone*.86);
    pins.push(t*t);strips.push(leaf);
    if(row<rows-1&&q<cols-1){const n=b+row*cols+q;ix.push(n,n+1,n+cols,n+1,n+cols+1,n+cols);}
   }
  }
 }
 const g=mapWornGarment(geometry(p,ix,c));
 g.setAttribute('drape',new T.Float32BufferAttribute(pins,1));
 g.setAttribute('strip',new T.Float32BufferAttribute(strips,1));
 return g;
}
function rib(o,c,x,y,z,w,h,d,rot=0){return solid(o,c,w,h,d,x,y,z,rot);}
function sculpt(id){
 const o=new T.Group(),ash=0x504744,linen=0x807269,ink=0x242328,worn=0x322f32,paper=0x645e53,rope=0x635344;
 switch(id){
 case 'shroud':
  for(const s of [-1,1]){
   rib(o,worn,s*.14,1.14,-.176,.094,.49,.031,s*.23);
   rib(o,ink,s*.12,.513,-.172,.058,.52,.016,s*.04);
  }
  for(const y of [.99,.86,.715])rib(o,ash,.019,y,-.183,.018,.023,.015,.08);
  for(const side of [-1,1])rib(o,ink,side*.136,1.31,.102,.108,.221,.178,-side*.29);
  rib(o,worn,0,.963,.181,.051,.67,.035,.02);
  break;
 case 'small':
  for(const s of [-1,1]){
   oval(o,worn,.174,.119,.186,s*.259,1.229,-.039,s*.38);
   rib(o,rope,s*.112,1.142,-.204,.043,.44,.032,-s*.37);
  }
  rib(o,linen,.031,1.02,-.232,.08,.087,.052,.67);
  for(let i=0;i<3;i++)rib(o,paper,.208,1.17-i*.100,.159,.151,.036,.032,-.44+i*.11);
  break;
 case 'heavy':
  for(let row=0;row<6;row++)rib(o,row%3===0?linen:paper,.066*Math.sin(row*.9),.793+row*.086,-.22,.394-row*.02,.035,.023,Math.sin(row*1.1)*.24);
  for(const s of [-1,1])rib(o,paper,s*.188,.888,.158,.161,.316,.041,s*.30);
  break;
 case 'rainwatch':
  for(let i=0;i<5;i++){
   const side=(i-2)*.105,s=.82-i*.08;
   rib(o,linen,side,1.065-i*.11,-.168+i*.022,.088,s,.025,side*.61);
  }
  for(const side of [-1,1])rib(o,0x534948,side*.196,1.108,.143,.062,.347,.048,side*.33);
  break;
 case 'night-porter':
  for(const s of [-1,1]){
   oval(o,ink,.152,.185,.17,s*.28,1.27,.01,s*.22);
   rib(o,worn,s*.085,1.12,-.183,.065,.29,.035,s*.36);
   rib(o,ink,s*.175,.712,-.188,.094,.46,.034,-s*.53);
  }
  for(let i=0;i<4;i++)rib(o,paper,0,1.27-i*.049,-.191,.021,.017,.026,.11);
  rib(o,ink,.045,1.321,.120,.292,.158,.166,-.24);
  rib(o,0x494044,-.119,.936,.165,.147,.429,.051,.47);
  break;
 case 'groundskeeper':
  oval(o,paper,.226,.228,.164,-.278,1.225,.069,-.25);
  for(let i=0;i<5;i++)rib(o,rope,-.19+.067*i,1.158-.067*i,-.195,.060,.19,.033,-.96);
  for(const s of [-1,1])rib(o,ash,s*.161,.772,-.173,.067,.239,.034,s*.51);
  for(let i=0;i<6;i++)rib(o,rope,-.116+.033*i,1.262-.046*i,.190-i*.008,.104,.016,.044,-.49);
  rib(o,0x615447,-.252,1.175,.158,.087,.331,.092,-.35);
  break;
 case 'cinder':
  for(const s of [-1,1]){
   rib(o,rope,s*.146,1.111,-.205,.058,.47,.035,-s*.16);
   rib(o,worn,s*.039,1.263,-.187,.091,.187,.033,s*.38);
  }
  rib(o,rope,0,.865,-.178,.443,.062,.055,0);
  rib(o,paper,.026,.868,-.213,.090,.064,.021,0);
  for(const side of [-1,1])rib(o,rope,side*.138,1.085,.179,.044,.546,.032,-side*.31);
  rib(o,ash,.217,1.107,.116,.104,.175,.111,.07);
  break;
 case 'stoop':
  for(let i=0;i<8;i++)rib(o,i%3===0?linen:paper,-.258+i*.071,1.052,-.193,.017,.49,.017,.08*Math.sin(i));
  for(const s of [-1,1])oval(o,worn,.13,.119,.153,s*.281,1.202,-.012,s*.23);
  for(let i=0;i<4;i++)rib(o,i%2?linen:paper,-.152+i*.101,1.057,.189,.026,.438,.022,.15+i*.039);
  break;
 case 'drifter':
  for(let i=0;i<7;i++)rib(o,i%3===0?linen:ash,.012*Math.sin(i),.899+i*.066,-.176,.295+i*.023,.049,.042,Math.sin(i*2)*.32);
  rib(o,rope,.152,.989,-.162,.084,.379,.035,.51);
  rib(o,0x643d38,-.195,.829,-.177,.071,.41,.035,-.54);
  for(let i=0;i<7;i++)rib(o,i%2?ash:rope,.04+.031*Math.sin(i),.861+i*.065,.170,.074,.048,.036,Math.sin(i*.77)*.48);
  break;
 case 'warped':
  for(const s of [-1,1])rib(o,worn,s*.118,1.188,-.185,.096,.339,.036,s*.36);
  rib(o,paper,.005,1.23,-.178,.100,.243,.018,.05);
  rib(o,ink,-.004,1.202,-.193,.037,.201,.024,-.066);
  for(const y of [1.10,.98,.87])rib(o,ash,.048,y,-.182,.020,.025,.018,.02);
  for(const side of [-1,1])rib(o,ash,side*.189,1.218,.095,.129,.081,.146,side*.12);
  rib(o,worn,0,1.261,.154,.175,.201,.109,-.067);
  break;
 }
 batchDecor(o);return o;
}
function hood(id){
 const h=new T.Group(),black=0x242428;
 const s=(c,w,hh,d,x,y,z,r=0)=>rib(h,c,x,y,z,w,hh,d,r);
 switch(id){
 case 'shroud':oval(h,black,.172,.245,.189,0,.077,.106);break;
 case 'small':oval(h,0x383436,.251,.258,.221,0,.077,.123);break;
 case 'heavy':oval(h,0x282726,.153,.209,.188,.02,.02,.101);break;
 case 'rainwatch':
  oval(h,0x565149,.153,.222,.139,0,.092,.087);
  for(const side of [-1,1]){
   oval(h,0x58504a,.137,.28,.162,side*.096,-.006,.078,side*.36);
   s(0x746b60,.085,.32,.201,side*.148,-.13,.086,-side*.27);
  }
  break;
 case 'night-porter':
  s(black,.065,.390,.071,0,-.134,.109,-.34);
  oval(h,black,.142,.15,.157,.017,.171,.102);
  for(const x of [-.11,-.06,0,.053,.102])oval(h,0x353031,.063,.087,.092,x,.185,.083,x*.6);
  break;
 case 'groundskeeper':
  oval(h,0x635644,.168,.222,.185,-.021,.051,.077,-.22);
  for(let i=0;i<5;i++)s(0x49402f,.017,.14+(i%3)*.020,.026,-.145+i*.063,.212,.021,.49*Math.sin(i*2));
  break;
 case 'cinder':oval(h,0x2f2f31,.197,.208,.188,0,.022,.081);break;
 case 'stoop':oval(h,black,.153,.224,.197,.022,.076,.095);break;
 case 'drifter':s(0x624d43,.077,.287,.078,.012,-.133,.111,-.20);break;
 case 'warped':s(0x765f4a,.061,.32,.064,0,-.109,.111,.31);break;
 }
 batchDecor(h);return h;
}
export function installIntruderSilhouettes(torso,neck){
 const models={};
 for(const [i,[id,s]] of Object.entries(specs).entries()){
  const details=sculpt(id),head=hood(id);
  details.name=s.name;details.visible=false;torso.add(details);
  head.name=s.name+' head';head.visible=false;neck.add(head);
  models[id]={details,head,shell:shell(s,i),panels:panels(s,COAT_STYLE[id],id),color:s.color,name:s.name,surface:garmentSurface[id]};
 }
 return models;
}
export function fitIntruderSilhouette(ghost,look){
 const {silhouettes,parts,coatMotion,frayedHems}=ghost.userData;
 const model=silhouettes[look.id];
 for(const s of Object.values(silhouettes)){s.details.visible=s===model;s.head.visible=s===model;}
 parts.hood.visible=false;
 ghost.userData.construction.details.visible=false;
 model.details.scale.y=look.height;
 model.head.position.copy(parts.hood.position);
 model.head.position.y-=.02;
 model.head.position.z-=.12;
 parts.robe.material.color.setHex(model.color);
 const tex=wornSurface(model.surface);
 for(const material of [parts.robe.material,frayedHems.material]){
  const fresh=!material.map;
  material.map=tex;
  if(fresh)material.needsUpdate=true;
 }
 frayedHems.material.color.setHex(model.color).multiplyScalar(1.08);
 parts.robe.geometry=model.shell;frayedHems.geometry=model.panels;
 coatMotion.setStyle(look.id);
 coatMotion.replace(parts.robe,frayedHems);
}
