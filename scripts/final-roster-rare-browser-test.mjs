import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swift-shader','--enable-unsafe-swiftshader']});
try{
  for(const profile of ['mourner','hollow','widow']){
    const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:380})));
    await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5193));await page.waitForFunction(()=>window.projectPhantom);
    if(profile==='hollow'){
      await page.locator('#menu-open-store').tap();await page.locator('[data-buy-tool="rf-detector"]').tap();await page.locator('#store-close').tap();
    }
    await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
    const result=await page.evaluate(({index,profile})=>{
      const g=projectPhantom,s=g.session,a=g.ghostAI,f=s[profile+'Trace'];
      g.stop();s.setEntity(index);s.rareDiary.start(profile,()=>0);a.reset();
      const tick=n=>{for(let i=0;i<n;i++){g.elapsed+=.05;a.update(.05);s.update(.05);}};
      const tests={};
      if(profile==='mourner'){
        a.hasLineOfSight=()=>false;a.setState('patrol');
        g.camera.position.set(2.98,1.65,2.84);
        g.emitNoise(g.camera.position,3.4,'footstep');tick(6);
        tests.oneFootstepInsufficient=f.steps===1&&!f.ready&&!f.recordId;
        g.emitNoise(g.camera.position,3.4,'footstep');
        for(let i=0;i<100&&!f.recordId;i++)tick(1);
        tests.tracksRealAudio=f.ready&&f.recordId!==null&&!a.group.visible;
        tick(17);
        tests.echo=(s.rareDiary.witnessed&1)!==0;
        const mark=f.mesh.position;
        g.camera.position.set(mark.x-.75,1.65,mark.z+.25);
        g.emitNoise(g.camera.position,6,'footstep');
        tests.redirect=(s.rareDiary.witnessed&2)!==0&&a.noiseTarget&&Math.hypot(a.noiseTarget.x-mark.x,a.noiseTarget.z-mark.z)<.05;
      }else if(profile==='hollow'){
        a.hasLineOfSight=()=>true;a.setState('patrol');
        g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:1.83});tick(1);
        tests.warning=a.state==='warning'&&s.hollowSilent&&!a.group.visible&&!f.recordId;
        a.hasLineOfSight=()=>false;
        let tail=false;
        for(let i=0;i<32;i++){tick(1);tail||=(s.rareDiary.witnessed&1)!==0&&s.hollowRareSilence>0&&!s.hollowSilent&&!f.recordId;}
        tests.tail=tail;
        tests.cancelled=!s.hollowSilent&&!f.recordId&&!a.group.visible;
        a.hasLineOfSight=()=>true;
        for(let i=0;i<95&&a.state!=='hunt';i++){
          g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:1.83});tick(1);
        }
        tests.actualHunt=a.state==='hunt'&&a.group.visible&&f.recordId!==null&&!s.hollowSilent;
        a.setState('search');a.hasLineOfSight=()=>false;
      }else{
        a.hasLineOfSight=()=>false;a.setState('patrol');
        const frame=f.mesh.position.clone();
        g.camera.position.copy(frame).add({x:-.81,y:1.58,z:.69});g.camera.lookAt(frame);g.camera.updateMatrixWorld(true);
        tick(45);
        tests.watchedNoClue=!f.recordId&&!a.group.visible;
        tests.recoil=(s.rareDiary.witnessed&1)!==0;
        g.camera.lookAt(frame.clone().add({x:-5,y:.8,z:.2}));g.camera.updateMatrixWorld(true);
        for(let i=0;i<200&&!f.recordId;i++)tick(1);
        tests.unwatchedActualTrace=f.recordId!==null&&!f.mesh.visible&&!a.group.visible;
      }
      const record=s.activity.records.find(r=>r.id===f.recordId);
      const point=f.mesh.position.clone(), key={mourner:'whisper',hollow:'static',widow:'ultraviolet'}[profile];
      const tool={mourner:'spirit-box',hollow:'rf-detector',widow:'uv-light'}[profile];
      const clear=[[0,.71],[-.7,0],[.71,0],[0,-.71]].find(([x,z])=>{
        g.camera.position.set(point.x+x,1.65,point.z+z);return f.sightline.clear(g.camera.position,point);
      });
      if(clear)g.camera.position.set(point.x+clear[0],1.65,point.z+clear[1]);
      g.camera.lookAt(point);g.camera.updateMatrixWorld(true);
      s.activeTool='thermometer';s.scan();tests.wrong=!!record&&!record.consumed;
      const origin=f.mesh.position.clone();
      f.mesh.position.set(0,.048,5.88);g.camera.position.set(0,1.65,7.29);
      g.camera.lookAt(f.mesh.position);g.camera.updateMatrixWorld(true);
      s.activeTool=tool;s.scan();tests.wall=!!record&&!record.consumed;
      f.mesh.position.copy(origin);
      if(clear)g.camera.position.set(point.x+clear[0],1.65,point.z+clear[1]);
      g.camera.lookAt(point);g.camera.updateMatrixWorld(true);s.update(.05);
      if(profile==='hollow'){
        for(let i=0;i<15;i++)s.update(.05);
        tests.staticPulse=(s.rareDiary.witnessed&2)!==0&&f.mesh.scale.x>1.20;
      }
      if(profile==='widow'){
        g.camera.position.set(point.x+clear[0]+.56,1.65,point.z+clear[1]);g.camera.lookAt(point);g.camera.updateMatrixWorld(true);
        for(let i=0;i<8;i++)s.update(.05);
        tests.rake=(s.rareDiary.witnessed&2)!==0&&f.mesh.children[4].rotation.y>.2;
        g.camera.position.set(point.x+clear[0],1.65,point.z+clear[1]);g.camera.lookAt(point);g.camera.updateMatrixWorld(true);
      }
      s.scan();s.scan();
      tests.single=!!record&&record.consumed&&s.found.has(key)&&s.activity.records.filter(r=>r.key===key).length===1;
      s.finish('wrong');s.reset();
      tests.reset=!f.recordId&&!f.mesh.visible&&!s.found.size&&!s.activity.records.length&&!s.hollowSilent;
      return {tests,profile:a.profileKey,record,clear,point:point.toArray()};
    },{profile,index:ENTITIES.findIndex(e=>e.profile===profile)});
    for(const [name,pass] of Object.entries(result.tests))assert.equal(pass,true,profile+' '+name+': '+JSON.stringify(result));
    assert.deepEqual(errors,[]);
    console.log('PASS',profile,result.tests);
    await page.close();
  }
}finally{await browser.close();}
