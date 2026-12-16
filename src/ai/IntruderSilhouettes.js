import * as T from 'three';
import {batchDecor} from '../world/BatchDecor.js';
import {COAT_STYLE} from './CoatStyles.js';

// [height, half-width, half-depth, forward offset, lateral offset].
// These are separate garment meshes, not scales on a shared coat.
const specs={
 shroud:{name:'Blind sack',color:0x5c534b,sides:8,form:2,hood:'sack',
  rings:[[.29,.25,.18,0,0],[.55,.28,.20,0,0],[.82,.30,.21,0,0],[1.15,.30,.21,0,0],[1.39,.19,.16,0,0]],tails:[[-.17,.60,.17,.30,.20,.10],[.16,.64,.21,.29,.19,.10]]},
 small:{name:'Low runner',color:0x43473e,sides:8,form:2,hood:'close',
  rings:[[.76,.24,.185,-.02],[.86,.25,.182,0],[1.02,.29,.205,-.03],[1.25,.35,.23,-.065],[1.40,.19,.14,-.05]],tails:[[-.23,.81,.24,.12,.14,.03],[.22,.83,.26,.10,.14,.03]]},
 heavy:{name:'Split-shoulder Mourner',color:0x514844,sides:7,form:2.5,hood:'cowl',
  rings:[[.34,.14,.13,.062,-.027],[.69,.169,.16,.05,.008],[.89,.200,.18,.032,.020],[1.12,.269,.196,.009,.036],[1.31,.31,.198,.032,.046],[1.45,.12,.150,.058,.062]],
  tails:[[-.241,1.228,.136,.76,.194,.34],[.205,1.07,-.159,.88,.17,.10],[.036,.88,.148,.65,.145,.30],[-.116,.91,-.196,.44,.166,.047]]},
 stoop:{name:'Humped carrier',color:0x514a3d,sides:9,form:1.4,hood:'cowl',
  rings:[[.47,.21,.18,.04,-.04],[.76,.30,.23,.06,-.06],[1.04,.37,.28,.11,-.10],[1.25,.34,.29,.14,-.14],[1.46,.19,.21,.09,-.13]],tails:[[-.23,1.00,.19,.53,.17,.14],[.14,.81,-.17,.26,.15,.10]]},
 rainwatch:{name:'Torn rain veil',color:0x4a4a37,sides:7,form:1.5,hood:'rain',
  rings:[[.27,.28,.22,.14,.11],[.48,.43,.31,.13,.09],[.75,.54,.37,.08,.07],[1.01,.49,.31,.035,.04],[1.26,.30,.23,0,0],[1.46,.15,.16,0,0]],
  tails:[[-.32,.96,.27,.62,.20,.17],[.25,.80,.24,.34,.25,.13]]},
 cinder:{name:'Wire-hood runner',color:0x303633,sides:5,form:1.18,hood:null,
  rings:[[.78,.17,.146,0],[.95,.161,.168,0],[1.09,.210,.176,0],[1.20,.336,.213,0],[1.33,.319,.212,0],[1.46,.11,.127,0]],
  tails:[[.02,1.04,.177,.53,.13,.21],[-.12,.72,-.117,.16,.11,.07]]},
 groundskeeper:{name:'Harvest effigy',color:0x4d4734,sides:8,form:2.1,hood:null,
  rings:[[.49,.35,.21,.015,-.035],[.68,.37,.205,0,-.03],[.90,.27,.20,0,-.02],[1.11,.26,.20,0],[1.32,.34,.19,0],[1.46,.15,.13,0]],
  tails:[[-.17,1.00,-.229,.64,.33,.075],[.27,.87,.17,.22,.15,.079],[-.25,.71,.08,.46,.10,.13]]},
 drifter:{name:'Split duster',color:0x2c3033,sides:7,form:1.4,hood:'tower',
  rings:[[.36,.18,.17,.05],[.65,.22,.18,.025],[.86,.21,.18,0],[1.16,.26,.19,0],[1.40,.13,.12,0]],tails:[[-.15,.86,.16,.68,.19,.26],[.15,.81,.19,.61,.17,.24],[.03,.64,-.165,.44,.12,.06]]},
 'night-porter':{name:'Porcelain usher',color:0x353537,sides:8,form:2.6,hood:null,
  rings:[[.57,.24,.18,0],[.72,.25,.185,0],[.91,.20,.18,0],[1.13,.29,.21,0],[1.31,.35,.217,0],[1.43,.18,.14,0]],tails:[[-.12,.76,.156,.29,.17,.14],[.13,.77,.156,.27,.17,.11]]},
 warped:{name:'Uneven ward',color:0x53413d,sides:8,form:1.5,hood:'band',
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
 const g=geometry(p,ix,c);
 g.setAttribute('drape',new T.Float32BufferAttribute(pins,1));
 g.setAttribute('strip',new T.Float32BufferAttribute(strips,1));
 return g;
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
  // Thin ribcage line, steep folded collar and one high scapular panel.
  oval(o,0x413432,.169,.173,.102,.161,1.22,.159,-.28);
  solid(o,leather,.295,.053,.064,.076,.847,-.171,.07);
  solid(o,0x675247,.15,.39,.051,.154,1.138,-.201,-.51);
  solid(o,canvas,.119,.34,.045,-.105,1.172,-.160,.39);
  for(let i=0;i<5;i++)solid(o,0x7b6b5e,.038,.014,.016,.052+i*.016,1.033-i*.045,-.196,.72);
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
  // Bare silhouette around the waist; vertical canvas ribs, not plates.
  for(const x of [-.137,0,.137])solid(o,x===0?leather:0x5a5747,.034,.56,.042,x,1.113,-.197,x*.78);
  solid(o,canvas,.335,.060,.062,0,1.24,-.209,.14);
  for(const side of [-1,1])oval(o,0x353831,.117,.098,.133,side*.316,1.179,0,side*.26);
  solid(o,leather,.337,.085,.075,0,.843,-.182,-.08);
  oval(o,0x50493e,.118,.241,.126,0,1.097,.255);
  break;
 case 'groundskeeper':
  solid(o,0x6b5b3e,.353,.302,.051,-.136,1.101,-.232,-.13);
  for(let i=0;i<4;i++)solid(o,leather,.041,.366,.045,-.285+i*.09,1.16,-.251,-.25);
  solid(o,canvas,.558,.079,.046,-.043,.83,-.25,-.10);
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
  oval(o,0x654746,.281,.194,.196,.41,1.208,.07,-.46);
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
 case 'roundwrap':
  oval(h,0x56463c,.251,.261,.243,0,.044,.088);
  oval(h,0x3e3933,.251,.128,.178,0,-.160,.095);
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
  models[id]={details,head,shell:shell(s,i),panels:panels(s,COAT_STYLE[id],id),color:s.color,name:s.name};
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
 frayedHems.material.color.setHex(model.color).multiplyScalar(1.08);
 parts.robe.geometry=model.shell;frayedHems.geometry=model.panels;
 coatMotion.setStyle(look.id);
 coatMotion.replace(parts.robe,frayedHems);
}
