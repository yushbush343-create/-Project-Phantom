import * as THREE from "three";
import { intersects } from "./WalkInClosets.js";
import { REAR_PORTALS,CROSS_PORTAL } from "./BlackthornLayout.js";
import { TraceSightline } from "./TraceSightline.js";

const overlap=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]));

export class MovableFurniture {
  constructor(game,definitions) {
    this.game=game;
    this.scale=game.house.group.scale.x;
    this.trace=new TraceSightline(game.house);
    this.origin=new THREE.Vector3();
    this.target=new THREE.Vector3();
    this.ghostWait=0;this.rareToss=0;
    this.keepClear=[
      [-.70,.70,4.96,6.65],[-2.98,-2.34,-3.75,-2.82],
      [2.68,3.52,-2.38,-1.51],[-3.96,-3.12,2.55,3.15],
      ...REAR_PORTALS.map(([a,b])=>[a+.13,b-.13,-7.44,-6.57]),
      [-.36,.36,CROSS_PORTAL[0]+.12,CROSS_PORTAL[1]-.12]
    ].map(b=>b.map(v=>v*this.scale));
    for(const closet of game.house.closets){
      const [a,b,c,d]=closet.safeBounds;
      const side=Math.sin(closet.group.rotation.y);
      this.keepClear.push(side<-.5?[a-(closet.outward?.94:.67),a+.08,c+.06,d-.06]:[a+.06,b-.06,d-.08,d+.67]);
    }
    this.props=definitions.map(({mesh,bounds,travel,heavy=false,support=null})=>{
      const atRest=bounds.map(v=>v*this.scale);
      const prop={mesh,support,atRest,bounds:[...atRest],travel:travel.map(v=>v*this.scale),heavy,
        base:mesh.position.clone(),x:0,z:0,wait:0,move:null,lastActor:null};
      mesh.userData.interactionType="push-furniture";mesh.userData.prop=prop;
      game.controls.colliders.push(prop.bounds);
      return prop;
    });
    this.byBounds=new Map(this.props.map(prop=>[prop.bounds,prop]));
  }

  reset() {
    this.ghostWait=0;this.rareToss=0;
    for(const p of this.props) {
      p.x=0;p.z=0;p.move=null;p.wait=0;p.lastActor=null;
      this.sync(p,p.atRest);
    }
  }

  sync(p,bounds) {
    for(let i=0;i<4;i++)p.bounds[i]=bounds[i];
    p.mesh.position.set(p.base.x+p.x/this.scale,p.base.y,p.base.z+p.z/this.scale);
    p.mesh.updateWorldMatrix(true,true);
  }

  playerContact(bounds,dx,dz,running,dt) {
    const p=this.byBounds.get(bounds);
    if(!p || this.game.isHiding)return;
    if(!running && Math.hypot(dx,dz)/dt<(p.heavy?1.15:.42))return;
    this.start(p,dx,dz,running ? (p.heavy?.24:.41) : (p.heavy?.062:.115),
      running ? .31 : .23,running?"run":"walk");
  }

  pull(p){
    const b=p.bounds,eye=this.game.camera.position;
    const dx=eye.x-(b[0]+b[1])/2,dz=eye.z-(b[2]+b[3])/2;
    // Pull normal to the struck face instead of wedging wide furniture diagonally.
    return Math.abs(dx)>Math.abs(dz)?this.start(p,dx,0,p.heavy?.21:.28,.42,"pull"):this.start(p,0,dz,p.heavy?.21:.28,.42,"pull");
  }

  start(p,dx,dz,distance,duration,actor) {
    const length=Math.hypot(dx,dz);
    if(p.move || p.wait>0 || length<.00001)return false;
    p.move={dx:dx/length,dz:dz/length,remaining:distance,speed:distance/duration,actor,sounded:false};
    return true;
  }

  ghostContact(ghost,trigger,visible=false) {
    // No general patrol/anger timer. Only the memo's specific archetypes and real event contexts.
    if(this.ghostWait>0 || this.game.session.phase!=="playing")return false;
    const poly=ghost.profileKey==="poltergeist";
    const hunt=trigger==="hunt" && ghost.state==="hunt";
    const rattle=trigger==="foyer-rattle" && ["patrol","investigate","hunt","search"].includes(ghost.state);
    if(poly ? !(hunt||rattle) : !(ghost.profileKey==="revenant" && hunt && visible &&
      ghost.huntSightTime>=ghost.tuning.huntAccelerationTime))return false;
    const pos=ghost.group.position, player=this.game.camera.position;
    const toPlayerX=player.x-pos.x,toPlayerZ=player.z-pos.z,toPlayer=Math.hypot(toPlayerX,toPlayerZ);
    this.origin.set(pos.x,1.06,pos.z);
    const nearby=[];
    for(const p of this.props){
      if(p.move || p.wait>0 || (!poly && p.heavy))continue;
      const [a,b,c,d]=p.bounds;
      const edge=Math.hypot(Math.max(a-pos.x,0,pos.x-b),Math.max(c-pos.z,0,pos.z-d));
      if(edge>(rattle?2.3:poly?1.03:.42))continue;
      const dx=(a+b)/2-pos.x,dz=(c+d)/2-pos.z;
      if(!poly && (dx*toPlayerX+dz*toPlayerZ)<.54*toPlayer*Math.hypot(dx,dz))continue;
      this.target.set(pos.x+dx,.70,pos.z+dz);
      if(this.trace.clear(this.origin,this.target))nearby.push({p,dx,dz,edge});
    }
    nearby.sort((a,b)=>a.edge-b.edge);
    for(const {p,dx,dz} of nearby){
      const xOnly=Math.abs(dx)>=Math.abs(dz);
      const directions=[[dx,dz],xOnly?[0,dz<0?-1:1]:[dx<0?-1:1,0],
        xOnly?[0,dz<0?1:-1]:[dx<0?1:-1,0]];
      for(const [vx,vz] of directions){
        const len=Math.hypot(vx,vz);
        if(len<.001 || !this.canOccupy(p,p.x+vx/len*.055,p.z+vz/len*.055))continue;
        if(this.start(p,vx,vz,poly?(p.heavy?.29:.49):.29,.34,poly?"poltergeist":"revenant")){
          this.ghostWait=poly?3.0:5.2;
          return true;
        }
      }
    }
    if(poly && this.game.looseProps?.ghostToss(ghost,true)){
      this.ghostWait=3;
      return true;
    }
    return false;
  }

  canOccupy(p,x,z) {
    const [minX,maxX,minZ,maxZ]=p.travel;
    if(x<minX-.00001 || x>maxX+.00001 || z<minZ-.00001 || z>maxZ+.00001)return false;
    const b=[p.atRest[0]+x,p.atRest[1]+x,p.atRest[2]+z,p.atRest[3]+z];
    for(const reserved of this.keepClear)if(overlap(b,reserved)>overlap(p.bounds,reserved)+1e-7)return false;
    for(const other of this.game.controls.colliders)if(other!==p.bounds && overlap(b,other)>1e-7 && overlap(b,other)>=overlap(p.bounds,other)-1e-7)return false;
    const cam=this.game.camera.position,ghost=this.game.ghostAI?.group;
    if(intersects(b,cam.x,cam.z,this.game.controls.radius))return false;
    return !ghost?.visible || !intersects(b,ghost.position.x,ghost.position.z,.24);
  }

  update(dt) {
    this.ghostWait=Math.max(0,this.ghostWait-dt);
    const s=this.game.session,a=this.game.ghostAI;
    if(this.rareToss>0){
      this.rareToss=Math.max(0,this.rareToss-dt);
      if(this.rareToss===0&&s?.phase==="playing"&&a?.profileKey==="poltergeist"&&
         ["patrol","investigate","hunt","search"].includes(a.state)&&s.rareDiaryActive("poltergeist",1)&&
         this.game.looseProps?.ghostToss(a,true))
        s.witnessRareDiary("poltergeist",1,a.group.position,"A loose object flies after the first shove.","rattle");
    }
    for(const p of this.props){
      p.wait=Math.max(0,p.wait-dt);
      const m=p.move;if(!m)continue;
      let left=Math.min(m.remaining,m.speed*dt);
      let blocked=false;
      // Substep even on a slow frame so small props cannot tunnel into a border or body.
      while(left>.00001){
        const step=Math.min(left,.035);
        const x=p.x+m.dx*step,z=p.z+m.dz*step;
        if(!this.canOccupy(p,x,z)){blocked=true;break;}
        p.x=x;p.z=z;left-=step;m.remaining-=step;
        this.sync(p,[p.atRest[0]+x,p.atRest[1]+x,p.atRest[2]+z,p.atRest[3]+z]);
        if(!m.sounded){
          m.sounded=true;p.lastActor=m.actor;
          const b=p.bounds, sound=new THREE.Vector3((b[0]+b[1])/2,.4,(b[2]+b[3])/2);
          this.game.session.scrapeAt(sound,m.actor!=="walk");
          if(m.actor==="poltergeist"&&s.rareDiaryActive("poltergeist",1)&&!this.rareToss)this.rareToss=.30;
          if(m.actor==="walk" || m.actor==="run" || m.actor==="pull")this.game.emitNoise(sound,m.actor==="run"?7:4.5);
          if(this.game.ghostAI)this.game.ghostAI.pathTimer=0;
        }
      }
      if(m.remaining<.00001 || blocked){
        p.move=null;p.wait=m.sounded ? (m.actor==="run"?.68:.93) : .12;
        if(m.sounded&&m.actor==="poltergeist"&&s.rareDiaryActive("poltergeist",0)&&
           this.canOccupy(p,p.x-m.dx*.05,p.z-m.dz*.05)){
          const b=p.bounds,at=this.target.set((b[0]+b[1])/2,.4,(b[2]+b[3])/2);
          if(s.witnessRareDiary("poltergeist",0,at,"The shoved furniture scrapes part of the way back.","rattle")){
            p.wait=0;
            this.start(p,-m.dx,-m.dz,.18,.31,"poltergeist-return");
          }
        }
      }
    }
  }
}
