import {CylinderGeometry} from 'three';

// Geometry fitted around the existing rig; shoulder/elbow/wrist anchors do not move.
// Three interior rings carry a fabric profile, rather than adding mesh layers.
const cuts={
 shroud:[1.07,1.15,1.13,.016,.009,.021], // heavy wool falls past the wrist
 small:[1.03,1.26,.96,.018,.026,.012], // oversized gathered shoulder
 heavy:[.94,1.00,.82,.023,.017,.031], // tight and torn under load
 rainwatch:[1.11,1.20,1.08,.014,.025,.018], // wide waxed sleeve
 'night-porter':[1.04,.93,.97,.009,.014,.014], // fitted mourning sleeve
 groundskeeper:[.90,1.15,.90,.026,.020,.012], // bunched workwear
 cinder:[1.08,.97,1.22,.008,.010,.011], // thick welding gauntlet under leather
 stoop:[.98,1.17,1.08,.021,.014,.023], // loose folded cotton
 drifter:[.89,1.20,.93,.028,.028,.038], // asymmetric pull across both arms
 warped:[.92,.87,.98,.011,.011,.007] // narrow suit sleeve over mannequin joints
};
const cache={};
function tailor(id,side){
 const key=id+':'+side;
 if(cache[key])return cache[key];
 const [upper,mid,cuff,grain,bias,wrinkle]=cuts[id],n=8,m=4;
 const cut=(isUpper)=>{
  const g=new CylinderGeometry(isUpper?.118:.099,isUpper?.088:.064,1,n,m);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),tip=.5-y,x=p.getX(i),z=p.getZ(i),angle=Math.atan2(z,x);
   // Pin radial displacement at the actual joint ends. Interior volume carries the folds.
   const ease=Math.sin(Math.PI*tip), wave=Math.sin(angle*3+tip*7.8+side*.66);
   const volume=(isUpper?upper+(mid-upper)*tip:mid+(cuff-mid)*tip)-1;
   const bend=ease*(volume+grain*8*wave+Math.sin(tip*10+angle)*wrinkle*7);
   const fitted=1+bend+(isUpper?0:(cuff-1)*tip*.56);
   const xShift=ease*side*bias*(isUpper?1:.55);
   const backFold=ease*wrinkle*Math.sin(tip*2.75+side*.4);
   p.setXYZ(i,x*fitted+xShift,isUpper?(y-.5)*.42:y,z*fitted+backFold);
  }
  g.computeVertexNormals();g.computeBoundingSphere();
  g.name='Blackthorn sleeve '+key+(isUpper?' shoulder':' forearm');
  return g;
 };
 return cache[key]=[cut(true),cut(false)];
}
const floorSleeves=new WeakMap();
function detachFloorMesh(mesh){
 const g=mesh.geometry.clone();
 mesh.geometry=g;
 floorSleeves.set(mesh,{rest:g.attributes.position.array.slice(),pressed:false});
}
function useFloorMesh(m,base,canPress){
 if(floorSleeves.has(m)){m.geometry.dispose();floorSleeves.delete(m);}
 m.geometry=base;
 if(canPress)detachFloorMesh(m);
}
export function fitCuffContact(mesh,base,canPress){
 useFloorMesh(mesh,base,canPress);
}
export function fitSleeveCuts(id,arms){
 for(const [i,arm] of arms.entries()){
  const [upper,lower]=tailor(id,i===0?-1:1);
  for(const [m,base] of [[arm.shoulder,upper],[arm.lower,lower]]){
   useFloorMesh(m,base,id==='small'||id==='heavy');
  }
 }
}


// Compress grounded fabric against the floor without moving the arm or wrist.
export function pressFloorSleeves(arms){
 for(const a of arms)for(const m of [a.shoulder,a.lower,a.rag]){
  const data=floorSleeves.get(m);if(!data||!m.visible||!a.shoulder.visible)continue;
  m.updateWorldMatrix(true,false);
  const e=m.matrixWorld.elements;
  if(m===a.rag&&e[13]>.36&&!data.pressed)continue;
  const ux=e[1],uy=e[5],uz=e[9];
  const inv=1/Math.max(ux*ux+uy*uy+uz*uz,1e-6);
  const {rest}=data,target=m.geometry.attributes.position;
  let pressed=false;
  for(let i=0;i<target.count;i++){
   const k=i*3,x=rest[k],y=rest[k+1],z=rest[k+2];
   const height=e[13]+ux*x+uy*y+uz*z, margin=.018;
   // A quadratic knee avoids a visible crease popping in on the first frame.
   const amount=height>=margin?0:height<=-.014?.002-height:(margin-height)**2/.064;
   const shift=amount*inv;
   pressed||=shift>0;
   if(shift||data.pressed)target.setXYZ(i,x+ux*shift,y+uy*shift,z+uz*shift);
  }
  if(pressed||data.pressed){
   target.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();
  }
  data.pressed=pressed;
 }
}
