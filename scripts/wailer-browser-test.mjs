import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:800})));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5185));await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI,t=s.wailResidue;
   g.stop();s.progression.runPurchases=['residue-sampler'];s.setEntity(index);s.rareDiary.enabled=0;a.reset();
   const p=g.camera.position;p.set(-.65,1.65,4.15);
   a.hasLineOfSight=()=>true;
   const starts=a.group.position.clone();
   a.entryGraceTime=5.6;a.stateTime=18.15;
   const step=()=>{a.update(.05);s.update(.05);};
   for(let i=0;i<100&&!t.recordId;i++)step();
   const r=s.activity.records.find(q=>q.reason==='wail-stain');
   const authentic=Boolean(r&&r.id===t.recordId&&r.key==='ectoplasm'&&
     a.group.position.distanceTo(starts)>.001&&a.state==='patrol'&&!a.group.visible&&t.patch.visible);
   const q=t.anchor;
   p.set(q.x,1.65,q.z+1.02);s.activeTool='residue-sampler';s.scan();const wall=!!r&&!r.consumed;
   p.set(q.x,1.65,q.z-1.15);s.activeTool='uv-light';s.scan();const wrong=!!r&&!r.consumed;
   s.activeTool='residue-sampler';s.scan();s.scan();
   const once=!!r&&r.consumed&&s.found.has('ectoplasm')&&s.activity.records.filter(q=>q.key==='ectoplasm').length===1;
   for(let i=0;i<170&&a.state!=='hunt';i++){const gpos=a.group.position;p.set(gpos.x,1.65,gpos.z-.7);step();}
   const ordinaryHunt=a.state==='hunt'&&a.group.visible;
   const details={at:a.group.position.toArray(),stain:t.anchor.toArray(),state:a.state,record:r?.reason};
   s.finish('wrong');s.reset();
   const reset=!t.recordId&&!t.patch.visible&&!s.activity.records.length;
   return {checks:{authentic,wall,wrong,once,ordinaryHunt,reset},details};
 },ENTITIES.findIndex(e=>e.profile==='wailer'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 // Render the actual synthesized effect without host speaker output.
 const audio=await page.evaluate(async ()=>{
   const g=projectPhantom,s=g.session,previous=s.audio,muted=s.muted;
   const ctx=new OfflineAudioContext(2,48000,48000);
   const view={state:'running',currentTime:0};
   for(const name of ['createBiquadFilter','createGain','createOscillator','createStereoPanner'])view[name]=ctx[name].bind(ctx);
   try{
     s.audio={context:view,master:ctx.destination};s.muted=false;g.controls.yaw=0;
     s.playFoyerWail(g.camera.position.clone().add({x:-1.7,y:0,z:0}));
     const b=await ctx.startRendering();
     const level=(channel,a,z)=>b.getChannelData(channel).slice(Math.floor(a*48000),Math.floor(z*48000))
       .reduce((sum,v)=>sum+v*v,0);
     return {swell:level(0,.25,.48),later:level(0,.94,1),right:level(1,.25,.48)};
   }finally{s.audio=previous;s.muted=muted;}
 });
 assert.ok(audio.swell>.01&&audio.later<.00001&&audio.right<audio.swell*.6,'directional wail rises, pans and ends');
 assert.deepEqual(errors,[]);
 console.log('PASS: genuine passive stain cue, sampler, walls, credit, ordinary hunt and replay',result.checks);
}finally{await browser.close();}
