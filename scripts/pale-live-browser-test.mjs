// Opt-in Chromium touch route on a normally rolled case. Default is a
// Clearance 4 QA save, not a claim of earned progression or Android testing.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/pale-live';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53,
  storageState:process.env.PALE_STATE_IN||undefined});
if(!process.env.PALE_STATE_IN)await ctx.addInitScript(()=>{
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
  const tap = selector => page.locator(selector).tap({timeout:16000});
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
    const until=Date.now()+Math.max(26000, seconds*40000);
    try { while(await elapsed()<start+seconds && Date.now()<until)await nap(33); }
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
try {
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');
  let pale=false;
  for(let n=0;n<32;n++){
    await tap('#menu-play');
    pale=await page.evaluate(()=>projectPhantom.session.ghostCase.behaviorProfile==='pale');
    log({briefing:n+1,pale});
    if(pale)break;
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  }
  assert.ok(pale,'Pale Child rolled in normal briefing');
  const begin=page.locator('#begin-case');
  // The landscape briefing scrolls. A raw touch at a below-fold button
  // never enters the case; scroll it into view before the real touch.
  await begin.scrollIntoViewIfNeeded({timeout:20000});
  try{await begin.tap({timeout:24000});}
  catch(error){if(await begin.isVisible())throw error;}
  await begin.waitFor({state:'hidden',timeout:14000});
  // Use the same left rack approach as the field-tested Ashen route.
  // The standard Motion Sensor is below the first part of the instrument rack.
  stage='Motion Sensor rack';log({stage});
  await turn(.83);await go(2.38);await turn(0);await back(1.36);
  await go(.36);
  let spirit=false;
  for(const [heading,elevation] of [[1.56,-.12],[1.45,.02],[1.30,-.13],[1.72,-.11],[1.89,-.10],[1.56,.08],[1.56,-.28],[1.1,-.12],[2.08,-.12]]){
    await turn(heading,elevation);
    const status=await prompt();log({heading,elevation,status});
    if(status.includes('PICK UP MOTION SENSOR')){
      await tap('#interact-button');spirit=true;break;
    }
  }
  assert.ok(spirit,'Motion Sensor is collected from its visible rack prompt');
  await snap('rack');
  stage='front door';log({stage});
  // Back to the equipment path, then walk along the frontage.
  await turn(0);await back(.36);
  await go(.69);await strafe(2.18,1);await back(.25);await strafe(.92,1);await go(.43);
  let open=false;
  for(let n=0;n<8;n++){
    await turn([0,.16,.28,-.14,-.26,.42,-.39,0][n]);
    if(await prompt()==='INTERACT'){
      await tap('#interact-button');
      if(await ui('#runtime-status')==='DOOR OPEN'){open=true;break;}
    }
    if(n===3){await turn(0);await strafe(.15,-1);}
  }
  assert.ok(open,'front door opens using visible prompt');
  await turn(0);await alignRunner();await go(.76);
  const entered=await elapsed(), enteredWall=Date.now();
  stage='east study and spool';log({stage});
  // Stay along the living-room aisle, then turn toward the low study desk.
  // Advance another short hold beyond the visible tall foyer divider before turning east.
  await go(2.02);await strafe(1.25,1);await turn(-1.55,-.22);
  await go(.50);await snap('study-approach');
  let found=false;
  for(const [heading,elevation,move] of [[-1.55,-.22,.28],[-1.78,-.23,.26],[-1.94,-.32,.21],[-2.03,-.33,.15],[-1.70,-.31,.22]]){
    await turn(heading,elevation);await go(move);
    for(let n=0;n<3;n++){
      await tap('#scan-button');
      const scan=await feedback();log({scan,heading});
      if(/evidence confirmed[\s\S]*displaced objects/i.test(scan)){found=true;break;}
      if(await page.locator('#session-title').isVisible())break;
      await nap(1200);
    }
    if(found||await page.locator('#session-title').isVisible())break;
  }
  assert.ok(found,'Motion Sensor confirms the naturally settled study prop');
  const elapsedAfterEntry=Number(((await elapsed())-entered).toFixed(1));
  const timeToClue=Math.round((Date.now()-enteredWall)/1000);
  await snap('displaced');
  await uiTap(840,319);
  await snap('journal');
  stage='journal and report';
  const row=page.locator('.evidence-row.found').filter({hasText:'Displaced Objects'});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  await page.locator('.entity-choice:enabled').filter({hasText:'The Pale Child'}).tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  await snap('case-closed');
  if(process.env.PALE_STATE_OUT)await ctx.storageState({path:process.env.PALE_STATE_OUT});
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.paleSpool.rolling];
  }),[0,0,false]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',elapsedAfterEntry,wallSeconds:timeToClue,seededRank:!process.env.PALE_STATE_IN});
  success=true;
}catch(e){
  await snap('failure').catch(()=>{});
  const diagnostic=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    return {position:g.camera.position.toArray(),yaw:g.controls.yaw,pitch:g.controls.pitch,phase:s.phase,
      time:g.elapsed,state:g.ghostAI.state,records:s.activity.records.map(x=>[x.key,x.consumed])};
  }).catch(()=>null);
  log({stage,error:e.message,diagnostic,errors});
}
await ctx.close();
}finally{await browser.close();}
if(!success)process.exitCode=1;

