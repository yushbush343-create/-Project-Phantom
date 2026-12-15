import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{
  executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
}:{})});
try{
  for(const [label,width,height,touch] of [['touch',915,401,true],['desktop',1280,800,false]]){
    const page=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const el=selector=>page.locator(selector);
    const press=selector=>touch?el(selector).tap():el(selector).click();
    const txt=selector=>el(selector).innerText();
    const cold='[data-evidence-note="cold"]', rev='[data-suspect-note="revenant"]';
    const scanCount=()=>page.evaluate(()=>projectPhantom.session.found.size);
    await page.goto('http://127.0.0.1:'+(process.env.DISCOVERY_PORT || 5173));
    await page.waitForFunction(()=>window.projectPhantom);
    await press('#menu-play');await press('#begin-case');
    await press('#journal-button');await press('#journal-notes');
    assert.equal(await el('[data-evidence-note]').count(),9,'Expose the playable catalog only');
    assert.match(await txt(cold),/THERMOMETER.*Unknown/is);
    await press(cold);
    assert.match(await txt(cold),/Observed/i);
    assert.match(await txt('[data-suspect-note="echo"]'),/Your notes include Cold spot/i);
    await press(rev);
    assert.equal(await el(rev).getAttribute('aria-pressed'),'true');
    await press(cold);
    assert.match(await txt(cold),/Ruled out/i);
    await press(cold);
    assert.match(await txt(cold),/Unknown/i);
    assert.equal(await el(rev).getAttribute('aria-pressed'),'true','Changing evidence does not restore a manually crossed suspect');
    await press('#undo-note');
    assert.match(await txt(cold),/Ruled out/i);
    assert.equal(await scanCount(),0);
    await press('#clear-notes');await press('#keep-notes');
    assert.match(await txt(cold),/Ruled out/i);
    await press('#clear-notes');await press('#confirm-clear-notes');
    assert.match(await txt(cold),/Unknown/i);
    await press('#undo-note');
    assert.match(await txt(cold),/Ruled out/i);
    assert.equal(await scanCount(),0);
    if(touch){
      await page.setViewportSize({width:393,height:852});
      for(const selector of ['#close-journal','#journal-notes','#toggle-audio']){
        assert.ok(await el(selector).evaluate(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=44}),`${selector} remains usable in portrait`);
      }
      await page.setViewportSize({width,height});
    }
    if(process.env.NOTES_OUTPUT && touch) await page.screenshot({path:process.env.NOTES_OUTPUT});
    await press('#journal-notes');
    assert.equal(await el('.entity-choice:enabled').count(),0,'Personal notes do not unlock early filing');
    await press('#close-journal');
    assert.equal(await page.evaluate(()=>projectPhantom.session.phase),'playing');
    // A controlled scan fixture for authority conflicts. The natural-discovery
    // test separately reaches this screen through a real house investigation.
    await page.evaluate(()=>{
      const g=projectPhantom,s=g.session;g.stop();
      s.addEquipment('thermometer');
      s.emitActivity('state:patrol',g.camera.position);
      s.scan();
    });
    assert.equal(await scanCount(),1);
    await press('#journal-button');
    assert.match(await txt('[data-entity="2"]'),/RULED OUT/);
    assert.equal(await el('[data-entity="2"]').isDisabled(),true);
    assert.match(await txt('[data-entity="0"]'),/CROSSED OUT/);
    assert.equal(await el('[data-entity="0"]').isEnabled(),true,'Personal crosses do not block a verified-compatible choice');
    await press('[data-entity="0"]');
    assert.match(await txt('.notes-warning'),/you crossed this suspect out/i);
    await press('#cancel-identification');
    await press('#journal-notes');
    assert.match(await txt(cold),/FIELD CONFIRMED.*Ruled out/is);
    await press('#clear-notes');await press('#confirm-clear-notes');
    assert.equal(await scanCount(),1,'Clear does not erase real evidence');
    await press('#undo-note');
    await press('#journal-notes');
    await press('[data-entity="0"]');
    await press('#submit-identification');
    assert.match(await txt('.result-stat'),/01/);
    assert.equal(await scanCount(),1,'Notes cannot increase report evidence or rewards');
    await press('#replay-case');await press('#begin-case');
    await press('#journal-button');await press('#journal-notes');
    assert.match(await txt(cold),/Unknown/i);
    assert.equal(await el(rev).getAttribute('aria-pressed'),'false');
    assert.equal(await el('#undo-note').isDisabled(),true);
    assert.deepEqual(errors,[]);
    console.log(`PASS: ${label} notes, clear/undo, field precedence, report, replay and layout`);
    await page.close();
  }
}finally{await b.close();}
