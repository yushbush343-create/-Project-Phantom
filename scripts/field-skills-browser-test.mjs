import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const key='project-phantom-profile-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
      xp:250,credits:500,ownedClasses:['scout'],equippedClassId:'scout',ownedPerks:['quiet-scan'],equippedPerkId:'quiet-scan'
    }));
  });
  const el=s=>page.locator(s),tap=s=>el(s).tap(),text=s=>el(s).innerText();
  const skill=id=>`[data-skill-action="${id}"]`;
  const profile=()=>page.evaluate(()=>{const p=projectPhantom.session.progression;return [p.equippedSkill.id,p.credits,p.equippedClass.id,p.equippedPerk.id];});
  const shop=async()=>{await tap('#menu-open-store');await tap('[data-store-tab="skills"]');};
  const brief=async()=>{await tap('#store-close');await tap('#menu-play');};
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await shop();
  assert.equal(await el('[data-skill]').count(),3);
  await tap(skill('focused-listening'));
  assert.deepEqual(await profile(),['none',400,'scout','quiet-scan']);
  assert.equal(await text(skill('focused-listening')),'EQUIP');
  await tap(skill('focused-listening'));
  await page.reload();await page.waitForFunction(()=>window.projectPhantom);
  assert.deepEqual(await profile(),['focused-listening',400,'scout','quiet-scan']);
  await shop();
  if(process.env.SKILLS_SCREENSHOT)await page.screenshot({path:process.env.SKILLS_SCREENSHOT});
  await brief();
  assert.match(await text('.brief-field-skill'),/Focused Listening/i);
  await page.keyboard.press('r');
  assert.equal(await page.evaluate(()=>projectPhantom.session.skillUsed),false);
  await tap('#begin-case');
  await page.waitForFunction(()=>projectPhantom.session.audio?.context.state==='running');
  const hudFit=await el('#skill-button').boundingBox();
  assert.ok(hudFit.y>=0&&hudFit.height>=40&&hudFit.y+hudFit.height<=401);
  await page.evaluate(()=>{
    const g=projectPhantom,s=g.session;g.stop();
    const audio=s.audio,record=window.mix={ambient:[],scrapes:[]};
    const ambient=audio.ambientMix.gain, set=ambient.setTargetAtTime.bind(ambient);
    ambient.setTargetAtTime=(v,...args)=>{record.ambient.push(v);return set(v,...args);};
    const gain=audio.context.createGain.bind(audio.context);
    audio.context.createGain=()=>{
      const node=gain(),old=node.gain.exponentialRampToValueAtTime.bind(node.gain);
      node.gain.exponentialRampToValueAtTime=(v,...args)=>{record.scrapes.push(v);return old(v,...args);};
      return node;
    };
  });
  const sample=()=>page.evaluate(()=>{
    const g=projectPhantom,s=g.session,n=mix.scrapes.length;
    s.scrapeAt(g.camera.position);
    return mix.scrapes[n];
  });
  assert.equal(await sample(),.5);
  await tap('#skill-button');
  assert.match(await text('#skill-button'),/12s/);
  assert.equal(await sample(),.7);
  assert.equal(await page.evaluate(()=>mix.ambient.at(-1)),.38);
  assert.equal(await page.evaluate(()=>projectPhantom.session.activateSkill()),false);
  await tap('#journal-button');await tap('#toggle-audio');
  assert.equal(await sample(),undefined,'mute blocks even a boosted cue');
  assert.deepEqual(await page.evaluate(()=>{const g=projectPhantom,s=g.session;g.update(2);return [s.skillRemaining,s.audio.master.gain.value,s.found.size];}),[12,0,0]);
  await tap('#toggle-audio');await tap('#close-journal');
  await page.evaluate(()=>{const s=projectPhantom.session;s.update(12);});
  assert.match(await text('#skill-button'),/SPENT/);
  assert.equal(await sample(),.5);
  assert.equal(await page.evaluate(()=>mix.ambient.at(-1)),1);
  const far=await page.evaluate(()=>{const g=projectPhantom,n=mix.scrapes.length;g.session.scrapeAt(g.camera.position.clone().addScalar(20));return mix.scrapes.length-n;});
  assert.equal(far,0,'scrapes still cannot originate beyond their normal range');
  assert.equal(await page.evaluate(()=>projectPhantom.session.progression.equipSkill('none').reason),'active-case');
  await page.evaluate(()=>projectPhantom.session.finish('caught'));
  await tap('#return-base');await shop();
  await tap(skill('soft-touch'));await tap(skill('soft-touch'));
  assert.equal((await profile())[0],'soft-touch');
  await brief();await tap('#begin-case');
  await page.evaluate(()=>{
    const g=projectPhantom;g.session.addEquipment('motion-sensor');
    g.emitNoise=(_p,r)=>(window.noise??=[]).push(r);
  });
  await tap('#interact-button');
  await page.keyboard.press('r');
  assert.match(await text('#skill-button'),/8s/);
  await tap('#interact-button');await tap('#scan-button');
  await page.evaluate(()=>{projectPhantom.session.update(8);});
  await tap('#interact-button');
  assert.deepEqual(await page.evaluate(()=>noise),[8,4,4,8],'Interact alone changes; scan still uses Quiet Scan');
  assert.equal(await page.evaluate(()=>projectPhantom.session.caseClass.footstepRadius),4.6);
  await page.evaluate(()=>projectPhantom.session.finish('caught'));
  await tap('#replay-case');await tap('#begin-case');
  assert.match(await text('#skill-button'),/USE SKILL/);
  await page.evaluate(()=>projectPhantom.session.finish('caught'));
  await tap('#return-base');await shop();await tap(skill('none'));
  await brief();await tap('#begin-case');assert.equal(await el('#skill-button').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS: touch/keyboard activation, skill purchase and reload, audio/mute, paused timer, contact with existing systems, spend and replay');
}finally{await browser.close();}
