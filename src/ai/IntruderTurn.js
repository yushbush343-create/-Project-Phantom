// Angular follow-through on the visual rig, separate from movement and
// navigation. A positive signed turn is left/right mirrored before posing.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export class IntruderTurn {
 constructor(){this.reset();}
 reset(){this.lead=0;this.trail=0;this.rebound=0;}
 advance(dt,speed,yawRate){
  const wanted=clamp(yawRate/3.5,-1,1)*clamp(speed/.78,0,1);
  this.lead+=(wanted-this.lead)*(1-Math.exp(-dt*18));
  this.trail+=(wanted-this.trail)*(1-Math.exp(-dt*4.5));
  this.rebound+=(this.trail-this.lead-this.rebound)*(1-Math.exp(-dt*8));
 }
}
const abs=Math.abs;
export function poseIntruderTurn(id,turn,torso,neck,arms,mask,feet){
 const a=turn.lead,b=turn.trail,catchUp=turn.rebound,step=feet.support===0?-1:1;
 const [left,right]=arms;
 const inward=(a>=0?left:right),outward=(a>=0?right:left);
 const t=abs(a);
 switch(id){
 case 'shroud':
  // The blank face looks around first; tall shoulders carry past the corner.
  neck.rotation.y+=a*.34-b*.17;
  torso.rotation.y-=b*.24;
  outward.shoulder.rotation.x-=.19*abs(b);
  break;
 case 'small':
  torso.position.y-=.079*t;
  torso.rotation.z-=a*.26;
  neck.rotation.z+=a*.22;
  inward.elbow.rotation.x+=.26*t;
  break;
 case 'heavy':
  // Hold bridge contact while the spine winds up; then the hair catches up.
  torso.rotation.z+=a*.17-b*.085;
  torso.rotation.y-=b*.21;
  neck.rotation.y+=catchUp*.23;
  break;
 case 'rainwatch':
  torso.rotation.y-=b*.33;
  torso.rotation.z+=a*.14-catchUp*.10;
  torso.position.y-=.049*abs(catchUp);
  neck.rotation.y+=a*.19;
  break;
 case 'night-porter':
  // The shoulder silhouette arrives, then the long neck bends into view.
  torso.rotation.z+=a*.14;
  neck.rotation.z+=b*.32-catchUp*.14;
  neck.rotation.y+=b*.30-a*.14;
  break;
 case 'groundskeeper':
  torso.rotation.z-=b*.24;
  right.shoulder.rotation.z+=.30*t;
  right.elbow.rotation.x+=.18*abs(catchUp);
  neck.rotation.y+=a*.15-catchUp*.23;
  break;
 case 'cinder':
  // The welding plate ratchets late in the turn instead of banking with it.
  torso.rotation.y+=a*.105;
  neck.rotation.y-=a*.23;
  neck.rotation.y+=b*.41;
  neck.rotation.z+=catchUp*.16;
  break;
 case 'stoop':
  torso.rotation.z+=a*.24;
  neck.rotation.z-=b*.22;
  outward.hand.rotation.z+=step*.18*t;
  inward.shoulder.rotation.x+=.18*abs(b);
  break;
 case 'drifter':
  torso.rotation.y+=a*.39-b*.12;
  torso.rotation.z+=catchUp*.24;
  neck.rotation.y-=b*.25;
  right.elbow.rotation.x+=.20*abs(catchUp);
  break;
 case 'warped':
  torso.rotation.y-=b*.23;
  neck.rotation.y+=a*.29-b*.14;
  neck.rotation.z-=catchUp*.22;
  inward.elbow.rotation.x+=.25*t;
  outward.hand.rotation.x+=.24*abs(b);
  break;
 }
 // Hair is physically modeled; swing the free locks without rotating the face.
 const locks=mask.getObjectByName('Trailing locks');
 if(locks){
  locks.rotation.z=-(b*.29+catchUp*.19);
  locks.rotation.x=a*.085-b*.078;
 }
}
