// Signature key poses layer over the planted-foot rig. No signature writes to
// the chase actor, camera, speed, timers, collision or investigation state.
const ramp=(v,a,b)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x);};

export function poseSignature(id,torso,neck,arms,feet,p){
 const live=ramp(feet.ease,.06,.63),[l,r]=arms,s=feet.swing;
 const t=s<0?0:feet.feet[s].t,step=s===0?-1:1;
 const passing=Math.sin(t*Math.PI),impact=p.impact;
 switch(id){
 case 'shroud':
  // 01 The Intruder: an almost fixed face above pendulous, dangling sleeves.
  torso.rotation.x=-.10-feet.drive*.17;
  torso.rotation.z*=.35;
  l.shoulder.rotation.x=-.115+.49*p.swing;
  r.shoulder.rotation.x=-.115-.49*p.swing;
  l.elbow.rotation.x=.16+.24*passing*live;
  r.elbow.rotation.x=.18+.22*(1-passing)*live;
  l.hand.rotation.x+=.23*p.swing;
  r.hand.rotation.x-=.23*p.swing;
  neck.rotation.y*=.34;
  break;
 case 'small':
  // 02 The Porcelain: sustained squat, arms tucked, reaches low on the stop.
  torso.position.y-=.245+.075*live;
  torso.position.z+=.36+.08*feet.brake;
  torso.rotation.x=-.59-.17*live;
  l.shoulder.rotation.x=-.37+.33*passing;
  r.shoulder.rotation.x=-.22-.38*passing;
  l.elbow.rotation.x=.62+.25*live;
  r.elbow.rotation.x=.52+.24*live;
  neck.rotation.x=.49+.10*live;
  break;
 case 'heavy':
  // 03 The Crawler: the hips stay above the leg rig while the spine arches
  // backward. Hands use world support targets separately below this pose.
  torso.position.y=.54+.045*passing-footLift(feet);
  torso.position.z=-.65+.038*step*passing;
  torso.rotation.x=1.40+.14*passing*live;
  torso.rotation.y=p.bank*.35;
  torso.rotation.z=step*.055*passing*live;
  neck.rotation.x=.14-torso.rotation.x+.08*passing;
  neck.rotation.y=.10*step*passing;
  neck.rotation.z=-.12*passing;
  break;
 case 'rainwatch':
  // 04 The Veiled: visually legless. The hidden navigation rig is untouched.
  torso.position.y=.18+2.20*p.breath+.055*live;
  torso.rotation.x=-.08*live;torso.rotation.y=p.bank*.61;torso.rotation.z=-p.bank*.48;
  neck.rotation.x=-.13;
  neck.rotation.y=p.headTurn*.24;
  neck.rotation.z=-.14*feet.brake;
  break;
 case 'night-porter':
  // 05 The Mourner: head hangs away from a high collar. Hands meet in front.
  torso.rotation.x=-.035-.07*feet.drive;
  torso.rotation.z=-.07+.047*p.weightShift;
  neck.rotation.z=.29+.12*passing*live;
  neck.rotation.x=.13-.09*feet.brake;
  l.shoulder.rotation.set(.24,-.11,-.295);
  r.shoulder.rotation.set(.20,.11,.295);
  l.elbow.rotation.set(.77+.18*live,0,.37);
  r.elbow.rotation.set(.79+.12*live,0,-.37);
  l.hand.rotation.z=.18;r.hand.rotation.z=-.16;
  break;
 case 'groundskeeper':
  // 06 The Crooked: padded hip and exposed rod arm have opposite timing.
  torso.rotation.z+=.16-.22*passing*live;
  torso.rotation.x-=.12*live;
  l.shoulder.rotation.x=-.26+.41*step*passing;
  r.shoulder.rotation.x=-.42-.58*step*passing*live;
  r.shoulder.rotation.z+=.23;
  r.elbow.rotation.x=.16+.56*ramp(t,.56,.91);
  neck.rotation.z=-.285+.16*passing;
  break;
 case 'cinder':{
  // 07 The Watcher: lead with a square chest; elbows clock in sharply.
  const latch=ramp(t,.30,.49)-ramp(t,.81,.99);
  torso.rotation.x=-.07-.13*live;
  torso.rotation.y+=.17*step*latch;
  l.shoulder.rotation.x=-.11+.36*step*latch;
  r.shoulder.rotation.x=-.11-.36*step*latch;
  l.elbow.rotation.x=.33+.32*latch;
  r.elbow.rotation.x=.40+.23*latch;
  neck.rotation.z=.119-.13*feet.brake;
  break;
 }
 case 'stoop':
  // 08 The Sleepless: spine folds and long sleeves hang past the knees.
  torso.position.y-=.02+.040*live;
  torso.position.z+=.45;
  torso.rotation.x=-.71-.12*passing*live;
  l.shoulder.rotation.x=.51+.27*p.swing;
  r.shoulder.rotation.x=.51-.27*p.swing;
  l.elbow.rotation.x=.18+.18*passing;
  r.elbow.rotation.x=.21+.17*(1-passing);
  neck.rotation.x=.53+.1*live;
  break;
 case 'drifter':
  // 09 The Twisted: torso rolls sideways; loose ribbons follow the next step.
  torso.rotation.z=-.31-.18*step*passing*live;
  torso.rotation.y=.19+.20*step*ramp(t,.39,.82)*live;
  torso.rotation.x=.11-.25*impact;
  l.shoulder.rotation.x=-.42+.28*p.swing;
  r.elbow.rotation.x=.23+.62*ramp(t,.43,.85)*live;
  neck.rotation.z=.38-.11*passing;
  neck.rotation.y=-p.headTurn*.34;
  break;
 case 'warped':
  // 10 The Marionette: elbow hinge stops sharply as the head stays tilted.
  torso.rotation.x=-.063-.11*feet.drive;
  torso.rotation.z=.13+.16*step*ramp(t,.55,.79)*live;
  l.shoulder.rotation.x=-.23+(s===0?.38:-.39)*ramp(t,.45,.66);
  r.shoulder.rotation.x=-.17+(s===1?.39:-.34)*ramp(t,.37,.55);
  l.elbow.rotation.x=.25+.53*ramp(t,.46,.71);
  r.elbow.rotation.x=.24+.41*ramp(t,.39,.65);
  neck.rotation.z=-.34-.09*step*passing;
  break;
 }
}
function footLift(f){return f.loading*.045;}
