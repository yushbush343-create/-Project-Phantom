import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{})});
const check=(name,condition)=>{if(!condition)throw new Error(`FAIL: ${name}`);console.log(`PASS: ${name}`);};
try {
 const page=await browser.newPage({viewport:{width:1100,height:700}}), errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173');
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator("#menu-play").click();
    await page.locator("#begin-case").click();
 await page.evaluate(()=>{const g=projectPhantom;g.stop();g.ghostAI.setProfile("revenant");g.house.group.updateMatrixWorld(true);});
 const occlusion=await page.evaluate(()=>{
   const g=projectPhantom, a=g.ghostAI;
   a.group.position.set(-1.2,0,-5.52);g.camera.position.set(-4.8,1.65,-5.52);
   const wall=a.hasLineOfSight(g.camera.position);
   a.group.position.set(0,0,4.8);g.camera.position.set(0,1.65,8.16);g.house.door.userData.open=false;g.house.door.rotation.y=0;
   const closed=a.hasLineOfSight(g.camera.position);
   g.house.door.userData.open=true;g.house.door.rotation.y=-Math.PI/2;
   const open=a.hasLineOfSight(g.camera.position);
   return {wall,closed,open};
 });
 check('walls and a closed door block sight; an open doorway permits sight',!occlusion.wall && !occlusion.closed && occlusion.open);
 const travel=await page.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI;
   a.reset(); a.group.position.set(0.72,0,-4.2);let blocked=false;
   const target={x:0.72,y:0,z:1.62};
   for(let i=0;i<900;i++){a.moveToward(target,.78,.05);if(a.isBlocked(a.group.position.x,a.group.position.z))blocked=true;}
   return {blocked,distance:Math.hypot(a.group.position.x-target.x,a.group.position.z-target.z)};
 });
 check('ghost navigates around furniture without entering obstacles',!travel.blocked && travel.distance<.35);
 const transitions=await page.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI; a.reset(); a.group.visible=true;
   a.group.position.set(0,0,2);g.camera.position.set(0,1.65,3.5);
   const realSight=a.hasLineOfSight.bind(a);a.hasLineOfSight=()=>true;
   a.setState('patrol');a.update(.05);const hunting=a.state==='hunt';a.update(.05);
   const last=a.lastKnownPosition.clone();a.hasLineOfSight=()=>false;
   g.camera.position.set(3,1.65,3.5);
   for(let i=0;i<35;i++)a.update(.05);
   const search=a.state==='search', notOmniscient=a.lastKnownPosition.distanceTo(last)<.001;
   for(let i=0;i<125;i++)a.update(.05);
   const cooldown=a.state==='cooldown';a.hear(a.group.position.clone(),10);
   const ignoresNoise=a.state==='cooldown';
   for(let i=0;i<205;i++)a.update(.05);
   const patrol=a.state==='patrol';
   a.hasLineOfSight=realSight;a.reset();
   return {hunting,search,notOmniscient,cooldown,ignoresNoise,patrol,reset:a.state==='manifest'&&!a.group.visible&&!a.lastKnownPosition};
 });
 for(const [key,label] of Object.entries({hunting:'visible player triggers a hunt',search:'lost sight transitions to search',notOmniscient:'search targets last seen position',cooldown:'search transitions to cooldown',ignoresNoise:'cooldown ignores noise',patrol:'cooldown returns to patrol',reset:'reset clears encounter state'})) check(label,transitions[key]);
 const huntVisibility=await page.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI;
   const advance=(seconds)=>{for(let i=0;i<Math.ceil(seconds/.05);i++)a.update(.05);};
   const realSight=a.hasLineOfSight.bind(a);
   const realMove=a.moveToward.bind(a);
   const realMovement=g.session.emitMovementActivity.bind(g.session);
   const realTrail=g.session.emitTrailMovement.bind(g.session);
   const realRattle=g.session.emitFoyerRattle.bind(g.session);
   let moves=0,trails=0,rattles=0;
   g.session.emitMovementActivity=()=>{moves++;return true;};
   g.session.emitTrailMovement=()=>{trails++;};
   g.session.emitFoyerRattle=()=>{rattles++;};
   a.moveToward=()=>{a.group.position.x+=.04;return false;};
   const result=[];
   for(const profile of ['revenant','wraith','echo','poltergeist','seamstress','ashen']){
     a.setProfile(profile);a.reset();
     g.camera.position.set(0,1.65,3.5);
     a.group.position.set(0,0,2);a.lastActivityPosition.copy(a.group.position);
     a.hasLineOfSight=()=>false;
     a.entryGraceTime=10;a.stateTime=a.tuning.manifestDelay;
     advance(.05);
     const silentPatrol=a.state==='patrol'&&!a.group.visible;
     const before=moves,beforeTrails=trails,beforeRattles=rattles;
     advance(1.65);
     const passiveEvidence=moves>before && trails>beforeTrails && (profile!=='poltergeist'||rattles>beforeRattles);
     a.group.position.set(0,0,2);
     a.hear(g.camera.position,6);
     const silentInvestigate=a.state==='investigate'&&!a.group.visible;
     a.hasLineOfSight=()=>true;advance(.05);
     if (profile==='seamstress') advance(1.55);
     const huntVisible=a.state==='hunt'&&a.group.visible;
     a.hasLineOfSight=()=>false;advance(a.tuning.sightGrace+.10);
     const searchHidden=a.state==='search'&&!a.group.visible;
     a.hasLineOfSight=()=>true;
     a.hear(g.camera.position,6);advance(.10);
     const noSearchRehunt=a.state==='search'&&!a.group.visible;
     advance(a.tuning.searchDuration);
     const cooldownHidden=a.state==='cooldown'&&!a.group.visible;
     a.hear(g.camera.position,6);advance(a.tuning.cooldownDuration/2);
     const noEarlyHunt=a.state==='cooldown'&&!a.group.visible;
     advance(a.tuning.cooldownDuration/2+.2);
     a.group.position.set(0,0,2);advance(.10);
     const canHuntAgain=a.state==='hunt'&&a.group.visible;
     a.reset();
     result.push({profile,silentPatrol,passiveEvidence,silentInvestigate,huntVisible,searchHidden,noSearchRehunt,cooldownHidden,noEarlyHunt,canHuntAgain,resetHidden:!a.group.visible});
   }
   a.hasLineOfSight=realSight;a.moveToward=realMove;
   g.session.emitMovementActivity=realMovement;g.session.emitTrailMovement=realTrail;g.session.emitFoyerRattle=realRattle;
   return result;
 });
 for(const {profile,...checks} of huntVisibility){
   for(const [label,ok] of Object.entries(checks)) check(profile+': '+label,ok);
 }
 const noise=await page.evaluate(()=>{const a=projectPhantom.ghostAI;a.reset();a.group.visible=true;a.setState('patrol');a.group.position.set(0,0,0);a.hear({x:20,z:0,clone(){return this;}},5);const far=a.state==='patrol';a.hear(projectPhantom.camera.position.set(1,1.65,0),5);return far&&a.state==='investigate';});
 check('only nearby noises trigger investigation',noise);
 const fairness=await page.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI; a.reset(); a.group.visible=true; a.setState('hunt');
   a.group.position.set(0,0,2);g.camera.position.set(.3,1.65,2);
   const realSight=a.hasLineOfSight.bind(a);a.hasLineOfSight=()=>false;g.session.contactTime=0;g.session.update(2);
   const noContact=g.session.phase==='playing' && g.session.contactTime===0;
   a.hasLineOfSight=()=>true;g.camera.position.set(0,1.65,8);a.lastKnownPosition={x:0,y:1.65,z:4};a.lostSightTime=0;
   for(let i=0;i<35;i++)a.update(.05);
   const outside=a.state==='search';a.hasLineOfSight=realSight;return {noContact,outside};
 });
 check('entity cannot catch the player through an occluder',fairness.noContact);
 check('leaving the house breaks a hunt instead of tracking the yard',fairness.outside);
 check('no browser errors',errors.length===0);
} finally {await browser.close();}
