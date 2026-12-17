import * as THREE from "three";
import { createSewingCurtain } from "./SewingCurtain.js";
import { batchDecor } from "./BatchDecor.js";
import { WING_WALLS, WING_BACK, WING_HALF, REAR_WALL_Z, REAR_PORTALS, CROSS_PORTAL } from "./BlackthornLayout.js";

export function addBlackthornWing(group,roof,box,wall,art,mat,props){
  const interior=new THREE.Group(), exterior=new THREE.Group();
  interior.name="RearWingInterior";exterior.name="RearWingExterior";group.add(interior,exterior);
  const architecture=new THREE.Group(); architecture.name="RearWingArchitecture";group.add(architecture);
  const addBox=(w,h,d,material,x,y,z,target=architecture)=>box(w,h,d,material,x,y,z,target);
  const span=REAR_WALL_Z-WING_BACK, mid=(REAR_WALL_Z+WING_BACK)/2;
  const w=2*WING_HALF+.22;
  props.surface(addBox(w,.22,span,mat.floor,0,-.11,mid),{base:true}).name="RearWingFloor";
  addBox(w-.05,.12,span,mat.ceiling,0,3.12,mid);
  for(const [a,b,c,d] of WING_WALLS)wall(b-a,3.1,d-c,(a+b)/2,1.55,(c+d)/2);
  box(w+.5,.24,span+.32,mat.roof,0,3.24,mid,roof).rotation.x=-.065;
  box(w+.56,.20,.15,mat.trim,0,3.02,WING_BACK-.22,roof);
  art.panel(exterior,6,w,3.04,0,1.54,WING_BACK-.116,Math.PI,"Rear wing weatherboards");
  for(const s of [-1,1]){
    const drainX=s*(WING_HALF-.34);
    const drain=box(.095,2.94,.09,mat.metal,drainX,1.64,WING_BACK-.18,exterior);
    drain.name="Rear gutter drain";
    for(const y of [.92,2.4])box(.14,.07,.11,mat.rust,drainX,y,WING_BACK-.22,exterior);
    box(.70,.13,.34,mat.dirtyPlaster,drainX,.075,WING_BACK-.29,exterior);
    art.panel(exterior,6,span,3.04,s*(WING_HALF+.116),1.54,mid,s*Math.PI/2,"Wing side weatherboards");
    // Frame a boarded clerestory on the outside and the inside.
    for(const inward of [true,false]){
      const x=s*(WING_HALF+(inward?-.125:.125)), yaw=s*(inward?-1:1)*Math.PI/2;
      const target=inward?interior:exterior;
      box(.07,1.03,1.75,mat.trim,x,2.02,-8.8,target);
      art.panel(target,10,1.6,.87,x+Math.sin(yaw)*.041,2.02,-8.8,yaw,"Wing clerestory");
      box(.15,.075,1.77,mat.faded,x,1.50,-8.8,target);
    }
    for(const inside of [false,true]){
      const cluster=inside?interior:exterior;
      const z=WING_BACK+(inside?.13:-.13), side=inside?1:-1;
      box(1.34,.86,.072,mat.trim,s*3.48,2.15,z,cluster);
      art.panel(cluster,10,1.19,.72,s*3.48,2.15,z+side*.041,inside?0:Math.PI,"Rear service window");
      box(1.43,.075,.16,mat.faded,s*3.48,1.695,z+side*.03,cluster);
      box(1.24,.108,.044,mat.board,s*3.48,2.16,z+side*.068,cluster).rotation.z=s*.15;
    }
    const [a,b]=REAR_PORTALS[s<0?0:1], x=(a+b)/2;
    wall(b-a,.70,.22,x,2.75,REAR_WALL_Z);
    for(const edge of [a,b])addBox(.072,2.4,.27,mat.trim,edge,1.2,REAR_WALL_Z);
    addBox(b-a+.13,.13,.28,mat.faded,x,2.40,REAR_WALL_Z);
    art.finish(addBox((b-a)-.1,.018,.48,mat.board,x,.012,REAR_WALL_Z),s<0?5:4);
  }
  const plates=document.createElement("canvas");plates.width=256;plates.height=128;
  const lettering=plates.getContext("2d");
  for(const [i,label] of ["LAUNDRY","SEWING ROOM"].entries()){
    const y=i*64;
    lettering.fillStyle="#362e27";lettering.fillRect(0,y,256,64);
    lettering.strokeStyle="#917958";lettering.lineWidth=2;lettering.strokeRect(5,y+5,246,54);
    lettering.fillStyle="#e3cba1";lettering.font="bold 28px serif";lettering.textAlign="center";
    lettering.fillText(label,128,y+42);
    for(const x of [13,243]){lettering.beginPath();lettering.arc(x,y+32,2,0,2*Math.PI);lettering.fill();}
  }
  const plateAtlas=new THREE.CanvasTexture(plates);plateAtlas.colorSpace=THREE.SRGBColorSpace;
  for(const [i,[a,b]] of REAR_PORTALS.entries()){
    const geometry=new THREE.PlaneGeometry(.90,.225);
    const uv=geometry.attributes.uv;
    for(let n=0;n<uv.count;n++)uv.setY(n,(1-i+uv.getY(n))/2);
    const material=new THREE.MeshStandardMaterial({map:plateAtlas,roughness:1});
    const plate=new THREE.Mesh(geometry,material);
    plate.position.set((a+b)/2,2.62,REAR_WALL_Z+.113);architecture.add(plate);
  }
  const [c,d]=CROSS_PORTAL;
  wall(.18,.70,d-c,0,2.75,(c+d)/2);
  for(const z of [c,d])addBox(.25,2.4,.08,mat.trim,0,1.2,z);
  addBox(.25,.12,d-c+.08,mat.trim,0,2.40,(c+d)/2);

  const laundry=new THREE.Group(); laundry.name="BlackthornLaundry"; interior.add(laundry);
  props.surface(art.finish(box(5.53,.019,3.87,mat.tile,-3.21,.011,mid,laundry),5),{base:true});
  art.panel(laundry,2,2.97,2.91,-2.69,1.48,WING_BACK+.118,0,"Peeling laundry plaster");
  art.panel(laundry,5,2.91,.94,-2.69,.48,WING_BACK+.124,0,"Laundry glazed dado");
  // Enamel sink and wringer cabinet against the rear wall. The aisle stays clear.
  box(1.62,.84,.54,mat.faded,-2.44,.42,-10.82,laundry);
  box(1.71,.085,.60,mat.chalk,-2.44,.88,-10.82,laundry);
  box(.77,.026,.34,mat.dark,-2.48,.927,-10.82,laundry);
  box(.081,.27,.08,mat.metal,-2.48,1.04,-11.012,laundry);
  box(.08,.06,.16,mat.metal,-2.48,1.178,-10.96,laundry);
  box(1.73,.064,.33,mat.trim,-2.42,1.88,-10.945,laundry);
  for(const [i,x] of [-2.93,-2.70,-2.41,-1.92].entries()){
    const h=.19+(i%2)*.09;
    props.item("Laundry bottle",[box(.13,h,.16,i%2?mat.chalk:mat.rust,x,1.912+h/2,-10.92,laundry)]);
  }
  const washer=box(.71,.83,.58,mat.tile,-.73,.4355,-10.76,laundry);
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.06,16),mat.dark);
  drum.rotation.x=Math.PI/2; drum.position.set(0,.015,.30);washer.add(drum);
  // Small transparent film attached to the movable washer, not a light or waypoint.
  const washerCondensation=new THREE.Mesh(new THREE.CircleGeometry(.188,16),
    new THREE.MeshBasicMaterial({color:0x9fcacb,transparent:true,opacity:0,depthWrite:false}));
  washerCondensation.position.set(0,.015,.335);
  washerCondensation.name="WasherCondensation";
  washerCondensation.visible=false;
  washer.add(washerCondensation);
  const washerTop=box(.60,.048,.51,mat.chalk,-.73,.86,-10.76,laundry);
  const washerBody=props.floor("Laundry washer",[washer,washerTop],[-1.12,-.35,-11.1,-10.44],[-.01,.08,0,.78]);
  props.surface(washerTop,{owner:washerBody});
  for(const x of [-1.4,-1.19]) {
    props.item("Laundry cloth",[box(.13,.82,.055,mat.linen,x,1.52,-11.06,laundry)],{hanging:true});
    box(.19,.042,.058,mat.metal,x,1.89,-11.03,laundry);
  }

  const sewing=new THREE.Group(); sewing.name="BlackthornSewingRoom"; interior.add(sewing);
  props.item("Sewing room rug",[art.finish(box(3.1,.018,1.38,mat.floor,3.05,.014,-8.72,sewing),9)],{floorCloth:true});
  art.panel(sewing,3,3.55,2.91,2.36,1.48,WING_BACK+.118,0,"Sewing room striped wallpaper");
  props.item("Dress patterns",[art.panel(sewing,12,1.03,.59,2.39,1.77,-11.092,0,"Pinned dress patterns")],{hanging:true});
  const sewingTableStart=sewing.children.length;
  const sewingTop=box(1.65,.075,.62,mat.faded,2.42,.84,-10.71,sewing);
  for(const x of [1.68,3.16])box(.115,.83,.52,mat.board,x,.414,-10.71,sewing);
  const machineStart=sewing.children.length;
  box(.56,.14,.30,mat.dark,2.40,.947,-10.72,sewing);
  box(.17,.31,.21,mat.dark,2.59,1.08,-10.73,sewing);
  box(.44,.11,.21,mat.dark,2.46,1.235,-10.73,sewing);
  box(.035,.11,.034,mat.metal,2.26,1.13,-10.67,sewing);
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.06,12),mat.rust);
  wheel.rotation.z=Math.PI/2;wheel.position.set(2.71,1.16,-10.73);sewing.add(wheel);
  props.item("Sewing machine",sewing.children.slice(machineStart));
  for(const [i,x] of [1.87,1.99,2.10].entries())
    props.item("Spool",[box(.068,.16-i*.017,.09,i%2?mat.rust:mat.linen,x,.96,-10.73,sewing)]);
  const fabric=box(.41,.036,.34,mat.linen,2.94,.899,-10.65,sewing);fabric.rotation.y=.27;props.item("Sewing cloth",[fabric]);
  const sewingBody=props.floor("Sewing table",sewing.children.slice(sewingTableStart),[1.55,3.29,-11.08,-10.40],[-.32,.32,0,.66]);
  props.surface(sewingTop,{owner:sewingBody});
  const drawerStart=sewing.children.length;
  box(.81,1.12,.47,mat.board,.59,.57,-10.82,sewing);
  for(const y of [.29,.59,.89])box(.67,.21,.033,mat.faded,.59,y,-10.564,sewing);

  props.floor("Sewing drawers",sewing.children.slice(drawerStart),[.18,1.00,-11.08,-10.58],[0,.23,0,.52]);

  // Painted fixture pools, not extra lights or shadow maps. Their texture fades to true alpha.
  const canvas=document.createElement("canvas"); canvas.width=canvas.height=64;
  const ctx=canvas.getContext("2d"),grad=ctx.createRadialGradient(32,32,0,32,32,31);
  grad.addColorStop(0,"rgba(255,255,255,.8)");grad.addColorStop(.28,"rgba(255,255,255,.5)");
  grad.addColorStop(.69,"rgba(255,255,255,.14)");grad.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  const glow=(color,opacity)=>new THREE.MeshBasicMaterial({map,color,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const amber=glow(0xf8bb80,.28),cold=glow(0x9fcbe9,.23);
  for(const [x,z,material] of [[-3.70,-8.53,cold],[3.43,-8.7,amber],[-2.58,-10.05,cold],[2.54,-10.12,amber]]){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(3.0,2.05),material);
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.039,z);interior.add(mesh);
  }
  for(const [x,z,color] of [[-3.68,-8.48,0xaed9eb],[3.42,-8.65,0xe7b67d]]){
    box(.56,.09,.20,mat.metal,x,3.008,z,interior);
    box(.43,.026,.115,new THREE.MeshBasicMaterial({color}),x,2.949,z,interior);
  }

  const sewingCurtain=createSewingCurtain(sewing,box,mat,props);
  batchDecor(laundry);batchDecor(sewing);batchDecor(architecture);batchDecor(exterior);batchDecor(interior);
  return {interior,exterior,sewingCurtain,washerCondensation,props:[[-3.30,-1.56,-11.1,-10.48]]};
}
