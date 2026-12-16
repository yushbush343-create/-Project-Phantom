import {DynamicDrawUsage} from 'three';
import {COAT_STYLE} from './CoatStyles.js';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export class CoatMotion {
 constructor(...meshes){this.parts=[];this.style=COAT_STYLE.shroud;this.replace(...meshes);}
 replace(...meshes){
  for(const part of this.parts)part.geometry.dispose();
  this.parts=meshes.map(mesh=>{
   const geometry=mesh.geometry.clone(),positions=geometry.attributes.position;
   const rest=positions.array.slice(),hang=new Float32Array(positions.count);
   const pin=geometry.attributes.drape,strip=geometry.attributes.strip;
   positions.setUsage(DynamicDrawUsage);
   geometry.attributes.normal.setUsage(DynamicDrawUsage);
   for(let i=0;i<positions.count;i++){
    const t=clamp((.99-rest[i*3+1])/.80,0,1);
    hang[i]=pin?pin.getX(i):t*t;
   }
   mesh.geometry=geometry;
   geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.54;
   return {geometry,positions,rest,hang,strip,last:NaN};
  });
  this.reset();
 }
 setStyle(id){this.style=COAT_STYLE[id]??COAT_STYLE.shroud;}
 reset(){this.trail=0;this.cross=0;this.panels=0;this.roll=0;this.echo=0;this.fold=0;this.apply();}
 advance(dt,speed,yawRate,feet){
  const s=this.style,velocity=clamp(speed/2.05,0,1.25);
  const rate=(r)=>1-Math.exp(-dt*r);
  const target=clamp(velocity*.184*s.drag+feet.drive*.10-feet.brake*.24*s.drag,-.20,.34);
  // Long fabric remembers the direction it was moving after the torso stops.
  this.trail+=(target-this.trail)*rate(s.settle);
  this.echo+=(this.trail-this.echo)*rate(s.lag*.70);
  this.cross+=(clamp(yawRate*-.071*s.turn,-.25,.25)-this.cross)*rate(s.lag);
  this.panels+=(feet.pump*.188*s.kick-this.panels)*rate(s.settle+4);
  const strike=feet.loading*(feet.support===0?-1:1);
  this.fold+=(strike*s.release-this.fold)*rate(s.settle*.85);
  this.roll+=((this.cross*.38+feet.transfer*.070)-this.roll)*rate(s.settle);
  if(velocity===0&&Math.abs(this.trail)+Math.abs(this.echo)+Math.abs(this.cross)+Math.abs(this.panels)+Math.abs(this.roll)+Math.abs(this.fold)<.0015)
   this.reset();
  else this.apply();
 }
 apply(){
  const s=this.style;
  for(const p of this.parts){
   if(Math.abs(p.last-this.trail)<.00025&&Math.abs(p.lastEcho-this.echo)<.00025&&Math.abs(p.lastCross-this.cross)<.00025&&
      Math.abs(p.lastPanels-this.panels)<.00025&&Math.abs(p.lastRoll-this.roll)<.00025&&Math.abs(p.lastFold-this.fold)<.00025)continue;
   const dst=p.positions.array;
   for(let i=0;i<p.hang.length;i++){
    const at=i*3,bend=p.hang[i],x=p.rest[at],y=p.rest[at+1],z=p.rest[at+2];
    const front=clamp(.52-z*1.9,0,1),side=clamp(x*4,-1,1);
    const leaf=p.strip?p.strip.getX(i):0;
    const slack=p.strip?bend*(.46+.26*s.fray):bend*.20;
    const beat=this.panels*(side*.74+leaf*s.bias*.48);
    const settle=(this.echo-this.trail)*s.release*(1.45+leaf*.48);
    const dx=bend*(this.cross*(.62+front*.38)+side*front*Math.abs(beat)*.29)+slack*this.fold*(leaf*.45+side*.32);
    const dy=bend*(this.roll*side+Math.abs(this.trail)*.14+Math.max(0,beat)*front*.34)+slack*Math.abs(settle)*.31;
    const dz=bend*(this.trail+beat*(.36+front*.64))+slack*(this.fold*(.47+leaf*.41)+settle+.14*this.cross*leaf);
    const cap=Math.min(1,.49/Math.max(.001,Math.hypot(dx,dy,dz)));
    dst[at]=x+dx*cap;dst[at+1]=y+dy*cap;dst[at+2]=z+dz*cap;
   }
   p.positions.needsUpdate=true;p.geometry.computeVertexNormals();
   p.last=this.trail;p.lastEcho=this.echo;p.lastCross=this.cross;
   p.lastPanels=this.panels;p.lastRoll=this.roll;p.lastFold=this.fold;
  }
 }
}
