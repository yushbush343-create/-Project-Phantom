import * as THREE from "three";
import { batchDecor } from "./BatchDecor.js";

export function blackthornOverheadTextures(){
  function painted(res,paint){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=res;
    paint(canvas.getContext("2d"),res);
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  const roof=painted(256,(ctx,n)=>{
    ctx.fillStyle="#383c37";ctx.fillRect(0,0,n,n);
    let seed=608;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let y=0;y<n;y+=24){
      for(let x=(y/24%2)*-24;x<n;x+=48){
        const v=57+random()*33|0;
        ctx.fillStyle=`rgb(${v},${v+4},${v+1})`;ctx.fillRect(x+1,y+1,46,22);
        ctx.fillStyle="#ada98f32";ctx.fillRect(x+3,y+3,43,1);
        ctx.fillStyle="#2a302788";ctx.fillRect(x+2,y+21,43,2);
      }
    }
    for(let i=0;i<1550;i++){
      ctx.fillStyle=i%4===0?"#a8ab8838":"#272b2630";
      ctx.fillRect(random()*n,random()*n,1+random()*3,.7+random()*1.5);
    }
    for(const [x,y,r] of [[31,65,31],[188,182,46],[221,16,24]]){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,"#3e4b3288");g.addColorStop(1,"#38442a00");
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
  });
  roof.wrapS=roof.wrapT=THREE.RepeatWrapping;roof.repeat.set(2,3);
  const ceiling=painted(256,(ctx,n)=>{
    ctx.fillStyle="#aaa08a";ctx.fillRect(0,0,n,n);
    for(const [x,y,rx,ry,a] of [[48,64,46,28,.58],[180,146,38,26,.51],[207,56,26,17,.45],[82,216,41,21,.4]]){
      ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);
      const g=ctx.createRadialGradient(0,0,5,0,0,rx);
      g.addColorStop(0,`rgba(63,53,32,${a})`);g.addColorStop(.53,"#8870416b");g.addColorStop(1,"#61543200");
      ctx.fillStyle=g;ctx.fillRect(-rx,-rx,2*rx,2*rx);ctx.restore();
    }
    ctx.strokeStyle="#534e3b65";ctx.lineWidth=1.2;
    for(const [x,y] of [[56,71],[181,144],[95,212]]){
      ctx.beginPath();ctx.moveTo(x-15,y-13);ctx.lineTo(x-8,y-8);ctx.lineTo(x-4,y-9);
      ctx.lineTo(x+7,y+1);ctx.lineTo(x+8,y+8);ctx.lineTo(x+18,y+15);ctx.stroke();
    }
  });
  return {roof,ceiling};
}

function cobweb(c,u,v){
  const segments=[],origin=new THREE.Vector3(...c),a=new THREE.Vector3(...u),b=new THREE.Vector3(...v);
  const ring=(t,r)=>origin.clone().addScaledVector(a,Math.cos(t)*r).addScaledVector(b,Math.sin(t)*r);
  const line=(x,y)=>segments.push(...x.toArray(),...y.toArray());
  const fan=[0,.22,.44,.72,1.03,1.23,Math.PI/2];
  for(const [i,t] of fan.entries())line(origin,ring(t,1-(i%3)*.045));
  for(const ringRadius of [.24,.42,.60,.80,.94]){
    for(let i=1;i<fan.length;i++){
      if(ringRadius>.8 && i===3)continue;
      const t0=fan[i-1],t1=fan[i],mid=ring((t0+t1)*.5,ringRadius*.94);
      line(ring(t0,ringRadius),mid);line(mid,ring(t1,ringRadius));
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(segments,3));
  return geometry;
}

export function dressBlackthornArchitecture(group,roof,box,art,mat,props){
  const exterior=new THREE.Group(), interior=new THREE.Group();
  exterior.name="BlackthornPorchTrim";interior.name="BlackthornFoyerTrim";
  group.add(exterior,interior);
  const ext=(w,h,d,m,x,y,z)=>box(w,h,d,m,x,y,z,exterior);
  const int=(w,h,d,m,x,y,z)=>box(w,h,d,m,x,y,z,interior);

  // A shallow portico gable makes the entry readable against the roof without moving the columns.
  const run=2.12,rise=.57,length=Math.hypot(run,rise),angle=Math.atan2(rise,run);
  const shape=new THREE.Shape();
  shape.moveTo(-run,0); shape.lineTo(run,0); shape.lineTo(0,rise);shape.closePath();
  const pediment=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat.board);
  pediment.position.set(0,2.75,7.405);roof.add(pediment);
  for(const side of [-1,1]){
    const x=side*run/2;
    box(length+.10,.13,2.12,mat.roof,x,2.79+rise/2,6.41,roof).rotation.z=-side*angle;
    box(length+.07,.15,.11,mat.faded,x,2.80+rise/2,7.48,roof).rotation.z=-side*angle;
    ext(.34,.17,.32,mat.board,side*1.75,.1,6.82);
    ext(.30,.11,.28,mat.faded,side*1.75,2.51,6.82);
    ext(.075,.28,.42,mat.trim,side*1.75,2.43,6.69).rotation.x=side*.02;
    const corner=side*6.85;
    ext(.17,2.90,.12,mat.trim,corner,1.55,5.67);
    ext(.065,2.96,.09,mat.metal,corner-side*.16,1.61,5.7);
    ext(.12,.07,.20,mat.rust,corner-side*.16,.13,5.77);
    art.panel(exterior,13,5.54,.54,side*4.00,.32,5.638,0,"Front ashlar plinth");
    ext(5.52,.073,.08,mat.trim,side*4.0,.62,5.655);
    art.panel(exterior,13,12.74,.54,side*7.124,.32,-.5,side*Math.PI/2,"Side ashlar plinth");
    const xWindow=side*4.45;
    for(const dx of [-1.08,1.08]){
      ext(.087,1.45,.08,mat.faded,xWindow+dx,1.85,5.786);
    }
    ext(2.28,.092,.115,mat.faded,xWindow,2.606,5.776);
  }
  // Louvered attic vent above the porch, rough crown boards inside, and corner webs.
  const attic=(w,h,d,m,x,y,z)=>box(w,h,d,m,x,y,z,roof);
  attic(.64,.48,.085,mat.trim,0,3.92,5.641);
  for(let i=0;i<5;i++)attic(.49,.032,.06,mat.faded,0,3.76+i*.074,5.694).rotation.x=.23;
  for(const z of [1.48,-.44,-3.85]) int(6.58,.086,.16,mat.board,0,2.998,z);
  int(.11,.083,4.24,mat.trim,-3.26,2.993,-.37);
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++)ext(.085,.085,.38,mat.board,side*(.53+i*.42),2.62,7.30);
  }
  const webMat=new THREE.LineBasicMaterial({color:0xbdb5a0,transparent:true,opacity:.41,depthWrite:false});
  const addWeb=(par,o,u,v)=>{
    const mesh=new THREE.LineSegments(cobweb(o,u,v),webMat);
    mesh.name="Corner cobweb";par.add(mesh);
  };
  addWeb(exterior,[1.69,2.60,7.16],[-.78,-.012,0],[.018,-.49,-.12]);
  addWeb(exterior,[-1.69,2.60,7.13],[.52,0,-.16],[.023,-.37,.005]);
  addWeb(interior,[2.075,2.70,4.79],[0,0,-.67],[-.012,-.42,-.025]);
  addWeb(interior,[-3.438,2.66,5.31],[.67,0,-.04],[.025,-.56,-.15]);
  addWeb(interior,[-1.97,2.92,-6.80],[.69,0,.035],[.031,-.50,.17]);
  addWeb(interior,[6.81,2.87,-5.68],[-.62,0,-.20],[-.04,-.48,-.10]);
  const porchTread=art.finish(ext(3.05,.018,.49,mat.faded,0,-.095,7.25),13);
  porchTread.name="Weathered stone step tread";

  // The runner stays the landmark. Furniture/evidence keep their footprint;
  // small wall-mounted pieces add a history you notice when the beam hits them.
  const framed=(x,y,z,w,h,yaw,name)=>{
    const frame=new THREE.Group();frame.position.set(x,y,z);frame.rotation.y=yaw;interior.add(frame);
    box(w+.10,h+.10,.045,mat.board,0,0,0,frame);
    box(w+.026,h+.027,.031,mat.faded,0,0,.025,frame);
    art.panel(frame,15,w,h,0,0,.042,0,name);
    return props.item("Framed painting",[frame],{hanging:true});
  };
  framed(-2.34,2.10,5.30,.70,.47,Math.PI,"Foyer framed estate painting").rotation.z=-.045;
  framed(-.12,2.03,-6.82,1.06,.64,0,"Living room framed estate painting").rotation.z=.035;
  for(const side of [-1,1]){
    int(5.56,.096,.08,mat.faded,side*4.02,2.90,5.347);
    int(2.22,.073,.075,mat.board,side*1.18,2.94,-6.84);
  }
  int(.052,.11,3.14,mat.faded,2.092,2.67,3.86);
  int(.048,.105,2.23,mat.trim,-3.443,2.47,4.37);
  for(const child of interior.children) if(child.isGroup)batchDecor(child);
  batchDecor(interior);batchDecor(exterior);
}
