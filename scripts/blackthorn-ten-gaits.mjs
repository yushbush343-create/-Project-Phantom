import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const out=process.env.ART_OUT||'/tmp/phantom-ten-gaits';
await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:416,height:310},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5296));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const measurements=[];
 for(let i=0;i<10;i++){
  const summary=await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   const root=a.group,{parts,torso,neck,walkRig}=root.userData;
   g.renderer.setPixelRatio(1);g.renderer.setSize(416,310,false);
   g.camera.aspect=416/310;g.camera.updateProjectionMatrix();
   g.camera.position.set(1.12,1.72,6.07);g.camera.lookAt(.04,.98,2.93);
   g.heldAnchor.visible=false;
   g.flashlight.visible=true;g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.set(.12,1,2.8);
   a.setAppearance(i);a.setState('search');a.setState('hunt');
   root.position.set(-.57,0,1.65);root.rotation.set(0,Math.PI,0);
   g.gaitProbe={motion:[],history:null,skate:0,maxPitch:0,cross:0,frames:0};
   return {id:a.appearance.id,label:a.appearance.motion.label,body:[torso.scale.y,neck.scale.x,
    root.scale.x,parts.armRig[0].shoulder.position.x,parts.armRig[0].shoulder.scale.y,a.appearance.motion.body.legs]};
  },i);
  // Preserve the same route and speed for all looks; sample the visual rig at
  // 60 Hz and capture every fifth pose, so the camera does not dictate gait.
  for(let frame=0;frame<Number(process.env.GAIT_FRAMES||36);frame++){
   const jpg=await p.evaluate(frame=>{
    const g=projectPhantom,a=g.ghostAI,o=g.gaitProbe,root=a.group,dt=1/60;
    let speed=0;
    for(let k=0;k<5;k++){
     const t=(frame*5+k)*dt;
     const forward=t<.22?0:t<.55?(t-.22)*4.4:t<1.84?1.45:t<2.18?1.45*(1-(t-1.84)/.34):0;
     const sideways=t<.72?0:t<1.84?.73*Math.sin((t-.72)/1.12*Math.PI*.64):t<2.18?.63*(1-(t-1.84)/.34):0;
     speed=Math.hypot(forward,sideways);
     let turn=0;
     if(speed>.09){
      const yaw=Math.atan2(-sideways,-forward);
      turn=Math.atan2(Math.sin(yaw-root.rotation.y),Math.cos(yaw-root.rotation.y))/dt;
      root.rotation.y=yaw;
     }
     root.position.x+=sideways*dt;root.position.z+=forward*dt;
     const [x,y,z,r]=[root.position.x,root.position.y,root.position.z,root.rotation.y];
     a.stateTime=.65+t;a.updateGhostVisuals(dt,speed,turn);
     o.cross+=Math.abs(x-root.position.x)+Math.abs(y-root.position.y)+Math.abs(z-root.position.z)+Math.abs(r-root.rotation.y);
     const f=a.footContacts,s=f.support,side=f.feet[s],v=root.position.clone(),rig=root.userData.walkRig;
     rig.legs[s].foot.getWorldPosition(v);
     if(f.swing>=0&&a.appearance.id!=='rainwatch'){
      o.skate=Math.max(o.skate,Math.hypot(v.x-side.x,v.z-side.z));
      if(o.history?.s===s)o.skate=Math.max(o.skate,Math.hypot(v.x-o.history.x,v.z-o.history.z));
      o.history={s,x:v.x,z:v.z};
     }else o.history=null;
     if(k===4)o.motion.push([f.swing,Math.round(f.feet[0].y*200),Math.round(f.feet[1].y*200),
      Math.round(root.userData.torso.rotation.z*100),Math.round(root.userData.neck.rotation.z*100)]);
    }
    g.renderer.render(g.scene,g.camera);
    return g.renderer.domElement.toDataURL('image/jpeg',.85).split(',')[1];
   },frame);
   await writeFile(out+'/'+i+'-'+String(frame).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'));
  }
  measurements.push({...summary,...await p.evaluate(()=>{const {motion,skate,cross}=projectPhantom.gaitProbe;return {motion,skate,cross};})});
 }
 assert.equal(new Set(measurements.map(m=>JSON.stringify(m.body))).size,10);
 assert.equal(new Set(measurements.map(m=>JSON.stringify(m.motion))).size,10);
 assert.ok(measurements.every(m=>m.skate<.0001&&m.cross===0&&m.motion.some(v=>v[0]!==-1)));
 assert.deepEqual(errors,[]);
 await writeFile(out+'/measurements.json',JSON.stringify(measurements));
 console.log('PASS ten visible bodies and ten distinct chase traces, zero root motion changes or visible planted-boot slide');
}finally{await b.close();}
