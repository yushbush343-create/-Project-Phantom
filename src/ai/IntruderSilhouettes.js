import * as T from 'three';
import {batchDecor} from '../world/BatchDecor.js';
import {COAT_STYLE} from './CoatStyles.js';
import {appendShoulderGussets,fabricRoughness,garmentCrossSection} from './BlackthornFabric.js';
import {tailoring} from './TailoredClothes.js';
import {fitSleeveCuts} from './SleeveCuts.js';
import {headCovering} from './HeadCoverings.js';
import {fitFootwear} from './Footwear.js';
import {fitLegTailoring} from './LegTailoring.js';
import {garmentSurface,wornSurface,mapWornGarment} from './WornSurfaces.js';

import {GHOST_LOOKS} from './GhostLook.js';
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
function shell(s,id,i){
 const p=[],ix=[],c=[],uv=[],n=s.sides,stride=n+1,rings=easedRings(s.rings);
 for(const [row,[y,w,d,dz=0,dx=0]] of rings.entries()){
  for(let j=0;j<=n;j++){
   const k=j%n,a=(k+.5)*Math.PI*2/n,nx=Math.sin(a),nz=Math.cos(a),fold=1+.047*Math.cos(k*2.4+row*.58+i);
   const pow=v=>Math.sign(v)*Math.abs(v)**(1/s.form);
   const uneven=row===0?(i===3?.14*nx:i===9?.17*nx:.03*Math.cos(k*2.9+i)):0;
   // Pucker between the original stitch/rig lines; do not move attachment rows.
   const pressure=row%2?clothPressure[i]*Math.sin((k/n)*Math.PI*(i%3+2)+row*.72+i):0;
   const h=(y-rings[0][0])/(rings.at(-1)[0]-rings[0][0]);
   const tailored=garmentCrossSection(id,a,h);
   p.push(dx+tailored.dx+(w*fold+pressure*.62+tailored.cut*.70)*pow(nx),
    y+uneven,dz+tailored.dz+(d*fold+pressure+tailored.cut)*pow(nz));
   const weather=Math.sin(k*7.63+row*2.8+i)*.065;
   
   const shade=Math.max(.44,.83+.10*nz-.08*(row/rings.length)+.08*Math.cos(k*2.8+i)+weather);
   const value=shade*tailored.shade;
   c.push(value,value*.985,value*.975);
   uv.push((j+.5)/n,y/1.52);
   if(j<n&&row<rings.length-1){const a=row*stride+j,b=a+1;ix.push(a,b,a+stride,b,b+stride,a+stride);}
  }
 }
 const top=p.length/3,last=s.rings.at(-1);
 p.push(last[4]??0,last[0],last[3]??0);c.push(.66,.65,.62);uv.push(.5,last[0]/1.52);
 for(let k=0;k<n;k++)ix.push(top,top-stride+k,top-stride+k+1);
 appendShoulderGussets(GHOST_LOOKS[i],s,p,ix,c,uv);
 const g=geometry(p,ix,c);g.name='Blackthorn cut: '+id;g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;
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
 const o=new T.Group(),leather=0x49362c,steel=0x64584a,satin=0x302631;
 const strip=(color,points,width)=>{
  const p=[],ix=[],col=[];
  for(const [i,[x,y,z]] of points.entries()){
   const [ax,ay]=points[Math.max(0,i-1)],[bx,by]=points[Math.min(points.length-1,i+1)];
   const l=Math.hypot(bx-ax,by-ay)||1,dx=(by-ay)*width/l,dy=(ax-bx)*width/l;
   p.push(x-dx,y-dy,z,x+dx,y+dy,z+.007);col.push(1,1,1,1,1,1);
   if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}
  }
  o.add(mesh(geometry(p,ix,col),color,0,0,0));
 };
 switch(id){
 case 'shroud':
  for(const k of [-1,1])strip(0x35373a,[[k*.09,1.38,-.115],[k*.16,1.25,-.180],[k*.12,1.14,-.197],[k*.032,1.00,-.180]],.028);
  break;
 case 'small':
  oval(o,0x756654,.122,.073,.125,-.235,1.253,-.017,-.45);
  for(const x of [-.045,.013])oval(o,0x504132,.019,.020,.010,x,1.095,-.203);
  break;
 case 'heavy':
  strip(0x62514b,[[-.21,1.19,-.162],[-.15,1.07,-.213],[-.08,.98,-.251],[-.041,.85,-.268]],.023);
  break;
 case 'rainwatch':
  strip(0x70705c,[[-.12,1.39,-.12],[-.017,1.29,-.178],[.095,1.22,-.182]],.035);
  oval(o,steel,.021,.022,.014,.035,1.25,-.195);
  break;
 case 'night-porter':
  for(const k of [-1,1])strip(satin,[[k*.09,1.39,-.10],[k*.127,1.29,-.155],[k*.10,1.14,-.167],[k*.026,1.06,-.153]],.021);
  oval(o,0x766052,.023,.032,.013,0,1.163,-.184);
  break;
 case 'groundskeeper':
  strip(leather,[[-.22,1.31,-.102],[-.152,1.17,-.176],[-.061,1.04,-.239],[.082,.88,-.214]],.019);
  oval(o,steel,.024,.019,.010,-.078,1.069,-.244);
  break;
 case 'cinder':
  for(const k of [-1,1])strip(leather,[[k*.11,1.41,-.104],[k*.17,1.30,-.164],[k*.148,1.15,-.202]],.021);
  for(const k of [-1,1])oval(o,steel,.020,.018,.013,k*.152,1.148,-.216);
  break;
 case 'stoop':
  strip(0x5c6156,[[-.10,1.39,-.128],[-.044,1.29,-.173],[-.075,1.23,-.200]],.029);
  break;
 case 'drifter':
  strip(0x6a4239,[[.155,1.32,-.102],[.096,1.16,-.171],[.028,1.07,-.177],[-.073,.96,-.163]],.029);
  break;
 case 'warped':
  strip(0x6d4a3c,[[-.043,1.372,-.125],[-.008,1.28,-.180],[.022,1.165,-.187],[.014,1.10,-.171]],.026);
  break;
 }
 batchDecor(o);return o;
}
function hood(id){
 const h=new T.Group(),black=0x242428;
 const s=(c,w,hh,d,x,y,z,r=0)=>rib(h,c,x,y,z,w,hh,d,r);
 switch(id){
 case 'shroud':oval(h,black,.143,.220,.165,0,.069,.104);break;
 case 'small':oval(h,0x383436,.212,.227,.186,0,.060,.118);break;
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
  oval(h,0x30272a,.128,.112,.130,.007,.185,.090,.19);
  oval(h,0x4b3d40,.079,.068,.087,.052,.174,.170,-.29);
  break;
 case 'groundskeeper':
  oval(h,0x635644,.168,.222,.185,-.021,.051,.077,-.22);
  for(let i=0;i<5;i++)s(0x49402f,.017,.14+(i%3)*.020,.026,-.145+i*.063,.212,.021,.49*Math.sin(i*2));
  break;
 case 'cinder':oval(h,0x2f2f31,.156,.186,.161,0,.022,.081);break;
 case 'stoop':oval(h,black,.153,.224,.197,.022,.076,.095);break;
 case 'drifter':s(0x624d43,.077,.287,.078,.012,-.133,.111,-.20);break;
 case 'warped':s(0x765f4a,.061,.32,.064,0,-.109,.111,.31);break;
 }
 batchDecor(h);h.add(headCovering(id));return h;
}
const fabricTints={
 shroud:0xb8bec1,small:0xcabfae,heavy:0xbeb0af,rainwatch:0xb7c1b8,'night-porter':0xb6adb5,
 groundskeeper:0xc1b59f,cinder:0xb6bcbc,stoop:0xb9bfb7,drifter:0xc2aea3,warped:0xb9b7ba
};
export function installIntruderSilhouettes(torso,neck){
 const models={};
 for(const [i,[id,s]] of Object.entries(specs).entries()){
  const details=sculpt(id),head=hood(id);
  details.name=s.name;details.visible=false;torso.add(details);
  head.name=s.name+' head';head.visible=false;neck.add(head);
  models[id]={details,head,shell:shell(s,id,i),panels:panels(s,COAT_STYLE[id],id),color:fabricTints[id],frayColor:s.color,name:s.name,surface:garmentSurface[id]};
 }
 return models;
}
const sleeves={
 shroud:0x555358,small:0x746555,heavy:0x796764,rainwatch:0x565e50,'night-porter':0x554351,
 groundskeeper:0x746447,cinder:0x554f48,stoop:0x87887b,drifter:0x736151,warped:0x59555d
};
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
 parts.robe.material.emissiveIntensity=.095;
 parts.robe.material.roughness=fabricRoughness(look.id);
 frayedHems.material.roughness=parts.robe.material.roughness;
 for(const [material,tex] of [[parts.robe.material,tailoring(look.id)],[frayedHems.material,wornSurface(model.surface)]]){
  const fresh=!material.map;
  material.map=tex;
  if(fresh)material.needsUpdate=true;
 }
 frayedHems.material.color.setHex(model.frayColor).multiplyScalar(1.08);
 fitSleeveCuts(look.id,parts.armRig);
 const sleeve=parts.armRig[0].shoulder.material;
 if(!sleeve.map)sleeve.needsUpdate=true;
 sleeve.roughness=Math.min(1,parts.robe.material.roughness+.08);
 sleeve.map=wornSurface(model.surface);sleeve.color.setHex(sleeves[look.id]).multiplyScalar(.83);
 fitLegTailoring(ghost,look.id);
 fitFootwear(ghost,look.id);
 parts.robe.geometry=model.shell;frayedHems.geometry=model.panels;
 coatMotion.setStyle(look.id);
 coatMotion.replace(parts.robe,frayedHems);
}
