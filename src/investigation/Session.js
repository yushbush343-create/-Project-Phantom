import { EVIDENCE, ENTITIES, caseRoster, entityEligible, evidenceVariants, rollGhostCase, selectEntity } from './CaseFiles.js';
import { STANDARD_SCAN_RANGE } from '../progression/FieldClasses.js';
import { Progression } from '../progression/Progression.js';
import { EvidenceActivity } from './EvidenceActivity.js';
import { Inventory } from './Inventory.js';
import { DisplacedObject } from '../world/DisplacedObject.js';
import { FinalRosterTrace, FINAL_REASONS } from '../world/FinalRosterTraces.js';
import { UndertakerFocus, UNDERTAKER_REASON } from '../world/UndertakerFocus.js';
import { FacelessShear, FACELESS_REASON } from '../world/FacelessShear.js';
import { FeverPulse, FEVER_REASON } from '../world/FeverPulse.js';
import { ScribeWriting, SCRIBE_REASON } from '../world/ScribeWriting.js';
import { BoundThreshold, BOUND_REASON } from '../world/BoundThreshold.js';
import { MarrowMark, MARROW_REASON } from '../world/MarrowMark.js';
import { CollectorPile, COLLECTOR_REASON } from '../world/CollectorPile.js';
import { WailResidue, WAIL_REASON } from '../world/WailResidue.js';
import { DriftCold, DRIFT_REASON } from '../world/DriftCold.js';
import { LanternLamp, LANTERN_REASON } from '../world/LanternLamp.js';
import { HushZone, HUSH_REASON } from '../world/HushZone.js';
import { RattleCascade } from '../world/RattleCascade.js';
import { LatchSequence, LATCH_REASON } from '../world/LatchSequence.js';
import { PaleSpool } from '../world/PaleSpool.js';
import { KnockerTrace, KNOCKER_REASON } from '../world/KnockerTrace.js';
import { BellChime, BELL_REASON } from '../world/BellChime.js';
import { DrownedWetTrail } from '../world/DrownedWetTrail.js';
import { ColdSpot } from '../world/ColdSpot.js';
import { inHouse, inLaundry } from '../world/BlackthornLayout.js';
import { WraithTrail } from '../world/WraithTrail.js';
import { AutomaticWriting } from '../world/AutomaticWriting.js';
import { FoyerGrid } from '../world/FoyerGrid.js';
import { AshenFixture } from '../world/AshenFixture.js';
import { SewingThread } from '../world/SewingCurtain.js';
import { TraceSightline } from '../world/TraceSightline.js';
import { RareDiaryTraits } from './RareDiaryTraits.js';
import { ghostDiaryMarkup } from './GhostDiaryView.js';
import { JournalNotes } from './JournalNotes.js';
import { notebookMarkup, personalConflict } from './JournalNotesView.js';

const FIELD_TOOLS = [
  { id: 'emf-reader', label: 'EMF READER' }, { id: 'uv-light', label: 'UV LIGHT' },
  { id: 'thermometer', label: 'THERMOMETER' }, { id: 'motion-sensor', label: 'MOTION SENSOR' },
  { id: 'spirit-box', label: 'SPIRIT BOX' }, { id: 'flashlight', label: 'FLASHLIGHT' },
  { id: 'laser-projector', label: 'LASER PROJECTOR' }, { id: 'writing-book', label: 'WRITING BOOK' },
  { id: 'video-camera', label: 'VIDEO CAMERA' }, { id: 'rf-detector', label: 'RF DETECTOR' },
  { id: 'residue-sampler', label: 'RESIDUE SAMPLER' }
];

export class Session {
  constructor(game) {
    this.game = game;
    this.overlay = document.querySelector('#session-overlay');
    this.content = document.querySelector('#session-content');
    this.panel = document.querySelector('.case-panel');
    this.feedback = document.querySelector('#scan-feedback');
    this.objective = document.querySelector('#case-objective');
    this.progress = document.querySelector('#case-progress');
    this.vignette = document.querySelector('#threat-vignette');
    this.phase = 'menu';
    this.found = new Set();
    this.notes = new JournalNotes();
    let diaryStorage;
    try { diaryStorage=localStorage; } catch {}
    this.rareDiary=new RareDiaryTraits(diaryStorage);
    this.activity = new EvidenceActivity();
    this.displaced = new DisplacedObject(game);
    this.coldSpot = new ColdSpot(game);
    this.washerCold = new ColdSpot(game,{pane:game.house.wing.washerCondensation,reach:2.45,eligible:inHouse});
    this.drownedWetTrail=new DrownedWetTrail(game.scene);
    this.wraithTrail = new WraithTrail(game);
    this.graveTrail = new WraithTrail(game,{damp:true});
    this.automaticWriting = new AutomaticWriting(game);
    this.foyerGrid = new FoyerGrid(game);
    this.sewingThread = new SewingThread(game);
    this.ashenFixture = new AshenFixture(game);
    this.bellChime = new BellChime(game);
    this.knockerTrace = new KnockerTrace(game);
    this.paleSpool = new PaleSpool(game);
    this.usherLatches = new LatchSequence(game);
    this.rattleCascade = new RattleCascade(game);
    this.hushZone = new HushZone(game);
    this.lanternLamp = new LanternLamp(game);
    this.driftCold = new DriftCold(game);
    this.wailResidue = new WailResidue(game);
    this.collectorPile = new CollectorPile(game);
    this.marrowMark = new MarrowMark(game);
    this.boundThreshold = new BoundThreshold(game);
    this.scribeWriting = new ScribeWriting(game);
    this.feverPulse = new FeverPulse(game);
    this.facelessShear = new FacelessShear(game);
    this.undertakerFocus = new UndertakerFocus(game);
    this.mournerTrace = new FinalRosterTrace(game,'mourner');
    this.hollowTrace = new FinalRosterTrace(game,'hollow');
    this.widowTrace = new FinalRosterTrace(game,'widow');
    this.hollowSilent = false;this.hollowRareSilence=0;
    this.lurkerSightline = new TraceSightline(game.house);
    this.progression = new Progression();
    this.caseClearance = this.progression.level;
    this.caseClass = this.progression.equippedClass;
    this.casePerk = this.progression.equippedPerk;
    this.caseSkill = this.progression.equippedSkill;
    this.skillUsed = false;
    this.skillRemaining = 0;
    this.caseId = this.createCaseId();
    this.inventory = new Inventory({baseCapacity:this.caseClass.baseCapacity});
    this.tools = [];
    this.toolIndex = -1;
    this.activeTool = null;
    this.toolLabel = document.querySelector('#tool-label');
    this.setEntity(selectEntity(-1, Math.random, this.progression.ownedTools, this.caseClearance));
    this.refreshTools();
    this.feedbackTime = 0;
    this.contactTime = 0;
    this.lastGhostState = "manifest";
    this.audio = null;
    try { this.muted = localStorage.getItem('phantom-muted') === 'true'; } catch { this.muted = false; }
    document.addEventListener('visibilitychange', () => {
      if (!this.audio) return;
      if (document.hidden) this.audio.context.suspend().catch(() => {});
      else this.audio.context.resume().catch(() => {});
    });
    document.querySelector('#tool-button').addEventListener('click', () => this.cycleTool());
    this.skillButton = document.querySelector('#skill-button');
    this.skillLabel = this.skillButton.querySelector('span');
    this.skillButton.addEventListener('click', () => this.activateSkill());
    document.querySelector('#scan-button').addEventListener('click', () => this.scan());
    document.querySelector('#journal-button').addEventListener('click', () => this.journal());
    document.querySelectorAll('[data-inventory-slot]').forEach(button => button.addEventListener('click', () => this.selectSlot(Number(button.dataset.inventorySlot))));
    document.querySelector('#drop-item-button')?.addEventListener('click', () => this.dropSelected());
    window.addEventListener('wheel', event => {
      if (this.phase !== 'playing' || event.target.closest?.('.game-hud')) return;
      if (event.deltaY) this.cycleTool(event.deltaY > 0 ? 1 : -1);
    }, { passive: true });
    window.addEventListener('keydown', event => {
      if (event.repeat || !this.game.hud.panel.hidden) return;
      if (event.code === 'KeyR') this.activateSkill();
      if (event.code === 'KeyQ') this.scan();
      if (event.code === 'KeyT') this.cycleTool();
      if (event.code === 'KeyJ') this.journal();
      if (event.code === 'KeyG' && this.phase === 'playing') this.dropSelected();
      if (event.code.startsWith('Digit') && this.phase === 'playing') {
        const slot = Number(event.code.slice(5)) - 1;
        if (slot >= 0 && slot < 8) this.selectSlot(slot);
      }
      if (event.code === 'Escape' && (this.phase === 'playing' || this.closeIdentificationReview)) this.journal();
    });
    this.overlay.hidden = true;
  }
  createCaseId() {
    return 'case-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  }
  setEntity(index) {
    const owned = this.progression.ownedTools;
    this.entityIndex = entityEligible(ENTITIES[index],owned,this.caseClearance)
      ? index : selectEntity(-1, Math.random, owned, this.caseClearance);
    const entity=ENTITIES[this.entityIndex];
    this.ghostCase = rollGhostCase(entity);
    this.rareDiary.start(entity.profile);
    this.game.ghostAI.setProfile(this.ghostCase.behaviorProfile);
    this.game.ghostAI.setAppearance();
  }
  refreshTools() {
    this.tools = this.inventory.slots.filter(Boolean).map(id => FIELD_TOOLS.find(tool => tool.id === id)).filter(Boolean);
    const selected = this.tools.some(tool => tool.id === this.activeTool) ? this.activeTool : this.tools[0]?.id;
    if (selected) this.setTool(selected);
    else {
      this.activeTool = null;
      this.toolIndex = -1;
      this.toolLabel.textContent = 'EMPTY';
      this.game.setHeldEquipment(null);
    }
    this.updateInventoryHUD();
  }
  addEquipment(itemId) {
    if (itemId === 'backpack') {
      if (!this.inventory.setBackpack(true)) return { ok: false, reason: 'capacity' };
      this.updateInventoryHUD();
      this.message('BACKPACK EQUIPPED','Carrying capacity increased to eight slots for this investigation.');
      return { ok: true, backpack: true };
    }
    if (!FIELD_TOOLS.some(tool => tool.id === itemId)) return { ok: false, reason: 'unknown' };
    const result = this.inventory.add(itemId);
    if (!result.ok) return result;
    this.refreshTools();
    this.setTool(itemId);
    this.updateInventoryHUD();
    this.message('EQUIPMENT SECURED', FIELD_TOOLS.find(tool => tool.id === itemId).label + ' added to slot ' + (result.slot + 1) + '.');
    return result;
  }
  selectSlot(slot) {
    if (!this.inventory.select(slot)) return false;
    const itemId = this.inventory.activeItem;
    const selected = this.setTool(itemId, true);
    this.updateInventoryHUD();
    if (itemId === 'flashlight') this.game.hasFlashlight = true;
    return selected;
  }
  dropSelected() {
    if (this.phase !== 'playing' || !this.activeTool) return false;
    const itemId = this.inventory.drop(this.inventory.selectedSlot);
    if (!itemId) return false;
    this.game.dropEquipment(itemId);
    if (itemId === 'flashlight') {
      this.game.hasFlashlight = false;
      this.game.flashlight.visible = false;
      this.game.flashlightBeam.visible = false;
      this.game.flashlightBeamMid.visible = false;
      this.game.flashlightBeamCore.visible = false;
    }
    this.refreshTools();
    this.updateHUD();
    this.message('EQUIPMENT DROPPED', itemId.replaceAll('-', ' ').toUpperCase() + ' returned to the floor.');
    return true;
  }
  updateInventoryHUD() {
    document.querySelectorAll('[data-inventory-slot]').forEach(button => {
      const slot = Number(button.dataset.inventorySlot);
      const itemId = this.inventory.slots[slot] ?? null;
      button.hidden = slot >= this.inventory.capacity;
      button.disabled = !itemId;
      button.classList.toggle('is-filled', Boolean(itemId));
      button.classList.toggle('is-selected', slot === this.inventory.selectedSlot);
      button.querySelector('[data-slot-number]').textContent = String(slot + 1);
      button.querySelector('[data-slot-name]').textContent = itemId ? (FIELD_TOOLS.find(tool => tool.id === itemId)?.label ?? itemId).replace(' ', '\n') : 'EMPTY';
    });
    const drop = document.querySelector('#drop-item-button');
    if (drop) drop.disabled = !this.activeTool;
  }
  setTool(toolId, announce = false) {
    const index = this.tools.findIndex(tool => tool.id === toolId);
    if (index < 0) return false;
    this.toolIndex = index;
    this.activeTool = toolId;
    this.game.setHeldEquipment(toolId);
    const slot = this.inventory.slots.indexOf(toolId);
    if (slot >= 0) this.inventory.select(slot);
    this.toolLabel.textContent = this.tools[index].label;
    if (announce && this.phase === 'playing') this.message('FIELD TOOL SELECTED', this.tools[index].label);
    return true;
  }
  cycleTool(direction = 1) {
    if (this.phase !== 'playing' || !this.tools.length) return;
    const next = (this.toolIndex + direction + this.tools.length) % this.tools.length;
    this.setTool(this.tools[next].id, true);
    this.updateInventoryHUD();
  }
  briefing() {
    this.phase = 'briefing';
    this.overlay.dataset.view = 'briefing';
    this.overlay.scrollTop = 0;
    this.panel.scrollTop = 0;
    this.game.controls.resetInput();
    this.overlay.hidden = false;
    this.content.innerHTML = `<div class="case-kicker"><span class="live-dot"></span> NEW ASSIGNMENT <span class="case-number">01 / 01</span></div>
      <h1 id="session-title">The house<br><em>remembers.</em></h1><p class="brief-field-class">EQUIPPED CLASS <strong>${this.caseClass.name}</strong> · ${this.caseClass.baseCapacity} BASE SLOTS<br><span class="brief-field-perk">PERK <strong>${this.casePerk.name}</strong></span> · <span class="brief-field-skill">SKILL <strong>${this.caseSkill.name}</strong></span></p>
      <p class="case-lead">Blackthorn House has been empty for eleven years. Something inside is still waiting.</p>
      <div class="case-divider"></div><div class="brief-grid"><div><span>YOUR OBJECTIVE</span><strong>Identify the entity</strong><p>Watch for the entity's activity and scan where it leaves a trace. Hold Run (Shift on desktop) for a short, louder sprint. Evidence appears only after a real manifestation, movement, or encounter event.</p></div><div><span>FIELD NOTES</span><strong>Prepare your equipment</strong><p>Take the flashlight, Motion Sensor, and Thermometer from the racks. A scrape or glass fogging can mean the entity passed close by. UV reveals hidden marks. Check the foyer register after a hunt; the Writing Book copies fresh inscriptions.${this.caseClearance >= 3 ? " If furniture rattles by the entrance, aim the Laser Projector at the console." : ""}${this.caseClearance >= 4 ? " In the rear wing, scan unusually taut fabric under UV. If a kitchen light falters, check the fixture with the EMF Reader." : ""}</p></div></div>
      <button class="case-primary" id="begin-case">BEGIN INVESTIGATION <span>↗</span></button><div class="case-footer desktop-briefing">WASD / DRAG TO LOOK <span>E INTERACT · F LIGHT · 1–8 SLOTS · G DROP · Q SCAN · R SKILL · J JOURNAL</span></div><div class="case-footer touch-briefing">JOYSTICK TO MOVE <span>DRAG TO LOOK · TAP INTERACT TO PICK UP</span></div>`;
    this.content.querySelector('#begin-case').addEventListener('click', () => { this.game.ghostAI.reset(); this.progression.beginInvestigation(); this.startAudio(); this.phase = 'playing'; this.refreshSkillButton(); this.overlay.hidden = true; this.updateHUD(); this.game.updateEquipmentBearing(); });
  }
  get focusedListening() { return this.caseSkill.id === 'focused-listening' && this.skillRemaining > 0; }
  get interactNoise() { return this.caseSkill.id === 'soft-touch' && this.skillRemaining > 0 ? 4 : 8; }
  refreshSkillButton() {
    const phase = this.skillRemaining > 0 ? 'active' : this.skillUsed ? 'spent' : 'ready';
    const available = this.caseSkill.duration > 0 && this.phase === 'playing';
    this.skillButton.hidden = !available;
    this.skillButton.disabled = !available || phase !== 'ready';
    if (this.skillButton.dataset.skillState !== phase) this.skillButton.dataset.skillState = phase;
    const label = phase === 'active' ? `SKILL · ${Math.ceil(this.skillRemaining)}s` : phase === 'spent' ? 'SKILL · SPENT' : 'USE SKILL';
    if (this.skillLabel.textContent !== label) {
      this.skillLabel.textContent = label;
      this.skillButton.setAttribute('aria-label', `${this.caseSkill.name}: ${label}`);
    } else if (phase === 'ready') {
      const name = `${this.caseSkill.name}: ${label}`;
      if (this.skillButton.getAttribute('aria-label') !== name) this.skillButton.setAttribute('aria-label',name);
    }
    this.skillButton.title = `${this.caseSkill.name} (R)`;
  }
  updateSkillAudio() {
    if (this.audio) this.audio.ambientMix.gain.setTargetAtTime((this.focusedListening ? .38 : 1)*(this.hushZone.underHush ? .13 : this.hushZone.afterHush>0 ? .32 : 1)*(this.hollowSilent ? .065 : this.hollowRareSilence>0 ? .21 : 1), this.audio.context.currentTime, .04);
  }
  activateSkill() {
    if (this.phase !== 'playing' || !this.game.hud.panel.hidden || document.hidden || this.skillUsed || !this.caseSkill.duration) return false;
    this.skillUsed = true;
    this.skillRemaining = this.caseSkill.duration;
    this.updateSkillAudio();
    this.refreshSkillButton();
    this.message(this.caseSkill.name.toUpperCase(), `Active for ${this.caseSkill.duration} seconds. One use per case.`);
    return true;
  }
  startAudio() {
    if (this.audio) { this.audio.context.resume().catch(() => {}); return; }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const context = new AudioContext();
      const gain = context.createGain(); gain.gain.value = .022;
      const master = context.createGain(); master.gain.value = this.muted ? 0 : 1;
      const ambientMix = context.createGain(); gain.connect(ambientMix); ambientMix.connect(master); master.connect(context.destination);
      const tone = context.createOscillator(); tone.type = 'sine'; tone.frequency.value = 55; tone.connect(gain); tone.start();
      const lfo = context.createOscillator(); const modulation = context.createGain(); lfo.frequency.value = .12; modulation.gain.value = .009; lfo.connect(modulation); modulation.connect(gain.gain); lfo.start();
      this.audio = { context, gain, ambientMix, master, tone, lfo, modulation };
    } catch { /* The investigation remains playable without audio. */ }
  }
  cue(frequency, duration = .35) {
    if (!this.audio || this.muted) return;
    const { context, master } = this.audio;
    const oscillator = context.createOscillator(), envelope = context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * .65, context.currentTime + duration);
    envelope.gain.setValueAtTime(.0001, context.currentTime);
    envelope.gain.exponentialRampToValueAtTime(.06, context.currentTime + .03);
    envelope.gain.exponentialRampToValueAtTime(.0001, context.currentTime + duration);
    oscillator.connect(envelope); envelope.connect(master);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(); oscillator.stop(context.currentTime + duration);
  }
  cueHuntWarning() {
    if (!this.audio || this.muted) return;
    const { context, master } = this.audio;
    if (context.state !== 'running') return;
    if (!this.huntWarningBuffer) {
      // Two close, dry tears. This is a centered warning, not a positional
      // clue; the softer cloth tug still uses the separate scrape source.
      const duration=.38;
      const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
      const data=buffer.getChannelData(0);
      let seed=0x6487,previous=0;
      const rip=(t,start,end)=>{
        const phase=(t-start)/(end-start);
        return phase>0&&phase<1 ? Math.sin(Math.PI*phase)**.55 * (1-phase*.60) : 0;
      };
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const x=seed/2147483648-1, t=i/context.sampleRate;
        const grain=(.65+.35*Math.sin(2*Math.PI*(116*t+155*t*t)));
        data[i]=(x-.71*previous)*grain*(rip(t,0,.12)+.72*rip(t,.15,.33))*.32;
        previous=x;
      }
      this.huntWarningBuffer=buffer;
    }
    const source=context.createBufferSource(), filter=context.createBiquadFilter();
    const now=context.currentTime;
    source.buffer=this.huntWarningBuffer;
    filter.type='bandpass';filter.Q.value=.72;
    filter.frequency.setValueAtTime(2450,now);filter.frequency.exponentialRampToValueAtTime(590,now+.32);
    source.connect(filter);filter.connect(master);
    source.onended=()=>{source.disconnect();filter.disconnect();};
    source.start(now);
  }
  emitActivity(reason, position = this.game.ghostAI.group.position) {
    if (this.phase !== 'playing') return null;
    if (reason === 'state:hunt' && ['bellman','usher','lantern','marrow','bound','fever'].includes(this.ghostCase.behaviorProfile)) return null;
    if (reason === 'state:manifest' && this.ghostCase.behaviorProfile === 'knocker') return null;
    if (reason === 'state:investigate' && ['watcher','mourner'].includes(this.ghostCase.behaviorProfile)) return null;
    if (reason === 'state:search' && ['hush','hollow'].includes(this.ghostCase.behaviorProfile)) return null;
    if (reason === 'state:cooldown' && ['wailer','undertaker'].includes(this.ghostCase.behaviorProfile)) return null;
    return this.activity.emit(position, this.ghostCase.signature, reason, EVIDENCE);
  }
  observeMournerStep(position,radius){
    if(this.phase==='playing'&&this.ghostCase.behaviorProfile==='mourner')this.mournerTrace.step(position,radius);
  }
  emitLastRosterMovement(kind,position){
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!==kind)return;
    const trace=kind==='mourner'?this.mournerTrace:this.widowTrace,key=kind==='mourner'?'whisper':'ultraviolet',reason=FINAL_REASONS[kind];
    const p=this.game.camera.position,a=trace.mesh.position,ghost=this.game.ghostAI;
    if(kind==="widow"&&trace.recordId===null&&this.rareDiaryActive("widow",0)&&trace.isAimed(p)&&
       p.distanceTo(a)<2.72&&Math.hypot(position.x-a.x,position.z-a.z)<2.1&&trace.sightline.clear(p,a))
      ghost.tryWidowRecoil(a);
    if(trace.visit(position,anchor=>this.activity.emit(anchor,this.ghostCase.signature,reason,{[key]:{...EVIDENCE[key],trigger:reason}}))){
      this.scrapeAt(a,kind==='mourner'?'breath':'threshold');
      if(kind==='mourner'&&this.rareDiaryActive("mourner",0))trace.afterBeat=trace.stepInterval;
    }
  }
  stepHollow(previous,current,position){
    const trace=this.hollowTrace;
    if(current==='warning'){
      trace.warning(position);this.hollowSilent=true;this.hollowRareSilence=0;this.updateSkillAudio();
    }else if(previous==='warning'){
      if(current==='hunt'){
        const reason=FINAL_REASONS.hollow;
        trace.beginHunt(anchor=>this.activity.emit(anchor,this.ghostCase.signature,reason,{static:{...EVIDENCE.static,trigger:reason}}));
      }else{
        if(trace.pending&&this.witnessRareDiary("hollow",0,trace.pending,"The room stays muted after the threat passes.",null))
          this.hollowRareSilence=1.15;
        trace.pending=null;
      }
      this.hollowSilent=false;this.updateSkillAudio();
    }
  }
  undertakerApproach(position,dt) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='undertaker')return null;
    return this.undertakerFocus.approach(position,anchor=>{
      const record=this.activity.emit(anchor,this.ghostCase.signature,UNDERTAKER_REASON,{
        ectoplasm:{...EVIDENCE.ectoplasm,trigger:UNDERTAKER_REASON}
      });
      if(record)this.scrapeAt(anchor,'threshold');
      return record;
    },dt,this.rareFixtureTraits("undertaker","threshold"));
  }
  emitFacelessShear(position,yaw) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='faceless')return;
    const trace=this.facelessShear;
    if(trace.leave(position,yaw,anchor=>this.activity.emit(anchor,this.ghostCase.signature,FACELESS_REASON,{
      ultraviolet:{...EVIDENCE.ultraviolet,trigger:FACELESS_REASON}
    })))this.scrapeAt(trace.mesh.position,'breath');
  }
  emitScribePass(position) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='scribe')return;
    const trace=this.scribeWriting;
    if(trace.observe(position,anchor=>this.activity.emit(anchor,this.ghostCase.signature,SCRIBE_REASON,{
      writing:{...EVIDENCE.writing,trigger:SCRIBE_REASON}
    })))this.scrapeAt(trace.anchor,'fabric');
  }
  emitBoundArrival(position) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='bound')return;
    const trace=this.boundThreshold, hadRecord=trace.recordId!==null;
    if(!trace.tension(position,anchor=>this.activity.emit(anchor,this.ghostCase.signature,BOUND_REASON,{
      resonance:{...EVIDENCE.resonance,trigger:BOUND_REASON}
    })))return false;
    this.scrapeAt(trace.anchor,'threshold');
    if(!hadRecord||!trace.nearVisibleTag(this.game.camera.position,3.5)||
       !this.witnessRareDiary("bound",0,trace.anchor,"The frame tag pulls taut and the footsteps stop.","threshold"))return false;
    trace.holdTension(1.65);
    return true;
  }
  playMarrowCue(position,signal) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='marrow')return;
    this.scrapeAt(position,signal==='click'?'marrow-click':'marrow-recover');
  }
  emitMarrowBurst(position,dx,dz) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='marrow')return;
    this.marrowMark.tryBurst(position,dx,dz,anchor=>this.activity.emit(anchor,this.ghostCase.signature,MARROW_REASON,{
      resonance:{...EVIDENCE.resonance,trigger:MARROW_REASON}
    }));
  }
  emitWailMovement(position) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='wailer')return;
    const trace=this.wailResidue;
    if(trace.tryMovement(position,anchor=>this.activity.emit(anchor,this.ghostCase.signature,WAIL_REASON,{
      ectoplasm:{...EVIDENCE.ectoplasm,trigger:WAIL_REASON}
    })))this.playFoyerWail(trace.anchor);
    if(trace.cryAge>1.30&&trace.cryAge<4.8&&trace.cryOrigin&&
       Math.hypot(position.x-trace.cryOrigin.x,position.z-trace.cryOrigin.z)>1.25&&
       this.witnessRareDiary("wailer",0,position,"A shorter cry follows the moving footsteps.",null))
      this.playFoyerWail(position,true);
  }
  playFoyerWail(position,answer=false) {
    if(!this.audio||this.muted||this.audio.context.state!=='running')return;
    const {context,master}=this.audio,now=context.currentTime;
    const p=this.game.camera.position,dx=position.x-p.x,dz=position.z-p.z,d=Math.hypot(dx,dz);
    if(d>9)return;
    const yaw=this.game.controls.yaw,pan=Math.max(-1,Math.min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d)));
    const o=context.createOscillator(),gain=context.createGain(),tone=context.createBiquadFilter();
    const stereo=context.createStereoPanner?.();
    const length=answer?.62:1;
    const level=(answer?.075:.13)/(1+.2*d*d);
    o.type='triangle';
    o.frequency.setValueAtTime(182,now);o.frequency.exponentialRampToValueAtTime(answer?403:514,now+.37*length);
    o.frequency.exponentialRampToValueAtTime(298,now+.83*length);
    tone.type='bandpass';tone.frequency.value=730;tone.Q.value=1.05;
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(level,now+.32*length);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.87*length);
    o.connect(tone);tone.connect(gain);
    if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(master);}else gain.connect(master);
    o.onended=()=>{o.disconnect();tone.disconnect();gain.disconnect();stereo?.disconnect();};
    o.start(now);o.stop(now+.88*length);
  }
  emitRoomDeparture(position) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='drifter')return;
    this.driftCold.observe(position,anchor=>{
      if(this.found.has('cold'))return null;
      const pending=this.activity.records.find(r=>r.reason===DRIFT_REASON&&!r.consumed);
      if(pending){pending.x=anchor.x;pending.z=anchor.z;return pending;}
      return this.activity.emit(anchor,this.ghostCase.signature,DRIFT_REASON,{
        cold:{...EVIDENCE.cold,trigger:DRIFT_REASON}
      });
    },(previous,room,point)=>{
      const ghost=this.game.ghostAI;
      if(ghost.driftDiversion?.room===previous&&room!==previous){
        this.witnessRareDiary("drifter",0,point,"The footsteps leave the room where you set down the tool.","heel");
        ghost.driftDiversion=null;
      }
      if(this.rareDiaryActive("drifter",1))this.driftCold.replayFrost(previous,at=>
        this.witnessRareDiary("drifter",1,at,"The old pane clears and fogs over again.","breath"));
    });
  }
  emitLanternMovement(position) {
    if(this.phase==='playing'&&this.ghostCase.behaviorProfile==='lantern')this.lanternLamp.tryMovement(position,
      this.rareDiaryActive("lantern",0)?point=>this.witnessRareDiary("lantern",0,point,"A second lamp flares and drops dark.","electrical"):null);
  }
  hushFootstep(position){
    const ghost=this.game.ghostAI;
    return this.hushZone.underHush&&this.hushZone.timeLeft>0&&
      ["patrol","investigate"].includes(ghost.state)&&
      this.rareDiaryActive("hush",0)&&this.witnessRareDiary("hush",0,position,"Your footfall disappears into the quiet.",null);
  }
  emitHushMovement(position) {
    if(this.phase==='playing'&&this.ghostCase.behaviorProfile==='hush')
      this.hushZone.attempt(position,anchor=>this.activity.emit(anchor,this.ghostCase.signature,HUSH_REASON,{
        static:{...EVIDENCE.static,trigger:HUSH_REASON}
      }));
  }
  emitRattleMovement(position) {
    if (this.phase==='playing' && this.ghostCase.behaviorProfile==='rattler') this.rattleCascade.tryMovement(position,this.rareDiaryActive('rattler',0));
  }
  emitWatcherBreath(position) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='watcher'||this.found.has('whisper')) return false;
    const p=this.game.camera.position;
    const source=position.clone().setY(1.35);
    if(!this.lurkerSightline.clear(p,source))return false;
    const reason='watcher-breath';
    const pending=this.activity.records.find(r=>r.reason===reason&&!r.consumed);
    if(pending){pending.x=source.x;pending.z=source.z;}
    else if(!this.activity.emit(source,this.ghostCase.signature,reason,{whisper:{...EVIDENCE.whisper,trigger:reason}}))return false;
    this.scrapeAt(source,'breath');
    this.game.ghostAI.setStatus('BREATH DOWN THE HALL');
    return true;
  }
  emitLatchMovement(position) {
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!=='usher')return;
    this.usherLatches.tryMovement(position,
      anchor=>this.activity.emit(anchor,this.ghostCase.signature,LATCH_REASON,{
        resonance:{...EVIDENCE.resonance,trigger:LATCH_REASON}
      }),
      (anchor,number)=>this.scrapeAt(anchor,number===1?'threshold':'rattle'));
  }
  observePropPickup(mesh){
    if(this.phase==="playing"&&this.game.ghostAI.state==="patrol"&&this.rareDiaryActive("rattler",1))
      this.rattleCascade.answerPickup(mesh,at=>this.witnessRareDiary("rattler",1,at,"The second object answers as you lift the first.","rattle"));
  }
  observePlacedProp(mesh){
    if(this.ghostCase.behaviorProfile==="pale"&&this.rareDiaryActive("pale",1))this.paleSpool.notePlacement(mesh);
    if(this.ghostCase.behaviorProfile==="collector"&&this.rareDiaryActive("collector",1))this.collectorPile.notePlacement(mesh);
  }
  emitSpoolMovement(position) {
    if (this.phase === 'playing' && this.ghostCase.behaviorProfile === 'pale') this.paleSpool.tryMovement(position);
  }
  emitKnockerCall(position) {
    if (this.phase === 'playing' && this.ghostCase.behaviorProfile === 'knocker')
      this.knockerTrace.tryMovement(position,n=>this.knockerStrike(n));
  }
  replyToKnocker() {
    const trace=this.knockerTrace;
    if (this.phase !== 'playing') return false;
    this.scrapeAt(trace.anchor,'threshold');
    if (this.ghostCase.behaviorProfile !== 'knocker' || !this.knockerMayAnswer()) return false;
    const player=this.game.camera.position;
    if(this.rareDiaryActive("knocker",0)&&trace.canReach(player)&&trace.exchange.canSlow()&&
       this.witnessRareDiary("knocker",0,trace.anchor,"The frame starts its code again, slower this time.","threshold")){
      trace.exchange.slow(n=>this.knockerStrike(n));
      return false;
    }
    const heard=trace.reply(player,
      anchor=>this.activity.emit(anchor,this.ghostCase.signature,KNOCKER_REASON,{
        imprint:{...EVIDENCE.imprint,trigger:KNOCKER_REASON}
      }));
    if (heard) {
      this.knockerStrike(2);
      if(this.rareDiaryActive("knocker",1))trace.queueFarSide(player);
    }
    return heard;
  }
  knockerMayAnswer() {
    return ['patrol','investigate'].includes(this.game.ghostAI.state);
  }
  knockerStrike(beat) {
    const trace=this.knockerTrace;
    trace.tremor=beat===2 ? .50 : .28;
    this.scrapeAt(trace.anchor,beat===2 ? 'heel' : 'threshold');
  }
  emitBellmanChime(position) {
    if (this.phase !== 'playing' || this.ghostCase.behaviorProfile !== 'bellman') return;
    this.bellChime.tryMovement(position,
      anchor=>this.activity.emit(anchor,this.ghostCase.signature,BELL_REASON,{
        resonance:{...EVIDENCE.resonance,trigger:BELL_REASON}
      }), (anchor,real)=>this.playCaretakerChime(anchor,real));
  }
  playCaretakerChime(position, motif) {
    if (!this.audio || this.muted || this.audio.context.state !== 'running') return;
    const {context,master} = this.audio;
    const {x,z} = this.game.camera.position;
    const dx = position.x-x, dz=position.z-z, distance = Math.hypot(dx,dz);
    if (distance > 10) return;
    const yaw = this.game.controls.yaw;
    const pan = Math.max(-1, Math.min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,distance)));
    const volume = (motif===true ? .30 : .19)/(1+.13*distance*distance);
    const stereo = context.createStereoPanner?.();
    const ring=motif===true?context.createGain():null;
    ring?.connect(master);
    const output=ring||master;
    if (stereo) { stereo.pan.value = pan; stereo.connect(output); }
    const notes = motif===true ? [[0,782],[.22,659],[.53,878]] : motif==="reverse" ? [[0,878],[.30,659],[.69,782]] : [[0,782]];
    const now = context.currentTime;
    notes.forEach(([offset,hz],i)=>{
      const start = now+offset, end=start+.32;
      const tone = context.createOscillator(), overtone = context.createOscillator();
      const gain = context.createGain(), partial = context.createGain();
      tone.frequency.value = hz; overtone.frequency.value = hz*2.61;
      partial.gain.value = .20; overtone.connect(partial); partial.connect(gain);
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(volume,start+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,end);
      tone.connect(gain); gain.connect(stereo||output);
      tone.onended = ()=>{
        tone.disconnect(); overtone.disconnect(); partial.disconnect(); gain.disconnect();
        if (i === notes.length-1) {stereo?.disconnect();ring?.disconnect();}
      };
      tone.start(start); overtone.start(start);
      tone.stop(end); overtone.stop(end);
    });
    return ring ? ()=>{
      const now=context.currentTime;
      ring.gain.cancelScheduledValues(now);
      ring.gain.setTargetAtTime(0,now,.014);
    } : null;
  }
  emitPilgrimCrossing(position, livingRoom) {
    if (this.phase !== 'playing' || this.ghostCase.behaviorProfile !== 'pilgrim') return;
    this.scrapeAt(position,'threshold');
    const p=this.game.camera.position;
    if (Math.hypot(position.x-p.x,position.z-p.z)<5.5)
      this.game.ghostAI.setStatus('FOOTSTEPS · TAP');
    if (livingRoom) {
      this.emitMovementActivity(position);
      this.emitPatrolActivity(position);
    }
  }
  emitLurkerWhisper(position) {
    if (this.phase !== 'playing' || this.ghostCase.behaviorProfile !== 'lurker') return;
    const reason = 'lurker-whisper';
    const pending = this.activity.records.find(record=>record.reason===reason && !record.consumed);
    if (pending) { pending.x=position.x; pending.z=position.z; }
    else this.activity.emit(position, this.ghostCase.signature, reason,
      {whisper:{...EVIDENCE.whisper,trigger:reason}});
    this.scrapeAt(position,'breath');
    this.game.ghostAI.setStatus('FAINT WHISPER NEARBY');
  }
  emitPatrolActivity(position) {
    if (this.phase !== 'playing' || ['drowned','drifter'].includes(this.ghostCase.behaviorProfile) || !this.ghostCase.signature.includes('cold')) return null;
    return this.coldSpot.tryPatrol(position, anchor => this.emitActivity('state:patrol', anchor));
  }
  emitWasherCondensation(position) {
    if (this.phase !== 'playing' || this.ghostCase.behaviorProfile !== 'drowned' || !inLaundry(position.x,position.z)) return null;
    const record=this.washerCold.tryPatrol(position,anchor=>this.emitActivity('state:patrol',anchor));
    if(record){
      this.scrapeAt(this.washerCold.anchor,'drip');
      if(this.rareDiaryActive("drowned",0))this.drownedWetTrail.prime();
    }
    return record;
  }
  followDrownedPatrol(position){
    const player=this.game.camera.position;
    this.drownedWetTrail.observe(position,point=>this.washerCold.sightline.clear(
      player,this.washerCold.source.copy(point).setY(.15))&&
      this.witnessRareDiary("drowned",0,point,"Water is dripping in a line across the floor.","drip"));
  }
  emitWritingActivity(position) {
    if (this.phase !== 'playing' || this.ghostCase.behaviorProfile==='scribe' || !this.ghostCase.signature.includes('writing')) return null;
    return this.automaticWriting.trySearch(position, anchor => this.emitActivity('writing-disturbance', anchor));
  }
  emitFoyerRattle(position,dt) {
    if (this.phase !== 'playing' || !this.ghostCase.signature.includes('grid')) return null;
    const record=this.foyerGrid.tryLinger(position,dt,anchor=>this.emitActivity('foyer-rattle',anchor));
    if(record){
      this.scrapeAt(this.foyerGrid.anchor,'rattle');
      this.game.furniture?.ghostContact(this.game.ghostAI,"foyer-rattle");
    }
    return record;
  }
  emitFixtureActivity(position,dt) {
    if (this.phase !== 'playing' || !this.ghostCase.signature.includes('scorch')) return null;
    const record=this.ashenFixture.tryLinger(position,dt,anchor=>this.emitActivity('fixture-surge',anchor));
    if(record)this.scrapeAt(this.ashenFixture.anchor,'electrical');
    return record;
  }
  emitThreadActivity(position,dt) {
    if (this.phase !== 'playing' || !this.ghostCase.signature.includes('thread')) return null;
    const record=this.sewingThread.tryLinger(position,dt,anchor=>this.emitActivity('fabric-tension',anchor));
    if(record)this.scrapeAt(this.sewingThread.anchor,'fabric');
    return record;
  }
  observeKitPlaced(position){
    const trace=this.graveTrail;
    if(this.rareDiaryActive("grave",1)&&trace.recordId!==null&&
       Math.hypot(trace.anchor.x-position.x,trace.anchor.z-position.z)<1.0)
      this.game.ghostAI.turnFromGraveKit(trace.anchor);
  }
  observeGraveCrossing(){
    const g=this.game, trace=this.graveTrail, p=g.camera.position;
    if(!this.rareDiaryActive("grave",0)||trace.recordId===null||g.isHiding||
       !inHouse(p.x,p.z)||(g.lastMovementDistance??0)<.008||
       Math.hypot(trace.anchor.x-p.x,trace.anchor.z-p.z)>.76)return;
    g.ghostAI.followGraveCrossing(trace.anchor);
  }
  emitTrailMovement(position) {
    if (this.phase !== 'playing' || ['faceless','widow'].includes(this.ghostCase.behaviorProfile) || !this.ghostCase.signature.includes('ultraviolet')) return null;
    if(this.ghostCase.behaviorProfile==='collector'){
      if(this.game.ghostAI.state==='patrol')this.collectorPile.observe(position,this.rareFixtureTraits('collector','gather'));
      return null;
    }
    if(this.ghostCase.behaviorProfile==='grave'){
      const p=this.game.camera.position;
      if(this.game.ghostAI.state!=='patrol'||!inHouse(p.x,p.z))return null;
      const record=this.graveTrail.tryMovement(position,anchor=>this.emitActivity('movement:trail',anchor));
      if(record)this.scrapeAt(this.graveTrail.anchor,'threshold');
      return record;
    }
    return this.wraithTrail.tryMovement(position, anchor => this.emitActivity('movement:trail', anchor));
  }
  emitMovementActivity(position) {
    if (this.phase !== 'playing') return null;
    const record = this.displaced.tryMovement(position, anchor => this.emitActivity('movement', anchor));
    if (record) this.scrapeAt(this.displaced.anchor);
    return record;
  }
  rareFixtureTraits(profile,kind){
    if(this.phase!=='playing'||this.ghostCase.behaviorProfile!==profile||
       !['patrol','investigate','search'].includes(this.game.ghostAI.state))return null;
    return {passive:true,active:index=>this.rareDiaryActive(profile,index),
      clack:position=>this.scrapeAt(position,kind),
      witness:(index,position,cue)=>this.witnessRareDiary(profile,index,position,cue,kind)};
  }
  rareDiaryActive(profile,index) { return this.rareDiary.active(profile,index); }
  witnessRareDiary(profile,index,position,cue,kind='heel',audibleInShelter=false){
    const p=this.game.camera.position;
    // No discovery while hiding/outside, for off-screen/distant events, or
    // from a Mimic borrowing a profile. Captions work with audio muted.
    if(this.phase!=='playing'||(this.game.isHiding&&!audibleInShelter)||!inHouse(p.x,p.z)||
       Math.hypot(position.x-p.x,position.z-p.z)>5.5) return false;
    if(!this.rareDiary.witness(profile,index))return false;
    if(kind)this.scrapeAt(position,kind);
    this.message('UNUSUAL ACTIVITY',cue);
    return true;
  }
  scrapeAt(position,kind='wood') {
    const fabric=kind==='fabric', rattle=kind==='rattle', gathering=kind==='gather', marrowClick=kind==='marrow-click', marrowRecover=kind==='marrow-recover', electrical=kind==='electrical', breath=kind==='breath', heel=kind==='heel', threshold=kind==='threshold', drip=kind==='drip';
    if (!this.audio || this.muted) return;
    const { context, master } = this.audio;
    if (context.state !== 'running') return;
    const player = this.game.camera.position;
    const dx = position.x - player.x, dz = position.z - player.z;
    const distance = Math.hypot(dx,dz);
    if (distance > 11) return;
    const yaw = this.game.controls.yaw;
    const pan = (dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,distance);
    const now = context.currentTime;
    if (!this.scrapeBuffer) {
      this.scrapeBuffer = context.createBuffer(1, Math.ceil(context.sampleRate*.50), context.sampleRate);
      const samples = this.scrapeBuffer.getChannelData(0);
      let noise = 0x1264, grit = 0;
      for (let i=0; i<samples.length; i++) {
        noise = (Math.imul(noise,1664525)+1013904223)>>>0;
        grit = .52*grit + .48*(noise/2147483648 - 1);
        samples[i] = grit*(.52+.48*Math.sin(i/context.sampleRate*87));
      }
    }
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
    const stereo=typeof context.createStereoPanner==='function' ? context.createStereoPanner() : null;
    source.buffer=this.scrapeBuffer;
    filter.type='bandpass';
    filter.frequency.setValueAtTime(drip?1560:heel?210:threshold?730:breath?1300:electrical?2760:fabric?1140:rattle?1380:gathering?510:marrowClick?2410:marrowRecover?350:850,now);
    filter.frequency.exponentialRampToValueAtTime(drip?480:heel?86:threshold?215:breath?780:electrical?910:fabric?520:rattle?620:gathering?175:marrowClick?890:marrowRecover?98:360,now+.44);
    const volume=(drip ? .59 : heel ? .56 : threshold ? .72 : breath ? .37 : electrical ? .57 : fabric ? .47 : rattle ? .62 : gathering ? .57 : marrowClick ? .63 : marrowRecover ? .53 : this.focusedListening ? .70 : .50)/(1+.12*distance*distance);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(volume,now+(breath ? .08 : .025));
    if (heel || threshold || drip || marrowClick) {
      gain.gain.exponentialRampToValueAtTime(volume*.10,now+.075);
      if (heel || drip) gain.gain.exponentialRampToValueAtTime(volume*.52,now+.109);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.19);
    } else if(gathering||marrowRecover) {
      gain.gain.exponentialRampToValueAtTime(volume*.64,now+.25);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.48);
    } else {
    gain.gain.exponentialRampToValueAtTime(volume*.19,now+.32);
    gain.gain.exponentialRampToValueAtTime(volume*.55,now+.37);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.49);
    }
    source.connect(filter);filter.connect(gain);
    if(stereo){stereo.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(stereo);stereo.connect(master);}
    else gain.connect(master);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();stereo?.disconnect();};
    source.start(now);
  }
  scan() {
    if (this.phase !== 'playing') return;
    if (!this.activeTool) {
      this.message('NO INSTRUMENT EQUIPPED', 'Equip an investigation instrument from the equipment racks before scanning.');
      return;
    }
    const p = this.game.camera.position;
    this.game.fieldVisuals?.trigger('scan',this.activeTool);
    if(this.ghostCase.behaviorProfile==='fever')
      this.feverPulse.onScan(point=>this.witnessRareDiary("fever",0,point,"The scan sets off a sharp run of clattering.","rattle"));
    const wail=this.wailResidue,ghost=this.game.ghostAI;
    const bound=this.boundThreshold;
    if(this.activeTool==="emf-reader"&&ghost.state==="patrol"&&bound.recordId!==null&&
       this.found.has("resonance")&&bound.nearVisibleTag(p,2.15)&&
       this.witnessRareDiary("bound",1,bound.anchor,"The confirmed frame tag snaps against the pull.","threshold")){
      bound.counterPull=.44;
      return;
    }
    if(this.activeTool==="spirit-box"&&this.rareDiaryActive("wailer",1)&&ghost.state==="patrol"&&
       wail.cryAge<1.15&&Math.hypot(wail.anchor.x-p.x,wail.anchor.z-p.z)<2.65&&
       wail.sightline.clear(p,wail.anchor)&&
       this.witnessRareDiary("wailer",1,wail.anchor,"The cry falters. The footsteps hang back.","breath")){
      ghost.wailOpeningTime=Math.max(ghost.wailOpeningTime,2.3)+1.35;
      return;
    }
    this.game.emitNoise(p, this.casePerk.scanNoise);
    if(this.activeTool==="spirit-box"&&this.rareDiaryActive("bellman",1)&&
       this.bellChime.canInterrupt(p)&&this.witnessRareDiary("bellman",1,this.bellChime.anchor,"The Spirit Box cuts the chime short. The bell still holds its reading.","threshold")){
      this.bellChime.interrupt();return;
    }
    const physicalTraces = [this.displaced,this.coldSpot,this.washerCold,this.bellChime,this.knockerTrace,this.paleSpool,this.usherLatches,this.rattleCascade,this.hushZone,this.lanternLamp,this.driftCold,this.wailResidue,this.collectorPile,this.marrowMark,this.boundThreshold,this.scribeWriting,this.feverPulse,this.facelessShear,this.undertakerFocus,this.mournerTrace,this.hollowTrace,this.widowTrace,this.wraithTrail,this.graveTrail,this.automaticWriting,this.foyerGrid,this.sewingThread,this.ashenFixture];
    // Keep the same record/origin; only its current physical location is live.
    for(const trace of physicalTraces){
      if(!trace.refreshAnchor || trace.recordId===null)continue;
      const record=this.activity.records.find(r=>r.id===trace.recordId);
      if(!record)continue;
      const anchor=trace.refreshAnchor();record.x=anchor.x;record.z=anchor.z;
    }
    const preferred = this.sewingThread.aimed(p,this.activeTool) ? 'thread' :
      this.activeTool==='emf-reader' && this.ashenFixture.aimed(this.game.camera) ? 'scorch' : null;
    const result = this.activity.scan(p,this.activeTool,EVIDENCE,this.caseClass.physicalRange,record=>{
      const physical = physicalTraces.some(trace=>trace.recordId===record.id);
      if (!physical && Math.hypot(record.x-p.x,record.z-p.z)>STANDARD_SCAN_RANGE) return false;
      if (record.reason==='lurker-whisper' || record.reason==='watcher-breath') {
        const source=p.clone().set(record.x,1.35,record.z);
        if (!this.lurkerSightline.clear(p,source)) return false;
      }
      return this.mournerTrace.canScan(record,p,this.activeTool) && this.hollowTrace.canScan(record,p,this.activeTool) && this.widowTrace.canScan(record,p,this.activeTool) && this.undertakerFocus.canScan(record,p) && this.facelessShear.canScan(record,p,this.activeTool) && this.feverPulse.canScan(record,p) && this.scribeWriting.canScan(record,p) && this.boundThreshold.canScan(record,p) && this.marrowMark.canScan(record,p) && this.collectorPile.canScan(record,p,this.activeTool) && this.wailResidue.canScan(record,p) && this.driftCold.canScan(record,p) && this.lanternLamp.canScan(record,p) && this.hushZone.canScan(record,p) && this.rattleCascade.canScan(record,p) && this.usherLatches.canScan(record,p) && this.paleSpool.canScan(record,p) && this.knockerTrace.canScan(record,p) && this.bellChime.canScan(record,p) && this.displaced.canScan(record,p) && this.coldSpot.canScan(record,p) && this.washerCold.canScan(record,p) &&
        this.wraithTrail.canScan(record,p,this.activeTool) && this.graveTrail.canScan(record,p,this.activeTool) && this.automaticWriting.canScan(record,p) && this.foyerGrid.canScan(record,p,this.activeTool) && this.sewingThread.canScan(record,p,this.activeTool) && this.ashenFixture.canScan(record,p);
    },preferred);
    if (result.status === 'none') {
      const borrowed=this.ghostCase.borrowedEvidence;
      if(borrowed&&EVIDENCE[borrowed]?.tool===this.activeTool&&this.rareDiaryActive("mimic",1)){
        const old=this.activity.records.find(record=>record.key===borrowed&&record.consumed);
        if(old&&Math.hypot(old.x-p.x,old.z-p.z)<=STANDARD_SCAN_RANGE){
          const physical=physicalTraces.find(trace=>trace.recordId===old.id);
          const at=p.clone().set(old.x,.92,old.z);
          if(this.lurkerSightline.clear(p,at)&&(!physical||physical.canScan(old,p,this.activeTool))&&
             this.witnessRareDiary("mimic",1,at,"The instrument gives a short second pulse.",null)){
            this.cue(365);
            return;
          }
        }
      }
      this.message('NO RECENT ACTIVITY', 'Stay alert for manifestations, movement, and disturbances, then scan near where they occurred.');
      return;
    }
    if (result.status === 'wrong-tool') {
      const required = FIELD_TOOLS.find(tool => tool.id === result.requiredTool);
      if (!required) {
        this.message('WRONG INSTRUMENT', 'Try another investigation instrument.');
        return;
      }
      const carried = this.inventory.slots.includes(required.id);
      const pickup = this.game.equipmentPickups.find(item => item.userData.itemId === required.id);
      const atRack = pickup?.position.distanceToSquared(pickup.userData.spawnPosition) < .1;
      const next = carried
        ? (this.game.touchUI.matches ? 'Tap TOOL or its inventory slot to equip it.' : 'Press T or select its inventory slot to equip it.')
        : (atRack ? 'Pick it up at the equipment rack.' : 'Recover it where you dropped it.');
      this.message('WRONG INSTRUMENT', `This activity requires the ${required.label}. ${next}`);
      return;
    }
    this.found.add(result.key);
    if(this.ghostCase.behaviorProfile==='undertaker'&&result.key==='displaced'&&result.reason==='movement')
      this.undertakerFocus.acknowledge(this.displaced.recordId);
    const evidence = EVIDENCE[result.key];
    this.cue(520);
    this.game.fieldVisuals?.trigger('confirm',this.activeTool);
    this.message('EVIDENCE CONFIRMED', evidence.name + ' — ' + evidence.description);
    this.updateHUD();
  }
  updateHUD() {
    const total = this.ghostCase.signature.length;
    this.progress.textContent = `EVIDENCE ${String(this.found.size).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const flashlightObjective = this.game.flashlightAtRack()
      ? 'Pick up the flashlight at the field rack'
      : 'Recover the dropped flashlight';
    this.objective.textContent = this.found.size ? 'Review evidence and identify the entity'
      : this.game.hasFlashlight ? 'Observe entity activity and scan its traces' : flashlightObjective;
  }
  message(title, detail) {
    this.feedback.innerHTML = `<strong>${title}</strong><span>${detail}</span>`;
    this.feedback.classList.add('is-visible');
    this.feedbackTime = 4;
  }
  journal() {
    if (this.closeIdentificationReview) { this.closeIdentificationReview(); return; }
    if (this.phase === 'journal') { this.journalSizeObserver?.disconnect(); this.phase = 'playing'; this.overlay.hidden = true; document.querySelector('#journal-button').focus({ preventScroll:true }); return; }
    if (this.phase !== 'playing') return;
    this.phase = 'journal';
    this.overlay.dataset.view = 'journal';
    this.overlay.scrollTop = 0;
    this.panel.scrollTop = 0;
    this.game.controls.resetInput();
    if (document.pointerLockElement) document.exitPointerLock();
    this.overlay.hidden = false;
    this.renderJournal();
  }
  renderJournal(view = 'case', focus = '#close-journal', scrollTop = 0, clearing = false, profile = null) {
    this.journalSizeObserver?.disconnect();
    const onNotes = view === 'notes';
    const onGhosts = view === 'ghosts';
    const total = this.ghostCase.signature.length;
    const evidence = this.found.size
      ? Array.from(this.found).map((key, i) => {
          const item = EVIDENCE[key];
          const tool = this.tools.find(entry => entry.id === item.tool)?.label ?? 'SPECIALIST TOOL';
          return `<div class="evidence-row found"><span class="evidence-index">0${i + 1}</span><div><strong>${item.name}</strong><small>FIELD CONFIRMED · ${tool}</small></div><b>✓</b></div>`;
        }).join('')
      : '<div class="evidence-row"><span class="evidence-index">—</span><div><strong>No evidence confirmed</strong><small>Scan a trace with its matching tool. Personal notes don’t count as scanner results.</small></div><b>—</b></div>';
    const roster=caseRoster(this.caseClearance).filter(({entity})=>
      entity.profile!=='mimic' || entityEligible(entity,this.progression.ownedTools,this.caseClearance));
    const positions = roster.map(({entity})=>this.notes.assess(entity,this.found));
    const choices = roster.map(({entity,index},i) => {
      const { verifiedConflict, noteConflict, crossed } = positions[i];
      const possible = this.found.size > 0 && !verifiedConflict;
      const status = verifiedConflict ? 'RULED OUT' : crossed ? 'CROSSED OUT' : noteConflict ? 'NOTES CONFLICT' : possible ? 'POSSIBLE MATCH' : '';
      return `<button class="entity-choice" data-entity="${index}" data-crossed="${crossed}" data-note-conflict="${!!noteConflict}" ${possible ? '' : 'disabled'}><span><strong>${entity.name}</strong><small>${entity.evidence.map(key => EVIDENCE[key].name).join(' · ')}${entity.profile==='mimic' ? ' · One borrowed trace' : ''}</small><small class="entity-tell">${entity.tell}</small></span><b>${status}</b></button>`;
    }).join('');
    const shortlist = positions.filter(item=>!item.verifiedConflict&&!item.noteConflict&&!item.crossed).length;
    const caseHint = this.notes.hasMarks ? shortlist + ' on your shortlist. Your notes do not prevent filing a scanner-compatible guess.'
      : this.found.size === 0 ? 'Confirm at least one signal before making an identification.'
      : shortlist + ' possible identity match(es). Tap a suspect to review your report.';
    const caseFile = `<div class="case-kicker"><span class="live-dot"></span> INVESTIGATION JOURNAL <span class="case-number">${this.found.size} / ${total} CONFIRMED</span></div><h2 id="session-title">Evidence <em>log.</em></h2><p class="case-lead">Only suspects available in this case are shown. Open Ghosts for the full diary.</p><div class="journal-columns"><div><div class="section-label">01 / CONFIRMED EVIDENCE</div>${evidence}</div><div><div class="section-label">02 / POSSIBLE IDENTITIES</div>${choices}<p class="journal-hint">${caseHint}</p></div></div>`;
    const available = new Set(roster.map(({entity})=>entity.profile));
    const page = onNotes ? notebookMarkup(this.notes,this.found,FIELD_TOOLS,clearing,roster)
      : onGhosts ? ghostDiaryMarkup(profile,this.notes,this.found,available,key=>this.rareDiary.descriptions(key)) : caseFile;
    this.content.innerHTML = `<div id="journal-scroll-region" class="journal-body ${onNotes ? 'notebook-body' : onGhosts ? 'ghost-diary-body' : ''}" tabindex="0" aria-label="${onNotes ? 'Personal evidence marks and suspect shortlist' : onGhosts ? 'Ghost entries' : 'Evidence and suspects'}">${page}</div>
      <div class="journal-actions"><button type="button" id="journal-page" class="journal-page" aria-controls="journal-scroll-region" hidden>More ↓</button><button class="case-secondary" id="close-journal">← RETURN TO INVESTIGATION</button><button class="case-secondary journal-view-toggle" type="button" id="journal-notes">${onNotes ? 'CASE FILE' : 'MY NOTES'}</button><button class="case-secondary journal-view-toggle" type="button" id="journal-ghosts" aria-pressed="${onGhosts}">${onGhosts?'CASE FILE':'GHOSTS'}</button><button class="case-secondary audio-toggle" id="toggle-audio">AUDIO: ${this.muted ? 'OFF' : 'ON'}</button></div>`;
    this.content.querySelector('#close-journal').addEventListener('click', () => this.journal());
    const body = this.content.querySelector('.journal-body');
    body.scrollTop = scrollTop;
    const pageButton=this.content.querySelector('#journal-page');
    const scrollInfo=()=>{
      const remaining=body.scrollHeight-body.clientHeight;
      const canScroll=remaining>4;
      if(pageButton.hidden===canScroll)pageButton.hidden=!canScroll;
      const atBottom=remaining-body.scrollTop<4;
      const label=atBottom?'Top ↑':'More ↓';
      if(pageButton.textContent!==label)pageButton.textContent=label;
      pageButton.setAttribute('aria-label',atBottom?'Go to the top of this journal page':'Read more of this journal page');
    };
    const relayout=()=>requestAnimationFrame(()=>{if(body.isConnected&&!body.hidden&&!this.overlay.hidden)scrollInfo();});
    pageButton.addEventListener('click',()=>{
      const end=body.scrollHeight-body.clientHeight-body.scrollTop<4;
      body.scrollTop=end?0:body.scrollTop+Math.max(80,body.clientHeight-32);
      scrollInfo();
    });
    body.addEventListener('scroll',scrollInfo,{passive:true});
    this.journalSizeObserver=new ResizeObserver(relayout);
    this.journalSizeObserver.observe(body);
    relayout();
    const target = this.content.querySelector(focus);
    (target && !target.disabled ? target : this.content.querySelector('#journal-notes')).focus({ preventScroll:true });
    this.content.querySelector('#journal-notes').addEventListener('click', () => this.renderJournal(onNotes ? 'case' : 'notes','#journal-notes'));
    this.content.querySelector('#journal-ghosts').addEventListener('click', () => this.renderJournal(onGhosts?'case':'ghosts','#journal-ghosts'));
    if (onGhosts) {
      body.querySelectorAll('[data-diary-profile]').forEach(button=>button.addEventListener('click',()=>
        this.renderJournal('ghosts','#diary-index',0,false,button.dataset.diaryProfile)));
      body.querySelector('#diary-index')?.addEventListener('click',()=>{
        this.renderJournal('ghosts',`[data-diary-profile="${profile}"]`);
        this.content.querySelector(`[data-diary-profile="${profile}"]`)?.scrollIntoView({block:'nearest'});
      });
      body.querySelector('#diary-cross')?.addEventListener('click',()=>{
        if (!available.has(profile)) return;
        this.notes.toggle(profile);
        this.renderJournal('ghosts','#diary-cross',body.scrollTop,false,profile);
      });
    }
    if (onNotes) {
      const refresh = (target, confirming=false) => this.renderJournal('notes',target,body.scrollTop,confirming);
      body.querySelectorAll('[data-evidence-note]').forEach(button=>button.addEventListener('click',()=>{
        const key=button.dataset.evidenceNote;
        this.notes.cycle(key);
        refresh(`[data-evidence-note="${key}"]`);
      }));
      body.querySelectorAll('[data-suspect-note]').forEach(button=>button.addEventListener('click',()=>{
        const profile=button.dataset.suspectNote;
        this.notes.toggle(profile);
        refresh(`[data-suspect-note="${profile}"]`);
      }));
      body.querySelector('#undo-note')?.addEventListener('click',()=>{this.notes.undo();refresh('#undo-note');});
      body.querySelector('#clear-notes')?.addEventListener('click',()=>refresh('#keep-notes',true));
      body.querySelector('#keep-notes')?.addEventListener('click',()=>refresh('#clear-notes'));
      body.querySelector('#confirm-clear-notes')?.addEventListener('click',()=>{this.notes.clear();refresh('#undo-note');});
    }
    this.content.querySelector('#toggle-audio').addEventListener('click', event => { this.muted = !this.muted; if (this.audio) this.audio.master.gain.value = this.muted ? 0 : 1; try { localStorage.setItem('phantom-muted', String(this.muted)); } catch {} event.currentTarget.textContent = `AUDIO: ${this.muted ? 'OFF' : 'ON'}`; });
    this.content.querySelectorAll('[data-entity]').forEach(button => button.addEventListener('click', () => this.reviewIdentification(button)));
  }
  reviewIdentification(button) {
    if (this.phase !== 'journal' || this.closeIdentificationReview || button.disabled) return;
    const index = Number(button.dataset.entity);
    const suspect = ENTITIES[index];
    if (!suspect || (suspect.minClearance ?? 1)>this.caseClearance ||
        (suspect.profile==='mimic' && !entityEligible(suspect,this.progression.ownedTools,this.caseClearance))) return;
    const position = this.notes.assess(suspect,this.found);
    if (position.verifiedConflict) return;
    const warning = [position.crossed ? 'You crossed this suspect out.' : '',personalConflict(this.notes,position)].filter(Boolean).join(' ');
    const body = this.content.querySelector('.journal-body');
    const actions = this.content.querySelector('.journal-actions');
    const scrollTop = body.scrollTop;
    body.hidden = actions.hidden = true;
    const review = document.createElement('div');
    review.className = 'identification-review';
    review.innerHTML = `<div class="journal-body"><div class="case-kicker"><span class="live-dot"></span> FINAL REPORT</div>
      <h2 id="review-title" tabindex="-1">File as <em>${suspect.name}</em>?</h2>
      <p class="case-lead">${this.found.size} of ${evidenceVariants(suspect)[0].length} clues confirmed. Filing ends this investigation. You can go back and keep looking.</p>${warning ? `<p class="notes-warning"><strong>PERSONAL NOTES</strong> ${warning} You can still file this report.</p>` : ''}</div>
      <div class="journal-actions"><button class="case-secondary" id="cancel-identification">← BACK TO JOURNAL</button>
      <button class="case-primary" id="submit-identification">FILE REPORT</button></div>`;
    this.content.appendChild(review);
    const panel = this.panel;
    panel.setAttribute('aria-labelledby', 'review-title');
    review.querySelector('#review-title').focus({ preventScroll: true });
    this.closeIdentificationReview = (restore = true) => {
      review.remove();
      body.hidden = actions.hidden = false;
      panel.setAttribute('aria-labelledby', 'session-title');
      this.closeIdentificationReview = null;
      if (restore) {
        body.scrollTop = scrollTop;
        button.focus({ preventScroll: true });
      }
    };
    review.querySelector('#cancel-identification').addEventListener('click', () => this.closeIdentificationReview());
    review.querySelector('#submit-identification').addEventListener('click', () => {
      this.closeIdentificationReview(false);
      this.finish(index === this.entityIndex ? 'success' : 'wrong');
      this.content.querySelector('#session-title').tabIndex = -1;
      this.content.querySelector('#session-title').focus({ preventScroll: true });
    });
  }
  finish(result) {
    this.game.fieldVisuals?.reset();
    this.phase = 'result';
    this.skillRemaining = 0;
    this.hushZone.update(0,false);
    this.updateSkillAudio();
    this.refreshSkillButton();
    this.overlay.dataset.view = 'result';
    this.overlay.scrollTop = 0;
    this.panel.scrollTop = 0;
    this.game.controls.resetInput();
    this.overlay.hidden = false;
    this.vignette.style.opacity = '0';
    if (document.pointerLockElement) document.exitPointerLock();
    const newDiaryTraits=this.rareDiary.settle();
    const archiveNote=newDiaryTraits ? `<p class="journal-hint">New journal field notes: ${newDiaryTraits}. Read them under Ghosts in your next investigation.</p>` : '';
    const success = result === 'success';
    const reward = this.progression.awardCase({ caseId: this.caseId, evidenceCount: this.found.size, correct: success });
    this.lastReward = reward;
    this.progression.endInvestigation();
    window.projectPhantom?.refreshProfileUI?.();
    const title = success ? 'Case <em>closed.</em>' : result === 'caught' ? 'You were <em>found.</em>' : 'The wrong <em>answer.</em>';
    const entity = ENTITIES[this.entityIndex].name;
    const detail = success ? `The evidence points to ${entity}. Your report is complete, and Blackthorn House can finally be understood.` : result === 'caught' ? 'The entity reached you before the investigation was complete. The house keeps its secrets for now.' : `The evidence did not support that identification. The signs point to ${entity}.`;
    const falseKey = this.ghostCase.borrowedEvidence;
    const reveal = result !== 'caught' && this.found.has(falseKey)
      ? `<p class="journal-hint">Borrowed trace: ${EVIDENCE[falseKey].name}. It passed the scan, but came from the Mimic.</p>` : '';
    const signed = value => (value < 0 ? '−' : value > 0 ? '+' : '') + Math.abs(value).toLocaleString();
    const payout = reward ? `<div class="reward-grid case-receipt" aria-label="Case credit and research breakdown">
      <div><span>GROSS REWARD</span><strong data-case-gross>${signed(reward.credits)}</strong></div>
      <div><span>RENTALS ALREADY PAID</span><strong data-case-spend>${signed(-reward.rentalSpend)}</strong></div>
      <div class="receipt-net" data-negative="${reward.netCredits<0}"><span>NET CREDITS</span><strong data-case-net>${signed(reward.netCredits)}</strong></div>
      <div><span>RESEARCH XP</span><strong>+${reward.xp} XP</strong></div></div>
      ${reward.leveledUp ? `<p class="level-up-note">CLEARANCE PROMOTED · LEVEL ${reward.level}</p>` : ''}`
      : '<p class="journal-hint">This case has already been settled.</p>';
    this.content.innerHTML = `<div class="case-kicker"><span class="live-dot"></span> ${success ? 'INVESTIGATION COMPLETE' : 'INVESTIGATION ENDED'} <span class="case-number">CASE FILE 01</span></div><h1 id="session-title">${title}</h1><p class="case-lead">${detail}</p>${reveal}${archiveNote}<div class="result-stat"><span>EVIDENCE RECORDED</span><strong>${String(this.found.size).padStart(2, '0')} <small>/ ${String(this.ghostCase.signature.length).padStart(2, '0')}</small></strong></div>${payout}<div class="result-actions"><button class="case-primary" id="replay-case">INVESTIGATE AGAIN <span>↗</span></button><button class="case-secondary" id="return-base">RETURN TO OPERATIONS</button></div><div class="case-footer">BLACKTHORN HOUSE <span>END OF REPORT</span></div>`;
    this.content.querySelector('#replay-case').addEventListener('click', () => this.reset());
    this.content.querySelector('#return-base').addEventListener('click', () => {
      this.phase = 'menu'; this.overlay.hidden = true;
      document.querySelector('#game-hud').hidden = true;
      document.querySelector('#home-screen').hidden = false;
      window.projectPhantom?.refreshProfileUI?.();
    });
  }
  reset() {
    this.caseId = this.createCaseId();
    this.caseClearance = this.progression.level;
    this.setEntity(selectEntity(this.entityIndex, Math.random, this.progression.ownedTools, this.caseClearance));
    this.game.furniture.reset();this.game.looseProps.reset();
    this.found.clear(); this.notes.reset(); this.activity.clear(); this.displaced.reset(); this.coldSpot.reset(); this.washerCold.reset(); this.drownedWetTrail.reset(); this.bellChime.reset(); this.knockerTrace.reset(); this.paleSpool.reset(); this.usherLatches.reset(); this.rattleCascade.reset(); this.hushZone.reset(); this.lanternLamp.reset(); this.driftCold.reset(); this.wailResidue.reset(); this.collectorPile.reset(); this.marrowMark.reset(); this.boundThreshold.reset(); this.scribeWriting.reset(); this.feverPulse.reset(); this.facelessShear.reset(); this.undertakerFocus.reset(); this.mournerTrace.reset(); this.hollowTrace.reset(); this.widowTrace.reset(); this.hollowSilent=false;this.hollowRareSilence=0; this.wraithTrail.reset(); this.graveTrail.reset(); this.automaticWriting.reset(); this.foyerGrid.reset(); this.sewingThread.reset(); this.ashenFixture.reset(); this.contactTime = 0; this.feedbackTime = 0; this.feedback.classList.remove('is-visible');
    this.caseClass = this.progression.equippedClass;
    this.casePerk = this.progression.equippedPerk;
    this.caseSkill = this.progression.equippedSkill;
    this.skillUsed = false;
    this.skillRemaining = 0;
    this.updateSkillAudio();
    this.skillButton.hidden = true;
    this.inventory.reset(this.caseClass.baseCapacity);
    this.game.flashlight.distance = this.casePerk.flashlightDistance;
    this.refreshTools();
    this.game.fieldVisuals?.reset();this.game.isHiding=false;this.game.lastUsedShelter=null;this.game.controls.resetRun();this.game.heldAnchor.visible=true;this.game.hasFlashlight=false;this.game.equipmentStation.setRunPurchases(this.progression.runPurchases);this.game.house.closets.forEach(closet=>closet.setOpen(false));
    this.game.camera.position.copy(this.game.house.spawn);
    this.game.house.door.userData.open = false; this.game.house.door.rotation.y = 0;
    this.game.house.roofGroup.visible = false;
    this.game.controls.yaw = 0; this.game.controls.pitch = 0; this.game.controls.resetInput();
    this.game.ghostAI.reset(); this.lastGhostState = 'manifest';
    this.game.flashlight.visible = false; this.game.flashlightBeam.visible = false; this.game.flashlightBeamMid.visible = false; this.game.flashlightBeamCore.visible = false;
    this.game.lastFootstepPosition.copy(this.game.camera.position); this.game.footstepDistance = 0;
    this.updateHUD(); this.briefing();
  }
  update(dt) {
    if (this.skillRemaining > 0) {
      this.skillRemaining = Math.max(0, this.skillRemaining - dt);
      if (!this.skillRemaining) this.updateSkillAudio();
      this.refreshSkillButton();
    }
    this.displaced.update(dt);
    this.usherLatches.update(dt,this.rareFixtureTraits("usher","threshold"));
    this.driftCold.update(dt);
    this.wailResidue.update(dt);
    this.boundThreshold.update(dt);
    this.scribeWriting.update(dt,this.rareFixtureTraits("scribe","fabric"));
    this.facelessShear.update(this.activeTool,dt,this.rareFixtureTraits("faceless",null));
    this.undertakerFocus.update(dt,this.rareFixtureTraits("undertaker","threshold"));
    if(this.hollowRareSilence>0){
      this.hollowRareSilence=Math.max(0,this.hollowRareSilence-dt);
      if(!this.hollowRareSilence)this.updateSkillAudio();
    }
    this.mournerTrace.update(this.activeTool,dt,this.rareFixtureTraits("mourner","breath"));
    this.hollowTrace.update(this.activeTool,dt,this.rareFixtureTraits("hollow","electrical"));
    this.widowTrace.update(this.activeTool,dt,this.rareFixtureTraits("widow","fabric"));
    if(this.phase==='playing'&&this.ghostCase.behaviorProfile==='fever'){
      this.feverPulse.update(dt,anchor=>this.activity.emit(anchor,this.ghostCase.signature,FEVER_REASON,{
        resonance:{...EVIDENCE.resonance,trigger:FEVER_REASON}
      }), (anchor,tension)=>this.scrapeAt(anchor,tension>.68?'rattle':'heel'),
      point=>this.witnessRareDiary("fever",1,point,"The saucer falls suddenly still.",null));
    }
    if(this.phase==='playing'&&this.ghostCase.behaviorProfile==='collector'){
      this.collectorPile.update(dt,this.activeTool,anchor=>this.activity.emit(anchor,this.ghostCase.signature,COLLECTOR_REASON,{
        ultraviolet:{...EVIDENCE.ultraviolet,trigger:COLLECTOR_REASON}
      }));
    }
    if(this.phase==='playing'&&this.ghostCase.behaviorProfile==='lantern')
      this.lanternLamp.update(dt,anchor=>this.activity.emit(anchor,this.ghostCase.signature,LANTERN_REASON,{
        resonance:{...EVIDENCE.resonance,trigger:LANTERN_REASON}
      }),point=>{
        const a=this.game.ghostAI,at=a.group.position;
        if(a.state==="patrol"&&Math.hypot(at.x-point.x,at.z-point.z)<2.45&&
          this.witnessRareDiary("lantern",1,at,"The footsteps stop beside the steadied lamp.","heel"))a.lanternRareHold=1.2;
      });
    if(this.hushZone.update(dt,this.phase==='playing'&&this.game.ghostAI.state!=='hunt'&&!this.game.isHiding,
      point=>this.witnessRareDiary("hush",1,point,"A breath follows from the edge of the quiet patch.","breath")))
      this.updateSkillAudio();
    if(this.phase==='playing' && this.ghostCase.behaviorProfile==='rattler')
      this.rattleCascade.update(dt,anchor=>this.emitActivity('movement',anchor),
        at=>this.witnessRareDiary("rattler",0,at,"The second object moves only after the first goes still.","rattle"));
    if(this.phase==='playing' && this.ghostCase.behaviorProfile==='pale')
      this.paleSpool.update(dt,anchor=>this.emitActivity('movement',anchor),anchor=>this.scrapeAt(anchor,'heel'),this.rareFixtureTraits('pale','heel'));
    this.coldSpot.update(dt);
    this.washerCold.update(dt);
    this.drownedWetTrail.update(dt);
    this.knockerTrace.update(dt,this.phase==='playing' && this.knockerMayAnswer(),this.activeTool==='uv-light',n=>this.knockerStrike(n),
      point=>this.witnessRareDiary("knocker",1,point,"A softer answer taps the far side of the frame.","threshold"));
    const bellState=this.game.ghostAI.state;
    this.bellChime.update(dt,this.phase==='playing'&&(bellState==='patrol'||
      (bellState==='investigate'&&this.rareDiaryActive('bellman',0))),
      (anchor,motif)=>this.playCaretakerChime(anchor,motif),
      point=>this.witnessRareDiary("bellman",0,point,"The distant answer rings out in reverse order.","threshold"));
    this.wraithTrail.update(this.activeTool);
    this.graveTrail.update(this.activeTool);
    this.observeGraveCrossing();
    this.automaticWriting.update(dt);
    this.foyerGrid.update(dt,this.activeTool);
    this.sewingThread.update(dt,this.activeTool,this.rareFixtureTraits("seamstress","fabric"));
    if(this.ghostCase.behaviorProfile==="ashen")this.ashenFixture.update(dt,this.rareFixtureTraits("ashen","electrical"));
    this.feedbackTime -= dt;
    if (this.feedbackTime <= 0) this.feedback.classList.remove('is-visible');
    const ghost = this.game.ghostAI;
    if(this.ghostCase.behaviorProfile==='hollow'&&ghost.state!==this.lastGhostState)this.stepHollow(this.lastGhostState,ghost.state,ghost.group.position);
    if(ghost.state==='warning'&&this.lastGhostState!=='warning'&&this.ghostCase.behaviorProfile!=='hollow')this.cueHuntWarning();
    if (ghost.state === 'hunt' && this.lastGhostState !== 'hunt') this.cue(120, 1.2);
    if (ghost.state === 'search' && this.lastGhostState === 'hunt') this.cue(205, .6);
    this.lastGhostState = ghost.state;
    const p = this.game.camera.position;
    const distance = ghost.state === 'hunt' ? Math.hypot(p.x - ghost.group.position.x, p.z - ghost.group.position.z) : 99;
    const threat = !this.game.isHiding && ghost.state === 'hunt' ? Math.max(0, 1 - distance / 5) : 0;
    this.vignette.style.opacity = String(threat * .85);
    if (!this.game.isHiding && ghost.state === 'hunt' && distance < .7 && ghost.hasLineOfSight(p)) this.contactTime += dt; else this.contactTime = Math.max(0, this.contactTime - dt * 2);
    if (this.contactTime > this.casePerk.contactSeconds) this.finish('caught');
  }
}
