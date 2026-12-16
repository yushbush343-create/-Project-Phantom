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
  // Controlled fixture; cold evidence must still originate from a real
  // movement update. Do not use these positions to guide the live route.
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.stop();s.setEntity(index);a.reset();
    g.camera.position.set(0,1.65,3.7);
    a.setState('patrol');
    const realSight=a.hasLineOfSight.bind(a);
    a.hasLineOfSight=()=>false;
    const initial=a.group.position.clone();
    for(let n=0;n<180;n++){a.update(.05);s.washerCold.update(.05);}
    const moved=a.group.position.distanceTo(initial)>.4;
    const r=s.activity.records.find(v=>v.key==='cold');
    const recorded=!!r&&s.washerCold.recordId===r.id && !s.coldSpot.pane.visible && s.washerCold.pane.visible;
    const rest=g.house.wing.washerCondensation.parent.position.clone();
    const anchor=s.washerCold.anchor.clone();
    g.house.wing.washerCondensation.parent.position.x+=.06;
    const anchorFollows=s.washerCold.refreshAnchor().distanceTo(anchor)>.03;
    g.house.wing.washerCondensation.parent.position.copy(rest);
    s.washerCold.refreshAnchor();
    const p=s.washerCold.anchor;
    g.camera.position.set(p.x,1.65,p.z+3.2);
    s.activeTool='thermometer';s.scan();
    const tooFar=!!r&&!r.consumed;
    g.camera.position.set(p.x,1.65,p.z-1.65);
    s.scan();
    const wall=!!r&&!r.consumed&&!s.found.has("cold");
    g.camera.position.set(p.x,1.65,p.z+.95);
    s.activeTool='uv-light';s.scan();
    const wrong=!!r&&!r.consumed;
    s.activeTool='thermometer';s.scan();s.scan();
    const confirmed=!!r&&r.consumed&&s.found.has('cold')&&s.activity.records.filter(r=>r.key==='cold').length===1;
    const passive=!a.group.visible;
    a.hasLineOfSight=()=>true;
    g.camera.position.set(-2,1.65,-11);a.group.position.set(-2,0,-10);
    const restore=a.moveToward.bind(a);
    a.moveToward=()=>false;
    for(let i=0;i<35;i++)a.update(.05);
    const readableOpening=a.state!=='hunt';
    for(let i=0;i<85;i++)a.update(.05);
    const ordinaryHunt=a.state==='hunt';
    a.moveToward=restore;
    const realMove=a.moveToward.bind(a), speeds=[];
    a.moveToward=(_p,speed)=>{speeds.push(speed);return false;};
    a.group.position.set(-2,0,-10);g.camera.position.set(-2,1.65,-11);
    a.update(.05);
    a.group.position.set(0,0,2);g.camera.position.set(0,1.65,3);
    a.update(.05);
    const dampSpeed=speeds[0]>speeds[1]&&Math.abs(speeds[0]-speeds[1]-.29)<1e-6&&a.group.visible;
    a.moveToward=realMove;a.hasLineOfSight=realSight;
    s.finish('wrong');s.reset();
    const reset=!s.found.size&&!s.activity.records.length&&!s.washerCold.pane.visible;
    return {moved,recorded,anchorFollows,tooFar,wall,wrong,confirmed,passive,readableOpening,ordinaryHunt,dampSpeed,reset};
  },ENTITIES.findIndex(e=>e.profile==='drowned'));
  for(const [key,passed] of Object.entries(result))assert.equal(passed,true,key+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: real laundry trace, anchored condensation, tools/range, damp hunt boost, visibility and reset',result);
}finally{await browser.close();}
