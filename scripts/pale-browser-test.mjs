import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5177));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,trace=s.paleSpool;
    g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();
    g.camera.position.set(6.55,1.65,2.95);
    const original=trace.refreshAnchor().clone();
    const held=g.looseProps.interact(trace.prop).includes('CARRYING');
    const dropped=g.looseProps.drop();
    s.update(.05);
    const noPlayerCredit=held&&dropped&&!s.activity.records.length&&trace.recordId===null;
    g.looseProps.reset();
    g.camera.position.set(5.5,1.65,1.85);
    a.hasLineOfSight=()=>true;
    a.setState('patrol');
    const start=a.group.position.clone();
    for(let i=0;i<80&&trace.recordId===null;i++){
      g.looseProps.update(.05);a.update(.05);s.update(.05);
    }
    const readableOpening=a.state==='patrol'&&trace.recordId!==null;
    const traveled=original.x-trace.refreshAnchor().x;
    const record=s.activity.records.find(r=>r.key==='displaced');
    const stationaryWhenConfirmed=!!record&&!g.looseProps.jobs.has(trace.prop);
    const intentional=!!record&&record.id===trace.recordId&&!s.displaced.active&&traveled>.35&&!a.group.visible;
    const anchor=trace.refreshAnchor().clone();
    g.camera.position.set(anchor.x,1.65,anchor.z-1.15);
    const movedByPlayer=g.looseProps.interact(trace.prop).includes('CARRYING');
    s.activeTool='motion-sensor';s.scan();
    const cannotScanCarried=movedByPlayer&&!!record&&!record.consumed;
    const placed=g.looseProps.drop();
    const newAnchor=trace.refreshAnchor().clone();
    const followsAfterDrop=placed&&newAnchor.distanceTo(anchor)>.2;
    g.camera.position.set(newAnchor.x,1.65,newAnchor.z-.85);
    s.activeTool='uv-light';s.scan();
    const wrong=!!record&&!record.consumed;
    s.activeTool='motion-sensor';s.scan();s.scan();
    const oneCredit=!!record&&record.consumed&&s.found.has('displaced')&&s.activity.records.filter(r=>r.key==='displaced').length===1;
    const diagnostics={start:start.toArray(),pos:a.group.position.toArray(),blocked:a.isBlocked(start.x,start.z),original:original.toArray(),anchor:anchor.toArray(),traveled};
    for(let i=0;i<175&&a.state!=='hunt';i++){a.update(.05);s.update(.05);}
    const ordinaryHunt=a.state==='hunt';
    s.finish('wrong');s.reset();
    const reset=trace.recordId===null&&!trace.rolling&&!s.activity.records.length&&trace.refreshAnchor().distanceTo(original)<.02;
    return {checks:{noPlayerCredit,stationaryWhenConfirmed,intentional,readableOpening,ordinaryHunt,cannotScanCarried,followsAfterDrop,wrong,oneCredit,reset},diagnostics};
  },ENTITIES.findIndex(e=>e.profile==='pale'));
  for(const [key,passed] of Object.entries(result.checks))assert.equal(passed,true,key+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: real study spool roll and settled evidence, not player motion, tool gates and replay',result.checks);
}finally{await browser.close();}
