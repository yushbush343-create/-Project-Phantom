import * as THREE from 'three';
import { batchDecor } from '../world/BatchDecor.js';

const looks=[
 ['shroud',.83,1.07,.89,.95,0x556369,0xa2afa7],
 ['small',.73,.79,1.03,.76,0x695d55,0xa4a295],
 ['heavy',1.22,.96,.90,1.04,0x514c4a,0xb2a390],
 ['stoop',.96,.87,1.08,1.05,0x534d5c,0xc0a9a1],
 ['long-limb',.86,1.02,.93,1.28,0x44595c,0xa7bab0],
 ['veil',1.0,1.00,1.24,.90,0x61636a,0xa6b4b8],
 ['layers',1.09,1.00,1.02,1.06,0x655d58,0xbbaa97],
 ['drifter',.75,1.09,.90,.72,0x465661,0xaeb4b2],
 ['formal',.95,.98,.84,1.00,0x55525d,0xb5b6ad],
 ['warped',1.02,1.02,1.12,1.13,0x514c58,0xb19e9c]
];
export const GHOST_LOOKS=Object.freeze(looks.map(([id,width,height,hoodWidth,armLength,robe,face])=>
  Object.freeze({id,width,height,hoodWidth,armLength,robe,face})));

export function rollGhostLook(){
  // Keep cosmetic randomness independent of ghost selection, rare-trait rolls and case evidence.
  const draw=new Uint32Array(1);
  globalThis.crypto.getRandomValues(draw);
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
 const {robe,hood,head,arms,aura,halo,eyeMaterial}=ghost.userData.parts;
 robe.material.color.setHex(look.robe);
 robe.scale.set(1,look.height,1);robe.position.y=look.id==='drifter'?.16:0;
 hood.material.color.setHex(look.robe).multiplyScalar(.83);
 hood.position.set(look.id==='warped'?.08:0,1.58*look.height,look.id==='stoop'?-.16:0);
 hood.scale.set(.85*look.hoodWidth,1.14,.88);
 hood.rotation.z=look.id==='warped'?-.23:0;
 head.material.color.setHex(look.face).lerp(new THREE.Color(0x7a8481),.27);
 head.position.set(look.id==='warped'?.08:0,1.55*look.height,-.194+(look.id==='stoop'?-.16:0));
 head.visible=look.id!=='veil';
 aura.material.color.setHex(0x79909c);
 eyeMaterial.color.setHex(0xb6c6bb);
 halo.visible=false;
 arms.forEach((arm,i)=>{
  const side=i===0?-1:1;
  arm.material.color.setHex(look.robe).multiplyScalar(.9);
  arm.position.set(side*.43,.88*look.height,0);
  arm.scale.y=look.armLength*(look.id==='warped'&&i===1?.76:1);
 });
 const faceDetails=ghost.userData.faceDetails;
 for(const mesh of faceDetails){
  const [x,y,z]=mesh.userData.faceRest;
  mesh.position.set(x+head.position.x,y+(head.position.y-1.55),z+(head.position.z+.194));
  mesh.visible=head.visible && !/old-mouth/.test(mesh.name);
 }
 const trim=ghost.userData.construction;
 trim.details.scale.y=look.height;
 for(const [i,style] of trim.wardrobe.entries())style.visible=i===index;
 trim.cloth.color.setHex(look.robe).multiplyScalar(.63);
 trim.lining.color.setHex(look.robe).lerp(new THREE.Color(0x9db2a4),.26);
 trim.bone.color.setHex(look.face).multiplyScalar(.8);
 trim.brow.visible=head.visible&&look.id!=='small';
 trim.brow.position.set(head.position.x,head.position.y+.056,head.position.z-.151);
 trim.brow.rotation.z=look.id==='warped'?.17:-.11;
 trim.brow.scale.x=look.id==='formal'?.92:1.12;
 trim.faceShadow.visible=head.visible;
 trim.faceShadow.position.set(head.position.x,head.position.y+.038,head.position.z-.12);
 trim.shoulders.forEach((piece,i)=>{piece.position.x=(i===0?-1:1)*(look.id==='heavy'?.35:.285);});
 ghost.userData.frayedHems?.material.color.setHex(look.robe).lerp(new THREE.Color(0xa5bac0),.32);
 ghost.scale.set(look.width,1,1);
 return look;
}

function ghostPiece(geometry,material,x,y,z){
 const mesh=new THREE.Mesh(geometry,material);
 mesh.position.set(x,y,z);return mesh;
}

export function addGhostConstruction(ghost){
 const details=new THREE.Group();details.name='ShroudShouldersAndHands';ghost.add(details);
 const cloth=new THREE.MeshBasicMaterial({color:0x29383d,transparent:true,opacity:.93});
 const lining=new THREE.MeshBasicMaterial({color:0x738784,transparent:true,opacity:.89});
 const bone=new THREE.MeshBasicMaterial({color:0x879d97,transparent:true,opacity:.96});
 const shoulders=[];
 for(const side of [-1,1]){
  const outer=ghostPiece(new THREE.DodecahedronGeometry(.205,0),cloth,side*.285,1.212,.001);
  outer.scale.set(1.13,.61,.85);outer.rotation.z=side*.32;details.add(outer);shoulders.push(outer);
  const strip=ghostPiece(new THREE.BoxGeometry(.085,.89,.018),lining,side*.224,.86,-.215);
  strip.rotation.z=side*.111;details.add(strip);
  const wrist=ghostPiece(new THREE.CapsuleGeometry(.043,.15,2,5),bone,side*.427,.424,-.03);
  wrist.rotation.z=side*.22;details.add(wrist);
  for(let i=0;i<3;i++){
   const finger=ghostPiece(new THREE.BoxGeometry(.017,.12-.015*i,.018),bone,side*(.399+i*.028),.309,-.047-i*.009);
   finger.rotation.z=side*(.19+i*.075);details.add(finger);
  }
 }
 const brow=ghostPiece(new THREE.BoxGeometry(.27,.054,.014),cloth,0,1.643,-.336);
 brow.rotation.z=-.09;details.add(brow);
 const wardrobe=GHOST_LOOKS.map((look,i)=>{
  const style=new THREE.Group();style.name='Wardrobe-'+look.id;
  const box=(w,h,d,m,x,y,z,tilt=0)=>{
   const mesh=ghostPiece(new THREE.BoxGeometry(w,h,d),m,x,y,z);
   mesh.rotation.z=tilt;style.add(mesh);
  };
  if(i===0||i===4||i===6){
   for(let seam=0;seam<5;seam++)box(.029,.012,.014,bone,-.07+seam*.037,1.15-.05*Math.sin(seam*.61),-.257,-.19+seam*.063);
  }
  switch(i){
   case 0:
    box(.235,.055,.08,lining,-.132,1.368,-.221,.38);box(.235,.055,.08,lining,.132,1.368,-.221,-.38);
    box(.030,.64,.012,bone,.013,.928,-.251,.08);break;
   case 1:
    box(.265,.081,.047,lining,0,1.32,-.233);box(.10,.32,.045,cloth,-.086,1.13,-.239,.19);break;
   case 2:
    box(.18,.25,.22,cloth,-.405,1.19,-.047,.16);box(.18,.25,.22,cloth,.405,1.19,-.047,-.16);
    box(.28,.035,.045,bone,0,1.058,-.241,.10);break;
   case 3:
    box(.205,.39,.29,cloth,0,1.28,.14,-.16);box(.07,.48,.04,lining,.23,.79,-.21,.28);break;
   case 4:
    box(.053,.46,.045,lining,-.34,.52,-.072,-.14);box(.053,.46,.045,lining,.34,.52,-.072,.14);break;
   case 5:
    box(.34,.275,.028,cloth,0,1.57,-.275,.07);
    for(const x of [-.12,-.04,.04,.12])box(.014,.35,.014,lining,x,1.49,-.298,-.09);
    break;
   case 6:
    box(.36,.125,.028,lining,-.07,1.17,-.239,.38);box(.36,.085,.037,cloth,.093,.947,-.251,-.22);
    box(.32,.062,.035,lining,.061,.749,-.26,.29);break;
   case 7:
    box(.09,.50,.07,cloth,-.184,.26,-.115,.22);box(.075,.43,.063,lining,.143,.32,-.108,-.25);break;
   case 8:
    box(.09,.36,.052,lining,-.105,1.22,-.238,-.28);box(.09,.36,.052,lining,.105,1.22,-.238,.28);
    for(const y of [.88,.99,1.10])box(.025,.025,.022,bone,.015,y,-.246);break;
   case 9:
    box(.19,.31,.15,cloth,.38,1.19,-.065,-.38);box(.058,.29,.026,lining,-.13,.74,-.24,.68);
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
