import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const out=process.env.ART_OUT||'/tmp/phantom-arrival';
await mkdir(out,{recursive:true});
const ids=(process.env.LOOK_IDS||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:432,height:316},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(/shader error|webglprogram/i.test(e.text()))errors.push(e.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5311),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const report=[];
 for(const i of ids){
  await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   g.renderer.setPixelRatio(1);g.renderer.setSize(432,316,false);
   g.camera.aspect=432/316;g.camera.updateProjectionMatrix();
   g.camera.position.set(.85,1.67,5.58);g.camera.lookAt(-.05,1.02,2.67);
   g.heldAnchor.visible=false;g.flashlight.visible=true;
   g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.set(-.03,1.13,2.9);
   a.setAppearance(i);a.setProfile('revenant');a.setState('search');
   a.group.position.set(-.38,0,2.36);a.group.rotation.set(0,Math.PI-.08,0);
   g.arrivalProof={id:a.appearance.id,pose:[],skate:0,root:0,blocked:0,before:!a.group.visible,hunt:false};
  },i);
  for(let chunk=0;chunk<6;chunk++){
   const imgs=await p.evaluate(chunk=>{
    const g=projectPhantom,a=g.ghostAI,root=a.group,o=g.arrivalProof,frames=[],dt=1/60;
    for(let f=0;f<5;f++){
     const j=chunk*5+f,t=j/15;
     if(j===3){a.setState('hunt');o.hunt=root.visible;}
     if(j>=3){
      for(let k=0;k<4;k++){
       const age=t-.20+k*dt, speed=age<.18?age*7.6:age<1.32?1.37:Math.max(0,1.37-(age-1.32)*4);
       root.position.x+=.08*speed*dt;root.position.z+=speed*dt;
       const xyz=root.position.clone(),yaw=root.rotation.y;
       a.stateTime=age;a.updateGhostVisuals(dt,speed,0);
       o.root+=xyz.distanceTo(root.position)+Math.abs(root.rotation.y-yaw);
       if(a.isBlocked(root.position.x,root.position.z))o.blocked++;
       const f=a.footContacts,s=f.support;
       if(a.appearance.id!=='rainwatch'&&f.swing>=0){
        const boot=root.userData.walkRig.legs[s].foot.getWorldPosition(root.position.clone()),floor=f.feet[s];
        o.skate=Math.max(o.skate,Math.hypot(boot.x-floor.x,boot.z-floor.z));
       }
       if(k===3&&age<1){
        const {torso,neck,parts}=root.userData;
        o.pose.push([torso.position.y,torso.rotation.x,torso.rotation.z,neck.rotation.x,neck.rotation.y,neck.rotation.z,
         parts.armRig[0].elbow.rotation.x,parts.armRig[1].elbow.rotation.x].map(n=>Math.round(n*100)));
       }
      }
     }
     g.renderer.render(g.scene,g.camera);frames.push(g.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]);
    }
    return frames;
   },chunk);
   for(const [j,im] of imgs.entries())await writeFile(out+'/'+i+'-'+String(chunk*5+j).padStart(3,'0')+'.jpg',Buffer.from(im,'base64'));
  }
  report.push(await p.evaluate(()=>projectPhantom.arrivalProof));
 }
 assert.deepEqual(errors,[]);
 assert.ok(report.every(m=>m.before&&m.hunt&&m.skate<.0001&&m.root===0&&m.blocked===0),JSON.stringify(report.map(m=>[m.id,m.before,m.hunt,m.skate,m.root,m.blocked])));
 assert.equal(new Set(report.map(m=>JSON.stringify(m.pose))).size,ids.length);
 await writeFile(out+'/results.json',JSON.stringify(report));
 console.log('PASS hunt-only appearance, separate first-second pose traces, planted boots and unchanged root',ids);
}finally{await b.close();}
