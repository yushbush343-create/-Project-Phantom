import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const out=process.env.ART_OUT||'/tmp/phantom-hair';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:820,height:530},hasTouch:true,isMobile:true,deviceScaleFactor:.8});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(/WebGLProgram|Shader Error/.test(e.text()))errors.push(e.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5340));
 await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const r=await p.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI,root=a.group,cam=g.camera,shots=[],data=[],exist=[];
  g.stop();g.heldAnchor.visible=false;
  const studio=new g.scene.constructor(),fixture=g.flashlight.clone(),target=g.flashlightTarget.clone();
  studio.background=g.scene.fog.color.clone().setHex(0x262624);
  fixture.target=target;fixture.visible=true;fixture.intensity=9.5;
  studio.add(fixture,target);
  const sink=g.scene.children.filter(l=>l.isHemisphereLight||l.isDirectionalLight);
  for(const l of sink)studio.add(l.clone());
  const portraitCam=cam.clone();
  for(let i=0;i<10;i++){
   a.setState('search');a.setAppearance(i);
   if(root.userData.intruderKit.faces[a.appearance.id].getObjectByName('Blackthorn moving locks'))exist.push(i);
  }
  for(const i of [2,4,7])for(const fps of [20,30,60]){
   a.setState('search');a.setAppearance(i);a.setProfile('revenant');a.setState('hunt');
   root.rotation.set(0,Math.PI+.18,0);root.position.set(0,0,1.65);
   const id=a.appearance.id, kit=root.userData.intruderKit.faces[id],hair=kit.getObjectByName('Blackthorn moving locks');
   const anchor=kit.position.clone(),row={i,id,fps,min:1e6,tipRange:0,pinDrift:0,facialAnchorDrift:0,vertices:hair?.geometry.attributes.position.count??0};
   let start;
   if(hair)start=Array.from(hair.geometry.attributes.position.array);
   for(let f=0;f<Math.ceil(fps*3.2);f++){
    const t=f/fps,turn=t>.39&&t<.71?2.1:t>1.25&&t<1.59?-3.6:0;
    const speed=t<.25?t*8:t<1.88?1.65:t<2.14?1.65*(1-(t-1.88)/.26):0;
    a.stateTime=t;a.updateGhostVisuals(1/fps,speed,turn);root.updateWorldMatrix(true,true);
    if(hair){
     const v=hair.geometry.attributes.position,e=hair.matrixWorld.elements;
     for(let j=0;j<v.count;j++)row.min=Math.min(row.min,e[1]*v.getX(j)+e[5]*v.getY(j)+e[9]*v.getZ(j)+e[13]);
     row.pinDrift=Math.max(row.pinDrift,Math.abs(v.getX(0)-start[0]),Math.abs(v.getY(0)-start[1]),Math.abs(v.getZ(0)-start[2]));
     row.tipRange=Math.max(row.tipRange,Math.abs(v.getX(44)-start[132]),Math.abs(v.getY(44)-start[133]),Math.abs(v.getZ(44)-start[134]));
    }
    row.facialAnchorDrift=Math.max(row.facialAnchorDrift,kit.position.distanceTo(anchor));
    if(fps===30&&[20,39,74].includes(f)){
     const at=kit.getWorldPosition(cam.position.clone());
     const front=kit.localToWorld(at.clone().set(0,0,-1)).sub(at);
     const faceAngle=Math.atan2(front.x,front.z)+(f===39?.97:f===74?-.54:.28);
     const dist=f===39?1.49:1.29;
     portraitCam.position.set(at.x+Math.sin(faceAngle)*dist,
      Math.max(.27,at.y+(i===2?-.10:.08)),at.z+Math.cos(faceAngle)*dist);
     at.y-=i===4?.065:.127;portraitCam.lookAt(at);portraitCam.updateMatrixWorld(true);
     fixture.position.copy(portraitCam.position);target.position.copy(at);
     const parent=root.parent;studio.add(root);
     g.renderer.render(studio,portraitCam);
     shots.push([i,f,g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]]);
     if(i===2){
      // The bridge pose can put a leg between the lens and the head. For a
      // labeled close-up only, isolate its head and collar in the same pose.
      const neck=root.userData.neck;
      const hidden=neck.parent.children.filter(part=>part!==neck&&part.visible);
      hidden.forEach(part=>part.visible=false);
      g.renderer.render(studio,portraitCam);
      shots.push([i,'head-'+f,g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]]);
      hidden.forEach(part=>part.visible=true);
     }
     parent.add(root);
    }
   }
   data.push(row);
  }
  return {shots,data,exist};
 });
 if(process.env.REQUIRE_HAIR){
  assert.deepEqual(r.exist,[2,4,7]);
  assert.ok(r.data.every(x=>x.vertices>0&&x.vertices<=540&&x.min>=.0175&&x.pinDrift<1.0e-6&&x.tipRange>.007&&x.facialAnchorDrift===0),JSON.stringify(r.data));
 }
 assert.deepEqual(errors,[]);
 for(const [i,f,jpg] of r.shots)await writeFile(`${out}/${i}-${f}.jpg`,Buffer.from(jpg,'base64'));
 const {data,exist}=r;
 await writeFile(out+'/results.json',JSON.stringify({data,exist},null,2));
 console.log('Hair motion audit:',JSON.stringify(data));
}finally{await browser.close();}
