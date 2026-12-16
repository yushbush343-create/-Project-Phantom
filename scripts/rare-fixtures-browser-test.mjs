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
  const results=await page.evaluate(({seamstress,ashen,drowned,bellman,hush,drifter,fever,wailer,lantern,pale,grave,usher,rattler,collector})=>{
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
    s.activity.clear();s.setEntity(lantern);s.rareDiary.start('lantern',()=>0);
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    g.camera.position.set(2.61,1.65,.32);g.flashlight.visible=false;
    const lamp=s.lanternLamp;
    for(let i=0;i<60&&(!lamp.selected||lamp.age<.28);i++){a.update(.05);s.update(.05);}
    g.camera.lookAt(lamp.refreshAnchor());g.flashlight.visible=true;
    for(let i=0;i<15&&lamp.recordId===null;i++){a.update(.05);s.update(.05);}
    const heldAt=a.group.position.clone();a.update(.10);
    const lanternHold=lamp.steady>=.65&&a.lanternRareHold>0&&(s.rareDiary.witnessed&2)!==0&&heldAt.distanceTo(a.group.position)<.001&&!a.group.visible;
    const firstId=lamp.recordId,alternate=lamp.lamps.find(i=>i!==lamp.selected);
    const lampPoint=alternate.anchor.getWorldPosition(g.camera.position.clone());
    g.camera.position.set(lampPoint.x+1.05,1.65,lampPoint.z+.88);
    s.emitLanternMovement(g.camera.position.clone().setY(0));
    const spike=alternate.material.emissiveIntensity>alternate.base;
    for(let i=0;i<6;i++)s.update(.05);
    const dim=alternate.material.emissiveIntensity<alternate.base*.3;
    for(let i=0;i<16;i++)s.update(.05);
    const distinctLamp=(s.rareDiary.witnessed&1)!==0&&lamp.secondary===alternate&&spike&&dim&&
      Math.abs(alternate.material.emissiveIntensity-alternate.base)<1e-6&&lamp.recordId===firstId&&
      s.activity.records.filter(r=>r.reason==='lamp-dim').length===1;
    if(!distinctLamp)throw new Error(JSON.stringify({selectedFloor:lamp.selected===lamp.lamps[0],rare:s.rareDiary.witnessed,secondary:lamp.secondary===alternate,spike,dim,brightness:alternate.material.emissiveIntensity,base:alternate.base,realRecords:s.activity.records.filter(r=>r.reason==='lamp-dim').length,at:lampPoint.toArray(),player:g.camera.position.toArray(),visible:lamp.sightline.clear(g.camera.position,lampPoint)}));
    s.activity.clear();s.setEntity(pale);s.rareDiary.start('pale',()=>0);
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    g.looseProps.reset();
    g.camera.position.set(5.5,1.65,1.85);
    const toy=s.paleSpool, original=toy.refreshAnchor().clone();
    for(let i=0;i<120&&toy.recordId===null;i++){g.elapsed+=.05;g.looseProps.update(.05);a.update(.05);s.update(.05);}
    const toyId=toy.recordId, first=toy.refreshAnchor().clone();
    const turns=!!toyId&&(s.rareDiary.witnessed&1)!==0&&Math.abs(first.z-original.z)>.12&&
      !g.looseProps.jobs.has(toy.prop);
    g.camera.position.set(first.x,1.65,first.z-1.15);
    g.camera.lookAt(first);
    const heldToy=g.looseProps.interact(toy.prop).includes('CARRYING');
    const placedToy=g.looseProps.drop(), placedAnchor=toy.refreshAnchor().clone();
    for(let i=0;i<59;i++){g.elapsed+=.05;g.looseProps.update(.05);s.update(.05);}
    const rolledAgain=heldToy&&placedToy&&(s.rareDiary.witnessed&2)!==0&&
      toy.refreshAnchor().distanceTo(placedAnchor)>.10&&toy.recordId===toyId&&
      s.activity.records.filter(r=>r.key==='displaced').length===1;
    if(!turns||!rolledAgain)throw new Error(JSON.stringify({turns,rolledAgain,witnessed:s.rareDiary.witnessed,heldToy,placedToy,first:first.toArray(),original:original.toArray(),placedAnchor:placedAnchor.toArray(),last:toy.refreshAnchor().toArray(),state:a.state,ghost:a.group.position.toArray(),id:toyId}));
    s.activity.clear();s.setEntity(grave);s.rareDiary.start('grave',()=>0);
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    g.camera.position.set(0,1.65,5.48);g.lastMovementDistance=0;
    const graveTrace=s.graveTrail;
    for(let i=0;i<170&&graveTrace.recordId===null;i++){a.update(.05);s.update(.05);}
    const graveId=graveTrace.recordId, cross=graveTrace.anchor.clone();
    g.camera.position.set(cross.x,1.65,cross.z+.16);g.lastMovementDistance=.035;
    s.update(.05);
    const crossing=!!graveId&&(s.rareDiary.witnessed&1)!==0&&a.state==='investigate'&&
      a.noiseTarget?.distanceTo(cross)<.02;
    a.setState('patrol');
    s.addEquipment('motion-sensor');s.dropSelected();
    const authenticDrop=!!a.graveDetour;
    for(let i=0;i<66&&a.graveDetour;i++){a.update(.05);s.update(.05);}
    const skirts=authenticDrop&&(s.rareDiary.witnessed&2)!==0&&!a.group.visible&&
      s.activity.records.filter(r=>r.reason==='movement:trail').length===1&&graveTrace.recordId===graveId;
    s.activity.clear();s.setEntity(usher);s.rareDiary.start('usher',()=>0);
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    const latch=s.usherLatches, firstLatch=latch.points[0], lastLatch=latch.points[1];
    g.camera.position.set(1.76,1.65,1.85);
    for(let i=0;i<170&&latch.next<1;i++){a.update(.05);s.update(.05);}
    g.camera.position.set(firstLatch.x,1.65,firstLatch.z+.36);s.update(.05);
    g.camera.position.set(firstLatch.x,1.65,firstLatch.z-.36);s.update(.05);
    const behind=(s.rareDiary.witnessed&1)!==0&&latch.reverseTime>0&&latch.next===1&&latch.recordId===null;
    for(let i=0;i<260&&latch.recordId===null;i++){a.update(.05);s.update(.05);}
    const latchId=latch.recordId;
    g.camera.position.set(lastLatch.x,1.65,lastLatch.z+3);s.update(.05);
    g.camera.position.set(lastLatch.x,1.65,lastLatch.z+1);
    const latchCues=[], audibleLatch=s.scrapeAt.bind(s);
    s.scrapeAt=(at,kind)=>{if(at.distanceTo(lastLatch)<.05&&kind==='threshold')latchCues.push(kind);audibleLatch(at,kind);};
    s.update(.05);
    const beganClack=latch.echoTime>0;
    for(let i=0;i<6;i++)s.update(.05);
    const reclack=!!latchId&&(s.rareDiary.witnessed&2)!==0&&beganClack&&latchCues.length===2&&
      latch.recordId===latchId&&s.activity.records.filter(r=>r.reason==='latch-follow').length===1;
    s.activity.clear();s.setEntity(rattler);s.rareDiary.start('rattler',()=>0);g.looseProps.reset();
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    g.camera.position.set(.9,1.65,3.6);
    const cascade=s.rattleCascade;
    let waitedForFirst=false;
    for(let i=0;i<150&&cascade.recordId===null;i++){
      g.elapsed+=.05;g.looseProps.update(.05);a.update(.05);s.update(.05);
      waitedForFirst ||= !!cascade.lastJob&&!g.looseProps.jobs.has(cascade.first);
    }
    const cascadeId=cascade.recordId;
    const late=!!cascadeId&&(s.rareDiary.witnessed&1)!==0&&waitedForFirst;
    const firstProp=cascade.first.mesh.getWorldPosition(g.camera.position.clone());
    g.camera.position.set(firstProp.x,1.65,firstProp.z+.56);
    a.group.position.set(cascade.anchor.x+.45,0,cascade.anchor.z+.33);
    g.elapsed+=1.0;
    const picked=g.looseProps.interact(cascade.first).includes('CARRYING');
    const pickupAnswer=picked&&(s.rareDiary.witnessed&2)!==0&&g.looseProps.jobs.has(cascade.second)&&
      cascade.recordId===cascadeId&&s.activity.records.filter(r=>r.key==='displaced').length===1;
    s.activity.clear();s.setEntity(collector);s.rareDiary.start('collector',()=>0);g.looseProps.reset();
    a.reset();a.setState('patrol');a.hasLineOfSight=()=>false;
    g.camera.position.set(.9,1.65,3.6);
    const pile=s.collectorPile;
    let photoFirst=false;
    for(let i=0;i<220&&pile.recordId===null;i++){
      g.elapsed+=.05;g.looseProps.update(.05);a.update(.05);s.update(.05);
      photoFirst ||= pile.settled[1]&&!pile.settled[0];
    }
    const pileId=pile.recordId, photograph=!!pileId&&photoFirst&&(s.rareDiary.witnessed&1)!==0;
    const item=pile.props[0], itemAt=item.mesh.getWorldPosition(pile.anchor.clone());
    const slot=g.camera.position.clone();
    let taking=false;
    for(const [dx,dz] of [[0,-.85],[-1.10,0],[.75,0],[0,1.05],[-.5,-.65],[.45,.55]]){
      slot.set(itemAt.x+dx,1.65,itemAt.z+dz);
      if(!g.looseProps.trace.clear(slot,itemAt))continue;
      g.camera.position.copy(slot);
      taking=g.looseProps.interact(item).includes('CARRYING');
      if(taking)break;
    }
    let placedItem=false;
    for(const [dx,dz] of [[-.65,0],[0,-.65],[.65,0],[0,.65]]){
      if(!taking)break;
      g.camera.lookAt(g.camera.position.clone().add({x:dx,y:-.60,z:dz}));
      if(g.looseProps.drop()){placedItem=true;break;}
    }
    const spot=item.mesh.getWorldPosition(pile.anchor.clone());
    a.group.position.copy(spot).setY(0);a.group.position.z+=.35;
    for(let i=0;i<35;i++){g.elapsed+=.05;g.looseProps.update(.05);s.emitTrailMovement(a.group.position);s.update(.05);}
    const regrouped=taking&&placedItem&&(s.rareDiary.witnessed&2)!==0&&pile.recordId===pileId&&
      s.activity.records.filter(r=>r.reason==='keepsake-uv').length===1&&
      (g.looseProps.jobs.has(item)||item.mesh.getWorldPosition(pile.anchor.clone()).distanceTo(itemAt)<.15);
    if(!photograph||!regrouped)throw new Error(JSON.stringify({photograph,regrouped,taking,placedItem,photoFirst,pileId,witnessed:s.rareDiary.witnessed,spot:spot.toArray(),itemAt:itemAt.toArray(),state:a.state,replaced:pile.replacedProp}));
    return {slack,release,retained,remainsHidden,blackout,flare,quiet,soot,trail,dries,stumble,quietBell,reversed,swallowed,onlyOne,trailing,clears,movedRooms,refog,fast,quietReset,feverNoCredit,delay,movingCry,lanternHold,distinctLamp,turns,rolledAgain,crossing,skirts,behind,reclack,late,pickupAnswer,photograph,regrouped,noFreeEvidence};
  },Object.fromEntries(['seamstress','ashen','drowned','bellman','hush','drifter','fever','wailer','lantern','pale','grave','usher','rattler','collector'].map(key=>[key,ENTITIES.findIndex(e=>e.profile===key)])));
  assert.deepEqual(results,{slack:true,release:true,retained:true,remainsHidden:true,blackout:true,flare:true,quiet:true,soot:true,trail:true,dries:true,stumble:true,quietBell:true,reversed:true,swallowed:true,onlyOne:true,trailing:true,clears:true,movedRooms:true,refog:true,fast:true,quietReset:true,feverNoCredit:true,delay:true,movingCry:true,lanternHold:true,distinctLamp:true,turns:true,rolledAgain:true,crossing:true,skirts:true,behind:true,reclack:true,late:true,pickupAnswer:true,photograph:true,regrouped:true,noFreeEvidence:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: 28 rare fixture and room-behavior paths, retained physical evidence, no automatic credit');
}finally{await browser.close();}
