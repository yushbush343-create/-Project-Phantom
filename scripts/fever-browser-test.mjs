import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5190));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.feverPulse;
    g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();a.hasLineOfSight=()=>false;
    const tick=n=>{for(let i=0;i<n;i++){g.elapsed+=.05;a.update(.05);s.update(.05);}};
    g.camera.position.set(.36,1.65,4.45);a.setState('patrol');tick(120);
    const outside=f.heat===0&&!f.ring.visible&&!f.recordId;
    const beats=[];
    const scrape=s.scrapeAt.bind(s);s.scrapeAt=(position,kind)=>{beats.push([g.elapsed,kind]);scrape(position,kind);};
    g.camera.position.set(.38,1.65,2.45);tick(34);
    const early=f.heat>.9&&!f.ring.visible&&!f.recordId&&Math.abs(f.cup.rotation.x)+Math.abs(f.cup.rotation.z)>.001;
    g.camera.position.set(.36,1.65,4.45);tick(50);
    const cool=f.heat===0&&!f.ring.visible&&!f.recordId;
    g.camera.position.set(.38,1.65,2.45);tick(98);
    const clue=s.activity.records.find(r=>r.id===f.recordId), origin=f.refreshAnchor().clone();
    const genuine=!!clue&&clue.reason==='saucer-resonance'&&clue.key==='resonance'&&f.ring.visible&&!a.group.visible;
    const faster=beats.some((b,i)=>i&&b[1]==='rattle'&&b[0]-beats[i-1][0]<.85);
    g.camera.position.set(.36,1.65,4.45);tick(85);
    const retained=f.heat===0&&f.ring.visible&&f.recordId===clue?.id;
    const clear=[[.5,1.0],[.9,.3],[0,1.25]].find(([dx,dz])=>{
      g.camera.position.set(origin.x+dx,1.65,origin.z+dz);return f.sightline.clear(g.camera.position,origin);
    });
    if(clear)g.camera.position.set(origin.x+clear[0],1.65,origin.z+clear[1]);
    s.activeTool='uv-light';s.scan();const wrong=!!clue&&!clue.consumed;
    // Controlled moved-prop fixture: the standard coffee table is in the
    // open. Move the saucer inside the actual closed front door while the
    // player stands outside at the same horizontal distance as a valid scan.
    const saucer=f.ring.parent, parent=saucer.parent, position=saucer.position.clone();
    g.scene.attach(saucer);saucer.position.set(0,.62,5.92);
    g.camera.position.set(0,1.65,7.41);
    const blocked=!f.sightline.clear(g.camera.position,f.refreshAnchor());
    s.activeTool='emf-reader';s.scan();const wall=blocked&&!!clue&&!clue.consumed;
    parent.add(saucer);saucer.position.copy(position);
    if(clear)g.camera.position.set(origin.x+clear[0],1.65,origin.z+clear[1]);
    s.scan();s.scan();
    const one=!!clue&&clue.consumed&&s.found.has('resonance')&&s.activity.records.filter(r=>r.key==='resonance').length===1;
    a.hasLineOfSight=()=>true;
    for(let i=0;i<90&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:.72});tick(1);}
    const hunt=a.state==='hunt'&&a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!f.recordId&&!f.heat&&!f.ring.visible&&!s.found.size&&!s.activity.records.length;
    return {checks:{outside,early,cool,genuine,faster,retained,wrong,wall,one,hunt,reset},
      details:{beats,origin:origin.toArray(),clear,blocked}};
  },ENTITIES.findIndex(e=>e.profile==='fever'));
  for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: genuine nearby warming, faster cue, room exits cool, moved physical trace stays, ordinary hunt and replay',result.checks);
}finally{await browser.close();}
