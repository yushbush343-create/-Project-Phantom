import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const out=process.env.ART_OUT||'/tmp/blackthorn-motion-frames';
await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:800,height:350},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 p.setDefaultTimeout(21000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5281));await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 await p.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI,cam=g.camera;
  g.stop();g.renderer.setPixelRatio(1);g.renderer.setSize(800,350,false);
  cam.position.set(.09,1.65,4.78);cam.lookAt(0,1.05,.99);
  a.setAppearance(0);a.setState('hunt');
  g.flashlight.visible=false;
 });
 for(let i=0;i<56;i++){
  const data=await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI,s=g.session,cam=g.camera,dt=1/14;
   if(i<28){
    const t=i/14,angular=t<1.3?1.5:t<1.6?-1.7:0,speed=t<.3?.30:t<1.37?2.55:t<1.58?1.1:0;
    g.heldAnchor.visible=false;
    a.stateTime=.79+t;
    a.group.position.set(-.31+Math.min(.57,t*.42),0,.64+Math.min(2.12,t*1.46));
    a.group.rotation.y=Math.PI-.43+Math.sin(t*3)*.38;
    a.updateGhostVisuals(dt,speed,angular);
   }else{
    a.setState('search');
    g.heldAnchor.visible=true;const id=i<42?'spirit-box':'emf-reader';
    if(i===28||i===42){
      s.addEquipment(id);s.setTool(id);s.activity.clear();s.found.clear();
    }
    if(i===29||i===43)s.scan();
    if(i===35||i===49)g.fieldVisuals.trigger('confirm',id);
    g.updateHeldVisuals(g.elapsed+(i-28)*dt+.27,dt);
    g.fieldVisuals.update(dt);
   }
   g.renderer.render(g.scene,cam);
   return g.renderer.domElement.toDataURL('image/jpeg',.86).split(',')[1];
  },i);
  assert.ok(data.length>3000);
  await writeFile(out+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS rendered 56 controlled Chromium motion frames');
}finally{await b.close();}
