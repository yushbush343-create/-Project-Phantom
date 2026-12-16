// Opt-in Chromium touch route on a normally rolled case. Default is a
// Clearance 4 QA save, not a claim of earned progression or Android testing.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const out=process.env.DISCOVERY_OUTPUT||'/tmp/drowned-live';
await mkdir(out,{recursive:true});
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let success=false;
try {
const ctx=await browser.newContext({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53,
  storageState:process.env.DROWNED_STATE_IN||undefined});
if(!process.env.DROWNED_STATE_IN)await ctx.addInitScript(()=>{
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
    const until=Date.now()+Math.max(7000, seconds*12000);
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
  let drowned=false;
  for(let n=0;n<32;n++){
    await tap('#menu-play');
    drowned=await page.evaluate(()=>projectPhantom.session.ghostCase.behaviorProfile==='drowned');
    log({briefing:n+1,drowned});
    if(drowned)break;
    await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  }
  assert.ok(drowned,'Drowned rolled in normal briefing');
  await tap('#begin-case');
  // Use the same left rack approach as the field-tested Ashen route.
  // The Thermometer is in the upper row toward the porch.
  stage='Thermometer rack';log({stage});
  await turn(.83);await go(2.38);await turn(0);await back(1.36);
  await go(1.29);
  let spirit=false;
  for(const [heading,elevation] of [[1.56,.52],[1.47,.47],[1.32,.55],[1.71,.52],[1.86,.55],[1.55,.39],[1.69,.65],[1.23,.45],[2.04,.52]]){
    await turn(heading,elevation);
    const status=await prompt();log({heading,elevation,status});
    if(status.includes('PICK UP THERMOMETER')){
      await tap('#interact-button');spirit=true;break;
    }
  }
  assert.ok(spirit,'Thermometer is collected from its visible rack prompt');
  await snap('rack');
  stage='front door';log({stage});
  // Back to the equipment path, then walk along the frontage.
  await turn(0);await back(1.29);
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
  await alignRunner();await go(.76);await snap("foyer");
  const entered=await elapsed(), enteredWall=Date.now();
  stage='kitchen and west rear passage';log({stage});
  // Take the tested kitchen entrance before turning toward the rear wing.
  await go(.55);await strafe(1.28,-1);await snap("kitchen-turn");await go(2.55);
  await strafe(.62,-1);await go(1.49);
  await snap('rear-approach');
  stage='laundry condensation';log({stage});
  // The visible washer is right of the sink and west closet. Cross to
  // its open side before scanning, instead of reading across the room.
  await turn(0);await strafe(.85,1);await go(.67);
  let found=false;
  for(const [heading,side,move] of [[.05,0,.50],[-.28,1,.23],[-.36,0,.42],[-.73,0,.33],[-1.14,1,.24],[-.52,0,.37]]){
    await turn(heading,.04);
    if(move)await joystick(move,{side,forward:side?0:1});
    await tap("#scan-button");
    if(await page.locator('#session-title').isVisible())break;
    const scan=await feedback();
    log({scan,heading,elapsed:await elapsed()});
    if(/evidence confirmed[\s\S]*cold spot/i.test(scan)){found=true;break;}
    if(await page.locator('#session-title').isVisible())break;
  }
  assert.ok(found,'Thermometer confirms Cold Spot through ordinary touch');
  const elapsedAfterEntry=Number(((await elapsed())-entered).toFixed(1));
  const timeToClue=Math.round((Date.now()-enteredWall)/1000);
  await snap('condensation');
  await uiTap(840,319);
  await snap('journal');
  stage='journal and report';
  const row=page.locator('.evidence-row.found').filter({hasText:'Cold spot'});
  assert.equal(await row.count(),1);
  assert.match(await row.textContent(),/FIELD CONFIRMED/i);
  await page.locator('.entity-choice:enabled').filter({hasText:'The Drowned'}).tap();await tap('#submit-identification');
  assert.match(await ui('#session-title'),/case closed/i);
  await snap('case-closed');
  if(process.env.DROWNED_STATE_OUT)await ctx.storageState({path:process.env.DROWNED_STATE_OUT});
  await tap('#replay-case');
  assert.deepEqual(await page.evaluate(()=>{
    const s=projectPhantom.session;
    return [s.found.size,s.activity.records.length,s.washerCold.pane.visible];
  }),[0,0,false]);
  assert.deepEqual(errors,[]);
  log({result:'PASS',elapsedAfterEntry,wallSeconds:timeToClue,seededRank:!process.env.DROWNED_STATE_IN});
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

