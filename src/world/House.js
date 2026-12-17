import * as THREE from "three";
import { createAshenFixture } from "./AshenFixture.js";
import { dressBlackthornDread } from "./BlackthornDread.js";
import { createHousePropRegistry } from "./HousePropRegistry.js";
import { HOUSE_SCALE, YARD_GROUND_Y, REAR_SOLID, WING_WALLS } from "./BlackthornLayout.js";
import { blackthornOverheadTextures, dressBlackthornArchitecture } from "./BlackthornTrim.js";
import { addBlackthornWing } from "./BlackthornWing.js";
import { createWalkInClosets } from "./WalkInClosets.js";
import { createBlackthornArt, dressBlackthornRooms } from "./BlackthornArt.js";
import { addFoyerLandmark, foyerRunnerMaterial } from "./HouseDetails.js";

// Shared materials and low-poly primitives keep this environment practical on mobile.
export function createHouse(scene) {
  const group = new THREE.Group();
  group.name = "AbandonedSuburbanHouse";
  const occluders = [];
  const movableFurniture=[];
  const props=createHousePropRegistry(group,movableFurniture);
  const yard=YARD_GROUND_Y/HOUSE_SCALE;
  const art = createBlackthornArt();
  // Restrained, repeatable surface variation adds age without extra meshes or image downloads.
  function surfaceTexture(kind) {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#e7e5dd"; ctx.fillRect(0, 0, 512, 512);
    let seed = kind === "wall" ? 173 : 941;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < (kind === "wall" ? 750 : 380); i++) {
      const x = random() * 512, y = random() * 512;
      ctx.fillStyle = `rgba(42,36,29,${random() * (kind === "wall" ? .045 : .07)})`;
      ctx.fillRect(x, y, kind === "wall" ? 1 + random() * 26 : 10 + random() * 90, kind === "wall" ? 2 + random() * 22 : 1 + random() * 2);
    }
    if (kind === "wall") {
      for (let i = 0; i < 24; i++) {
        const x = random() * 512, y = random() * 512;
        const stain = ctx.createRadialGradient(x, y, 0, x, y, 10 + random() * 36);
        stain.addColorStop(0, "rgba(74,65,48,.10)"); stain.addColorStop(1, "rgba(74,65,48,0)");
        ctx.fillStyle = stain; ctx.fillRect(x - 50, y - 50, 100, 100);
      }
    }
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  const wallTexture = surfaceTexture("wall"), woodTexture = surfaceTexture("wood");
  const overhead=blackthornOverheadTextures();
  const mat = {
    plaster: new THREE.MeshStandardMaterial({ color: 0xa5a397, map: wallTexture, roughness: 0.96 }),
    dirtyPlaster: new THREE.MeshStandardMaterial({ color: 0x868779, map: wallTexture, roughness: 1 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x614733, map: woodTexture, roughness: 1 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x202625, roughness: 1 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x343a36, roughness: 0.95 }),
    glass: new THREE.MeshBasicMaterial({ color: 0x344d58, transparent: true, opacity: 0.42 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0x746051, roughness: 1 }),
    faded: new THREE.MeshStandardMaterial({ color: 0x87785f, roughness: 1 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x424b4c, roughness: 0.72, metalness: 0.28 }),
    board: new THREE.MeshStandardMaterial({ color: 0x454037, roughness: 1 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xb3b8aa, map: overhead.roof, roughness: 1 }),
    stain: new THREE.MeshStandardMaterial({ color: 0x292522, roughness: 1 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xb1a58c, roughness: 1 }),
    chalk: new THREE.MeshStandardMaterial({ color: 0x92968a, roughness: 1 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0x938c7c, map: overhead.ceiling, roughness: 1 }),
    closetWood: new THREE.MeshStandardMaterial({ color: 0x4f4032, map: woodTexture, roughness: 1 }),
    tile: new THREE.MeshStandardMaterial({ color: 0x777f7b, roughness: 0.82 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0x9aaeb0, metalness: 0.62, roughness: 0.2 }),
    linen: new THREE.MeshStandardMaterial({ color: 0x777b70, roughness: 1 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x684c3c, roughness: 0.94 })
  };
  const box = (w,h,d, material, x,y,z, target=group) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z);
    target.add(mesh);
    return mesh;
  };
  const wall = (w,h,d,x,y,z, material=mat.plaster, target=group) => { const mesh=box(w,h,d,material,x,y,z,target); occluders.push(mesh); return mesh; };
  props.surface(box(14,0.22,13,mat.floor,0,-0.11,-0.5),{base:true}).name = "InteriorFloor";

  // Floor seams and the outer shell.
  for (let z=-6.35; z<=5.4; z+=0.72) box(13.7,0.012,0.018,mat.dark,0,0.006,z);
  wall(0.22,3.1,13,-7,1.55,-0.5,mat.dirtyPlaster);
  wall(0.22,3.1,13,7,1.55,-0.5,mat.dirtyPlaster);
  for(const [a,b] of REAR_SOLID) wall(b-a,3.1,.22,(a+b)/2,1.55,-7,mat.dirtyPlaster);
  wall(5.8,3.1,0.22,-4.1,1.55,5.5,mat.dirtyPlaster);
  wall(5.8,3.1,0.22,4.1,1.55,5.5,mat.dirtyPlaster);
  wall(2.4,0.45,0.22,0,2.88,5.5,mat.dirtyPlaster);

  // The interior ceiling hides exterior roof undersides while the roof remains visible outside.
  box(13.8,0.14,12.7,mat.ceiling,0,3.16,-0.55);
  const roofGroup = new THREE.Group();
  roofGroup.name = "ExteriorRoof";
  roofGroup.visible = true;
  group.add(roofGroup);

  // Roof: two pitched slabs, gable ends, ridge cap and a short chimney.
  const roofLength = 14.1;
  const roofWidth = Math.sqrt(7.25*7.25 + 1.85*1.85);
  const roofAngle = Math.atan2(1.85,7.25);
  const leftRoof = box(roofWidth,0.24,roofLength,mat.roof,-3.62,4.02,-0.75,roofGroup);
  leftRoof.rotation.z = roofAngle;
  const rightRoof = box(roofWidth,0.24,roofLength,mat.roof,3.62,4.02,-0.75,roofGroup);
  rightRoof.rotation.z = -roofAngle;
  box(0.34,0.3,14.25,mat.trim,0,4.94,-0.75,roofGroup);
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-7,0); gableShape.lineTo(0,1.85); gableShape.lineTo(7,0); gableShape.closePath();
  const gableGeometry = new THREE.ShapeGeometry(gableShape);
  for (const z of [-7.08,5.58]) {
    const gable = new THREE.Mesh(gableGeometry,mat.dirtyPlaster);
    gable.position.set(0,3.05,z);
    roofGroup.add(gable);
  }
  box(0.82,2.64,0.9,mat.trim,4.8,4.96,-5.1,roofGroup);
  box(1.02,0.16,1.08,mat.roof,4.8,6.28,-5.1,roofGroup);
  for (const side of [-1,1]) {
    const fascia = box(0.16,0.22,14.25,mat.trim,side*7.05,3.13,-0.75,roofGroup);
    fascia.rotation.z = side===-1 ? roofAngle : -roofAngle;
  }

  const wing = addBlackthornWing(group,roofGroup,box,wall,art,mat,props);

  // Interior partitions use deliberate door gaps so the rooms read as one connected floor plan.
  // Kitchen opens into the living area through a centered 1.1m passage.
  wall(0.14,2.75,1.25,-2.65,1.38,-4.475,mat.plaster);
  wall(0.14,2.75,1.75,-2.65,1.38,-1.875,mat.plaster);
  // Bedroom opens from the central living/hall area through a 0.9m doorway.
  wall(0.1,2.75,0.14,2.6,1.38,-1.9,mat.plaster);
  wall(3.4,2.75,0.14,5.25,1.38,-1.9,mat.plaster);
  wall(0.14,2.75,3.4,2.2,1.38,3.9,mat.plaster);
  // Bathroom privacy wall: its south end is the entry passage from the foyer.
  wall(0.14,2.55,2.3,-3.55,1.275,4.35,mat.plaster);

  // Simple, low-poly door casings make each opening legible without adding moving doors.
  for (const z of [-3.85,-2.75]) {
    box(0.12,2.42,0.12,mat.trim,-2.65,1.21,z);
  }
  box(0.12,0.12,1.22,mat.trim,-2.65,2.43,-3.3);
  // A brass pivot on each existing frame. Neither plate blocks navigation.
  const usherLatch=(name,x,y,z,yaw)=>{
    const root=new THREE.Group();
    root.name=name;root.position.set(x,y,z);root.rotation.y=yaw;group.add(root);
    box(.17,.22,.032,mat.rust,0,0,0,root);
    const pivot=new THREE.Group();pivot.position.z=.021;root.add(pivot);
    box(.135,.032,.030,mat.metal,.031,0,0,pivot);
    box(.038,.057,.038,mat.faded,-.034,0,0,pivot);
    return pivot;
  };
  // A faded inventory tag lifts when the Hush cuts the room tone.
  const hushPaper=new THREE.Group();
  hushPaper.name="Hall Inventory Tag"; hushPaper.position.set(1.76,1.52,-1.75);group.add(hushPaper);
  box(.13,.19,.014,mat.paper,0,-.085,0,hushPaper);
  box(.081,.008,.016,mat.faded,0,-.073,.001,hushPaper);
  const usherLatches=[usherLatch("Foyer Brass Latch",2.20,1.36,2.125,Math.PI),
    usherLatch("Study Brass Latch",3.55,1.32,-1.784,0)];
  const studyJamb = box(.12,2.42,.12,mat.trim,2.65,1.21,-1.9);
  box(.12,2.42,.12,mat.trim,3.55,1.21,-1.9);
  // Shallow old striker, fixed to the existing frame rather than blocking it.
  const knockerFrame=box(.106,.36,.035,mat.faded,0,.11,.079,studyJamb);
  knockerFrame.name="Study Jamb";
  knockerFrame.userData.interactionType="knock-frame";
  const hand=document.createElement("canvas");hand.width=48;hand.height=80;
  const stain=hand.getContext("2d");stain.fillStyle="#bf8ff7";
  const oval=(x,y,a,b,tilt=0)=>{stain.beginPath();stain.ellipse(x,y,a,b,tilt,0,Math.PI*2);stain.fill();};
  oval(25,56,11,17,-.09);oval(13,54,4,12,-.47);
  for(const [x,y,r,angle] of [[15,30,12,-.25],[23,23,15,-.09],[30,24,14,.07],[37,32,10,.20]])oval(x,y,3.3,r,angle);
  const imprint=new THREE.Mesh(new THREE.PlaneGeometry(.106,.21),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(hand), transparent:true,opacity:.70,depthWrite:false
  }));
  imprint.position.set(0,.014,.019);imprint.visible=false;knockerFrame.add(imprint);
  knockerFrame.userData.mark=imprint;
  box(1.02,0.12,0.12,mat.trim,3.1,2.43,-1.9);
  for (const z of [3.2,5.5]) box(0.12,2.35,0.12,mat.trim,-3.55,1.175,z);
  box(0.12,0.12,2.42,mat.trim,-3.55,2.35,4.35);

  // Floor inlays establish a foyer runner and distinct room zones with almost no geometry cost.
  box(2.8,0.018,1.35,mat.dark,0,0.012,4.55);
  const runner=box(1.35,0.018,3.35,foyerRunnerMaterial(),0,0.014,2.95);runner.name="WornWovenRunner";props.item("Foyer runner",[runner],{floorCloth:true});
  box(2.35,0.018,2.65,mat.dark,-5.05,0.014,-3.0);
  box(2.15,0.018,2.65,mat.faded,4.75,0.014,-3.05);
  box(2.5,0.018,2.1,mat.metal,-5.55,0.014,4.45);
  box(13.8,0.16,2.6,mat.dark,0,3.02,-5.55);
  box(2.6,0.16,7.4,mat.dark,-5.55,3.02,-1.2);
  box(2.6,0.16,7.4,mat.dark,5.55,3.02,-1.2);

  // Entry frame, battered door and porch supports.
  box(0.12,2.55,0.18,mat.trim,-0.83,1.28,5.36);
  box(0.12,2.55,0.18,mat.trim,0.83,1.28,5.36);
  box(1.78,0.12,0.18,mat.trim,0,2.55,5.36);
  const door = new THREE.Group(); door.position.set(-0.78,0,5.32);
  door.userData.open = false;
  box(1.56,2.32,0.12,mat.faded,0.78,1.16,0,door);
  // Recessed panels and ironwork are visible from either side of the entrance.
  for (const z of [-.07, .07]) {
    for (const y of [.55, 1.62]) {
      box(1.22,.78,.025,mat.board,.78,y,z,door);
      box(1.08,.65,.02,mat.faded,.78,y,z + Math.sign(z)*.015,door);
    }
    box(.1,.1,.05,mat.metal,1.38,1.05,z + Math.sign(z)*.03,door);
  }
  group.add(door);
  for (const x of [-1.75,1.75]) {
    box(0.18,2.55,0.18,mat.trim,x,1.25,6.82);
    box(0.2,0.16,0.2,mat.faded,x,2.55,6.82);
  }
  box(4.1,0.18,2.1,mat.roof,0,2.72,6.35);
  box(4.25,0.12,0.18,mat.trim,0,2.62,7.38);

  // Match the already solid side jambs: there was a visible slit into the house while the door was closed.
  for(const side of [-1,1]) {
    box(.33,2.67,.19,mat.trim,side*1.005,1.34,5.49).name="ClosedDoorSideJamb";
    art.panel(group,6,5.83,3.09,side*4.09,1.55,5.618,0,"Weatherboard frontage");
    const x=side*4.45;
    box(2.23,1.54,.11,mat.trim,x,1.85,5.66);
    art.panel(group,10,2.00,1.35,x,1.85,5.724,0,"Recessed frontage window");
    box(2.31,.108,.23,mat.faded,x,1.08,5.73);
    box(2.16,.15,.074,mat.board,x,1.76,5.788).rotation.z=side*.15;
    if(side<0){
      box(1.29,.104,.067,mat.trim,x-.19,2.04,5.79).rotation.z=-.19;
      box(.33,.095,.066,mat.board,x+.70,1.89,5.795).rotation.z=-.30;
    } else {
      box(1.98,.141,.073,mat.board,x+.04,2.11,5.793).rotation.z=-.18;
      box(.79,.092,.064,mat.trim,x-.62,1.49,5.789).rotation.z=.22;
    }
  }
  art.panel(group,6,12.97,3.06,-7.116,1.54,-.5,-Math.PI/2,"West weatherboards");
  art.panel(group,6,12.97,3.06,7.116,1.54,-.5,Math.PI/2,"East weatherboards");
  box(.32,.42,.13,mat.metal,1.05,2.13,5.72);
  const porchLamp = new THREE.Mesh(new THREE.BoxGeometry(.2,.22,.08), new THREE.MeshBasicMaterial({color:0xe4b36e}));
  porchLamp.position.set(1.05,2.13,5.81); group.add(porchLamp);
  box(.31,.055,.18,mat.trim,1.05,2.31,5.81);
  const sign=art.panel(group,8,.59,.50,-1.35,1.95,5.643,0,"Blackthorn House number");
  sign.rotation.z=.045;

  // Rear fixtures face +Z, west fixtures +X. The previous widths and depths were swapped.
  for(const x of [-5,5]){
    box(1.83,1.22,.055,mat.trim,x,1.91,-6.856);
    art.panel(group,10,1.68,1.08,x,1.91,-6.825,0,"Rear boarded window");
    box(1.93,.083,.145,mat.faded,x,1.31,-6.781);
    box(1.80,.11,.04,mat.board,x,1.85,-6.785).rotation.z=x<0?.12:-.09;
  }
  box(.06,1.22,2.10,mat.trim,-6.853,1.88,1);
  art.panel(group,10,1.92,1.08,-6.818,1.88,1,Math.PI/2,"West recessed window");
  box(.14,.085,2.18,mat.faded,-6.78,1.26,1);
  box(.04,.12,2.05,mat.board,-6.779,1.84,1).rotation.x=.13;

  // Moonlight patches: unlit additive planes that fake light falling through the windows (cheaper than another light).
  const moonlight = new THREE.Group(); moonlight.name = "MoonlightPatches"; group.add(moonlight);
  const patchCanvas = document.createElement("canvas"); patchCanvas.width = 64; patchCanvas.height = 64;
  const patchCtx = patchCanvas.getContext("2d");
  patchCtx.fillStyle = "#000"; patchCtx.fillRect(0,0,64,64);
  const fade = patchCtx.createLinearGradient(0,0,0,64); fade.addColorStop(0,"#fff"); fade.addColorStop(1,"#000");
  patchCtx.fillStyle = fade; patchCtx.fillRect(4,0,56,64);
  patchCtx.fillStyle = "#000"; patchCtx.fillRect(30,0,4,64); patchCtx.fillRect(0,26,64,4); // window mullions cast dark bars
  const patchMaterial = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(patchCanvas), color: 0x8baed5, transparent: true, opacity: 0.19, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  // [x, z, width, depth, yaw]: the bright edge sits against the window wall and fades into the room.
  for (const [x,z,w,d,yaw] of [[-4.7,-5.6,2.0,2.4,0.14],[5.3,-5.6,2.0,2.4,-0.14],[-5.6,1.0,2.4,2.2,Math.PI/2]]) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(w,d), patchMaterial);
    patch.rotation.order = "YXZ"; patch.rotation.set(-Math.PI/2, yaw, 0);
    patch.position.set(x,0.034,z); patch.renderOrder = 1; moonlight.add(patch);
  }

  // Living room: sofa, coffee table, rug and a crooked family portrait.
  const sofaStart=group.children.length;
  art.finish(box(3.0,0.52,0.9,mat.fabric,0,0.38,-1.2),14);
  art.finish(box(3.0,0.78,0.28,mat.fabric,0,0.82,-1.68),14);
  for (const x of [-1.2,1.2]) art.finish(box(0.34,0.62,0.9,mat.fabric,x,0.58,-1.2),14);
  for (const x of [-.67,.06,.79]) art.finish(box(.65,.10,.67,mat.linen,x,.68,-1.13),14).rotation.y=.022*Math.sign(x);
  for(const x of [-1.25,1.25])for(const z of [-1.45,-.89])box(.18,.14,.16,mat.trim,x,.07,z);
  props.floor("Living room sofa",group.children.slice(sofaStart),[-1.7,1.7,-1.9,-1.0],[-.12,.17,-.30,.07]);
  const coffeeStart=group.children.length;
  const coffeeTop=box(1.7,0.08,1.0,mat.faded,0,0.48,0.45);
  const displacedBook = new THREE.Group();
  displacedBook.name = "LivingRoomLedger";
  displacedBook.position.set(-.46,.524,.53);
  displacedBook.rotation.y = -.08;
  group.add(displacedBook);
  box(.34,.024,.25,mat.dark,0,.013,0,displacedBook);
  box(.318,.045,.23,mat.paper,0,.044,0,displacedBook);
  box(.36,.024,.25,mat.rust,0,.078,0,displacedBook);
  box(.25,.003,.021,mat.paper,0,.091,.045,displacedBook);
  // A family photograph shares the table with the ledger. Only its glass changes.
  const photo = new THREE.Group();
  photo.name = "LivingRoomPhotograph";
  photo.position.set(-.62,.71,.34);
  photo.rotation.set(-.17,.13,0);
  group.add(photo);
  box(.44,.36,.035,mat.trim,0,0,0,photo);
  box(.37,.29,.008,mat.board,0,0,.020,photo);
  box(.25,.10,.004,mat.dark,-.018,-.071,.026,photo);
  box(.08,.14,.004,mat.faded,-.038,.011,.027,photo);
  box(.055,.105,.004,mat.chalk,.052,-.015,.027,photo);

  const moisture = document.createElement('canvas');
  moisture.width = 128; moisture.height = 96;
  const wet = moisture.getContext('2d');
  let seed = 431;
  const random = () => {seed = (Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for (let i=0;i<50;i++) {
    const x=random()*128, y=random()*96, r=5+random()*24;
    const halo=wet.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,'rgba(195,222,225,.41)');
    halo.addColorStop(1,'rgba(147,183,189,0)');
    wet.fillStyle=halo;wet.fillRect(x-r,y-r,2*r,2*r);
  }
  for (let i=0;i<54;i++) {
    const x=random()*128,y=9+random()*75,r=.4+random()*1.3;
    wet.fillStyle='rgba(230,240,237,.45)';
    wet.beginPath();wet.ellipse(x,y,r*.7,r,0,0,Math.PI*2);wet.fill();
    if(i%7===0) {
      const trail=wet.createLinearGradient(x,y,x,y+19);
      trail.addColorStop(0,'rgba(235,242,235,.15)');
      trail.addColorStop(1,'rgba(235,242,235,.72)');
      wet.strokeStyle=trail;wet.lineWidth=.9;
      wet.beginPath();wet.moveTo(x,y);wet.quadraticCurveTo(x-1,y+11,x+.2,y+19);wet.stroke();
    }
  }
  const wetMap = new THREE.CanvasTexture(moisture);
  wing.washerCondensation.material.map = wetMap;
  wetMap.colorSpace = THREE.SRGBColorSpace;
  const coldPane = new THREE.Mesh(new THREE.PlaneGeometry(.37,.29),new THREE.MeshBasicMaterial({
    map:wetMap,transparent:true,opacity:0,depthWrite:false
  }));
  coldPane.name = "PhotographCondensation";
  coldPane.position.z = .031;
  coldPane.visible = false;
  photo.add(coldPane);
  const saucer=new THREE.Group();saucer.name="OldBrassCup";saucer.position.set(.49,.536,.51);group.add(saucer);
  const plate=new THREE.Mesh(new THREE.CylinderGeometry(.147,.114,.019,16),mat.faded);
  saucer.add(plate);
  const cup=new THREE.Group();cup.position.y=.014;saucer.add(cup);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.071,.061,.10,12),mat.rust);
  base.position.y=.052;cup.add(base);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(.072,.010,5,14),mat.rust);
  lip.rotation.x=-Math.PI/2;lip.position.y=.108;cup.add(lip);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.081,.101,18).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({color:0x62432a,transparent:true,opacity:.72,depthWrite:false}));
  ring.position.y=.010;ring.visible=false;saucer.add(ring);
  const feverSaucer={cup,ring};
  for (const x of [-0.72,0.72]) for (const z of [0.1,0.8]) box(0.07,0.44,0.07,mat.dark,x,0.22,z);
  const coffeeBody=props.floor("Coffee table",group.children.slice(coffeeStart),[-.92,.92,-.12,1.02],[-.18,.22,-.10,.57]);
  props.surface(coffeeTop,{owner:coffeeBody});
  props.item("Ledger",[displacedBook]);
  props.item("Brass cup and saucer",[saucer]);
  props.item("Condensation photograph",[photo]);
  props.item("Living room rug",[box(3.6,0.025,2.2,mat.dark,0,0.015,-0.55)],{floorCloth:true});
  const wallFrameStart=group.children.length;
  box(0.9,0.08,0.06,mat.trim,-1.5,2.15,-6.84);
  box(0.82,0.62,0.05,mat.faded,-1.5,2.48,-6.82);
  box(0.52,0.38,0.025,mat.dark,-1.5,2.48,-6.78);

  props.item("Old portrait",group.children.slice(wallFrameStart),{hanging:true});

  // Kitchen cabinets and a sink.
  props.surface(box(2.5,0.22,0.72,mat.faded,-5.1,0.95,-3.8),{solid:[-6.45,-3.75,-4.25,-3.35]});
  art.finish(box(2.5,0.90,0.68,mat.dirtyPlaster,-5.1,0.45,-3.8),11);
  // Batch the upper cabinets/handles on the west wall, clear of the rear window.
  const uppers = new THREE.InstancedMesh(new THREE.BoxGeometry(.21,.62,.78),mat.faded,3);
  const pulls = new THREE.InstancedMesh(new THREE.BoxGeometry(.035,.035,.15),mat.metal,3);
  const placement=new THREE.Matrix4();
  for (const [i,z] of [-4.54,-3.64,-2.74].entries()) {
    uppers.setMatrixAt(i,placement.makeTranslation(-6.77,2.08,z));
    pulls.setMatrixAt(i,placement.makeTranslation(-6.648,1.87,z));
  }
  group.add(uppers,pulls);
  box(0.8,0.08,0.55,mat.metal,-4.3,1.12,-3.8);

  // Side-room bed and nightstand.
  const bedStart=group.children.length;
  box(2.1,0.32,3.0,mat.dark,4.55,0.35,-2.8);
  const mattress=box(2.0,0.18,2.9,mat.faded,4.55,0.56,-2.8);
  const pillow=box(0.78,0.24,0.52,mat.fabric,4.55,0.77,-3.75);
  const bedsideStart=group.children.length;
  box(0.55,0.9,0.55,mat.trim,6.10,0.45,-5.4);
  const bedsideTop=box(0.62,0.06,0.62,mat.faded,6.10,0.92,-5.4);
  const bedsideBody=props.floor("Bedroom nightstand",group.children.slice(bedsideStart),[5.75,6.45,-5.75,-5.05],[-.08,.14,-.39,.10]);
  props.surface(bedsideTop,{owner:bedsideBody});
  box(2.18,0.12,3.08,mat.trim,4.55,0.18,-2.8).name = "BedroomBedFrame";
  const blanket=art.finish(box(1.92,0.1,1.05,mat.linen,4.55,0.70,-2.25),9);
  blanket.name="BedroomFoldedBlanket";
  // Set the bed fully behind the partition instead of straddling its doorway.
  for(const x of [3.59,5.51])for(const z of [-4.11,-1.49])box(.16,.14,.17,mat.trim,x,.07,z);
  const bedBody=props.floor("Bedroom bed",group.children.slice(bedStart).filter(n=>n.name!=="Bedroom nightstand"),[3.45,5.65,-5.29,-2.09],[-.10,.26,-.30,.02]);
  bedBody.position.z-=.94;
  props.surface(mattress,{owner:bedBody});
  props.item("Pillow",[pillow]);props.item("Folded blanket",[blanket]);
  // Wardrobe sits flush against the east wall (inner face x=6.89), doors facing the room; collider in Controls.js.
  const wardrobeStart=group.children.length;
  box(0.52,1.9,1.15,mat.dark,6.62,0.95,-3.1).name = "BedroomWardrobe";
  box(0.03,1.7,0.03,mat.trim,6.35,0.95,-3.1);
  for (const z of [-3.2,-3.0]) box(0.04,0.2,0.04,mat.metal,6.33,1.0,z);

  props.floor("Bedroom wardrobe",group.children.slice(wardrobeStart),[6.3,6.95,-3.7,-2.5],[-.37,0,-.17,.16]);

  // Environmental storytelling: an overturned chair, abandoned notes and a stopped clock.
  const chair = new THREE.Group();
  chair.position.set(-4.45,0.08,0.5);
  chair.rotation.set(0.12,0.35,1.05);
  box(0.72,0.12,0.72,mat.faded,0,0,0,chair);
  box(0.72,0.72,0.12,mat.trim,0,0.38,-0.3,chair);
  for (const x of [-0.28,0.28]) for (const z of [-0.28,0.28]) box(0.08,0.7,0.08,mat.trim,x,-0.32,z,chair);
  chair.name="MovableOverturnedChair";
  group.add(chair);
  chair.position.y-=new THREE.Box3().setFromObject(chair,true).min.y;
  movableFurniture.push({mesh:chair,bounds:[-4.95,-3.90,-.08,.985],travel:[-.52,.34,-.59,0]});
  const noteA=box(0.5,0.025,0.34,mat.paper,-4.6,0.035,-2.5);noteA.rotation.y=.2;props.item("Kitchen note",[noteA]);
  const noteB=box(0.5,0.025,0.34,mat.paper,-4.0,0.04,-2.35);noteB.rotation.y=-.3;props.item("Kitchen note",[noteB]);
  const clockStart=group.children.length;
  box(0.42,0.55,0.07,mat.trim,1.8,2.1,-6.78);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.17,16),mat.paper);
  clockFace.position.set(1.8,2.1,-6.70); group.add(clockFace);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.18,0.018,5,20),mat.metal);
  clockRim.position.set(1.8,2.1,-6.685); group.add(clockRim);
  box(0.018,0.105,0.018,mat.dark,1.8,2.125,-6.66);
  box(0.085,0.018,0.018,mat.dark,1.76,2.1,-6.655);
  props.item("Wall clock",group.children.slice(clockStart),{hanging:true});
  box(1.5,0.012,0.8,mat.stain,-5.1,0.012,-5.4);
  box(0.7,0.012,0.42,mat.stain,4.8,0.012,-5.0);
  for (let i=0;i<3;i++) {
    const mark=box(0.035,0.012,0.7,mat.chalk,4.1+i*0.16,0.018,0.4);
    mark.rotation.y=(i-1)*0.18;
  }

  // Scattered debris. The interior ceiling is intentionally kept clear:
  // the old exposed cross-room beams obscured the player's view and flashlight cone.
  for (let i=0;i<16;i++) {
    const x=-6.1+(i*1.73)%12.2, z=-5.8+(i*2.37)%10.8;
    const shard=box(0.16+(i%3)*0.08,0.035,0.12,i%2?mat.trim:mat.faded,x,0.035,z);
    shard.rotation.y=(i*0.73)%Math.PI; props.item("Loose fragment",[shard]);
  }

  // Phase 2 expansion: extra room furniture and utility fixtures.
  // An inset porcelain basin reads as a bath, not a solid blue block.
  box(1.7,.33,.85,mat.tile,-5.6,.17,4.6);
  props.surface(box(1.50,.055,.66,mat.metal,-5.6,.35,4.6),{solid:[-6.55,-4.65,4.16,5.15]});
  for(const z of [4.242,4.958]) box(1.70,.24,.13,mat.chalk,-5.6,.435,z);
  for(const x of [-6.38,-4.82]) box(.14,.24,.61,mat.chalk,x,.435,4.6);
  box(.082,.10,.08,mat.rust,-6.32,.602,4.79);
  box(.055,.045,.17,mat.metal,-6.27,.65,4.71);
  const bathCabinetStart=group.children.length;
  box(0.55,0.76,0.5,mat.faded,-6.35,0.38,3.84);
  const bathTop=box(0.62,0.06,0.56,mat.trim,-6.35,0.78,3.84);
  const bathBody=props.floor("Bathroom cabinet",group.children.slice(bathCabinetStart),[-6.66,-6.04,3.55,4.13],[-.10,.29,-.39,0]);
  props.surface(bathTop,{owner:bathBody});
  const washstandStart=group.children.length;
  box(0.5,0.9,0.5,mat.dirtyPlaster,-4.1,0.45,4.2);
  const standTop=box(0.58,0.06,0.58,mat.faded,-4.1,0.92,4.2);
  const standBody=props.floor("Bathroom stand",group.children.slice(washstandStart),[-4.45,-3.75,3.85,4.55],[-.22,.04,-.23,.36]);
  props.surface(standTop,{owner:standBody});
  // Bathroom identity: cold tile, tarnished mirror, towel rail and a stained utility shelf.
  const mirrorStart=group.children.length;
  box(0.92,0.78,0.055,mat.trim,-5.55,1.82,5.34).name = "BathroomMirrorFrame";
  box(0.78,0.64,0.025,mat.mirror,-5.55,1.82,5.30).name = "BathroomMirror";
  props.item("Bathroom mirror",group.children.slice(mirrorStart),{hanging:true});
  box(0.9,0.055,0.07,mat.rust,-5.55,0.82,5.28).name = "BathroomTowelRail";
  const towel=box(0.34,0.42,0.025,mat.linen,-5.25,0.59,5.22);towel.name="BathroomHangingTowel";props.item("Towel",[towel],{hanging:true});
  box(1.35,0.06,0.32,mat.faded,-5.7,2.48,5.18).name = "BathroomUtilityShelf";
  for(let i=0;i<3;i++)props.item("Bathroom tin",[box(0.12,0.22,0.12,mat.metal,-6.1+i*.38,2.62,5.16)]);

  // Kitchen island counter.
  const islandStart=group.children.length;
  const islandTop=box(1.8,0.08,0.9,mat.faded,-5.1,0.93,1.5);
  box(1.7,0.92,0.8,mat.dirtyPlaster,-5.1,0.46,1.5);
  const islandInset=box(0.9,0.08,0.55,mat.metal,-5.1,0.98,1.5);
  const islandBody=props.floor("Kitchen island",group.children.slice(islandStart),[-6.1,-4.1,1,2],[-.27,.28,-.01,.36]);
  props.surface(islandTop,{owner:islandBody});props.surface(islandInset,{owner:islandBody});
  // Below the cabinet doors instead of clipping through them at eye height.
  art.panel(group,11,2.24,.78,-5.25,.44,-6.69,0,"Kitchen base cabinetry");
  box(2.37,.07,.24,mat.faded,-5.25,.86,-6.777);
  // Real hooks on the west utility wall; old rings appeared to float through the cabinet fronts.
  box(.07,.065,1.15,mat.trim,-6.819,2.16,-5.55);
  for(const z of [-5.87,-5.25]){
    const pan=new THREE.Mesh(new THREE.CylinderGeometry(.16,.14,.045,12),mat.metal);
    pan.rotation.z=Math.PI/2;pan.position.set(-6.751,1.89,z);group.add(pan);props.item("Hanging pan",[pan],{hanging:true});
    box(.052,.19,.034,mat.rust,-6.747,2.08,z);
  }
  // Bookshelf against the right wall.
  const shelfStart=group.children.length;
  box(0.28,2.4,1.3,mat.trim,6.55,1.2,0.6);
  for (let i=0;i<4;i++) box(0.24,0.04,1.15,mat.faded,6.55,0.35+i*0.52,0.6);
  props.floor("Bookshelf",group.children.slice(shelfStart),[6.3,7,-.2,1.4],[-.51,0,-.31,.14]);
  // Extra floor debris for the expanded house.
  for (let i=0;i<12;i++) {
    const x=-6.0+(i*1.61)%11.4, z=-6.0+(i*2.11)%11.0;
    const shard=box(0.12+(i%2)*0.08,0.03,0.1,i%3?mat.trim:mat.paper,x,0.03,z);
    shard.rotation.y=(i*0.61)%Math.PI; props.item("Loose fragment",[shard]);
  }

  // Room identity pass (Mergeable67): foyer arrival, kitchen dining and east-hall study.
  // Foyer: console table, dead plant, and a coat rail on the wall with muddy boots below.
  const foyer = new THREE.Group(); foyer.name = "FoyerDressing"; group.add(foyer);
  box(1.2,0.06,0.4,mat.faded,-2.2,0.78,5.15,foyer);
  box(1.1,0.2,0.34,mat.trim,-2.2,0.65,5.15,foyer);
  for (const x of [-2.72,-1.68]) box(0.06,0.75,0.06,mat.trim,x,0.38,5.15,foyer);
  // The house's open visitor register. The field Writing Book records
  // inscriptions here; the register keeps the trace if moved.
  const folio = new THREE.Group();
  folio.name = "FoyerVisitorRegister";
  folio.position.set(-1.97,.91,5.10);
  folio.rotation.set(-.37,-.12,-.32);
  folio.scale.setScalar(1.12);
  box(.30,.10,.23,mat.board,-1.97,.86,5.14,foyer);
  foyer.add(folio);
  box(.53,.032,.34,mat.trim,0,.008,0,folio);
  box(.244,.016,.30,mat.paper,-.126,.031,0,folio);
  box(.244,.016,.30,mat.paper,.126,.031,0,folio);
  box(.008,.006,.29,mat.board,0,.039,0,folio);
  const writing = document.createElement('canvas');
  writing.width=256;writing.height=160;
  const pen=writing.getContext('2d');
  // Uneven individual letters make this feel inked rather than printed.
  pen.textBaseline='middle';
  for(const [line,left,top] of [['STILL',21,47],['HERE',37,107]]) {
    for(let j=0;j<line.length;j++){
      pen.save();pen.translate(left+j*31,top+Math.sin(j*2.1)*5);
      pen.rotate(-.12+Math.sin(j*2.9)*.15);
      pen.font='italic bold 43px Georgia, serif';pen.fillStyle='#581039';
      pen.fillText(line[j],0,0);pen.restore();
    }
  }
  pen.strokeStyle='#8e2252';pen.lineWidth=7;
  pen.beginPath();pen.moveTo(15,131);pen.quadraticCurveTo(79,148,174,126);pen.stroke();
  for(let j=0;j<5;j++){
    pen.beginPath();pen.moveTo(182+j*11,43+(j%2)*5);pen.lineTo(190+j*11,119+(j%3)*5);pen.stroke();
  }
  const writingMap=new THREE.CanvasTexture(writing);
  writingMap.colorSpace=THREE.SRGBColorSpace;
  const ink=new THREE.Mesh(new THREE.PlaneGeometry(.496,.29).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({
    map:writingMap,transparent:true,opacity:0,depthWrite:false,toneMapped:false
  }));
  ink.name="AutomaticWritingInk";
  ink.position.y=.045;
  ink.visible=false;
  folio.add(ink);
  const writingFolio={folio,ink};
  const vase=new THREE.Group(); vase.name="FoyerVase";
  vase.position.set(-2.55,.81,5.15); foyer.add(vase);
  box(.20,.22,.20,mat.rust,0,.11,0,vase);
  for (const [dx,tilt] of [[-.04,-.35],[.03,.2],[.08,.5]]) {
    const stem=box(.018,.38,.018,mat.stain,dx,.41,0,vase); stem.rotation.z=tilt;
  }
  const projectorAnchor=new THREE.Object3D();
  projectorAnchor.position.set(-2.36,1.15,5.28); foyer.add(projectorAnchor);

  // The console owns the little brass bell so the clue follows it when moved.
  const bellBase = box(.19,.03,.18,mat.trim,-2.23,.825,5.02,foyer);
  const caretakerBell = new THREE.Mesh(new THREE.SphereGeometry(.08,12,7,0,Math.PI*2,0,Math.PI/2),mat.rust);
  caretakerBell.name = "CaretakerBell";
  caretakerBell.position.y = .013;
  box(.023,.038,.023,mat.metal,0,.082,0,caretakerBell);
  bellBase.add(caretakerBell);

  const wailSpore=document.createElement("canvas");wailSpore.width=wailSpore.height=64;
  const wailArt=wailSpore.getContext("2d");
  for(let i=0;i<8;i++){
    const x=18+(i*13)%30,y=17+(i*17)%31,r=6+(i%4)*1.7;
    const cloud=wailArt.createRadialGradient(x,y,0,x,y,r);
    cloud.addColorStop(0,"rgba(198,188,166,.88)");
    cloud.addColorStop(.61,"rgba(148,133,163,.65)");
    cloud.addColorStop(1,"rgba(83,65,95,0)");
    wailArt.fillStyle=cloud;wailArt.fillRect(x-r,y-r,r*2,r*2);
  }
  const wailPatch=new THREE.Mesh(new THREE.PlaneGeometry(.38,.38),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(wailSpore),transparent:true,opacity:0,depthWrite:false
  }));
  wailPatch.rotation.y=Math.PI;
  wailPatch.position.set(-1.98,1.35,5.34);wailPatch.visible=false;group.add(wailPatch);

  const consoleParts=foyer.children.slice();
  const consoleBody=props.floor("Foyer console",consoleParts,[-2.8,-1.6,4.9,5.4],[-.19,.13,-.32,0]);
  props.surface(consoleParts[0],{owner:consoleBody});
  props.item("Visitor register",[folio]);props.item("Vase",[vase]);
  box(0.9,0.06,0.05,mat.trim,1.45,1.75,5.34,foyer);
  for (const x of [1.15,1.45,1.75]) box(0.05,0.1,0.07,mat.metal,x,1.72,5.3,foyer);
  box(0.4,0.85,0.08,mat.fabric,1.15,1.3,5.28,foyer);
  box(0.34,0.6,0.07,mat.stain,1.75,1.42,5.28,foyer);
  for (const [x,r] of [[1.25,0.3],[1.55,-0.5]]) box(0.14,0.1,0.3,mat.dark,x,0.05,5.1,foyer).rotation.y=r;

  const landmarkStart=foyer.children.length;
  addFoyerLandmark(foyer,box);
  const [grandfather,...mementos]=foyer.children.slice(landmarkStart);
  props.floor("Grandfather clock",[grandfather],[1.77,2.10,4.29,4.83],[-.24,.03,-.09,.19]);
  if(mementos.length)props.item("Foyer snapshot",mementos,{parent:projectorAnchor.parent});

  const foyerStool=new THREE.Group();foyerStool.name="MovableFoyerStool";
  foyerStool.position.set(-2.26,0,3.88);foyer.add(foyerStool);
  art.finish(box(.49,.07,.37,mat.faded,0,.46,0,foyerStool),14);
  for(const x of [-.19,.19])for(const z of [-.132,.132])box(.054,.43,.05,mat.trim,x,.215,z,foyerStool);
  for(const z of [-.132,.132])box(.42,.035,.042,mat.board,0,.16,z,foyerStool);
  movableFurniture.push({mesh:foyerStool,bounds:[-2.51,-2.01,3.69,4.07],travel:[-.49,.30,-.23,.49]});


  // Kitchen: a table still set for a meal nobody finished, with one chair pushed back.
  const dining = new THREE.Group(); dining.name = "KitchenDining"; group.add(dining);
  const diningTop=box(1.3,0.07,0.8,mat.faded,-5.55,0.75,-1.95,dining);
  for (const [x,z] of [[-6.1,-2.3],[-5.0,-2.3],[-6.1,-1.6],[-5.0,-1.6]]) box(0.07,0.72,0.07,mat.trim,x,0.36,z,dining);
  for (const x of [-5.85,-5.25]) {
    const settingStart=dining.children.length;
    const plate=new THREE.Mesh(new THREE.CylinderGeometry(.148,.122,.023,14),mat.chalk);
    plate.position.set(x,.8,-1.95);dining.add(plate);
    const center=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.008,14),mat.paper);
    center.position.set(x,.814,-1.95);dining.add(center);
    box(.015,.018,.135,mat.metal,x+.19,.80,-1.95,dining).rotation.y=.1;
    props.item("Place setting",dining.children.slice(settingStart));
  }
  props.item("Dining cup",[box(0.12,0.12,0.12,mat.rust,-5.55,0.85,-1.95,dining)]);
  const diningBody=props.floor("Dining table",dining.children.slice(),[-6.25,-4.90,-2.45,-1.45],[-.15,0,-.18,.17]);
  props.surface(diningTop,{owner:diningBody});
  const kitchenChair=new THREE.Group();kitchenChair.name="MovableKitchenChair";
  kitchenChair.position.set(-4.65,0,-1.95);dining.add(kitchenChair);
  art.finish(box(.46,.07,.46,mat.faded,0,.45,0,kitchenChair),14);
  const chairBack=box(.074,.53,.46,mat.trim,.215,.74,0,kitchenChair);
  chairBack.rotation.z=-.13;
  for(const zz of [-.155,.155]) box(.04,.36,.049,mat.faded,.258,.80,zz,kitchenChair);
  for(const [x,z] of [[-.2,-.2],[-.2,.2],[.2,-.2],[.2,.2]])box(.05,.42,.05,mat.trim,x,.21,z,kitchenChair);
  movableFurniture.push({mesh:kitchenChair,bounds:[-4.89,-4.34,-2.19,-1.71],travel:[0,.46,-.29,.67]});

  // Living room: a silent upright piano closes the long sightline from the front door,
  // an armchair completes the conversation group around the table, and a dead floor lamp stands by the sofa.
  const livingRoom = new THREE.Group(); livingRoom.name = "LivingRoomDressing"; group.add(livingRoom);
  box(1.6,1.2,0.6,mat.dark,-0.2,0.6,-6.55,livingRoom);
  box(1.66,0.05,0.64,mat.trim,-0.2,1.22,-6.55,livingRoom);
  box(1.5,0.08,0.35,mat.dark,-0.2,0.74,-6.1,livingRoom);
  box(1.4,0.03,0.28,mat.chalk,-0.2,0.8,-6.1,livingRoom);
  box(1.4,0.03,0.1,mat.dark,-0.2,0.82,-6.18,livingRoom);
  for (const x of [-0.9,0.5]) box(0.1,0.7,0.1,mat.trim,x,0.35,-6.05,livingRoom);
  const pianoBody=props.floor("Upright piano",livingRoom.children.slice(),[-1.05,.65,-6.9,-5.90],[-.10,.11,0,.17]);
  const music=box(.45,.35,.02,mat.paper,-.2,1.42,-6.82,livingRoom);music.rotation.z=.06;pianoBody.attach(music);props.item("Sheet music",[music]);
  const pianoStoolStart=livingRoom.children.length;
  box(0.5,0.06,0.4,mat.faded,-0.2,0.5,-5.46,livingRoom).rotation.y = 0.3;
  for(const x of [-.36,-.04])for(const z of [-5.57,-5.35])box(.055,.47,.055,mat.trim,x,.235,z,livingRoom);
  props.floor("Piano stool",livingRoom.children.slice(pianoStoolStart),[-.49,.09,-5.65,-5.25],[-.44,.54,-.05,.38]);
  const armchair=new THREE.Group();armchair.name="MovableArmchair";
  armchair.position.set(-2,0,.3);livingRoom.add(armchair);
  art.finish(box(.80,.40,.80,mat.fabric,0,.30,0,armchair),14);
  art.finish(box(.16,.85,.80,mat.fabric,-.38,.72,0,armchair),14);
  for(const z of [-.34,.34])art.finish(box(.8,.55,.14,mat.fabric,0,.50,z,armchair),14);
  art.finish(box(.68,.11,.57,mat.linen,.025,.552,0,armchair),14);
  for(const x of [-.31,.30])for(const z of [-.30,.30])box(.12,.12,.12,mat.trim,x,.06,z,armchair);
  movableFurniture.push({mesh:armchair,bounds:[-2.47,-1.55,-.11,.72],travel:[-.58,0,-.13,.46],heavy:true});
  const lampStart=livingRoom.children.length;
  box(0.3,0.04,0.3,mat.metal,2.0,0.02,-1.3,livingRoom);
  box(0.04,1.55,0.04,mat.metal,2.0,0.8,-1.3,livingRoom);
  const lanternShadeMaterial=mat.paper.clone();
  lanternShadeMaterial.emissive.setHex(0xc39958);
  lanternShadeMaterial.emissiveIntensity=0;
  const lanternShade=box(0.36,0.3,0.36,lanternShadeMaterial,2.0,1.65,-1.3,livingRoom);
  lanternShade.rotation.z=0.08;

  props.floor("Floor lamp",livingRoom.children.slice(lampStart),[1.8,2.2,-1.5,-1.1],[-.06,.29,-.23,.20]);

  // East hall study: rug, desk, chair, scattered papers and a pinned-up wall chart.
  const study = new THREE.Group(); study.name = "EastHallStudy"; group.add(study);
  props.item("Study rug",[box(2.0,0.016,1.5,mat.dark,4.2,0.013,3.2,study)],{floorCloth:true});
  const deskStart=study.children.length;
  box(0.7,0.07,1.4,mat.faded,6.45,0.75,3.1,study);
  for (const z of [2.55,3.65]) box(0.6,0.68,0.4,mat.trim,6.45,0.34,z,study);
  box(0.3,0.012,0.22,mat.paper,6.4,0.79,2.9,study).rotation.y = 0.35;
  box(0.26,0.012,0.2,mat.paper,6.5,0.79,3.4,study).rotation.y = -0.2;
  const deskProps=study.children.slice(deskStart);
  const deskBody=props.floor("Study desk",deskProps,[6.06,6.9,2.4,3.8],[-.14,.01,-.28,.24]);
  props.surface(deskProps[0],{owner:deskBody});
  for(const note of deskProps.slice(-2))props.item("Desk papers",[note]);
  // A dull wooden spool with faded blue thread. Ordinary loose prop for every case.
  const spoolPiece=(radius,length,z,material)=>{
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,12),material);
    mesh.rotation.x=Math.PI/2;
    mesh.position.set(5.75,.105,2.58+z);
    study.add(mesh);
    return mesh;
  };
  const studySpool=props.item("Thread spool",[
    spoolPiece(.07,.17,0,mat.mirror), spoolPiece(.10,.038,-.09,mat.trim), spoolPiece(.10,.038,.09,mat.trim)
  ]);
  const studyChair=new THREE.Group();studyChair.name="MovableStudyChair";
  studyChair.position.set(5.65,0,3.1);study.add(studyChair);
  art.finish(box(.47,.07,.47,mat.fabric,0,.45,0,studyChair),14);
  const studyBack=box(.074,.53,.46,mat.trim,-.225,.74,0,studyChair);
  studyBack.rotation.z=.10;
  for(const z of [-.16,.16])box(.039,.35,.048,mat.faded,-.258,.80,z,studyChair);
  for(const [x,z] of [[-.2,-.2],[-.2,.2],[.2,-.2],[.2,.2]])box(.05,.42,.05,mat.trim,x,.21,z,studyChair);
  movableFurniture.push({mesh:studyChair,bounds:[5.34,5.90,2.84,3.36],travel:[-.83,0,-.48,.51]});
  box(0.04,0.8,1.1,mat.board,6.84,1.7,3.1,study);
  props.item("Study postcards",[art.panel(study,12,.96,.66,6.815,1.7,3.1,-Math.PI/2,"Study postcards")],{hanging:true});
  dressBlackthornRooms(group,art);
  for (const [y,z] of [[1.9,2.8],[1.55,3.3]]) box(0.03,0.04,0.04,mat.rust,6.79,y,z,study);

  const {closets,shell:closetWalls} = createWalkInClosets(group,wing.interior,occluders,box,mat,art);

  // The investigator's first flashlight waits outside on a battered equipment crate.
  const flashlightPickup = new THREE.Group();
  flashlightPickup.name = "FlashlightPickup";
  flashlightPickup.position.set(0.58,0,8.35);
  box(0.5,0.34,0.58,mat.dark,0,0.17,0,flashlightPickup);
  box(0.55,0.045,0.62,mat.rust,0,0.36,0,flashlightPickup);
  const pickupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,0.62,8),mat.metal);
  pickupBody.rotation.x=Math.PI/2; pickupBody.rotation.z=-0.12; pickupBody.position.set(0,0.52,0); flashlightPickup.add(pickupBody);
  const pickupLens = new THREE.Mesh(new THREE.CircleGeometry(0.068,12),new THREE.MeshBasicMaterial({color:0xb9e4ff}));
  pickupLens.position.set(0,0.52,-0.315); pickupLens.rotation.x=0; flashlightPickup.add(pickupLens);
  const pickupTarget = new THREE.Mesh(new THREE.SphereGeometry(0.9,8,6),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  pickupTarget.position.set(0,0.85,0); flashlightPickup.add(pickupTarget);
  flashlightPickup.userData.interactionType="flashlight";
  group.add(flashlightPickup);

  // Small environmental clues: water damage, a fallen family photograph and scattered keepsakes.
  for (const [x,z,w,h] of [[-6.82,-1.6,0.22,0.8],[-6.82,0.1,0.16,0.52],[6.82,1.8,0.2,0.9]]) {
    const stain = box(0.025,h,w,mat.stain,x,1.45,z);
    stain.rotation.y=(x<0?0.08:-0.06);
  }
  const fallenPhoto = box(0.42,0.035,0.3,mat.faded,1.9,0.035,1.7);
  fallenPhoto.rotation.y=0.24;const rattleFrame=props.item("Fallen picture",[fallenPhoto]);
  const keepsake = new THREE.Mesh(new THREE.SphereGeometry(0.11,8,6),mat.rust);
  keepsake.position.set(2.25,0.12,1.85); group.add(keepsake);const rattleKeep=props.item("Keepsake",[keepsake]);

  // Front porch and steps.
  props.surface(box(4.2,.23,1.8,mat.dirtyPlaster,0,-.105,6.25),{base:true});
  props.surface(box(3.1,0.14,0.55,mat.faded,0,-0.17,7.25),{base:true});
  // Exterior yard: a worn concrete approach, broken paving, timber fence and wind-bent trees.
  const driveway = art.finish(box(4.8,.222,5.84,mat.dark,0,-.0985,10.43),7); driveway.name = "DrivewayApproach"; props.surface(driveway,{base:true});
  for (let z=8.0;z<13.2;z+=1.35) { const seam=box(4.35,0.012,0.035,mat.stain,0,0.018,z); seam.name="DrivewayExpansionJoint"; }
  for (const side of [-1,1]) {
    for (let z=8.5;z<=14.0;z+=1.35) { const post=box(0.18,1.24,0.18,mat.trim,side*9.35,yard+.62,z); post.name="YardFencePost"; }
    for (const y of [0.28,0.78]) { const rail=box(0.12,0.13,6.0,mat.faded,side*9.35,y,11.2); rail.name="YardFenceRail"; }
  }
  const makeTree=(x,z,height=4.2)=>{
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.34,height*0.48,7),mat.trim); trunk.position.set(x,height*0.24+yard-.03,z); trunk.rotation.z=(x<0?-1:1)*0.07; group.add(trunk);
    for(let layer=0;layer<3;layer++){const crown=new THREE.Mesh(new THREE.ConeGeometry(1.25-layer*0.17,height*0.34,7),mat.dirtyPlaster);crown.position.set(x,height*0.48+layer*0.72+yard-.03,z);crown.rotation.y=layer*0.6;group.add(crown);}
  };
  makeTree(-10.3,8.2,4.7); makeTree(10.2,8.9,4.2); makeTree(-9.8,13.5,3.8); makeTree(9.9,13.6,4.5);
  // Broken verge stones and sparse dead grass keep the approach from feeling like a flat plane.
  for(let i=0;i<18;i++){const x=-7.8+(i*1.91)%15.6,z=8.0+(i*1.37)%5.8;if(Math.abs(x)<2.7)continue;const stone=box(.28+(i%3)*.12,.045,.18,i%2?mat.faded:mat.stain,x,yard+.0225,z);stone.rotation.y=i*.47;props.item("Loose yard stone",[stone]);}
  // Grass remains off the walking approach. One instanced batch avoids loose-looking bright stakes.
  const dryVerge=new THREE.InstancedMesh(new THREE.ConeGeometry(.12,.42,4),mat.board,36);
  const tuft=new THREE.Object3D();
  for(let i=0;i<36;i++){
    const side=i%2?1:-1;
    tuft.position.set(side*(2.55+(i*1.31)%4.8),yard,7.7+(i*1.27)%5.9);
    tuft.rotation.set(.17, i*.83, side*.25);
    tuft.scale.set(.7+(i%4)*.18,.68+(i%5)*.13,.7);
    tuft.position.y+=.185*tuft.scale.y;
    tuft.updateMatrix();dryVerge.setMatrixAt(i,tuft.matrix);
  }
  group.add(dryVerge);

  // Use the existing cold glass artwork on two known surfaces; both
  // layers stay hidden until this case actually witnesses a departure.
  const driftLiving=coldPane.clone();
  driftLiving.material=coldPane.material.clone();
  coldPane.parent.add(driftLiving);
  driftLiving.position.z+=.002;
  const driftStudy=new THREE.Mesh(new THREE.PlaneGeometry(.62,.48),coldPane.material.clone());
  driftStudy.position.set(6.797,1.71,3.1);
  driftStudy.rotation.y=-Math.PI/2;
  study.add(driftStudy);
  driftLiving.visible=false;driftStudy.visible=false;
  const driftPanes={living:driftLiving,study:driftStudy};

  dressBlackthornArchitecture(group,roofGroup,box,art,mat,props);
  dressBlackthornDread(group,roofGroup,wing,props,box,mat);
  props.item("Outdoor tin",[box(.18,.23,.17,mat.rust,3.68,yard+.115,7.52)]);
  const supplyBox=box(.52,.34,.49,mat.board,-2.91,yard+.17,8.33);
  props.surface(supplyBox,{owner:props.floor("Yard supply box",[supplyBox],null,[-.35,.30,-.24,.45])});


  const boundAnchor=new THREE.Group();boundAnchor.position.set(-.79,1.12,4.99);group.add(boundAnchor);
  box(.22,.19,.046,mat.board,0,0,.004,boundAnchor);
  const boundTag=new THREE.Group();boundAnchor.add(boundTag);
  box(.14,.105,.022,mat.rust,0,0,-.027,boundTag);
  box(.083,.024,.009,mat.trim,0,0,-.042,boundTag);
  const boundFrame={tag:boundTag};

  const ashenFixture=createAshenFixture(group,box,mat);

  // Enlarge the whole architectural set consistently; gameplay collision and AI use the same scale.
  group.scale.setScalar(HOUSE_SCALE);
  scene.add(group);
  return { group, roofGroup, materials: mat, door, occluders, closets, movableFurniture, looseProps:props.loose, propSurfaces:props.surfaces, closetWalls, wingColliders:[...REAR_SOLID.map(([a,b])=>[a,b,-7.11,-6.89]),...WING_WALLS,...wing.props], wing, ashenFixture, flashlightPickup, displacedBook, coldPane, writingFolio, caretakerBell, knockerFrame, studySpool, usherLatches, hushPaper, lanternShade, driftPanes, wailPatch, boundFrame, feverSaucer, rattleProps:[rattleKeep,rattleFrame], projectorFoyer:{anchor:projectorAnchor,vase}, spawn: new THREE.Vector3(0,1.65,12.4) };
}