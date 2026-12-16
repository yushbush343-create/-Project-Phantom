// Opt-in Chromium touch route on a normally rolled case. Default is a
// Clearance 4 QA save, not a claim of earned progression or Android testing.
import assert from 'node:assert/strict';
import {mkdir,readFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/marrow-live';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53,
  storageState:process.env.MARROW_STATE_IN||undefined});
if(!process.env.MARROW_STATE_IN)await ctx.addInitScript(()=>{
  if(!localStorage.getItem('project-phantom-profile-v1'))
    localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0}));
});
const page=await ctx.newPage();
const run=1;
  const input = await page.context().newCDPSession(page);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const touch = (type,x,y) => input.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  const tap = async selector => {
    const target=page.locator(selector);
    try{await target.tap({timeout:24000});}
    catch(error){
      if(selector==='#begin-case' && !(await target.isVisible()))return;
      throw error;
    }
  };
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
    const until=Date.now()+Math.max(48000, seconds*50000);
    try {
      while(await elapsed()<start+seconds && Date.now()<until){
        if(await page.locator('#session-title').isVisible()) throw new Error('Case ended during movement');
        await nap(70);
      }
    }
    finally { await touch('touchEnd'); }
    if(await elapsed()<start+seconds)throw new Error('Touch hold missed its elapsed-time target');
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


let stage='briefing';
const uiTap=async(x,y)=>{await touch('touchStart',x,y);await touch('touchEnd');};
const go=seconds=>joystick(seconds);
const strafe=(seconds,side)=>joystick(seconds,{side,forward:0});
const back=seconds=>joystick(seconds,{forward:-1});
const log=value=>console.log(JSON.stringify(value));
const feedback=()=>ui('#scan-feedback');
// Optional operator aid: consume only input gestures selected from visible
// frames; no world coordinates/state are printed or accepted as commands.
const manual=async name=>{
  if(!process.env.INPUT_QUEUE)return;
  await snap(name);
  log({manual:name,status:await ui('#runtime-status')});
  for(let i=0;i<3200;i++){
    let payload;
    try{payload=JSON.parse(await readFile(process.env.INPUT_QUEUE,'utf8'));}
    catch{await nap(190);continue;}
    await unlink(process.env.INPUT_QUEUE);
    for(const [verb,a,b] of payload){
      if(verb==='continue')return;
      if(verb==='journal')await tap('#journal-button');
      if(verb==='aim')await turn(a,b||0);
      if(verb==='right')await strafe(a,1);
      if(verb==='left')await strafe(a,-1);
      if(verb==='ahead')await go(a);
      if(verb==='back')await back(a);
      if(verb==='interact')await tap('#interact-button');
      if(verb==='lamp')await tap('#flashlight-button');
      if(verb==='scan')await tap('#scan-button');
    }
    await snap(name);
    log({manual:name,status:await ui('#runtime-status'),feedback:await feedback()});
    if(await page.locator('#session-title').isVisible()) throw new Error('Case ended during operator-guided gameplay');
  }
  throw new Error('Touch operator did not issue the next visible action');
};

// Optional playtester input. Read only the game's normal screen, and deliver
// actual touch gestures; no coordinates/ghost/evidence state are accepted.
const operator=async(condition)=>{
  if(!process.env.MARROW_TOUCH_QUEUE)return false;
  await snap('touch-operator');
  const end=Date.now()+180000;
  for(let i=1;Date.now()<end;i++){
    let instructions;
    try{instructions=JSON.parse(await readFile(process.env.MARROW_TOUCH_QUEUE,'utf8'));}
    catch{await nap(200);continue;}
    await unlink(process.env.MARROW_TOUCH_QUEUE);
    for(const [verb,x,y] of instructions){
      if(verb==='aim')await turn(x,y||0);
      else if(verb==='forward')await go(x);
      else if(verb==='back')await back(x);
      else if(verb==='side')await strafe(x,y);
      else if(verb==='scan'&&!(await page.locator('#session-title').isVisible()))await tap('#scan-button');
      else if(verb==='lamp')await tap('#flashlight-button');
      else if(verb==='interact')await tap('#interact-button');
      else if(verb==='wait')await nap(Math.min(x,2200));
    }
    const status=await ui('#runtime-status'),scan=await feedback();
    await snap('touch-operator-'+i);log({stage,status,scan,manualTouch:i});
    if(condition(status,scan))return true;
    if(await page.locator('#session-title').isVisible())return false;
  }
  return false;
};

try {
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  if(!process.env.MARROW_STATE_IN){await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');}
  let marrow=false;
  for(let n=0;n<96;n++){
    await tap('#menu-play');
    await page.locator('#begin-case').waitFor({state:'visible',timeout:16000});
    marrow=await page.evaluate(()=>projectPhantom.session.ghostCase.behaviorProfile==='marrow');
    log({briefing:n+1,marrow});
    if(marrow)break;
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  }
  assert.ok(marrow,'Marrow rolled in normal briefing');
  await nap(850);
  await tap('#begin-case');
  await page.locator('#begin-case').waitFor({state:'hidden',timeout:16000});
  stage='Flashlight rack';
  await turn(-.83);await go(2.32);await pickup('FLASHLIGHT',-1.59,.42);
  // Retrace the open yard approach before using the proven left rack path.
  await turn(-.83);await back(2.32);await turn(0);
  stage='EMF rack';
  await turn(.83);await go(2.38);await turn(0);await back(1.36);
  // Failures at the left rack left its visible EMF screen below and left of the reticle.
  try { await pickup('EMF READER',1.66,.54); }
  catch { await pickup('EMF READER',2.26,.30); }
  await snap('emf-rack');
  stage='front door';
  await turn(0);await go(.69);await strafe(2.18,1);await back(.25);await strafe(.92,1);await go(.43);
  for(let n=0;n<5 && !(await prompt()).includes('INTERACT');n++)await strafe(.16,1);
  assert.match(await prompt(),/^INTERACT$/);
  await tap('#interact-button');
  assert.equal(await ui('#runtime-status'),'DOOR OPEN');
  stage='cross the open front door';log({stage});
  await tap('#flashlight-button');
  // The right jamb can clip a nominally straight walk. Aim down enough
  // to see the lit maroon runner; center it, then walk through the opening.
  await turn(0,-.15);await alignRunner();await go(.58);
  await alignRunner();await go(.75);
  const entered=await elapsed();
  stage='porch-side Marrow hunt';log({stage});
  await snap('watch-entry-boards');
  let sawHunt=false;
  for(let i=0;i<68;i++){
    const status=await ui('#runtime-status');
    if(/hunting|nearby/i.test(status)){sawHunt=true;break;}
    if(/take cover/i.test(status))await back(.15);
    if(await page.locator('#session-title').isVisible())break;
    // A normal scanner ping can draw a patrolling ghost to the foyer.
    // Do not walk past the patrol while waiting, as the prior route did.
    if(i===22||i===43)await tap('#scan-button');
    if(i===54)await strafe(.22,-1);
    await nap(290);
  }
  if(!sawHunt&&!(await page.locator('#session-title').isVisible())){
    log({stage,manualTouch:'waiting for investigator input'});
    sawHunt=await operator(status=>/hunting|nearby/i.test(status));
  }
  assert.ok(sawHunt,'ordinary play saw an actual hunt');
  await snap('first-hunt');
  let found=false;
  for(const [motion,time,heading,pitch] of [['back',.16,0,-.25],['side',.20,0,-.35],['forward',.15,-.15,-.44],['back',.17,-.20,-.52],['side',.22,-.15,-.47],['back',.23,0,-.58]]){
    await turn(heading,pitch);
    if(motion==='back')await back(time);
    else if(motion==='side')await strafe(time,-1);
    else await go(time);
    if(await page.locator('#session-title').isVisible())break;
    await tap('#scan-button');
    const scan=await feedback();log({scan,motion,heading});
    if(/evidence confirmed[\s\S]*spirit resonance/i.test(scan)){found=true;break;}
    await nap(470);
  }
  if(!found&&!(await page.locator('#session-title').isVisible())){
    log({stage,manualTouch:'waiting for investigator input'});
    found=await operator((status,scan)=>/evidence confirmed[\s\S]*spirit resonance/i.test(scan));
  }
  assert.ok(found,'EMF confirms the genuine Marrow burst trace');
  const elapsedAfterEntry=Number(((await elapsed())-entered).toFixed(1));
  await snap('burst-resonance-confirmed');
  await uiTap(840,319);
  await snap('journal');
  stage='journal and report';
  const row=page.locator('.evidence-row.found').filter({hasText:'Spirit resonance'});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  await page.locator('.entity-choice:enabled').filter({hasText:'The Marrow'}).tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  await snap('case-closed');
  if(process.env.MARROW_STATE_OUT)await ctx.storageState({path:resolve(process.env.MARROW_STATE_OUT)});
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.marrowMark.recordId,s.marrowMark.mesh.visible];
  }),[0,0,null,false]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',elapsedAfterEntry,seededRank:!process.env.MARROW_STATE_IN});
  success=true;
}catch(e){
  await snap('failure').catch(()=>{});
  const diagnostic=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    return {position:g.camera.position.toArray(),yaw:g.controls.yaw,pitch:g.controls.pitch,phase:s.phase,
      time:g.elapsed,state:g.ghostAI.state,trace:s.marrowMark.recordId,records:s.activity.records.map(x=>[x.key,x.consumed])};
  }).catch(()=>null);
  log({stage,error:e.message,diagnostic,errors});
}
await ctx.close();
}finally{await browser.close();}
if(!success)process.exitCode=1;

