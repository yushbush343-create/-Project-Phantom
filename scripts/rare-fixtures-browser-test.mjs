import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ENTITIES } from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  const results=await page.evaluate(({seamstress,ashen,drowned,bellman,hush,drifter,fever,wailer})=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI;
    g.stop();
    // Controlled positions and rare draw; real trace methods, real prop interaction
    // and actual light/cloth updates. Neither path credits the scanner directly.
    s.setEntity(seamstress);s.rareDiary.start('seamstress',()=>0);
    a.reset();a.setState('patrol');
    const t=s.sewingThread, anchor=t.refreshAnchor().clone();
    g.camera.position.set(anchor.x-1.79,1.65,anchor.z+.24);
    g.camera.lookAt(anchor);
    const record=s.emitThreadActivity(anchor.clone().setX(anchor.x-.35),.6);
    for(let i=0;i<27;i++)s.update(.05);
    const slack=!!record&&(s.rareDiary.witnessed&1)!==0&&t.recoil>0&&t.panels[0].rotation.z>-.04;
    const prop=g.looseProps.props.find(p=>p.mesh===t.object);
    const detached=g.looseProps.interact(prop)==='HANGING KNOCKED DOWN';
    for(let i=0;i<20;i++){g.looseProps.update(.04);s.update(.04);}
    const release=detached&&(s.rareDiary.witnessed&2)!==0&&t.released===true&&Math.abs(t.panels[0].rotation.z)<.001;
    const retained=t.recordId===record?.id&&s.activity.records.filter(r=>r.key==='thread').length===1;
    const remainsHidden=!a.group.visible;
    s.activity.clear();
    s.setEntity(ashen);s.rareDiary.start('ashen',()=>0);
    a.reset();a.setState('patrol');
    const f=s.ashenFixture, point=f.fixture.anchor.getWorldPosition(g.camera.position.clone());
    g.camera.position.set(point.x+1.49,1.65,point.z+.88);
    g.camera.lookAt(point);g.flashlight.visible=false;
    const scorch=s.emitFixtureActivity(point.clone().setZ(point.z+.6),.6);
    const samples=[];
    for(let i=0;i<57;i++){s.update(.05);if(i>=45)samples.push(f.light.intensity);}
    const blackout=(s.rareDiary.witnessed&1)!==0&&samples.filter(v=>v<f.normalIntensity*.05).length>=8;
    g.flashlight.visible=true;s.update(.05);
    const flare=f.light.intensity>f.normalIntensity*1.15;
    for(let i=0;i<18;i++)s.update(.05);
    const quiet=(s.rareDiary.witnessed&2)!==0&&f.light.intensity===f.normalIntensity;
    const soot=!!scorch&&f.recordId===scorch.id&&f.fixture.stain.visible&&s.activity.records.filter(r=>r.key==='scorch').length===1;
    s.activity.clear();s.setEntity(drowned);s.rareDiary.start('drowned',()=>0);
    a.reset();a.setState('patrol');
    const wet=s.washerCold.refreshAnchor().clone();
    g.camera.position.set(wet.x+.55,1.65,wet.z+.65);
    const cold=s.emitWasherCondensation(wet.clone().setZ(wet.z+.5));
    s.followDrownedPatrol(wet.clone().setY(0).setZ(wet.z+.65));
    s.followDrownedPatrol(wet.clone().setY(0).setZ(wet.z+1.31));
    const trail=!!cold&&(s.rareDiary.witnessed&1)!==0&&s.drownedWetTrail.drops.filter(d=>d.mesh.visible).length>=2;
    s.drownedWetTrail.update(3.8);
    const dries=s.drownedWetTrail.drops.every(d=>!d.mesh.visible);
    g.camera.position.set(-3.8,1.65,-6.1);
    a.group.position.set(-3.8,0,-8.67);a.hasLineOfSight=()=>true;
    a.setState('hunt');
    for(let i=0;i<15;i++)a.update(.035);
    const stumble=(s.rareDiary.witnessed&2)!==0&&a.drownedStumble>0&&a.group.position.z>-8.4&&a.group.visible;
    s.activity.clear();s.setEntity(bellman);s.rareDiary.start('bellman',()=>0);
    a.reset();a.setState('patrol');
    const bell=s.bellChime, at=bell.refreshAnchor().clone();
    g.camera.position.set(at.x,1.65,at.z-1.05);
    const motifs=[];
    const realPlay=s.playCaretakerChime.bind(s);
    s.playCaretakerChime=(point,motif)=>{motifs.push([point.clone(),motif]);return realPlay(point,motif);};
    s.emitBellmanChime(at.clone().setZ(at.z-.6));
    const realId=bell.recordId;
    const wasRinging=bell.vibration>0;
    s.activeTool='spirit-box';s.scan();
    const quietBell=wasRinging&&(s.rareDiary.witnessed&2)!==0&&bell.vibration===0&&bell.cutRing===null&&s.found.size===0;
    g.camera.position.set(2.8*1.2,1.65,0);
    for(let i=0;i<40;i++)s.update(.05);
    const reversed=motifs.length===2&&motifs[0][1]===true&&motifs[1][1]==='reverse'&&
      motifs[1][0].distanceTo(at)>3&&(s.rareDiary.witnessed&1)!==0&&bell.recordId===realId&&
      s.activity.records.filter(r=>r.reason==='caretaker-chime').length===1;
    s.activity.clear();s.progression.runPurchases=['rf-detector'];s.setEntity(hush);s.rareDiary.start('hush',()=>0);
    a.reset();a.setState('patrol');
    const zone=s.hushZone, tag=zone.anchor;
    const near=tag.clone().setY(1.65),far=near.clone();
    let exit=null;
    for(let i=0;i<16&&!exit;i++){
      const angle=i*Math.PI/8,dx=Math.cos(angle),dz=Math.sin(angle);
      near.set(tag.x+dx*.8,1.65,tag.z+dz*.8);
      far.set(tag.x+dx*3.29,1.65,tag.z+dz*3.29);
      if(!a.isBlocked(near.x,near.z)&&!a.isBlocked(far.x,far.z)&&zone.sightline.clear(near,tag))exit=far.clone();
    }
    if(!exit)throw new Error('No clear Hush exit in the fixture');
    g.camera.position.copy(near);
    s.emitHushMovement(near.clone().setY(0));s.update(.05);
    const hadZone=zone.underHush;
    let heard=0;const originalHear=a.hear.bind(a);
    a.hear=(...args)=>{heard++;return originalHear(...args);};
    g.emitNoise(g.camera.position,5,'footstep');
    const swallowed=hadZone&&(s.rareDiary.witnessed&1)!==0&&heard===0;
    g.emitNoise(g.camera.position,5,'footstep');
    const onlyOne=heard===1;
    g.camera.position.copy(exit);
    s.update(.05);
    const trailing=(s.rareDiary.witnessed&2)!==0&&zone.afterHush>0&&!zone.underHush;
    for(let i=0;i<18;i++)s.update(.05);
    const clears=zone.afterHush===0&&s.activity.records.filter(r=>r.reason==='room-hush').length===1;
    const noFreeEvidence=s.found.size===0;
    s.activity.clear();s.setEntity(drifter);s.rareDiary.start('drifter',()=>0);
    a.reset();a.hasLineOfSight=()=>false;a.setState('patrol');
    g.camera.position.set(1.5,1.65,1.75);
    a.group.position.copy(a.waypoints[0]);
    s.emitRoomDeparture(a.group.position);
    s.addEquipment('motion-sensor');s.dropSelected();
    const targetedAnotherRoom=!!a.driftDiversion&&a.waypoints[a.waypoint].x>3.4;
    for(let i=0;i<134&&a.driftDiversion;i++){a.update(.05);s.update(.05);}
    const movedRooms=targetedAnotherRoom&&(s.rareDiary.witnessed&1)!==0&&a.group.position.x>3.4&&!a.group.visible;
    const coldTrace=s.activity.records.find(r=>r.reason==='room-departure');
    const living=s.driftCold.panes.living.getWorldPosition(g.camera.position.clone());
    g.camera.position.set(living.x,1.65,living.z+.85);
    // Stage an already filed scanner reading and let subsequent real room
    // transitions trigger the rare re-fog. The existing record is untouched.
    if(coldTrace){coldTrace.consumed=true;s.found.add('cold');}
    s.emitRoomDeparture(a.waypoints[0]);s.emitRoomDeparture(a.waypoints[2]);
    s.driftCold.update(.32);
    const refog=!!coldTrace&&(s.rareDiary.witnessed&2)!==0&&
      s.driftCold.recondense>0&&s.driftCold.active.material.opacity<.65&&
      s.activity.records.filter(r=>r.reason==='room-departure').length===1;
    s.activity.clear();s.found.clear();s.setEntity(fever);s.rareDiary.start('fever',()=>0);
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    s.feverPulse.reset();
    g.camera.position.set(.38,1.65,2.45);
    g.lastMovementDistance=.03;
    for(let i=0;i<110;i++){a.update(.05);s.update(.05);}
    const pulse=s.feverPulse, pulseId=pulse.recordId;
    s.activeTool='uv-light';
    const clatter=[];
    const logScrape=s.scrapeAt.bind(s);
    s.scrapeAt=(position,kind)=>{if(kind==='rattle')clatter.push(pulse.age);logScrape(position,kind);};
    s.scan();
    const triggered=(s.rareDiary.witnessed&1)!==0&&pulse.scanBurst>.9;
    a.setState('patrol');a.group.position.copy(a.waypoints[0]);
    for(let i=0;i<18;i++)s.update(.05);
    const fast=triggered&&clatter.slice(2).some((time,i,array)=>i&&time-array[i-1]<.30);
    g.lastMovementDistance=0;
    for(let i=0;i<34;i++)s.update(.05);
    const quietReset=(s.rareDiary.witnessed&2)!==0&&pulse.heat<.17&&pulse.calmHold>0&&pulse.ring.visible&&pulse.recordId===pulseId;
    const feverNoCredit=s.found.size===0&&s.activity.records.filter(r=>r.reason==='saucer-resonance').length===1;
    s.activity.clear();s.progression.runPurchases=['residue-sampler'];s.setEntity(wailer);s.rareDiary.start('wailer',()=>0);
    a.reset();a.setState('patrol');a.wailOpeningTime=.33;
    const traceW=s.wailResidue, patch=traceW.refreshAnchor().clone();
    g.camera.position.set(patch.x,1.65,patch.z-1.15);
    const seenW=[], normalW=s.playFoyerWail.bind(s);
    s.playFoyerWail=(point,answer)=>{seenW.push([point.clone(),answer]);normalW(point,answer);};
    s.emitWailMovement(patch.clone().setZ(patch.z-.48));
    const originalStain=traceW.recordId;
    s.activeTool='spirit-box';s.scan();
    const delay=!!originalStain&&(s.rareDiary.witnessed&2)!==0&&a.wailOpeningTime>3.60;
    for(let i=0;i<29;i++)s.update(.05);
    s.emitWailMovement(patch.clone().setZ(patch.z-1.98));
    const movingCry=(s.rareDiary.witnessed&1)!==0&&seenW.length===2&&seenW[1][1]===true&&
      seenW[1][0].distanceTo(seenW[0][0])>1.25&&s.activity.records.filter(r=>r.reason==='wail-stain').length===1&&
      traceW.recordId===originalStain&&!a.group.visible;
    return {slack,release,retained,remainsHidden,blackout,flare,quiet,soot,trail,dries,stumble,quietBell,reversed,swallowed,onlyOne,trailing,clears,movedRooms,refog,fast,quietReset,feverNoCredit,delay,movingCry,noFreeEvidence};
  },Object.fromEntries(['seamstress','ashen','drowned','bellman','hush','drifter','fever','wailer'].map(key=>[key,ENTITIES.findIndex(e=>e.profile===key)])));
  assert.deepEqual(results,{slack:true,release:true,retained:true,remainsHidden:true,blackout:true,flare:true,quiet:true,soot:true,trail:true,dries:true,stumble:true,quietBell:true,reversed:true,swallowed:true,onlyOne:true,trailing:true,clears:true,movedRooms:true,refog:true,fast:true,quietReset:true,feverNoCredit:true,delay:true,movingCry:true,noFreeEvidence:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: 16 rare fixture and room-behavior paths, retained physical evidence, no automatic credit');
}finally{await browser.close();}
