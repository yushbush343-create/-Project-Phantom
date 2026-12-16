import {DynamicDrawUsage} from 'three';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

// Small, bounded visual rig: the belt/shoulders are pinned while the lower
// coat drapes. Shares the same inertia for the mantle and the frayed tips.
export class CoatMotion {
 constructor(...meshes){this.parts=[];this.replace(...meshes);}
 replace(...meshes){
  for(const part of this.parts)part.geometry.dispose();
  this.parts=meshes.map(mesh=>{
   const geometry=mesh.geometry.clone(),positions=geometry.attributes.position;
   const rest=positions.array.slice(),hang=new Float32Array(positions.count);
   positions.setUsage(DynamicDrawUsage);
   geometry.attributes.normal.setUsage(DynamicDrawUsage);
   for(let i=0;i<positions.count;i++){
    const t=clamp((.99-rest[i*3+1])/.80,0,1);
    hang[i]=t*t;
   }
   mesh.geometry=geometry;
   // Conservative bounds for the small drape envelope without per-frame scans.
   geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.42;
   return {geometry,positions,rest,source:rest.slice(),hang,last:NaN};
  });
  this.reset();
 }
 fit([length,flare,split]){
  for(const part of this.parts){
   for(let i=0;i<part.hang.length;i++){
    const j=i*3, x=part.source[j],y=part.source[j+1],z=part.source[j+2];
    const hem=part.hang[i],front=clamp(.40-z*2.1,0,1);
    part.rest[j]=x*(1+hem*flare);
    part.rest[j+1]=y+hem*(length+split*front*clamp(-4*x,-1,1));
    part.rest[j+2]=z*(1+hem*flare*.65);
   }
   part.last=NaN;
  }
  this.apply();
 }
 reset(){this.trail=0;this.cross=0;this.panels=0;this.roll=0;this.apply();}
 advance(dt,speed,yawRate,feet){
  const a=1-Math.exp(-dt*9.0),lag=1-Math.exp(-dt*6.0),velocity=clamp(speed/2.05,0,1.25);
  this.trail+=(clamp(velocity*.225+feet.drive*.12-feet.brake*.31,-.16,.31)-this.trail)*a;
  this.cross+=(clamp(yawRate*-.072,-.23,.23)-this.cross)*lag;
  this.panels+=(feet.pump*.17-this.panels)*(1-Math.exp(-dt*11));
  this.roll+=((this.cross*.42+feet.transfer*.058)-this.roll)*a;
  if(velocity===0&&Math.abs(this.trail)+Math.abs(this.cross)+Math.abs(this.panels)+Math.abs(this.roll)<.002)
   this.reset();
  else this.apply();
 }
 apply(){
  for(const p of this.parts){
   // Do not write buffers repeatedly once a stopped coat reaches rest.
   if(Math.abs(p.last-this.trail)<.0004&&Math.abs(p.lastCross-this.cross)<.0004&&
      Math.abs(p.lastPanels-this.panels)<.0004&&Math.abs(p.lastRoll-this.roll)<.0004)continue;
   const dst=p.positions.array;
   for(let i=0;i<p.hang.length;i++){
    const at=i*3,bend=p.hang[i],x=p.rest[at],y=p.rest[at+1],z=p.rest[at+2];
    const front=clamp(.52-z*1.9,0,1),side=clamp(x*4,-1,1);
    dst[at]=x+bend*(this.cross*(.55+front*.45)+side*front*Math.abs(this.panels)*.30);
    dst[at+1]=y+bend*(this.roll*side+Math.abs(this.trail)*.17+Math.max(0,side*this.panels)*front*.29);
    dst[at+2]=z+bend*(this.trail+side*this.panels*(.35+front*.65));
   }
   p.positions.needsUpdate=true;p.geometry.computeVertexNormals();
   p.last=this.trail;p.lastCross=this.cross;p.lastPanels=this.panels;p.lastRoll=this.roll;
  }
 }
}
