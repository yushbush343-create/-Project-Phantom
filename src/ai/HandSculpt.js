import {BufferGeometry,Float32BufferAttribute,Color} from 'three';

// Width, fingertip taper, curl-side pad, finish, and knuckle weights. Dimensions
// describe actual cross sections, not scaling applied to the animated joints.
const patterns={
 shroud:[.96,.69,.80,'glove',[.85,1,.92,.75]],
 small:[1,.64,.94,'china',[.93,1,.9,.70]],
 heavy:[1,.60,1,'bare',[1,.89,.95,.78]],
 rainwatch:[.92,.68,.90,'wrap',[.93,1,.9,.73]],
 'night-porter':[.91,.58,.78,'lace',[.94,1,.87,.70]],
 groundskeeper:[.98,.57,.90,'bare',[1,.91,.83,.69]],
 cinder:[1,.82,1,'work',[.96,1,.94,.85]],
 stoop:[.94,.62,.88,'pale',[.87,1,.97,.75]],
 drifter:[.91,.61,.89,'wrap',[.92,1,.91,.73]],
 warped:[.87,.66,.76,'wood',[.91,1,.86,.78]]
};
const cache=new Map();
const ends=[.98,1,.96,.94];

// Each longitudinal row is [height, half width, half depth, depth center].
// Shared topology gives smooth highlights, non-axisymmetric pads and no seams
// between colored faces. No new objects or textures per wrist.
function loft(name,rows,finish,part,side,digit){
 const p=[],c=[],idx=[],n=10;
 const tint=new Color();
 for(let r=0;r<rows.length;r++){
  const [y,w,d,offset]=rows[r];
  for(let s=0;s<n;s++){
   const angle=s*Math.PI*2/n,z=Math.cos(angle),x=Math.sin(angle);
   p.push(w*x + side*(digit-1.5)*.00026*r,y,d*z+offset);
   let v=.86+.095*Math.sin(r*1.21+s*1.67+digit*.8)+.06*z;
   let warm=1,cool=1;
   if(finish==='bare'||finish==='pale'){
    warm=1.06;cool=.92;
    if(part==='tip'&&r>=3&&r<=5&&[4,5,6].includes(s)){v=r===3?.69:1.12;warm=.95;cool=1.08;}
    if(part==='mid'&&r===2)v*=.77;
   }else if(finish==='china'){
    v=.99+.10*z;
    if((part==='palm'&&s===(r+3)%n)||(part==='tip'&&r===4&&s>2&&s<6))v=.36;
   }else if(finish==='wood'){
    v=.64+.36*Math.abs(Math.sin(s*1.12+digit*.61)) + .13*z;
    if(r===1||r===rows.length-2)v*=.63;
   }else if(finish==='wrap'||finish==='lace'){
    v*= (r+s%3)%3===0?.57:1.15;
    if(finish==='lace'&&(s+r)%2===0)v*=.75;
   }else{
    if(s===3||s===7)v*=r%2===0?1.32:.70;
    if(finish==='work'&&part==='mid'&&r===3&&z<-.28)v*=1.42;
   }
   tint.setRGB(v*warm,v,v*cool);c.push(tint.r,tint.g,tint.b);
   if(r<rows.length-1){
    const a=r*n+s,b=r*n+(s+1)%n;
    idx.push(a,a+n,b,b,a+n,b+n);
   }
  }
 }
 const cap=top=>{
  const r=top?0:rows.length-1,center=p.length/3;
  p.push(0,rows[r][0],rows[r][3]);c.push(.65,.65,.65);
  for(let s=0;s<n;s++){
   const a=r*n+s,b=r*n+(s+1)%n;
   if(top)idx.push(center,a,b);else idx.push(center,b,a);
  }
 };
 cap(true);cap(false);
 const g=new BufferGeometry();
 g.name=name;
 g.setAttribute('position',new Float32BufferAttribute(p,3));
 g.setAttribute('color',new Float32BufferAttribute(c,3));
 g.setIndex(idx);g.computeVertexNormals();return g;
}

export function handSculpt(id,side){
 const key=id+':'+side;
 if(cache.has(key))return cache.get(key);
 const [width,taper,pad,style,knuckles]=patterns[id];
 const finish=id==='groundskeeper'&&side===1?'wood':style;
 const form=(part,rows,digit=1.5)=>loft(`Blackthorn ${id} ${side} ${finish} ${part} ${digit}`,rows,finish,part,side,digit);
 const palm=form('palm',[
  [.059,.023,.021,0],[.035,.029,.025,0],[.012,.036*width,.027*pad,.003],
  [-.017,.037*width,.030*pad,.003],[-.041,.035*width,.028*pad,.001],
  [-.058,.029*width,.022*pad,-.002],[-.069,.015,.011,-.001]
 ]);
 const digits=knuckles.map((k,i)=>{
  const w=(.0103+.0011*k)*width,t=w*taper,ly=ends[i];
  return [
   form('mid',[[.023,.008,.007,0],[.014,w*.93,.009,0],[.007,w*.84,.008,.001],
    [0,w,.0096*pad,.001],[-.012,t*1.32,.0082,.001],[-.022,t*1.15,.007,.001]],i),
   form('tip',[[.020,t*1.1,.0068,0],[.012,t*1.3,.0076,0],[.006,t*1.17,.0067,.0005],
    [0,t,.0063,.0005],[-.008*ly,t*.93,.0057,.0008],[-.015*ly,t*.79,.0049,.001],
    [-.021*ly,t*.48,.0031,.001],[-.023*ly,t*.20,.0015,.001]],i)
  ];
 });
 const thumb=form('thumb',[[.027,.004,.004,0],[.015,.011,.009,0],[0,.011,.010*pad,.001],
  [-.009,.009,.0085,.001],[-.019,.008,.007,.001],[-.026,.004,.003,0]]);
 const result={palm,digits,thumb,finish};
 cache.set(key,result);return result;
}
