// First second of the *existing* visible hunt. These are changes to the visual
// joints only. No blend-in, camera cuts, actor translation, or input changes.
const smooth=(time,start,end)=>{
 const x=Math.min(1,Math.max(0,(time-start)/(end-start)));
 return x*x*(3-2*x);
};
const hold=(t,b,e)=>1-smooth(t,b,e);
const beat=(t,a,b,c)=>smooth(t,a,b)*(1-smooth(t,b,c));

export function poseIntruderArrival(id,t,torso,neck,arms){
 if(t>=.98)return;
 const [l,r]=arms;
 switch(id){
 case 'shroud':{
  const still=hold(t,.14,.62), rise=beat(t,.08,.27,.71);
  torso.rotation.x-=.10*still;
  neck.rotation.x-=.43*still;
  neck.rotation.y+=.31*rise;
  l.hand.rotation.z-=.25*still;
  r.shoulder.rotation.x+=.27*rise;
  for(const f of r.digits)f.rotation.x-=.33*rise;
  break;
 }
 case 'small':{
  const sink=hold(t,.12,.63),flinch=beat(t,.15,.32,.72);
  torso.position.y-=.12*sink;
  torso.rotation.x-=.21*sink;
  neck.rotation.x+=.31*flinch;
  r.shoulder.rotation.x+=.50*flinch;
  r.elbow.rotation.x+=.37*flinch;
  l.hand.rotation.z-=.34*sink;
  break;
 }
 case 'heavy':{
  // The abdomen arches upwards while the four supports continue to solve.
  const tuck=hold(t,.075,.60),high=beat(t,.12,.31,.78);
  torso.position.y-=.092*tuck;
  torso.rotation.x-=.14*tuck;
  torso.rotation.y+=.13*high;
  neck.rotation.x+=.43*tuck-.19*high;
  break;
 }
 case 'rainwatch':{
  const dip=hold(t,.14,.74),swing=beat(t,.15,.46,.87);
  torso.position.y-=.113*dip;
  torso.rotation.z-=.185*dip-.14*swing;
  torso.rotation.y-=.18*swing;
  neck.rotation.x-=.28*dip;
  break;
 }
 case 'night-porter':{
  const crane=hold(t,.26,.81),turn=beat(t,.28,.47,.89);
  neck.rotation.z-=.56*crane;
  neck.rotation.x-=.22*crane;
  neck.rotation.y+=.40*turn;
  torso.rotation.z+=.14*turn;
  break;
 }
 case 'groundskeeper':{
  const pull=hold(t,.13,.50),drop=beat(t,.19,.42,.81);
  r.shoulder.rotation.z+=.41*pull;
  r.elbow.rotation.x+=.48*pull;
  r.hand.rotation.x+=.50*drop;
  torso.rotation.z+=.25*pull-.19*drop;
  neck.rotation.z-=.21*drop;
  break;
 }
 case 'cinder':{
  // Upper body and mask face different directions for a fraction of a second.
  const lock=hold(t,.23,.56),ratchet=beat(t,.27,.42,.78);
  neck.rotation.y-=.46*lock-.13*ratchet;
  torso.rotation.y+=.24*lock;
  l.elbow.rotation.x+=.42*ratchet;
  r.elbow.rotation.x+=.23*lock;
  break;
 }
 case 'stoop':{
  const bow=hold(t,.08,.63),reach=beat(t,.12,.41,.84);
  torso.rotation.x-=.19*bow;
  neck.rotation.x+=.37*reach;
  l.shoulder.rotation.z-=.18*reach;
  r.shoulder.rotation.x+=.39*reach;
  l.hand.rotation.x+=.42*reach;
  break;
 }
 case 'drifter':{
  const recoil=hold(t,.09,.66),turn=beat(t,.18,.40,.84);
  torso.rotation.y-=.36*recoil;
  torso.rotation.z+=.20*turn;
  neck.rotation.z-=.36*turn;
  l.shoulder.rotation.x+=.32*turn;
  break;
 }
 case 'warped':{
  const slack=hold(t,.09,.45),latch=beat(t,.22,.43,.76),second=beat(t,.39,.56,.90);
  neck.rotation.z+=.36*slack-.23*latch;
  l.elbow.rotation.x+=.64*latch;
  r.elbow.rotation.x+=.67*second;
  rightDigits(r,.24*second);
  torso.rotation.z+=.20*second;
  break;
 }
 }
}
function rightDigits(r,amount){for(const finger of r.digits)finger.rotation.x+=amount;}
