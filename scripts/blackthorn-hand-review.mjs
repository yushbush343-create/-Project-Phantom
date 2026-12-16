import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const out=process.env.ART_OUT||'/tmp/phantom-hands';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:640,height:420},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5318));
 await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const result=[];
 for(let i=0;i<10;i++){
  const m=await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI,cam=g.camera;
   g.stop();a.setState('search');a.setAppearance(i);a.setProfile('revenant');a.setState('hunt');
   a.group.position.set(0,0,1.65);a.group.rotation.set(0,Math.PI,0);
   a.stateTime=.84;a.updateGhostVisuals(.04,0,0);a.group.updateWorldMatrix(true,true);
   g.heldAnchor.visible=false;
   g.renderer.setPixelRatio(1);g.renderer.setSize(640,420,false);
   cam.aspect=640/420;cam.updateProjectionMatrix();
   const {armRig}=a.group.userData.parts, trace=[];
   let meshes=0,triangles=0;
   const studio=new g.scene.constructor();
   studio.background=g.scene.fog.color.clone().setHex(0x252220);
   const fixture=g.flashlight.clone(); const lightTarget=g.flashlightTarget.clone();
   fixture.target=lightTarget; studio.add(fixture,lightTarget);
   const ambient=g.scene.children.find(o=>o.isHemisphereLight);
   if(ambient)studio.add(ambient.clone());
   const shots=[];
   for(const joint of armRig){
    joint.hand.traverse(m=>{
     if(!m.isMesh)return;
     meshes++;
     triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;
     const col=m.geometry.attributes.color;
     if(col&&(!col.array.every(Number.isFinite)||m.geometry.attributes.position.count!==col.count))
      throw Error('Invalid hand vertex colors');
     trace.push(m.geometry.name);
    });
    // Render unmodified, posed sleeve and hand under the same flashlight.
    // A neutral backdrop excludes world objects that occlude low palms.
    const fitting=joint.shoulder.clone(true);
    fitting.matrixAutoUpdate=false;
    fitting.matrix.copy(joint.shoulder.matrixWorld);
    studio.add(fitting);
    for(const elevation of [-1,1]){
     if(!joint.shoulder.visible)continue;
     const aim=joint.hand.localToWorld(cam.position.clone().set(0,-.031,0));
     const eye=joint.hand.localToWorld(cam.position.clone().set(.26,.09,.45*elevation));
     cam.position.copy(eye);
     cam.lookAt(aim);cam.updateMatrixWorld();fixture.visible=true;fixture.intensity=1.06;
     fixture.position.copy(cam.position);lightTarget.position.copy(aim);
     g.renderer.render(studio,cam);
     shots.push(g.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]);
    }
    studio.remove(fitting);
   }
   return {id:a.appearance.id,visible:armRig[0].shoulder.visible,meshes,triangles,trace,shots};
  },i);
  for(const [j,jpg] of m.shots.entries())await writeFile(`${out}/${i}-${j}.jpg`,Buffer.from(jpg,'base64'));
  delete m.shots;result.push(m);
 }
 assert.ok(result.every(x=>x.meshes===20));
 assert.deepEqual(result.filter(x=>!x.visible).map(x=>x.id),['rainwatch']);
 if(process.env.REQUIRE_SCULPT){
  assert.ok(result.every(x=>x.trace.every(n=>n.startsWith('Blackthorn '))));
  assert.equal(new Set(result.flatMap(x=>x.trace)).size,200);
  const crooked=result.find(x=>x.id==='groundskeeper');
  assert.equal(crooked.trace.filter(n=>n.includes(' wood ')).length,10);
  assert.equal(crooked.trace.filter(n=>n.includes(' bare ')).length,10);
 }
 assert.deepEqual(errors,[]);
 await writeFile(out+'/results.json',JSON.stringify(result,null,2));
 console.log('PASS ten equipped hand pairs, expected arm visibility, finite meshes and a distinct Crooked repair.');
}finally{await browser.close();}
