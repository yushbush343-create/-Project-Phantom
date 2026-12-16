import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const dir=process.env.ART_OUT||'/tmp/phantom-corners';
await mkdir(dir,{recursive:true});
const ids=(process.env.LOOK_IDS||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number);
const baseline=process.env.ART_BASELINE==='1';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:416,height:310},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5308),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const results=[];
 for(const i of ids){
  await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   g.renderer.setPixelRatio(1);g.renderer.setSize(416,310,false);
   g.camera.aspect=416/310;g.camera.updateProjectionMatrix();
   g.camera.position.set(.52,1.62,5.85);g.camera.lookAt(-.59,1.02,2.48);
   g.heldAnchor.visible=false;
   g.flashlight.visible=true;g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.set(-.32,1.10,2.25);
   a.setAppearance(i);a.setState('search');a.setState('hunt');
   a.group.position.set(-1.59,0,1.59);a.group.rotation.set(0,-Math.PI/2,0);
   g.cornerProof={trace:[],drift:0,plant:0,blocked:0,look:a.appearance.id,turnMax:0};
  },i);
  for(let block=0;block<10;block++){
   const frames=await p.evaluate(block=>{
    const g=projectPhantom,a=g.ghostAI,o=g.cornerProof,root=a.group,frames=[],dt=1/60;
    for(let local=0;local<4;local++){
     const frame=block*4+local;let speed=0;
     for(let k=0;k<4;k++){
      const t=(frame*4+k)*dt;
      speed=t<.19?t*8.2:t<2.12?1.64:t<2.36?1.64*(1-(t-2.12)/.24):0;
      const corner=Math.max(0,Math.min(1,(t-.53)/.55));
      const angle=corner*Math.PI/2;
      const dx=Math.cos(angle),dz=Math.sin(angle),yaw=Math.atan2(-dx,-dz);
      const yawRate=Math.atan2(Math.sin(yaw-root.rotation.y),Math.cos(yaw-root.rotation.y))/dt;
      root.rotation.y=yaw;root.position.x+=speed*dx*dt;root.position.z+=speed*dz*dt;
      const [x,y,z,r]=[root.position.x,root.position.y,root.position.z,root.rotation.y];
      a.stateTime=.69+t;a.updateGhostVisuals(dt,speed,yawRate);
      o.drift+=Math.abs(x-root.position.x)+Math.abs(y-root.position.y)+Math.abs(z-root.position.z)+Math.abs(r-root.rotation.y);
      if(a.isBlocked(x,z))o.blocked++;
      const f=a.footContacts,j=f.feet[f.support];
      if(a.appearance.id!=='rainwatch'&&f.swing>=0){
       const boot=root.userData.walkRig.legs[f.support].foot.getWorldPosition(root.position.clone());
       o.plant=Math.max(o.plant,Math.hypot(boot.x-j.x,boot.z-j.z));
      }
      if(a.intruderTurn)o.turnMax=Math.max(o.turnMax,Math.abs(a.intruderTurn.lead));
      if(k===3&&frame>=7&&frame<24){
       const {neck,torso,parts}=root.userData;
       o.trace.push([neck.rotation.y,neck.rotation.z,torso.rotation.z,torso.rotation.y,
        parts.armRig[0].elbow.rotation.x,parts.armRig[1].elbow.rotation.x].map(n=>Math.round(n*100)));
      }
     }
     g.renderer.render(g.scene,g.camera);
     frames.push(g.renderer.domElement.toDataURL('image/jpeg',.88).split(',')[1]);
    }
    return frames;
   },block);
   for(const [j,frame] of frames.entries())await writeFile(dir+'/'+i+'-'+String(block*4+j).padStart(3,'0')+'.jpg',Buffer.from(frame,'base64'));
  }
  results.push(await p.evaluate(()=>projectPhantom.cornerProof));
 }
 assert.deepEqual(errors,[]);
 assert.ok(results.every(m=>m.drift===0&&m.plant<.0001&&m.blocked===0),JSON.stringify(results.map(({look,plant,drift,blocked})=>({look,plant,drift,blocked}))));
 if(!baseline){
  assert.ok(results.every(m=>m.turnMax>.45));
  assert.equal(new Set(results.map(m=>JSON.stringify(m.trace))).size,ids.length);
 }
 await writeFile(dir+'/results.json',JSON.stringify(results));
 console.log('PASS controlled 90 degree reveal, identical navigation, planted feet and distinct visual turn traces',ids);
}finally{await b.close();}
