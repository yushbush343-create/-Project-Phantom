import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.BELLMAN_TEST_PORT||5174));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  // Controlled regression, separate from the ordinary touch case.
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI, bell=s.bellChime;
    g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();
    g.camera.position.set(0,1.65,4.7);
    const chimes=[], play=s.playCaretakerChime.bind(s);
    s.playCaretakerChime=(at,real)=>{chimes.push([real,at.clone()]);play(at,real);};
    a.hasLineOfSight=()=>true;
    a.entryGraceTime=5.6;a.stateTime=18.1;
    g.camera.position.set(-2.15,1.65,4.60);
    a.update(.05);
    for(let n=0;n<25;n++){a.update(.05);s.update(.05);}
    const firstChimeBeforeHunt=a.state==='patrol' && bell.recordId!==null && chimes.some(([real])=>real);
    for(let n=0;n<120 && a.state!=='hunt';n++){a.update(.05);s.update(.05);}
    const ordinaryHunt=a.state==='hunt';
    a.hasLineOfSight=()=>false;
    a.setState('patrol');
    const step=()=>{a.update(.05);s.update(.05);};
    let quivered=false;
    for(let n=0;n<510;n++){step();quivered ||= Math.abs(bell.cap.rotation.z)>.002;}
    const record=s.activity.records.find(r=>r.key==='resonance');
    const allRealAtBell=chimes.filter(([real])=>real).every(([,at])=>at.distanceTo(bell.anchor)<.01);
    const fake=chimes.find(([real])=>!real)?.[1];
    const distinctFake=!!fake && fake.distanceTo(bell.anchor)>3;
    const repeated=chimes.filter(([real])=>real).length>=2;
    const passiveInvisible=!a.group.visible;
    const shift=.10, original=bell.refreshAnchor().clone();
    bell.cap.parent.position.x+=shift;
    const follows=bell.refreshAnchor().x>original.x+.07;
    bell.cap.parent.position.x-=shift;
    const at=bell.refreshAnchor().clone();
    g.camera.position.set(at.x,1.65,at.z+1.45);
    s.activeTool='emf-reader';s.scan();
    const wall=!!record&&!record.consumed;
    g.camera.position.set(fake?.x||3,1.65,fake?.z||0);s.scan();
    const noFakeCredit=!!record&&!record.consumed;
    g.camera.position.set(at.x,1.65,at.z-1.05);
    s.activeTool='thermometer';s.scan();
    const wrongTool=!!record&&!record.consumed;
    s.activeTool='emf-reader';s.scan();s.scan();
    const confirmed=!!record&&record.consumed&&s.found.has('resonance')&&s.activity.records.filter(r=>r.key==='resonance').length===1;
    a.setState('hunt');a.update(.05);
    const visibleInHunt=a.group.visible;
    a.setState('cooldown');a.update(.05);
    const hiddenInCooldown=!a.group.visible;
    s.finish('wrong');s.reset();
    const reset=!s.found.size&&!s.activity.records.length&&bell.recordId===null&&bell.cap.rotation.z===0&&bell.decoy===0;
    return {firstChimeBeforeHunt, ordinaryHunt, quivered, allRealAtBell, distinctFake, repeated, passiveInvisible, follows, wall, noFakeCredit,
      wrongTool, confirmed, visibleInHunt, hiddenInCooldown, reset};
  },ENTITIES.findIndex(e=>e.profile==='bellman'));
  for(const [key,passed] of Object.entries(result))assert.equal(passed,true,key+': '+JSON.stringify(result));
  // Render actual synthesized audio without relying on host speakers.
  const sound=await page.evaluate(async ()=>{
    const g=projectPhantom,s=g.session;
    const facing=g.controls.yaw, audio=s.audio, muted=s.muted;
    g.controls.yaw=0;s.muted=false;
    const render=async real=>{
      const context=new OfflineAudioContext(2,48000,48000);
      s.audio={master:context.destination,context:{
        state:'running', currentTime:0,
        createStereoPanner:context.createStereoPanner.bind(context),
        createOscillator:context.createOscillator.bind(context),
        createGain:context.createGain.bind(context)
      }};
      s.playCaretakerChime(g.camera.position.clone().add({x:-2,y:0,z:0}),real);
      return context.startRendering();
    };
    try {
      const real=await render(true), fake=await render(false), reverse=await render("reverse");
      const rms=(buffer,channel,t)=>{
        const values=buffer.getChannelData(channel);
        const slice=values.subarray(Math.floor(t*48000),Math.floor((t+.05)*48000));
        return Math.sqrt(slice.reduce((sum,x)=>sum+x*x,0)/slice.length);
      };
      return {realStart:rms(real,0,.04), realMiddle:rms(real,0,.26), realLate:rms(real,0,.59),
        fakeStart:rms(fake,0,.04), fakeLate:rms(fake,0,.59), reverseLate:rms(reverse,0,.74), right:rms(real,1,.04)};
    }finally{s.audio=audio;s.muted=muted;g.controls.yaw=facing;}
  });
  assert.ok(sound.realStart>.0002&&sound.realMiddle>.0002&&sound.realLate>.0002,'all three real strikes render');
  assert.ok(sound.fakeStart>.0002&&sound.fakeLate<.00001,'decoy audio has no later strikes');
  assert.ok(sound.reverseLate>.0002&&sound.fakeLate<.00001,'the reversed rare decoy renders a distinct late strike');
  assert.ok(sound.right < sound.realStart*.5,'left-of-player bell pans to the left');
  assert.deepEqual(errors,[]);
  console.log('PASS: live patrol chimes, decoy, anchored resonance, tool/occlusion, hunt visibility and reset',result);
}finally{await browser.close();}
