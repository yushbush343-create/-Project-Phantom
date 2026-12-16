import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:915,height:401},deviceScaleFactor:.55,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5315),{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
 const out=await page.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI;g.stop();
  const root=a.group,{parts,walkRig,torso}=root.userData;
  const indexes=parts.armRig.map(arm=>arm.hand);
  const boot=walkRig.legs.map(l=>l.foot);
  const p=root.position.clone(),z=root.position.clone();
  const floor=object=>{
   if(!object.visible)return Infinity;
   let min=Infinity;
   object.traverseVisible(m=>{
    if(!m.isMesh)return;
    const v=m.geometry.getAttribute('position'),e=m.matrixWorld.elements;
    for(let j=0;j<v.count;j++)min=Math.min(min,e[1]*v.getX(j)+e[5]*v.getY(j)+e[9]*v.getZ(j)+e[13]);
   });
   return min;
  };
  const log=[];
  for(const fps of [20,30,60]){
   const dt=1/fps;
   for(let i=0;i<10;i++){
    a.setState('search');a.setAppearance(i);a.setProfile('revenant');a.setState('hunt');
    root.position.set(-.58,0,1.61);root.rotation.set(0,Math.PI,0);
    const row={fps,id:a.appearance.id,hand:10,foot:10,slide:0,root:0,finite:true,legs:0,wristGoalError:0};
    for(let f=0;f<Math.floor(fps*4.1);f++){
     const t=f*dt;
     const speed=t<.19?t*8.7:t<2.23?1.65:t<2.63?1.65*(1-(t-2.23)/.4):0;
     const turn=t>.60&&t<1.08?-3.1:t>1.27&&t<1.56?3.7:0;
     root.rotation.y+=dt*turn;
     root.position.x-=Math.sin(root.rotation.y)*speed*dt;
     root.position.z-=Math.cos(root.rotation.y)*speed*dt;
     a.stateTime=t;
     p.copy(root.position);const yaw=root.rotation.y;
     a.updateGhostVisuals(dt,speed,turn);
     row.root=Math.max(row.root,p.distanceTo(root.position)+Math.abs(yaw-root.rotation.y));
     root.updateWorldMatrix(true,true);
     if(a.appearance.id!=='rainwatch')for(let j=0;j<2;j++){
      const h=floor(indexes[j]), foot=floor(boot[j]);
      if(h<row.hand){row.hand=h;row.handAt=t;row.which=j;}
      if(foot<row.foot){row.foot=foot;row.footAt=t;}
      row.legs=Math.max(row.legs,walkRig.legs[j].upper.scale.y);
      const support=a.footContacts.support;
      if(a.footContacts.swing>=0&&support===j){
       boot[j].getWorldPosition(z);
       const goal=a.footContacts.feet[j];
       row.slide=Math.max(row.slide,Math.hypot(z.x-goal.x,z.z-goal.z));
      }
      if(a.appearance.id==='heavy'&&a.bridgeContacts.support===j&&a.bridgeContacts.swing>=0){
       const target=a.bridgeContacts.feet[j];indexes[j].getWorldPosition(z);
       row.wristGoalError=Math.max(row.wristGoalError,Math.hypot(z.x-target.x,z.z-target.z));
      }
      row.finite&&=Number.isFinite(h)&&Number.isFinite(foot)&&Number.isFinite(torso.rotation.x);
     }
    }
    a.setState('search');row.hidden=!root.visible;log.push(row);
   }
  }
  return log;
 });
 assert.deepEqual(errors,[]);
 assert.ok(out.every(x=>x.finite&&x.hidden&&x.root===0&&x.slide<.0001));
 if(process.env.ART_OUT)await writeFile(process.env.ART_OUT,JSON.stringify(out,null,2));
 console.log('animation range and floor audit',JSON.stringify(out));
 if(process.env.REQUIRE_FLOOR==='1'){
  assert.ok(out.every(x=>x.hand>=-.006&&x.foot>=-.010),JSON.stringify(out.filter(x=>x.hand<-.006||x.foot<-.010)));
  console.log('PASS all visible wrists and boots clear the floor, and root and support positions are unchanged');
 }
}finally{await browser.close();}
