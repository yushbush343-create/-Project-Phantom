import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5296));
 await page.waitForFunction(()=>window.projectPhantom);await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
 const result=await page.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI;g.stop();a.setAppearance(0);a.setState('hunt');
  const root=a.group,{neck,torso,parts,intruderKit}=root.userData;const dt=1/30;
  let anchor=0,asymmetry=0,maxHeadRoll=0,maxBodyRoll=0,earliestTilt=99,finalTilt=0,stop=0;
  for(let i=0;i<122;i++){
   const speed=i<66?1.68:0;
   const turn=i>30&&i<47?1.8:0;
   root.rotation.y+=turn*dt;
   root.position.x-=Math.sin(root.rotation.y)*speed*dt;
   root.position.z-=Math.cos(root.rotation.y)*speed*dt;
   const [x,y,z,ry]=[root.position.x,root.position.y,root.position.z,root.rotation.y];
   a.stateTime=i*dt;a.updateGhostVisuals(dt,speed,turn);
   anchor+=Math.abs(root.position.x-x)+Math.abs(root.position.y-y)+Math.abs(root.position.z-z)+Math.abs(root.rotation.y-ry);
   if(speed){
    const [left,right]=parts.armRig;asymmetry+=left.elbow.rotation.x-right.elbow.rotation.x;
    maxBodyRoll=Math.max(maxBodyRoll,Math.abs(torso.rotation.z));
    maxHeadRoll=Math.max(maxHeadRoll,Math.abs(torso.rotation.z+neck.rotation.z));
   }else if(a.footContacts.swing<0){
    stop+=dt;
    finalTilt=Math.abs(a.chaseMotion.tilt);
    if(finalTilt>.018)earliestTilt=Math.min(earliestTilt,stop);
   }
  }
  const fitted=Array.from({length:root.userData.construction.wardrobe.length},(_,i)=>{
   a.setAppearance(i);a.updateGhostVisuals(dt,0,0);
   return parts.hood.parent===neck && intruderKit.mask.parent===neck &&
    intruderKit.mask.position.distanceTo(parts.hood.position)<.45;
  }).every(Boolean);
  a.setState('search');
  return {anchor,guardBias:asymmetry/66,maxHeadRoll,maxBodyRoll,earliestTilt,finalTilt,fitted,hidden:!root.visible};
 });
 assert.deepEqual(errors,[]);
 assert.equal(result.anchor,0);
 assert.ok(result.guardBias>.21&&result.maxHeadRoll<result.maxBodyRoll*.4,JSON.stringify(result));
 assert.ok(result.earliestTilt>=.24&&result.finalTilt>.20&&result.fitted&&result.hidden,JSON.stringify(result));
 console.log('PASS head stabilized while running, delayed stare after stop, guarded arm, fitted masks and unchanged root',result);
}finally{await browser.close();}
