import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.6});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/shader error|WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5296),{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForFunction(()=>window.projectPhantom,undefined,{timeout:90000});
 await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
 const out=await page.evaluate(()=>{
  const game=projectPhantom,a=game.ghostAI;game.stop();
  const root=a.group,{parts,coatMotion,torso}=root.userData;
  let pinned=0,hemTravel=0,fringeTravel=0,panelSpread=0,postStop=0,settled=0,minWrist=10,minFlex=10,maxFlex=0;
  let backAfterTurn=0,clothMirrorsStance=false,shapesValid=true;
  const responses=[],anchoredPanels=[];
  const vec=root.position.clone();
  for(let look=0;look<root.userData.construction.wardrobe.length;look++){
   const trace=[];
   a.setAppearance(look);a.setState('search');a.setState('hunt');root.position.set(0,0,0);root.rotation.y=0;
   for(let i=0;i<130;i++){
    const dt=1/30,speed=i<11?i*.19:i<57?2.09:i<65?(65-i)*.26:0;
    const turn=i>27&&i<46?2.2:0;
    root.rotation.y+=dt*turn;root.position.x-=Math.sin(root.rotation.y)*speed*dt;
    root.position.z-=Math.cos(root.rotation.y)*speed*dt;
    const expected=root.position.clone();a.stateTime=i*dt;
    a.updateGhostVisuals(dt,speed,turn);
    shapesValid&&=expected.equals(root.position);
    for(const [k,p] of coatMotion.parts.entries()){
     const dest=p.positions.array;
     for(let j=0;j<p.hang.length;j++){
      const at=j*3,off=Math.hypot(dest[at]-p.rest[at],dest[at+1]-p.rest[at+1],dest[at+2]-p.rest[at+2]);
      if(!p.hang[j])pinned=Math.max(off,pinned);
      if(k===0&&p.hang[j]>.78)hemTravel=Math.max(hemTravel,off);
      if(k===1)fringeTravel=Math.max(fringeTravel,off);
      if(i===70)postStop=Math.max(postStop,off);
      if(i===129)settled=Math.max(settled,off);
      shapesValid&&=Number.isFinite(off)&&off<.50;
     }
    }
    if([24,38,67,77,91].includes(i)){
     const part=coatMotion.parts[1],data=part.positions.array;
     const tip=part.hang.findIndex(x=>x>.99)*3;
     trace.push(...[data[tip]-part.rest[tip],data[tip+2]-part.rest[tip+2]].map(x=>Math.round(x*200)));
    }
    panelSpread=Math.max(panelSpread,Math.abs(coatMotion.panels));
    if(i>45&&i<54&&Math.abs(coatMotion.cross)>.04)backAfterTurn++;
    if(i>16&&i<57&&Math.abs(coatMotion.panels)>.04&&coatMotion.panels*a.footContacts.pump>0)clothMirrorsStance=true;
    for(const [j,joint] of parts.armRig.entries()){
     if(['heavy','rainwatch','night-porter','small','stoop','drifter','groundskeeper'].includes(a.appearance.id))continue;
     minFlex=Math.min(minFlex,joint.elbow.rotation.x);maxFlex=Math.max(maxFlex,joint.elbow.rotation.x);
     joint.hand.getWorldPosition(vec);torso.worldToLocal(vec);
     minWrist=Math.min(minWrist,vec.x*(j===0?-1:1));
    }
   }
   responses.push(trace.join());
   anchoredPanels.push(coatMotion.parts[1].hang.some(v=>v===0));
  }
  a.setState('search');
  return {pinned,hemTravel,fringeTravel,panelSpread,postStop,settled,minWrist,minFlex,maxFlex,backAfterTurn,clothMirrorsStance,shapesValid,differentResponses:new Set(responses).size,anchoredPanels:anchoredPanels.every(Boolean),hidden:!root.visible};
 });
 assert.deepEqual(errors,[]);
 assert.equal(out.pinned,0);
 assert.ok(out.hemTravel>.20&&out.fringeTravel>.20&&out.panelSpread>.06&&out.postStop>.02&&out.settled<.006,JSON.stringify(out));
 assert.ok(out.backAfterTurn>20&&out.clothMirrorsStance&&out.shapesValid&&out.hidden,JSON.stringify(out));
 assert.equal(out.differentResponses,10);
 assert.ok(out.anchoredPanels);
 assert.ok(out.minFlex>.12&&out.maxFlex>.75&&out.maxFlex<2.05&&out.minWrist>.18,JSON.stringify(out));
 console.log('PASS all fitted coats and forward-flexing arms through sprint, turn, braking and rest',out);
}finally{await browser.close();}
