import * as THREE from 'three';
import {scanPattern} from './ScanPatterns.js';

// State indicators only: no invented readings or evidence strength.
const badges={
 'emf-reader':['EMF',0xffcf76],thermometer:['TEMP',0xa8e1f1],'motion-sensor':['MOTION',0xb9e3cc],
 'spirit-box':['SWEEP',0xa6cdec],'laser-projector':['GRID',0xb8df94],'video-camera':['VIEW',0x9dc8db],
 'rf-detector':['RF',0xe6c792],'residue-sampler':['SAMPLE',0x9fcbbf]
};
let face;
function texture(){
 if(face||typeof document==='undefined')return face;
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=64;
 const c=canvas.getContext('2d');c.fillStyle='#182326';c.fillRect(0,0,128,64);
 c.strokeStyle='#638279';c.lineWidth=3;c.strokeRect(3,3,122,58);
 for(let i=0;i<6;i++){c.fillStyle=i%2?'#273d41':'#2d4447';c.fillRect(10+i*18,13,12,36);}
 c.strokeStyle='#6f8072';c.lineWidth=1;c.beginPath();c.moveTo(10,49);c.lineTo(118,49);c.stroke();
 face=new THREE.CanvasTexture(canvas);face.colorSpace=THREE.SRGBColorSpace;
 face.minFilter=THREE.LinearFilter;face.generateMipmaps=false;
 return face;
}
export function attachToolReadout(held,id){
 if(!badges[id])return;
 const [name,color]=badges[id];
 const g=new THREE.Group();g.name='FieldStatePilot-'+name;
 g.position.set(.014,.017,.104);g.rotation.z=-.08;
 const housing=new THREE.Mesh(new THREE.BoxGeometry(.131,.042,.037),new THREE.MeshStandardMaterial({color:0x525d58,roughness:.81,metalness:.18}));
 g.add(housing);
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(.120,.034),new THREE.MeshBasicMaterial({map:texture(),color:0xabbeb1,toneMapped:false}));
 screen.position.z=.019;g.add(screen);
 const base=new THREE.PlaneGeometry(1,1);
 const pilotMaterial=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.18,depthWrite:false,toneMapped:false});
 const signalMaterial=pilotMaterial.clone();
 const pilot=new THREE.Mesh(base,pilotMaterial);pilot.position.set(-.044,.001,.020);
 pilot.scale.set(.010,.009,1);g.add(pilot);
 const markers=Array.from({length:3},()=>{
   const dot=new THREE.Mesh(base,signalMaterial);dot.visible=false;g.add(dot);return dot;
 });
 held.add(g);held.fieldReadout={pilot,markers,signalMaterial,color,id,phase:'idle',layout:[]};
}
export function updateToolReadout(held,kind,id,progress,low=false){
 const r=held?.fieldReadout;
 if(!r)return;
 const active=r.id===id&&(kind==='scan'||kind==='confirm')&&progress<1;
 r.phase=active?kind:'idle';
 r.pilot.visible=!active;
 const layout=active?scanPattern(id,kind,progress):[];
 r.layout=layout;
 if(active){
   r.signalMaterial.color.setHex(kind==='confirm'?0xdff7ad:r.color);
   r.signalMaterial.opacity=kind==='confirm'?.84-.59*progress:.65-.32*progress;
 }
 for(const [i,marker] of r.markers.entries()){
   const p=layout[i];marker.visible=!!p&&(!low||i<2||kind==='confirm');
   if(!marker.visible)continue;
   marker.position.set(p.x,p.y,.021);
   marker.scale.set(p.w,p.h,1);
 }
}
