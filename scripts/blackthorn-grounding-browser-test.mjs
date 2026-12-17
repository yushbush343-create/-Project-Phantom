import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,headless:true,
  args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
  const page=await browser.newPage({viewport:{width:915,height:401},hasTouch:true,isMobile:true});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto("http://127.0.0.1:"+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await page.locator("#menu-play").tap();await page.locator("#begin-case").tap();
  const r=await page.evaluate(()=>{
    const g=projectPhantom, v=g.camera.position.clone();
    g.stop();g.ghostAI.group.visible=false;
    const minY=mesh=>{
      let y=Infinity;mesh.updateWorldMatrix(true,true);
      mesh.traverse(n=>{
        if(!n.isMesh)return;
        const a=n.geometry.attributes.position;
        for(let i=0;i<a.count;i++)y=Math.min(y,v.fromBufferAttribute(a,i).applyMatrix4(n.matrixWorld).y);
      });return y;
    };
    const get=(reg,name)=>reg.props.find(p=>p.mesh.name===name);
    const visibleGap=(mesh,surface)=>({name:mesh.name,gap:minY(mesh)-surface});
    const staticGaps=["Living room sofa","Bedroom bed","Kitchen island","Bookshelf","Grandfather clock",
      "Piano stool","MovableOverturnedChair","MovableArmchair","Bathroom cabinet"].map(name=>visibleGap(get(g.furniture,name).mesh,0));
    staticGaps.push(visibleGap(get(g.furniture,"Yard supply box").mesh,-.25),
      visibleGap(get(g.looseProps,"Outdoor tin").mesh,-.25));
    const rackGaps=g.equipmentPickups.map(p=>visibleGap(p.getObjectByName("PickupToolModel"),(p.position.y+.415)*g.house.group.scale.y));
    const dropped=[];
    for(const [x,z,ground] of [[3.75,10.1,-.25],[0,10.5,.015],[.5,1.7,0]]){
      g.camera.position.set(x,1.65,z);
      for(const item of ["flashlight","writing-book"]){
        const pickup=g.equipmentPickups.find(p=>p.userData.itemId===item);
        g.dropEquipment(item);
        dropped.push(visibleGap(pickup.getObjectByName("PickupToolModel"),ground));
      }
    }
    const picture=get(g.looseProps,"Framed painting");
    const started=g.looseProps.start(picture,0,-1,.31,false,true);
    for(let i=0;i<40;i++)g.looseProps.update(.02);
    const pictureGap=minY(picture.mesh);
    const stone=get(g.looseProps,"Outdoor tin");
    const before=minY(stone.mesh), nudged=g.looseProps.start(stone,0,1,.4,true);
    for(let i=0;i<40;i++)g.looseProps.update(.02);
    const after=minY(stone.mesh);
    const fallen=get(g.looseProps,"Fallen picture"),table=get(g.furniture,"Coffee table");
    g.camera.position.set(2.28,1.65,2.78);
    const picked=g.looseProps.interact(fallen).startsWith("CARRYING");
    g.camera.position.set(0,1.65,1.50);g.camera.lookAt(0,1.65,0);
    const setDown=g.looseProps.drop();
    const clipped=minY(fallen.mesh)-.624;
    const followed=fallen.mesh.parent===table.mesh;
    const initialZ=fallen.mesh.getWorldPosition(v).z;
    g.camera.position.copy(g.house.spawn);
    g.furniture.start(table,0,1,.24,.3,"pull");
    for(let i=0;i<40;i++)g.furniture.update(.02);
    const moved=fallen.mesh.getWorldPosition(v).z-initialZ;
    g.session.reset();
    const resetY=minY(stone.mesh);
    const resetRack=g.equipmentPickups.every(p=>p.position.equals(p.userData.spawnPosition));
    return {staticGaps,rackGaps,dropped,pictureGap,started,before,after,nudged,resetY,resetRack,
      picked,setDown,clipped,followed,moved};
  });
  for(const {name,gap} of [...r.staticGaps,...r.rackGaps,...r.dropped])
    assert.ok(Math.abs(gap)<.018, name+" has a ground/support gap of "+gap+"\n"+JSON.stringify(r));
  assert.ok(r.started && r.pictureGap>=-.015 && r.pictureGap<.018,JSON.stringify(r));
  assert.ok(r.nudged && Math.abs(r.after+.25)<.018 && Math.abs(r.resetY-r.before)<.001,JSON.stringify(r));
  assert.ok(r.picked && r.setDown && r.followed && r.resetRack && Math.abs(r.clipped)<.012 && r.moved>.18,JSON.stringify(r));
  assert.deepEqual(errors,[]);
  console.log("PASS",r.staticGaps.length,"authored props, all 12 mounted tools, six dropped tools, painting landing, yard toss, tabletop carry-along and reset");
}finally{await browser.close();}
