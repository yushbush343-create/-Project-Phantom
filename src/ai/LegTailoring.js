import {CylinderGeometry,Float32BufferAttribute,SphereGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {wornSurface} from './WornSurfaces.js';

// The anchored knee and ankle still come from the existing IK. These cuts
// change cloth volume, folds and wear without moving any bone attachments.
const patterns={
 shroud:[.96,.82,.019,.021,'suiting',0x666166,'Pressed wool'],
 small:[1.05,1.09,.028,.028,'burlap',0x7d6d5c,'Gathered school trousers'],
 heavy:[.92,.96,.032,.032,'linen',0x796761,'Dragged canvas'],
 rainwatch:[1,1,.008,.008,'veil',0x636054,'Hidden lining'],
 'night-porter':[.79,.80,.016,.011,'lace',0x574852,'Wool stockings'],
 groundskeeper:[1.05,.96,.027,.026,'straw',0x786848,'Patched gaiters'],
 cinder:[.99,1.11,.022,.020,'waxed',0x645e51,'Welding overalls'],
 stoop:[1.07,1.03,.028,.029,'stripe',0x73766d,'Loose pinstripe cuffs'],
 drifter:[.87,.83,.034,.032,'ribbon',0x776553,'Twisted wrappings'],
 warped:[.78,.87,.015,.012,'suiting',0x5b555b,'Narrow stage trousers']
};
const cache=new Map();
function makeCut(id,side){
 const key=id+'/'+side;if(cache.has(key))return cache.get(key);
 const [thigh,shin,crest,fold,surface,color,label]=patterns[id];
 const make=(upper)=>{
  const g=new CylinderGeometry(upper?.118:.084,upper?.082:.055,1,9,5);
  const p=g.attributes.position,tone=[];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i),angle=Math.atan2(x,z);
   const t=.5-y, shape=Math.sin(t*Math.PI);
   const front=Math.max(0,-Math.cos(angle));
   const knee=upper?Math.exp(-Math.pow((t-.82)*5.7,2)):Math.exp(-Math.pow((t-.18)*5.7,2));
   const crumple=Math.sin(t*15+side*.52+angle*2)*fold*knee;
   const bend=1+shape*((upper?thigh:shin)-1+.15*Math.cos(angle*3+side*.3));
   p.setXYZ(i,x*bend+side*.008*shape,y,z*bend-front*shape*(crumple+crest*knee));
   const seam=.10*Math.pow(Math.abs(Math.sin(angle)),8),stain=.05*Math.cos(t*11+side*.5+angle*2);
   const patch=(id==='groundskeeper'||id==='cinder')&&side===1?.12*front*knee:0;
   const v=.87-seam+stain+patch;
   tone.push(v,v*.98,v*.94);
  }
  g.setAttribute('color',new Float32BufferAttribute(tone,3));
  g.computeVertexNormals();
  let fitted=g;
  if(!upper){
   // A bunched cuff over the existing knee joint hides exposed cylinder
   // end caps. Kept in the same mesh as the shin to avoid a new draw call.
   const knee=new SphereGeometry(1,8,5).scale(.083,.188,.084).translate(0,.493,-crest*.28);
   const positions=knee.attributes.position,colors=[];
   for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const v=.72+.15*Math.cos(x*29)+.06*Math.sin(z*61+y*9);
    colors.push(v,v*.98,v*.94);
   }
   knee.setAttribute('color',new Float32BufferAttribute(colors,3));
   fitted=mergeGeometries([g,knee]);g.dispose();knee.dispose();
  }
  fitted.computeBoundingSphere();fitted.name=label+(upper?' · thigh':' · shin');
  return fitted;
 };
 const data={upper:make(true),lower:make(false),surface,color};
 cache.set(key,data);return data;
}
export function fitLegTailoring(ghost,id){
 const {legs,material}=ghost.userData.walkRig;
 const cut=makeCut(id,-1);
 if(!material.map)material.needsUpdate=true;
 material.map=wornSurface(cut.surface);material.color.setHex(cut.color);
 for(const [i,leg] of legs.entries()){
  const g=makeCut(id,i===0?-1:1);
  leg.upper.geometry=g.upper;leg.lower.geometry=g.lower;
 }
}
