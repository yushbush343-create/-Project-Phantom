import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:915,height:401},deviceScaleFactor:.55,isMobile:true,hasTouch:true});
 await p.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5394));
 await p.waitForFunction(()=>window.projectPhantom);
 await p.locator('#menu-play').tap();await p.locator('#begin-case').tap();
 const out=await p.evaluate(()=>{
  const g=projectPhantom,a=g.ghostAI;g.stop();
  const root=a.group,arms=root.userData.parts.armRig, rows=[];
  for(const fps of [20,30,60])for(let i=0;i<10;i++){
   const dt=1/fps;let bottom=Infinity,cuff=Infinity;
   a.setState('search');a.setAppearance(i);a.setProfile('revenant');a.setState('hunt');
   root.position.set(-.58,0,1.61);root.rotation.set(0,Math.PI,0);
   for(let f=0;f<Math.floor(fps*4.1);f++){
    const t=f*dt,speed=t<.19?t*8.7:t<2.23?1.65:t<2.63?1.65*(1-(t-2.23)/.4):0;
    const turn=t>.60&&t<1.08?-3.1:t>1.27&&t<1.56?3.7:0;
    root.rotation.y+=dt*turn;
    root.position.x-=Math.sin(root.rotation.y)*speed*dt;
    root.position.z-=Math.cos(root.rotation.y)*speed*dt;
    a.stateTime=t;a.updateGhostVisuals(dt,speed,turn);
    root.updateWorldMatrix(true,true);
    for(const arm of arms)for(const m of [arm.shoulder,arm.lower,arm.rag]){
     if(!m.visible||!arm.shoulder.visible)continue;
     const v=m.geometry.attributes.position,e=m.matrixWorld.elements;
     for(let j=0;j<v.count;j++){
      const y=e[1]*v.getX(j)+e[5]*v.getY(j)+e[9]*v.getZ(j)+e[13];
      if(m===arm.rag)cuff=Math.min(cuff,y);else bottom=Math.min(bottom,y);
     }
    }
   }
   rows.push({fps,id:a.appearance.id,bottom:Number.isFinite(bottom)?bottom:null,cuff:Number.isFinite(cuff)?cuff:null});
  }
  return rows;
 });
 if(process.env.COMPARE_SLEEVES){
  const old=JSON.parse(await readFile(process.env.COMPARE_SLEEVES,'utf8'));
  assert.equal(out.length,30);
  for(const [i,row] of out.entries()){
   assert.equal(row.id,old[i].id);assert.equal(row.fps,old[i].fps);
   if(row.bottom!==null)assert.ok(row.bottom>=.0005,JSON.stringify({row,old:old[i]}));
  }
 }
 if(process.env.REQUIRE_CUFFS){
  assert.equal(out.filter(row=>row.cuff===null).length,3);
  assert.ok(out.every(row=>row.cuff===null||row.cuff>=.0005),JSON.stringify(out));
 }
 await writeFile(process.env.ART_OUT||'/tmp/phantom-sleeve-floor.json',JSON.stringify(out,null,2));
 console.log('Sleeve-floor minimum:',Math.min(...out.map(x=>x.bottom??10)),'Cuff-floor minimum:',Math.min(...out.map(x=>x.cuff??10)));
}finally{await b.close();}
