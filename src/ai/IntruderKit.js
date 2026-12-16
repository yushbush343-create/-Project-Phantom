import * as THREE from 'three';
import {batchDecor} from '../world/BatchDecor.js';
import {makeWardrobeMasks} from './WardrobeMasks.js';

const coated=(color,roughness=.87)=>new THREE.MeshStandardMaterial({color,roughness,metalness:.06,
 emissive:0x262019,emissiveIntensity:.13});
function jacket(parent,w,h,d,m,x,y,z,angle=0){
 const p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 p.position.set(x,y,z);p.rotation.z=angle;parent.add(p);return p;
}

// Opaque scavenged clothing, with replaceable face coverings. Names belong to
// shared wardrobe slots only; the active case identity never selects them.
export function addIntruderKit(ghost){
 const mask=new THREE.Group();mask.name='ScavengedFaceCovering';ghost.add(mask);
 const rubber=coated(0x302c27,.94),canvas=coated(0x685a47),steel=coated(0x7d7161,.61),matte=coated(0x141816,.96);
 const flap=new THREE.Group();flap.name='WorkCloth';mask.add(flap);
 jacket(flap,.28,.286,.038,canvas,0,0,.008,-.09);
 jacket(flap,.127,.041,.017,matte,-.058,.062,-.019,.17);
 jacket(flap,.127,.041,.017,matte,.058,.062,-.021,-.11);
 for(const y of [-.099,-.056,-.015])jacket(flap,.221,.012,.017,rubber,0,y,-.021,-.09);
 batchDecor(flap);

 const grille=new THREE.Group();grille.name='WorkshopRespirator';mask.add(grille);
 jacket(grille,.264,.285,.048,rubber,0,.004,.014);
 jacket(grille,.256,.074,.029,matte,0,.069,-.025,.03);
 jacket(grille,.177,.116,.052,steel,0,-.047,-.03);
 for(const x of [-.104,.104]){
   const filter=new THREE.Mesh(new THREE.CylinderGeometry(.054,.056,.048,8),canvas);
   filter.rotation.x=Math.PI/2;filter.position.set(x,-.055,-.051);grille.add(filter);
 }
 for(const y of [-.077,-.047,-.018])jacket(grille,.123,.009,.017,matte,0,y,-.061);
 batchDecor(grille);

 const visor=new THREE.Group();visor.name='UtilityGuard';mask.add(visor);
 jacket(visor,.275,.259,.054,steel,0,.007,.007,-.055);
 jacket(visor,.221,.086,.018,matte,0,.055,-.027,-.055);
 for(const x of [-.099,0,.099])jacket(visor,.024,.076,.018,rubber,x,-.061,-.029,-.055);
 const guard=jacket(visor,.281,.047,.047,canvas,0,.126,-.011,-.065);guard.rotation.x=-.30;
 batchDecor(visor);

 const variants=makeWardrobeMasks(mask);
 const stitched=new THREE.Group();stitched.name='StitchedBurlap';mask.add(stitched);
 jacket(stitched,.274,.312,.052,canvas,0,-.010,.016,.10);
 jacket(stitched,.215,.052,.021,matte,0,.047,-.023,-.08);
 jacket(stitched,.023,.278,.017,rubber,.046,-.012,-.026,-.22);
 for(const y of [-.084,-.056,-.028,.002])jacket(stitched,.042,.010,.018,steel,.044+y*.20,y,-.036,.61);
 batchDecor(stitched);
 const longFilter=new THREE.Group();longFilter.name='CanisterMask';mask.add(longFilter);
 jacket(longFilter,.265,.253,.051,rubber,0,.029,.008,.02);
 jacket(longFilter,.214,.048,.021,matte,0,.089,-.025,.03);
 const canister=new THREE.Mesh(new THREE.CylinderGeometry(.062,.061,.092,8),steel);
 canister.rotation.x=Math.PI/2;canister.position.set(.039,-.071,-.053);longFilter.add(canister);
 jacket(longFilter,.053,.127,.035,canvas,-.091,-.046,-.020,.25);
 batchDecor(longFilter);
 const shortSlit=new THREE.Group();shortSlit.name='SingleSlitPlate';mask.add(shortSlit);
 jacket(shortSlit,.280,.232,.045,steel,0,.005,.005,.02);
 jacket(shortSlit,.257,.055,.022,matte,0,.056,-.023,.02);
 jacket(shortSlit,.259,.059,.036,rubber,.002,-.091,-.023,.03);
 jacket(shortSlit,.031,.128,.021,canvas,-.090,-.024,-.027,-.18);
 batchDecor(shortSlit);
 variants.push(stitched,longFilter,shortSlit);
 const faces={shroud:flap,small:shortSlit,heavy:grille,stoop:stitched,drifter:longFilter,warped:visor,
  rainwatch:variants[0],cinder:variants[1],groundskeeper:variants[2],'night-porter':variants[3]};
 const gear=new THREE.Group();gear.name='UtilityWear';ghost.add(gear);
 jacket(gear,.065,.56,.049,rubber,.17,.99,-.257,.25);
 jacket(gear,.092,.081,.049,steel,.142,.99,-.275,.25);
 const pouch=jacket(gear,.203,.177,.107,canvas,-.096,.753,-.252,.13);
 jacket(gear,.218,.048,.112,rubber,pouch.position.x,.815,-.252,.13);
 jacket(gear,.069,.035,.023,steel,pouch.position.x,.786,-.31,.13);
 batchDecor(gear);
 ghost.userData.intruderKit={mask,flap,grille,visor,variants,faces,gear,rubber,canvas,steel};
}

export function fitIntruderKit(ghost,look){
 const k=ghost.userData.intruderKit;
 const face=ghost.userData.parts.head.position;
 k.mask.position.set(face.x,face.y-.015,face.z-.107);
 k.mask.rotation.z=look.id==='warped'?-.16:look.id==='stoop'?.08:0;
 k.mask.scale.set(look.id==='small'?.84:1,look.id==='small'?.83:1,1);
 for(const [id,piece] of Object.entries(k.faces))piece.visible=id===look.id;
 k.canvas.color.setHex(look.face).multiplyScalar(.61);
 k.steel.color.setHex(look.face).lerp(new THREE.Color(0x777166),.55);
 k.gear.visible=['shroud','small','heavy','stoop','drifter','warped'].includes(look.id);
 k.gear.scale.y=look.height;
 k.gear.rotation.z=look.id==='warped'?-.17:.02;
}
