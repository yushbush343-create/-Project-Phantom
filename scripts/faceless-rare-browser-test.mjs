import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5191));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.facelessShear;
    g.stop();s.setEntity(index);s.rareDiary.start('faceless',()=>0);a.reset();
    const tick=n=>{for(let i=0;i<n;i++){g.elapsed+=.05;a.update(.05);s.update(.05);}};
    g.camera.position.set(.18,1.65,4.54);a.hasLineOfSight=()=>false;a.setState('patrol');
    tick(12);
    const passive=!a.group.visible&&!f.recordId&&!s.wraithTrail.recordId;
    a.hasLineOfSight=()=>true;
    for(let i=0;i<40&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:1.3});tick(1);}
    const began=a.state==='hunt'&&a.group.visible&&!f.recordId;
    tick(3);
    const last=a.facelessAnchor.clone();
    a.hasLineOfSight=()=>false;
    g.camera.position.set(-2.3,1.65,4.37);tick(5);
    const ghostAt=a.group.position.clone();
    const checked=(s.rareDiary.witnessed&1)!==0;
    tick(4);
    const pause=checked&&Math.hypot(a.group.position.x-ghostAt.x,a.group.position.z-ghostAt.z)<.001;
    const fading=a.state==='hunt'&&a.group.visible&&a.group.userData.parts.robe.material.opacity>=.65&&
      a.group.userData.parts.robe.material.opacity<.88&&!f.recordId;
    tick(22);
    const r=s.activity.records.find(item=>item.id===f.recordId);
    const postHunt=!!r&&r.key==='ultraviolet'&&r.reason==='pursuit-shear'&&!a.group.visible&&!s.wraithTrail.recordId&&
      Math.hypot(last.x-f.mesh.position.x,last.z-f.mesh.position.z)<.08;
    const origin=f.mesh.position.clone();
    g.camera.position.copy(origin).add({x:.35,y:1.57,z:.65});g.camera.lookAt(origin);g.camera.updateMatrixWorld(true);
    s.activeTool='flashlight';s.update(.05);s.scan();const wrong=!f.mesh.visible&&!!r&&!r.consumed;
    s.activeTool='uv-light';
    g.camera.lookAt(origin.clone().add({x:4,y:0,z:0}));g.camera.updateMatrixWorld(true);s.update(.05);s.scan();
    const aimed=!!r&&!r.consumed&&!f.mesh.visible;
    f.mesh.position.set(0,.052,5.87);g.camera.position.set(0,1.65,7.24);g.camera.lookAt(f.mesh.position);g.camera.updateMatrixWorld(true);
    s.update(.05);s.scan();const wall=!!r&&!r.consumed&&!f.mesh.visible;
    f.mesh.position.copy(origin);
    g.camera.position.copy(origin).add({x:.35,y:1.57,z:.65});g.camera.lookAt(origin);g.camera.updateMatrixWorld(true);
    s.update(.05);const glow=f.mesh.visible;
    for(let i=0;i<12;i++)s.update(.05);
    const fan=(s.rareDiary.witnessed&2)!==0&&f.mesh.children[0].scale.x>1.5;
    s.activeTool='flashlight';s.update(.05);
    const restored=!f.mesh.visible&&f.mesh.children[0].scale.x===1;
    s.activeTool='uv-light';s.update(.05);
    s.scan();s.scan();const single=glow&&!!r&&r.consumed&&s.found.has('ultraviolet')&&s.activity.records.filter(x=>x.key==='ultraviolet').length===1;
    s.finish('wrong');s.reset();
    const reset=f.recordId===null&&!f.mesh.visible&&!s.found.size&&!s.activity.records.length&&!a.group.visible;
    return {checks:{passive,began,pause,fading,postHunt,wrong,aimed,wall,fan,restored,single,reset},
      details:{last:last.toArray(),origin:origin.toArray(),searchState:a.state}};
  },ENTITIES.findIndex(e=>e.profile==='faceless'));
  for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: hunt corner pause and aimed UV fan, one record, walls and replay',result.checks);
}finally{await browser.close();}
