import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5180));
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
 const result=await page.evaluate(index=>{
   const g=projectPhantom,s=g.session,a=g.ghostAI,f=g.furniture,l=g.looseProps;
   g.stop();s.setEntity(index);a.reset();
   let shove=false,pullback=false,toss=false,unchanged=true,ordinary=true;
   for(const [x,z] of [[-1.3,4.8],[0,3.6],[2.3,2.8],[-2.3,3.3],[3.3,1.8],[-2.4,1.6],[1.84,.6],[.7,1.2]]){
     if(pullback&&toss)break;
     f.reset();l.reset();s.activity.clear();s.rareDiary.start('poltergeist',()=>0);a.setState('patrol');
     g.camera.position.set(x+.4,1.65,z+.68);a.group.position.set(x,0,z);
     ordinary&&=!f.ghostContact(a,'hunt');
     a.setState('hunt');
     const records=s.activity.records.length;
     if(!f.ghostContact(a,'hunt')||!f.props.some(p=>p.move?.actor==='poltergeist'))continue;
     shove=true;
     for(let i=0;i<24;i++){
       f.update(.035);
       pullback||=(s.rareDiary.witnessed&1)!==0&&f.props.some(p=>p.lastActor==='poltergeist-return');
       toss||=(s.rareDiary.witnessed&2)!==0&&l.jobs.size>0;
       l.update(.035);
     }
     unchanged&&=s.activity.records.length===records&&!s.found.size;
   }
   s.finish('wrong');s.reset();
   return {shove,pullback,toss,unchanged,ordinary,reset:f.props.every(p=>p.x===0&&p.z===0&&!p.move)&&!l.jobs.size};
 },ENTITIES.findIndex(e=>e.profile==='poltergeist'));
 assert.deepEqual(result,{shove:true,pullback:true,toss:true,unchanged:true,ordinary:true,reset:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: actual shove followed by collision-checked pullback and delayed loose-prop toss; no duplicate evidence');
}finally{await browser.close();}
