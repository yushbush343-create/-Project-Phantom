import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5183));await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI,l=s.lanternLamp;
   g.stop();s.setEntity(index);s.rareDiary.enabled=0;a.reset();a.hasLineOfSight=()=>true;
   const p=g.camera.position;p.set(2.61,1.65,.32);
   g.flashlight.visible=false; a.entryGraceTime=5.6;a.stateTime=18.1;
   const step=()=>{a.update(.05);s.update(.05);};
   for(let i=0;i<60&&(!l.selected || l.age<.35);i++)step();
   const selection=l.selected;
   const dipped=Boolean(selection&&selection.material.emissiveIntensity<selection.pulse*.50&&l.recordId===null);
   const silentModel=!a.group.visible&&a.state==='patrol';
   const noAshen=s.ashenFixture.recordId===null&&!s.ashenFixture.fixture.stain.visible;
   const anchor=l.refreshAnchor().clone();
   g.camera.lookAt(anchor);g.camera.updateMatrixWorld(true);g.flashlight.visible=true;
   for(let i=0;i<18&&l.recordId===null;i++)step();
   const r=s.activity.records.find(x=>x.reason==='lamp-dim');
   const steadied=Boolean(r&&r.key==='resonance'&&l.steady>=.65&&l.age<2.25&&
    selection.material.emissiveIntensity>selection.pulse*.69);
   s.activeTool='uv-light';s.scan();const wrong=!!r&&!r.consumed;
   s.activeTool='emf-reader';s.scan();s.scan();
   const one=!!r&&r.consumed&&s.found.has('resonance')&&s.activity.records.filter(r=>r.key==='resonance').length===1;
   for(let i=0;i<165&&a.state!=='hunt';i++){
     const q=a.group.position;p.set(q.x,1.65,q.z+.78);step();
   }
   const laterHunt=a.state==='hunt'&&a.group.visible&&g.flashlight.visible;
   const details={at:a.group.position.toArray(),age:l.age,selected:!!selection,steady:l.steady};
   s.finish('wrong');s.reset();
   const reset=l.recordId===null&&l.selected===null&&l.lamps.every(x=>x.material.emissiveIntensity===x.base)&&!s.activity.records.length;
   return {checks:{dipped,silentModel,noAshen,steadied,wrong,one,laterHunt,reset},details};
 },ENTITIES.findIndex(e=>e.profile==='lantern'));
 for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
 assert.deepEqual(errors,[]);
 console.log('PASS: real lamp dip, flashlight steadying, EMF reading, ordinary hunt and replay',result.checks);
}finally{await browser.close();}
