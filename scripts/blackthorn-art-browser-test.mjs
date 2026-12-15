import assert from 'node:assert/strict';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const dir=process.env.BLACKTHORN_OUT||'/tmp/blackthorn-art';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-settings').tap();
  await page.locator('[data-graphics-preset="performance"]').tap();
  await page.locator('#hud-close').tap();
  await page.locator('#menu-play').tap();
  await page.locator('#begin-case').tap();
  // Controlled photography; the separate touch-only regression tests game movement.
  const geometry=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session,h=g.house;
    g.stop();g.scene.updateMatrixWorld(true);
    const xyz=v=>v.toArray().map(n=>Math.round(n*10000)/10000);
    return {spawn:xyz(h.spawn),door:xyz(h.door.position),closet:xyz(h.closet.position),
      hide:xyz(h.closet.userData.hidePosition),exit:xyz(h.closet.userData.exitPosition),
      colliders:g.controls.colliders,occluders:h.occluders.map(w=>[xyz(w.position),w.geometry.parameters]),
      racks:g.equipmentPickups.map(mesh=>[mesh.userData.itemId,xyz(mesh.position)]),
      evidence:[s.displaced,s.coldSpot,s.wraithTrail,s.automaticWriting,s.foyerGrid].map(a=>xyz(a.anchor)),
      lights:g.scene.children.filter(c=>c.isLight).map(l=>[l.type,l.castShadow])};
  });
  const frames=[
    ['Approach',[0,1.65,12.4],[0,1.65,5.95],true,false],
    ['Porch',[4.05,1.65,10.9],[.08,1.85,6.45],true,false],
    ['Foyer',[.83,1.65,5.22],[-1.35,1.46,6.10],false,true],
    ['Living room',[.17,1.65,3.26],[.05,1.18,-2.1],false,true],
    ['Kitchen',[-3.67,1.65,-2.21],[-5.85,1.34,-6.19],false,true],
    ['Study',[4.3,1.65,4.1],[6.55,1.48,3.06],false,true],
    ['Bedroom',[4.75,1.65,-2.28],[5.3,1.35,-6.0],false,true],
    ['Bath',[-4.22,1.65,3.22],[-6.0,1.35,5.29],false,true]
  ];
  const metrics={};
  for(const [label,eye,look,outside,flash] of frames){
    metrics[label]=await page.evaluate(({eye,look,outside,flash})=>{
      const g=projectPhantom;
      g.camera.position.fromArray(eye);g.camera.lookAt(...look);g.camera.updateMatrixWorld(true);
      g.house.roofGroup.visible=outside;
      g.flashlight.visible=flash;g.flashlight.position.fromArray(eye);
      g.flashlightTarget.position.fromArray(look);
      g.heldAnchor.visible=false;
      const hud=document.querySelector('#game-hud');hud.hidden=true;
      g.scene.updateMatrixWorld(true);
      g.renderer.render(g.scene,g.camera);
      return {calls:g.renderer.info.render.calls,triangles:g.renderer.info.render.triangles,textures:g.renderer.info.memory.textures};
    },{eye,look,outside,flash});
    await page.screenshot({path:`${dir}/${label.toLowerCase().replaceAll(' ','-')}.png`});
  }
  assert.deepEqual(errors,[]);
  await writeFile(`${dir}/metrics.json`,JSON.stringify({geometry,metrics},null,2));
  if(process.env.BLACKTHORN_BASELINE){
    const baseline=JSON.parse(await readFile(process.env.BLACKTHORN_BASELINE,'utf8'));
    assert.deepEqual(geometry,baseline.geometry,'Visual changes must not alter collision, trace anchors, racks or light count');
    for(const [label,value] of Object.entries(metrics)){
      assert.ok(value.calls<=baseline.metrics[label].calls+9,`${label}: excessive draw calls (${value.calls} vs ${baseline.metrics[label].calls})`);
      assert.ok(value.triangles<=baseline.metrics[label].triangles*1.13,`${label}: excessive triangles`);
    }
  }
  console.log(JSON.stringify(metrics));
}finally{await browser.close();}
