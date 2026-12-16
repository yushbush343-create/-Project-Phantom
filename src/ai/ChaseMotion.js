// Cosmetic follow-through; the caller supplies travel already resolved by
// the original navigation/collision code. Nothing in here feeds back to it.
export class ChaseMotion {
 constructor(){this.reset();}
 reset(){this.phase=0;this.stride=0;this.bank=0;this.drag=0;this.previous=0;}
 advance(dt,speed,yawRate){
  const moving=Math.min(1.24,Math.max(0,speed)/2.28);
  const blend=1-Math.exp(-Math.min(dt,.05)*9.5);
  const acceleration=(moving-this.previous)/Math.max(.016,dt);
  this.stride+=(moving-this.stride)*blend;
  this.bank+=(Math.max(-.21,Math.min(.21,yawRate*.037))-this.bank)*blend;
  this.drag+=(Math.max(-.17,Math.min(.27,acceleration*.037))-this.drag)*blend;
  this.phase+=dt*(.72+this.stride*7.95);
  this.previous=moving;
 }
 pose(look,t){
  const float=look==='drifter',weight=look==='heavy'?.66:look==='long-limb'?1.13:1;
  const activity=this.stride*(float?.40:1);
  const swing=Math.sin(this.phase)*activity*weight;
  const weightShift=Math.cos(this.phase+.34)*activity;
  return {
   swing,weightShift,bank:this.bank,drag:this.drag,
   reach:.112+this.stride*.102,
   robeTurn:this.bank*.63+Math.sin(this.phase-.44)*activity*.089,
   dragCloth:Math.sin(this.phase-.85)*activity*.173+this.drag*.5,
   breath:.013*Math.sin(t*3.9)
  };
 }
}
