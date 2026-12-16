import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5188));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.boundThreshold;
    g.stop();s.setEntity(index);a.reset();a.hasLineOfSight=()=>false;
    g.camera.position.set(-.18,1.65,4.79);a.setState('patrol');
    const initial=f.recordId===null&&f.frame.tag.rotation.z===0;
    const origin=a.group.position.clone();
    a.hear(g.camera.position.clone().setX(4.5),15);
    const soundOutside=a.state==='patrol';
    let pauses=0,wasPaused=false,stayed=true,visibleChange=false,maxZ=-Infinity;
    for(let i=0;i<380;i++){
      g.elapsed+=.05;a.update(.05);s.update(.05);
      const p=a.group.position, paused=a.boundPause>0;
      if(paused&&!wasPaused)pauses++;
      wasPaused=paused;
      maxZ=Math.max(p.z,maxZ);
      stayed&&=p.z<5.67&&p.x<-.54&&!a.group.visible;
      visibleChange||=Math.abs(f.frame.tag.rotation.z)>.05;
    }
    const repeat=pauses>=2&&stayed&&a.group.position.distanceTo(origin)>.1;
    const r=s.activity.records.find(v=>v.id===f.recordId), q=f.refreshAnchor().clone();
    const plate=!!r&&r.key==='resonance'&&r.reason==='threshold-tension'&&visibleChange;
    const clear=[[.75,-.60],[0,-1.1],[-.65,-.7]].find(([dx,dz])=>{
      g.camera.position.set(q.x+dx,1.65,q.z+dz);return f.sightline.clear(g.camera.position,q);
    });
    if(clear)g.camera.position.set(q.x+clear[0],1.65,q.z+clear[1]);
    s.activeTool='uv-light';s.scan();const wrong=!!r&&!r.consumed;
    const blocked=[[0,1.65],[-1,1.2],[1,1.2],[2.6,0],[-2.5,0]].find(([dx,dz])=>{
      g.camera.position.set(q.x+dx,1.65,q.z+dz);return !f.sightline.clear(g.camera.position,q);
    });
    s.activeTool='emf-reader';if(blocked)s.scan();const wall=!!blocked&&!!r&&!r.consumed;
    if(clear)g.camera.position.set(q.x+clear[0],1.65,q.z+clear[1]);
    s.scan();s.scan();
    const once=!!r&&r.consumed&&s.found.has('resonance')&&s.activity.records.filter(x=>x.key==='resonance').length===1;
    a.hasLineOfSight=()=>true;
    for(let i=0;i<60&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:-.7});a.update(.05);s.update(.05);}
    const hunt=a.state==='hunt'&&a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!s.found.size&&!s.activity.records.length&&f.recordId===null&&f.frame.tag.rotation.z===0&&a.boundPause===0;
    return {checks:{initial,soundOutside,repeat,plate,wrong,wall,once,hunt,reset},details:{pauses,stayed,maxZ,clear,blocked,q:q.toArray()}};
  },ENTITIES.findIndex(e=>e.profile==='bound'));
  for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: repeated real boundary stops, physical EMF, normal hunt, wall and replay',result.checks);
}finally{await browser.close();}
