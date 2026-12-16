// Upper body is synchronized to rendered boot contacts. All inputs are
// cosmetic: none are sent back into navigation, collision or case logic.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

export class ChaseMotion {
 constructor(){this.reset();}
 reset(){this.stride=0;this.bank=0;this.drag=0;this.previous=0;this.headTurn=0;this.coat=0;this.tilt=0;this.stillFor=0;}
 advance(dt,speed,yawRate,contacts,style){
  const moving=clamp(speed/2.28,0,1.24);
  const blend=1-Math.exp(-dt*9.5);
  const acceleration=(moving-this.previous)/Math.max(.016,dt);
  this.stride+=(moving-this.stride)*blend;
  this.bank+=(clamp(yawRate*.043,-.26,.26)-this.bank)*blend;
  this.headTurn+=(clamp(yawRate*.075,-.40,.40)-this.headTurn)*(1-Math.exp(-dt*(style?.turnLag??20)));
  this.drag+=(clamp(acceleration*.037,-.17,.27)-this.drag)*blend;
  this.coat+=(contacts.pump-this.coat)*(1-Math.exp(-dt*7));
  // Wait until both boots settle: a held stare, then a slow deliberate cant.
  if(speed>.18||contacts.swing>=0)this.stillFor=0;
  else this.stillFor+=dt;
  const hold=style?.hold??.27,angle=style?.tilt??.235;
  const tilt=this.stillFor>hold&&contacts.landings>0?(contacts.support===0?-angle:angle):0;
  this.tilt+=(tilt-this.tilt)*(1-Math.exp(-dt*(this.stillFor>hold?4.8:13)));
  this.previous=moving;
 }
 pose(look,t,contacts){
  // These differences belong to interchangeable outfits, not ghost identities.
  const weight=look==='heavy'?.72:look==='long-limb'?1.10:look==='drifter'?.85:1;
  return {
   swing:contacts.pump*weight,weightShift:contacts.transfer,
   twist:contacts.pump*.24,impact:contacts.loading,
   bank:this.bank,headTurn:this.headTurn,headTilt:this.tilt,drag:this.drag,
   reach:.085+this.stride*.070,
   robeTurn:this.bank*.60+this.coat*.11,
   dragCloth:this.coat*.14+this.drag*.43,
   breath:.010*Math.sin(t*3.9)*(1-clamp(this.stride,0,.85))
  };
 }
}
