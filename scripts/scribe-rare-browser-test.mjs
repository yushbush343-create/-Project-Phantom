import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {ENTITIES} from '../src/investigation/CaseFiles.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('project-phantom-profile-v1',JSON.stringify({xp:460,credits:0})));
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5189));await page.waitForFunction(()=>window.projectPhantom);
  await page.locator('#menu-play').tap({timeout:24000});await page.locator('#begin-case').tap({timeout:24000});
  const result=await page.evaluate(index=>{
    const g=projectPhantom,s=g.session,a=g.ghostAI,f=s.scribeWriting,loose=g.looseProps;
    g.stop();s.setEntity(index);s.rareDiary.start('scribe',()=>0);a.reset();a.hasLineOfSight=()=>false;
    g.camera.position.set(-1.42,1.65,4.86);a.setState('patrol');
    const tick=()=>{g.elapsed+=.05;loose.update(.05);a.update(.05);s.update(.05);};
    const initial=!f.ink.visible&&f.recordId===null;
    for(let i=0;i<200&&(!f.recordId||f.age<1.25);i++)tick();
    const r=s.activity.records.find(v=>v.id===f.recordId);
    const first=!!r&&r.reason==='scribe-page'&&f.ink.visible&&f.age>=1.21&&!a.group.visible&&!s.automaticWriting.ink.visible;
    const initialPage=f.canvas?.toDataURL();
    const at=f.refreshAnchor().clone();
    g.camera.position.copy(at).add({x:.67,y:.55,z:-.86});
    g.camera.lookAt(at.clone().add({x:.38,y:-.05,z:-.37}));g.camera.updateMatrixWorld(true);
    for(let i=0;i<20;i++)tick();
    const marginalia=f.marginMarked&&(s.rareDiary.witnessed&1)!==0&&f.canvas.toDataURL()!==initialPage;
    const oldPage=f.canvas?.toDataURL();
    const prop=loose.props.find(p=>{
      for(let q=f.folio;q;q=q.parent)if(q===p.mesh)return true;
      return false;
    });
    const picked=!!prop&&loose.interact(prop).includes('CARRYING');
    tick();
    s.activeTool='writing-book';s.scan();const held=!!r&&!r.consumed&&f.touched;
    g.camera.lookAt(at.clone().add({x:.40,y:-.34,z:-1.65}));g.camera.updateMatrixWorld(true);
    const dropped=loose.drop();
    const notInstant=!!oldPage&&f.canvas.toDataURL()===oldPage&&!f.revised;
    for(let i=0;i<280&&(!f.revised||f.age<1.22);i++)tick();
    const revised=first&&picked&&dropped&&f.revised&&f.canvas.toDataURL()!==oldPage&&r.id===f.recordId;
    const at2=f.refreshAnchor().clone();
    const clear=[[.55,-.65],[-.6,-.75],[.7,0],[0,-1.2]].find(([x,z])=>{
      g.camera.position.set(at2.x+x,1.65,at2.z+z);return f.sightline.clear(g.camera.position,at2);
    });
    if(clear)g.camera.position.set(at2.x+clear[0],1.65,at2.z+clear[1]);
    const revisedPage=f.canvas.toDataURL();
    for(let i=0;i<22;i++)tick();
    const mirrored=f.mirrored&&(s.rareDiary.witnessed&2)!==0&&f.canvas.toDataURL()!==revisedPage;
    s.activeTool='emf-reader';s.scan();const wrong=!!r&&!r.consumed;
    const blocked=[[2.4,0],[-2.4,0],[0,2.4],[0,-2.4],[1.7,1.7],[-1.7,1.7]].find(([x,z])=>{
      g.camera.position.set(at2.x+x,1.65,at2.z+z);return !f.sightline.clear(g.camera.position,at2);
    });
    s.activeTool='writing-book';if(blocked)s.scan();const wall=!!blocked&&!!r&&!r.consumed;
    if(clear)g.camera.position.set(at2.x+clear[0],1.65,at2.z+clear[1]);
    s.scan();s.scan();const one=!!r&&r.consumed&&s.found.has('writing')&&s.activity.records.filter(v=>v.key==='writing').length===1;
    a.hasLineOfSight=()=>true;
    for(let i=0;i<110&&a.state!=='hunt';i++){g.camera.position.copy(a.group.position).add({x:0,y:1.65,z:-.9});tick();}
    const hunt=a.state==='hunt'&&a.group.visible&&!s.automaticWriting.ink.visible;
    s.finish('wrong');s.reset();
    const reset=!f.ink.visible&&!f.revised&&!f.touched&&f.recordId===null&&s.activity.records.length===0;
    return {checks:{initial,first,marginalia,held,notInstant,revised,mirrored,wrong,wall,one,hunt,reset},details:{picked,dropped,at:at.toArray(),at2:at2.toArray(),clear,blocked}};
  },ENTITIES.findIndex(e=>e.profile==='scribe'));
  for(const [name,pass] of Object.entries(result.checks))assert.equal(pass,true,name+': '+JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('PASS: real rare marginal strokes and mirrored revision, retained writing record, walls, hunt, replay',result.checks);
}finally{await browser.close();}
