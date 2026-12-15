import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';

// Controlled regression: keep normal Ashen updates and the real kitchen fixture,
// but place a visible player inside the preexisting detection range on frame one.
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true});
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();
  await page.locator('#begin-case').tap();
  const result=await page.evaluate(id=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.ashenFixture;
    g.stop();
    const setup=()=>{
      s.activity.clear();f.reset();s.setEntity(id);a.reset();
      g.camera.position.copy(a.group.position).add({x:.36,y:1.65,z:1.5});
      const canSee=a.hasLineOfSight(g.camera.position);
      a.entryGraceTime=5.5;a.stateTime=a.tuning.manifestDelay;
      a.update(.05);
      return canSee;
    };
    const canSee=setup();
    a.hear(g.camera.position,8);
    let trace=null,firstHunt=null;
    for(let i=1;i<=150;i++){
      a.update(.05);
      if(trace===null&&f.recordId!==null)trace=i*.05;
      if(a.state==='hunt'){firstHunt=i*.05;break;}
    }
    const traceCount=s.activity.records.filter(x=>x.key==='scorch').length;
    // Force a later qualified encounter to isolate the first-hunt rule.
    a.setState('patrol');a.group.position.copy(a.waypoints[0]);a.update(.05);
    const laterHunt=a.state==='hunt';
    setup();
    const realEmit=s.emitFixtureActivity;
    s.emitFixtureActivity=()=>null;
    let fallbackHunt=null;
    for(let i=1;i<=150;i++){
      a.update(.05);
      if(a.state==='hunt'){fallbackHunt=i*.05;break;}
    }
    s.emitFixtureActivity=realEmit;
    return {canSee,trace,firstHunt,traceCount,laterHunt,fallbackHunt};
  },ENTITIES.findIndex(e=>e.profile==='ashen'));
  assert.equal(result.canSee,true,'the opening player is in genuine sight');
  assert.ok(result.trace!==null&&result.firstHunt!==null&&result.firstHunt-result.trace>=3,
    'the real fixture forms with time to investigate before the first hunt: '+JSON.stringify(result));
  assert.equal(result.traceCount,1);
  assert.equal(result.laterHunt,true,'later hunts need no new setup');
  assert.ok(result.fallbackHunt>=5&&result.fallbackHunt<=6.2,'a missing fixture never means endless safety');
  console.log('PASS: Ashen opening, latest possible hunt if the fixture fails, and later hunt eligibility',result);
} finally {await browser.close();}
