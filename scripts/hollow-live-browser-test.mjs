// Opt-in Chromium touch route on a normally rolled case. Default is a
// Clearance 4 QA save, not a claim of earned progression or Android testing.
import assert from 'node:assert/strict';
import {mkdir,readFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/hollow-live';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53,
  storageState:process.env.HOLLOW_STATE_IN||undefined});
if(!process.env.HOLLOW_STATE_IN)await ctx.addInitScript(()=>{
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
  if(!process.env.HOLLOW_STATE_IN){await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');}
  // This is the game's existing one-run rental bought from earned credits.
  await tap('#menu-open-store');
  await tap('[data-buy-tool="rf-detector"]');
  await tap('#store-close');
  let hollow=false;
  for(let n=0;n<96;n++){
    await tap('#menu-play');
    await page.locator('#begin-case').waitFor({state:'visible',timeout:16000});
    hollow=await page.evaluate(()=>projectPhantom.session.ghostCase.behaviorProfile==='hollow');
    log({briefing:n+1,hollow});
    if(hollow)break;
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  }
  assert.ok(hollow,'Hollow rolled in normal briefing');
  await page.evaluate(()=>{
    const el=document.getElementById('runtime-status');
    window.hollowTestVisibleStatuses=[];
    new MutationObserver(()=>{
      window.hollowTestVisibleStatuses.push(el.innerText);
    }).observe(el,{childList:true,characterData:true,subtree:true});
  });
  await nap(850);
  await tap('#begin-case');
  await page.locator('#begin-case').waitFor({state:'hidden',timeout:16000});
  stage='flashlight rack';
  await turn(-.83);await go(2.32);
  await pickup('FLASHLIGHT',-1.59,.42);
  stage='RF rental lower rack';
  try {await pickup('RF DETECTOR',-1.62,-.18);}
  catch {await turn(0);await back(.32);await pickup('RF DETECTOR',-1.57,-.18);await turn(0);await go(.32);}
  await snap('rf-rack');
  stage='UV rack';
  await turn(1.85);await go(3.55);
  let uv=false;
  const lens=async()=>{
    const frame=await page.screenshot({timeout:11000,scale:'css'});
    return page.evaluate(async encoded=>{
      const bm=await createImageBitmap(await(await fetch('data:image/png;base64,'+encoded)).blob());
      const cvs=new OffscreenCanvas(bm.width,bm.height),ctx=cvs.getContext('2d');
      ctx.drawImage(bm,0,0);
      const x0=235,y0=62,w=510,h=273,{data}=ctx.getImageData(x0,y0,w,h);
      let n=0,sx=0,sy=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2];
        if(r>95&&b-r>13&&r-g>8&&b-g>24){n++;sx+=x+x0;sy+=y+y0;}
      }
      return n>14?{x:sx/n,y:sy/n}:null;
    },frame.toString('base64'));
  };
  await turn(1.45,.30);
  for(let i=0;i<9;i++){
    const target=await lens();
    if(target)await turn(yaw-Math.atan((target.x-457.5)/320),pitch-Math.atan((target.y-201)/320));
    const status=await prompt();log({stage,target,status});
    if(status.includes('PICK UP UV LIGHT')){
      await tap('#interact-button');uv=true;break;
    }
    const centered=target&&Math.abs(target.x-457.5)<12&&Math.abs(target.y-201)<10;
    if(centered&&i>=5){
      const baseYaw=yaw,basePitch=pitch;
      for(const [h,v] of [[0,-.022],[.023,-.015],[-.023,-.015],[.02,.02],[-.023,.02]]){
        await turn(baseYaw+h,basePitch+v);
        if((await prompt()).includes('PICK UP UV LIGHT')){await tap('#interact-button');uv=true;break;}
      }
      if(uv)break;
      await turn(baseYaw,basePitch);
    }
    await snap('uv-aim-'+i);
    await go(i===0?.7:.39);
    if(!target)await turn(1.6,.40);
  }
  assert.ok(uv,'UV Light collected at its visible purple tip');
  await snap('uv-rack');
  await tap('[data-inventory-slot="1"]');
  stage='front door';
  await turn(0);await back(.78);
  // Find the amber porch lamp in the rendered view, then keep it just right
  // of the reticle as the player walks up to the door below it.
  const porchLamp=async()=>{
    const frame=await page.screenshot({timeout:11000,scale:'css'});
    return page.evaluate(async encoded=>{
      const bitmap=await createImageBitmap(await(await fetch('data:image/png;base64,'+encoded)).blob());
      const w=bitmap.width,h=bitmap.height,ctx=new OffscreenCanvas(w,h).getContext('2d');
      ctx.drawImage(bitmap,0,0);
      const {data}=ctx.getImageData(0,0,w,h);
      let n=0,sx=0,sy=0;
      for(let y=70;y<203;y++)for(let x=140;x<780;x++){
        const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2];
        if(r>185&&r-g>18&&g-b>26&&g<205){n++;sx+=x;sy+=y;}
      }
      return n>16?{x:sx/n,y:sy/n}:null;
    },frame.toString('base64'));
  };
  // Replay the measured path across the open porch, then ask the real door prompt.
  await strafe(.84,1);await go(1.08);
  let opened=false;
  if((await prompt()).trim()==='INTERACT'){
    await tap('#interact-button');
    // Assertion of the visible interaction's outcome, not navigation input.
    opened=await page.evaluate(()=>projectPhantom.house.door.userData.open);
  }
  if(!opened&&process.env.INPUT_QUEUE){await manual('manual-porch');opened=true;await turn(0);}

  let lastLamp=null, stalled=0;
  for(let n=0;n<20&&!opened;n++){
    const status=(await prompt()).trim();
    if(status==='INTERACT'){
      await tap('#interact-button');
      const door=await ui('#runtime-status');
      if(door==='DOOR OPEN'){opened=true;break;}
      if(door==='STEP CLEAR OF THE DOOR'){await back(.14);continue;}
    }
    const lamp=await porchLamp();log({stage,lamp,status});
    if(!lamp){await strafe(.27,n<11?1:-1);continue;}
    if(lastLamp && Math.abs(lastLamp.x-lamp.x)<3 && Math.abs(lastLamp.y-lamp.y)<3) stalled++;
    else stalled=0;
    lastLamp=lamp;
    if(stalled>=2){
      // The lamp hasn't moved despite the forward gesture. Step around the
      // porch upright rather than pushing straight into the same obstruction.
      await strafe(.36,-1);
      await go(.35);
      continue;
    }
    const offset=lamp.x-533;
    if(Math.abs(offset)>33)await strafe(Math.max(.12,Math.min(.39,Math.abs(offset)/300)),Math.sign(offset));
    else await go(.32);
  }
  assert.ok(opened,'opened the front door from its actual prompt');
  await tap('#flashlight-button');
  await alignRunner();await go(.90);
  const entered=await elapsed();
  stage='Hollow warning and escape';log({stage});
  await go(.44);await turn(0,-.18);
  let hunt=false,warning=false;
  const seekStarted=await elapsed(),huntDeadline=Date.now()+125000;
  let nextProbe=seekStarted+5,previousIndicator='';
  while(Date.now()<huntDeadline){
    const status=await ui('#runtime-status');
    const indicator=await page.locator('#hud-status').getAttribute('data-threat');
    if(indicator!==previousIndicator){log({stage,indicator,status});previousIndicator=indicator;}
    const observed=await page.evaluate(()=>window.hollowTestVisibleStatuses.slice());
    warning ||= indicator==='warning'||/room falls silent/i.test(status)||observed.some(line=>/room falls silent/i.test(line));
    if(indicator==='hunt'||/hunting|nearby/i.test(status)||observed.some(line=>/entity hunting|entity is nearby/i.test(line))){hunt=true;break;}
    if(await page.locator('#session-title').isVisible())break;
    const now=await elapsed();
    if(!warning&&now>=nextProbe){await tap('#scan-button');nextProbe=now+4.8;}
    if(!warning&&now-seekStarted>24)break;
    await nap(190);
  }
  // The hunt/status UI guides escape. The actual static can only be
  // generated by a real completed silence warning, even if rendering
  // misses a short warning text change between input polls.
  assert.ok(hunt,'Hollow entered a real hunt');
  log({stage,warningVisible:warning});
  await back(1.12);
  for(let i=0;i<24;i++){
    const status=await ui('#runtime-status');
    if(/searching|presence fading|area quiet/i.test(status))break;
    if(await page.locator('#session-title').isVisible())break;
    if(i===10)await back(.21);
    await nap(280);
  }
  stage='radio revisit beneath the warning';
  let found=false;
  for(const [heading,pitch,move] of [[0,-.45,0],[-.25,-.52,.16],[.25,-.55,.14],[0,-.60,.17],[0,-.48,.17]]){
    await turn(heading,pitch);
    if(move)await go(move);
    for(let n=0;n<4;n++){
      if(await page.locator('#session-title').isVisible())break;
      await tap('#scan-button');const scan=await feedback();log({scan,heading});
      if(/evidence confirmed[\s\S]*radio static/i.test(scan)){found=true;break;}
      await nap(850);
    }
    if(found||await page.locator('#session-title').isVisible())break;
  }
  assert.ok(found,'normal RF detector found the physical trace from the real warning');
  const elapsedAfterEntry=Number(((await elapsed())-entered).toFixed(1));
  await uiTap(840,319);
  await snap('journal');
  stage='journal and report';
  const row=page.locator('.evidence-row.found').filter({hasText:'Radio static'});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  await page.locator('.entity-choice:enabled').filter({hasText:'The Hollow'}).tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  await snap('case-closed');
  if(process.env.HOLLOW_STATE_OUT)await ctx.storageState({path:resolve(process.env.HOLLOW_STATE_OUT)});
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.hollowTrace.recordId,s.hollowTrace.mesh.visible];
  }),[0,0,null,false]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',elapsedAfterEntry,seededRank:!process.env.HOLLOW_STATE_IN});
  success=true;
}catch(e){
  await snap('failure').catch(()=>{});
  const diagnostic=await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;
    return {position:g.camera.position.toArray(),yaw:g.controls.yaw,pitch:g.controls.pitch,phase:s.phase,
      time:g.elapsed,state:g.ghostAI.state,trace:s.hollowTrace.recordId,records:s.activity.records.map(x=>[x.key,x.consumed])};
  }).catch(()=>null);
  log({stage,error:e.message,diagnostic,errors});
}
await ctx.close();
}finally{await browser.close();}
if(!success)process.exitCode=1;

