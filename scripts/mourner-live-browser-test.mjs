// Opt-in Chromium touch route on a normally rolled case. Default is a
// Clearance 4 QA save, not a claim of earned progression or Android testing.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/mourner-live';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53,
  storageState:process.env.MOURNER_STATE_IN||undefined});
if(!process.env.MOURNER_STATE_IN)await ctx.addInitScript(()=>{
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
  const tap = selector => page.locator(selector).tap({timeout:24000});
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
    const until=Date.now()+Math.max(34000, seconds*36000);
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
  let mourner=false;
  for(let n=0;n<96;n++){
    await tap('#menu-play');
    mourner=await page.evaluate(()=>projectPhantom.session.ghostCase.behaviorProfile==='mourner');
    log({briefing:n+1,mourner});
    if(mourner)break;
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  }
  assert.ok(mourner,'Mourner rolled in normal briefing');
  await tap('#begin-case');
  // Use the same left rack approach as the field-tested Ashen route.
  // The standard Spirit Box is a lower blue radio, two bays porchward
  // from the EMF Reader. The flashlight reaction has its own controlled test.
  stage='Spirit Box rack';log({stage});
  await turn(.83);await go(2.38);await turn(0);await back(1.36);
  await go(.96);
  let spirit=false;
  for(const [heading,elevation] of [[1.56,-.12],[1.45,.02],[1.30,-.13],[1.72,-.11],[1.89,-.10],[1.56,.08],[1.56,-.28],[1.1,-.12],[2.08,-.12]]){
    await turn(heading,elevation);
    const status=await prompt();log({heading,elevation,status});
    if(status.includes('PICK UP SPIRIT BOX')){
      await tap('#interact-button');spirit=true;break;
    }
  }
  assert.ok(spirit,'Spirit Box is collected from its visible rack prompt');
  await snap('rack');
  stage='front door';log({stage});
  // Back to the equipment path, then walk along the frontage.
  await turn(0);await back(.96);
  await go(.69);await strafe(2.18,1);await back(.25);await strafe(.92,1);await go(.43);
  let open=false;
  for(let n=0;n<8;n++){
    if(await prompt()==='INTERACT'){
      await tap('#interact-button');
      if(await ui('#runtime-status')==='DOOR OPEN'){open=true;break;}
    }
    await strafe(.15,1);
  }
  assert.ok(open,'front door opens using visible prompt');
  await alignRunner();await go(.76);
  const entered=await elapsed(), enteredWall=Date.now();
  stage='study threshold response';log({stage});
  let found=false;
  // Look across the living room rather than directly down the east sightline
  // while its occupant moves. No hidden position controls the gesture route.
  await go(.9);await joystick(.31,{side:1,forward:0});await turn(-.50,-.33);
  for(const [heading,side,move] of [[-.50,0,.19],[-.72,1,.22],[-.91,1,.18],[-.38,0,.25],[-.72,1,.14]]){
    await turn(heading,-.43);
    if(move)await joystick(move,{side,forward:side?0:1});
    for(let n=0;n<4;n++){
      if(await page.locator('#session-title').isVisible())break;
      await tap('#scan-button');
      const scan=await feedback();log({scan,heading});
      if(/evidence confirmed[\s\S]*whispering/i.test(scan)){found=true;break;}
      await nap(1000);
    }
    if(found||await page.locator('#session-title').isVisible())break;
  }
  assert.ok(found,'Spirit Box confirms Whispering through ordinary touch');
  const elapsedAfterEntry=Number(((await elapsed())-entered).toFixed(1));
  const timeToWhisper=Math.round((Date.now()-enteredWall)/1000);
  await snap('whisper');
  await uiTap(840,319);
  await snap('journal');
  stage='journal and report';
  const row=page.locator('.evidence-row.found').filter({hasText:'Whispering'});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  await page.locator('.entity-choice:enabled').filter({hasText:'The Mourner'}).tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  await snap('case-closed');
  if(process.env.MOURNER_STATE_OUT)await ctx.storageState({path:process.env.MOURNER_STATE_OUT});
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.mournerTrace.recordId];
  }),[0,0,null]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',elapsedAfterEntry,wallSeconds:timeToWhisper,seededRank:!process.env.MOURNER_STATE_IN});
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

