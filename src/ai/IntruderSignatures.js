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
  neck.rotation.y*=.30;
  neck.rotation.x-=.10*live;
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
 case 'heavy':{
  // One shoulder hangs high; it snaps down only once the planted boot takes weight.
  const latch=ramp(t,.53,.70)-ramp(t,.89,1);
  torso.rotation.x-=.09*impact+.15*latch*live;
  torso.rotation.z+=.17*live-.23*latch*live;
  l.shoulder.rotation.x=-.19+step*.43*passing;
  r.shoulder.rotation.x=-.34*live+.48*latch;
  l.elbow.rotation.x=.25+.29*passing;
  r.elbow.rotation.x=.25+.53*latch;
  neck.rotation.z-=.18*latch*live;
  break;
 }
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
  // A spindly runner folds over the forward boot, briefly keeping the wire
  // mask upright and then catching it up over the last quarter of each step.
  const fold=ramp(t,.05,.66)-ramp(t,.70,1);
  torso.rotation.x-=.37*fold*live;
  torso.rotation.y+=step*.235*fold*live;
  l.shoulder.rotation.x=-.16+(s===0?.68:-.29)*fold*live;
  r.shoulder.rotation.x=-.16+(s===1?.68:-.29)*fold*live;
  l.elbow.rotation.x=.48+.29*fold;
  r.elbow.rotation.x=.56+.17*fold;
  neck.rotation.x+=.23*fold*live;
  neck.rotation.y-=step*.30*(ramp(t,.44,.82))*live;
  break;
 }
 case 'groundskeeper':
  // Wide arm carry, peeking from under the brim a beat after turning.
  torso.rotation.z+=step*.17*passing*live;
  l.shoulder.rotation.x+=.19*step*passing;
  r.shoulder.rotation.x-=.24*passing*live;
  l.shoulder.rotation.z-=.36*live;
  r.shoulder.rotation.z+=.45*live;
  r.elbow.rotation.x=.32+.25*ramp(t,.56,.93);
  l.elbow.rotation.x=.18+.23*ramp(t,.33,.71);
  neck.rotation.z+=.22*step*ramp(t,.63,.95)*live;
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
  neck.rotation.z*=.51;
  neck.rotation.x-=.084*live;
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
