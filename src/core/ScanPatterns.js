// Device-themed shapes describe the control's phase, never an RF strength,
// temperature, target direction, instrument reading, or extra clue.
const rows={
 'emf-reader':'bars',thermometer:'rise','motion-sensor':'spread',
 'spirit-box':'wave','laser-projector':'frame','video-camera':'frame',
 'rf-detector':'wave','residue-sampler':'drop','uv-light':'frame',
 flashlight:'frame','writing-book':'drop'
};
const dot=(x,y,w,h)=>({x,y,w,h});
export function scanPattern(id,kind,t){
 t=Math.min(1,Math.max(0,t));
 if(kind==='confirm')return [dot(-.035,.001,.024,.011),dot(.003,.001,.024,.011),dot(.040,.001,.024,.011)];
 if(kind!=='scan')return [];
 switch(rows[id]){
  case 'bars':return [-1,0,1].map((i)=>dot(i*.034,0,.011,.010+.026*Math.max(0,1-Math.abs(i+1-2*t))));
  case 'rise':return [-1,0,1].map(i=>dot(i*.017,-.010+t*.020,.010,.010));
  case 'spread':return [dot(-.016-.031*t,0,.010,.019),dot(.016+.031*t,0,.010,.019)];
  case 'wave':return [-1,0,1].map(i=>dot(i*.029,.005*Math.sin(t*11+i*1.6),.021,.007+.023*Math.abs(Math.sin(t*9+i*1.85))));
  case 'frame':return [dot(-.047,.011-.022*t,.014,.008),dot(.047,.011-.022*t,.014,.008)];
  case 'drop':return [dot(0,.014-.028*t,.013,.015),dot(-.023,.012,.009,.007),dot(.023,.012,.009,.007)];
  default:return [dot(-.042+.084*t,0,.014,.020)];
 }
}
