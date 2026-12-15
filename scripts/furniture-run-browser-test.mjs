import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto("http://127.0.0.1:5173");
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator("#menu-play").tap();await page.locator("#begin-case").tap();
  const input=await page.context().newCDPSession(page);
  const send=(type,touchPoints)=>input.send("Input.dispatchTouchEvent",{type,touchPoints});
  const elapsed=()=>page.evaluate(()=>projectPhantom.elapsed);
  const read=()=>page.evaluate(()=>{
    const g=projectPhantom,p=g.furniture.props.find(p=>p.mesh.name==="MovableStudyChair");
    return {offset:p.z,actor:p.lastActor,active:!!p.move,run:g.controls.isRunning,
      reserve:g.controls.runReserve,player:g.camera.position.z,zMinimum:p.bounds[2],
      found:g.session.found.size,records:g.session.activity.records.length};
  });
  const setStudyStart=()=>page.evaluate(()=>{
    const g=projectPhantom;
    g.furniture.reset();g.controls.resetInput();g.controls.resetRun();
    g.ghostAI.state="cooldown";g.ghostAI.stateTime=-100;
    g.camera.position.set(5.65*1.2,1.65,4.84);
    g.controls.yaw=g.controls.pitch=0;g.camera.rotation.set(0,0,0,"YXZ");
    g.footstepDistance=0;g.lastFootstepPosition.copy(g.camera.position);
  });
  const hold=async (run,until)=>{
    const stick=await page.locator("#move-stick").boundingBox(),rb=await page.locator("#run-button").boundingBox();
    const arm={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1};
    const thumb={x:rb.x+rb.width/2,y:rb.y+rb.height/2,id:2};
    const list=point=>run?[point,thumb]:[point];
    await send("touchStart",list(arm));
    await send("touchMove",list({...arm,y:arm.y-stick.height*.45}));
    const end=Date.now()+14000;
    try{
      while(!(await until())){assert.ok(Date.now()<end,"timed out waiting for touch movement");await page.waitForTimeout(30);}
      return await read();
    }finally{await send("touchEnd",[]);}
  };
  await setStudyStart();
  const initial=await read();
  await hold(false,async()=>(await read()).actor==="walk");
  await page.waitForFunction(()=>!projectPhantom.furniture.props.find(p=>p.mesh.name==="MovableStudyChair").move);
  const walked=await read();
  assert.ok(-walked.offset>.08 && -walked.offset<.15,JSON.stringify(walked));
  assert.equal(walked.zMinimum,initial.zMinimum+walked.offset);
  await setStudyStart();
  const sprinting=await hold(true,async()=>(await read()).actor==="run");
  assert.equal(sprinting.run,true);assert.ok(sprinting.reserve<1);
  await page.waitForFunction(()=>!projectPhantom.controls.isRunning &&
    !projectPhantom.furniture.props.find(p=>p.mesh.name==="MovableStudyChair").move);
  const ran=await read();
  assert.ok(-ran.offset>-walked.offset*2.3,JSON.stringify({walked,ran}));
  assert.equal(ran.found,initial.found); assert.equal(ran.records,initial.records);
  console.log(`PASS touch walk ${(-walked.offset).toFixed(3)} m, run ${(-ran.offset).toFixed(3)} m, synchronized collider, hold/release, no evidence`);

  const ghostChecks=await page.evaluate(()=>{
    const g=projectPhantom,a=g.ghostAI,f=g.furniture;
    g.stop();g.furniture.reset();
    const study=f.props.find(p=>p.mesh.name==="MovableStudyChair");
    a.group.visible=true;a.group.position.set(6.78,0,4.45);
    g.camera.position.set(6.78,1.65,2.4);
    a.setProfile("revenant");a.state="patrol";a.huntSightTime=10;
    const idle=f.ghostContact(a,"hunt",true);
    a.state="hunt";a.huntSightTime=.1;
    const early=f.ghostContact(a,"hunt",true);
    a.huntSightTime=2;
    const noSight=f.ghostContact(a,"hunt",false);
    const accelerated=f.ghostContact(a,"hunt",true);
    for(let i=0;i<28;i++)f.update(.025);
    const revMoved=study.z<-.15&&study.lastActor==="revenant";
    f.reset();
    a.setProfile("wraith");const wraith=f.ghostContact(a,"hunt",true);
    a.setProfile("echo");const echo=f.ghostContact(a,"hunt",true);
    g.session.caseClearance=3;g.session.setEntity(3);a.state="patrol";
    a.group.position.set(-2.7,0,5.65);g.camera.position.set(0,1.65,8.8);
    const noEvent=f.ghostContact(a,"hunt",true);
    const rattle=g.session.emitFoyerRattle(a.group.position,.8);
    for(let i=0;i<28;i++)f.update(.025);
    const stool=f.props.find(p=>p.mesh.name==="MovableFoyerStool");
    const polyMoved=stool.lastActor==="poltergeist";
    const bounded=!f.canOccupy(stool,stool.travel[1]+.02,0);
    const [xl,xr,zl,zr]=stool.bounds;
    g.camera.position.set((xl+xr)/2,1.65,(zl+zr)/2);
    const doesNotPushBody=!f.canOccupy(stool,stool.x,stool.z);
    g.session.reset();
    return {idle,early,noSight,accelerated,revMoved,wraith,echo,noEvent,rattle:!!rattle,polyMoved,bounded,doesNotPushBody,
      reset:f.props.every(p=>p.x===0&&p.z===0&&!p.move)&&g.controls.runReserve===1};
  });
  assert.deepEqual(ghostChecks,{idle:false,early:false,noSight:false,accelerated:true,revMoved:true,wraith:false,echo:false,
    noEvent:false,rattle:true,polyMoved:true,bounded:true,doesNotPushBody:true,reset:true});
  assert.deepEqual(errors,[]);
  console.log("PASS profile gates, real Poltergeist rattle hookup, and case reset");
  const desktop=await browser.newPage({viewport:{width:1200,height:720}});
  await desktop.goto("http://127.0.0.1:5173");await desktop.waitForFunction(()=>window.projectPhantom);
  await desktop.locator("#menu-play").click();await desktop.locator("#begin-case").click();
  await desktop.keyboard.down("Shift");await desktop.keyboard.down("w");
  await desktop.waitForFunction(()=>projectPhantom.controls.isRunning);
  await desktop.keyboard.up("Shift");await desktop.keyboard.up("w");
  await desktop.waitForFunction(()=>!projectPhantom.controls.isRunning);
  const reserve=await desktop.evaluate(()=>{
    const g=projectPhantom,c=g.controls;
    g.stop();c.runReserve=.01;c.keys.add("ShiftLeft");c.keys.add("KeyW");
    c.update(.05);c.update(.05);
    const exhausted=!c.isRunning&&c.runExhausted;
    c.keys.clear();for(let i=0;i<31;i++)c.update(.05);
    const recovered=!c.runExhausted&&c.runReserve>=.27;
    return {exhausted,recovered};
  });
  assert.deepEqual(reserve,{exhausted:true,recovered:true});
  console.log("PASS desktop Shift sprint, release, exhaustion, and recharge");
}finally{await browser.close();}
