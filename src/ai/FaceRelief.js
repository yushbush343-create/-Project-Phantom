import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

// width, height, wrap, bridge, cheek asymmetry and jaw relief in head space.
// Kept separate from the animation rig: nothing here moves the hitbox.
const forms={
 shroud:[.112,.193,.043,.017,.004,.013], // smooth, featureless cast
 small:[.242,.269,.077,.042,.011,.024], // cracked doll cheeks
 heavy:[.150,.160,.038,.032,-.014,.010], // exposed beneath wet cords
 rainwatch:[.153,.220,.032,.013,.010,.023], // shallow face under pinned fabric
 'night-porter':[.097,.143,.047,.034,-.012,.016], // pinched temples
 groundskeeper:[.170,.170,.063,.015,.024,.018], // pulled unevenly by stitches
 cinder:[.155,.196,.035,.008,-.007,.023], // shallow rolled steel
 stoop:[.158,.173,.040,.040,.014,.019], // narrow, off-center bridge
 drifter:[.139,.207,.062,.020,.028,.032], // warped diagonal cheek
 warped:[.137,.181,.046,.032,-.018,.031] // carved jaw above pivot
};

function relief(x,y,[w,h,wrap,bridge,lean,jaw]){
 const u=x/w,v=y/h;
 const brow=Math.exp(-u*u*11-(v-.18)**2*5);
 const lower=Math.exp(-u*u*2.4-(v+.72)**2*12);
 return wrap*(1-Math.exp(-u*u*1.15-v*v*.34)) - bridge*brow + lean*Math.tanh(u)*v - jaw*lower;
}

// Extrusions triangulate the broad face with only perimeter vertices. Add
// interior vertices before curving so a spotlight can actually catch the brow.
export function subdividePlate(g){
 let attrs=Object.fromEntries(['position','normal','uv'].map(k=>[k,Array.from(g.getAttribute(k).array)]));
 for(let pass=0;pass<1;pass++){
  for(const [key,a] of Object.entries(attrs)){
   const size=key==='uv'?2:3, out=[];
   for(let i=0;i<a.length;i+=size*3){
    const vertex=k=>a.slice(i+size*k,i+size*(k+1));
    const [v,w,z]=[0,1,2].map(vertex),mid=(A,B)=>A.map((n,j)=>(n+B[j])*.5);
    const p=mid(v,w),q=mid(w,z),r=mid(z,v);
    out.push(...v,...p,...r,...p,...w,...q,...r,...q,...z,...p,...q,...r);
   }
   attrs[key]=out;
  }
 }
 const out=new BufferGeometry();
 for(const [key,a] of Object.entries(attrs))out.setAttribute(key,new Float32BufferAttribute(a,key==='uv'?2:3));
 g.dispose();return out;
}

export function sculptFace(group,id){
 const form=forms[id],n=new Vector3(),eps=.0004;
 for(const m of group.children){
  if(!m.isMesh)continue; // independently animated hair stays in its own rig
  m.updateMatrix();m.geometry.applyMatrix4(m.matrix);
  m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);
  const p=m.geometry.getAttribute('position'),a=m.geometry.getAttribute('normal'),uv=m.geometry.getAttribute('uv');
  const tone=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const dz=relief(x,y,form);
   const dx=(relief(x+eps,y,form)-relief(x-eps,y,form))/(2*eps);
   const dy=(relief(x,y+eps,form)-relief(x,y-eps,form))/(2*eps);
   const nz=a.getZ(i);
   n.set(a.getX(i)-dx*nz,a.getY(i)-dy*nz,nz).normalize();
   p.setZ(i,z+dz);a.setXYZ(i,n.x,n.y,n.z);
   // Wrap the baked wear across the face instead of sampling a tiny patch of the tile.
   uv.setXY(i,.48+x/(form[0]*2.34)+z*.32,.51+y/(form[1]*2.32));
   const a0=x/form[0],b0=y/form[1];
   const edge=.15*Math.min(1,a0*a0+b0*b0*.45);
   const jaw=.13*Math.exp(-a0*a0*2-(b0+.82)**2*7);
   const dirt=.07*Math.sin(x*48+y*30)*Math.cos(y*38-x*23);
   const light=.89-edge-jaw+dirt;
   tone.set([light,light*.97,light*.93],i*3);
  }
  m.geometry.setAttribute('color',new Float32BufferAttribute(tone,3));
  m.geometry.computeBoundingSphere();
 }
}
