import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseline = process.env.BASELINE === '1';
const blackthornArt = process.env.BLACKTHORN_ART === '1' && !baseline;
const polterCase = process.env.POLTER_CASE === '1' && !baseline;
const polterEarn = process.env.POLTER_EARN === '1' && !baseline;
const echoEarn = process.env.ECHO_EARN === '1' && !baseline;
const echoCase = process.env.ECHO_CASE === '1' && !baseline;
const skillCampaign = process.env.SKILL_CAMPAIGN === '1' && !baseline;
const perkCampaign = process.env.PERK_CAMPAIGN === '1' && !baseline;
const classCampaign = process.env.CLASS_CAMPAIGN === '1' && !baseline;
const wraithCampaign = (process.env.WRAITH_CAMPAIGN === '1' || echoEarn || echoCase || classCampaign || perkCampaign || skillCampaign || polterEarn || polterCase) && !baseline;
const coldRun = (process.env.COLD_SPOT === '1' || wraithCampaign) && !baseline;
const notesRun = process.env.JOURNAL_NOTES === '1' && coldRun;
const out = process.env.DISCOVERY_OUTPUT ?? '/tmp/phantom-discovery';
const runs = Number(process.env.DISCOVERY_RUNS ?? (polterEarn ? 6 : polterCase ? 4 : skillCampaign ? 5 : 3));
const attempt = Number(process.env.DISCOVERY_START ?? 1);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args:
  ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const nap = ms => new Promise(resolve => setTimeout(resolve, ms));
let failed = 0, skillPassed = false, polterReady = false, polterSolved = false;

const mobile={viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.8};
const campaign = wraithCampaign ? await browser.newContext({...mobile,storageState:process.env.WRAITH_STATE_IN || undefined}) : null;
try {
for (let run = attempt; run < attempt + runs; run++) {
  let skillCase = false;
  const perkCase = perkCampaign && run >= 3;
  const classCase = classCampaign && run >= 3;
  const wraithCase = wraithCampaign && !echoEarn && !echoCase && !classCampaign && !perkCampaign && !skillCampaign && !polterEarn && !polterCase && run >= 3;
  const page = campaign ? await campaign.newPage() : await browser.newPage(mobile);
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
  let enteredAt=null, outsideSeconds=null, discovered=null, coldDiscovered=null, stage='loading';
  const diagnostic = () => page.evaluate(() => {
    const g=projectPhantom,s=g.session,p=g.camera.position;
    return {position:[p.x,p.z], elapsed:g.elapsed, profile:s.entityIndex,
      ghost:g.ghostAI.state, ghostPosition:[g.ghostAI.group.position.x,g.ghostAI.group.position.z], phased:s.phase, found:[...s.found],
      disturbance: s.displaced ? { active:s.displaced.active, age:s.displaced.age, bookX:s.displaced.prop.position.x } : null,
      foyer:s.foyerGrid?{record:s.foyerGrid.recordId,shift:s.foyerGrid.shift,visible:s.foyerGrid.pattern.visible}:null,
      cold:s.activity.records.filter(r=>r.key==='cold').map(({consumed})=>consumed),
      condensation:s.coldSpot?.pane.visible,
      writing:s.automaticWriting ? {shown:s.automaticWriting.ink.visible,record:s.automaticWriting.recordId,age:s.automaticWriting.age} : null,
      uv:s.wraithTrail ? {visible:s.wraithTrail.group.visible,record:s.wraithTrail.recordId,anchor:s.wraithTrail.anchor.toArray(),strides:s.wraithTrail.steps.prints.length} : null,
      displaced:s.activity.records.filter(r=>r.key==='displaced').map(({x,z,consumed})=>({x,z,consumed}))};
  });
  try {
    await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT || 5173));await page.waitForFunction(()=>window.projectPhantom);
    await tap('#menu-settings'); await tap('[data-graphics-preset="performance"]'); await tap('#hud-close');
    if(polterCase) assert.match(await ui('#profile-level'),/LVL 0[3-9]|LVL 10/, 'Clearance is earned before the Poltergeist route');
    if(skillCampaign)skillCase=(await ui('#profile-level')).trim()==='LVL 02';
    if(skillCase){
      stage='buy and equip Focused Listening using earned credits';
      await tap('#menu-open-store');
      assert.match(await ui('#store-level'),/LEVEL 02/);
      assert.equal((await ui('#store-credits')).trim(),'320');
      await tap('[data-store-tab="skills"]');
      const button='[data-skill-action="focused-listening"]';
      assert.match(await ui(button),/BUY PERMANENTLY/i);
      await tap(button);
      assert.equal((await ui('#store-credits')).trim(),'220');
      assert.match(await ui(button),/^EQUIP$/i);
      await tap(button);
      assert.match(await ui(button),/EQUIPPED/i);
      await snap('00-focused-listening-purchased');
      await tap('#store-close');
    }
    if(perkCase){
      stage='buy and equip Quiet Scan using earned credits';
      await tap('#menu-open-store');
      assert.match(await ui('#store-level'),/LEVEL 02/);
      assert.equal((await ui('#store-credits')).trim(),'320');
      await tap('[data-store-tab="perks"]');
      const button='[data-perk-action="quiet-scan"]';
      assert.match(await ui(button),/BUY PERMANENTLY/i);
      await tap(button);
      assert.equal((await ui('#store-credits')).trim(),'230');
      assert.match(await ui(button),/^EQUIP$/i);
      await tap(button);
      assert.match(await ui(button),/EQUIPPED/i);
      await snap('00-quiet-scan-purchased');
      await tap('#store-close');
    }
    if(classCase){
      stage='buy and equip Scout from legitimately earned clearance';
      await tap('#menu-open-store');
      assert.match(await ui('#store-level'),/LEVEL 02/);
      assert.equal((await ui('#store-credits')).trim(),'320');
      await tap('[data-store-tab="classes"]');
      assert.match(await ui('[data-class-action="scout"]'),/BUY PERMANENTLY/i);
      await tap('[data-class-action="scout"]');
      assert.equal((await ui('#store-credits')).trim(),'200');
      assert.match(await ui('[data-class-action="scout"]'),/^EQUIP$/i);
      await tap('[data-class-action="scout"]');
      assert.match(await ui('[data-class-action="scout"]'),/EQUIPPED/i);
      await snap('00-scout-purchased');
      await tap('#store-close');
    }
    if(echoCase){
      stage='buy the earned Residue Sampler';
      await tap('#menu-open-store');
      assert.match(await ui('#store-level'),/LEVEL 04/);
      const credits=Number((await ui('#store-credits')).replaceAll(',',''));
      assert.ok(credits>=120);
      await snap('00-earned-clearance');
      await tap('[data-buy-tool="residue-sampler"]');
      assert.equal(Number((await ui('#store-credits')).replaceAll(',','')),credits-120);
      await snap('00b-sampler-purchased');
      await tap('#store-close');
    }
    if(wraithCase){
      stage='earn and buy the RF Detector at Field Supply';
      await tap('#menu-open-store');
      assert.match(await ui('#store-level'),/LEVEL 02/);
      assert.equal((await ui('#store-credits')).trim(),'320');
      await snap('00-earned-clearance');
      await tap('[data-buy-tool="rf-detector"]');
      assert.equal((await ui('#store-credits')).trim(),'220');
      await snap('00b-detector-purchased');
      await tap('#store-close');
    }
    await tap('#menu-play');
    if(skillCase)assert.match(await ui('.brief-field-skill'),/Focused Listening/i);
    if(perkCase)assert.match(await ui('.brief-field-perk'),/Quiet Scan/i);
    if(classCase)assert.match(await ui('.brief-field-class'),/Scout/i);
    await tap('#begin-case');
    stage='right rack: amber porch sign';
    await turn(-.83); await joystick(2.32); // Diagonal beside the porch.
    await pickup('FLASHLIGHT',-1.59,.42); await snap('01-flashlight-rack');
    if(polterCase){
      stage='Laser Projector on the recording rack';
      await turn(0);await joystick(.46,{forward:-1});
      await pickup('LASER PROJECTOR',-1.59,.49);await snap('01b-projector-rack');
      await turn(0);await joystick(.46);
    }
    if(echoCase){
      stage='Writing Book on the recording rack';
      await turn(0);await joystick(.91,{forward:-1});
      await pickup('WRITING BOOK',-1.59,.49);await snap('01b-writing-book');
      await turn(0);await joystick(.91);
    }
    stage='left rack: opposite wall';
    await turn(1.85); await joystick(3.55); // Cross the yard, parallel to the frontage.
    await pickup('MOTION SENSOR',1.64,0); await snap('02-motion-sensor-rack');
    if (coldRun) {
      stage='thermometer on the upper bay';
      await turn(0); await joystick(.84); await joystick(.34,{side:-1,forward:0});
      await pickup('THERMOMETER',1.65,.51); await snap('02b-thermometer-rack');
      await turn(0); await joystick(.34,{side:1,forward:0}); await joystick(.84,{forward:-1});
      if(wraithCase){
        stage='UV Light on the upper middle bay';
        await joystick(.29);await joystick(.34,{side:-1,forward:0});
        await pickup('UV LIGHT',1.63,.50);await snap('02c-uv-light-rack');
        await turn(0);await joystick(.34,{side:1,forward:0});await joystick(.29,{forward:-1});
      }
    }
    if(run===3 && !wraithCase && !echoCase && !classCase && !perkCase && !skillCase){while(await elapsed()<25)await nap(160);}
    outsideSeconds=await elapsed();
    stage='front door';
    // Walk up from the left equipment wall and sidestep along the visible
    // frontage. Stop when the same Interact prompt a player sees appears.
    await turn(0);
    // With three rack pickups the approach can line up with a porch post.
    // Sidestep along the front path, a little farther from the façade.
    await joystick(coldRun ? .20 : .74);
    let doorPrompt=false;
    for(let step=0;step<12;step++){
      if((await prompt()).trim()==='INTERACT'){
        await tap('#interact-button'); doorPrompt=true; break;
      }
      await joystick(.21,{side:1,forward:0});
    }
    if(coldRun && !doorPrompt) {
      // If the door never offered Interact from the yard, move slightly in
      // and look for the visible prompt on the return pass along the porch.
      await joystick(.17);
      for(let step=0;step<12;step++){
        if((await prompt()).trim()==='INTERACT'){
          await tap('#interact-button'); doorPrompt=true; break;
        }
        await joystick(.21,{side:-1,forward:0});
      }
    }
    assert.ok(doorPrompt,'Aimed at the front door using the visible Interact prompt');
    assert.ok(await page.evaluate(()=>projectPhantom.house.door.userData.open),'The Interact tap opened the front door');
    await alignRunner();
    if(skillCampaign || polterEarn || polterCase || blackthornArt){
      // Center the visible runner again near the porch, before crossing.
      await joystick(.72);
      await alignRunner();
      await joystick(.72);
    } else await joystick(wraithCase || echoCase ? 1.54 : 1.32);
    enteredAt=Date.now();
    assert.ok(await page.evaluate(()=>projectPhantom.camera.position.z<6.06 && projectPhantom.house.door.userData.open), 'Crossed the actual front threshold through the open door'); 
    await tap('#flashlight-button');
    await snap('03-foyer');
    if(polterCase){
      stage='listen near the foyer and retreat from a visible hunt';
      let hunted=false;
      try {
        await page.locator('#hud-status[data-threat="hunt"]').waitFor({state:'visible',timeout:32000});
        hunted=true;
      } catch {}
      if(hunted){
        // Let a real chase reach the foyer. Retreat on the game's proximity warning.
        await page.waitForFunction(()=>/ENTITY IS NEARBY/i.test(document.querySelector('#runtime-status').textContent),null,{timeout:10000}).catch(()=>{});
        await joystick(1.08,{forward:-1});
        await page.locator('#hud-status[data-threat="cooldown"]').waitFor({state:'visible',timeout:55000});
        await joystick(.92);
      }
      stage='look for a break in the grid on the foyer console';
      await turn(0);await joystick(.42,{side:-1,forward:0});
      await tap('[data-inventory-slot="1"]');
      const green=async()=>{
        const frame=await page.screenshot({timeout:11000,scale:'css'});
        return page.evaluate(async encoded=>{
          const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob());
          const cv=new OffscreenCanvas(bitmap.width,bitmap.height), ctx=cv.getContext('2d');
          ctx.drawImage(bitmap,0,0);const {data}=ctx.getImageData(220,125,420,156);
          let pixels=0;
          for(let i=0;i<data.length;i+=4) if(data[i+1]>=140 && data[i+1]>data[i]+25 && data[i+1]>data[i+2]+14)pixels++;
          return pixels;
        },frame.toString('base64'));
      };
      let aimed=false;
      for(const heading of [2.79,2.56,2.34,2.12,1.92]){
        await turn(heading,-.12);
        if(await green()>55){aimed=true;break;}
      }
      assert.ok(aimed,'Projected grid must appear above the foyer console');
      // Approach the visible projection slightly so the player's scan is in reach.
      await joystick(.24);
      await tap('#flashlight-button');
      const samples=[];
      let flicker=false;
      for(let step=0;step<33;step++){
        samples.push(await green());
        if(Math.max(...samples)>45 && Math.max(...samples)-Math.min(...samples)>38){flicker=true;break;}
        await nap(210);
      }
      assert.ok(flicker,`Visible foyer grid did not flicker: ${samples.join(',')}`);
      await snap('04-projected-grid');
      await tap('[data-inventory-slot="0"]');await tap('#scan-button');
      await tap('#journal-button');
      assert.equal(await page.locator('.evidence-row.found').filter({hasText:'Laser Grid Interruption'}).count(),0);
      await tap('#close-journal');
      await tap('[data-inventory-slot="1"]');await tap('#scan-button');
      assert.match(await ui('#scan-feedback'),/EVIDENCE CONFIRMED.*LASER GRID INTERRUPTION/is);
      await snap('05-grid-confirmed');
      await tap('#scan-button');
      await tap('#journal-button');
      assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Poltergeist']);
      assert.equal(await page.locator('.evidence-row.found').filter({hasText:'Laser Grid Interruption'}).count(),1);
      await snap('06-journal-grid');
      await tap('.entity-choice:enabled');await tap('#submit-identification');
      assert.match(await ui('#session-title'),/case closed/i);
      const seconds=Math.round((Date.now()-enteredAt)/1000);
      await tap('#replay-case');
      assert.deepEqual(await page.evaluate(()=>{const s=projectPhantom.session,f=s.foyerGrid;return [f.recordId,f.pattern.visible,f.vase.position.equals(f.rest),s.found.size];}),[null,false,true,0]);
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({run,polterCase:true,gridSeconds:seconds,hunted,repeat:'blocked',replay:'clear'}));
      polterSolved=true;break;
    }
    if(echoCase){
      stage='draw the hunt and break sight at the open front door';
      await tap('[data-inventory-slot="1"]');
      // Watch the hall from the runner until the visible hunt warning, then
      // back through the door. The search occurs with the simulation running.
      const hunt=page.locator('#hud-status[data-threat="hunt"]');
      const search=page.locator('#hud-status[data-threat="search"]');
      const fading=page.locator('#hud-status[data-threat="cooldown"]');
      await hunt.waitFor({state:'visible',timeout:105000});
      await turn(0);
      await joystick(.86,{forward:-1});
      await search.waitFor({state:'visible',timeout:26000});
      await snap('04-echo-search');
      await fading.waitFor({state:'visible',timeout:52000});
      stage='look for ink in the visitor register by the door';
      await joystick(.68);
      await turn(2.04,-.36);
      const frame=await page.screenshot({path:`${out}/${run}-05-written-page.png`,timeout:11000,scale:'css'});
      const pigment=await page.evaluate(async encoded=>{
        const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob());
        const canvas=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=canvas.getContext('2d');
        ctx.drawImage(bitmap,0,0);
        const {data}=ctx.getImageData(230,125,425,200);
        let count=0;
        for(let i=0;i<data.length;i+=4){
          const r=data[i],g=data[i+1],b=data[i+2];
          if(r>29&&r-g>9&&b-g>7&&r-b>1)count++;
        }
        return count;
      },frame.toString('base64'));
      assert.ok(pigment>30,`Fresh burgundy writing should be visible in the folio (${pigment} pixels)`);
      stage='copy fresh writing with the field book';
      // Walk toward the lit register: the clue must still be within the
      // standard instrument range, not scanned from the other end of the hall.
      await joystick(.24);
      await tap('#scan-button');
      const scan=await ui('#scan-feedback');
      assert.match(scan,/evidence confirmed.*automatic writing/is);
      const inkSeconds=Math.round((Date.now()-enteredAt)/1000);
      await tap('#journal-button');
      assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Echo']);
      assert.match(await ui('.evidence-row.found'),/automatic writing/i);
      await snap('06-echo-deduction');
      assert.equal((await diagnostic()).profile,2,'Echo selected by normal case logic');
      await tap('.entity-choice:enabled');await tap('#submit-identification');
      assert.match(await ui('#session-title'),/case closed/i);
      assert.equal(await ui('[data-case-gross]'),'+140');
      assert.equal(await ui('[data-case-spend]'),'−120');
      assert.equal(await ui('[data-case-net]'),'+20');
      await tap('#replay-case');
      const reset=await diagnostic();
      assert.equal(reset.writing.shown,false);
      assert.equal(reset.writing.record,null);
      assert.equal(reset.found.length,0);
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({run,echoCase:true,inkSeconds,pigment,reset:'pass'}));
      continue;
    }
    if(wraithCase){
      stage='look for the UV trail on reachable floors';
      await tap('[data-inventory-slot="3"]');
      // Stay on the runner at the threshold so the doorway is one step back.
      await turn(0,-.69);
      await joystick(.12,{forward:-1});
      const footprintPixels=async()=>{
        const shot=await page.screenshot({timeout:11000,scale:'css'});
        return page.evaluate(async encoded=>{
          const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob());
          const canvas=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=canvas.getContext('2d');
          ctx.drawImage(bitmap,0,0);
          const x0=140,y0=140,w=475,h=183,{data}=ctx.getImageData(x0,y0,w,h);
          let n=0,xs=0,ys=0;
          for(let y=0;y<h;y++)for(let x=0;x<w;x++){
            const i=(y*w+x)*4, r=data[i],g=data[i+1],b=data[i+2];
            if(b>100 && b-r>5 && r-g>7 && b-g>16){n++;xs+=x+x0;ys+=y+y0;}
          }
          return n>24?{n,x:xs/n,y:ys/n}:null;
        },shot.toString('base64'));
      };
      let seen=null;
      const end=Date.now()+170000;
      let retreated=false;
      for(let j=0;Date.now()<end && !seen;j++){
        assert.equal(await page.locator('#replay-case').isVisible(),false,'Caught before finding the UV trace');
        if(!retreated && await page.locator('#hud-status[data-threat="hunt"]').isVisible()){
          // The hunt indicator is visible on the HUD. Break sight at the
          // open front door and return after the threat subsides.
          retreated=true;
          await turn(0,-.57);
          await joystick(.59,{forward:-1});
        }
        const views=retreated?[[.42,-.55],[0,-.62],[-.42,-.55]]:[[.73,-.86],[0,-.77],[-.73,-.86],[.52,-.54],[-.52,-.54]];
        await turn(...views[j%views.length]);
        seen=await footprintPixels();
        if(!seen)await nap(180);
      }
      assert.ok(seen,'Looked for purple floor impressions, not at hidden trace coordinates');
      await snap('04-visible-uv');
      await tap('[data-inventory-slot="0"]');
      assert.equal(await footprintPixels(),null,'Ordinary light hides the trace pixels');
      await tap('[data-inventory-slot="3"]');
      await nap(320);
      stage='approach and scan the visible prints';
      let confirmed=false;
      for(let j=0;j<4;j++){
        const target=await footprintPixels();
        if(target) await turn(yaw-(target.x-457)*.0016,pitch-(target.y-200)*.0011);
        await tap('#scan-button');
        if(/evidence confirmed.*ultraviolet trace/is.test(await ui('#scan-feedback'))){confirmed=true;break;}
        await joystick(.23);
      }
      assert.ok(confirmed,'UV Light confirms the real trail at close range');
      const uvSeconds=Math.round((Date.now()-enteredAt)/1000);
      // A real hunt may still be in progress. Open the journal immediately
      // instead of lingering for a screenshot or a redundant scan; the
      // separate browser regression covers duplicate rejection.
      await tap('#journal-button');
      assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Wraith']);
      assert.match(await ui('.evidence-row.found'),/ultraviolet trace/i);
      await snap('06-wraith-deduction');
      const actual=await diagnostic();
      assert.equal(actual.profile,1,'Wraith selected by normal case logic');
      await tap('.entity-choice:enabled');await tap('#submit-identification');
      assert.match(await ui('#session-title'),/case closed/i);
      assert.equal(await ui('[data-case-gross]'),'+140');
      assert.equal(await ui('[data-case-spend]'),'−100');
      assert.equal(await ui('[data-case-net]'),'+40');
      await tap('#replay-case');
      assert.deepEqual(await page.evaluate(()=>{const s=projectPhantom.session;return {recordId:s.wraithTrail.recordId,visible:s.wraithTrail.group.visible,count:s.found.size};}),{recordId:null,visible:false,count:0});
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({run,wraithCase:true,uvSeconds,prepSeconds:Math.round(outsideSeconds),exposedPixels:seen.n,retreated,reset:'pass'}));
      continue;
    }
    stage='first investigation';
    // Probe by watching the living-room coffee table and listening, not by
    // using debug coordinates. Look slightly down so the tabletop is in frame.
    await turn(0,-.12);
    if(baseline) {
      const before=await diagnostic();
      const until=Date.now()+18000;
      while(Date.now()<until) {
        if(await page.locator('#replay-case').isVisible())break;
        await nap(400);
      }
      if(!await page.locator('#replay-case').isVisible()) {
        await tap('[data-inventory-slot="0"]'); await tap('#scan-button');
        await tap('[data-inventory-slot="1"]'); await tap('#scan-button');
      }
      await snap('04-no-visible-clue');
      console.log(JSON.stringify({run,baseline,outsidePreparationSeconds:outsideSeconds, elapsedInFoyer:before.elapsed,entered:before.position,baselineAfter:await diagnostic(),
        note:'Observed the living room via normal controls; baseline has no localized Displaced Objects cue.'}));
      continue;
    }
    await tap('[data-inventory-slot="0"]'); // An unsuitable tool, with the beam still lit.
    await turn(0,-.20);
    const ledger = async (name=null) => {
      const frame=await page.screenshot({path:name?`${out}/${run}-${name}.png`:undefined,timeout:11000,scale:"css"});
      return page.evaluate(async ({encoded,art})=>{
        const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob());
        const canvas=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=canvas.getContext('2d');
        ctx.drawImage(bitmap,0,0);
        const crop=ctx.getImageData(320,193,273,art?56:91),red=[];
        for(let y=0;y<crop.height;y++)for(let x=0;x<crop.width;x++){
          const i=(y*crop.width+x)*4, r=crop.data[i],g=crop.data[i+1],b=crop.data[i+2];
          if(r>99 && r<190 && r-g>22 && g-b>8)red.push(x+320);
        }
        red.sort((a,b)=>a-b);
        return red.length>45?red[Math.floor(red.length*.5)]:null;
      },{encoded:frame.toString('base64'),art:blackthornArt});
    };
    const startX=await ledger('04-ledger-before');
    assert.notEqual(startX,null,'The brown ledger was visible in the flashlight beam');
    let movedX=null;
    if(skillCase){
      await tap('#skill-button');
      assert.match(await ui('#skill-button'),/SKILL · (?:1[012]|9)s/);
      await snap('04b-focused-listening-active');
    }
    const deadline=enteredAt+175000;
    while(Date.now()<deadline){
      assert.equal(await page.locator('#replay-case').isVisible(),false,'Caught before a perceivable disturbance');
      const x=await ledger();
      if(x!==null && x-startX>38){movedX=x;break;}
      await nap(350);
    }
    assert.notEqual(movedX,null,'The ledger must visibly slide right in the rendered scene before approaching');
    await snap('05-ledger-shifted');
    stage='scan near the visibly moved book';
    await joystick(.45);
    await tap('#scan-button');
    const wrong=await ui('#scan-feedback');
    assert.doesNotMatch(wrong,/evidence confirmed/i);
    assert.ok(await page.evaluate(()=>projectPhantom.session.activity.records.some(r=>r.key==='displaced'&&!r.consumed)),'Wrong tool leaves the natural trace unconsumed');
    await tap('[data-inventory-slot="1"]');
    await tap('#scan-button');
    assert.match(await ui('#scan-feedback'),/evidence confirmed.*displaced objects/is);
    discovered=Date.now()-enteredAt;
    assert.ok(discovered<180000,'Confirm the first clue within three minutes of entry');
    await snap('06-first-clue');
    await tap('#scan-button');
    assert.equal(await page.evaluate(()=>projectPhantom.session.found.size),1,'Second scan awards no duplicate');
    stage='journal and natural restart';
    await tap('#journal-button');
    assert.match(await ui('.evidence-row.found'),/displaced objects/i);
    if (coldRun) {
      assert.equal(await page.locator('.entity-choice:enabled').count(),3,'The ledger alone fits every suspect');
      await tap('#close-journal');
      stage='look at fogged photograph, left of the ledger';
      await turn(.49,-.44);
      const frame=await page.screenshot({path:`${out}/${run}-06b-fogged-glass.png`,timeout:11000,scale:'css'});
      const wetPixels=await page.evaluate(async encoded=>{
        const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob());
        const canvas=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=canvas.getContext('2d');
        ctx.drawImage(bitmap,0,0);
        const {data}=ctx.getImageData(365,136,178,125);
        let count=0;
        for(let i=0;i<data.length;i+=4){
          const [r,g,b]=[data[i],data[i+1],data[i+2]];
          if(b>100 && b-r>12 && g-r>9 && Math.abs(b-g)<15)count++;
        }
        return count;
      },frame.toString('base64'));
      assert.ok(wetPixels>180,`Photograph condensation must be visible (cool pixels: ${wetPixels})`);
      await tap('#scan-button'); // Motion sensor is still held.
      assert.match(await ui('#scan-feedback'),/wrong instrument.*thermometer/is);
      assert.deepEqual((await diagnostic()).cold,[false],'Wrong instrument did not consume Cold spot');
      await tap('[data-inventory-slot="2"]');
      await tap('#scan-button');
      assert.match(await ui('#scan-feedback'),/evidence confirmed.*cold spot/is);
      coldDiscovered=Date.now()-enteredAt;
      await snap('06c-cold-scan');
      await tap('#scan-button');
      assert.equal(await page.evaluate(()=>projectPhantom.session.found.size),2,'Second thermometer scan awards no duplicate');
      await tap('#journal-button');
      assert.equal(await page.locator('.evidence-row.found').count(),2);
      assert.deepEqual(await page.locator('.entity-choice:enabled strong').allTextContents(),['The Revenant','The Wraith']);
      assert.match(await ui('.entity-choice:disabled'),/The Echo.*RULED OUT/is);
    }
    await snap('07-journal');
    if(notesRun){
      stage='mark a personal clue and cross out a suspect';
      await tap('#journal-notes');
      await tap('[data-evidence-note="whisper"]');
      assert.match(await ui('[data-evidence-note="whisper"]'),/Observed/i);
      await tap('[data-suspect-note="wraith"]');
      assert.equal(await page.locator('[data-suspect-note="wraith"]').getAttribute('aria-pressed'),'true');
      await snap('07b-notebook');
      await tap('#journal-notes');
      assert.match(await ui('[data-entity="1"]'),/CROSSED OUT/);
      assert.equal(await page.locator('.evidence-row.found').count(),2);
      await snap('07c-deduction');
    }
    const shown=await diagnostic();
    await page.locator('.entity-choice:enabled').first().tap({timeout:5500});
    assert.equal(await page.locator('#replay-case').isVisible(),false,'Opening a possible match must not end the investigation');
    await snap('08-review-identification');
    await tap('#cancel-identification');
    assert.match(await page.locator('.evidence-row.found').first().innerText(),/displaced objects/i);
    await tap('#close-journal');
    assert.equal(await page.locator('#scan-button').isVisible(),true,'Player can return to the field without filing a report');
    await tap('#journal-button');
    await page.locator('.entity-choice:enabled').first().tap({timeout:5500});
    await tap('#submit-identification');
    if(wraithCampaign){
      assert.match(await ui('#session-title'),/case closed/i);
      if(skillCase)assert.equal(await ui('[data-case-spend]'),'0','Owned skills are not rentals');
      if(perkCase)assert.equal(await ui('[data-case-spend]'),'0','Owned perks are not rentals');
      if(classCase)assert.equal(await ui('[data-case-spend]'),'0','Owned classes are not charged as a rental');
      await tap('#return-base');
      if(skillCase)assert.equal(await page.evaluate(()=>projectPhantom.session.progression.equippedSkill.id),'focused-listening');
      if(perkCase)assert.equal(await page.evaluate(()=>projectPhantom.session.progression.equippedPerk.id),'quiet-scan');
      if(classCase)assert.ok(await page.evaluate(()=>projectPhantom.session.progression.ownsClass('scout')),'Finishing keeps permanent ownership');
      if((run===2||echoEarn||polterEarn)&&process.env.WRAITH_STATE_OUT) await campaign.storageState({path:process.env.WRAITH_STATE_OUT});
      console.log(JSON.stringify({run,earned:true,classCase,perkCase,skillCase,ledgerSeconds:Math.round(discovered/1000),coldSeconds:Math.round(coldDiscovered/1000)}));
      if(skillCase){skillPassed=true;break;}
      if(polterEarn && (await ui('#profile-level')).trim()==='LVL 03'){polterReady=true;break;}
      continue;
    }
    await tap('#replay-case');
    const reset=await diagnostic();
    assert.equal(reset.found.length,0);
    assert.equal(reset.displaced.length,0);
    if(coldRun){assert.deepEqual(reset.cold,[]);assert.equal(reset.condensation,false);}
    assert.equal(reset.disturbance.active,false);
    assert.ok(Math.abs(reset.disturbance.bookX+.46)<.001,'The ledger returned to its original place');
    if(notesRun){
      await tap('#begin-case');await tap('#journal-button');await tap('#journal-notes');
      assert.match(await ui('[data-evidence-note="whisper"]'),/Unknown/i);
      assert.equal(await page.locator('[data-suspect-note="wraith"]').getAttribute('aria-pressed'),'false');
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({run,baseline,coldRun,notesRun,profile:['Revenant','Wraith','Echo'][shown.profile],discoverySeconds:Math.round(discovered/1000),
      coldSeconds:coldDiscovered===null?null:Math.round(coldDiscovered/1000),outsidePreparationSeconds:Math.round(outsideSeconds),beforeX:startX,afterX:movedX,wrong,reset:'pass'}));
  } catch(e) {
    failed++;
    console.log(JSON.stringify({run,baseline,stage,message:e.message,diagnostic:await diagnostic().catch(()=>null),errors}));
    await snap('failure').catch(()=>{});
  } finally {await page.close();}
}
} finally {await browser.close();}
if(polterEarn ? !polterReady : polterCase ? !polterSolved : skillCampaign ? !skillPassed : failed)process.exitCode=1;
