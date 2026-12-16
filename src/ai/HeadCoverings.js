import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,DoubleSide} from 'three';
import {wornSurface} from './WornSurfaces.js';

// The inside of the aperture stays open. Cut quality comes from a thin turned
// edge, not a cylinder across the face, and the whole piece follows the neck.
const pieces={
 shroud:[.156,.175,.132,.84,.18,-.23,.023,0x353438,'broadcloth','Deep split wool cowl'],
 small:[.232,.185,.153,.68,.145,-.22,-.016,0x6b5c53,'burlap','Mended short bonnet'],
 heavy:[.141,.152,.120,.67,.11,-.19,.024,0x4a4140,'linen','Torn canvas neck cloth'],
 rainwatch:[.170,.166,.137,.87,.213,-.32,-.030,0x656354,'veil','Overlapping waxed hood'],
 'night-porter':[.133,.133,.112,.74,.19,-.23,.015,0x42353d,'lace','Fitted mourning bonnet'],
 groundskeeper:[.162,.156,.132,.81,.173,-.19,-.056,0x5b5140,'straw','Uneven work hood'],
 cinder:[.173,.168,.119,.79,.192,-.22,.012,0x454342,'waxed','Welding hood liner'],
 stoop:[.153,.139,.095,.61,.093,-.18,.034,0x58584f,'stripe','Slipped neckline'],
 drifter:[.116,.124,.053,.85,-.025,-.25,.092,0x635249,'ribbon','Twisted neck wrap'],
 warped:[.100,.115,.061,.90,-.055,-.22,-.035,0x5a5044,'suiting','Split standing collar']
};
const names=Object.keys(pieces);
export function headCovering(id){
 const [w,d,back,open,top,base,lean,color,tex,label]=pieces[id],seed=names.indexOf(id);
 const p=[],ix=[],uv=[],tones=[],rows=4,n=12;
 const point=(a,t,lip=0)=>{
  const y=top+(base-top)*t, profile=.76+.24*Math.sin((t+.11)*Math.PI*.94);
  const grain=.012*Math.sin(a*5+t*4+seed)+.010*Math.cos(a*8-t*3);
  const x=(w*profile+grain+lip)*Math.sin(a)+lean*t*.27;
  const z=back+(d*profile+grain+lip)*Math.cos(a);
  const edge=Math.pow(Math.abs(a/(Math.PI*open)),4);
  const drag=lean*edge*t*(a<0?-1:1);
  const edgeLift=(.029+.008*(seed%3))*edge*(1-t);
  if(id==='heavy')return [x+.030*edge*t,y+drag+edgeLift-.041*edge*t,z-.013*edge*t];
  if(id==='stoop')return [x-.025*edge*t,y+drag+edgeLift+.031*Math.sin(a)*edge,z+.016*edge*t];
  if(id==='night-porter')return [x,y+drag+edgeLift+.039*edge-.026*t*(1-edge),z+.009*t];
  return [x,y+drag+edgeLift,z];
 };
 const add=(a,t,lip=0,stitch=false)=>{
  p.push(...point(a,t,lip));uv.push(.5+a/(2*Math.PI),1-t);
  const v=.77+.11*Math.cos(a*3+seed)-.08*t;
  const v0=stitch?Math.min(1,v+.26):lip?v*.63:v;tones.push(v0,v0*.98,v0*.95);
 };
 for(let r=0;r<=rows;r++)for(let j=0;j<=n;j++){
  const a=(2*j/n-1)*Math.PI*open;
  add(a,r/rows);
  if(r&&j){const k=r*(n+1)+j,b=k-n-1;ix.push(k-1,k,b,b,b-1,k-1);}
 }
 for(const side of [-1,1]){
  const at=p.length/3,a=side*Math.PI*open;
  for(let r=0;r<=rows;r++){
   const t=r/rows;add(a,t,.010);add(a-side*.086,t,.009);
   if(r){const k=at+r*2;ix.push(k-2,k-1,k,k-1,k+1,k);}
  }
  // Broken stitches ride the turned edge, not painted in midair. Different
  // offset and spacing prevent every cowl from having the same trim.
  const count=4+seed%4;
  for(let i=0;i<count;i++){
   if((i+seed+(side>0?1:0))%7===0)continue;
   const t=.15+i*.69/count,k=p.length/3;
   add(a-side*.039,t,.013,true);add(a-side*.092,t+.009,.013,true);
   add(a-side*.046,t+.026,.013,true);add(a-side*.099,t+.034,.013,true);
   ix.push(k,k+1,k+2,k+1,k+3,k+2);
  }
 }
 const g=new BufferGeometry();g.setIndex(ix);
 for(const [key,data,size] of [['position',p,3],['uv',uv,2],['color',tones,3]])g.setAttribute(key,new Float32BufferAttribute(data,size));
 g.computeVertexNormals();
 const m=new Mesh(g,new MeshStandardMaterial({color,roughness:.97,side:DoubleSide,vertexColors:true,map:wornSurface(tex)}));
 m.name=label;return m;
}
