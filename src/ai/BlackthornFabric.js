// Cross sections for the real garment shell. All shifts are horizontal,
// so the existing walk, planted contact, hem height and coat pins stay put.
// [weft response, fold count, fold twist, fold depth, cut bias, sag, sheen]
const weave={
 shroud:[.90,3,.56,.026,-.035,.050,.13],
 small:[.99,4,-.24,.032,.045,.076,.23],
 heavy:[.91,3,1.66,.045,-.039,.067,.25],
 rainwatch:[.63,5,.44,.034,.030,.042,.32],
 'night-porter':[.81,6,-.28,.040,-.018,.039,.13],
 groundskeeper:[.96,4,1.10,.028,.072,.049,.21],
 cinder:[.76,2,.18,.020,-.031,.036,.34],
 stoop:[.93,4,1.43,.030,-.047,.050,.22],
 drifter:[.82,3,-2.35,.040,.073,.060,.26],
 warped:[.86,3,-.36,.019,-.022,.032,.13]
};
export function fabricRoughness(id){return weave[id][0];}

export function garmentCrossSection(id,theta,h){
 const [,count,twist,depth,bias,sag,sheen]=weave[id];
 const side=Math.sin(theta),front=-Math.cos(theta);
 const hang=1-h,anchor=Math.sin(h*Math.PI);
 const plait=Math.cos(theta*count+h*twist);
 const broad=Math.sin(theta*2+twist*h);
 const cut=depth*anchor*(.76*plait+.24*broad)*(.65+.35*hang);
 // The diagonal cut and weight of layered cloth are visible even where
 // the phone samples the entire torso in only a few dozen pixels.
 const dx=bias*anchor*(.58+side*.42)*(.65+.35*hang);
 const dz=sag*anchor*(hang*.63+front*.37);
 const shade=.92+sheen*(.31*plait+.36*broad)*anchor-(1-h)*.09;
 return {cut,dx,dz,shade};
}


// The gusset overlaps the upper-arm pivot, not the moving elbow. Each
// pattern has a different crown and armpit, but no empty gap in the sweep.
const shoulderPattern={
 shroud:[.059,.081,.13,.05],small:[.086,.093,.14,.11],heavy:[.084,.13,.17,.08],
 'night-porter':[.046,.056,.10,.02],groundskeeper:[.067,.091,.135,.14],
 cinder:[.056,.098,.14,.03],stoop:[.055,.117,.141,.07],
 drifter:[.055,.080,.108,.13],warped:[.048,.069,.112,.06]
};
export function appendShoulderGussets(look,spec,p,ix,c,uv){
 const key=look.id,cut=shoulderPattern[key];
 if(!cut)return; // The Veiled has no arms.
 const [rise,underarm,depth,bias]=cut;
 const [,innerWidth,,,shift=0]=spec.rings.at(-2);
 const arm=look.motion.body.shoulders,n=9;
 for(const side of [-1,1]){
  const sleeveDrop=side*look.motion.pose.roll*.23/look.height;
  const start=side*innerWidth*.56+shift;
  const end=side*.42*arm;
  const reach=Math.abs(end-start);
  const seam=side===1?bias:-bias;
  const rows=[
   [start,1.222, .091,.117],
   [start+side*reach*.58,1.207,rise*1.14,depth],
   [end-side*.031,1.176,rise,depth*.90],
   [end+side*.012,1.147+sleeveDrop,.040,depth*.66],
   [end+side*.020,1.129+sleeveDrop,.026,depth*.39]
  ];
  const k0=p.length/3;
  for(const [r,[x,y,top,wide]] of rows.entries())for(let j=0;j<=n;j++){
   const a=(j%n)*Math.PI*2/n,v=Math.cos(a),z=Math.sin(a),d=(r/4);
   const yy=y+v*(v>=0?top:underarm*(1-d*.80))+.012*z*side;
   p.push(x+side*.012*z*Math.sin(d*Math.PI),yy,(z*wide*(1+seam*.4)+seam*.05)*(.99+.04*v));
   const tone=(.70+.14*v+.064*Math.cos(a*3+r*.7))*(r===2?.92:1);
   c.push(tone,tone*.985,tone*.971);
   uv.push(.5+side*(.14+.069*d)+z*.087,yy/1.52);
   if(r<rows.length-1&&j<n){
    const k=k0+r*(n+1)+j,N=n+1;
    if(side===1)ix.push(k,k+1,k+N,k+1,k+N+1,k+N);
    else ix.push(k,k+N,k+1,k+1,k+N,k+N+1);
   }
  }
 }
}
