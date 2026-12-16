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
    g.stop();s.setEntity(index);s.rareDiary.start('bound',()=>0);
    a.reset();a.hasLineOfSight=()=>false;
    g.camera.position.set(-.18,1.65,4.79);a.setState('patrol');
    let extended=false;
    for(let i=0;i<480;i++){
      g.elapsed+=.05;a.update(.05);s.update(.05);
      if(a.boundPause>1.3&&(s.rareDiary.witnessed&1)!==0){
        const at=a.group.position.clone();
        for(let j=0;j<21;j++){a.update(.05);s.update(.05);}
        extended=a.boundPause>0&&a.group.position.distanceTo(at)<.002&&!a.group.visible&&f.frame.tag.rotation.z<-.30;
        break;
      }
    }
    const q=f.refreshAnchor().clone(),id=f.recordId;
    const clear=[[.75,-.60],[0,-1.1],[-.65,-.7]].find(([dx,dz])=>{
      g.camera.position.set(q.x+dx,1.65,q.z+dz);return f.sightline.clear(g.camera.position,q);
    });
    if(clear)g.camera.position.set(q.x+clear[0],1.65,q.z+clear[1]);
    s.activeTool='uv-light';s.scan();
    const wrong=!(s.rareDiary.witnessed&2)&&!s.found.size;
    s.activeTool='emf-reader';s.scan();
    const first=s.found.has('resonance')&&!(s.rareDiary.witnessed&2);
    s.scan();s.update(.05);
    const counterPull=(s.rareDiary.witnessed&2)!==0&&f.frame.tag.rotation.z>.12;
    const kept=id!==null&&f.recordId===id&&s.found.size===1&&s.activity.records.filter(r=>r.reason==='threshold-tension').length===1;
    s.finish('wrong');s.reset();
    const reset=f.recordId===null&&f.frame.tag.rotation.z===0&&s.found.size===0;
    return {extended,wrong,first,counterPull,kept,reset};
  },ENTITIES.findIndex(e=>e.profile==='bound'));
  assert.deepEqual(result,{extended:true,wrong:true,first:true,counterPull:true,kept:true,reset:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: Bound extended threshold hold and physical EMF counter-pull, one record and replay');
}finally{await browser.close();}
