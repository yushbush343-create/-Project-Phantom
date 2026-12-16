import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',
 args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true,deviceScaleFactor:.65});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5261));
 await page.waitForFunction(()=>window.projectPhantom);
 await page.locator('#menu-play').tap();await page.locator('#begin-case').tap();
 const checks=await page.evaluate(()=>{
  const g=projectPhantom,s=g.session,a=g.ghostAI,v=g.fieldVisuals;
  g.stop();s.activity.clear();s.found.clear();s.addEquipment('uv-light');s.setTool('uv-light');
  const p=g.camera.position.clone(),state=a.state;
  s.scan();v.update(.10);
  const scanFx=v.group.visible&&v.uv.visible&&v.tool==='uv-light';
  const noNewEvidence=s.found.size===0&&s.activity.records.length===0&&p.equals(g.camera.position)&&a.state===state;
  v.update(1);
  const expired=!v.group.visible;
  g.isHiding=true;v.update(.01);const hidingDark=!v.uv.visible;g.isHiding=false;
  const look=a.appearance.id; a.reset();const stableReset=look===a.appearance.id;
  a.setState('hunt');a.stateTime=.28;
  g.hud.setGraphicsPreset('performance');a.updateGhostVisuals();
  const performance=a.group.visible&&!a.group.userData.air.visible&&!a.group.userData.entranceFX.visible;
  g.hud.setGraphicsPreset('balanced');a.updateGhostVisuals();
  const balanced=a.group.visible&&!a.group.userData.air.visible&&!a.group.userData.entranceFX.visible;
  a.setState('search');a.updateGhostVisuals();
  const noGhostLeak=!a.group.visible&&!a.group.userData.entranceFX.visible&&!a.group.userData.air.visible;
  return {scanFx,noNewEvidence,expired,hidingDark,stableReset,performance,balanced,noGhostLeak};
 });
 assert.deepEqual(errors,[]);
 assert.ok(Object.values(checks).every(Boolean),JSON.stringify(checks));
 console.log('PASS field FX and appearance boundaries',checks);
}finally{await browser.close();}
