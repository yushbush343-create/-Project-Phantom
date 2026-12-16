import * as THREE from 'three';
import { updateToolReadout } from './ToolReadout.js';
const COLORS={'emf-reader':0xffc972,'uv-light':0xb396ff,thermometer:0xa5e3fa,
 'motion-sensor':0xb6edca,'spirit-box':0x9acdfb,flashlight:0xffe7ba,
 'laser-projector':0xb4ed97,'writing-book':0xfddcb4,'video-camera':0xaee1ef,
 'rf-detector':0xefd298,'residue-sampler':0xbce7d4,backpack:0xe9d1a5};

export class FieldVisuals{
 constructor(game){
  this.game=game;
  this.group=new THREE.Group();this.group.name='FieldInstrumentVisuals';
  this.group.position.set(.025,.018,.144);game.heldAnchor.add(this.group);
  this.rimMaterial=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  this.rim=new THREE.Mesh(new THREE.RingGeometry(.070,.074,30,1,-.18,Math.PI*1.43),this.rimMaterial);
  this.group.add(this.rim);
  this.barMaterial=this.rimMaterial.clone();
  this.bar=new THREE.Mesh(new THREE.PlaneGeometry(.122,.004),this.barMaterial);
  this.bar.position.z=.003;this.group.add(this.bar);
  this.secondBar=new THREE.Mesh(this.bar.geometry,this.barMaterial);
  this.secondBar.position.z=.005;this.group.add(this.secondBar);
  // A short, camera-local UV cone; existing evidence meshes decide what is
  // visible. This creates neither a light nor an investigation event.
  const uvShape=new THREE.ConeGeometry(.36,1.26,14,1,true);
  uvShape.translate(0,-.63,0);uvShape.rotateX(Math.PI/2);
  this.uv=new THREE.Mesh(uvShape,new THREE.MeshBasicMaterial({color:0xb28aff,opacity:.016,transparent:true,
   depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  this.uv.position.set(.20,-.19,-.60);this.uv.rotation.y=-.11;
  this.uv.visible=false;game.camera.add(this.uv);
  this.reset();
 }
 trigger(kind,id){
  if(!id||!(kind==='scan'||kind==='confirm'||kind==='equip'))return;
  this.kind=kind;this.tool=id;this.age=0;
  this.life=kind==='confirm'?.46:kind==='equip'?.21:.34;
  this.tint=COLORS[id]??0xd9e5da;
  this.rimMaterial.color.setHex(this.tint);this.barMaterial.color.setHex(this.tint);
 }
 reset(){this.life=0;this.age=0;this.group.visible=false;this.uv.visible=false;}
 update(dt){
  // setHeldEquipment clears the anchor. Reattach the noninteractive FX once,
  // then keep all animation outside the evidence system.
  if(!this.group.parent)this.game.heldAnchor.add(this.group);
  this.age+=dt;
  const visible=!!this.game.heldEquipment&&this.age<this.life;
  this.uv.visible=this.game.heldEquipment?.userData.itemId==='uv-light'&&!this.game.isHiding;
  this.uv.material.opacity=.014+(this.tool==='uv-light'&&visible?.018*(1-this.age/this.life):0);
  this.group.visible=visible;
  updateToolReadout(this.game.heldEquipment,this.kind,this.tool,visible?this.age/this.life:1,this.game.hud?.graphicsPreset==='performance');
  if(!visible)return;
  const t=this.age/this.life,fade=Math.sin(Math.PI*t)*(1-.47*t);
  const radio=['spirit-box','rf-detector'].includes(this.tool);
  const optical=['video-camera','laser-projector','uv-light','motion-sensor'].includes(this.tool);
  this.rim.visible=this.kind!=='equip'&&!radio;
  this.rimMaterial.opacity=fade*(optical?.61:.41);
  this.rim.rotation.z=.33+t*(optical?3.15:2.44);
  this.rim.scale.setScalar(.76+t*.71);
  // Keep the bright readout on the actual held device, not floating over it.
  this.barMaterial.opacity=fade*(this.kind==='confirm'?.56:radio?.20:.35);
  this.bar.position.y=.055-.10*t;
  this.bar.scale.x=radio?.52+.45*Math.sin(t*7)**2:.65+t*.43;
  this.secondBar.visible=radio&&this.game.hud?.graphicsPreset!=="performance";
  this.secondBar.position.set(0,this.bar.position.y-.012,.005);
  this.secondBar.scale.x=.53+.45*Math.sin((1-t)*6)**2;
 }
 dispose(){
  this.rim.geometry.dispose();this.bar.geometry.dispose();this.uv.geometry.dispose();this.uv.material.dispose();
  this.rimMaterial.dispose();this.barMaterial.dispose();
 }
}
