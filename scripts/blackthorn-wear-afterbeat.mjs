import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.55});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5307),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const out=await p.evaluate(()=>{
  const game=projectPhantom,a=game.ghostAI;game.stop();
  const root=a.group,{parts,neck,torso,frayedHems}=root.userData;
  const outcomes=[],dt=1/60;
  for(let i=0;i<10;i++){
   a.setAppearance(i);a.setState('search');a.setState('hunt');
   root.position.set(-.15,0,1.4);root.rotation.set(0,Math.PI,0);
   const baseline=parts.robe.material.map,trace=[];
   let roots=0,visibleLegs=0,activeMaskSurfaces=0;
   for(let k=0;k<214;k++){
    const speed=k>14&&k<113?1.7:0;
    root.position.z+=speed*dt;
    const x=root.position.x,y=root.position.y,z=root.position.z;
    a.stateTime=k*dt;a.updateGhostVisuals(dt,speed,0);
    roots+=Math.abs(x-root.position.x)+Math.abs(y-root.position.y)+Math.abs(z-root.position.z);
    if([128,143,164,190,210].includes(k)){
     trace.push([torso.rotation.x,torso.rotation.z,neck.rotation.x,neck.rotation.y,neck.rotation.z,
      parts.armRig[1].elbow.rotation.x,parts.armRig[1].digits[0].rotation.x].map(x=>Math.round(x*100)));
    }
   }
   for(const v of Object.values(root.userData.intruderKit.faces))if(v.visible)v.traverse(m=>{
    if(m.isMesh&&m.material.map?.image?.width===128)activeMaskSurfaces++;
   });
   visibleLegs=root.userData.walkRig.legs.filter(l=>l.foot.visible).length;
   const tailored=baseline.name.startsWith('Blackthorn tailoring:');
   const fray=frayedHems.material.map;
   outcomes.push({key:a.appearance.id,tile:baseline.name,pixels:baseline.image.width===(tailored?256:128),
    trim:tailored?(fray!==baseline&&fray.image.width===128):fray===baseline,
    uv:!!parts.robe.geometry.attributes.uv&&!!frayedHems.geometry.attributes.uv,
    trace,roots,visibleLegs,activeMaskSurfaces});
  }
  return outcomes;
 });
 assert.deepEqual(errors,[]);
 assert.equal(new Set(out.map(m=>m.tile)).size,10);
 assert.equal(new Set(out.map(m=>JSON.stringify(m.trace))).size,10);
 assert.ok(out.every(m=>m.pixels&&m.trim&&m.uv&&m.roots===0&&m.activeMaskSurfaces>0&&new Set(m.trace.map(JSON.stringify)).size>2),JSON.stringify(out));
 assert.equal(out.filter(m=>m.visibleLegs===0).map(m=>m.key).join(','),'rainwatch');
 console.log('PASS ten baked wear surfaces and ten post-stop pose responses, exact-root stability, and the Veiled remains legless');
}finally{await b.close();}
