import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5240));
  await p.waitForFunction(()=>window.projectPhantom);
  await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
  const profiles=ENTITIES.flatMap((e,index)=>e.profile==='mimic'
    ? [0,1,2,3].map(donor=>({index,donor,identity:e.profile}))
    : [{index,identity:e.profile}]);
  const result=await p.evaluate(profiles=>{
    const g=projectPhantom,a=g.ghostAI,s=g.session;
    g.stop();s.caseClearance=9;s.progression.runPurchases=['rf-detector','residue-sampler'];
    const failures=[];let passed=0;
    const tick=()=>{g.elapsed+=.05;g.updateShelter();a.update(.05);s.update(.05);};
    const local=(c,x,z,y=0)=>c.group.localToWorld(g.camera.position.clone().set(x,y,z));
    const actorNear=(c,min=.65)=>{
      for(const z of [min,min+.18,min+.36,min+.60,min+.83])for(const x of [0,-.24,.24,-.45,.45]){
        const p=local(c,x,z);
        if(!a.isBlocked(p.x,p.z))return p;
      }
      return null;
    };
    const setCase=({index,identity,donor})=>{
      const prior=Math.random;
      try{
        if(donor!==undefined)Math.random=()=> (donor+.2)/4;
        s.setEntity(index);
      }finally{Math.random=prior;}
      if(s.entityIndex!==index)throw Error('Not eligible: '+identity);
      a.reset();s.rareDiary.start(identity,()=>.5);
      s.phase='playing';s.contactTime=0;s.activity.clear();s.found.clear();
      s.lastGhostState=null;g.lastUsedShelter=null;g.isHiding=false;
      g.furniture.reset();g.looseProps.reset();
    };
    for(const profile of profiles)for(const closet of g.house.closets)for(const open of [true,false]){
      setCase(profile);g.house.closets.forEach(c=>c.setOpen(c===closet&&open));
      const start=actorNear(closet);
      if(!start)throw Error('No clear approach: '+closet.group.name);
      const [left,right,back,front]=closet.safeBounds;
      const name=profile.identity+'/'+a.profileKey+' '+closet.group.name+' '+(open?'open':'closed');
      a.group.position.copy(start);a.lastKnownPosition=start.clone();
      a.setState('hunt');
      g.camera.position.set((left+right)/2,1.65,(back+front)/2);
      g.updateShelter();
      const initiallySafe=g.isHiding&&!a.hasLineOfSight(g.camera.position)&&a.group.visible
        &&a.isBlocked(g.camera.position.x,g.camera.position.z);
      let cleared=true,seenSearch=false,seenCooldown=false,seenPatrol=false,coolStarted=0,coolWindow=0;
      for(let frame=0;frame<Math.ceil((a.tuning.sightGrace+a.tuning.searchDuration+a.tuning.cooldownDuration+1)/.05);frame++){
        tick();
        const pos=a.group.position;
        cleared&&=s.phase==='playing'&&s.contactTime===0&&a.group.visible===(a.state==='hunt')&&
          !closet.contains(pos,.22);
        if(a.state==='search')seenSearch=true;
        if(a.state==='cooldown'&&!seenCooldown){
          seenCooldown=true;coolStarted=g.elapsed;
          // Leave the shelter in the controlled fixture and make noise. The
          // cooldown must provide the same nonlethal window while exposed.
          g.camera.position.copy(start).setY(1.65);g.updateShelter();
          cleared&&=!g.isHiding;
          g.emitNoise(g.camera.position,9,'footstep');
        }
        if(seenCooldown&&a.state==='patrol'){coolWindow=g.elapsed-coolStarted;seenPatrol=true;break;}
      }
      if(initiallySafe&&cleared&&seenSearch&&seenCooldown&&seenPatrol&&coolWindow>=a.tuning.cooldownDuration-.051)passed++;
      else failures.push({name,initiallySafe,cleared,seenSearch,seenCooldown,seenPatrol,coolWindow});
    }
    const rev=profiles.find(p=>p.identity==='revenant');
    setCase(rev);s.rareDiary.start('revenant',()=>0);
    const c=g.house.closets[0];c.setOpen(true);
    const approach=actorNear(c);a.group.position.copy(approach);
    a.lastKnownPosition=approach.clone();a.setState('hunt');
    const [l,r,b,f]=c.safeBounds;
    g.camera.position.set((l+r)/2,1.65,(b+f)/2);
    g.updateShelter();
    const remembersDuringHunt=g.lastUsedShelter===c;
    a.setState('search');a.setState('cooldown');a.setState('patrol');
    g.camera.position.copy(approach).setY(1.65);g.updateShelter();
    a.group.position.copy(approach);a.lastKnownPosition=approach.clone();a.setState('hunt');
    const forgetsOldShelter=g.lastUsedShelter===null;
    a.setState('search');
    const noStaleInspection=a.shelterSearch===null;

    // Contact a visible, unprotected investigator close to the ghost.
    setCase(rev);g.camera.position.set(0,1.65,3.8);g.updateShelter();
    a.group.position.set(.40,0,3.8);a.setState('hunt');
    for(let i=0;i<30&&s.phase==='playing';i++)s.update(.05);
    const exposedCanBeCaught=s.phase!=='playing';
    return {expected:profiles.length*g.house.closets.length*2,passed,failures,remembersDuringHunt,forgetsOldShelter,noStaleInspection,exposedCanBeCaught};
  },profiles);
  console.log(JSON.stringify(result));
  assert.deepEqual(errors,[]);
  assert.equal(result.passed,result.expected,JSON.stringify(result.failures));
  assert.equal(result.remembersDuringHunt,true);
  assert.equal(result.exposedCanBeCaught,true,'Leaving shelter must not confer permanent immunity');
  assert.equal(result.forgetsOldShelter,true,'A new hunt must not inherit the prior hunt’s hiding place');
  assert.equal(result.noStaleInspection,true);
}finally{await browser.close();}
