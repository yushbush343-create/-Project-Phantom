import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ChaseMotion } from '../src/ai/ChaseMotion.js';
import { scanPattern } from '../src/core/ScanPatterns.js';

const m=new ChaseMotion();
for(let i=0;i<15;i++)m.advance(.05,2.45,1.3);
const end=m.pose('shroud',.75);
assert.ok(end.reach>.21&&end.bank>.03);
for(let i=0;i<26;i++)m.advance(.05,0,0);
assert.ok(Math.abs(m.pose('shroud',2).swing)<.01&&Math.abs(m.pose('shroud',2).bank)<.01);
m.reset();assert.equal(m.phase,0);
assert.notDeepEqual(scanPattern('spirit-box','scan',.35),scanPattern('emf-reader','scan',.35));
assert.equal(scanPattern('motion-sensor','scan',.8).length,2);
assert.equal(scanPattern('spirit-box','confirm',.5).length,3);
assert.deepEqual(scanPattern('emf-reader','idle',.5),[]);

const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.55});
 p.setDefaultTimeout(21000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(/WebGLProgram|Shader Error/.test(e.text()))errors.push(e.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5282));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const result=await p.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI,s=g.session,v=g.fieldVisuals;
  g.stop();s.found.clear();s.activity.clear();
  a.setState('hunt');a.stateTime=1.3;
  const original=a.group.position.clone(),yaw=a.group.rotation.y,state=a.state;
  for(let i=0;i<15;i++)a.updateGhostVisuals(.05,2.4,1.8);
  const turns=a.group.userData.parts.hood.rotation.y;
  const posePreservesSimulation=a.group.position.equals(original)&&a.group.rotation.y===yaw&&a.state===state;
  for(let i=0;i<24;i++)a.updateGhostVisuals(.05,0,0);
  const noInfiniteSwing=Math.abs(a.group.userData.parts.hood.rotation.y)<.007;
  a.setState('search');a.updateGhostVisuals(.05,0,0);
  const hidden=!a.group.visible;
  const visuals=id=>{
   s.addEquipment(id);s.setTool(id);
   s.scan();v.update(.12);
   return g.heldEquipment.fieldReadout.layout.map(p=>[p.x,p.y,p.w,p.h]);
  };
  a.setState('cooldown');s.found.clear();s.activity.clear();
  const radio=visuals('spirit-box'), optical=visuals('motion-sensor');
  const different=radio.length===3&&optical.length===2&&JSON.stringify(radio)!==JSON.stringify(optical);
  v.trigger('confirm','emf-reader');v.update(.11);
  const crossToolIgnored=g.heldEquipment.fieldReadout.phase==='idle';
  v.update(.8);const noStuckIndicator=g.heldEquipment.fieldReadout.markers.every(m=>!m.visible);
  return {posePreservesSimulation,turns:turns<-.015,noInfiniteSwing,hidden,different,crossToolIgnored,noStuckIndicator,
   evidence:s.found.size===0&&s.activity.records.length===0};
 });
 assert.deepEqual(errors,[]);
 assert.ok(Object.values(result).every(Boolean),JSON.stringify(result));
 console.log('PASS measured cosmetic motion, per-tool scan patterns, hunt-only visibility, unchanged evidence',result);
}finally{await b.close();}
