import * as THREE from "three";
import { batchDecor } from "./BatchDecor.js";

const seeded=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

function dampTexture(){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
  const c=canvas.getContext("2d"),rand=seeded(496);
  for(let i=0;i<44;i++){
    const x=20+rand()*216,y=7+rand()*148,r=6+rand()*34;
    const g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,i%3?"#34372b54":"#4c4b3258");
    g.addColorStop(.65,"#303b2521");g.addColorStop(1,"#31392b00");
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<55;i++){
    const x=16+rand()*224,y=4+rand()*44,length=18+rand()*179;
    const g=c.createLinearGradient(x,y,x,y+length);
    g.addColorStop(0,"#26312b76");g.addColorStop(.48,"#504a2f41");g.addColorStop(1,"#37352d00");
    c.fillStyle=g;c.fillRect(x,y,rand()*3+.5,length);
  }
  for(let i=0;i<90;i++){
    const x=6+rand()*244,y=15+rand()*196;
    c.fillStyle=i%3===0?"#a89f7045":"#292f2744";
    c.fillRect(x,y,1+rand()*3,1+rand()*2);
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
}

function tornPanel(w,h,phase){
  const path=new THREE.Shape(),rand=seeded(phase);
  path.moveTo(-w/2,h/2);path.lineTo(w/2,h/2);path.lineTo(w/2,-h*.14);
  const folds=10;
  for(let i=folds;i>=0;i--){
    const x=-w/2+w*i/folds;
    const y=-h*(.15+rand()*.29);
    path.lineTo(x,y);
    if(i>0&&i%3===1)path.lineTo(x-.035,h*.085+rand()*.08);
  }
  path.closePath();
  const geom=new THREE.ShapeGeometry(path);
  const a=geom.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i);
    a.setZ(i,Math.sin(x*24+phase)*.025*Math.max(0,1-y/h));
  }
  geom.computeVertexNormals();
  return geom;
}

export function dressBlackthornDread(house,roof,wing,props,box,mat){
  const exterior=new THREE.Group(),interior=new THREE.Group();
  exterior.name="BlackthornWeatherDamage";interior.name="BlackthornInteriorDecay";
  house.add(exterior,interior);
  const damp=new THREE.MeshStandardMaterial({map:dampTexture(),color:0x958d6d,transparent:true,depthWrite:false,roughness:1});
  function stain(parent,w,h,x,y,z,yaw=0,ground=false) {
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),damp);
    mesh.name="Water damage";mesh.position.set(x,y,z);mesh.rotation.set(ground?Math.PI/2:0,yaw,0);
    parent.add(mesh);
  }
  stain(exterior,1.55,2.34,-5.96,1.71,5.706);
  stain(exterior,1.76,2.13,5.77,1.61,5.703);
  stain(exterior,1.34,2.20,-7.137,1.58,-2.10,-Math.PI/2);
  stain(exterior,1.48,2.23,7.137,1.62,-4.25,Math.PI/2);
  stain(roof,1.16,.82,-.06,3.48,5.596);
  stain(interior,2.34,1.36,-.56,2.19,-6.842);
  stain(interior,1.23,1.37,2.105,2.08,4.57,-Math.PI/2);
  stain(interior,1.66,1.75,-5.9,1.65,5.28,Math.PI);
  stain(interior,2.6,1.67,1.17,3.002,-2.83,0,true);
  stain(wing.interior,1.38,2.05,-2.34,1.91,-11.115);
  stain(wing.interior,1.04,1.77,2.73,1.94,-11.115);

  // Storm-split shutters hang at different angles instead of framing both windows identically.
  for(const [x,y,tip] of [[-5.64,1.80,-.14],[5.66,1.87,.10]]){
    const shutter=new THREE.Group();shutter.position.set(x,y,5.738);
    shutter.rotation.set(.06,x<0?.27:-.21,tip);exterior.add(shutter);
    box(.34,1.43,.05,mat.trim,0,0,0,shutter);
    for(let i=0;i<7;i++){
      if(x<0&&i===4)continue;
      box(.295,.105,.035,i%3?mat.board:mat.faded,0,-.53+i*.165,.044,shutter).rotation.x=.19;
    }
    for(const y of [-.61,.63])box(.36,.063,.054,mat.metal,0,y,.035,shutter);
    batchDecor(shutter);
  }
  // Dead ivy runs along the face of the boards; it doesn't occupy a walking lane.
  const ivyMaterial=new THREE.MeshStandardMaterial({color:0x3a3529,roughness:1});
  const axis=new THREE.Vector3(0,1,0);
  const twig=(a,b,r)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.52,r,direction.length(),5),ivyMaterial);
    mesh.position.copy(start).addScaledVector(direction,.5);
    mesh.quaternion.setFromUnitVectors(axis,direction.normalize());
    exterior.add(mesh);
  };
  for(const [x,sign] of [[6.55,-1],[-6.34,1]]) {
    const z=5.766;
    const stems=[[x,.13,z],[x+sign*.13,.56,z+.018],[x+sign*.34,1.03,z],
      [x+sign*.49,1.48,z+.018],[x+sign*.63,1.95,z],[x+sign*.86,2.40,z+.014]];
    for(let i=1;i<stems.length;i++){
      twig(stems[i-1],stems[i],.028-i*.0032);
      const [px,y,pz]=stems[i],s=i%2?sign:-sign;
      const fork=[px+s*(.18+i*.03),y+.19,pz+.028];
      twig(stems[i],fork,.014);
      twig(fork,[fork[0]+s*.15,fork[1]+.20,pz+.046],.009);
      if(i%2===0)twig(fork,[fork[0]-s*.07,fork[1]+.24,pz+.058],.006);
    }
  }

  const fabric=new THREE.MeshStandardMaterial({color:0x74695a,side:THREE.DoubleSide,roughness:1});
  for(const [name,x,y,z,sign,phase] of [["Torn kitchen curtain",-5.46,2.06,-6.727,1,719],
    ["Torn bedroom curtain",5.53,2.12,-6.725,1,217]]){
    const drape=new THREE.Mesh(tornPanel(.73,1.31,phase),fabric);drape.position.set(x,y,z);
    drape.rotation.z=sign*.06;interior.add(drape);
    box(.88,.036,.063,mat.rust,x,2.63,z-.018,interior);
    props.item(name,[drape],{hanging:true});
  }
  batchDecor(exterior);
}
