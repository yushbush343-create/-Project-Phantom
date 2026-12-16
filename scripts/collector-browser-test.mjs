import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5186));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.collectorPile,loose=g.looseProps;
    g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();
    const start=f.props.map(p=>p.mesh.getWorldPosition(f.anchor.clone()));
    const equipmentBefore=g.equipmentPickups.map(p=>[p.visible,...p.position.toArray()]);
    const tick=()=>{g.elapsed+=.05;loose.update(.05);a.update(.05);s.update(.05);};
    g.camera.position.set(1.55,1.65,1.77);
    const pickup=loose.interact(f.props[1]).includes('CARRYING');
    s.update(.5);
    const noHumanTrace=pickup&&!f.recordId&&!s.activity.records.length&&!f.patch.visible;
    loose.reset();
    g.camera.position.set(.9,1.65,3.6);
    a.hasLineOfSight=()=>false;a.setState('patrol');
    let firstOnly=false;
    for(let i=0;i<220&&!f.recordId;i++){
      tick();
      firstOnly ||= f.settled[0]&&!f.settled[1]&&!f.recordId;
    }
    const now=f.props.map(p=>p.mesh.getWorldPosition(f.anchor.clone()));
    const movedBoth=now.every((pos,i)=>pos.distanceTo(start[i])>.22);
    const clustered=now[0].distanceTo(now[1])<.31;
    const r=s.activity.records.find(v=>v.id===f.recordId);
    const physical=r?.reason==='keepsake-uv'&&r?.key==='ultraviolet'&&!a.group.visible;
    const q=f.refreshAnchor().clone();
    g.camera.position.set(q.x-1.10,1.65,q.z-.04);g.camera.lookAt(q);g.camera.updateMatrixWorld(true);
    s.activeTool='flashlight';s.update(.05);s.scan();
    const flashlight=!!r&&!r.consumed&&!f.patch.visible;
    s.activeTool='uv-light';
    g.camera.lookAt(q.clone().setX(q.x+4));g.camera.updateMatrixWorld(true);s.update(.05);s.scan();
    const aimRequired=!!r&&!r.consumed&&!f.patch.visible;
    const originalCamera=g.camera.position.clone();
    const behindWall=[];
    for(const [dx,dz] of [[-2.4,0],[2.2,0],[0,-2.4],[0,2.4],[-1.8,-1.8],[1.8,-1.8]]){
      g.camera.position.set(q.x+dx,1.65,q.z+dz);g.camera.lookAt(q);g.camera.updateMatrixWorld(true);
      if(!f.sightline.clear(g.camera.position,q)){behindWall.push([dx,dz]);s.update(.05);s.scan();break;}
    }
    const wall=behindWall.length>0&&!!r&&!r.consumed&&!f.patch.visible;
    g.camera.position.copy(originalCamera);g.camera.lookAt(q);g.camera.updateMatrixWorld(true);
    s.update(.05);const glow=f.patch.visible;s.scan();s.scan();
    const scanDetail={glow,consumed:r?.consumed,visible:f.sightline.clear(g.camera.position,q),aim:f.validAim(g.camera.position)};
    const single=glow&&!!r&&r.consumed&&s.found.has('ultraviolet')&&s.activity.records.filter(x=>x.key==='ultraviolet').length===1;
    const equipment=JSON.stringify(equipmentBefore)===JSON.stringify(g.equipmentPickups.map(p=>[p.visible,...p.position.toArray()]));
    a.hasLineOfSight=()=>true;
    for(let i=0;i<160&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:.66});tick();}
    const hunt=a.state==='hunt'&&a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!f.recordId&&!f.patch.visible&&!s.found.size&&!s.activity.records.length&&
      f.props.every((p,i)=>p.mesh.getWorldPosition(f.anchor.clone()).distanceTo(start[i])<.02);
    return {checks:{noHumanTrace,firstOnly,movedBoth,clustered,physical,flashlight,aimRequired,wall,single,equipment,hunt,reset},
      details:{from:start.map(p=>p.toArray()),to:now.map(p=>p.toArray()),target:f.targets.map(p=>p.toArray()),behindWall,scanDetail}};
  },ENTITIES.findIndex(e=>e.profile==='collector'));
  for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: two genuine converging objects, visible aimed UV, no human evidence, occlusion, no theft, ordinary hunt and replay',result.checks);
}finally{await browser.close();}
