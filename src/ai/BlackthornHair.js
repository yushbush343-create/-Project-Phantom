import {BufferGeometry,Color,DoubleSide,DynamicDrawUsage,Float32BufferAttribute,Mesh,MeshStandardMaterial} from 'three';
import {wornSurface} from './WornSurfaces.js';

const material={}, hinges=new WeakMap();
function finish(id){
 if(material[id])return material[id];
 const tune={heavy:[0x342522,.86],stoop:[0x232728,.79],'night-porter':[0x33272a,.82]};
 const [color,roughness]=tune[id];
 return material[id]=new MeshStandardMaterial({color,roughness,side:DoubleSide,vertexColors:true,map:wornSurface('hair')});
}
const profiles={
 // [root x, root y, root z, length, taper width, bias, curl, hanging weight]
 heavy:{side:1.0,gravity:.96,drag:9.2,locks:[
  [-.10,.170,-.044,.353,.039,-.16,.066,.92],[-.135,.113,.011,.438,.040,-.088,.098,1],
  [-.14,.111,.063,.356,.034,-.12,-.043,1],[-.065,.196,-.069,.667,.032,-.16,.063,1],
  [-.027,.208,-.078,.503,.032,-.20,.108,1],[.026,.195,-.078,.430,.027,-.18,-.044,.93],
  [.06,.185,-.056,.288,.029,-.165,-.047,.84],[.100,.154,-.038,.316,.035,-.095,-.062,.96],
  [.128,.106,.031,.372,.037,-.151,-.057,.96],[.110,.117,.091,.440,.037,-.107,.067,1],
  [.033,.158,.130,.487,.040,-.19,.072,1],[-.075,.151,.117,.314,.038,-.16,-.043,.85]
 ]},
 stoop:{side:1.12,gravity:.50,drag:5.7,locks:[
  [-.136,.132,.055,.455,.047,-.057,.035,.80],[-.125,.158,-.014,.596,.033,-.062,.032,.94],
  [-.112,.171,-.051,.656,.025,-.044,.013,1],[-.081,.203,-.068,.714,.025,-.049,-.029,1],
  [-.041,.214,-.084,.728,.025,-.031,-.025,1],[.006,.215,-.089,.628,.025,.013,-.019,1],
  [.052,.201,-.072,.731,.024,.027,.028,1],[.095,.175,-.058,.669,.025,.069,.024,1],
  [.135,.133,-.010,.519,.032,.047,-.032,.96],[.143,.11,.048,.414,.036,.059,-.015,.88],
  [.086,.155,.122,.489,.034,.044,.035,.92],[-.065,.172,.125,.496,.032,-.036,.028,.89]
 ]},
 'night-porter':{side:.52,gravity:.32,drag:7.6,locks:[
  [-.079,.123,-.019,.165,.025,-.023,.014,.40],[-.070,.155,.022,.130,.030,-.018,.020,.20],
  [-.039,.173,.089,.118,.028,-.021,.022,.24],[.014,.170,.105,.128,.035,.024,-.023,.24],
  [.058,.145,.079,.164,.025,.017,-.018,.31],[.084,.101,.018,.285,.020,.020,-.017,.84],
  [.077,.102,-.020,.231,.015,.016,.023,.82],[.092,.059,.058,.169,.018,.025,-.021,.68]
 ]}
};

export function attachBlackthornHair(face,id){
 const profile=profiles[id];
 if(!profile)return;
 const pos=[],uv=[],shade=[],weights=[],lengths=[],phase=[],ix=[],rows=8,span=5;
 for(const [f,[x,y,z,len,width,bias,curl,weight]] of profile.locks.entries()){
  const k0=pos.length/3,side=x<0?-1:1;
  for(let i=0;i<=rows;i++)for(let j=0;j<span;j++){
   const t=i/rows,u=j/(span-1)*2-1,loose=t*t*(.55+.45*t),crest=Math.sin(t*Math.PI*.94);
   const taper=(1-.94*t*t);
   const dx=x+bias*t+curl*Math.sin(t*5+f*.42)*crest+(j-2)*width*.49*taper;
   const yy=y-len*t+(id==='night-porter'?Math.sin(t*2.8)*.035:0)+u*side*.019*crest;
   const zz=z+(id==='stoop'?-.054:id==='heavy'?-.021:.066)*crest+.024*t+(.012+.003*(f%4))*(1-u*u)*taper;
   pos.push(dx,yy,zz);uv.push(f*.31+j*.128,t*(1.7+f*.13));
   const ink=.82+.19*Math.cos(u*2)+.14*Math.sin(f*2.32+i*.66)-.16*t;
   shade.push(ink*1.04,ink*.96,ink*.88);
   weights.push(loose*weight);
   lengths.push(len*t);
   phase.push(f*.81+t);
   if(i<rows&&j<span-1){
    const a=k0+i*span+j;ix.push(a,a+1,a+span,a+span,a+1,a+span+1);
   }
  }
 }
 const geometry=new BufferGeometry();geometry.name='Blackthorn hair: '+id;
 const a=new Float32BufferAttribute(pos,3).setUsage(DynamicDrawUsage);
 geometry.setAttribute('position',a);geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
 geometry.setAttribute('color',new Float32BufferAttribute(shade,3));geometry.setIndex(ix);geometry.computeVertexNormals();
 const mesh=new Mesh(geometry,finish(id));mesh.name='Blackthorn moving locks';mesh.frustumCulled=false;face.add(mesh);
 hinges.set(face,{mesh,base:a.array.slice(),weights,lengths,phase,side:profile.side,gravity:profile.gravity,spring:profile.drag,
  lateral:0,carry:0,settle:0,clock:0});
}

export function poseBlackthornHair(face,dt,speed,yawRate,brake,hunting){
 const h=hinges.get(face);if(!h)return;
 if(!hunting){
  h.lateral=h.carry=h.settle=h.clock=0;return;
 }
 dt=Math.max(0,Math.min(.05,dt));h.clock+=dt;
 const glide=1-Math.exp(-dt*h.spring),clamp=(x,m)=>Math.max(-m,Math.min(m,x));
 h.lateral+=(clamp(yawRate*.030,.115)*h.side-h.lateral)*glide;
 h.carry+=(Math.min(.11,Math.max(0,speed)*.041)-h.carry)*glide*.84;
 h.settle+=(Math.max(0,Math.min(1,brake))*.095-h.settle)*glide;
 const {mesh,base,weights,lengths,phase}=h;
 mesh.updateWorldMatrix(true,false);
 const m=mesh.matrixWorld.elements,upX=m[1],upY=m[5],upZ=m[9];
 const normal=Math.hypot(upX,upY,upZ)||1;
 const xG=-upX/normal,yG=-upY/normal,zG=-upZ/normal;
 const inv=1/(normal*normal);
 const attr=mesh.geometry.attributes.position;
 for(let i=0;i<attr.count;i++){
  const k=i*3,w=weights[i],pull=lengths[i]*w*h.gravity;
  const tremor=Math.sin(h.clock*9.3+phase[i])*Math.min(.019,.002+h.carry*.18)*w;
  let x=base[k]+pull*xG+w*h.lateral+tremor;
  let y=base[k+1]+pull*(1+yG)+tremor*.13;
  let z=base[k+2]+pull*zG+w*(h.carry-h.settle)+tremor*.50;
  const floor=m[13]+upX*x+upY*y+upZ*z;
  if(floor<.018){const correction=(.018-floor)*inv;x+=upX*correction;y+=upY*correction;z+=upZ*correction;}
  attr.setXYZ(i,x,y,z);
 }
 attr.needsUpdate=true;
 mesh.geometry.computeVertexNormals();
}
