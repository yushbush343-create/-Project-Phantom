import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const out=process.env.ART_OUT||'/tmp/blackthorn-review', pass=+(process.env.ART_PASS||0);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5250));
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
 const metrics=await page.evaluate(({pass,profiles})=>{
  const g=projectPhantom,a=g.ghostAI,s=g.session;
  g.stop();g.renderer.setPixelRatio(1);g.renderer.setSize(915,401,false);
  s.equipmentStation?.setRunPurchases?.(['rf-detector','residue-sampler','backpack']);
  g.equipmentStation.setRunPurchases(['rf-detector','residue-sampler','backpack']);
  const devices=g.equipmentPickups.map(p=>({id:p.userData.itemId,
    model:!!p.getObjectByName('PickupToolModel'),
    tris:(()=>{let n=0;(p.getObjectByName('PickupToolModel')??p).traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});return n;})()}));
  const silhouettes=[];
  if(a.setAppearance){
   for(let i=0;i<10;i++){
    a.setAppearance(i);
    silhouettes.push(a.appearance.id);
    for(const key of profiles){
     a.setProfile(key);
     if(a.appearance.id!==silhouettes[i])throw Error('The ghost identity selects its looks');
    }
   }
   a.setAppearance(0);
  }
  const pair=s.rareDiary?.enabled;
  a.setState('patrol');const hidden=!a.group.visible;
  a.setState('hunt');const hunting=a.group.visible;
  a.setState('search');const searchHidden=!a.group.visible;
  g.arrangeArtShot=(shot,index=0)=>{
   g.heldAnchor.visible=false;
   a.setState('patrol');
   const cam=g.camera;
   if(shot==='instruments'){
    cam.position.set(-3.25,1.64,9.75);cam.lookAt(-6.95,1.50,9.75);
   }else if(shot==='recording'){
    cam.position.set(3.25,1.66,9.74);cam.lookAt(6.95,1.47,9.73);
   }else{
    cam.position.set(.12,1.65,4.66);cam.lookAt(0,1.10,1.64);
    if(shot==='held'||shot==='held-uv'||shot==='held-torch'){
     const id=shot==="held-uv"?"uv-light":shot==="held-torch"?"flashlight":"spirit-box";
     g.setHeldEquipment(id);g.heldAnchor.visible=true;
     g.lastMovementDistance=.015;g.updateHeldVisuals?.(g.elapsed+.32,.04);
     g.fieldVisuals?.trigger('scan',id);
     g.fieldVisuals?.update(.095);
    }else{
     a.setAppearance?.(index);a.setState('hunt');
     a.group.position.set(0,0,1.72);a.group.rotation.set(0,Math.PI,0);
     a.stateTime=.42;a.updateGhostVisuals?.(.16);
    }
   }
   g.flashlight.position.copy(cam.position);g.flashlightTarget.position.copy(cam.position).addScaledVector(cam.getWorldDirection(cam.position.clone()),8);
   g.flashlight.visible=true;
   g.renderer.render(g.scene,cam);
   return {calls:g.renderer.info.render.calls,triangles:g.renderer.info.render.triangles};
  };
  return {devices,silhouettes,hidden,hunting,searchHidden,rareRollPreserved:pair===s.rareDiary?.enabled};
 },{pass,profiles:ENTITIES.map(x=>x.profile).filter(key=>key!=='mimic')});
 assert.equal(metrics.devices.length,12);
 assert.ok(metrics.hidden&&metrics.hunting&&metrics.searchHidden&&metrics.rareRollPreserved);
 assert.ok(metrics.devices.every(x=>x.tris>3&&x.tris<4500),JSON.stringify(metrics.devices));
 if(pass)assert.equal(new Set(metrics.silhouettes).size,10,'Ten independent, unique shared looks');
 const shots=['instruments','recording','held','ghost'];
 if(pass===10)shots.push('held-uv','held-torch');
 for(const shot of shots){
  const rendered=await page.evaluate(shot=>projectPhantom.arrangeArtShot(shot),shot);
  assert.ok(rendered.calls>0&&rendered.triangles>0);
  await page.screenshot({path:out+'/'+shot+'.png',scale:'css',timeout:15000});
  metrics[shot]=rendered;
 }
 if(pass===10){
  for(let i=1;i<10;i++){
   await page.evaluate(i=>projectPhantom.arrangeArtShot('ghost',i),i);
   await page.screenshot({path:out+'/ghost-'+i+'.png',scale:'css',timeout:15000});
  }
 }
 assert.deepEqual(errors,[]);
 await writeFile(out+'/render.json',JSON.stringify(metrics,null,2));
 console.log('PASS art review',pass,JSON.stringify(metrics));
}finally{await browser.close();}
