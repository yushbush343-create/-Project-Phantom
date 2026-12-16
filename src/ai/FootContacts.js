// Visual-only foot contacts in world X/Z. Nothing is written to AI position,
// pathing, collision, player state or timers.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>a+(b-a)*t;
const soft=t=>t*t*(3-2*t);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const baseGait=Object.freeze({cadence:1,span:1,lift:1,stance:1,limp:0,rise:1});
const foot=()=>({x:0,z:0,y:.066,yaw:0,px:0,pz:0,pyaw:0,tx:0,tz:0,tyaw:0,t:1,lift:0});

export class FootContacts{
 constructor(){this.feet=[foot(),foot()];this.reset();}
 reset(){
  this.initial=false;this.x=0;this.z=0;this.distance=0;this.swing=-1;this.next=0;this.hadSpeed=false;
  this.ease=0;this.support=0;this.rise=0;this.brake=0;this.drive=0;this.lastSpeed=0;
  this.impact=0;this.loading=0;this.transfer=0;this.pump=0;this.pumpTarget=0;this.landings=0;
  for(const f of this.feet){f.t=1;f.y=.066;}
 }
 target(f,x,z,yaw,side,lead){
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  f.tx=x+side*.136*cos-lead*sin;
  f.tz=z-side*.136*sin-lead*cos;
  f.tyaw=yaw+side*.11;
 }
 advance(dt,x,z,yaw,speed,yawRate,gait=baseGait){
  const jump=this.initial&&Math.hypot(x-this.x,z-this.z)>.64;
  if(!this.initial||jump){
   this.reset();this.initial=true;
   for(let i=0;i<2;i++){
    const f=this.feet[i];this.target(f,x,z,yaw,(i===0?-1:1)*gait.stance,i===0?.09:-.09);
    f.x=f.tx;f.z=f.tz;f.yaw=f.tyaw;
   }
   this.x=x;this.z=z;
  }
  const step=Math.hypot(x-this.x,z-this.z);
  this.x=x;this.z=z;
  const movement=speed>.18;
  const blend=1-Math.exp(-dt*9);
  this.ease+=(clamp(speed/2.1,0,1.13)-this.ease)*blend;
  // Visual-only acceleration/brake accents. Carry deceleration through the
  // final contact instead of returning to the idle pose on the first stopped frame.
  const change=(speed-this.lastSpeed)/Math.max(.018,dt);
  this.drive=Math.max(this.drive*Math.exp(-dt*5.0),clamp(change*.096,0,.91));
  this.brake=Math.max(this.brake*Math.exp(-dt*3.6),clamp(-change*.11,0,.94));
  this.lastSpeed=speed;
  if(movement){
   this.distance+=step;
   if(!this.hadSpeed)this.distance+=.36;
  }
  this.hadSpeed=movement;
  this.impact*=Math.exp(-dt*20);
  if(this.swing>=0){
   const f=this.feet[this.swing];
   f.t=clamp(f.t+dt/f.span,0,1);
   const w=soft(f.t);
   f.x=mix(f.px,f.tx,w);f.z=mix(f.pz,f.tz,w);
   f.y=.066+f.lift*Math.sin(f.t*Math.PI)**1.16;
   f.yaw=f.pyaw+wrap(f.tyaw-f.pyaw)*w;
   // The opposite arm comes forward as this boot reaches the strike point.
   this.pumpTarget=(this.swing===0?-1:1)*Math.cos(f.t*Math.PI);
   if(f.t>=1){
    this.support=this.swing;this.swing=-1;
    this.landings++;this.impact=Math.max(this.impact,clamp(speed*.43,.32,1));
   }
  }
  // A contact stays fixed in world space, including through a turn. Never
  // move the supporting foot to chase the current model yaw.
  const nextSide=this.next===0?-1:1;
  const threshold=clamp((.34+speed*.075)*gait.cadence*(1+nextSide*gait.limp*.20),.26,.69);
  if(this.swing<0&&movement&&this.distance>=threshold){
   const i=this.next, f=this.feet[i];
   this.next=1-i;this.swing=i;this.support=1-i;this.distance=0;
   f.px=f.x;f.pz=f.z;f.pyaw=f.yaw;f.t=0;
   f.span=clamp((.310-speed*.024)*gait.span*(1+nextSide*gait.limp*.27),.15,.34);
   f.lift=clamp((.13+speed*.053)*gait.lift*(1-nextSide*gait.limp*.70),.065,.37);
   const strikeYaw=yaw+clamp(yawRate*.064,-.34,.34);
   this.target(f,x,z,strikeYaw,nextSide*gait.stance*(1+clamp(Math.abs(yawRate)*.10,0,.29)),clamp(speed*f.span*.72+.13,.15,.55));
  }
  // Hip load follows the stance boot, not a free-running animation clock.
  this.transfer+=( (this.support===0?-1:1)*this.ease-this.transfer)*(1-Math.exp(-dt*14));
  this.pump+=((movement||this.swing>=0?this.pumpTarget*this.ease:0)-this.pump)*(1-Math.exp(-dt*24));
  this.loading+=(this.impact-this.loading)*(1-Math.exp(-dt*27));
  const targetRise=this.swing<0?0:Math.sin(this.feet[this.swing].t*Math.PI)*.049*this.ease*gait.rise;
  this.rise+=(targetRise-this.rise)*blend;
  return this.feet;
 }
}
