import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const output=process.env.ART_OUT;
if(output)await mkdir(output,{recursive:true});
try{
 for(const [width,height] of [[915,401],[750,342],[390,732]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5350));
  await p.waitForFunction(()=>window.projectPhantom);
  const tap=x=>p.locator(x).tap();
  await tap('#menu-play');await tap('#begin-case');await tap('#journal-button');
  const caseTitle=await p.locator('#session-title').innerText();
  assert.match(caseTitle,/Evidence log/i);
  assert.match(await p.locator('.journal-body .case-lead').innerText(),/full diary/i);
  if(output)await p.screenshot({path:`${output}/case-${width}.jpg`});
  await tap('#journal-notes');
  const body=p.locator('.journal-body'),nav=p.locator('#journal-page');
  const marks=p.locator('[data-evidence-note]');
  assert.ok(await marks.count()>=8);
  await nav.waitFor({state:'visible'});
  await nav.tap();
  assert.ok(await body.evaluate(x=>x.scrollTop)>40);
  await body.evaluate(x=>{x.scrollTop=0;});
  const c=await p.context().newCDPSession(p),r=await body.boundingBox();
  const x=Math.round(r.x+r.width*.30),y=Math.round(r.y+r.height*.73);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=9;i++){
   await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-10*i}]});
   await p.waitForTimeout(12);
  }
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForFunction(()=>document.querySelector('.journal-body').scrollTop>25);
  for(let j=0;j<18&&!(await nav.innerText()).includes('Top');j++)await nav.tap();
  assert.match(await nav.innerText(),/Top/);
  assert.ok(await marks.last().evaluate(e=>{
   const r=e.getBoundingClientRect(),s=e.closest('.journal-body').getBoundingClientRect();
   const footer=document.querySelector('.journal-actions').getBoundingClientRect();
   return r.bottom<=s.bottom+1&&r.bottom<=footer.top+1&&r.top>=s.top-1;
  }));
  await marks.last().tap();
  assert.equal(await marks.last().getAttribute('data-mark'),'observed');
  assert.equal(await p.locator('.case-number').count(),1);
  if(output)await p.screenshot({path:`${output}/notes-${width}.jpg`});
  await tap('#journal-ghosts');
  assert.ok(await p.locator('[data-diary-profile]').count()>=31);
  await tap('#close-journal');
  const info=await p.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   const status=document.querySelector('#runtime-status'),threat=document.querySelector('#threat-status');
   a.setState('hunt');
   // Simulate the exact low-priority text that hid the hunt cue in the reported build.
   status.textContent='SYSTEM ONLINE';g.interactionPromptTime=0;
   const natural=g.interactionTarget.bind(g);
   g.interactionTarget=()=>({userData:{interactionType:'flashlight'}});
   g.updateInteractionPrompt(.13);g.interactionTarget=natural;
   const take={
    threat:threat.textContent,
    shown:getComputedStyle(threat).display!=='none',
    systemHidden:getComputedStyle(status).display==='none',
    currentHint:document.querySelector('#interaction-prompt').textContent,
    guideShown:getComputedStyle(document.querySelector('#case-danger')).display!=='none',
    objectiveHidden:getComputedStyle(document.querySelector('#case-objective')).display==='none',
   };
   return take;
  });
  assert.deepEqual(info,{threat:'ENTITY HUNTING',shown:true,systemHidden:true,currentHint:'PICK UP FLASHLIGHT',guideShown:true,objectiveHidden:true});
  if(output)await p.screenshot({path:`${output}/hunt-${width}.jpg`});
  assert.equal(await p.evaluate(()=>{
   projectPhantom.ghostAI.setState('patrol');
   return getComputedStyle(document.querySelector('#case-objective')).display!=='none';
  }),true);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(`PASS ${width}×${height}: swipe and pager, last notes row, Ghosts, and persistent hunt indicator`);
 }
}finally{await b.close();}
