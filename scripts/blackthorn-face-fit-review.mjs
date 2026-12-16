import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {GHOST_LOOKS,rollGhostLook} from '../src/ai/GhostLook.js';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
assert.equal(GHOST_LOOKS.length,10);
const drawn=Array.from({length:10},(_,i)=>rollGhostLook({
 getRandomValues(arr){arr[0]=Math.floor((i+.5)*0x100000000/10);return arr;}
}));
assert.deepEqual(drawn,[0,1,2,3,4,5,6,7,8,9]);
const dir=process.env.ART_OUT||'/tmp/phantom-wardrobe';
await mkdir(dir,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:640,height:420},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(/WebGLProgram|Shader Error/.test(e.text()))errors.push(e.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5296));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const rendered=[];
 for(const i of GHOST_LOOKS.keys()){
  const data=await p.evaluate(({i,profiles})=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();a.setState('search');
   g.renderer.setPixelRatio(1);g.renderer.setSize(640,420,false);
   const cam=g.camera;
   cam.aspect=640/420;cam.updateProjectionMatrix();
   cam.position.set(.69,1.59,4.92);cam.lookAt(.02,1.07,1.66);
   a.setAppearance(i);const id=a.appearance.id;
   for(const profile of profiles){a.setProfile(profile);if(a.appearance.id!==id)throw Error('Identity changed outfit');}
   g.flashlight.intensity=32;a.setState('hunt');a.setProfile('revenant');a.group.position.set(0,0,1.65);a.group.rotation.set(0,Math.PI+(i===2?1.12:i===7?.55:.20),0);
   g.heldAnchor.visible=false;
   g.flashlight.visible=true;g.flashlight.position.copy(cam.position);g.flashlightTarget.position.set(0,1.03,1.65);
   a.stateTime=.84;a.updateGhostVisuals(.04,0,0);
   const k=a.group.userData.intruderKit;
   const mask=Object.values(k.faces).filter(x=>x.visible);
   g.renderer.render(g.scene,cam);
   const draws=g.renderer.info.render.calls, tris=g.renderer.info.render.triangles;
   const copy=g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
   const aim=a.group.userData.silhouettes[id].head.getWorldPosition(cam.position.clone());
   const forward=cam.position.clone().sub(aim).normalize();
   cam.position.copy(aim).addScaledVector(forward,1.44);
   cam.lookAt(aim);g.flashlight.intensity=22;g.flashlight.position.copy(cam.position);g.flashlightTarget.position.copy(aim);
   g.renderer.render(g.scene,cam);
   const close=g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
   const yaw=a.group.rotation.y;a.group.rotation.y+=Math.PI;
   g.renderer.render(g.scene,cam);
   const back=g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
   a.group.rotation.y=yaw+Math.PI*.33;
   g.renderer.render(g.scene,cam);
   const side=g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
   a.group.rotation.y=yaw;
   const walk=a.group.userData.walkRig;
   const legs=walk.legs.filter(l=>l.foot.visible);
   const footwear=legs.map(l=>l.foot.children[0].geometry.name),pants=legs.map(l=>l.upper.geometry.name);
   let footShot;
   if(legs.length){
    const point=legs[0].foot.getWorldPosition(cam.position.clone()).lerp(legs[1].foot.getWorldPosition(cam.position.clone()),.5);
    point.y+=.35;
    cam.position.copy(point).addScaledVector(forward,.97);cam.position.x+=.24;cam.position.y=point.y+.24;
    cam.lookAt(point);g.flashlight.position.copy(cam.position);g.flashlight.intensity=6;g.flashlightTarget.position.copy(point);
    g.renderer.render(g.scene,cam);
    footShot=g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
   }
   const headname=a.group.userData.silhouettes[id].head.children.at(-1).name;
   const inset=k.mask.userData.inset??0;
   const gap=a.group.userData.silhouettes[id].head.position.z-k.mask.position.z;
   const sleeves=a.group.userData.parts.armRig.map(a=>[a.shoulder.geometry.name,a.lower.geometry.name]);
   const fabric=a.group.userData.parts.robe.material.map;
   const parent=a.group.parent,silhouetteScene=new g.scene.constructor(),cam2=cam.clone();
   silhouetteScene.background=g.scene.fog.color.clone().setHex(0);
   const fill=a.group.userData.parts.head.material.clone();
   fill.color.setHex(0xffffff);fill.opacity=1;fill.transparent=false;fill.toneMapped=false;
   fill.vertexColors=false;fill.side=2;fill.fog=false;fill.needsUpdate=true;
   silhouetteScene.overrideMaterial=fill;silhouetteScene.add(a.group);
   const target=cam.position.clone().set(0,1.03,1.65);
   const masks=[];let modelDraws,modelTris;
   for(const [x,z] of [[0,5.01],[3.38,1.65]]){
    cam2.position.set(x,1.03,z);cam2.lookAt(target);
    g.renderer.render(silhouetteScene,cam2);
    modelDraws=g.renderer.info.render.calls;modelTris=g.renderer.info.render.triangles;
    masks.push(g.renderer.domElement.toDataURL('image/png').split(',')[1]);
   }
   parent.add(a.group);fill.dispose();
   return {id,mask:mask.map(x=>x.name),draws,tris,modelDraws,modelTris,close,back,side,inset,gap,sleeves,footwear,pants,footShot,headname,fabric:fabric.name,tile:fabric.image.width,cut:a.appearance.cut,
    shell:a.group.userData.silhouettes[id].shell.attributes.position.count,
    garment:a.group.userData.silhouettes[id].name,masks,copy};
  },{i,profiles:ENTITIES.map(x=>x.profile).filter(key=>key!=='mimic')});
  assert.ok(data.copy.length>8000&&data.mask.length===1);
  await writeFile(dir+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(data.copy,'base64'));
  await writeFile(dir+'/'+String(i).padStart(2,'0')+'-close.jpg',Buffer.from(data.close,'base64'));
  await writeFile(dir+'/'+String(i).padStart(2,'0')+'-back.jpg',Buffer.from(data.back,'base64'));
  await writeFile(dir+'/'+String(i).padStart(2,'0')+'-side.jpg',Buffer.from(data.side,'base64'));
  if(data.footShot)await writeFile(dir+'/'+String(i).padStart(2,'0')+'-shoe.jpg',Buffer.from(data.footShot,'base64'));
  delete data.close;delete data.back;delete data.side;delete data.footShot;
  for(const [angle,silhouette] of data.masks.entries())
   await writeFile(dir+'/'+String(i).padStart(2,'0')+'-sil'+angle+'.png',Buffer.from(silhouette,'base64'));
  delete data.copy;delete data.masks;rendered.push(data);
 }
 assert.equal(rendered.length,10);
 assert.equal(new Set(rendered.map(x=>x.mask[0])).size,10);
 assert.equal(new Set(rendered.map(x=>x.fabric)).size,10);
 if(process.env.REQUIRE_FACE_FIT){
  assert.ok(rendered.every(x=>x.inset>=.045&&x.gap<.14),JSON.stringify(rendered));
  assert.ok(new Set(rendered.map(x=>x.inset)).size>=8);
 }
 assert.deepEqual(rendered.filter(x=>x.footwear.length===0).map(x=>x.id),['rainwatch']);
 if(process.env.REQUIRE_CLOSE_DETAILS){
  assert.equal(new Set(rendered.map(x=>x.headname)).size,10);
  assert.equal(new Set(rendered.flatMap(x=>x.footwear)).size,9);
  if(process.env.REQUIRE_TROUSER_CUTS)assert.equal(new Set(rendered.flatMap(x=>x.pants)).size,9);
 }
 if(process.env.REQUIRE_SLEEVE_CUTS){
  assert.equal(new Set(rendered.flatMap(x=>x.sleeves.flat())).size,40);
  assert.ok(rendered.every(x=>x.sleeves.flat().every(n=>n.startsWith('Blackthorn sleeve '))));
 }
 if(process.env.REQUIRE_TAILORING)assert.ok(rendered.every(x=>x.fabric.startsWith('Blackthorn tailoring:')&&x.tile===256));
 assert.equal(new Set(rendered.map(x=>x.garment)).size,10);
 assert.ok(new Set(rendered.map(x=>x.shell)).size>=6);
 assert.ok(Math.max(...rendered.map(x=>x.draws))<480);
 assert.deepEqual(errors,[]);
 await writeFile(dir+'/results.json',JSON.stringify(rendered,null,2));
 console.log('PASS 10 independent model renders with unique masks, individually modeled garments and bounded draws',JSON.stringify(rendered));
}finally{await b.close();}
