import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { CLOSET_PLANS,HOUSE_SCALE } from '../src/world/BlackthornLayout.js';
const out=process.env.WING_OUT||'/tmp/blackthorn-wing';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const near=(actual,expected,epsilon=.27)=>assert.ok(Math.abs(actual-expected)<epsilon,`expected ${expected}, got ${actual}`);
try{
  await page.goto('http://127.0.0.1:5173');
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-settings').tap();await page.locator('[data-graphics-preset="performance"]').tap();
  await page.locator('#hud-close').tap();await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
  const input=await page.context().newCDPSession(page);
  const send=(type,x,y)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  // Controlled spawn positions are only test fixtures. While testing doors,
  // direction, physical movement and interact are exclusively real touch input.
  const fixture=(x,z,yaw=0)=>page.evaluate(({x,z,yaw})=>{
    const g=projectPhantom;g.camera.position.set(x,1.65,z);
    g.controls.yaw=yaw;g.controls.pitch=0;g.camera.rotation.set(0,yaw,0,'YXZ');
    g.camera.updateMatrixWorld(true);g.updateShelter();
    g.ghostAI.setState('cooldown');g.ghostAI.stateTime=-1000;
    g.lastFootstepPosition.copy(g.camera.position);g.footstepDistance=0;
  },{x,z,yaw});
  const state=(i)=>page.evaluate(index=>{
    const g=projectPhantom;return {x:g.camera.position.x,z:g.camera.position.z,
      yaw:g.controls.yaw,open:g.house.closets[index].open,safe:g.isHiding};
  },i);
  const elapsed=()=>page.evaluate(()=>projectPhantom.elapsed);
  const walk=async(distance,x=0,y=-1)=>{
    const b=await page.locator('#move-stick').boundingBox();
    const px=b.x+b.width/2,py=b.y+b.height/2;
    await send('touchStart',px,py);await send('touchMove',px+x*b.width*.45,py+y*b.height*.45);
    const end=(await elapsed())+distance/3.1;
    const deadline=Date.now()+12000;
    try{
      while(await elapsed()<end){
        assert.ok(Date.now()<deadline,'game loop timed out');
        await page.waitForTimeout(30);
      }
    }finally{await send('touchEnd');}
  };
  const turn=async(degrees)=>{
    let dx=-degrees*Math.PI/180/.004;
    while(Math.abs(dx)>.1){
      const step=Math.sign(dx)*Math.min(Math.abs(dx),220);
      await send('touchStart',465,149);await send('touchMove',465+step,149);await send('touchEnd');
      dx-=step;
    }
  };
  const toggle=()=>page.locator('#interact-button').tap();
  const viewThroughDoor=()=>page.evaluate(()=>{
    const g=projectPhantom,p=g.camera.position;
    const from=p.clone(),to=p.clone().addScaledVector(g.camera.getWorldDirection(p.clone()),2);
    return g.session.displaced.sightline.clear(from,to);
  });
  const foyerOnly=process.env.WING_FOYER_ONLY==='1';
  const closetPlans=foyerOnly?CLOSET_PLANS.slice(0,1):CLOSET_PLANS;
  assert.equal(CLOSET_PLANS[0].depth,.82);
  assert.equal(CLOSET_PLANS[0].width,1.34);
  for(const [i,plan] of closetPlans.entries()){
    const {yaw=0}=plan, x=plan.x*HOUSE_SCALE, z=plan.z*HOUSE_SCALE;
    const sx=Math.sin(yaw),sz=Math.cos(yaw);
    const place=(depth)=>fixture(x+sx*depth,z+sz*depth,yaw);
    const depthOf=p=>(p.x-x)*sx+(p.z-z)*sz;
    await place(plan.outward?1.14:.72);
    await walk(.90);
    assert.ok(depthOf(await state(i))>.32,'closed leaf is physical');
    await place(plan.outward?1.14:.72);
    await toggle();
    assert.equal((await state(i)).open,true);
    if(i===0){
      assert.ok(await page.evaluate(()=>{
        const g=projectPhantom,c=g.house.closets[0],b=c.openBounds[0];
        return g.ghostAI.isBlocked(b[0]+.075,(b[2]+b[3])/2);
      }),"outward leaf is physical to the ghost as well");
      // The original entry is still a straight path beside the rotated closet.
      await fixture(0,5.46,0);await walk(2.35);
      assert.ok((await state(i)).z<3.36,'foyer runner remains traversable');
      assert.equal((await state(i)).safe,false,'walking along runner is not hiding');
    }
    await place(0);assert.equal((await state(i)).safe,false,'threshold is not shelter');
    await toggle();assert.equal((await state(i)).open,true,'threshold cannot be shut on occupant');
    await walk(plan.outward?.59:1.29);
    assert.ok(depthOf(await state(i))<(plan.outward?-.43:-.98),'touch reached the back half of the closet');
    assert.equal((await state(i)).safe,true);
    const before=await state(i);
    await walk(.23,1,0);
    const after=await state(i);
    assert.ok(Math.hypot(after.x-before.x,after.z-before.z)>.12,'can move inside');
    await turn(180);
    near((await state(i)).yaw,yaw+Math.PI,.07);
    if(i===0)await page.screenshot({path:`${out}/Foyer-Closet-Open.png`});
    assert.equal((await state(i)).open,true,'door remains open without input');
    assert.ok(await viewThroughDoor(),'the open door preserves the sightline');
    await toggle(); assert.equal((await state(i)).open,false,'close from inside');
    assert.equal(await viewThroughDoor(),false,'the closed door physically blocks the sightline');
    if(i===0)await page.screenshot({path:`${out}/Foyer-Closet-Closed.png`});
    await toggle(); assert.equal((await state(i)).open,true,'reopen from inside');
    const safe=await page.evaluate(({x,z,sx,sz,i})=>{
      const g=projectPhantom, ai=g.ghostAI;
      ai.group.position.set(x+sx*.70,0,z+sz*.70); ai.group.visible=true; ai.setState('hunt');
      let entered=false;
      for(let step=0;step<22;step++){
        ai.moveToward(g.camera.position,2,.10);
        const p=ai.group.position,[l,r,b,f]=g.house.closets[i].ghostBounds;
        entered||=p.x>l && p.x<r && p.z>b && p.z<f && (p.x-x)*sx+(p.z-z)*sz<0;
      }
      const blocked=ai.isBlocked(g.camera.position.x,g.camera.position.z);
      g.session.contactTime=0; g.session.update(1);
      const safe=g.session.contactTime===0&&!ai.hasLineOfSight(g.camera.position);
      const result={safe,blocked,entered,hidden:g.isHiding,contact:g.session.contactTime,player:g.camera.position.toArray(),ghost:ai.group.position.toArray()};
      ai.setState('cooldown');ai.stateTime=-1000;g.session.contactTime=0;
      return result;
    },{x,z,sx,sz,i});
    assert.ok(safe.safe && safe.blocked && !safe.entered,'ghost cannot enter or catch player through open doorway: '+JSON.stringify(safe));
    await walk(plan.outward?1.26:2.44);
    assert.equal((await state(i)).safe,false,'walking back out restores exposure');
    assert.ok(depthOf(await state(i))>.12,JSON.stringify(await state(i)));
    console.log('PASS physical touch closet',i+1);
  }
  if(!foyerOnly){
  const cross = [
    [-3.23,-6.13,0,1.55], [3.23,-6.13,0,1.55],
    [-1.04,-8.77,-Math.PI/2,2.47],
    [3.23,-8.35,Math.PI,2.22],[-3.23,-8.35,Math.PI,2.22],
    [1.24,-8.77,Math.PI/2,2.51]
  ];
  for(const [x,z,yaw,d] of cross){
    const wz=z*1.2,wx=x*1.2;await fixture(wx,wz,yaw);
    await walk(d);
    const s=await state(0);const dx=-Math.sin(yaw),dz=-Math.cos(yaw);
    const progress=(s.x-wx)*dx+(s.z-wz)*dz;
    assert.ok(progress>d-.3, 'portal blocked touch route: '+JSON.stringify({x,z,yaw,progress}));
    near((s.x-wx)*dz-(s.z-wz)*dx,0,.25);
  }
  const noCurtain=await page.evaluate(()=>{
    const g=projectPhantom, ray=g.raycaster;
    const dressing=['Living room paper and molding','KitchenBacksplash','Bedroom rose paper']
      .map(name=>g.house.group.getObjectByName(name));
    const from=g.camera.position.clone(),direction=from.clone().set(0,0,-1);
    for(const center of [-3.23,3.23]){
      for(const offset of [-.58,0,.58]){
        for(const y of [1.05,1.65,2.05]){
          from.set((center+offset)*1.2,y,-8.1);
          ray.set(from,direction);
          const hit=ray.intersectObjects(dressing)[0];
          if(hit&&hit.distance<.9)return false;
        }
      }
    }
    return true;
  });
  assert.ok(noCurtain,'decorative wall panels do not cover the rear portals');
  console.log('PASS all three passages in both directions using touch; both rear openings clear of wallpaper');
  const navigation=await page.evaluate(()=>{
    const g=projectPhantom,a=g.ghostAI;
    const origin={x:-.96,z:-4.44};
    const targets=[{x:-3.9,z:-10.66},{x:3.9,z:-10.66}];
    return targets.every(target=>{
      const path=a.navigator.findPath(origin,target);
      let previous=origin;
      return path.length&&path.every(next=>{const ok=a.navigator.clearSegment(previous,next);previous=next;return ok;}) &&
        Math.hypot(previous.x-target.x,previous.z-target.z)<.13;
    });
  });
  assert.ok(navigation,'ghost can pursue players into both rear rooms');
  }
  const exposed=await page.evaluate(()=>{
    const g=projectPhantom,ai=g.ghostAI,p=g.camera.position;
    ai.group.position.set(p.x,0,p.z+.25);ai.group.visible=true;ai.setState('hunt');
    g.session.contactTime=0;g.session.update(.55);
    return !g.isHiding && g.session.contactTime>0;
  });
  assert.ok(exposed,'once out of the closet, an unobstructed ghost can catch the player');
  await page.evaluate(()=>projectPhantom.session.reset());
  assert.ok(await page.evaluate(()=>!projectPhantom.isHiding && projectPhantom.house.closets.every(c=>!c.open)));
  assert.deepEqual(errors,[]);
  console.log('PASS hunt exclusion, ghost navigation, exit exposure, reset, no runtime errors');
  const views={
    'Rear-Exterior':[[11.4,3.65,-19.1],[.65,1.9,-10.2],true,false],
    'Laundry':[[-.95,1.65,-9.7],[-5.3,1.38,-12.35],false,true],
    'Sewing-Room':[[.95,1.65,-9.7],[5.2,1.51,-12.35],false,true],
  };
  const render=await page.evaluate(()=>{
    const g=projectPhantom;
    g.stop();g.session.phase='playing';g.session.overlay.hidden=true;
    g.ghostAI.group.visible=false;
    return g.scene.children.filter(c=>c.isLight).length;
  });
  assert.ok(render<=9);
  const stats={lights:render};
  for(const [name,[eye,target,roof,flash]] of Object.entries(views)){
    stats[name]=await page.evaluate(({eye,target,roof,flash})=>{
      const g=projectPhantom;g.camera.position.fromArray(eye);g.camera.lookAt(...target);
      g.updateArchitectureVisibility();
      g.house.roofGroup.visible=roof;g.flashlight.visible=flash;g.flashlight.position.copy(g.camera.position);g.flashlightTarget.position.fromArray(target);
      document.querySelector('#game-hud').style.visibility='hidden';
      g.renderer.render(g.scene,g.camera);
      return g.renderer.info.render.calls;
    },{eye,target,roof,flash});
    await page.screenshot({path:`${out}/${name}.png`});
  }
  await writeFile(`${out}/metrics.json`,JSON.stringify(stats,null,2));
  console.log(JSON.stringify(stats));
}finally{await browser.close();}
