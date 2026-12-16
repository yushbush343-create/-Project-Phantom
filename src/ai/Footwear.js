import {BufferGeometry,Float32BufferAttribute} from 'three';

// Toe, vamp, heel and closure differ by outfit. All vertices stay inside
// GhostLimbs' existing boot support envelope; no extra shoe meshes.
const footwear={
 shroud:[.87,1.00,.89,.042,'laces',0x524b44,'Worn service boots'],
 small:[.94,.82,.84,.030,'strap',0x6b4e43,'Buckle school shoes'],
 heavy:[.99,1.00,.91,.037,'open',0x6b5d51,'Slipped canvas shoes'],
 rainwatch:[.90,1.00,.88,.035,'open',0x504941,'Hidden footwear'],
 'night-porter':[.73,.89,.77,.027,'button',0x4c4446,'Buttoned mourning boots'],
 groundskeeper:[1.00,.98,.98,.043,'patch',0x554c3b,'Mended garden boots'],
 cinder:[1.00,.99,.87,.039,'cap',0x575453,'Steel toe work boots'],
 stoop:[.81,.89,.93,.024,'open',0x796f65,'Worn ward slippers'],
 drifter:[.79,.97,.81,.031,'wrap',0x655143,'Cross-wrapped shoes'],
 warped:[.81,.91,.74,.034,'seam',0x6d5a43,'Split leather stage shoes']
};
const shoes={};
export function shoeProfile(id){
 if(shoes[id])return shoes[id];
 const [toe,mid,heel,arch,closure,color,name]=footwear[id];
 const p=[],uv=[],shade=[],ix=[];
 const sections=[[-.143,toe*.73,.006],[-.113,toe,.018],[-.05,mid,.027],[.010,mid*.93,arch],[.079,heel*.83,.041],[.142,heel*.74,.026]];
 const lat=[-1,-.83,-.43,0,.43,.83,1];
 const add=(x,y,z,v)=>{
  p.push(x,y,z);uv.push(.5+x*6.5,.48+z*3.1);shade.push(v,v*.98,v*.94);
 };
 const crest=(v,z)=>.82+.12*Math.sin(z*39+v*4)-.11*Math.abs(v);
 const height=(r,v)=>-.042+(r[2]+.042)*Math.pow(Math.max(0,1-v*v),.61);
 for(const [i,r] of sections.entries())for(const [j,v] of lat.entries()){
  const x=v*r[1]*.065;
  add(x,height(r,v),r[0],crest(v,r[0]));
  if(i&&j){const k=i*lat.length+j,prev=k-lat.length;ix.push(k-1,k,prev,prev,prev-1,k-1);}
 }
 // Close the toe and heel to the existing sole. The side boundary shares the sole rim.
 for(const n of [0,sections.length-1]){
  const at=p.length/3,r=sections[n];add(0,-.043,r[0],.55);
  for(let j=0;j<lat.length-1;j++)ix.push(at,n*lat.length+j,n*lat.length+j+1);
 }
 const line=(r0,r1,x0,x1,lift=.001)=>{
  const a=sections[r0],b=sections[r1],at=p.length/3;
  for(const [r,x] of [[a,x0],[a,x0+.074],[b,x1],[b,x1+.074]])add(x*.064*r[1],Math.min(.045,height(r,x)+lift),r[0],closure==='cap'?.59:1);
  ix.push(at,at+1,at+2,at+1,at+3,at+2);
 };
 if(closure==='laces'){line(2,3,-.42,.38);line(2,3,.38,-.42);}
 else if(closure==='wrap'){line(1,3,-.45,.45);line(2,4,.53,-.54);}
 else if(closure==='patch'){line(1,2,-.46,-.33);line(2,3,-.34,-.46);}
 else if(closure==='seam'){line(1,2,-.05,.03);line(2,4,.03,-.07);}
 else if(closure==='cap'){for(const x of [-.79,-.37,.03,.42])line(1,2,x,x+.08);}
 else if(closure==='strap'||closure==='button'){line(2,3,-.15,.18,.002);}
 const g=new BufferGeometry();g.setIndex(ix);
 for(const [key,data,size] of [['position',p,3],['color',shade,3],['uv',uv,2]])g.setAttribute(key,new Float32BufferAttribute(data,size));
 g.computeVertexNormals();g.computeBoundingSphere();g.name=name;
 return shoes[id]={geometry:g,color};
}
export function fitFootwear(ghost,id){
 const {legs,leather}=ghost.userData.walkRig,shoe=shoeProfile(id);
 for(const leg of legs)leg.foot.children[0].geometry=shoe.geometry;
 leather.color.setHex(shoe.color);
}
