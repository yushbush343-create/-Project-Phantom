import {CanvasTexture, RepeatWrapping, SRGBColorSpace, Float32BufferAttribute} from 'three';

// Tiny, reusable texture tiles. Material variation is baked once, not noise
// evaluated by the GPU each frame. No screen filters, lights, or alpha layers.
const materials={
 broadcloth:[17,10,1],burlap:[31,15,3],linen:[24,10,2],veil:[31,19,4],lace:[26,13,5],
 straw:[28,13,6],waxed:[19,13,7],stripe:[23,12,8],ribbon:[26,12,9],suiting:[15,11,10],
 porcelain:[29,4,11],iron:[24,5,12],hair:[13,11,13],wood:[17,12,14]
};
export const garmentSurface=Object.freeze({
 shroud:'broadcloth',small:'burlap',heavy:'linen',rainwatch:'veil','night-porter':'lace',groundskeeper:'straw',cinder:'waxed',stoop:'stripe',drifter:'ribbon',warped:'suiting'
});
const shared={};
export function wornSurface(name){
 if(shared[name])return shared[name];
 const [mottle,fiber,seed]=materials[name];
 let state=(seed*257+9263)>>>0;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const k=(y*128+x)*4, u=x*Math.PI/64, v=y*Math.PI/64;
  const swell=(Math.sin(2*u+3*v+seed)*Math.cos(3*u-v)*.62+Math.sin(7*u-4*v+seed)*.23+Math.cos(11*u+9*v)*.15);
  const woven=(Math.cos(x*Math.PI/(name==='hair'?1:2))*0.48+Math.sin(y*Math.PI/2)*0.52)*fiber;
  const streak=name==='stripe'? -39*(Math.cos(u*9+.2*Math.sin(v*2))>.35):
    name==='lace'? -23*(Math.abs(Math.sin(11*u)*Math.cos(9*v))>.62):
    name==='wood'? -31*(Math.cos(8*u+Math.sin(2*v))>.72):0;
  const value=196+swell*mottle+woven+streak+(random()-.5)*28;
  data.data[k]=value+3;data.data[k+1]=value;data.data[k+2]=value-(name==='iron'?0:7);data.data[k+3]=255;
 }
 ctx.putImageData(data,0,0);
 const isHard=name==='porcelain'||name==='iron';
 for(let i=0;i<(isHard?22:34);i++){
  const x=random()*128,y=random()*128,len=2+random()*(isHard?20:11);
  ctx.strokeStyle=i%3?'rgba(32,28,26,.22)':'rgba(246,240,231,.31)';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len*.42,y+len*.51);ctx.lineTo(x+len*.21,y+len*.88);ctx.stroke();
 }
 const t=new CanvasTexture(canvas);
 t.name='Blackthorn wear: '+name;t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.anisotropy=2;
 shared[name]=t;
 return t;
}
export function mapWornGarment(geometry,kind){
 const position=geometry.attributes.position,uv=[];
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  uv.push(.54+x*1.61+z*.47,1-y*.88);
 }
 geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
 return geometry;
}
