import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const out=process.env.ART_OUT||'/tmp/phantom-floor-replay';await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:432,height:312},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5316),{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const shots=[{i:2,first:25},{i:5,first:15},{i:8,first:28},{i:7,first:65}];
 for(const {i,first} of shots){
  await p.evaluate(i=>{
   const g=projectPhantom,a=g.ghostAI;g.stop();
   g.renderer.setPixelRatio(1);g.renderer.setSize(432,312,false);
   g.camera.aspect=432/312;g.camera.updateProjectionMatrix();
   g.heldAnchor.visible=false;g.flashlight.visible=true;
   a.setAppearance(i);a.setProfile('revenant');a.setState('search');a.setState('hunt');
   a.group.position.set(-.58,0,1.61);a.group.rotation.set(0,Math.PI,0);
 },i);
  let count=0;
  for(let block=0;block<Math.ceil((first+32)/5);block++){
   const frames=await p.evaluate(({block,first})=>{
    const g=projectPhantom,a=g.ghostAI,root=a.group,frames=[],dt=1/30;
    for(let k=0;k<5;k++){
     const f=block*5+k,t=f*dt;
     const speed=t<.19?t*8.7:t<2.23?1.65:t<2.63?1.65*(1-(t-2.23)/.4):0;
     const turn=t>.60&&t<1.08?-3.1:t>1.27&&t<1.56?3.7:0;
     root.rotation.y+=dt*turn;
     root.position.x-=Math.sin(root.rotation.y)*speed*dt;
     root.position.z-=Math.cos(root.rotation.y)*speed*dt;
     a.stateTime=t;a.updateGhostVisuals(dt,speed,turn);
     if(f<first||f>=first+32||f%2!==0)continue;
     g.camera.position.set(root.position.x+1.02,.49,root.position.z+1.59);
     g.camera.lookAt(root.position.x,.28,root.position.z);
     g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.set(root.position.x,.21,root.position.z);
     g.renderer.render(g.scene,g.camera);frames.push(g.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]);
    }
    return frames;
   },{block,first});
   for(const data of frames)await writeFile(out+'/'+i+'-'+String(count++).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'));
  }
  assert.equal(count,16);
 }
 assert.deepEqual(errors,[]);
 await writeFile(out+'/complete.json',JSON.stringify(shots));
 console.log('PASS controlled matched floor-height replay');
}finally{await b.close();}
