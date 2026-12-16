import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES,rollGhostCase } from '../src/investigation/CaseFiles.js';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await p.addInitScript(()=>localStorage.setItem("project-phantom-profile-v1",JSON.stringify({xp:460,credits:0})));
  await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));await p.waitForFunction(()=>window.projectPhantom);
  await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
  const result=await p.evaluate(({knocker,ghostCase,marrow})=>{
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
    const invisible=!a.group.visible;
    start('revenant',0,3.9,-4.5,3.9);
    a.hasLineOfSight=()=>true;
    a.setState('hunt');
    g.flashlight.visible=true;
    g.camera.lookAt(a.group.position.clone().setY(1.35));
    for(let i=0;i<20;i++)a.update(.04);
    const steadyLight=(s.rareDiary.witnessed&2)!==0&&a.state==='search'&&!a.group.visible;
    g.flashlight.visible=false;
    // Use the genuine closet entry and real bounding geometry. The fixture
    // seeds the last sighting at the threshold without placing the ghost inside.
    const closet=g.house.closets[0];
    const approach=closet.group.localToWorld(g.camera.position.clone().set(0,0,.65));
    const [x0,x1,z0,z1]=closet.safeBounds;
    a.setState('hunt');
    a.lastKnownPosition=approach.clone();
    a.group.position.copy(approach);
    a.hasLineOfSight=()=>false;
    g.camera.position.set((x0+x1)/2,1.65,(z0+z1)/2);
    g.updateShelter();
    for(let i=0;i<48;i++)a.update(.04);
    const closetInspection=(s.rareDiary.witnessed&1)!==0&&a.state==='search';
    const shelterIntact=g.isHiding&&!closet.contains(a.group.position,.10)&&!a.group.visible;
    g.isHiding=false;
    start('pilgrim',0,3.8,0,4);
    const goal=a.waypoints[0], block=[goal.x-.12,goal.x+.12,goal.z-.12,goal.z+.12];
    g.controls.colliders.push(block);
    for(let i=0;i<21;i++)a.update(.04);
    const detour=(s.rareDiary.witnessed&1)!==0&&a.waypoint===1&&a.state==='patrol';
    g.controls.colliders.pop();
    a.waypoint=5;a.group.position.copy(a.waypoints[5]);a.update(.04);
    const heelMark=(s.rareDiary.witnessed&2)!==0&&a.pilgrimStop>1&&!a.group.visible;
    const scannerUntouched=s.found.size===0;
    const trace=s.knockerTrace;
    start('knocker',3.4,-.6,trace.anchor.x,trace.anchor.z+1.05);
    s.entityIndex=knocker;s.ghostCase=ghostCase;
    trace.reset();s.activity.clear();
    const knocks=[];
    const strike=s.knockerStrike.bind(s);
    s.knockerStrike=beat=>{knocks.push(beat);strike(beat);};
    a.group.position.copy(trace.anchor).z+=.7;
    s.emitKnockerCall(a.group.position);
    s.update(.18);
    const early=!s.replyToKnocker()&&(s.rareDiary.witnessed&1)!==0&&trace.recordId===null;
    for(let i=0;i<18;i++)s.update(.05);
    const slower=knocks.join(',')==='0,0,1'&&!trace.exchange.canReply();
    for(let i=0;i<9;i++)s.update(.05);
    const reply=s.replyToKnocker();
    const singleRecord=s.activity.records.filter(r=>r.reason==='frame-reply').length;
    for(let i=0;i<14;i++)s.update(.05);
    const far=reply&&(s.rareDiary.witnessed&2)!==0&&singleRecord===1&&s.activity.records.length===1&&trace.rareTail===null;
    const anyClear=()=>{
      for(let z=-12;z<5;z+=.2)for(let x=-6;x<6;x+=.2)
        if(!a.isBlocked(x,z)&&a.navigator.clearSegment({x,z},{x,z:z+3.1})&&z+3.1<5.9)return {x,z};
      throw new Error('No clear approach lane');
    };
    start('lurker',0,3.9,0,4.5);
    const lane=anyClear();
    a.group.position.set(lane.x,0,lane.z);
    g.camera.position.set(lane.x,1.65,lane.z+3.1);
    g.camera.rotation.set(0,1.1,0);a.hasLineOfSight=()=>true;
    a.update(.05);const before=a.group.position.clone();
    for(let i=0;i<8;i++)a.update(.05);
    const burst=(s.rareDiary.witnessed&1)!==0&&a.group.position.distanceTo(before)>.25&&a.state==='patrol'&&!a.group.visible;
    g.camera.position.set(0,1.65,4.4); g.camera.rotation.set(0,0,0);
    a.group.position.set(0,0,2.9);a.lurkerBurst=0;g.flashlight.visible=true;a.update(.05);
    const realRetreat=a.lurkerRetreat;
    if(realRetreat)a.group.position.copy(realRetreat);
    g.camera.position.copy(a.group.position).setY(1.65);g.camera.position.z+=.75;
    g.flashlight.visible=false;a.update(.05);
    const still=a.group.position.clone();a.update(.05);
    const hold=!!realRetreat&&(s.rareDiary.witnessed&2)!==0&&a.lurkerHold>1&&a.group.position.distanceTo(still)<.001&&!a.group.visible;
    s.activity.clear();s.setEntity(marrow);
    start('marrow',0,3.7,0,5.25);a.setState('hunt');
    g.camera.position.set(-3.3,1.65,3.7);
    a.hasLineOfSight=()=>true;a.update(.04);
    a.hasLineOfSight=()=>false;for(let i=0;i<6;i++)a.update(.04);
    a.hasLineOfSight=()=>true;a.update(.04);
    const earlyClicks=(s.rareDiary.witnessed&1)!==0&&a.marrowCadence.phase==='tell'&&a.marrowCadence.age<.10;
    a.group.position.set(0,0,3.7);
    // Physical obstruction fixture: a closed aisle, but a controlled clear
    // upper sightline. No movement is stubbed; route and collision are real.
    const boxes=[[-.65,.65,3.10,3.17],[-.65,.65,4.23,4.30],[-.65,-.58,3.1,4.30],[.58,.65,3.1,4.30]];
    g.controls.colliders.push(...boxes);
    a.path=[];a.pathTarget=null;a.pathTimer=0;
    a.marrowCadence.enter('burst');
    for(let i=0;i<8;i++)a.update(.04);
    const stalledLunge=(s.rareDiary.witnessed&2)!==0&&a.marrowCadence.phase==='recover'&&a.marrowCadence.recoverExtra>.60;
    g.controls.colliders.splice(-boxes.length);
    return {landing,quiet,repeat,second,stillHidden,persisted,scannerUntouched,invisible,steadyLight,closetInspection,shelterIntact,detour,heelMark,early,slower,far,burst,hold,earlyClicks,stalledLunge};
  },{knocker:ENTITIES.findIndex(e=>e.profile==='knocker'),ghostCase:rollGhostCase(ENTITIES.find(e=>e.profile==='knocker')),marrow:ENTITIES.findIndex(e=>e.profile==='marrow')});
  assert.deepEqual(result,{landing:true,quiet:true,repeat:true,second:true,stillHidden:true,persisted:true,scannerUntouched:true,invisible:true,steadyLight:true,closetInspection:true,shelterIntact:true,detour:true,heelMark:true,early:true,slower:true,far:true,burst:true,hold:true,earlyClicks:true,stalledLunge:true});
  console.log('PASS: 14 observed rare behaviors across seven ghosts, deferred unlock, save, no false evidence and hunt-only visibility');
}finally{await b.close();}
