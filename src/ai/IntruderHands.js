import {BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,DoubleSide} from 'three';
import {fitCuffContact} from './SleeveCuts.js';
import {handSculpt} from './HandSculpt.js';
import {wornSurface} from './WornSurfaces.js';

// Sleeve hems, glove proportions and finish per reference appearance.
const named={
 shroud:[.114,.11,.041,.055,0x65594c,0x2b2829,'broadcloth',1.15,.72],
 small:[.067,.06,.071,.028,0x776a61,0x47424a,'burlap',.80,1.06],
 heavy:[.103,.078,.119,.043,0x756557,0x695f61,'linen',1.15,1.0],
 rainwatch:[.080,.15,.038,.052,0x6b625b,0x504745,'veil',.92,.80],
 'night-porter':[.065,.107,.095,.045,0x8b7a68,0x342c31,'lace',.94,.88],
 groundskeeper:[.129,.059,.082,.063,0x6c4d34,0x524433,'straw',1.21,.90],
 cinder:[.055,.050,.048,.012,0x514844,0x3b3836,'waxed',.83,1.22],
 stoop:[.142,.103,.115,.051,0x746253,0x524d53,'stripe',1.19,.80],
 drifter:[.195,.173,.089,.071,0x7d6554,0x6c5a52,'ribbon',1.07,.79],
 warped:[.091,.049,.068,.058,0x765d40,0x3b342e,'suiting',1.25,.78]
};
const namedIndex=Object.fromEntries(Object.keys(named).map((id,i)=>[id,i]));
const cache=new Map();
export function sleeveProfile(id,side){
 const key=id+':'+side;
 if(cache.has(key))return cache.get(key);
 const [hang,cut,width,rough,hand,color,surface,reach,palm]=named[id];
 const p=[],uv=[],ix=[],colors=[],n=16;
 for(let row=0;row<3;row++)for(let i=0;i<=n;i++){
  const angle=(i%n)*Math.PI*2/n;
  const breakEdge=(Math.sin(angle*3+side*.5)*.48+Math.cos(angle*5)*.23)*rough;
  const length=Math.min(.178,hang*.70+cut*.72*Math.sin(angle+side*.37)+breakEdge);
  // Open the dorsal edge over the knuckles. Leave the long cloth on the
  // opposite edge and retain a continuous join over the sleeve body.
  const y=row===0?.027:row===1?-.016:-Math.max(.041,length);
  const radius=row===0?.079:row===1?.074+.12*width:.059+width*.25;
  p.push(radius*Math.sin(angle),y,radius*Math.cos(angle)+(row-2)*.006);
  uv.push(i/n,y*4);
  // A folded dark lip and interrupted cuff repairs share the woven mesh.
  const repaired=(i%n+namedIndex[id])%5===0;
  const thread=row===1?(repaired?1.42:1.06):row===2?(repaired?.93:.57):.89;
  colors.push(thread,thread*.94,thread*.86);
  if(row<2&&i<n){
   const a=row*(n+1)+i,b=a+1,c=a+n+1,d=c+1;
   ix.push(a,b,c,b,d,c);
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();
 const value={geometry:g,material:new MeshStandardMaterial({color,vertexColors:true,side:DoubleSide,roughness:.96,map:wornSurface(surface)}),hand,reach,palm,style:id};
 cache.set(key,value);return value;
}
export function fitHandSleeves(ghost,look){
 const arms=ghost.userData.parts.armRig;
 for(const [i,a] of arms.entries()){
  const side=i===0?-1:1,s=sleeveProfile(look.id,side);
  const sculpt=handSculpt(look.id,side);
  a.hand.children[0].geometry=sculpt.palm;
  a.thumb.geometry=sculpt.thumb;
  for(const [j,[finger,tip]] of sculpt.digits.entries()){
   a.digits[j].children[0].geometry=finger;
   a.tips[j].children[0].geometry=tip;
  }
  a.hand.scale.set(s.palm,1,s.palm);
  for(const [i,d] of a.digits.entries())d.scale.y=s.reach*(i===3?.83:1);
  a.thumb.scale.y=s.reach*.88;
  fitCuffContact(a.rag,s.geometry,look.id!=='rainwatch');
  a.rag.material=s.material;a.rag.visible=look.id!=='rainwatch';
  a.rag.userData.cut=s.style;
 }
 ghost.userData.parts.handMaterial.color.setHex(named[look.id][4]);
 ghost.userData.parts.handMaterial.vertexColors=true;
}
