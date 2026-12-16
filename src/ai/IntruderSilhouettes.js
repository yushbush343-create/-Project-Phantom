import * as T from 'three';
import {batchDecor} from '../world/BatchDecor.js';

// [height, half-width, half-depth, forward offset, lateral offset].
// These are separate garment meshes, not scales on a shared coat.
const specs={
 shroud:{name:'Sealed sack',color:0x716657,sides:8,form:2,hood:'sack',
  rings:[[.29,.25,.18,0,0],[.55,.28,.20,0,0],[.82,.30,.21,0,0],[1.15,.30,.21,0,0],[1.39,.19,.16,0,0]],tails:[[-.17,.60,.17,.30,.20,.10],[.16,.64,.21,.29,.19,.10]]},
 small:{name:'Low runner',color:0x565d48,sides:8,form:2,hood:'close',
  rings:[[.76,.24,.185,-.02],[.86,.25,.182,0],[1.02,.29,.205,-.03],[1.25,.35,.23,-.065],[1.40,.19,.14,-.05]],tails:[[-.23,.81,.24,.12,.14,.03],[.22,.83,.26,.10,.14,.03]]},
 heavy:{name:'Kiln suit',color:0x6d473a,sides:8,form:1.3,hood:'bell',
  rings:[[.65,.34,.24,0],[.81,.35,.28,0],[1.02,.42,.30,0],[1.25,.43,.29,0],[1.42,.28,.23,0]],tails:[[0,.86,-.28,.40,.34,.09]]},
 stoop:{name:'Humped carrier',color:0x514a3d,sides:9,form:1.4,hood:'cowl',
  rings:[[.47,.21,.18,.04,-.04],[.76,.30,.23,.06,-.06],[1.04,.37,.28,.11,-.10],[1.25,.34,.29,.14,-.14],[1.46,.19,.21,.09,-.13]],tails:[[-.23,1.00,.19,.53,.17,.14],[.14,.81,-.17,.26,.15,.10]]},
 rainwatch:{name:'Storm cape',color:0x776844,sides:7,form:1.3,hood:'rain',
  rings:[[.22,.42,.30,.04],[.51,.50,.34,.03],[.79,.48,.30,.03],[1.11,.40,.24,.01],[1.29,.32,.23,0],[1.44,.17,.16,0]],tails:[[-.31,.69,.25,.45,.22,.17],[.26,.68,.27,.38,.25,.12]]},
 cinder:{name:'Furnace frame',color:0x4a5359,sides:4,form:1.4,hood:null,
  rings:[[.65,.20,.185,0],[.85,.18,.17,0],[1.04,.24,.20,0],[1.22,.35,.24,0],[1.39,.19,.17,0]],tails:[[0,.86,.17,.22,.21,.07]]},
 groundskeeper:{name:'Harvest apron',color:0x526348,sides:7,form:1.8,hood:null,
  rings:[[.70,.29,.19,0],[.89,.31,.22,0],[1.06,.30,.225,0],[1.22,.34,.215,0],[1.37,.18,.15,0]],tails:[[-.07,1.06,-.245,.59,.49,.045],[.25,.79,.16,.23,.16,.08]]},
 drifter:{name:'Split duster',color:0x34353d,sides:7,form:1.4,hood:'tower',
  rings:[[.36,.18,.17,.05],[.65,.22,.18,.025],[.86,.21,.18,0],[1.16,.26,.19,0],[1.40,.13,.12,0]],tails:[[-.15,.86,.16,.68,.19,.26],[.15,.81,.19,.61,.17,.24],[.03,.64,-.165,.44,.12,.06]]},
 'night-porter':{name:'Station uniform',color:0x34495a,sides:8,form:2.6,hood:null,
  rings:[[.57,.24,.18,0],[.72,.25,.185,0],[.91,.20,.18,0],[1.13,.29,.21,0],[1.31,.35,.217,0],[1.43,.18,.14,0]],tails:[[-.12,.76,.156,.29,.17,.14],[.13,.77,.156,.27,.17,.11]]},
 warped:{name:'One-sided padding',color:0x655063,sides:8,form:1.5,hood:'band',
  rings:[[.63,.23,.18,0,.04],[.79,.25,.22,0,.04],[1.04,.35,.21,-.02,.10],[1.23,.39,.27,-.02,.12],[1.43,.19,.16,0,.045]],tails:[[.29,.92,.15,.50,.23,.11],[-.18,.73,.02,.14,.15,.03]]}
};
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
function shell(s,i){
 const p=[],ix=[],c=[],n=s.sides;
 for(const [row,[y,w,d,dz=0,dx=0]] of s.rings.entries()){
  for(let k=0;k<n;k++){
   const a=(k+.5)*Math.PI*2/n,nx=Math.sin(a),nz=Math.cos(a),fold=1+.047*Math.cos(k*2.4+row*.58+i);
   const pow=v=>Math.sign(v)*Math.abs(v)**(1/s.form);
   const uneven=row===0?(i===3?.14*nx:i===9?.17*nx:.03*Math.cos(k*2.9+i)):0;
   p.push(dx+w*pow(nx)*fold,y+uneven,dz+d*pow(nz)*fold);
   const shade=Math.max(.31,.67+.22*nz-.15*(row/s.rings.length)+.093*Math.cos(k*2.8+i));
   c.push(shade,shade*.98,shade*.94);
   if(row<s.rings.length-1){const a=row*n+k,b=row*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
  }
 }
 const top=p.length/3,last=s.rings.at(-1);
 p.push(last[4]??0,last[0],last[3]??0);c.push(.66,.65,.62);
 for(let k=0;k<n;k++)ix.push(top,top-n+k,top-n+(k+1)%n);
 return geometry(p,ix,c);
}
function panels(s){
 const p=[],ix=[],c=[];
 for(const [x,top,z,h,w,sweep] of s.tails){
  const b=p.length/3;
  for(let row=0;row<4;row++){
   const t=row/3;
   for(let q=0;q<3;q++){
    const u=q-1;
    p.push(x+u*w*(.43+.12*t),top-h*t+(row===3?.028*u:0),z+sweep*t*t+(q===1?-.026:.008));
    const tone=.64-t*.17+(q===1?.10:0);
    c.push(tone,tone*.97,tone*.90);
    if(row<3&&q<2){const n=b+row*3+q;ix.push(n,n+1,n+3,n+1,n+4,n+3);}
   }
  }
 }
 return geometry(p,ix,c);
}
function sculpt( id ){
 const o=new T.Group();
 const leather=0x2e2723,steel=0x6a665c,canvas=0x7c694f,dark=0x252925;
 switch(id){
 case 'shroud':
  solid(o,dark,.069,.62,.057,.166,1.01,-.228,-.46);
  solid(o,canvas,.17,.14,.061,-.11,.88,-.24,.24);
  for(let i=0;i<4;i++)solid(o,leather,.071,.019,.022,-.078+i*.029,1.10-i*.050,-.230,-.45);
  break;
 case 'small':
  solid(o,leather,.43,.10,.052,0,.89,-.223);
  solid(o,steel,.069,.073,.065,-.063,.89,-.259);
  for(const x of [-.19,.19])oval(o,dark,.125,.135,.085,x,1.17,-.172);
  solid(o,canvas,.14,.17,.064,.18,.99,-.239,.12);
  break;
 case 'heavy':
  for(const x of [-.38,.38])oval(o,leather,.205,.199,.196,x,1.234,.01,Math.sign(x)*.17);
  oval(o,0x896d4f,.34,.23,.11,0,1.11,-.249);
  for(const y of [.94,1.027,1.114,1.2])solid(o,steel,.386,.031,.078,0,y,-.336,.035);
  solid(o,dark,.49,.08,.07,0,.81,-.285);
  break;
 case 'stoop':
  oval(o,0x79664a,.255,.371,.257,-.19,1.23,.34,-.35);
  solid(o,leather,.053,.63,.048,-.095,1.05,-.154,-.47);
  solid(o,canvas,.19,.29,.065,.145,.96,-.167,.36);
  solid(o,steel,.105,.06,.05,-.159,1.294,-.13,-.30);
  break;
 case 'rainwatch':
  // A smooth cape, not a jacket with chest gear. Fastens at collar only.
  solid(o,canvas,.225,.052,.061,0,1.28,-.236,.05);
  for(const x of [-.091,0,.091])solid(o,leather,.024,.027,.031,x,1.22,-.267);
  break;
 case 'cinder':
  for(const x of [-.366,.366])solid(o,0x6a6d68,.213,.135,.376,x,1.23,.04,Math.sign(x)*.22);
  solid(o,steel,.302,.30,.074,0,1.10,-.232,.07);
  for(const x of [-.097,0,.097])solid(o,leather,.022,.204,.027,x,1.10,-.281,.07);
  solid(o,dark,.174,.193,.22,.118,1.029,.267,-.09);
  break;
 case 'groundskeeper':
  for(const x of [-.145,.145])solid(o,leather,.042,.385,.05,x,1.18,-.243,x*.6);
  solid(o,0x80694c,.399,.21,.052,-.062,1.085,-.265,-.05);
  solid(o,leather,.18,.079,.035,.02,1.045,-.304,.09);
  solid(o,canvas,.35,.046,.039,-.063,.87,-.234,-.14);
  break;
 case 'drifter':
  for(const side of [-1,1])solid(o,0x524e50,.080,.52,.058,side*.135,1.04,-.173,-side*.17);
  solid(o,canvas,.24,.086,.046,0,1.31,-.211,.04);
  break;
 case 'night-porter':
  for(const side of [-1,1]){
   solid(o,0x4f5966,.136,.45,.052,side*.087,1.16,-.211,side*.24);
   solid(o,0x776748,.204,.061,.286,side*.25,1.30,.04,side*.30);
   for(const y of [.77,.90,1.04])solid(o,steel,.027,.024,.025,side*.091,y,-.24);
  }
  solid(o,canvas,.147,.038,.018,.171,1.232,-.233,.05);
  break;
 case 'warped':
  oval(o,0x77665b,.281,.194,.196,.41,1.208,.07,-.46);
  for(let i=0;i<4;i++)solid(o,canvas,.158,.041,.06,.425-i*.029,1.22-i*.075,-.138,-.48);
  solid(o,leather,.083,.61,.042,.15,1.035,-.238,.64);
  break;
 }
 batchDecor(o);return o;
}
function hood(id,type){
 const h=new T.Group(),black=0x211f1b;
 switch(type){
 case 'sack':
  solid(h,0x625a4f,.340,.510,.362,0,.055,.086,.045,.04);
  solid(h,0x493d32,.244,.066,.244,0,-.209,.099,.045);
  solid(h,0x82725d,.026,.457,.025,-.149,.053,-.106,.07);
  break;
 case 'close':
  oval(h,black,.197,.192,.204,0,.031,.131);
  solid(h,0x605a41,.312,.087,.303,0,.114,.133,-.04);
  break;
 case 'bell':
  oval(h,0x6b4e3c,.293,.233,.256,0,.041,.09);
  solid(h,0x6d5d49,.55,.094,.391,0,-.135,.095);
  break;
 case 'cowl':
  oval(h,0x625a49,.185,.208,.162,-.035,.022,.067,-.22);
  oval(h,0x443b32,.232,.129,.202,-.075,-.134,.108,-.26);
  break;
 case 'rain':
  oval(h,0x76683e,.285,.215,.238,0,.018,.091);
  solid(h,0x6b5c4a,.400,.098,.279,0,-.137,.099);
  break;
 case 'tower':
  oval(h,0x3b3a41,.141,.365,.155,0,.078,.097);
  solid(h,0x4b4744,.214,.057,.242,0,-.208,.091);
  break;
 case 'band':
  oval(h,0x54464c,.196,.229,.199,.03,.038,.095,-.17);
  solid(h,0x746554,.329,.112,.309,.054,.131,.06,-.22);
  break;
 }
 batchDecor(h);return h;
}
export function installIntruderSilhouettes(torso,neck){
 const models={};
 for(const [i,[id,s]] of Object.entries(specs).entries()){
  const details=sculpt(id),head=hood(id,s.hood);
  details.name=s.name;details.visible=false;torso.add(details);
  head.name=s.name+' head';head.visible=false;neck.add(head);
  models[id]={details,head,shell:shell(s,i),panels:panels(s),color:s.color,name:s.name};
 }
 return models;
}
export function fitIntruderSilhouette(ghost,look){
 const {silhouettes,parts,coatMotion,intruderKit,neck,frayedHems}=ghost.userData;
 const model=silhouettes[look.id];
 for(const s of Object.values(silhouettes)){s.details.visible=s===model;s.head.visible=s===model;}
 parts.hood.visible=false;
 ghost.userData.construction.details.visible=false;
 intruderKit.gear.visible=false;
 model.details.scale.y=look.height;
 model.head.position.copy(parts.hood.position);
 model.head.position.y-=.02;
 model.head.position.z-=.12;
 parts.robe.material.color.setHex(model.color);
 frayedHems.material.color.setHex(model.color).multiplyScalar(1.08);
 parts.robe.geometry=model.shell;frayedHems.geometry=model.panels;
 coatMotion.replace(parts.robe,frayedHems);
}
