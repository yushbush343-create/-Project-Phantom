// A distinct silent reaction after the final contact. These poses are visual
// only; no change to timing, camera, evidence, visibility, or actor movement.
const smooth=(x,a,b)=>{
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);
};
const accent=(age,a,b,c,d)=>smooth(age,a,b)*(1-smooth(age,c,d));
export function poseAfterbeat(id,torso,neck,arms,feet,age,p){
 const [left,right]=arms;
 const planted=feet.landings>0;
 const moving=Math.min(1,feet.ease);
 const side=feet.support===0?-1:1;
 const rollLatch=planted?accent(age,.19,.28,.78,1.17):0;
 const hinge=planted?accent(age,.035,.15,.29,.59):0;
 const settle=planted?smooth(age,.54,1.0):0;
 let fingerCurl=[.21,.24];
 switch(id){
 case 'shroud':
  // The empty face arrests first, then one hand very slowly opens.
  neck.rotation.y*=1-.72*rollLatch;
  neck.rotation.z+=.175*rollLatch;
  right.shoulder.rotation.z+=.14*settle;
  right.hand.rotation.x-=.28*settle;
  fingerCurl=[.08,.19*(1-settle)];
  break;
 case 'small':
  torso.position.y-=.115*hinge;
  neck.rotation.x+=.31*hinge;
  right.shoulder.rotation.x+=.22*hinge;
  fingerCurl=[.32+.42*hinge,.38+.47*hinge];
  break;
 case 'heavy':
  // A pause transfers through the inverted upper spine and dangling hair.
  torso.rotation.x-=.105*rollLatch;
  torso.position.y+=.06*hinge;
  neck.rotation.x+=.18*accent(age,.20,.34,.84,1.27);
  fingerCurl=[.17,.17];
  break;
 case 'rainwatch':
  torso.position.y+=.066*rollLatch-.052*settle;
  torso.rotation.z+=side*.12*accent(age,.10,.31,.82,1.4);
  neck.rotation.x-=.18*rollLatch;
  break;
 case 'night-porter':
  // A late neck hinge as the hands stay together.
  neck.rotation.z+=.34*accent(age,.30,.52,.94,1.46);
  neck.rotation.y-=.20*settle;
  torso.rotation.z-=.088*hinge;
  fingerCurl=[.38,.41];
  break;
 case 'groundskeeper':
  torso.rotation.z+=.19*hinge-.13*rollLatch;
  right.elbow.rotation.x+=.39*accent(age,.12,.31,.50,.94);
  right.hand.rotation.z-=.29*rollLatch;
  neck.rotation.z-=.15*settle;
  fingerCurl=[.25,.18+.44*rollLatch];
  break;
 case 'cinder':
  // Keep the plate locked briefly, then one decisive ratcheting angle.
  neck.rotation.y+=side*.295*accent(age,.40,.53,1.03,1.24);
  left.elbow.rotation.x+=.22*hinge;
  right.elbow.rotation.x-=.13*hinge;
  fingerCurl=[.39,.35];
  break;
 case 'stoop':
  torso.rotation.x-=.17*rollLatch;
  neck.rotation.x+=.25*hinge;
  left.hand.rotation.x+=.43*rollLatch;
  right.hand.rotation.x+=.32*settle;
  fingerCurl=[.24+.37*hinge,.33+.23*rollLatch];
  break;
 case 'drifter':
  torso.rotation.z-=side*.25*rollLatch;
  torso.rotation.y+=side*.18*settle;
  neck.rotation.z+=side*.32*hinge;
  left.elbow.rotation.x+=.34*settle;
  fingerCurl=[.51,.20];
  break;
 case 'warped':
  neck.rotation.z+=.28*accent(age,.065,.17,.38,.87)-.18*settle;
  left.elbow.rotation.x+=.36*hinge;
  right.elbow.rotation.x+=.31*rollLatch;
  right.hand.rotation.z-=.26*hinge;
  fingerCurl=[.25+.28*hinge,.20+.32*rollLatch];
  break;
 }
 for(const [i,arm] of arms.entries()){
  for(const [j,finger] of arm.digits.entries()){
   const tendons=planted?Math.sin(j*1.63+i)*.040*(1-moving):0;
   finger.rotation.x=.31+fingerCurl[i]+tendons+(j%2===0?.08:0);
  }
 }
}
