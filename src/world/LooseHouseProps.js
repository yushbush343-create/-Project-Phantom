import * as THREE from "three";
import { TraceSightline } from "./TraceSightline.js";
import { intersects } from "./WalkInClosets.js";
import { HOUSE_SCALE,YARD_GROUND_Y,inHouse,PLAY_REAR_LIMIT } from "./BlackthornLayout.js";

export class LooseHouseProps {
  constructor(game,definitions){
    this.game=game;this.root=game.house.group;this.trace=new TraceSightline(game.house);
    this.object=new THREE.Vector3();this.origin=new THREE.Vector3();this.target=new THREE.Vector3();
    this.look=new THREE.Vector3();this.last=game.camera.position.clone();
    this.held=null;this.jobs=new Map();this.swings=new Map();
    this.meshBounds=new THREE.Box3();
    const scale=this.root.scale.x;
    const bodies=new Map(game.furniture.props.map(p=>[p.mesh,p]));
    this.terrain={height:YARD_GROUND_Y};
    this.surfaces=game.house.propSurfaces.map(s=>{
      const owner=bodies.get(s.owner);
      const solid=s.solid?.map(v=>v*scale);
      const collider=owner?.bounds??(solid&&game.controls.colliders.find(b=>b.every((v,i)=>v===solid[i])));
      return {...s,owner,collider,bounds:s.bounds.map(v=>v*scale),height:s.height*scale};
    });
    this.props=definitions.map(def=>{
      const {mesh}=def;
      const prop={...def,parent:mesh.parent,at:mesh.position.clone(),rotation:mesh.quaternion.clone(),scale:mesh.scale.clone(),unhooked:false,restUntil:0};
      mesh.userData.interactionType="house-prop";mesh.userData.prop=prop;
      return prop;
    });
  }
  reset(){
    this.jobs.clear();this.swings.clear();this.held=null;this.last.copy(this.game.house.spawn);
    for(const p of this.props){
      p.parent.add(p.mesh);p.mesh.position.copy(p.at);p.mesh.quaternion.copy(p.rotation);p.mesh.scale.copy(p.scale);
      p.unhooked=false;p.restUntil=0;
    }
  }
  carrying(mesh){
    for(let n=mesh;n;n=n.parent)if(n===this.held?.mesh)return true;
    return false;
  }
  freeAt(x,z,r,ignored=null){
    if(Math.abs(x)+r>9.28 || z-r<PLAY_REAR_LIMIT || z+r>14.85)return false;
    return !this.game.controls.colliders.some(b=>b!==ignored && intersects(b,x,z,r));
  }
  surfaceAt(x,z,r=0,ceiling=Infinity,baseOnly=false){
    let best=this.terrain;
    for(const s of this.surfaces){
      if(s.height<=best.height || (!s.base&&(baseOnly||s.height>ceiling)))continue;
      const [a,b,c,d]=s.bounds,dx=s.owner?.x??0,dz=s.owner?.z??0;
      // Ordinary floors can meet beneath one prop; tabletops need to hold its footprint.
      const margin=s.base?0:r;
      if(x-margin>=a+dx && x+margin<=b+dx && z-margin>=c+dz && z+margin<=d+dz)best=s;
    }
    return best;
  }
  bottomOf(mesh){
    return this.meshBounds.setFromObject(mesh,true).min.y;
  }
  detachToHouse(p){
    this.root.attach(p.mesh);
    p.mesh.quaternion.copy(p.rotation);
    p.mesh.scale.copy(p.scale);
  }
  place(p,x,z,bottom){
    this.target.set(x,bottom,z);
    p.mesh.position.copy(this.root.worldToLocal(this.target));
    // Work from the actual pose: thin frames turned flat and rolling props do not
    // have the same bottom offset as their original authored upright bounds.
    p.mesh.position.y+=(bottom+.002-this.bottomOf(p.mesh))/this.root.scale.y;
  }
  drop(){
    const p=this.held, camera=this.game.camera;
    if(!p)return false;
    const d=camera.getWorldDirection(this.look), eye=camera.position;
    const radius=p.radius*HOUSE_SCALE;
    for(const [distance,side] of [[.85,0],[1.12,0],[.72,.36],[.72,-.36],[.52,0]]){
      const x=eye.x+d.x*distance-d.z*side,z=eye.z+d.z*distance+d.x*side;
      const surface=this.surfaceAt(x,z,radius,eye.y-.25);
      const y=surface.height;
      this.target.set(x,y+.05,z);
      if(!this.freeAt(x,z,radius,surface.collider) || !this.trace.clear(eye,this.target))continue;
      this.detachToHouse(p);
      if(p.hanging)p.mesh.rotateX(-Math.PI/2);
      this.place(p,x,z,y);
      surface.owner?.mesh.attach(p.mesh);
      p.unhooked=true;this.held=null;
      this.game.session.scrapeAt(new THREE.Vector3(x,y,z));
      this.game.session.observePlacedProp?.(p.mesh);
      return true;
    }
    return false;
  }
  interact(p) {
    if(this.held)return this.drop()?"PROP SET DOWN":"NO CLEAR PLACE TO SET IT DOWN";
    const eye=this.game.camera.position;
    p.mesh.getWorldPosition(this.object);
    if(this.object.distanceTo(eye)>2.3 || !this.trace.clear(eye,this.object))return "PROP OUT OF REACH";
    if(p.hanging&&!p.unhooked){
      const outward=eye.clone().sub(this.object);
      if(this.start(p,outward.x,outward.z,.31,false,true))return "HANGING KNOCKED DOWN";
    }
    this.jobs.delete(p);this.held=p;p.unhooked=true;
    this.game.camera.attach(p.mesh);
    p.mesh.position.set(.30,-.26,-.70);
    if(p.floorCloth)p.mesh.scale.multiplyScalar(.26);
    this.game.session?.observePropPickup?.(p.mesh);
    return "CARRYING PROP · INTERACT TO SET DOWN";
  }
  start(p,dx,dz,distance,air=false,detach=false,style=false){
    const roll=style===true||style==="roll", skitter=style==="skitter", gather=style==="gather";
    if(!p || p===this.held || this.jobs.has(p) || p.restUntil>this.game.elapsed)return false;
    const len=Math.hypot(dx,dz);if(len<.001)return false;
    const at=p.mesh.getWorldPosition(new THREE.Vector3());
    const bottom=this.bottomOf(p.mesh);
    const radius=p.radius*HOUSE_SCALE;
    const to=at.clone();
    const support=this.game.furniture.props.find(q=>q.mesh===p.mesh.parent);
    // Sweep the whole flight path; large structure and door boundaries remain solid.
    for(let n=0;n<Math.ceil(distance/.045);n++){
      const x=to.x+dx/len*.045,z=to.z+dz/len*.045;
      this.target.set(x,at.y,z);
      if(!this.freeAt(x,z,radius,support?.bounds) || !this.trace.clear(at,this.target))break;
      to.copy(this.target);
    }
    if(to.distanceToSquared(at)<.006 && !detach)return false;
    if(!detach && p.hanging && !p.unhooked)return false;
    if(detach)this.swings.delete(p);
    this.root.attach(p.mesh);p.unhooked=true;
    if(detach)p.mesh.quaternion.copy(p.rotation);
    this.jobs.set(p,{at,to,bottom,radius,age:0,
      duration:roll?.62:skitter?.36:gather?.55:detach?.42:air?.46:.24,
      arc:air?.36:0,detach,roll,gather,baseAngle:p.mesh.rotation.z});
    p.restUntil=this.game.elapsed+.94;
    this.game.session?.scrapeAt(at,gather?"gather":skitter?"rattle":roll?"threshold":(detach||air));
    if(!air&&!roll&&!skitter&&!gather)this.game.emitNoise(at,detach?5:3.5);
    return true;
  }
  ghostToss(ghost,strong){
    if(!strong)return false;
    this.origin.copy(ghost.group.position);this.origin.y=1.22;
    const candidates=[];
    for(const p of this.props){
      if(p===this.held || p.floorCloth || p.hanging&&!p.unhooked)continue;
      p.mesh.getWorldPosition(this.object);
      const dx=this.object.x-this.origin.x,dz=this.object.z-this.origin.z;
      const dist=Math.hypot(dx,dz);
      if(dist>.2 && dist<2.20 && inHouse(this.object.x,this.object.z) && this.trace.clear(this.origin,this.object))
        candidates.push({p,dx,dz,dist});
    }
    candidates.sort((a,b)=>a.dist-b.dist);
    return candidates.some(({p,dx,dz})=>this.start(p,dx,dz,.84,true,false));
  }
  update(dt){
    const camera=this.game.camera, foot=camera.position;
    const dx=foot.x-this.last.x,dz=foot.z-this.last.z;
    this.last.copy(foot);
    if(Math.hypot(dx,dz)>.012 && Math.hypot(dx,dz)<.35){
      const run=this.game.controls.isRunning;
      for(const p of this.props){
        // Keep tabletop objects attached during furniture movement; only foot-level props are kicked.
        if(p===this.held || p.floorCloth || this.jobs.has(p))continue;
        p.mesh.getWorldPosition(this.object);
        if(p.hanging&&!p.unhooked){
          const d=Math.hypot(foot.x-this.object.x,foot.z-this.object.z);
          if(d<.53 && Math.abs(foot.y-this.object.y)<.85 && !this.swings.has(p) && p.restUntil<=this.game.elapsed){
            this.swings.set(p,{base:p.mesh.rotation.z,age:0,force:run?.15:.065});
            p.restUntil=this.game.elapsed+1.22;
          }
          continue;
        }
        if(this.object.y<.25+this.surfaceAt(this.object.x,this.object.z,0,Infinity,true).height &&
            Math.hypot(foot.x-this.object.x,foot.z-this.object.z)<p.radius+.31)
          this.start(p,dx,dz,run?.54:.19,false,false);
      }
    }
    for(const [p,swing] of this.swings){
      swing.age+=dt;
      const remaining=Math.max(0,1-swing.age/.7);
      p.mesh.rotation.z=swing.base+Math.sin(swing.age*26)*swing.force*remaining;
      if(!remaining)this.swings.delete(p);
    }
    for(const [p,job] of this.jobs){
      job.age+=dt;
      const t=Math.min(1,job.age/job.duration);
      const progress=job.roll ? t*(2-t) : job.gather ? t*t*(3-2*t) : t;
      const x=THREE.MathUtils.lerp(job.at.x,job.to.x,progress),z=THREE.MathUtils.lerp(job.at.z,job.to.z,progress);
      const surface=this.surfaceAt(job.to.x,job.to.z,job.radius,job.bottom+.08);
      const floor=this.surfaceAt(x,z,0,Infinity,true).height;
      const bottom=Math.max(floor,THREE.MathUtils.lerp(job.bottom,surface.height,progress)+Math.sin(Math.PI*t)*job.arc);
      if(job.roll)p.mesh.rotation.z=job.baseAngle+(job.at.x-job.to.x)*progress/Math.max(.08,p.baseFloor*HOUSE_SCALE);
      if(job.detach)p.mesh.rotation.x=-Math.PI*.5*t;
      this.place(p,x,z,bottom);
      if(t===1){this.jobs.delete(p);surface.owner?.mesh.attach(p.mesh);}
    }
  }
}
