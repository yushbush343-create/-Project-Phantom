import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let page;
try {
 page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.58});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const input=await page.context().newCDPSession(page);
 const touch=(type,x,y)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 const tap=s=>page.locator(s).tap({timeout:24000});
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5396));
 await page.waitForFunction(()=>window.projectPhantom);
 await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');
 await tap('#menu-play');await tap('#begin-case');
 const pose=()=>page.evaluate(()=>{
   const {camera,controls,elapsed,hasFlashlight,session}=projectPhantom;
   return {x:camera.position.x,z:camera.position.z,yaw:controls.yaw,pitch:controls.pitch,elapsed,hasFlashlight,
     phase:session.phase,threat:document.querySelector('#case-danger')?.textContent};
 });
 const fixedN=(n,w)=>Math.max(-w,Math.min(w,n));
 const turn=async(yaw,pitch=0)=>{
   const cur=await pose(), diff=yaw-cur.yaw,angle=Math.atan2(Math.sin(diff),Math.cos(diff));
   let dx=-angle/.004,dy=(cur.pitch-pitch)/.004;
   while(Math.abs(dx)>.1||Math.abs(dy)>.1){
     const sx=fixedN(dx,240),sy=fixedN(dy,90);
     await touch('touchStart',456,170);await touch('touchMove',456+sx,170+sy);await touch('touchEnd');
     dx-=sx;dy-=sy;
   }
 };
 const pos=await page.locator('#move-stick').boundingBox(),jx=pos.x+pos.width/2,jy=pos.y+pos.height/2;
 const go=async(x,z,tol=.33)=>{
   for(let i=0;i<10;i++){
     const start=await pose();const distance=Math.hypot(x-start.x,z-start.z);
     if(distance<tol)return;
     assert.ok(start.phase==='playing',JSON.stringify(start));
     await turn(Math.atan2(start.x-x,start.z-z));
     await touch('touchStart',jx,jy);await touch('touchMove',jx,jy-pos.height*(distance<.8?.24:.44));
     const end=Date.now()+15000;
     let after=start;
     try{
       do {
         await page.waitForTimeout(55);
         after=await pose();
       } while(Date.now()<end&&after.phase==='playing'&&after.elapsed-start.elapsed<Math.min(distance/2.97,1.8)&&Math.hypot(x-after.x,z-after.z)>tol);
     }finally{await touch('touchEnd');}
     if(distance>.6&&Math.hypot(start.x-after.x,start.z-after.z)<.07)break;
   }
   const now=await pose();assert.ok(Math.hypot(x-now.x,z-now.z)<tol+.06,'Blocked on the route: '+JSON.stringify({x,z,now}));
 };
 const aim=async(x,y,z)=>{
   const p=await pose();
   await turn(Math.atan2(p.x-x,p.z-z),Math.atan2(y-1.65,Math.hypot(p.x-x,p.z-z)));
 };
 const prompt=()=>page.locator('#interaction-prompt').innerText();
 const rack=await page.evaluate(()=>{
   const g=projectPhantom,p=g.house.flashlightPickup;
   return p.getObjectByName('EquipmentPickupTarget').getWorldPosition(g.camera.position.clone()).toArray();
 });
 await go(5.0,8.5,.51);
 await aim(...rack);
 await page.waitForFunction(()=>document.querySelector('#interaction-prompt').textContent?.includes('PICK UP FLASHLIGHT'));
 await tap('#interact-button');assert.equal((await pose()).hasFlashlight,true);
 console.log('PASS regular touch from spawn to field rack and flashlight pickup');
 const floorDrop=async(x,z,ground)=>{
   await go(x,z);
   await tap('#drop-item-button');
   assert.equal((await pose()).hasFlashlight,false);
   const a=await page.evaluate(()=>{
     const g=projectPhantom,n=g.house.flashlightPickup,m=n.getObjectByName('PickupToolModel'),v=g.camera.position.clone();
     let low=Infinity;m.updateWorldMatrix(true,true);
     m.traverse(child=>{if(child.isMesh){
       const a=child.geometry.attributes.position;
       for(let i=0;i<a.count;i++)low=Math.min(low,v.fromBufferAttribute(a,i).applyMatrix4(child.matrixWorld).y);
     }});
     return {low,anchor:n.getObjectByName('EquipmentPickupTarget').getWorldPosition(v).toArray()};
   });
   assert.ok(Math.abs(ground-a.low)<.015,JSON.stringify(a));
   // Step back with the joystick, look down at the on-floor model, tap Interact.
   const [fx,fy,fz]=a.anchor;
   await go(fx-.90,fz+.40);
   await aim(fx,fy,fz);
   const deadline=Date.now()+6000;
   while(!(await prompt()).includes('PICK UP FLASHLIGHT')&&Date.now()<deadline)await page.waitForTimeout(80);
   assert.match(await prompt(),/PICK UP FLASHLIGHT/);
   await tap('#interact-button');assert.equal((await pose()).hasFlashlight,true);
   console.log('PASS ground contact and real touch recovery at',x,z,ground);
 };
 await floorDrop(4.15,9.2,-.25);
 await go(0,9.3);await go(0,7.25);
 await aim(0,1.2,6.384);await tap('#interact-button');
 assert.equal(await page.evaluate(()=>projectPhantom.house.door.userData.open),true);
 await go(0,5.1);
 await floorDrop(.3,4.7,0);
 console.log("PASS touch crossed the old stand footprint, opened the real door, and entered the foyer");
 if(process.env.CHECK_REAR==="1"){
   await go(.55,1.7);await go(1.35,1.48);await go(3.72,1.35);await go(3.72,-5.00);await go(3.68,-9.8);
   await floorDrop(3.60,-9.65,0);
   console.log("PASS touch reached rear wing and recovered the grounded tool");
 }
 assert.deepEqual(errors,[]);
} catch(error) {
 if(page&&process.env.FAIL_SCREENSHOT)await page.screenshot({path:process.env.FAIL_SCREENSHOT,timeout:5000}).catch(()=>{});
 throw error;
} finally {await browser.close();}
