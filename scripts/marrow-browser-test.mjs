import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5187));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,m=s.marrowMark;
    g.stop();s.setEntity(index);a.reset();
    a.hasLineOfSight=()=>true;a.setState('patrol');
    g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:.71});
    a.update(.05);s.update(.05);
    const noContactStart=a.state==='patrol'&&!a.group.visible;
    a.reset();g.camera.position.set(.42,1.65,4.72);
    a.group.position.set(.42,0,3.08);a.hasLineOfSight=()=>true;a.setState('hunt');
    const initiallyHidden=!m.mesh.visible&&!s.activity.records.some(r=>r.key==='resonance');
    const cues=[],speed={};let visibleTell=false;
    const originalCue=s.playMarrowCue.bind(s);s.playMarrowCue=(p,signal)=>{cues.push(signal);originalCue(p,signal);};
    const originalMove=a.moveToward.bind(a);
    a.moveToward=(target,velocity,dt)=>{
      speed[a.marrowCadence.phase]=velocity;return originalMove(target,velocity,dt);
    };
    for(let i=0;i<82;i++){
      // Controlled fixture keeps the investigator ahead along unobstructed entry boards.
      g.camera.position.set(a.group.position.x,1.65,a.group.position.z+(a.group.position.z<4.55?1.04:-1.04));
      g.elapsed+=.05;a.update(.05);s.update(.05);
      if(a.marrowCadence.phase==='tell'&&a.group.scale.y<.93&&a.group.rotation.x>.10)visibleTell=true;
    }
    a.moveToward=originalMove;
    const motion=s.activity.records.find(r=>r.id===m.recordId);
    const burst=!!motion&&motion.key==='resonance'&&motion.reason==='marrow-split'&&m.mesh.visible&&
      cues.slice(0,3).join(',')==='click,click,recover';
    const cadence=speed.burst>speed.pace+.70&&speed.recover<speed.pace-.44;
    a.setState('search');
    const safeAfter=!a.group.visible&&m.mesh.visible;
    const q=m.mesh.position.clone();
    const clear=[[0,.90],[0,-.90],[-.90,0],[.90,0]].find(([dx,dz])=>{
      g.camera.position.set(q.x+dx,1.65,q.z+dz);return m.sightline.clear(g.camera.position,q);
    });
    if(clear)g.camera.position.set(q.x+clear[0],1.65,q.z+clear[1]);
    s.activeTool='thermometer';s.scan();const wrong=!!motion&&!motion.consumed;
    const blocked=[[2.4,0],[-2.4,0],[0,2.4],[0,-2.4],[1.7,1.7],[-1.7,1.7]].find(([dx,dz])=>{
      g.camera.position.set(q.x+dx,1.65,q.z+dz);return !m.sightline.clear(g.camera.position,q);
    });
    s.activeTool='emf-reader';
    if(blocked)s.scan();
    const wall=!!blocked&&!!motion&&!motion.consumed;
    if(clear)g.camera.position.set(q.x+clear[0],1.65,q.z+clear[1]);
    s.scan();s.scan();
    const one=!!motion&&motion.consumed&&s.found.has('resonance')&&s.activity.records.filter(r=>r.key==='resonance').length===1;
    s.finish('wrong');s.reset();
    const reset=m.recordId===null&&!m.mesh.visible&&!s.activity.records.length&&!s.found.size&&a.marrowCadence.phase==='pace';
    return {checks:{noContactStart,initiallyHidden,burst,cadence,visibleTell,safeAfter,wrong,wall,one,reset},details:{speed,cues,q:q.toArray(),clear,blocked}};
  },ENTITIES.findIndex(e=>e.profile==='marrow'));
  for(const [key,pass] of Object.entries(result.checks))assert.equal(pass,true,key+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: real Marrow movement, clicks, burst, slow recovery, evidence persists after hunt and resets',result.checks);
}finally{await browser.close();}
