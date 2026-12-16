import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const out=process.env.ART_OUT||'/tmp/phantom-footwork';
await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:720,height:416},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 p.setDefaultTimeout(22000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(/WebGLProgram|Shader Error/.test(e.text()))errors.push(e.text());});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5290));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 await p.evaluate(()=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   g.renderer.setPixelRatio(1);g.renderer.setSize(720,416,false);
   g.camera.aspect=720/416;g.camera.updateProjectionMatrix();
   g.camera.position.set(.03,1.69,5.83);g.camera.lookAt(0,.84,2.45);
   a.setAppearance(0);a.group.position.set(-.58,0,1.62);a.group.rotation.y=Math.PI;
   a.setState('hunt');g.heldAnchor.visible=false;
   g.flashlight.visible=true;g.flashlight.position.copy(g.camera.position);
   g.flashlightTarget.position.set(.08,1.0,2.44);
 });
 for(let i=0;i<61;i++){
  const data=await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI,dt=1/15,t=i/15;
   const forward=t<.26?.0:t<.55?(t-.26)*4.1:t<1.86?1.19:t<2.24?1.19*(1-(t-1.86)/.38):0;
   const sideways=t<.77?.0:t<1.86?.61*Math.sin((t-.77)/1.09*Math.PI*.63):t<2.24?.54*(1-(t-1.86)/.38):0;
   const speed=Math.hypot(forward,sideways);
   let turn=0;
   if(speed>.10){
    const yaw=Math.atan2(-sideways,-forward);
    turn=Math.atan2(Math.sin(yaw-a.group.rotation.y),Math.cos(yaw-a.group.rotation.y))/dt;
    a.group.rotation.y=yaw;
   }
   a.group.position.x+=sideways*dt;a.group.position.z+=forward*dt;
   a.stateTime=.85+t;a.updateGhostVisuals(dt,speed,turn);
   g.renderer.render(g.scene,g.camera);
   return g.renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1];
  },i);
  assert.ok(data.length>7000);
  await writeFile(out+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS staged matching in-game approach, turn and planted stop, 61 frames.');
}finally{await b.close();}
