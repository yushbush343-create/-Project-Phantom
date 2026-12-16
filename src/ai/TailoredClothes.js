import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';

// Each atlas is a garment pattern, not a repeating decal: front at x128,
// back wraps across x0/256. Clothing marks travel with the deforming mesh.
const cloth={
 shroud:['#55585b','#292a2e','#899092','Wool overcoat'],
 small:['#847866','#645444','#aaa197','Oversized mended Sunday jacket'],
 heavy:['#86746e','#493f40','#ae9785','Split canvas work shirt'],
 rainwatch:['#6d746b','#39463e','#9b9b7c','Waxed and pieced storm cape'],
 'night-porter':['#524750','#302530','#8b7381','Mourning bodice and pleated skirt'],
 groundskeeper:['#746b55','#4a4230','#a09671','Patched gardener’s vest'],
 cinder:['#5e6869','#323b40','#ac885e','Scorched welding bib'],
 stoop:['#8b8c83','#4e5b5f','#b4ac94','Institutional pinstriped shirt'],
 drifter:['#817667','#534545','#a58a77','Twisted costume lining'],
 warped:['#616066','#323139','#9b8a6b','Split-back puppet tailcoat']
};
// Large details for gameplay distances, in local pattern coordinates. No
// added overlays or draw calls. Each line reads as a different construction.
const repairs={
 shroud:{line:[[87,16],[98,57],[115,92],[124,130],[122,218]],panel:[[146,104],[163,111],[159,159],[149,175],[139,142]],wet:[126,223,39,31],color:'rgba(19,22,24,.28)'},
 small:{line:[[63,43],[84,55],[90,86],[82,125],[65,172]],panel:[[141,53],[170,49],[178,75],[174,99],[145,94]],wet:[143,164,31,36],color:'rgba(79,63,46,.26)'},
 heavy:{line:[[71,72],[97,82],[111,116],[145,138],[164,193]],panel:[[174,42],[201,64],[195,86],[177,100],[166,75]],wet:[92,132,41,32],color:'rgba(51,38,31,.31)'},
 rainwatch:{line:[[67,55],[90,96],[118,128],[151,145],[189,161]],panel:[[65,22],[100,24],[102,49],[87,75],[59,66]],wet:[183,196,55,61],color:'rgba(28,40,36,.26)'},
 'night-porter':{line:[[171,47],[149,77],[148,121],[179,228],[187,245]],panel:[[113,53],[141,48],[155,70],[145,113],[116,112],[106,78]],wet:[69,190,42,62],color:'rgba(23,16,22,.34)'},
 groundskeeper:{line:[[75,56],[92,84],[113,110],[143,128],[158,179]],panel:[[140,111],[170,108],[171,153],[161,163],[140,152]],wet:[98,178,45,42],color:'rgba(75,61,37,.34)'},
 cinder:{line:[[83,39],[104,66],[157,70],[174,103],[187,136]],panel:[[112,84],[146,80],[155,110],[138,121],[112,116]],wet:[152,148,52,37],color:'rgba(34,26,23,.38)'},
 stoop:{line:[[112,27],[97,58],[113,78],[119,148],[109,215]],panel:[[152,74],[173,74],[177,106],[160,120],[150,102]],wet:[124,174,45,49],color:'rgba(41,48,53,.28)'},
 drifter:{line:[[180,33],[149,63],[103,89],[85,118],[71,177]],panel:[[94,94],[109,103],[110,141],[89,151],[80,122]],wet:[169,196,61,45],color:'rgba(60,35,29,.37)'},
 warped:{line:[[145,26],[163,49],[144,86],[133,145],[151,212]],panel:[[70,99],[92,101],[100,130],[89,159],[70,150]],wet:[126,196,39,49],color:'rgba(32,26,21,.33)'}
};
const maps=new Map();
export function tailoring(id){
 if(maps.has(id))return maps.get(id);
 const [base,shadow,thread,title]=cloth[id];
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');
 let seed=Array.from(id).reduce((m,c)=>Math.imul(m,33)+c.charCodeAt(0),542);
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
 const line=(pts,c=shadow,w=2,dash=[])=>{
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.beginPath();
  pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);
 };
 const poly=(pts,c)=>{
  ctx.fillStyle=c;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
 };
 const seam=(pts)=>{line(pts,shadow,4);line(pts,thread,1.05,[2,3]);};
 const tack=(x,y,r=3)=>{
  ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(x+.5,y+.7,r+1,r+.8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=thread;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  line([[x-1,y],[x+1,y]],shadow,1);
 };
 function patch(pts,fill=shadow){
  poly(pts,fill);seam([...pts,pts[0]]);
 }
 ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
 switch(id){
 case 'shroud':
  poly([[95,16],[127,91],[151,16],[164,22],[149,95],[127,157],[104,92],[85,39]],shadow);
  seam([[96,21],[126,97],[123,242]]);
  seam([[154,22],[142,74],[131,113]]);
  seam([[95,135],[111,132],[108,153],[93,158]]);
  seam([[146,133],[168,137],[163,158],[149,159]]);
  for(const y of [89,110,138,167,195])tack(132,y,2.6);
  seam([[2,22],[7,115],[4,180],[11,243]]);
  break;
 case 'small':
  patch([[82,21],[110,11],[131,64],[107,94],[93,67]],'#655846');
  patch([[145,57],[172,52],[178,87],[154,100],[140,86]],'#9a8b76');
  patch([[111,94],[141,99],[142,134],[109,143],[104,117]],'#5c514c');
  for(const y of [70,88,119])tack(120,y,4.5);
  line([[67,92],[110,80]],thread,1.2,[4,3]);
  break;
 case 'heavy':
  poly([[92,25],[122,48],[120,78],[133,91],[125,117],[142,149],[149,220],[103,193]],shadow);
  seam([[92,25],[122,48],[120,78],[133,91],[125,117],[142,149]]);
  for(let i=0;i<8;i++)line([[112+i*2,65+i*9],[130+i,67+i*9]],thread,1.4);
  patch([[174,67],[190,86],[168,106],[149,104]],'#725e53');
  seam([[233,43],[208,68],[200,97],[195,157]]);
  break;
 case 'rainwatch':
  for(let k=0;k<6;k++)line([[75+k*22,12],[68+k*23,94],[60+k*25,153],[49+k*29,245]],shadow,5);
  patch([[97,15],[157,44],[144,86],[118,72],[102,96],[89,61]],'#515b50');
  tack(129,67,4);
  seam([[11,57],[50,82],[90,95],[150,118],[205,131],[255,156]]);
  break;
 case 'night-porter':
  poly([[92,16],[129,64],[164,14],[174,55],[155,123],[107,122],[86,61]],shadow);
  for(let x=7;x<256;x+=14)line([[x,194],[x+3,251]],thread,1);
  for(let x=4;x<258;x+=18)seam([[128+(x-128)*.45,117],[x,247]]);
  for(const y of [74,86,99,112])tack(129,y,1.8);
  for(let x=96;x<158;x+=10)line([[x,30],[x+3,38],[x+7,31]],thread,1.9);
  break;
 case 'groundskeeper':
  patch([[96,37],[123,69],[133,68],[155,37],[185,74],[178,147],[112,164],[83,136],[73,69]],'#63593c');
  patch([[94,99],[116,96],[115,129],[91,132]],'#8c815c');
  patch([[144,97],[169,101],[164,125],[144,127]],'#817958');
  seam([[103,33],[139,84],[169,139]]);
  seam([[55,44],[76,71],[72,115]]);
  tack(136,92,3);
  break;
 case 'cinder':
  patch([[100,37],[155,37],[184,126],[162,148],[96,142],[75,124]],'#6f4c37');
  seam([[87,19],[104,47],[105,75]]);
  seam([[169,18],[151,47],[150,75]]);
  patch([[117,72],[145,72],[143,96],[117,95]],'#533c31');
  for(const x of [103,151])tack(x,52,3);
  line([[77,126],[123,123],[181,130]],'#332b29',7);
  break;
 case 'stoop':
  for(let x=1;x<256;x+=9)line([[x,0],[x-2,75],[x+2,131],[x+5,256]],'#59696b',2);
  seam([[121,20],[129,68],[119,110],[126,215]]);
  poly([[91,18],[132,39],[109,57],[91,40]],shadow);
  poly([[168,22],[138,38],[160,54],[174,44]],shadow);
  patch([[150,76],[174,77],[173,94],[153,100]],'#9a9a86');
  for(const y of [64,89,112])tack(127,y,2);
  break;
 case 'drifter':
  poly([[45,0],[112,27],[86,84],[131,102],[108,141],[77,129],[55,91],[12,61]],'#675351');
  poly([[249,9],[151,67],[164,91],[204,75],[256,40]],'#917a5c');
  seam([[29,20],[86,45],[107,85],[169,101],[230,142]]);
  seam([[49,122],[75,88],[110,112],[172,79],[196,100]]);
  for(let i=0;i<8;i++)line([[124+i*6,114-i*2],[124+i*6,122-i*2]],thread,1.6);
  break;
 case 'warped':
  poly([[99,18],[126,35],[150,18],[163,25],[149,94],[132,114],[105,79]],'#ada08d');
  poly([[121,29],[136,31],[134,90],[127,108],[121,94]],'#4a352e');
  seam([[105,19],[92,64],[121,101],[112,140]]);
  seam([[149,19],[162,66],[136,102],[143,144]]);
  seam([[4,44],[7,82],[3,108],[12,141],[6,177]]);
  for(const y of [102,118])tack(132,y,2.3);
  break;
 }
 // Repair histories on the reverse: use full wrap coordinates so seams
 // remain legible when the camera loses the face at a corner.
 const fade=(x,y,rx,ry,c)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,c);g.addColorStop(.59,c);g.addColorStop(1,'rgba(21,17,14,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 };
 for(const x of [0,256]){
  ctx.save();ctx.translate(x,0);
  switch(id){
  case 'shroud':
   seam([[-48,39],[-25,52],[4,57],[30,45],[47,29]]);
   patch([[-14,132],[6,131],[8,148],[-16,151]],'#414245');
   seam([[7,153],[6,191],[1,238]]);
   fade(-15,227,27,52,'rgba(33,31,29,.42)');
   break;
  case 'small':
   patch([[-24,52],[-6,47],[12,60],[5,91],[-22,96],[-29,76]],'#69514a');
   seam([[-48,111],[-21,102],[-9,104],[26,118],[43,110]]);
   break;
  case 'heavy':
   fade(11,74,47,35,'rgba(37,26,27,.47)');
   line([[-29,54],[-7,62],[3,79],[13,86],[22,111]],shadow,6);
   for(let i=0;i<8;i++)line([[-24+i*6,50+i*8],[-13+i*6,57+i*8]],thread,1.4);
   break;
  case 'rainwatch':
   for(let i=0;i<4;i++)line([[-48+i*32,21],[-52+i*34,69],[-49+i*31,131],[-46+i*30,231]],thread,1,[9,5]);
   patch([[-21,105],[26,94],[24,130],[-13,144]],'#49594f');
   fade(14,195,31,91,'rgba(39,46,36,.46)');
   break;
  case 'night-porter':
   seam([[-43,34],[-26,60],[-11,67],[8,63],[28,52],[44,31]]);
   for(const m of [-1,1])seam([[m*10,37],[m*17,78],[m*12,110],[m*42,225]]);
   for(let y=47;y<108;y+=9)tack(4,y,1.65);
   break;
  case 'groundskeeper':
   patch([[-33,55],[8,49],[25,66],[22,111],[-16,119],[-37,97]],'#514a35');
   seam([[-32,87],[-8,89],[23,79]]);
   fade(19,117,35,29,'rgba(47,44,27,.44)');
   break;
  case 'cinder':
   patch([[-36,38],[30,42],[24,76],[-28,83]],'#45484a');
   for(let i=0;i<18;i++){
    const a=rand()*78-39,y=64+rand()*72;
    fade(a,y,1.6+rand()*2.5,2+rand()*4,'rgba(33,26,24,.61)');
   }
   seam([[-44,97],[-17,109],[12,106],[35,99]]);
   break;
  case 'stoop':
   seam([[-44,33],[-21,43],[11,46],[47,39]]);
   patch([[-20,52],[5,54],[6,67],[-23,68]],'#a7a28b');
   line([[-15,56],[-1,59],[-5,65],[-17,64]],'#5d6055',1.3);
   fade(-7,87,36,69,'rgba(44,51,49,.33)');
   break;
  case 'drifter':
   patch([[-32,33],[-7,48],[22,53],[36,94],[10,112],[-23,94]],'#675451');
   seam([[-30,78],[-21,82],[-8,96],[10,100],[44,130]]);
   fade(23,122,24,50,'rgba(45,29,30,.43)');
   break;
  case 'warped':
   poly([[-14,41],[10,43],[12,89],[40,144],[-40,145],[-10,91]],'#382e30');
   seam([[-25,45],[-21,73],[-9,97],[-26,141]]);
   seam([[18,46],[19,72],[10,97],[28,140]]);
   for(let i=0;i<6;i++)line([[-8,64+i*5],[9,65+i*5]],thread,1.1);
   break;
  }
  ctx.restore();
 }
 const history=repairs[id];
 fade(...history.wet,history.color);
 ctx.globalAlpha=.66;
 poly(history.panel,history.color);
 line(history.line,shadow,5.6);
 line(history.line.map(([x,y])=>[x+2.2,y]),thread,1.5);
 const patchEdge=[...history.panel,history.panel[0]];
 line(patchEdge,shadow,3.2);
 line(patchEdge,thread,1.35,[3,2]);
 // Wider damp mottle carries from chest to lining without making the
 // entire outfit uniformly brighter under the stock flashlight.
 ctx.globalAlpha=1;
 // Grain and damp wear are baked and deterministic.
 const phase=rand()*6.28,paint=ctx.getImageData(0,0,256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const k=(y*256+x)*4, grain=(rand()-.5)*17+Math.sin(x*1.7+y*.6)*3;
  const damp=11*Math.sin(x*.066+y*.048+phase)*Math.sin(y*.08-x*.032)-Math.max(0,(y-120)*.12);
  for(let c=0;c<3;c++)paint.data[k+c]+=grain+damp;
 }
 ctx.putImageData(paint,0,0);
 const t=new CanvasTexture(canvas);t.wrapS=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.anisotropy=2;
 t.name='Blackthorn tailoring: '+title;
 maps.set(id,t);return t;
}
