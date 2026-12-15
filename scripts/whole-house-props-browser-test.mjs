import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
  const p=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];p.on("pageerror",err=>errors.push(err.message));
  await p.goto("http://127.0.0.1:5173");
  await p.waitForFunction(()=>window.projectPhantom);
  await p.locator("#menu-play").tap();await p.locator("#begin-case").tap();
  // Deliberate isolated physics fixtures; ordinary walking/evidence coverage uses its own touch regression.
  const bodies=await p.evaluate(()=>{
    const g=projectPhantom;g.stop();g.camera.position.copy(g.house.spawn);g.ghostAI.group.visible=false;
    return g.furniture.props.map(body=>({name:body.mesh.name,
      free:[[.028,0],[-.028,0],[0,.028],[0,-.028]].some(([x,z])=>g.furniture.canOccupy(body,x,z))}));
  });
  for(const name of ["Foyer console","Coffee table","Dining table","Study desk","Bedroom bed",
    "Bedroom wardrobe","Bathroom cabinet","Laundry washer","Sewing table","Sewing drawers","Yard supply box"]){
    assert.ok(bodies.some(x=>x.name===name),name+" is registered");
  }
  assert.ok(bodies.every(x=>x.free),"Bodies must leave their rest pose: "+bodies.filter(x=>!x.free).map(x=>x.name));
  console.log("PASS",bodies.length,"freestanding bodies have room to move, including each zone");
  const propKinds=await p.evaluate(()=>projectPhantom.looseProps.props.map(p=>p.mesh.name));
  for(const name of ["Framed painting","Bathroom mirror","Pillow","Place setting","Desk papers",
    "Laundry bottle","Sewing machine","Outdoor tin","Ledger","Condensation photograph","Visitor register","Vase"]){
    assert.ok(propKinds.includes(name),name+" is registered");
  }
  console.log("PASS",propKinds.length,"carryable or detachable objects are registered");
  const moved=await p.evaluate(()=>{
    const g=projectPhantom,s=g.session, c=g.furniture.props.find(p=>p.mesh.name==="Coffee table");
    s.setEntity(0);
    const eye=g.camera.position;eye.set(.10,1.65,2.73);
    // Emit the regular ghost events; no fabricated clue, award, or inventory entry.
    const gpos=eye.clone().set(.62,0,1.62);
    const record=s.emitMovementActivity(gpos),cold=s.emitPatrolActivity(gpos);
    if(!record||!cold)return {created:false,reason:[record,cold]};
    const original=[record.z,cold.z];
    const announced=g.furniture.start(c,0,1,.45,.28,"pull");
    for(let i=0;i<24;i++){g.furniture.update(.04);s.displaced.update(.04);s.coldSpot.update(.04);}
    s.addEquipment("motion-sensor");s.setTool("motion-sensor");s.scan();
    const moved=[record,cold].map((copy,i)=>s.activity.records.find(r=>r.id===copy.id).z-original[i]);
    const confirmed=s.found.has("displaced"),count=s.activity.records.length;
    s.scan();const noDuplicate=s.activity.records.length===count&&s.found.size===1;
    const corpus={created:!!record&&!!cold,announced,moved,confirmed,noDuplicate,table:c.z};
    s.reset();
    corpus.reset=c.z===0 && s.activity.records.length===0 && g.looseProps.held===null;
    return corpus;
  });
  assert.ok(moved.created&&moved.announced&&moved.confirmed&&moved.noDuplicate&&moved.reset,JSON.stringify(moved));
  assert.ok(moved.table>.24&&moved.moved.every(v=>v>.24),JSON.stringify(moved));
  console.log("PASS ghost ledger and photo evidence follow the same moved table, no duplicate, reset");
  await p.locator("#begin-case").tap();
  const consoleTest=await p.evaluate(()=>{
    const g=projectPhantom,s=g.session,c=g.furniture.props.find(p=>p.mesh.name==="Foyer console");
    g.stop();g.ghostAI.group.visible=false;
    g.camera.position.set(-1.6,1.65,4.17);
    const gpos=g.camera.position.clone();gpos.y=0;
    s.caseClearance=4;s.progression.runPurchases.push("residue-sampler");s.setEntity(2);
    const writing=s.emitWritingActivity(gpos);
    s.setEntity(3);
    const grid=s.emitFoyerRattle(gpos,.60);
    if(!writing||!grid)return {writing:!!writing,grid:!!grid};
    const started=g.furniture.start(c,0,-1,.24,.27,"pull");
    for(let i=0;i<30;i++){g.furniture.update(.05);s.automaticWriting.update(.05);s.foyerGrid.update(.05);}
    const [w,z]=[s.automaticWriting.refreshAnchor().z,s.foyerGrid.refreshAnchor().z];
    s.addEquipment("writing-book");s.setTool("writing-book");s.scan();
    const first=s.found.has("writing");
    s.addEquipment("laser-projector");s.setTool("laser-projector");g.camera.lookAt(s.foyerGrid.anchor);s.scan();
    const second=s.found.has("grid");
    return {writing:!!writing,grid:!!grid,started,first,second,shiftW:w-writing.z,shiftG:z-grid.z};
  });
  assert.ok(consoleTest.started&&consoleTest.first&&consoleTest.second&&consoleTest.shiftW<-.14&&consoleTest.shiftG<-.14,JSON.stringify(consoleTest));
  console.log("PASS foyer register and Laser Grid remain scannable at the moved console");
  const lookAtProp=async name=>p.evaluate(name=>{
    const g=projectPhantom;g.stop();
    const prop=g.looseProps.props.find(p=>p.mesh.name===name);
    const target=prop.mesh.getWorldPosition(g.camera.position.clone());
    const position=target.clone().set(target.x,.0,target.z-.85);
    position.y=1.65;
    // Foyer wall paintings face into the house (negative Z).
    if(name==="Framed painting")position.z=target.z-.86;
    g.camera.position.copy(position);g.camera.lookAt(target);g.camera.updateMatrixWorld(true);
    return g.interactionTarget()?.name;
  },name);
  assert.equal(await lookAtProp("Fallen picture"),"Fallen picture");
  await p.locator("#interact-button").tap();
  assert.ok(await p.evaluate(()=>projectPhantom.looseProps.held?.mesh.name==="Fallen picture"));
  await p.locator("#interact-button").tap();
  assert.ok(await p.evaluate(()=>!projectPhantom.looseProps.held));
  assert.equal(await lookAtProp("Framed painting"),"Framed painting");
  await p.locator("#interact-button").tap();
  const frame=await p.evaluate(()=>{
    const g=projectPhantom, f=g.looseProps.props.find(p=>p.mesh.name==="Framed painting");
    const y=f.mesh.getWorldPosition(g.camera.position.clone()).y;
    for(let i=0;i<20;i++)g.looseProps.update(.03);
    return [y,f.mesh.getWorldPosition(g.camera.position.clone()).y, f.unhooked];
  });
  assert.ok(frame[2]&&frame[1]<frame[0]-.5,JSON.stringify(frame));
  assert.deepEqual(errors,[]);
  console.log("PASS on-screen Interact picks up and sets down props and knocks a painting off its hook");
}finally{await browser.close();}
