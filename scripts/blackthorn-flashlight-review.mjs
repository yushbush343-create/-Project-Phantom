import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const out=process.env.ART_OUT||'/tmp/phantom-beam';
await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.75});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(/WebGLProgram|Shader Error/.test(e.text()))errors.push(e.text());});
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5330));
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
 const rows=[];
 for(let i=0;i<10;i++){
  const entry=await page.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI,c=g.camera,scene=g.scene;
   g.stop();a.setState('search');a.setAppearance(i);a.setProfile('revenant');a.setState('hunt');
   a.group.position.set(0,0,1.65);
   g.heldAnchor.visible=false;
   const samples=[
    {distance:3.0, x:.36, yaw:Math.PI+.22, aim:1.11, beam:true},
    {distance:4.15,x:-.34, yaw:Math.PI+.82, aim:1.04, beam:true},
    {distance:3.0, x:.36, yaw:Math.PI+.22, aim:1.11, beam:false}
   ];
   const shots=[],renders=[];
   for(let j=0;j<samples.length;j++){
    const s=samples[j];
    c.position.set(s.x,1.64,1.65+s.distance);
    c.lookAt(.013,s.aim,1.65);c.updateMatrixWorld();
    a.group.rotation.set(0,s.yaw,0);
    a.stateTime=.93;a.updateGhostVisuals(1/60,1.65,j===1?1.6:0);
    g.flashlight.visible=s.beam;
    for(const light of [g.flashlightBeam,g.flashlightBeamMid,g.flashlightBeamCore])if(light)light.visible=s.beam;
    g.flashlight.position.copy(c.position);
    g.flashlightTarget.position.copy(c.getWorldDirection(c.position.clone()).multiplyScalar(8).add(c.position));
    g.renderer.render(scene,c);
    renders.push([g.renderer.info.render.calls,g.renderer.info.render.triangles]);
    shots.push(g.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]);
   }
   const {robe}=a.group.userData.parts;
   return {id:a.appearance.id,shots,renders,intensity:g.flashlight.intensity,texture:robe.material.map.name,
    rough:robe.material.roughness,geometryVertices:robe.geometry.attributes.position.count,
    variant:robe.geometry.name};
  },i);
  for(const [j,jpg] of entry.shots.entries()){
   assert.ok(jpg.length>4000);
   await writeFile(`${out}/${i}-${j}.jpg`,Buffer.from(jpg,'base64'));
  }
  delete entry.shots;rows.push(entry);
 }
 assert.equal(new Set(rows.map(x=>x.id)).size,10);
 assert.equal(new Set(rows.map(x=>x.texture)).size,10);
 assert.ok(rows.every(x=>x.intensity===32));
 if(process.env.REQUIRE_BEAM_CUTS){
  assert.equal(new Set(rows.map(x=>x.variant)).size,10);
  assert.ok(rows.every(x=>x.variant.startsWith('Blackthorn cut:')));
  assert.ok(new Set(rows.map(x=>x.rough)).size>=6);
 }
 assert.deepEqual(errors,[]);
 await writeFile(out+'/results.json',JSON.stringify(rows,null,2));
 console.log('PASS ten costumes at three and four meters using the stock flashlight, plus unlit controls');
}finally{await b.close();}
