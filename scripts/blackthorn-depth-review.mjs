import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const output=process.env.ART_OUT||'/tmp/phantom-depth';
const refined=process.env.ART_PLUS==='1';
await mkdir(output,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 p.setDefaultTimeout(25000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(/WebGLProgram|Shader Error|VALIDATE_STATUS/.test(e.text()))errors.push(e.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5274));
 await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const check=await p.evaluate(refined=>{
  const g=projectPhantom,a=g.ghostAI,s=g.session;
  g.stop();g.renderer.setPixelRatio(1);g.renderer.setSize(915,401,false);
  const v=g.fieldVisuals;
  g.setHeldEquipment('spirit-box');
  const held=g.heldEquipment;
  let readout=null;
  if(refined){
   const r=held.fieldReadout;
   v.trigger('scan','spirit-box');v.update(.17);
   const scansReal=r.phase==="scan"&&r.markers.some(x=>x.visible)&&r.signalMaterial.opacity>.2;
   v.trigger('confirm','emf-reader');v.update(.055);
   const rejectsOtherTool=r.phase==="idle"&&r.pilot.visible&&r.markers.every(x=>!x.visible);
   v.trigger('confirm','spirit-box');v.update(.05);
   const confirmsReal=r.phase==="confirm"&&r.markers.every(x=>x.visible)&&r.signalMaterial.opacity>.6;
   v.update(1);
   readout={scansReal,rejectsOtherTool,confirmsReal,idle:r.phase==="idle"&&r.pilot.visible,unchanged:s.found.size===0,unique:held!==g.equipmentPickups.find(x=>x.userData.itemId==='spirit-box')};
  }
  g.depthReview=(kind)=>{
   const objectIsGhost=kind!=='device';
   const cam=g.camera;
   cam.position.set(.12,1.65,4.66);cam.lookAt(0,1.16,1.64);
   a.setState('patrol');g.heldAnchor.visible=!objectIsGhost;
   if(objectIsGhost){
    a.setAppearance(0);a.setState('hunt');a.stateTime=.48;
    a.group.position.set(0,0,1.80);a.group.rotation.set(0,Math.PI-.32,0);a.updateGhostVisuals();
   }else{
    g.setHeldEquipment('spirit-box');g.updateHeldVisuals(g.elapsed+.31,.04);
    v.trigger('scan','spirit-box');v.update(.13);
   }
   g.flashlight.visible=kind==='torch';
   g.flashlight.position.copy(cam.position);g.flashlightTarget.position.copy(cam.position).addScaledVector(cam.getWorldDirection(cam.position.clone()),8);
   g.renderer.render(g.scene,cam);
   return {calls:g.renderer.info.render.calls,triangles:g.renderer.info.render.triangles};
  };
  return {readout};
 },refined);
 if(refined)assert.ok(Object.values(check.readout).every(Boolean),JSON.stringify(check));
 for(const mode of ['dark','torch','device']){
  check[mode]=await p.evaluate(mode=>projectPhantom.depthReview(mode),mode);
  await p.screenshot({path:output+'/'+mode+'.png',scale:'css'});
 }
 assert.deepEqual(errors,[]);
 await writeFile(output+'/render.json',JSON.stringify(check,null,2));
 console.log('PASS matched lighting and tool-state review',JSON.stringify(check));
}finally{await b.close();}
