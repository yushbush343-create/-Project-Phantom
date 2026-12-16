import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const out=process.env.ART_OUT||'/tmp/phantom-sustain';
await mkdir(out,{recursive:true});
const ids=(process.env.LOOK_IDS||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number),baseline=process.env.ART_BASELINE==='1';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:432,height:312},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5313),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const report=[];
 for(const i of ids){
  await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   g.renderer.setPixelRatio(1);g.renderer.setSize(432,312,false);
   g.camera.aspect=432/312;g.camera.updateProjectionMatrix();
   g.camera.position.set(.78,1.52,6.08);g.camera.lookAt(-.15,1.0,3.15);
   g.heldAnchor.visible=false;g.flashlight.visible=true;
   g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.set(-.03,.96,3.20);
   a.setAppearance(i);a.setProfile('revenant');a.setState('search');a.setState('hunt');
   a.group.position.set(-.42,0,1.47);a.group.rotation.set(0,Math.PI,0);
   g.sustainProof={id:a.appearance.id,pose:[],skate:0,root:0,blocked:0,hands:a.group.userData.parts.armRig.map(r=>({jointed:r.tips?.length??0,cuff:r.rag?.userData.cut??null}))};
  },i);
  for(let block=0;block<8;block++){
   const frames=await p.evaluate(block=>{
    const g=projectPhantom,a=g.ghostAI,root=a.group,o=g.sustainProof,frames=[],dt=1/60;
    for(let local=0;local<4;local++){
     const frame=block*4+local;
     for(let k=0;k<4;k++){
      const t=(frame*4+k)*dt,speed=t<.24?t*6.13:t<1.95?1.47:1.47*(1-Math.min(1,(t-1.95)/.34));
      const yaw=Math.PI-.025*Math.sin(t*5.2);
      const turn=Math.atan2(Math.sin(yaw-root.rotation.y),Math.cos(yaw-root.rotation.y))/dt;
      root.rotation.y=yaw;root.position.z+=speed*dt;root.position.x+=speed*dt*.095;
      const [x,y,z,r]=[root.position.x,root.position.y,root.position.z,root.rotation.y];
      a.stateTime=t+1.21;a.updateGhostVisuals(dt,speed,turn);
      o.root+=Math.abs(x-root.position.x)+Math.abs(y-root.position.y)+Math.abs(z-root.position.z)+Math.abs(r-root.rotation.y);
      if(a.isBlocked(x,z))o.blocked++;
      const f=a.footContacts,j=f.feet[f.support];
      if(a.appearance.id!=='rainwatch'&&f.swing>=0){
       const v=root.userData.walkRig.legs[f.support].foot.getWorldPosition(root.position.clone());
       o.skate=Math.max(o.skate,Math.hypot(v.x-j.x,v.z-j.z));
      }
      if(k===3){
       const {torso,neck,parts}=root.userData;
       const trace=[neck.rotation.x,neck.rotation.z,torso.rotation.y,torso.rotation.z];
       for(const arm of parts.armRig)trace.push(arm.elbow.rotation.x,arm.hand.rotation.x,arm.digits[1].rotation.x,arm.tips?.[1]?.rotation.x??0);
       o.pose.push(trace.map(x=>Math.round(100*x)));
      }
     }
     g.renderer.render(g.scene,g.camera);frames.push(g.renderer.domElement.toDataURL('image/jpeg',.90).split(',')[1]);
    }
    return frames;
   },block);
   for(const [f,data] of frames.entries())await writeFile(out+'/'+i+'-'+String(block*4+f).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'));
  }
  report.push(await p.evaluate(()=>projectPhantom.sustainProof));
 }
 assert.deepEqual(errors,[]);
 assert.ok(report.every(m=>m.skate<.0001&&m.root===0&&m.blocked===0),JSON.stringify(report.map(m=>[m.id,m.skate,m.root,m.blocked])));
 assert.equal(new Set(report.map(m=>JSON.stringify(m.pose))).size,ids.length);
 if(!baseline){
  assert.equal(new Set(report.map(m=>m.hands[0].cuff)).size,ids.length);
  assert.ok(report.every(m=>m.hands.every(h=>h.jointed===4)));
 }
 await writeFile(out+'/results.json',JSON.stringify(report));
 console.log('PASS sustained route invariants and distinct hand, sleeve and stride-phase traces',ids);
}finally{await b.close();}
