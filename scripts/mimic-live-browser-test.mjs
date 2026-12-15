// Opt-in live field test. Default setup uses a Level 3 QA save; supply
// MIMIC_STATE_IN with an earned Playwright storage state to test progression.
// After case sampling, movement and scanning use only normal touch input.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/mimic-report';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.67,
  storageState:process.env.MIMIC_STATE_IN||undefined});
if(!process.env.MIMIC_STATE_IN)await ctx.addInitScript(()=>{
  if(!localStorage.getItem('project-phantom-profile-v1'))
    localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:250,credits:500}));
});
const page=await ctx.newPage();
const run=1;
  const input = await page.context().newCDPSession(page);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const touch = (type,x,y) => input.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  const tap = selector => page.locator(selector).tap({timeout:5500});
  const snap = name => page.screenshot({path:`${out}/${run}-${name}.png`,timeout:11000,scale:"css"});
  const ui = selector => page.locator(selector).innerText({timeout:5000});
  const elapsed = () => page.evaluate(() => projectPhantom.elapsed);
  // Times normalize the duration of held touch gestures across slow software renderers.
  // Steering is preplanned against landmarks; no world coordinates, ghost state or
  // evidence positions are read by the driver. Pickup aiming uses the visible prompt.
  let yaw = 0, pitch = 0;
  const turn = async (heading, elevation=0) => {
    let dx=(yaw-heading)/.004, dy=(pitch-elevation)/.004;
    while(Math.abs(dx)>.1 || Math.abs(dy)>.1){
      const x=Math.sign(dx)*Math.min(Math.abs(dx),240), y=Math.sign(dy)*Math.min(Math.abs(dy),90);
      await touch('touchStart',460,176);await touch('touchMove',460+x,176+y);await touch('touchEnd');
      dx-=x;dy-=y;
    }
    yaw=heading;pitch=elevation;
    await nap(95);
  };
  const joystick = async (seconds,{side=0,forward=1}={}) => {
    const box=await page.locator('#move-stick').boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await touch('touchStart',x,y);await touch('touchMove',x+side*box.width*.37,y-forward*box.width*.37);
    const start=await elapsed();
    const until=Date.now()+Math.max(7000, seconds*6500);
    try { while(await elapsed()<start+seconds && Date.now()<until)await nap(33); }
    finally { await touch('touchEnd'); }
  };
  const prompt = async () => {await nap(400);return ui('#runtime-status');};
  const pickup = async (label, heading, elevation) => {
    for (const [offset, lift] of [[0,0],[.16,0],[-.16,0],[.32,0],[-.32,0],[.48,0],[-.48,0],[0,.2],[0,-.2],[.4,.2],[-.4,.2],[.4,-.2],[-.4,-.2],[-.48,-.10],[-.4,-.10],[-.54,-.12],[.48,-.10],[.4,-.10]]) {
      await turn(heading+offset,elevation+lift);
      if ((await prompt()).includes('PICK UP '+label)) {await tap('#interact-button');return;}
    }
    throw new Error('Could not aim at '+label+' on its rack');
  };
  // Align using pixels of the visible maroon runner, like centering the red
  // rug in the open doorway. No scene projection or position feeds steering.
  async function alignRunner() {
    for(let step=0;step<3;step++){
      const frame=await page.screenshot({timeout:11000,scale:"css"});
      const offset=await page.evaluate(async encoded=>{
        const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob());
        const canvas=new OffscreenCanvas(bitmap.width,bitmap.height), ctx=canvas.getContext('2d');
        ctx.drawImage(bitmap,0,0);const {data}=ctx.getImageData(0,0,bitmap.width,bitmap.height);
        const xs=[];
        for(let y=285;y<329;y+=2)for(let x=270;x<660;x+=2){
          const i=(y*bitmap.width+x)*4, r=data[i],g=data[i+1],b=data[i+2];
          if(r-g>8 && b>g+1 && r-b>3 && r>18 && r<85)xs.push(x);
        }
        xs.sort((a,b)=>a-b);
        return xs.length>20 ? xs[Math.floor(xs.length/2)]-bitmap.width/2 : 0;
      }, frame.toString('base64'));
      if(Math.abs(offset)<13)break;
      await joystick(Math.min(.28,Math.abs(offset)/210),{side:Math.sign(offset),forward:0});
    }
  }

let stage='qualify ordinary case draw';
const slot=index=>tap(`[data-inventory-slot="${index}"]`);
const feedback=()=>ui('#scan-feedback');
const street=() => turn(0);
const status=threat=>page.locator(`#hud-status[data-threat="${threat}"]`).waitFor({state:'visible',timeout:61000});
const log=(e)=>console.log(JSON.stringify(e));
const getCase=()=>page.evaluate(()=>{
  const g=projectPhantom,s=g.session;
  return {identity:s.entityIndex,profile:s.ghostCase.behaviorProfile,rented:s.progression.runPurchases.includes('rf-detector')};
});
// Move the reticle across the labeled rack until the public pickup hint responds.
async function acquire(label,expectedPitch){
  for(const row of [0,-.20,.20]){
    for(const off of [0,.24,.46,.68,.86,1.02,-.24,-.46,-.68,-.86,-1.02]){
      await turn(-1.57+off,expectedPitch+row);
      if((await prompt()).includes('PICK UP '+label)){await tap('#interact-button');return true;}
    }
    await street();await joystick(.20); // small step along the rack, not toward a hidden target
  }
  return false;
}
try{
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');
  await tap('#menu-open-store');await tap('[data-buy-tool="rf-detector"]');await tap('#store-close');await tap('#menu-play');
  let brief;
  for(let n=0;n<32;n++){
    brief=await getCase();
    log({briefing:n+1,...brief});
    if(brief.identity===4&&['echo','poltergeist'].includes(brief.profile))break;
    // Reload before the investigation begins. The public menu rolls a new
    // assignment with the same valid pending rental. No RNG or state is set.
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
    if(!(await getCase()).rented){
      await tap('#menu-open-store');await tap('[data-buy-tool="rf-detector"]');await tap('#store-close');
    }
    await tap('#menu-play');
  }
  assert.ok(brief.identity===4&&['echo','poltergeist'].includes(brief.profile)&&brief.rented,'A naturally rolled Mimic with a foyer borrow');
  const writing=brief.profile==='echo';
  const tool=writing?'WRITING BOOK':'LASER PROJECTOR';
  const clue=writing?'Automatic writing':'Laser Grid Interruption';
  await tap('#begin-case');
  stage='flashlight';
  await turn(-.83);await joystick(2.32);
  await pickup('FLASHLIGHT',-1.59,.42);
  stage=tool+' rack';
  // Carry just the relevant borrowed-clue instrument on this test route.
  await street();await joystick(writing?.79:.43,{forward:-1});
  assert.ok(await acquire(tool,.51),tool+' appeared in the ordinary pickup hint');
  await snap('tool-picked-up');
  log({stage:'tool picked up',tool});
  stage='front door';
  await street();await joystick(1.11);await joystick(.80,{side:-1,forward:0});
  let open=false;
  for(const side of [-1,1,-1]){
    for(let n=0;n<12;n++){
      if((await prompt()).trim()==='INTERACT'){await tap('#interact-button');open=true;break;}
      await joystick(.21,{side,forward:0});
    }
    if(open)break;
    await joystick(.22);
  }
  assert.ok(open,'the front door Interact hint appears');
  assert.ok(await page.evaluate(()=>projectPhantom.house.door.userData.open),'ordinary Interact opened the front door');
  await alignRunner();await joystick(.72);await alignRunner();await joystick(.61);
  assert.ok(await page.evaluate(()=>projectPhantom.camera.position.z<6.06),'walked through the front door');
  const started=Date.now();
  await tap('#flashlight-button');await snap('entered');
  log({stage:'entered Blackthorn'});
  stage='live hunt and retreat';
  await status('hunt');
  log({stage:'visible hunt started'});
  const hunterVisible=await page.evaluate(()=>projectPhantom.ghostAI.group.visible);
  // Always back out through the public front door, without waiting for contact.
  if(!writing)await page.waitForFunction(()=>/ENTITY IS NEARBY/i.test(document.querySelector('#runtime-status').textContent),null,{timeout:5500}).catch(()=>{});
  await street();
  // Retreat all the way past the porch, not just back to the foyer.
  await joystick(1.64,{forward:-1});
  let retreat=1.64;
  for(let tries=0;tries<3;tries++){
    const indicator=await page.locator('#hud-status').getAttribute('data-threat');
    if(indicator!=='hunt')break;
    await joystick(.26,{forward:-1});retreat+=.26;
  }
  log({stage:'backed past the doorway',retreat});
  await page.locator('#hud-status[data-threat="search"],#hud-status[data-threat="cooldown"]').waitFor({state:'visible',timeout:21000});await snap('invisible-search');
  assert.ok(hunterVisible&&await page.evaluate(()=>!projectPhantom.ghostAI.group.visible),'hunt revealed it, search hid it');
  await status('cooldown');
  stage='foyer console and clue';
  await joystick(retreat-.24);
  await slot(1);
  if(!writing){await street();await joystick(.38,{side:-1,forward:0});}
  // Search the visible visitor console from the runner. Never look up trace coordinates.
  let found=false;
  for(const heading of (writing?[2.04,2.27,2.54,2.82,3.02,1.83]:[2.79,2.56,2.34,2.12,1.92,3.03])){
    await turn(heading,writing?-.36:-.14);
    await tap('#scan-button');
    if((await feedback()).toLowerCase().includes('evidence confirmed')&&(await feedback()).toLowerCase().includes(clue.toLowerCase())){found=true;break;}
  }
  if(!found){
    await turn(writing?2.04:2.55,writing?-.36:-.14);await joystick(.29);
    for(const heading of (writing?[2.04,2.27,2.54,2.82,1.83]:[2.79,2.56,2.34,2.12,1.92])){
      await turn(heading,writing?-.36:-.14);await tap('#scan-button');
      if((await feedback()).toLowerCase().includes('evidence confirmed')&&(await feedback()).toLowerCase().includes(clue.toLowerCase())){found=true;break;}
    }
  }
  assert.ok(found,clue+' confirms from ordinary scan');
  await snap('borrowed-confirmed');
  const seconds=Math.round((Date.now()-started)/1000);
  await tap('#scan-button');
  await tap('#journal-button');
  const row=page.locator('.evidence-row.found').filter({hasText:clue});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  assert.doesNotMatch(await row.textContent(),/borrowed|mimic|fake/i);
  const suspect=page.locator('[data-entity="4"]');
  assert.ok(await suspect.isEnabled());
  await snap('journal');
  await suspect.tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  const result=await page.getByText('Borrowed trace:',{exact:false}).innerText();
  assert.match(result,new RegExp(clue,'i'));await snap('case-closed');
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.automaticWriting.ink.visible,s.foyerGrid.pattern.visible];
  }),[0,0,false,false]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',profile:brief.profile,clue,seconds,seededRank:!process.env.MIMIC_STATE_IN});
  success=true;
}catch(e){
  await snap('failure').catch(()=>{});
  const diagnostic=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    return {position:g.camera.position.toArray(),yaw:g.controls.yaw,state:g.ghostAI.state,identity:s.entityIndex,profile:s.ghostCase.behaviorProfile,phase:s.phase,
      writing:s.automaticWriting.recordId,grid:s.foyerGrid.recordId,records:s.activity.records.map(x=>[x.key,x.consumed])};
  }).catch(()=>null);
  log({stage,error:e.message,diagnostic,errors});
}
await ctx.close();
}finally{await browser.close();}
if(!success)process.exitCode=1;
