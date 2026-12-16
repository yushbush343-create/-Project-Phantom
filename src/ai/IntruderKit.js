import * as THREE from 'three';
import {makeWardrobeMasks} from './WardrobeMasks.js';

export function addIntruderKit(ghost){
 const mask=new THREE.Group();mask.name='OpaqueFaceRig';ghost.add(mask);
 ghost.userData.intruderKit={mask,faces:makeWardrobeMasks(mask)};
}

export function fitIntruderKit(ghost,look){
 const {mask,faces}=ghost.userData.intruderKit;
 const face=ghost.userData.parts.head.position;
 mask.position.set(face.x,face.y-.015,face.z-.107);
 mask.rotation.z=look.id==='warped'?-.16:look.id==='stoop'?.08:0;
 mask.scale.set(look.id==='small'?.86:1,look.id==='small'?.84:1,1);
 for(const [id,piece] of Object.entries(faces))piece.visible=id===look.id;
}
