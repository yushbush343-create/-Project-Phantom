import * as THREE from 'three';
import { batchDecor } from '../world/BatchDecor.js';
import { INTRUDER_MOTION } from './IntruderMotion.js';
import {fitHandSleeves} from './IntruderHands.js';
import { fitIntruderKit } from './IntruderKit.js';

// Exactly ten case appearances. The key selects a model, never a ghost.
const looks=[
 ['shroud',.82,1.11,.79,1.14,0x252526,0x8c8274,[.05,.02,.04]],
 ['small',.88,.94,1.05,1.04,0x444349,0x9a8f7c,[.22,-.08,.02]],
 ['heavy',.95,1.0,.88,1.28,0x68676a,0x897f79,[.18,.03,.14]],
 ['rainwatch',.95,1.05,1.09,.79,0x777069,0x3d3938,[-.02,.17,.07]],
 ['night-porter',.91,1.02,.89,.95,0x282528,0x8d806d,[-.05,-.11,.13]],
 ['groundskeeper',.98,1.02,1.03,1.07,0x665943,0x85725c,[.12,.11,.15]],
 ['cinder',.94,1.02,.89,1.15,0x313438,0x5b5047,[.36,-.04,.01]],
 ['stoop',.96,1.02,1.08,1.24,0x555357,0x665c57,[.00,.04,.08]],
 ['drifter',.83,1.03,.90,1.09,0x6f6558,0x8c7e70,[-.04,.02,.10]],
 ['warped',.88,1.04,1.12,1.11,0x403b38,0x8c8274,[.04,.02,.10]]
];
export const GHOST_LOOKS=Object.freeze(looks.map(([id,width,height,hoodWidth,armLength,robe,face,cut])=>
  Object.freeze({id,width,height,hoodWidth,armLength,robe,face,cut:Object.freeze(cut),motion:INTRUDER_MOTION[id]})));

export function rollGhostLook(random=globalThis.crypto){
  // Keep cosmetic randomness independent of ghost selection, rare-trait rolls and case evidence.
  const draw=new Uint32Array(1);
  random.getRandomValues(draw);
  return Math.floor(draw[0]*GHOST_LOOKS.length/0x100000000);
}

function mantleGeometry(){
 const rings=[[.46,.18,.25],[.42,.43,.245],[.355,.88,.235],[.43,1.22,.25],[.24,1.44,.18]];
 const points=[],colors=[],indices=[],sides=10;
 rings.forEach(([x,y,z],r)=>{
  for(let i=0;i<sides;i++){
   const a=i/sides*Math.PI*2;
   const fold=1+Math.sin(i*3.411+r*.45)*(.071+r*.012);
   const hem=r===0?[.05,.13,-.02,.17,.03,.11,-.04,.16,.01,.17][i]:Math.sin(i*2.12+r)*.024;
   points.push(Math.sin(a)*x*fold,y+hem,Math.cos(a)*z*fold+(r===4?.055:0));
   const seam=(i===4||i===6? .09 : 0);
   const shade=.32+.40*r/(rings.length-1)+.24*Math.cos(a+.67)+.11*Math.sin(i*2.43)+seam;
   colors.push(shade*.94,shade,shade*1.04);
  }
 });
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<sides;i++){
  const l=r*sides+i, n=r*sides+(i+1)%sides, t=l+sides, q=n+sides;
  indices.push(l,n,t,n,q,t);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 return g;
}
const mantle=mantleGeometry();
export function makeGhostMantle(){return mantle;}
export function makeGhostFace(){
 const geo=new THREE.IcosahedronGeometry(.228,2);
 const pos=geo.attributes.position, colors=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const jaw=y<-.05?(1+(y+.05)*1.85):1;
  const cheek=.68+.19*(y+.23)/.46+.12*Math.sin(19*x+5*y)-.15*Math.exp(-78*(y-.03)**2);
  pos.setXYZ(i,x*jaw,y,z-.07*Math.exp(-200*(y+.05)**2));
  colors.push(cheek*.95,cheek,cheek*1.02);
 }
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 return geo;
}
export function applyGhostLook(ghost,index){
 const look=GHOST_LOOKS[index];
 if(!look)throw new RangeError('Unknown visual ghost look');
 const {robe,hood,head,arms,aura,halo,eyeMaterial,handMaterial}=ghost.userData.parts;
 robe.material.color.setHex(look.robe);
 robe.scale.set(1,look.height,1);robe.position.y=.014;
 hood.material.color.setHex(look.robe).multiplyScalar(.83);
 hood.position.set(look.id==='warped'?.08:0,1.58*look.height,look.id==='stoop'?-.16:0);
 hood.scale.set(.85*look.hoodWidth,1.14,.88);
 hood.visible=false;
 hood.rotation.z=look.id==='warped'?-.23:0;
 head.material.color.setHex(look.face).lerp(new THREE.Color(0x7a8481),.27);
 head.position.set(look.id==='warped'?.08:0,1.55*look.height,-.194+(look.id==='stoop'?-.16:0));
 head.visible=false;
 aura.visible=false;
 eyeMaterial.color.setHex(0x101414);
 handMaterial.color.setHex(look.face).multiplyScalar(.73);
 ghost.userData.walkRig.material.color.setHex(look.robe).multiplyScalar(.59);
 ghost.userData.walkRig.leather.color.setHex(look.robe).multiplyScalar(.83);
 halo.visible=false;
 arms.forEach((arm,i)=>{
  const side=i===0?-1:1;
  arm.material.color.setHex(look.robe).multiplyScalar(.9);
  arm.position.set(side*.42*look.motion.body.shoulders,1.19*look.height+side*look.motion.pose.roll*.23,0);
  arm.visible=look.id!=='rainwatch';
  const width=['shroud','drifter','warped'].includes(look.id)?.68:look.motion.body.armBulk;
  arm.scale.set(width,look.armLength*look.motion.body.arms*(look.id==='warped'&&i===1?.94:1),width);
  const {hand,bars,lower,wooden,skin}=ghost.userData.parts.armRig[i];
  const jointed=look.id==='warped'||look.id==='groundskeeper'&&i===1;
  bars.visible=jointed;lower.visible=!jointed;
  wooden.color.setHex(look.id==='warped'?0x3c3429:0x62503b);
  skin.color.setHex(look.id==='warped'?0x776e5a:0x5f5142);
  hand.position.z=-.011;
 });
 const faceDetails=ghost.userData.faceDetails;
 for(const mesh of faceDetails){
  const [x,y,z]=mesh.userData.faceRest;
  mesh.position.set(x+head.position.x,y+(head.position.y-1.55),z+(head.position.z+.194));
  mesh.visible=false;
 }
 const trim=ghost.userData.construction;
 trim.details.scale.y=look.height;
 for(const [i,style] of trim.wardrobe.entries())style.visible=i===index;
 trim.cloth.color.setHex(look.robe).multiplyScalar(.63);
 trim.lining.color.setHex(look.robe).lerp(new THREE.Color(0x82745c),.25);
 trim.bone.color.setHex(look.face).multiplyScalar(.8);
 trim.brow.visible=head.visible&&look.id!=='small';
 trim.brow.position.set(head.position.x,head.position.y+.056,head.position.z-.151);
 trim.brow.rotation.z=look.id==='warped'?.17:-.11;
 trim.brow.scale.x=look.id==='formal'?.92:1.12;
 trim.faceShadow.visible=head.visible;
 trim.faceShadow.position.set(head.position.x,head.position.y+.038,head.position.z-.12);
 trim.shoulders.forEach((piece,i)=>{piece.position.x=(i===0?-1:1)*(look.id==='heavy'?.35:.285);});
 ghost.userData.frayedHems?.material.color.setHex(look.robe).multiplyScalar(.86);
 fitIntruderKit(ghost,look);
 fitHandSleeves(ghost,look);
 ghost.scale.set(look.width,1,1);
 return look;
}

function ghostPiece(geometry,material,x,y,z){
 const mesh=new THREE.Mesh(geometry,material);
 mesh.position.set(x,y,z);return mesh;
}

export function addGhostConstruction(ghost){
 const details=new THREE.Group();details.name='ShroudShouldersAndHands';ghost.add(details);
 const cloth=new THREE.MeshStandardMaterial({color:0x413529,roughness:.91,emissive:0x292219,emissiveIntensity:.15});
 const lining=new THREE.MeshStandardMaterial({color:0x746c57,roughness:.93,emissive:0x2c241b,emissiveIntensity:.16});
 const bone=new THREE.MeshStandardMaterial({color:0x756451,roughness:.85,emissive:0x30281c,emissiveIntensity:.12});
 const shoulders=[];
 for(const side of [-1,1]){
  const outer=ghostPiece(new THREE.DodecahedronGeometry(.205,0),cloth,side*.285,1.212,.001);
  outer.scale.set(1.13,.61,.85);outer.rotation.z=side*.32;details.add(outer);shoulders.push(outer);
  const strip=ghostPiece(new THREE.BoxGeometry(.085,.89,.018),lining,side*.224,.86,-.215);
  strip.rotation.z=side*.111;details.add(strip);

 }
 const brow=ghostPiece(new THREE.BoxGeometry(.27,.054,.014),cloth,0,1.643,-.336);
 brow.rotation.z=-.09;details.add(brow);
 const wardrobe=GHOST_LOOKS.map(look=>{
  const style=new THREE.Group();style.name='Wardrobe-'+look.id;
  const box=(w,h,d,m,x,y,z,tilt=0)=>{
   const mesh=ghostPiece(new THREE.BoxGeometry(w,h,d),m,x,y,z);
   mesh.rotation.z=tilt;style.add(mesh);
  };
  if(look.id==='shroud'||look.id==='warped'){
   for(let seam=0;seam<5;seam++)box(.029,.012,.014,bone,-.07+seam*.037,1.15-.05*Math.sin(seam*.61),-.257,-.19+seam*.063);
  }
  switch(look.id){
   case 'shroud':
    box(.235,.055,.08,lining,-.132,1.368,-.221,.38);box(.235,.055,.08,lining,.132,1.368,-.221,-.38);
    box(.030,.64,.012,bone,.013,.928,-.251,.08);break;
   case 'small':
    box(.265,.081,.047,lining,0,1.32,-.233);box(.10,.32,.045,cloth,-.086,1.13,-.239,.19);break;
   case 'heavy':
    box(.18,.25,.22,cloth,-.405,1.19,-.047,.16);box(.18,.25,.22,cloth,.405,1.19,-.047,-.16);
    box(.28,.035,.045,bone,0,1.058,-.241,.10);break;
   case 'stoop':
    box(.205,.39,.29,cloth,0,1.28,.14,-.16);box(.07,.48,.04,lining,.23,.79,-.21,.28);break;
   case 'drifter':
    box(.09,.50,.07,cloth,-.184,.26,-.115,.22);box(.075,.43,.063,lining,.143,.32,-.108,-.25);break;
   case 'warped':
    box(.19,.31,.15,cloth,.38,1.19,-.065,-.38);box(.058,.29,.026,lining,-.13,.74,-.24,.68);break;
   case 'rainwatch':
    box(.60,.145,.185,cloth,0,1.281,-.115);
    box(.17,.63,.031,lining,-.063,1.035,-.249,.08);
    for(const y of [.78,.92,1.06,1.20])box(.026,.023,.020,bone,-.04,y,-.282,.10);
    box(.194,.133,.035,cloth,.205,.87,-.204,-.18);break;
   case 'cinder':
    box(.61,.253,.048,cloth,0,1.114,-.259,.05);
    box(.19,.244,.041,lining,-.173,1.06,-.291,-.06);
    box(.21,.08,.115,cloth,.26,1.31,.02,.16);
    box(.58,.067,.035,bone,0,.913,-.270,.02);
    box(.096,.051,.045,lining,.13,.912,-.303,.02);break;
   case 'groundskeeper':
    box(.35,.32,.047,lining,-.096,1.122,-.253,-.15);
    box(.18,.091,.032,bone,-.116,1.12,-.281,-.13);
    box(.064,.40,.029,cloth,.188,1.174,-.239,.34);
    box(.21,.13,.054,cloth,.18,.898,-.234,-.18);break;
   case 'night-porter':
    box(.157,.474,.051,lining,-.098,1.19,-.230,-.27);
    box(.145,.439,.051,lining,.128,1.18,-.225,.24);
    for(const y of [.79,.92,1.052])for(const x of [-.138,.129])
     box(.030,.029,.025,bone,x,y,-.267,.09);
    box(.197,.068,.033,bone,.177,1.244,-.237,-.09);break;
  }
  batchDecor(style);details.add(style);return style;
 });
 const cavity=new THREE.Shape();
 cavity.moveTo(-.12,.115);cavity.quadraticCurveTo(0,.159,.12,.10);
 cavity.lineTo(.08,.028);cavity.quadraticCurveTo(-.014,.075,-.114,.017);cavity.closePath();
 const faceShadow=ghostPiece(new THREE.ShapeGeometry(cavity),new THREE.MeshBasicMaterial({color:0x2d3b40,
  side:THREE.DoubleSide,transparent:true,opacity:.69,depthWrite:false}),0,1.58,-.32);
 faceShadow.renderOrder=2;ghost.add(faceShadow);
 ghost.userData.construction={details,cloth,lining,bone,brow,shoulders,wardrobe,faceShadow};
}

export function addGhostEntranceFX(ghost){
 const positions=[],alpha=[],n=8;
 for(let i=0;i<n;i++){
  const angle=i*2.39996,r=.38+(i%3)*.077,y=.21+i*.157;
  const x=Math.sin(angle)*r,z=Math.cos(angle)*r;
  positions.push(x-.021,y-.07,z,x+.021,y+.104,z+.02,x+.058,y+.06,z);
  alpha.push(.42,.9,.66);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 const colors=[];for(const a of alpha)colors.push(a*.73,a*.88,a);
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const mat=new THREE.MeshBasicMaterial({color:0x829ba8,vertexColors:true,transparent:true,side:THREE.DoubleSide,opacity:.0,depthWrite:false});
 const streaks=new THREE.Mesh(geometry,mat);streaks.name='ShroudEntranceFlakes';ghost.add(streaks);
 ghost.userData.entranceFX=streaks;
 const puffGeo=new THREE.BufferGeometry(), puffPos=[];
 for(let i=0;i<17;i++){
  const direction=i*2.39996, r=.30+((i*13)%8)*.06;
  puffPos.push(Math.sin(direction)*r,.14+((i*7)%17)*.087,Math.cos(direction)*r);
 }
 puffGeo.setAttribute('position',new THREE.Float32BufferAttribute(puffPos,3));
 const air=new THREE.Points(puffGeo,new THREE.PointsMaterial({color:0xadc4ce,size:.036,opacity:.31,
   transparent:true,depthWrite:false,sizeAttenuation:true}));
 air.name='ColdShroudDust';ghost.add(air);ghost.userData.air=air;
}
