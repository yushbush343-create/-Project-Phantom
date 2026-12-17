import * as THREE from "three";

function paintedTexture(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  paint(canvas.getContext("2d"));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function foyerRunnerMaterial() {
  const map = paintedTexture(128,384, ctx => {
    ctx.fillStyle="#332124"; ctx.fillRect(0,0,128,384);
    ctx.strokeStyle="#9e7750";ctx.lineWidth=2;ctx.strokeRect(7,9,114,366);
    ctx.strokeStyle="#767367";ctx.strokeRect(13,15,102,354);
    for(let y=42;y<365;y+=50)for(let x=32;x<100;x+=32){
      ctx.fillStyle="#555b50";ctx.beginPath();ctx.moveTo(x,y-18);
      ctx.lineTo(x+13,y);ctx.lineTo(x,y+18);ctx.lineTo(x-13,y);ctx.closePath();ctx.fill();
      ctx.fillStyle="#a48056";ctx.fillRect(x-2,y-2,4,4);
    }
    for(let i=0;i<290;i++){
      const x=(i*53.31)%128,y=(i*37.81)%384;
      ctx.fillStyle=i%3===0?"#cba07732":"#1714123b"; ctx.fillRect(x,y,4+i%11,1+i%3);
    }
    ctx.fillStyle="#b39366";
    for(let x=7;x<124;x+=5){ctx.fillRect(x,3,1,6+(x%4));ctx.fillRect(x,375,1,6+(x%4));}
  });
  return new THREE.MeshStandardMaterial({map,roughness:1});
}

export function addFoyerLandmark(parent, box) {
  const set=new THREE.Group();set.name="BlackthornHallLandmark";parent.add(set);
  const walnut=new THREE.MeshStandardMaterial({color:0x49332a,roughness:.8});
  const brass=new THREE.MeshStandardMaterial({color:0x98734b,metalness:.35,roughness:.72});
  const dial=paintedTexture(128,128,ctx=>{
    ctx.fillStyle="#c2a989"; ctx.fillRect(0,0,128,128);
    ctx.strokeStyle="#716046";ctx.lineWidth=2;ctx.beginPath();ctx.arc(64,64,55,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#2b221c";ctx.font="bold 12px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";
    ["XII","III","VI","IX"].forEach((n,i)=>{const a=i*Math.PI/2;ctx.fillText(n,64+Math.sin(a)*42,64-Math.cos(a)*42);});
    ctx.strokeStyle="#2b221c";ctx.lineWidth=4;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(55,32);ctx.lineTo(64,64);ctx.lineTo(88,44);ctx.stroke();
    ctx.fillStyle="#5f402a";ctx.fillRect(61,61,6,6);
  });
  set.position.set(1.94,0,4.56);set.rotation.y=-Math.PI/2;
  const x=0,z=0;
  box(.46,1.82,.25,walnut,x,1.02,z,set);
  box(.54,.15,.31,walnut,x,1.98,z,set);
  box(.54,.235,.32,walnut,x,.1175,z,set);
  box(.34,.62,.025,brass,x,.78,z+.14,set);
  box(.28,.56,.030,walnut,x,.78,z+.158,set);
  box(.018,.38,.015,brass,x,.83,z+.177,set);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(.30,.30),new THREE.MeshBasicMaterial({map:dial,color:0xb39e80}));
  face.position.set(x,1.61,z+.13);set.add(face);
  const photo=box(.30,.022,.21,brass,-1.95,.831,5.07,parent);photo.rotation.y=.17;
  box(.25,.014,.17,new THREE.MeshStandardMaterial({color:0x726550,roughness:.95}),-1.95,.845,5.07,parent).rotation.y=.17;
}
