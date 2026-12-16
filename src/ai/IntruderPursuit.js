// Sustained movement beats use the current visible support leg and swing
// phase, never the physical chase root, speed, case rules or collision.
const smooth=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};

export function poseIntruderPursuit(id,torso,neck,arms,feet,motion,age,bridge){
 const m=smooth(feet.ease,.12,.62),t=feet.swing<0?1:feet.feet[feet.swing].t;
 const side=feet.support===0?-1:1,carry=Math.sin(t*Math.PI),catchStep=smooth(t,.56,.78)*(1-smooth(t,.84,1));
 const inside=side<0?arms[0]:arms[1], outside=side<0?arms[1]:arms[0];
 const [l,r]=arms;
 let span=0,hook=0,drag=0;
 for(const [i,a] of arms.entries()){
  const mirror=i===0?-1:1;
  a.thumb.rotation.set(.42,0,-mirror*.66);
  a.rag.rotation.set(-.17*carry*m+m*.06,mirror*.08*carry*m,-mirror*.14*carry*m);
  for(let j=0;j<a.tips.length;j++){
   const n=j-1.5;
   a.tips[j].rotation.set(.17+.10*j,0,0);
   a.digits[j].rotation.z=mirror*n*.071;
  }
 }
 if(m<.001 || age<.67)return;
 const fade=m*smooth(age,.67,1.0);
 switch(id){
 case 'shroud':
  // Fixed head; sleeves swing like pendulums under a still torso.
  torso.rotation.y-=motion.twist*.68;
  neck.rotation.y*=.43;
  l.shoulder.rotation.x+=.35*motion.swing*fade;
  r.shoulder.rotation.x-=.35*motion.swing*fade;
  l.hand.rotation.x+=.17*motion.swing*fade;
  r.hand.rotation.x-=.17*motion.swing*fade;
  span=.54;drag=.17;
  break;
 case 'small':
  // Short, low rush, a hand darts out as the opposite boot lands.
  torso.position.y+=(-.13*motion.impact+.058*carry)*fade;
  torso.rotation.z+=side*.18*carry*fade;
  outside.shoulder.rotation.x+=.30*catchStep*fade;
  outside.elbow.rotation.x+=.31*catchStep*fade;
  span=.69;hook=.32;
  break;
 case 'heavy':{
  // Arms are IK driven; the back coils as diagonal support trades.
  const aux=bridge.swing<0?0:Math.sin(bridge.feet[bridge.swing].t*Math.PI);
  torso.rotation.y+=side*(.23*carry-.10*aux)*fade;
  torso.rotation.x+=.10*aux*fade;
  neck.rotation.z+=side*.14*carry*fade;
  span=.42;hook=.10;drag=.45;
  break;
 }
 case 'rainwatch':
  // No legs or hands visible. A slow, positional bob from the cloth weight.
  torso.position.y+=.097*(.54+.46*Math.cos(age*3.5))*fade;
  torso.rotation.z+=.106*Math.sin(age*2.1)*fade;
  neck.rotation.y-=.13*Math.sin(age*2.1)*fade;
  break;
 case 'night-porter':
  // Hands stay clasped by IK while the collar turns under a delayed head tilt.
  torso.rotation.y+=side*.18*carry*fade;
  neck.rotation.z+=side*.27*smooth(t,.33,.74)*fade;
  neck.rotation.x-=.095*motion.impact*fade;
  span=.15;hook=.54;
  break;
 case 'groundskeeper':
  // The exposed long arm drags one beat behind the coat-side shoulder.
  r.shoulder.rotation.x-=.41*carry*fade;
  r.shoulder.rotation.z+=.28*catchStep*fade;
  r.elbow.rotation.x+=.40*catchStep*fade;
  l.hand.rotation.x+=.28*carry*fade;
  torso.rotation.z+=side*.21*catchStep*fade;
  hook=.25;drag=.62;span=.50;
  break;
 case 'cinder':
  // Rigid shoulder block, forearms pull in two clipped, separate beats.
  torso.rotation.y-=motion.twist*.46;
  torso.position.y-=motion.impact*.07*fade;
  inside.elbow.rotation.x+=.27*catchStep*fade;
  outside.elbow.rotation.x+=.33*smooth(t,.20,.57)*fade;
  neck.rotation.y+=side*.13*catchStep*fade;
  hook=.51;span=.10;
  break;
 case 'stoop':
  // Near-floor knuckles are held by the existing floor-safe IK.
  torso.position.y-=motion.impact*.106*fade;
  torso.rotation.x-=.14*carry*fade;
  outside.shoulder.rotation.x+=.23*carry*fade;
  neck.rotation.z+=side*.12*carry*fade;
  hook=.43;span=.25;drag=.33;
  break;
 case 'drifter':
  // Lateral unwind goes against the foot cycle; loose wrist follows through.
  torso.rotation.y+=side*.31*carry*fade;
  torso.rotation.z-=side*.22*catchStep*fade;
  neck.rotation.z-=side*.25*carry*fade;
  outside.hand.rotation.z+=side*.45*catchStep*fade;
  span=.57;hook=.16;drag=.34;
  break;
 case 'warped':
  // Puppet arms hold, then catch up at different points in the stride.
  l.elbow.rotation.x+=.63*catchStep*fade;
  r.elbow.rotation.x+=.62*smooth(t,.17,.36)*(1-smooth(t,.58,.81))*fade;
  neck.rotation.y+=side*.22*catchStep*fade;
  neck.rotation.z+=side*.17*carry*fade;
  span=.34;hook=.27;drag=.38;
  break;
 }
 for(const [i,a] of arms.entries()){
  const mirror=i===0?-1:1;
  const phase=i===(side<0?0:1)?catchStep:carry*.42;
  for(const [j,finger] of a.digits.entries()){
   finger.rotation.z+=mirror*(j-1.5)*span*.13*fade*(.36+phase);
   finger.rotation.x+=hook*phase*fade-.20*drag*carry*fade;
   a.tips[j].rotation.x+=hook*.64*phase*fade+.29*drag*carry*fade;
  }
  a.rag.rotation.x-=drag*.26*carry*fade;
  a.rag.rotation.z+=mirror*span*.20*phase*fade;
 }
}
