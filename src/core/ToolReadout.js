import * as THREE from 'three';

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
 const pulse=new THREE.Mesh(new THREE.PlaneGeometry(.014,.020),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.0,depthWrite:false,toneMapped:false}));
 pulse.position.set(-.045,.001,.020);g.add(pulse);
 held.add(g);held.fieldReadout={pulse,color,id};
}
export function updateToolReadout(held,kind,id,progress){
 const r=held?.fieldReadout;
 if(!r)return;
 const active=r.id===id&&(kind==='scan'||kind==='confirm')&&progress<1;
 r.pulse.material.color.setHex(kind==='confirm'&&active?0xdff7ad:r.color);
 r.pulse.material.opacity=active?(kind==='confirm'?.86-.63*progress:.62-.35*progress):.18;
 r.pulse.position.x=active&&kind==='scan'?-.043+.087*progress:-.044;
 r.pulse.scale.x=active&&kind==='confirm'?2.12:1;
}
