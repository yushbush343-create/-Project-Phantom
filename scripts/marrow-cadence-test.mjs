import assert from 'node:assert/strict';
import { MarrowCadence } from '../src/ai/MarrowCadence.js';
for(const dt of [.017,.05,.031]){
  const cadence=new MarrowCadence();
  let time=0;
  const cues=[],speed={};
  const tick=(sight=true)=>{
    time+=dt;
    const delta=cadence.advance(dt,sight,type=>cues.push({type,time}));
    speed[cadence.phase]=delta;
  };
  while(time<3.4)tick();
  assert.deepEqual(cues.slice(0,4).map(c=>c.type),['click','click','burst','recover']);
  assert.ok(cues[2].time-cues[1].time>=.32);
  assert.ok(cues[3].time-cues[2].time>=.68);
  assert.deepEqual(speed,{pace:0,tell:-.25,burst:.88,recover:-.57});

  cadence.reset();cues.length=0;
  while(cadence.phase==='pace')tick();
  assert.equal(cadence.phase,'tell');
  tick(false);
  assert.equal(cadence.phase,'recover');
  for(let n=0;n<Math.ceil(2/dt);n++)tick(false);
  assert.deepEqual(cues.map(c=>c.type),['click']);
  assert.equal(cadence.phase,'pace');
}
console.log('PASS: two-click warning, bounded burst/slowdown, line-of-sight cancellation across three frame steps');
