import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const app=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await app.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.55});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5241));
  await page.waitForFunction(()=>window.projectPhantom);
  const tap=selector=>page.locator(selector).tap({timeout:14000});
  await tap('#menu-play');await tap('#begin-case');
  const cdp=await page.context().newCDPSession(page);
  const point=(x,y)=>[{x,y,id:1}];
  const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  let stage='startup',current=0;
  const wait=async(fn,arg)=>{
    try{return await page.waitForFunction(fn,arg,{timeout:18000});}
    catch(e){
      const view=await page.evaluate(index=>{
        const g=projectPhantom,c=g.house.closets[index],p=g.camera.position;
        return {open:c.open,hiding:g.isHiding,yaw:g.controls.yaw,position:p.toArray(),local:c.group.worldToLocal(p.clone()).toArray(),
          target:g.interactionTarget()?.userData?.closet?.group.name??null,
          status:document.querySelector('#runtime-status').textContent,clear:c.sweepClear(p,g.controls.radius)};
      },current);
      throw new Error(stage+' '+JSON.stringify(view),{cause:e});
    }
  };
  const joystick=async(forward,until,index)=>{
    const box=await page.locator('#move-stick').boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await touch('touchStart',point(x,y));
    await touch('touchMove',point(x,y+(forward?-1:1)*box.height*.41));
    try{await wait(until,index);}
    finally{await touch('touchEnd',[]);}
  };
  for(let index=0;index<3;index++){
    // Controlled starting point outside each original door only. All opening,
    // moving, turning, closing and exiting from here use ordinary touch.
    current=index;
    const name=await page.evaluate(index=>{
      const g=projectPhantom,c=g.house.closets[index],scale=g.house.group.scale.x,cam=g.camera;
      g.house.closets.forEach(x=>x.setOpen(false));
      g.controls.resetInput();
      g.ghostAI.group.position.set(-3,0,2.5);
      g.ghostAI.setState('cooldown');g.ghostAI.stateTime=-100;
      cam.position.copy(c.group.localToWorld(cam.position.clone().set(0,1.65/scale,c.outward?1.02:.92)));
      g.controls.yaw=c.group.rotation.y;g.controls.pitch=0;
      cam.rotation.set(0,g.controls.yaw,0,'YXZ');
      g.updateShelter();
      return c.group.name;
    },index);
    stage=name+" aim at latch";
    await wait(index=>projectPhantom.interactionTarget()?.userData.closet===projectPhantom.house.closets[index],index);
    await tap('#interact-button');
    stage=name+" open";
    await wait(index=>projectPhantom.house.closets[index].open,index);
    stage=name+" enter";
    await joystick(true,index=>{
      const g=projectPhantom,c=g.house.closets[index];
      return g.isHiding&&c.sweepClear(g.camera.position,g.controls.radius);
    },index);
    stage=name+" turn toward the door";
    // Two touch-look swipes turn ~180 degrees at default sensitivity.
    for(let k=0;k<2;k++){
      await touch('touchStart',point(675,140));
      await touch('touchMove',point(282,140));
      await touch('touchEnd',[]);
    }
    await wait(index=>projectPhantom.interactionTarget()?.userData.closet===projectPhantom.house.closets[index],index);
    await tap('#interact-button');
    stage=name+" close from inside";
    await wait(index=>projectPhantom.isHiding&&!projectPhantom.house.closets[index].open,index);
    await tap('#interact-button');
    stage=name+" reopen from inside";
    await wait(index=>projectPhantom.isHiding&&projectPhantom.house.closets[index].open,index);
    stage=name+" exit";
    await joystick(true,()=>!projectPhantom.isHiding,index);
    console.log('PASS:',name,'opens, allows touch entry, closes from inside, reopens, and permits exit');
  }
  assert.deepEqual(errors,[]);
}finally{await app.close();}
