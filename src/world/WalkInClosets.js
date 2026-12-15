import * as THREE from "three";
import { batchDecor } from "./BatchDecor.js";
import { CLOSET_PLANS, HOUSE_SCALE } from "./BlackthornLayout.js";

const thickness=.095, doorDepth=.07;
export const intersects = (b,x,z,r) => x+r>b[0] && x-r<b[1] && z+r>b[2] && z-r<b[3];

export function createWalkInClosets(group,rearRooms,occluders,box,mat,art) {
  const shell = [];
  const closets = CLOSET_PLANS.map(({name,x,z,yaw=0,width,depth,outward=false},index)=>{
    const g=new THREE.Group(); g.name=name; g.position.set(x,0,z); g.rotation.y=yaw; (index===0?group:rearRooms).add(g);
    const half=width/2, hinge=half-thickness;
    // Nest the leaf against the side jamb when open. Otherwise its half
    // thickness narrows the doorway and can snag a player who hugged the wall.
    const pivot=hinge+.041,span=pivot-.007;
    // Cardinal closet poses keep walls, leaves and shelter axis-aligned in world space.
    const cos=Math.round(Math.cos(yaw)),sin=Math.round(Math.sin(yaw));
    const bounds=(a,b,c,d)=>{
      const ax=x+a*cos+c*sin, bx=x+b*cos+d*sin;
      const az=z-a*sin+c*cos, bz=z-b*sin+d*cos;
      return [Math.min(ax,bx),Math.max(ax,bx),Math.min(az,bz),Math.max(az,bz)].map(v=>v*HOUSE_SCALE);
    };
    const solid=(a,b,c,d)=>{
      shell.push(bounds(a,b,c,d));
      occluders.push(box(b-a,2.54,d-c,index===0?mat.closetWood:mat.trim,(a+b)/2,1.27,(c+d)/2,g));
    };
    solid(-half,-hinge,-depth,0); solid(hinge,half,-depth,0);
    solid(-hinge,hinge,-depth,-depth+thickness);
    box(width,.13,depth,mat.trim,0,2.48,-depth/2,g);
    box(width,.018,depth,mat.floor,0,.013,-depth/2,g);
    box(width+.08,.13,.11,mat.board,0,2.42,.018,g);
    for(const s of [-1,1]) box(.115,2.42,.125,mat.board,s*(half-.014),1.21,.012,g);
    if(index===0){
      box(width-.18,.049,.28,mat.board,0,2.11,-depth+.25,g);
      box(.42,.13,.22,mat.fabric,.19,2.19,-depth+.22,g).rotation.y=.14;
      box(.036,.22,.095,mat.rust,-.36,1.94,-depth+.125,g);
      box(.32,.53,.03,mat.linen,-.34,1.55,-depth+.146,g).rotation.z=-.08;
    }
    const leaves=[];
    for(const side of [-1,1]){
      const leaf=new THREE.Group(); leaf.position.x=side*pivot; g.add(leaf); leaves.push(leaf);
      const ux=-side*span/2;
      art.finish(box(span,2.35,doorDepth,mat.faded,ux,1.175,0,leaf),index===1?11:3);
      for(const mode of [-1,1]){
        for(const yy of [.58,1.68]) {
          box(span*.73,.75,.028,mat.board,ux,yy,mode*.044,leaf);
          box(span*.62,.65,.027,mat.faded,ux,yy,mode*.060,leaf);
        }
        box(.068,.15,.05,mat.metal,-side*(span-.12),1.30,mode*.073,leaf);
      }
      batchDecor(leaf);
    }
    // Only the doorway is interactive. This flush ray target does not render or block sight.
    const handle = new THREE.Mesh(new THREE.PlaneGeometry(2*hinge,2.35),
      new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false,depthWrite:false}));
    handle.position.set(0,1.175,.005);g.add(handle);
    const [openMin,openMax]=outward?[0,span]:[-span,0];
    const closet={group:g, handle, leaves, open:false, outward,
      ghostBounds:bounds(-half,half,-depth,.21),
      closedBounds:bounds(-hinge,hinge,-doorDepth/2,doorDepth/2),
      openBounds:[bounds(-pivot-doorDepth/2,-pivot+doorDepth/2,openMin,openMax),
        bounds(pivot-doorDepth/2,pivot+doorDepth/2,openMin,openMax)],
      safeBounds:bounds(-hinge,hinge,-depth+thickness,-.04),
      sweepClear(p,r){
        const dx=p.x/HOUSE_SCALE-x,dz=p.z/HOUSE_SCALE-z;
        const localX=dx*cos-dz*sin,localZ=dx*sin+dz*cos,margin=r/HOUSE_SCALE+.085;
        // The shallow closet swings into the alcove, leaving room to close
        // from inside. Rear wardrobes still fold against their inside jamb.
        const sweepZ=outward?-localZ:localZ;
        if(sweepZ>margin || sweepZ < -span-margin)return true;
        return [-pivot,pivot].every(px=>Math.hypot(localX-px,Math.min(sweepZ,0))>span+margin);
      },
      setOpen(open){
        this.open=open;
        const angle=open?(outward?-Math.PI/2:Math.PI/2):0;
        leaves[0].rotation.y=angle;
        leaves[1].rotation.y=-angle;
        for(const leaf of leaves) leaf.updateWorldMatrix(true,true);
      },
      contains(p,r){
        const [a,b,c,d]=this.safeBounds;
        return p.x-r>=a && p.x+r<=b && p.z-r>=c && p.z+r<=d;
      }
    };
    handle.userData={interactionType:"closet",closet};
    return closet;
  });
  return {closets,shell};
}
