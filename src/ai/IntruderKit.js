import * as THREE from 'three';
import {makeWardrobeMasks} from './WardrobeMasks.js';

export function addIntruderKit(ghost){
 const mask=new THREE.Group();mask.name='OpaqueFaceRig';ghost.add(mask);
 ghost.userData.intruderKit={mask,faces:makeWardrobeMasks(mask)};
}

// The old uniform forward offset left a gap between the fitted cowl and
// thin faceplate in profile. Preserve each forehead/jaw silhouette instead.
const inset=Object.freeze({
 shroud:.122,small:.115,heavy:.046,rainwatch:.045,'night-porter':.102,
 groundskeeper:.112,cinder:.108,stoop:.059,drifter:.106,warped:.107
});
export function fitIntruderKit(ghost,look){
 const {mask,faces}=ghost.userData.intruderKit;
 const face=ghost.userData.parts.head.position;
 mask.position.set(face.x,face.y-.015,face.z-.107+inset[look.id]);
 mask.rotation.z=look.id==='warped'?-.16:look.id==='stoop'?.08:0;
 mask.scale.set(look.id==='small'?.86:1,look.id==='small'?.84:1,1);
 mask.userData.inset=inset[look.id];
 for(const [id,piece] of Object.entries(faces))piece.visible=id===look.id;
}
