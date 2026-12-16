// Opt-in Chromium touch route on a normally rolled case. Default is a
// Clearance 4 QA save, not a claim of earned progression or Android testing.
import assert from 'node:assert/strict';
import {mkdir,readFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/scribe-live';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53,
  storageState:process.env.SCRIBE_STATE_IN||undefined});
if(!process.env.SCRIBE_STATE_IN)await ctx.addInitScript(()=>{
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

try {
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  if(!process.env.SCRIBE_STATE_IN){await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');}
  let scribe=false;
  for(let n=0;n<96;n++){
    await tap('#menu-play');
    await page.locator('#begin-case').waitFor({state:'visible',timeout:16000});
    scribe=await page.evaluate(()=>projectPhantom.session.ghostCase.behaviorProfile==='scribe');
    log({briefing:n+1,scribe});
    if(scribe)break;
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  }
  assert.ok(scribe,'Scribe rolled in normal briefing');
  await nap(850);
  await tap('#begin-case');
  await page.locator('#begin-case').waitFor({state:'hidden',timeout:16000});
  stage='Flashlight and Writing Book rack';log({stage});
  await turn(-.83);await go(2.32);await pickup('FLASHLIGHT',-1.59,.42);
  await turn(0);await back(.91);await pickup('WRITING BOOK',-1.59,.49);
  await snap('book-rack');
  stage='cross the open front door';log({stage});
  await turn(0);await go(1.11);await strafe(.80,-1);
  let open=false;
  for(const side of [-1,1,-1]){
    for(let n=0;n<12;n++){
      if((await prompt()).trim()==='INTERACT'){
        await tap('#interact-button');
        if((await ui('#runtime-status'))==='DOOR OPEN'){open=true;break;}
      }
      await strafe(.21,side);
    }
    if(open)break;
    await go(.22);
  }
  assert.ok(open,'visible Interact opened the door');
  await tap('#flashlight-button');
  await turn(0,-.15);await alignRunner();await go(.59);
  await alignRunner();await go(.57);
  const entered=await elapsed();
  // Step toward the visible left console before aiming, rather than trying
  // to read the physical register from across the entire living-room runner.
  await turn(0,-.12);await strafe(.28,-1);await back(.42);
  stage='visitor register';log({stage});await turn(2.27,-.38);await go(.18);
  let found=false;
  for(const [heading,pitch,move] of [[2.27,-.38,0],[2.54,-.43,0],[2.82,-.36,0],[2.04,-.38,0],[3.02,-.39,0],[1.83,-.38,0]]){
    await turn(heading,pitch);
    if(move)await go(move);
    for(let i=0;i<4;i++){
      if(await page.locator('#session-title').isVisible())break;
      await tap('#scan-button');const scan=await feedback();log({scan,heading});
      if(/evidence confirmed[\s\S]*automatic writing/i.test(scan)){found=true;break;}
      await nap(850);
    }
    if(found||await page.locator('#session-title').isVisible())break;
  }
  assert.ok(found,'Writing Book confirms the Scribe’s naturally written line');
  const elapsedAfterEntry=Number(((await elapsed())-entered).toFixed(1));
  await uiTap(840,319);
  await snap('journal');
  stage='journal and report';
  const row=page.locator('.evidence-row.found').filter({hasText:'Automatic writing'});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  await page.locator('.entity-choice:enabled').filter({hasText:'The Scribe'}).tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  await snap('case-closed');
  if(process.env.SCRIBE_STATE_OUT)await ctx.storageState({path:resolve(process.env.SCRIBE_STATE_OUT)});
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.scribeWriting.recordId,s.scribeWriting.ink.visible];
  }),[0,0,null,false]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',elapsedAfterEntry,seededRank:!process.env.SCRIBE_STATE_IN});
  success=true;
}catch(e){
  await snap('failure').catch(()=>{});
  const diagnostic=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    return {position:g.camera.position.toArray(),yaw:g.controls.yaw,pitch:g.controls.pitch,phase:s.phase,
      time:g.elapsed,state:g.ghostAI.state,trace:s.scribeWriting.recordId,records:s.activity.records.map(x=>[x.key,x.consumed])};
  }).catch(()=>null);
  log({stage,error:e.message,diagnostic,errors});
}
await ctx.close();
}finally{await browser.close();}
if(!success)process.exitCode=1;

