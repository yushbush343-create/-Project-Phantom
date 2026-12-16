import * as THREE from 'three';

// An open, layered hood in the rig's original local space. The rim wraps
// the mask without adding a separate quad that could show through a wall.
export function makeHoodShell(){
 const rings=[[.20,.252,-.216],[.225,.285,-.270],[.301,.339,-.166],[.34,.33,.046],[.205,.224,.263],[.025,.026,.337]];
 const p=[],c=[],ix=[],count=18;
 for(let j=0;j<rings.length;j++){
  const [rx,ry,z]=rings[j];
  for(let i=0;i<count;i++){
   const theta=i/count*Math.PI*2,fold=Math.cos(i*3.19+j*.44)*.026;
   const x=Math.sin(theta),y=Math.cos(theta);
   p.push(x*(rx+fold),y*ry+.017*(1-y*y),z+.029*Math.sin(theta*2.0+j*.6));
   const shade=(j===0?.28:j===1?.70:.51)+.14*Math.cos(theta+.33)+fold*2.2;
   c.push(shade*.92,shade,shade*1.055);
  }
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<count;i++){
  const a=j*count+i,b=j*count+(i+1)%count;
  ix.push(a,a+count,b,b,a+count,b+count);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
 return g;
}

export function useShroudDepth(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 shroudView;\nvarying vec3 shroudNormal;\n'+shader.vertexShader.replace(
   '#include <project_vertex>',
   '#include <project_vertex>\n shroudView = -mvPosition.xyz;\n shroudNormal = normalMatrix * normal;'
  );
  shader.fragmentShader='varying vec3 shroudView;\nvarying vec3 shroudNormal;\n'+shader.fragmentShader.replace(
   '#include <color_fragment>',
   '#include <color_fragment>\n float edge = pow(1.0-abs(dot(normalize(shroudView), normalize(shroudNormal))), 2.65);\n diffuseColor.rgb *= 0.77 + 0.26 * abs(normalize(shroudNormal).y);\n diffuseColor.rgb += vec3(0.074,0.117,0.139) * edge;'
  );
 };
 material.customProgramCacheKey=()=> 'blackthorn-shroud-depth-v1';
 material.needsUpdate=true;
}

export function addFrayedHems(ghost){
 const g=new THREE.BufferGeometry(),p=[],c=[];
 // The staggered hanging pieces sit at the hem. Vertex tint makes the
 // tips recede into the existing room fog, without a large transparent halo.
 for(let i=0;i<9;i++){
  const angle=(i+.19)/9*Math.PI*2,s=Math.sin(angle),co=Math.cos(angle);
  const y=i%2===0?.22:.29,drop=.095+(i*17%7)*.013,x=s*.436,z=co*.228;
  p.push(x-.036*co,y,z+.036*s,x+.043*co,y-.035,z-.043*s,x+.054*co,y-drop,z-.011*s);
  c.push(.7,.8,.82,.43,.48,.51,.17,.24,.28);
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.94,emissive:0x302719,emissiveIntensity:.13});
 mat.customProgramCacheKey=()=> 'blackthorn-hem';
 const mesh=new THREE.Mesh(g,mat);mesh.name='FrayedMantleEnds';ghost.add(mesh);
 return mesh;
}

export function makeGhostSleeve(){
 const g=new THREE.BufferGeometry(),p=[],idx=[],tones=[];
 const rings=[[.105,-.46,.084],[.145,-.405,.092],[.106,-.081,.096],[.145,.112,.121],[.176,.356,.132],[.113,.49,.101]];
 for(let row=0;row<rings.length;row++){
  const [rx,y,rz]=rings[row];
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4,crease=k%2?.89:1.10;
   p.push(Math.sin(a)*rx*crease,y+(row===0?.028*Math.sin(k*2.89):0),Math.cos(a)*rz*crease+Math.sin(row*.49)*.072);
   const shade=(k%2?.60:.82)+(row%2?.07:0);
   tones.push(shade*.91,shade,shade*1.03);
   if(row<rings.length-1){
    const a=row*8+k,b=row*8+(k+1)%8;idx.push(a,b,a+8,b,b+8,a+8);
   }
  }
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));
 g.setIndex(idx);g.computeVertexNormals();
 return g;
}
