import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  // Controlled fixture for route, state, proximity and panner callbacks.
  // The separate field test uses only ordinary round selection and touch.
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.stop();s.setEntity(index);a.reset();a.setState('patrol');
    g.camera.position.set(0,1.65,4.75);
    const realSight=a.hasLineOfSight.bind(a);
    a.hasLineOfSight=()=>false;
    const taps=[], heel=[];
    const realScrape=s.scrapeAt.bind(s);
    s.scrapeAt=(p,kind)=>{
      if(kind==='threshold')taps.push([Math.round(p.x*10),Math.round(p.z*10)]);
      if(kind==='heel')heel.push(p.toArray());
      realScrape(p,kind);
    };
    let hidden=true, blocked=false;
    for(let n=0;n<1400&&taps.length<4;n++){
      a.hear(g.camera.position,7);
      a.update(.05);
      hidden &&= a.state==='patrol'&&!a.group.visible;
      blocked ||= a.isBlocked(a.group.position.x,a.group.position.z);
    }
    const pass=taps.length===4&&taps[0].join()===taps[2].join()&&taps[1].join()===taps[3].join()&&taps[0].join()!==taps[1].join();
    const record=s.activity.records.find(r=>r.key==='displaced');
    const genuine=!!record&&s.displaced.active&&s.activity.records.filter(r=>r.key==='displaced').length===1;
    g.camera.position.copy(s.displaced.anchor).add({x:0,y:1,z:.5});
    s.activeTool='spirit-box';s.scan();
    const wrongTool=!!record&&!record.consumed;
    s.activeTool='motion-sensor';s.scan();s.scan();
    const confirmed=!!record&&record.consumed&&s.found.has('displaced');
    a.hasLineOfSight=realSight;
    g.camera.position.set(0,1.65,3.8);a.group.position.set(0,0,3.0);
    a.update(.05);
    const hunt=a.state==='hunt'&&a.group.visible;
    g.isHiding=true;
    for(let n=0;n<38;n++)a.update(.05);
    const search=a.state==='search'&&!a.group.visible;
    for(let n=0;n<250;n++)a.update(.05);
    const recovery=a.state==='cooldown'&&!a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!s.found.size && !s.activity.records.length && !s.displaced.active && !a.pilgrimStop && !a.pilgrimStride;
    return {taps,heel:heel.length,pass,genuine,hidden,blocked,wrongTool,confirmed,hunt,search,recovery,reset};
  },ENTITIES.findIndex(e=>e.profile==='pilgrim'));
  assert.ok(result.heel>=8,JSON.stringify(result));
  assert.equal(result.blocked,false,JSON.stringify(result));
  for(const k of ['pass','genuine','hidden','wrongTool','confirmed','hunt','search','recovery','reset'])
    assert.equal(result[k],true,k+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: two identical Pilgrim circuits, real footstep placement, Motion Sensor, hunt visibility and reset',result);
}finally{await browser.close();}
