// Signature key poses layer over the planted-foot rig. No signature writes to
// the chase actor, camera, speed, timers, collision or investigation state.
const ramp=(v,a,b)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x);};

export function poseSignature(id,torso,neck,arms,feet,p){
 const live=ramp(feet.ease,.06,.63),[l,r]=arms,s=feet.swing;
 const t=s<0?0:feet.feet[s].t,step=s===0?-1:1;
 const passing=Math.sin(t*Math.PI),impact=p.impact;
 switch(id){
 case 'shroud':
  // One open palm stiffens outward on the first drive; the face barely turns.
  l.shoulder.rotation.x=-.22+.17*p.swing;
  r.shoulder.rotation.z+=.34*live;
  r.elbow.rotation.x=.29+.48*feet.drive+.13*impact;
  r.hand.rotation.x+=.28*live;
  neck.rotation.y*=.48;
  break;
 case 'small':
  // A crouching, tucked runner with elbow bursts rather than long swings.
  torso.position.y-=.16*live;
  torso.rotation.x-=.17*live;
  l.shoulder.rotation.x+=.35*passing*live;
  r.shoulder.rotation.x+=.30*(1-passing)*live;
  l.elbow.rotation.x+=.61*live;
  r.elbow.rotation.x+=.59*live;
  neck.rotation.x+=.20*live;
  break;
 case 'heavy':
  // A heel strike drops shoulders and spreads heavy sleeve pads.
  torso.position.y-=.18*impact;
  torso.rotation.x-=.28*impact;
  l.shoulder.rotation.z-=.21+.18*impact;
  r.shoulder.rotation.z+=.21+.18*impact;
  l.elbow.rotation.x=.42+.62*impact;
  r.elbow.rotation.x=.42+.50*impact;
  neck.rotation.x+=.17*impact;
  break;
 case 'stoop':
  // The low hand follows the dragging leg, then the shoulder catches up.
  torso.rotation.z+=.19*live+.135*step*passing;
  torso.rotation.x-=.19*live;
  l.shoulder.rotation.x=-.76*live+.42*passing*live;
  l.elbow.rotation.x=.25+.28*passing;
  r.shoulder.rotation.x+=.51*step*passing;
  r.hand.rotation.z-=.18*live;
  neck.rotation.z-=.12*live;
  break;
 case 'rainwatch':
  // Under the cape, forearms brace across the body; brim stays down.
  l.shoulder.rotation.x=-.21-.27*live;
  r.shoulder.rotation.x=-.18-.29*live;
  l.shoulder.rotation.z*=.53;
  r.shoulder.rotation.z*=.53;
  l.elbow.rotation.x=.54+.24*passing*live;
  r.elbow.rotation.x=.53+.22*(1-passing)*live;
  neck.rotation.x-=.24*live+.09*feet.brake;
  break;
 case 'cinder':{
  // A deliberate ratchet motion: hang, catch, lock. Uses swing progress,
  // not frame counting or random flicker, so it reads the same at any FPS.
  const catchUp=ramp(t,.34,.54)-ramp(t,.82,.98);
  torso.rotation.y+=step*.23*catchUp*live;
  l.shoulder.rotation.x=-.21+(s===0?.49:-.32)*catchUp*live;
  r.shoulder.rotation.x=-.21+(s===1?.49:-.32)*catchUp*live;
  l.elbow.rotation.x=.51+.22*catchUp;
  r.elbow.rotation.x=.51+.22*catchUp;
  neck.rotation.y-=step*.15*catchUp*live;
  break;
 }
 case 'groundskeeper':
  torso.rotation.z+=step*.24*passing*live;
  l.shoulder.rotation.x+=.26*step*passing;
  r.shoulder.rotation.z+=.19*passing;
  r.elbow.rotation.x+=.37*ramp(t,.54,.92);
  l.hand.rotation.x+=.25*live;
  break;
 case 'drifter':
  // Arms almost pendulous; the slender wrists and coat lag the narrow steps.
  l.shoulder.rotation.x=-.20+.39*p.swing;
  r.shoulder.rotation.x=-.20-.39*p.swing;
  l.elbow.rotation.x=.13+.12*impact;
  r.elbow.rotation.x=.13+.12*impact;
  l.hand.rotation.x+=.36*passing;
  r.hand.rotation.x-=.30*passing;
  neck.rotation.y*=.30;
  break;
 case 'night-porter':
  // One hand held behind the back, jaw held level; the other barely moves.
  torso.rotation.x=.062-.04*feet.drive;
  torso.rotation.z*=.33;
  r.shoulder.rotation.x=-.79*live;
  r.elbow.rotation.x=.50+.26*live;
  r.hand.rotation.z=-.28;
  l.shoulder.rotation.x=.055+.12*p.swing;
  l.elbow.rotation.x=.17+.15*impact;
  neck.rotation.z*=.41;
  break;
 case 'warped':
  // The padded side dips late; wrist and head roll back in the last quarter.
  torso.rotation.z+=.33*step*ramp(t,.41,.84)*live;
  r.shoulder.rotation.x+=.61*step*passing*live;
  r.elbow.rotation.x=.33+.80*ramp(t,.48,.83)*live;
  l.shoulder.rotation.z-=.21*live;
  neck.rotation.z-=.26*step*ramp(t,.64,.91)*live;
  break;
 }
}
