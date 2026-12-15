import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// Controlled receipt/UI coverage, not a live investigation. Begin at zero,
// then supply one confirmed clue to each case fixture. Normal report buttons
// settle cases, and only the real payout code can earn XP and credits.
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:915,height:401},isMobile:true,hasTouch:true,deviceScaleFactor:.53});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=id=>page.locator(id).tap({timeout:15000});
  const read=id=>page.locator(id).innerText({timeout:15000});
  const totals=()=>page.evaluate(()=>{
    const p=projectPhantom.session.progression;
    return {level:p.level,xp:p.xp,credits:p.credits,cases:p.profile.rewardedCases.length};
  });
  const store=()=>tap('#menu-open-store');
  const tool=id=>page.locator(`[data-buy-tool="${id}"]`);
  const scout=page.locator('[data-class-action="scout"]');
  await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT||5173));
  await page.waitForFunction(()=>window.projectPhantom);
  await tap('#menu-settings');await tap('[data-graphics-preset="performance"]');await tap('#hud-close');
  assert.deepEqual(await totals(),{level:1,xp:0,credits:0,cases:0});
  await store();
  assert.ok(await tool('rf-detector').isDisabled());
  assert.ok(await tool('residue-sampler').isDisabled());
  await tap('[data-store-tab="classes"]');
  assert.ok(await scout.isDisabled());
  await tap('#store-close');
  const levels=[1,2,2,3,3,4];
  for(let n=1;n<=levels.length;n++){
    await tap('#menu-play');await tap('#begin-case');
    const candidate=await page.evaluate(()=>{
      const s=projectPhantom.session;
      s.found.add('displaced');
      return s.entityIndex;
    });
    await tap('#journal-button');
    await tap(`[data-entity="${candidate}"]`);
    await tap('#submit-identification');
    assert.match(await read('#session-title'),/case closed/i);
    assert.equal(await read('[data-case-gross]'),'+140');
    assert.equal(await read('[data-case-net]'),'+140');
    assert.equal(await read('[data-case-spend]'),'0');
    assert.equal(await page.getByText('+75 XP',{exact:true}).innerText({timeout:10000}),'+75 XP');
    await tap('#return-base');
    const sum={level:levels[n-1],xp:n*75,credits:n*140,cases:n};
    assert.deepEqual(await totals(),sum);
    if(n===2||n===4||n===6){
      await page.reload();await page.waitForFunction(()=>window.projectPhantom);
      assert.deepEqual(await totals(),sum);
      await store();
      assert.equal(await tool('rf-detector').isEnabled(),true);
      assert.equal(await tool('residue-sampler').isEnabled(),n===6);
      await tap('[data-store-tab="classes"]');
      assert.match(await scout.innerText(),/buy permanently/i);
      if(n===6){
        await scout.tap();
        assert.equal(await scout.innerText(),'EQUIP');
        assert.deepEqual(await totals(),{...sum,credits:sum.credits-120});
        await scout.tap();
        assert.equal(await scout.innerText(),'EQUIPPED');
      }
      await tap('#store-close');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS (controlled): six real report payouts from zero, persistent clearance 4, rental gates, and separate Scout purchase/equip');
} finally {await browser.close();}
