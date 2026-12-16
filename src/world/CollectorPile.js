import * as THREE from 'three';
import { HOUSE_SCALE, inHouse } from './BlackthornLayout.js';
import { TraceSightline } from './TraceSightline.js';

export const COLLECTOR_REASON='keepsake-uv';

export class CollectorPile {
  constructor(game) {
    this.game=game;
    this.props=game.house.rattleProps.map(mesh=>mesh.userData.prop);
    this.targets=[[2.125,2.02],[1.917,2.01]].map(([x,z])=>new THREE.Vector3(x*HOUSE_SCALE,0,z*HOUSE_SCALE));
    this.anchor=new THREE.Vector3();
    this.source=new THREE.Vector3();
    this.aim=new THREE.Vector3();
    this.look=new THREE.Vector3();
    this.sightline=new TraceSightline(game.house);

    const patch=new THREE.Group();
    const material=new THREE.MeshBasicMaterial({color:0x9e66cd,transparent:true,opacity:.76,depthWrite:false});
    const stroke=new THREE.PlaneGeometry(.23,.029);
    for(const [x,z,rotation] of [[-.035,-.026,.28],[.02,.014,.13],[.037,.054,-.18]]){
      const mesh=new THREE.Mesh(stroke,material);
      mesh.rotation.set(-Math.PI/2,0,rotation);
      mesh.position.set(x,0,z);
      patch.add(mesh);
    }
    // The flat photo is the last piece to arrive. Its trace moves with it.
    this.props[1].mesh.add(patch);
    patch.position.y=.023;
    this.patch=patch;
    this.reset();
  }
  reset() {
    this.recordId=null;
    this.jobs=[null,null];
    this.settled=[false,false];
    this.delay=0;this.replacedProp=-1;
    this.patch.visible=false;
  }
  refreshAnchor() { return this.patch.getWorldPosition(this.anchor); }
  validAim(position) {
    const a=this.refreshAnchor(),camera=this.game.camera;
    this.aim.copy(a).sub(position);
    return this.aim.lengthSq()<13 && camera.getWorldDirection(this.look).dot(this.aim.normalize())>.79 &&
      this.sightline.clear(position,a);
  }
  notePlacement(mesh){
    if(this.recordId!==null)this.replacedProp=this.props.findIndex(prop=>prop.mesh===mesh);
  }
  observe(position, traits) {
    const {camera,isHiding,looseProps:loose}=this.game;
    const player=camera.position;
    if(isHiding||!inHouse(player.x,player.z)||this.delay>0||
       this.props.some(p=>loose.held===p)||this.jobs.some(Boolean))return;
    const returning=this.recordId!==null&&this.replacedProp>=0&&traits?.active(1);
    if(this.recordId!==null&&!returning)return;
    const photoFirst=!returning&&!this.settled.some(Boolean)&&traits?.active(0);
    const index=returning?this.replacedProp:photoFirst?1:this.settled.findIndex(v=>!v);
    if(index===-1)return;
    const prop=this.props[index],target=this.targets[index],at=prop.mesh.getWorldPosition(this.anchor);
    this.source.copy(position).setY(at.y);
    const dx=target.x-at.x,dz=target.z-at.z;
    const distance=Math.hypot(dx,dz);
    if(at.y>.32||distance>1.4||this.source.distanceTo(at)>2.15||
       Math.hypot(player.x-target.x,player.z-target.z)>4.9||!this.sightline.clear(this.source,at))return;
    // Do not count a keepsake that a player already set down in the pile.
    if(distance<.15)return;
    if(loose.start(prop,dx,dz,distance,false,false,'gather')){
      if(returning){
        this.replacedProp=-1;
        traits.witness(1,at,"The displaced keepsake slides back into the pile.");
      }else{
        this.jobs[index]=loose.jobs.get(prop);
        if(photoFirst)traits.witness(0,at,"The photograph glides into the pile first.");
      }
    }
    this.delay=.66;
  }
  update(dt,tool,emit) {
    this.delay=Math.max(0,this.delay-dt);
    const loose=this.game.looseProps;
    if(this.recordId===null){
      for(let i=0;i<this.jobs.length;i++){
        const job=this.jobs[i],prop=this.props[i];
        if(!job||loose.jobs.get(prop)===job)continue;
        const at=prop.mesh.getWorldPosition(this.anchor),target=this.targets[i];
        this.settled[i]=loose.held!==prop && at.distanceTo(job.to)<.07 &&
          Math.hypot(at.x-target.x,at.z-target.z)<.12;
        this.jobs[i]=null;
      }
      // If a player removed a member before the second settled, this is no longer a pair.
      for(let i=0;i<this.settled.length;i++)if(this.settled[i]){
        const at=this.props[i].mesh.getWorldPosition(this.anchor),target=this.targets[i];
        if(loose.held===this.props[i]||Math.hypot(at.x-target.x,at.z-target.z)>.20||at.y>.32)
          this.settled[i]=false;
      }
      if(this.settled.every(Boolean))this.recordId=emit(this.refreshAnchor())?.id??null;
    }
    this.patch.visible=this.recordId!==null&&tool==='uv-light'&&
      !loose.carrying(this.props[1].mesh)&&this.validAim(this.game.camera.position);
  }
  canScan(record,p,tool) {
    return record.id!==this.recordId||(!this.game.looseProps.carrying(this.props[1].mesh)&&
      this.sightline.clear(p,this.refreshAnchor())&&(tool!=='uv-light'||this.validAim(p)));
  }
}
