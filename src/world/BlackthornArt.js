import { REAR_PORTALS } from './BlackthornLayout.js';
import * as THREE from 'three';

// All paintings share one power-of-two sheet. No new lights, shadow targets or downloaded textures.
const CELL=256, GUTTER=4;
const randomFrom=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const roomPaper=(ctx,ground,print,trim,style)=>{
  ctx.fillStyle=ground;ctx.fillRect(0,0,256,256);
  for(let x=10;x<256;x+=22){
    ctx.fillStyle=print;ctx.fillRect(x,0,style==='stripe'?3:1,180);
    if(style!=='stripe')for(let y=14;y<172;y+=22){
      ctx.beginPath();ctx.ellipse(x+3,y,3.5,1.75,-.73,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(x-3,y+5,3.2,1.5,.73,0,Math.PI*2);ctx.fill();
      ctx.fillRect(x-1,y+1,2,2);
    }
  }
  ctx.fillStyle=trim;ctx.fillRect(0,179,256,77);
  for(let x=4;x<256;x+=32){
    ctx.strokeStyle='#1c171266';ctx.lineWidth=1;ctx.strokeRect(x,191,24,55);
    ctx.strokeStyle='#ffe4ae1b';ctx.strokeRect(x+2,193,20,51);
  }
  ctx.fillStyle='#392a1c';ctx.fillRect(0,177,256,5);
  ctx.fillStyle='#d8be8e50';ctx.fillRect(0,177,256,1);
  ctx.fillStyle='#33281f';ctx.fillRect(0,246,256,10);
  const rand=randomFrom(37 + ground.charCodeAt(2)*81 + print.charCodeAt(3));
  for(const [x,y,w,h] of [[-5,2,84,56],[190,4,68,86],[102,150,46,31]]){
    const drip=ctx.createRadialGradient(x+w*.48,y,2,x+w*.48,y+h*.25,w*.62);
    drip.addColorStop(0,'#242e2578');drip.addColorStop(.60,'#41453632');drip.addColorStop(1,'#292e2500');
    ctx.fillStyle=drip;ctx.fillRect(x,y,w,h);
    for(let i=0;i<8;i++){
      const dx=x+rand()*w, length=8+rand()*h*.7;
      const streak=ctx.createLinearGradient(dx,y,dx,y+length);
      streak.addColorStop(0,'#252d254d');streak.addColorStop(1,'#272a2400');
      ctx.fillStyle=streak;ctx.fillRect(dx,y,.7+rand()*2,length);
    }
  }
  // Lost corners of the paper reveal mottled gray plaster, with a lit torn edge.
  for (const [x,y,w,h] of [[14,17,41,36],[225,90,29,48],[32,158,63,19]]){
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.38,y-3);
     ctx.lineTo(x+w,y+3);ctx.lineTo(x+w*.81,y+h*.46);ctx.lineTo(x+w*.73,y+h*.82);
     ctx.lineTo(x+w*.39,y+h);ctx.lineTo(x+w*.10,y+h*.54);ctx.closePath();
     ctx.fillStyle='#716d57';ctx.fill();ctx.strokeStyle='#c2b18b65';ctx.lineWidth=1;ctx.stroke();
     for(let i=0;i<10;i++){
       ctx.fillStyle='#4c4c3a36';ctx.fillRect(x+w*.21+rand()*w*.49,y+3+rand()*h*.35,2+rand()*6,1);
     }
  }
};
const tiles=(ctx,colors,border)=>{
  ctx.fillStyle=border;ctx.fillRect(0,0,256,256);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    ctx.fillStyle=colors[(x*5+y*3+x*y)%colors.length];
    ctx.fillRect(x*32+1,y*32+1,30,30);
    ctx.fillStyle='#ffffff32';ctx.fillRect(x*32+2,y*32+2,28,1);
    ctx.fillStyle='#1a251c23';ctx.fillRect(x*32+2,y*32+29,28,1);
  }
};
const age=(ctx,index)=>{
  const random=randomFrom(941+index*830);
  for(let i=0;i<970;i++){
    const x=random()*256,y=random()*256;
    ctx.fillStyle=i%4===0?'#f9dcad18':'#221d141a';
    ctx.fillRect(x,y,.6+random()*3,.4+random()*1.3);
  }
  for(let i=0;i<22;i++){
    const x=random()*256,y=random()*256,r=8+random()*45;
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'#33281739');grad.addColorStop(1,'#33281700');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
};
const darkLines=(ctx,x,y,seed)=>{
  const rand=randomFrom(seed);ctx.beginPath();ctx.moveTo(x,y);
  for(let i=0;i<10;i++){
    x+=(rand()-.42)*13;y+=(rand()-.17)*12;ctx.lineTo(x,y);
  }
  ctx.stroke();
};

function makeAtlas(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const root=canvas.getContext('2d');
  const painters=[
    c=>roomPaper(c,'#91866c','#d2bd8a56','#58402c','leaf'),
    c=>roomPaper(c,'#9a8b68','#e4cf9b4e','#624532','leaf'),
    c=>roomPaper(c,'#566b77','#9da8a64a','#573a28','stripe'),
    c=>roomPaper(c,'#92736e','#d3a69b65','#5b473e','leaf'),
    c=>tiles(c,['#cbc6a5','#a6a88b','#719986','#d9d2ae','#9ba890'],'#494f40'),
    c=>tiles(c,['#697f7d','#87a2a1','#748e89','#98ac9d'],'#39423d'),
    c=>{
      const rnd=randomFrom(101);
      for(let y=0;y<256;y+=23){
        const n=Math.round(94+rnd()*19);
        c.fillStyle=`rgb(${n},${n+8},${n+4})`;c.fillRect(0,y,256,23);
        c.fillStyle='#35423d';c.fillRect(0,y+20,256,3);
        c.fillStyle='#cbd0b844';c.fillRect(0,y+1,256,1);
        for(let k=0;k<12;k++){const x=rnd()*256;c.fillStyle='#2e383322';c.fillRect(x,y+3+rnd()*15,6+rnd()*45,1);}
        const x=Math.floor(rnd()*221);c.fillStyle='#2e392f28';c.fillRect(x,y+1,1,18);
      }
      for (const [x,y,w,h] of [[11,51,28,12],[91,104,36,11],[208,185,31,12],[42,211,49,15],[180,240,42,10]]){
        c.fillStyle='#4e554a';c.beginPath();c.moveTo(x,y+4);c.lineTo(x+w*.43,y);
        c.lineTo(x+w,y+2);c.lineTo(x+w*.91,y+h);c.lineTo(x+w*.18,y+h-1);c.closePath();c.fill();
        c.strokeStyle='#a09a8149';c.lineWidth=1;c.stroke();
      }
      for(const [x,h] of [[25,102],[66,145],[125,214],[196,177]]){
        const f=c.createLinearGradient(x,0,x+17,0);f.addColorStop(0,'#2e352e00');f.addColorStop(.4,'#2e352e45');f.addColorStop(1,'#2e352e00');
        c.fillStyle=f;c.fillRect(x,0,17,h);
      }
    },
    c=>{
      c.fillStyle='#66685b';c.fillRect(0,0,256,256);
      const rand=randomFrom(54);
      for(let i=0;i<1200;i++){
        c.fillStyle=i%3?'#aaab9120':'#212e2445';c.fillRect(rand()*256,rand()*256,.7+rand()*6,.5+rand()*3);
      }
      for(const [x,y] of [[18,28],[213,44],[44,149],[231,164]]){
        c.lineWidth=2.3;c.strokeStyle='#333833';darkLines(c,x,y,x+y);
        c.lineWidth=.9;c.strokeStyle='#b4aa7777';darkLines(c,x+1.8,y,x+y);
      }
      for(const x of [0,228]){
        const g=c.createLinearGradient(x,0,x+28,0);
        g.addColorStop(+!!x,'#506343b8');g.addColorStop(+!x,'#50634300');
        c.fillStyle=g;c.fillRect(x,0,28,256);
      }
    },
    c=>{
      c.fillStyle='#31403a';c.fillRect(0,0,256,256);
      c.strokeStyle='#a98d5d';c.lineWidth=3;c.strokeRect(9,9,238,238);c.lineWidth=1;c.strokeRect(16,16,224,224);
      c.fillStyle='#dfc389';c.textAlign='center';c.font='bold 112px Georgia';c.fillText('13',128,130);
      c.fillStyle='#bdad84';c.font='bold 29px Georgia';c.fillText('BLACKTHORN',128,185);
      c.fillStyle='#a89978';c.font='13px Georgia';c.fillText('HOUSE',128,211);
    },
    c=>{
      c.fillStyle='#575a78';c.fillRect(0,0,256,256);
      for(let y=2;y<256;y+=20){
        c.fillStyle=y%3?'#815f6b':'#a28780';c.fillRect(0,y,256,5);
      }
      for(let x=0;x<256;x+=24){c.fillStyle='#d4bdb622';c.fillRect(x,0,5,256);}
      c.strokeStyle='#d4b7a6';c.lineWidth=1;for(let i=5;i<256;i+=20){c.moveTo(0,i);c.lineTo(256,i);}c.stroke();
    },
    c=>{
      c.fillStyle='#22363e';c.fillRect(0,0,256,256);
      const g=c.createLinearGradient(0,0,256,256);g.addColorStop(0,'#697b80');g.addColorStop(.3,'#293e48');g.addColorStop(.65,'#142934');g.addColorStop(1,'#20282b');
      c.fillStyle=g;c.fillRect(13,13,230,230);
      c.fillStyle='#a3b6af32';c.beginPath();c.moveTo(13,13);c.lineTo(101,13);c.lineTo(240,147);c.lineTo(240,175);c.closePath();c.fill();
      c.strokeStyle='#a0b6af76';c.lineWidth=1.35;
      for(const [x,y,points] of [[143,78,[[143,78],[158,97],[146,104],[172,135]]],[147,103,[[147,103],[124,107],[106,130]]],[154,91,[[154,91],[174,82],[193,86]]]]){
        c.beginPath();c.moveTo(x,y);for(const [px,py] of points)c.lineTo(px,py);c.stroke();
      }
      c.strokeStyle='#7d96805e';c.lineWidth=1;darkLines(c,141,88,92);
      c.fillStyle='#3f3930';c.fillRect(124,13,8,230);c.fillRect(13,129,230,8);
      c.strokeStyle='#99876d';c.lineWidth=3;c.strokeRect(7,7,242,242);
    },
    c=>{
      c.fillStyle='#799277';c.fillRect(0,0,256,256);
      c.fillStyle='#a3a489';c.fillRect(0,201,256,13);
      for(const x of [10,89,168]){
        c.strokeStyle='#485443';c.lineWidth=2;c.strokeRect(x,14,70,190);
        c.strokeStyle='#cad1aa6b';c.strokeRect(x+3,18,64,182);
        c.fillStyle='#645741';c.fillRect(x+45,105,16,6);
      }
    },
    c=>{
      c.fillStyle='#aaa082';c.fillRect(0,0,256,256);
      for(let i=0;i<48;i++){
        const x=(i*37)%256,y=(i*49)%256;c.fillStyle=i%2?'#d6c9a640':'#4d40332f';c.fillRect(x,y,2,2);
      }
      for(const [x,y,tilt] of [[14,38,-.10],[116,80,.08],[44,159,.13]]){
        c.save();c.translate(x,y);c.rotate(tilt);
        c.fillStyle='#43353044';c.fillRect(3,4,104,59);
        c.fillStyle='#dec9a0';c.fillRect(0,0,102,57);
        c.fillStyle='#766d64';c.fillRect(7,6,88,36);
        c.fillStyle='#a19b82';c.fillRect(7,6,88,15);
        c.fillStyle='#5e6255';c.beginPath();c.moveTo(7,38);c.lineTo(27,15);c.lineTo(51,35);c.lineTo(73,21);c.lineTo(95,43);c.closePath();c.fill();
        c.fillStyle='#8e7651';c.fillRect(8,47,53,2);
        c.fillStyle='#664b3a';c.beginPath();c.arc(50,4,2.9,0,Math.PI*2);c.fill();c.restore();
      }
    },
    c=>{
      const rnd=randomFrom(104);
      c.fillStyle='#363a36';c.fillRect(0,0,256,256);
      for(let row=0;row<4;row++){
        let x=row%2?-34:0;
        while(x<256){
          const w=39+rnd()*40, n=84+rnd()*21|0, y=row*64+2;
          c.fillStyle=`rgb(${n+4},${n+6},${n})`;c.fillRect(x+2,y,w-3,60);
          c.fillStyle='#d9d4ac36';c.fillRect(x+3,y+1,w-6,2);
          c.fillStyle='#2d312c66';c.fillRect(x+3,y+58,w-6,2);
          x+=w;
        }
      }
      for(let i=0;i<800;i++){
        c.fillStyle=i%3===0?'#eeddb931':'#29302446';
        c.fillRect(rnd()*256,rnd()*256,1+rnd()*4,1+rnd()*2);
      }
    },
    c=>{
      c.fillStyle='#666657';c.fillRect(0,0,256,256);
      for(let y=-4;y<260;y+=4)for(let x=0;x<256;x+=8){
        c.fillStyle=(x+y)%5?'#928b6940':'#a89d7750';
        c.fillRect(x+(y%8?4:0),y,5,1.6);
      }
      const g=c.createLinearGradient(0,0,0,256);
      g.addColorStop(0,'#38342745');g.addColorStop(.18,'#89806b1a');
      g.addColorStop(.70,'#9a8f7412');g.addColorStop(1,'#3a382a55');
      c.fillStyle=g;c.fillRect(0,0,256,256);
    },
    c=>{
      const sky=c.createLinearGradient(0,0,0,170);
      sky.addColorStop(0,'#706b5b');sky.addColorStop(.57,'#a69779');sky.addColorStop(1,'#918365');
      c.fillStyle=sky;c.fillRect(0,0,256,256);
      for(const [y,r,colour] of [[128,25,'#746f59'],[160,30,'#5f6150'],[205,22,'#4f5345']]){
        c.fillStyle=colour;c.beginPath();c.moveTo(0,256);c.lineTo(0,y);
        for(let x=0;x<=256;x+=8)c.lineTo(x,y+Math.sin((x+y)/29)*r*.56+Math.sin(x/13)*r*.17);
        c.lineTo(256,256);c.closePath();c.fill();
      }
      c.fillStyle='#5c4d3a';c.fillRect(94,126,68,33);
      c.fillStyle='#4b4437';c.beginPath();c.moveTo(87,132);c.lineTo(128,98);c.lineTo(170,132);c.closePath();c.fill();
      c.fillStyle='#a9956e';for(const x of [104,140])c.fillRect(x,133,9,12);
      c.fillStyle='#4a4536';c.fillRect(125,138,12,22);c.fillRect(125,112,7,9);
      c.strokeStyle='#433d2e';c.lineWidth=2.5;c.beginPath();
      c.moveTo(76,172);c.lineTo(76,124);c.lineTo(61,100);c.moveTo(76,133);
      c.lineTo(89,116);c.lineTo(96,100);c.moveTo(73,119);c.lineTo(72,103);c.stroke();
      c.strokeStyle='#b7a47b77';c.lineWidth=6;c.strokeRect(5,5,246,246);
    }
  ];
  painters.forEach((paint,i)=>{
    const slot=document.createElement('canvas');slot.width=slot.height=CELL;
    const ctx=slot.getContext('2d');paint(ctx);age(ctx,i);
    const x=i%4*CELL,y=Math.floor(i/4)*CELL;
    root.drawImage(slot,x+GUTTER,y+GUTTER,CELL-2*GUTTER,CELL-2*GUTTER);
    // Duplicate the painted edges into the gutter to avoid mipmap seams.
    root.drawImage(slot,0,0,1,CELL,x,y+GUTTER,GUTTER,CELL-2*GUTTER);
    root.drawImage(slot,CELL-1,0,1,CELL,x+CELL-GUTTER,y+GUTTER,GUTTER,CELL-2*GUTTER);
    root.drawImage(slot,0,0,CELL,1,x+GUTTER,y,CELL-2*GUTTER,GUTTER);
    root.drawImage(slot,0,CELL-1,CELL,1,x+GUTTER,y+CELL-GUTTER,CELL-2*GUTTER,GUTTER);
  });
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createBlackthornArt(){
  const atlas=makeAtlas();
  const material=new THREE.MeshStandardMaterial({color:0xf3eee4,map:atlas,roughness:.96});
  const metalSign=new THREE.MeshStandardMaterial({color:0xffe8bb,map:atlas,roughness:.83,
    emissive:0x362716,emissiveMap:atlas,emissiveIntensity:.75});
  const artGeometry=(geometry,index)=>{
    const uv=geometry.getAttribute('uv'), inner=(CELL-2*GUTTER-2)/1024;
    for(let i=0;i<uv.count;i++) uv.setXY(i,(index%4*CELL+GUTTER+1)/1024+uv.getX(i)*inner,
      1-((Math.floor(index/4)+1)*CELL-GUTTER-1)/1024+uv.getY(i)*inner);
    return geometry;
  };
  const panel=(group,index,w,h,x,y,z,yaw=0,name='')=>{
    const mesh=new THREE.Mesh(artGeometry(new THREE.PlaneGeometry(w,h),index),index===8?metalSign:material);
    mesh.name=name||'Blackthorn painted surface';
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;group.add(mesh);return mesh;
  };
  const finish=(mesh,index)=>{
    mesh.geometry=artGeometry(mesh.geometry,index);mesh.material=material;return mesh;
  };
  return {panel,finish};
}

export function dressBlackthornRooms(group,art){
  // Keep wall coverings off the new doorway gaps, even though the atlas
  // panels have no collider (a solid visual plane would fake a sealed door).
  const westEdge=REAR_PORTALS[0][0]-.03,eastEdge=REAR_PORTALS[1][1]+.03;
  art.panel(group,0,2.24,2.83,-2.32,1.43,5.367,Math.PI,'Foyer paper and wainscot');
  art.panel(group,0,2.13,2.53,-3.469,1.28,4.33,Math.PI/2,'Foyer return wall');
  art.panel(group,1,2*(REAR_PORTALS[1][0]-.03),2.92,0,1.49,-6.879,0,'Living room paper and molding');
  art.panel(group,0,3.28,2.73,2.115,1.37,3.90,-Math.PI/2,'Hall wainscot');
  art.panel(group,4,westEdge+6.78,.93,(westEdge-6.78)/2,1.23,-6.858,0,'KitchenBacksplash');
  art.panel(group,4,3.62,1.25,-6.879,1.07,-4.55,Math.PI/2,'Kitchen tiled side wall');
  art.panel(group,2,3.8,2.80,6.879,1.43,3.50,-Math.PI/2,'Study blue paper');
  art.panel(group,2,3.82,2.82,4.58,1.43,5.365,Math.PI,'Study walnut wall');
  art.panel(group,3,6.87-eastEdge,2.83,(6.87+eastEdge)/2,1.43,-6.879,0,'Bedroom rose paper');
  art.panel(group,3,4.95,2.80,6.879,1.43,-4.37,-Math.PI/2,'Bedroom aged paper');
  art.panel(group,5,3.28,1.59,-5.24,.80,5.367,Math.PI,'Bath tile field');
  art.panel(group,5,2.94,1.58,-6.879,.80,3.90,Math.PI/2,'Bath tiled return');
}
