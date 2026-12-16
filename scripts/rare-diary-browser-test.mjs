import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));await p.waitForFunction(()=>window.projectPhantom);
  await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
  const result=await p.evaluate(()=>{
    // Controlled behavior fixture, not an ordinary live case: fix the rare
    // draw and starting geometry so each genuine runtime mechanic is tractable.
    const g=projectPhantom,s=g.session,a=g.ghostAI;g.stop();
    const start=(profile,gx,gz,px,pz)=>{
      a.setProfile(profile);a.reset();s.rareDiary.start(profile,()=>0);
      a.group.position.set(gx,0,gz);g.camera.position.set(px,1.65,pz);
      a.hasLineOfSight=()=>false;a.setState('patrol');
    };
    start('wraith',0,3.9,0,4.1);
    // Exercise the real game drop handler; the fixture only grants a slot.
    s.addEquipment('motion-sensor');s.dropSelected();a.update(.05);
    const landing=(s.rareDiary.witnessed&1)!==0;
    const stillHidden=s.rareDiary.descriptions('wraith').every(value=>!value);
    g.camera.position.set(0,1.65,4.4);a.group.position.set(-2,0,2);
    a.setState('patrol');a.hear(g.camera.position,5,'footstep');
    for(let i=0;i<24;i++)a.update(.05);
    const quiet=(s.rareDiary.witnessed&2)!==0;
    s.finish('wrong');
    const persisted=JSON.parse(localStorage.getItem('phantom-diary-observed-v1'))?.wraith===3;
    s.phase='playing';
    start('echo',0,3.9,-2,2);
    a.hear(g.camera.position,5,'footstep');
    for(let i=0;i<15;i++)a.update(.05);
    const repeat=(s.rareDiary.witnessed&1)!==0;
    a.group.position.set(0,0,3.9);g.camera.position.set(0,1.65,3);
    a.lastKnownPosition=a.group.position.clone();a.setState('hunt');a.setState('search');
    for(let i=0;i<110;i++)a.update(.05);
    const second=(s.rareDiary.witnessed&2)!==0;
    return {landing,quiet,repeat,second,stillHidden,persisted,scannerUntouched:s.found.size===0,invisible:!a.group.visible};
  });
  assert.deepEqual(result,{landing:true,quiet:true,repeat:true,second:true,stillHidden:true,persisted:true,scannerUntouched:true,invisible:true});
  console.log('PASS: Wraith and Echo observed rare behaviors, deferred unlock, save, no false evidence and hunt-only visibility');
}finally{await b.close();}
