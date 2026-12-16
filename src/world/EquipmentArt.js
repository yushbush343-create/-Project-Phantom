import * as THREE from 'three';
// Original field-kit art layered inside the existing pickup transforms.
const families={
 'emf-reader':[0x858e77,0x485750], 'uv-light':[0x6e5b83,0x424257], 'thermometer':[0x7e9ea1,0x354f54],
 'motion-sensor':[0xb4a185,0x4b5145], 'spirit-box':[0x64869a,0x384c5d], flashlight:[0xa69b77,0x4c4941],
 'laser-projector':[0x8fa289,0x414d44], 'writing-book':[0x8a644d,0x543b32], 'video-camera':[0x6e8e9b,0x465158],
 'rf-detector':[0xaa9671,0x4c4137], 'residue-sampler':[0x8faaa0,0x465854], backpack:[0x8d7c58,0x575844]
};
export function equipmentFinish(id,m){
 const [frame,shell]=families[id];
 const accent=new THREE.MeshStandardMaterial({color:new THREE.Color(frame).lerp(new THREE.Color(0x9d9380),.19),roughness:.62,metalness:.18});
 const dark=new THREE.MeshStandardMaterial({color:new THREE.Color(shell).multiplyScalar(1.13),roughness:.86,metalness:.07});
 const glass=m.glass.clone();glass.roughness=.42;glass.emissive.setHex(frame).multiplyScalar(.105);
 return {...m,accent,dark,glass};
}
export function addEquipmentStructure(id,{box,cylinder,m}){
 const B=box,C=cylinder;
 const sleeve=(c,y,z,w=.32)=>{B(w,.08,.205,c,0,y,z);B(.042,.40,.185,c,-w*.478,y+.15,z);B(.042,.40,.185,c,w*.478,y+.15,z);};
 switch(id){
 case 'flashlight':
  C(.113,.105,.53,m.dark,0,.53,0);C(.145,.116,.20,m.metal,0,.53,.26);C(.13,.13,.065,m.accent,0,.53,.388);
  C(.095,.095,.022,m.glass,0,.53,.426);B(.096,.046,.12,m.amber,0,.65,-.17);
  break;
 case 'emf-reader':
  sleeve(m.metal,.30,0);B(.30,.082,.18,m.accent,0,.744,-.008);break;
 case 'thermometer':
  sleeve(m.accent,.291,-.009);B(.17,.18,.18,m.dark,0,.84,-.025);C(.057,.085,.15,m.metal,0,.864,.048);
  break;
 case 'rf-detector':
  sleeve(m.rust,.282,0);B(.20,.085,.21,m.accent,-.017,.81,-.032);break;
 case 'uv-light':
  C(.153,.136,.075,m.metal,0,.55,.366);C(.111,.109,.14,m.dark,0,.55,-.21);break;
 case 'motion-sensor':
  B(.42,.105,.28,m.accent,0,.38,0);B(.07,.105,.20,m.metal,-.16,.535,0);B(.07,.105,.20,m.metal,.16,.535,0);break;
 case 'spirit-box':
  B(.53,.07,.296,m.accent,0,.645,-.008);B(.045,.29,.305,m.metal,-.249,.50,0);B(.045,.29,.305,m.metal,.249,.50,0);
  break;
 case 'laser-projector':
  B(.49,.09,.36,m.metal,0,.33,0);B(.43,.09,.195,m.accent,0,.667,-.076);break;
 case 'writing-book':
  B(.49,.045,.56,m.dark,0,.435,0);B(.064,.033,.51,m.accent,.09,.577,0);break;
 case 'video-camera':
  B(.19,.08,.24,m.metal,.095,.34,-.024);B(.25,.052,.12,m.accent,.05,.76,-.035);break;
 case 'residue-sampler':
  for(const x of [-.113,.113])B(.035,.49,.065,m.metal,x,.57,.03);break;
 case 'backpack':
  B(.52,.070,.29,m.accent,0,.323,0);B(.44,.17,.105,m.leather,0,.56,.146);
  break;
 }
}

export function addEquipmentConstruction(id,{box:B,cylinder:C,m}){
 switch(id){
 case 'emf-reader':
 case 'rf-detector':
 case 'thermometer':
  B(.258,.197,.026,m.metal,0,.623,.084);
  B(.205,.107,.022,m.glass,0,.629,.111);
  for(const x of [-.075,.00,.075])B(.047,.041,.025,x===.0?m.amber:m.accent,x,.415,.1);
  break;
 case 'flashlight':
 case 'uv-light':
  for(let i=0;i<4;i++)C(.127,.124,.025,m.accent,0,.54,-.25+i*.06);
  C(.071,.091,.024,id==='flashlight'?m.glass:m.accent,0,.545,id==='flashlight'?.447:.405);
  break;
 case 'motion-sensor':
 case 'laser-projector':
  for(const x of [-.104,0,.104])B(.051,.02,.025,m.amber,x,id==='motion-sensor'?.432:.618,id==='motion-sensor'?.151:.189);
  break;
 case 'spirit-box':
  for(let i=0;i<4;i++)B(.162,.014,.024,m.accent,-.121,.359+i*.042,.160);
  B(.047,.047,.046,m.amber,.173,.545,.185);break;
 case 'video-camera':
  C(.113,.101,.047,m.accent,0,.50,.349);
  B(.12,.044,.028,m.amber,.17,.625,.187);break;
 case 'writing-book':
  for(let i=0;i<4;i++)B(.43,.006,.012,m.accent,0,.521+.008*i,.267);
  break;
 case 'residue-sampler':
  C(.133,.122,.022,m.accent,0,.43,0,[0,0,0],10);C(.133,.122,.022,m.accent,0,.71,0,[0,0,0],10);break;
 case 'backpack':
  for(const x of [-.142,.142])B(.043,.37,.027,m.accent,x,.557,.199);
  B(.092,.067,.029,m.amber,0,.562,.204);break;
 }
}

const labels=[
 ['emf-reader','E FIELD','mG',0,.538,.138,.222,.064],
 ['uv-light','UV / 395','NM',0,.646,.236,.13,.055],
 ['thermometer','THERMAL','°C',0,.539,.137,.216,.064],
 ['motion-sensor','PIR','01',0,.446,.141,.164,.062],
 ['spirit-box','SWEEP','AM',.055,.489,.166,.195,.065],
 ['flashlight','FIELD','01',0,.647,.24,.145,.055],
 ['laser-projector','GRID','532',0,.481,.172,.188,.056],
 ['writing-book','FIELD LOG','B',0,.58,.045,.268,.126],
 ['video-camera','RECORD','REC',-.118,.441,.189,.157,.061],
 ['rf-detector','RF BAND','MHz',0,.539,.136,.21,.063],
 ['residue-sampler','SAMPLE','A',0,.612,.108,.153,.067],
 ['backpack','FIELD KIT','03',0,.555,.234,.185,.076]
];
let atlasMaterial;
export function makeEquipmentFaceplate(id){
 if(typeof document==='undefined')return null;
 const i=labels.findIndex(a=>a[0]===id);
 if(i<0)return null;
 if(!atlasMaterial){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');
  for(const [j,[key,title,unit]] of labels.entries()){
   const x=(j%4)*128,y=Math.floor(j/4)*80;
   const hex='#'+families[key][0].toString(16).padStart(6,'0');
   ctx.fillStyle='#161c20';ctx.fillRect(x,y,128,80);
   ctx.fillStyle=hex;ctx.fillRect(x+3,y+3,122,74);
   ctx.fillStyle='#22292a';ctx.fillRect(x+8,y+11,112,57);
   ctx.font='bold 17px monospace';ctx.fillStyle='#e3dfc3';ctx.fillText(title,x+12,y+33,103);
   ctx.font='bold 13px monospace';ctx.fillStyle=hex;ctx.fillText(unit,x+13,y+54);
   for(let n=0;n<4;n++)ctx.fillRect(x+82+n*8,y+52+n%2*3,3,11-n);
   // Subdued wear and a white stamped service number, not a fake reading.
   ctx.fillStyle='#a59770';ctx.fillRect(x+8,y+66,111,2);
   ctx.font='9px monospace';ctx.fillStyle='#c8bb9d';ctx.fillText('P-'+String(j+1).padStart(2,'0'),x+79,y+24);
   ctx.fillStyle='#4d5550';ctx.fillRect(x+113,y+28,4,2);ctx.fillRect(x+11,y+60,6,1);
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;
  atlasMaterial=new THREE.MeshBasicMaterial({map:texture,color:0xc5c1a8,toneMapped:false});
 }
 const [,title,,x,y,z,w,h]=labels[i],geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
 const cx=(i%4)*128,cy=Math.floor(i/4)*80;
 for(let j=0;j<uv.count;j++)uv.setXY(j,(cx+2+uv.getX(j)*124)/512,1-(cy+78-uv.getY(j)*76)/256);
 const plate=new THREE.Mesh(geo,atlasMaterial);plate.name='FieldFaceplate-'+title;
 plate.position.set(x,y,z);
 if(id==='writing-book')plate.rotation.x=-Math.PI/2;
 plate.raycast=()=>{};
 return plate;
}
