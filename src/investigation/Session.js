import { EVIDENCE, ENTITIES, selectEntity } from './CaseFiles.js';
import { Progression } from '../progression/Progression.js';

const CLUE_SITES = [
  { name: 'THE ENTRY', x: 0, z: 3.72 },
  { name: 'THE KITCHEN', x: -4.56, z: -2.4 },
  { name: 'THE HALL', x: 0.84, z: -5.64 },
  { name: 'THE BATHROOM', x: -5.55, z: 4.45 },
  { name: 'THE BEDROOM', x: 4.55, z: -2.8 }
];

const FIELD_TOOLS = [
  { id: 'emf-reader', label: 'EMF' }, { id: 'uv-light', label: 'UV LIGHT' },
  { id: 'thermometer', label: 'TEMP' }, { id: 'motion-sensor', label: 'MOTION' },
  { id: 'spirit-box', label: 'SPIRIT BOX' }, { id: 'rf-detector', label: 'RF' },
  { id: 'writing-book', label: 'WRITING' }, { id: 'residue-sampler', label: 'SAMPLER' }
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
    this.progression = new Progression();
    this.caseId = this.createCaseId();
    this.tools = FIELD_TOOLS.filter(tool => this.progression.ownsTool(tool.id));
    this.toolIndex = 0;
    this.activeTool = this.tools[0]?.id ?? FIELD_TOOLS[0].id;
    this.toolLabel = document.querySelector('#tool-label');
    this.setEntity(selectEntity(-1, Math.random, this.progression.ownedTools));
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
    document.querySelector('#scan-button').addEventListener('click', () => this.scan());
    document.querySelector('#journal-button').addEventListener('click', () => this.journal());
    window.addEventListener('keydown', event => {
      if (event.repeat) return;
      if (event.code === 'KeyQ') this.scan();
      if (event.code === 'KeyT') this.cycleTool();
      if (event.code === 'KeyJ') this.journal();
      if (event.code === 'Escape' && this.phase === 'playing') this.journal();
    });
    this.overlay.hidden = true;
  }
  createCaseId() {
    return 'case-' + Date.now() + '-' + Math.random().toString(36).slice(2);
  }
  setEntity(index) {
    const owned = this.progression.ownedTools;
    const candidate = ENTITIES[index];
    const compatible = candidate && candidate.evidence.every(key => owned.includes(EVIDENCE[key]?.tool));
    this.entityIndex = compatible ? index : selectEntity(-1, Math.random, owned);
    this.game.ghostAI.setProfile(ENTITIES[this.entityIndex].profile);
  }
  refreshTools() {
    this.tools = FIELD_TOOLS.filter(tool => this.progression.ownsTool(tool.id));
    if (!this.tools.length) this.tools = [FIELD_TOOLS[0]];
    const selected = this.tools.some(tool => tool.id === this.activeTool) ? this.activeTool : this.tools[0].id;
    this.setTool(selected);
  }
  setTool(toolId, announce = false) {
    const index = this.tools.findIndex(tool => tool.id === toolId);
    if (index < 0) return false;
    this.toolIndex = index;
    this.activeTool = toolId;
    this.toolLabel.textContent = this.tools[index].label;
    if (announce && this.phase === 'playing') this.message('FIELD TOOL SELECTED', this.tools[index].label);
    return true;
  }
  cycleTool() {
    if (this.phase !== 'playing') return;
    this.setTool(this.tools[(this.toolIndex + 1) % this.tools.length].id, true);
  }
  requiredToolForSite(index) {
    const key = ENTITIES[this.entityIndex].evidence[index];
    return EVIDENCE[key]?.tool ?? null;
  }
  briefing() {
    this.phase = 'briefing';
    this.panel.scrollTop = 0;
    this.game.controls.resetInput();
    this.overlay.hidden = false;
    this.content.innerHTML = `<div class="case-kicker"><span class="live-dot"></span> NEW ASSIGNMENT <span class="case-number">01 / 01</span></div>
      <h1 id="session-title">The house<br><em>remembers.</em></h1>
      <p class="case-lead">Blackthorn House has been empty for eleven years. Something inside is still waiting.</p>
      <div class="case-divider"></div><div class="brief-grid"><div><span>YOUR OBJECTIVE</span><strong>Identify the entity</strong><p>Search the rooms for five hidden traces. No clues are marked; choose the right field tool and scan when its readings respond.</p></div><div><span>FIELD NOTES</span><strong>Stay alert</strong><p>Find the flashlight on the outdoor equipment crate. Movement and interaction can attract the entity; closets can keep you hidden.</p></div></div>
      <button class="case-primary" id="begin-case">BEGIN INVESTIGATION <span>↗</span></button><div class="case-footer">WASD / DRAG TO LOOK <span>E INTERACT · F LIGHT · T TOOL · Q SCAN · J JOURNAL</span></div>`;
    this.content.querySelector('#begin-case').addEventListener('click', () => { this.startAudio(); this.phase = 'playing'; this.overlay.hidden = true; this.message('INVESTIGATION ACTIVE', 'Collect the flashlight outside, then investigate each room with the correct field instrument.'); });
  }
  startAudio() {
    if (this.audio) { this.audio.context.resume().catch(() => {}); return; }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const context = new AudioContext();
      const gain = context.createGain(); gain.gain.value = .022;
      const master = context.createGain(); master.gain.value = this.muted ? 0 : 1; gain.connect(master); master.connect(context.destination);
      const tone = context.createOscillator(); tone.type = 'sine'; tone.frequency.value = 55; tone.connect(gain); tone.start();
      const lfo = context.createOscillator(); const modulation = context.createGain(); lfo.frequency.value = .12; modulation.gain.value = .009; lfo.connect(modulation); modulation.connect(gain.gain); lfo.start();
      this.audio = { context, gain, master, tone, lfo, modulation };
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
  scan() {
    if (this.phase !== 'playing') return;
    const p = this.game.camera.position;
    let nearest = -1, distance = Infinity;
    CLUE_SITES.forEach((site, index) => {
      const d = Math.hypot(p.x - site.x, p.z - site.z);
      if (!this.found.has(index) && d < distance) { nearest = index; distance = d; }
    });
    this.game.emitNoise(p, 5);
    if (nearest < 0) { this.message('ALL READINGS RECORDED', 'Open your journal to identify the entity.'); return; }
    if (distance > 1.45) { this.message('NO READING', 'Move through the house and test another room with your field tools.'); return; }
    const evidence = EVIDENCE[ENTITIES[this.entityIndex].evidence[nearest]];
    if (this.activeTool !== evidence.tool) {
      const required = this.tools.find(tool => tool.id === evidence.tool)?.label ?? 'a specialist instrument';
      this.message('WRONG INSTRUMENT', 'This trace requires the ' + required + '. Switch tools with T or the TOOL button.');
      return;
    }
    this.found.add(nearest);
    this.cue(520);
    this.message('EVIDENCE RECORDED / ' + CLUE_SITES[nearest].name, evidence.name + ' — ' + evidence.description);
    this.updateHUD();
  }
  updateHUD() {
    this.progress.textContent = `EVIDENCE ${String(this.found.size).padStart(2, '0')} / ${String(CLUE_SITES.length).padStart(2, '0')}`;
    this.objective.textContent = this.found.size === CLUE_SITES.length ? 'Identify the entity in your journal' : 'Search rooms with field tools';
  }
  message(title, detail) {
    this.feedback.innerHTML = `<strong>${title}</strong><span>${detail}</span>`;
    this.feedback.classList.add('is-visible');
    this.feedbackTime = 4;
  }
  journal() {
    if (this.phase === 'journal') { this.phase = 'playing'; this.overlay.hidden = true; return; }
    if (this.phase !== 'playing') return;
    this.phase = 'journal';
    this.panel.scrollTop = 0;
    this.game.controls.resetInput();
    if (document.pointerLockElement) document.exitPointerLock();
    this.overlay.hidden = false;
    const evidence = CLUE_SITES.map((site, i) => `<div class="evidence-row ${this.found.has(i) ? 'found' : ''}"><span class="evidence-index">0${i+1}</span><div><strong>${this.found.has(i) ? EVIDENCE[ENTITIES[this.entityIndex].evidence[i]].name : 'Unrecorded signal'}</strong><small>${this.found.has(i) ? site.name + ' · ' + (this.tools.find(tool => tool.id === EVIDENCE[ENTITIES[this.entityIndex].evidence[i]].tool)?.label ?? 'FIELD TOOL') : 'No reading recorded yet'}</small></div><b>${this.found.has(i) ? '✓' : '—'}</b></div>`).join('');
    const choices = ENTITIES.map((entity, i) => `<button class="entity-choice" data-entity="${i}" ${this.found.size < CLUE_SITES.length ? 'disabled' : ''}><span><strong>${entity.name}</strong><small>${entity.evidence.map(key => EVIDENCE[key].name).join(' · ')}</small><small class="entity-tell">${entity.tell}</small></span><b>↗</b></button>`).join('');
    this.content.innerHTML = `<div class="case-kicker"><span class="live-dot"></span> INVESTIGATION JOURNAL <span class="case-number">${this.found.size} / ${CLUE_SITES.length} RECORDED</span></div><h2 id="session-title">Evidence <em>log.</em></h2><p class="case-lead">Match the evidence you found to an entity. The house is quiet while this journal is open.</p><p class="journal-scroll-hint">↓ SCROLL FOR ENTITY PROFILES AND CONTROLS</p><div class="journal-columns"><div><div class="section-label">01 / COLLECTED EVIDENCE</div>${evidence}</div><div><div class="section-label">02 / IDENTIFY ENTITY</div>${choices}<p class="journal-hint">${this.found.size < CLUE_SITES.length ? `Collect all ${CLUE_SITES.length} signals to unlock identification.` : 'Choose carefully. Your identification ends the case.'}</p></div></div><div class="journal-actions"><button class="case-secondary" id="close-journal">← RETURN TO INVESTIGATION</button><button class="case-secondary audio-toggle" id="toggle-audio">AUDIO: ${this.muted ? 'OFF' : 'ON'}</button></div>`;
    this.content.querySelector('#close-journal').addEventListener('click', () => this.journal());
    this.content.querySelector('#toggle-audio').addEventListener('click', event => { this.muted = !this.muted; if (this.audio) this.audio.master.gain.value = this.muted ? 0 : 1; try { localStorage.setItem('phantom-muted', String(this.muted)); } catch {} event.currentTarget.textContent = `AUDIO: ${this.muted ? 'OFF' : 'ON'}`; });
    this.content.querySelectorAll('[data-entity]').forEach(button => button.addEventListener('click', () => this.finish(Number(button.dataset.entity) === this.entityIndex ? 'success' : 'wrong')));
  }
  finish(result) {
    this.phase = 'result';
    this.panel.scrollTop = 0;
    this.game.controls.resetInput();
    this.overlay.hidden = false;
    this.vignette.style.opacity = '0';
    if (document.pointerLockElement) document.exitPointerLock();
    const success = result === 'success';
    const reward = this.progression.awardCase({ caseId: this.caseId, evidenceCount: this.found.size, correct: success });
    this.lastReward = reward;
    window.projectPhantom?.refreshProfileUI?.();
    const title = success ? 'Case <em>closed.</em>' : result === 'caught' ? 'You were <em>found.</em>' : 'The wrong <em>answer.</em>';
    const entity = ENTITIES[this.entityIndex].name;
    const detail = success ? `The evidence points to ${entity}. Your report is complete, and Blackthorn House can finally be understood.` : result === 'caught' ? 'The entity reached you before the investigation was complete. The house keeps its secrets for now.' : `The evidence did not support that identification. The signs point to ${entity}.`;
    const payout = reward ? `<div class="reward-grid"><div><span>CREDITS EARNED</span><strong>+${reward.credits.toLocaleString()}</strong></div><div><span>RESEARCH XP</span><strong>+${reward.xp} XP</strong></div></div>${reward.leveledUp ? `<p class="level-up-note">CLEARANCE PROMOTED · LEVEL ${reward.level}</p>` : ''}` : '<p class="journal-hint">This case has already been settled.</p>';
    this.content.innerHTML = `<div class="case-kicker"><span class="live-dot"></span> ${success ? 'INVESTIGATION COMPLETE' : 'INVESTIGATION ENDED'} <span class="case-number">CASE FILE 01</span></div><h1 id="session-title">${title}</h1><p class="case-lead">${detail}</p><div class="result-stat"><span>EVIDENCE RECORDED</span><strong>${String(this.found.size).padStart(2, '0')} <small>/ ${String(CLUE_SITES.length).padStart(2, '0')}</small></strong></div>${payout}<button class="case-primary" id="replay-case">INVESTIGATE AGAIN <span>↗</span></button><button class="case-secondary" id="return-base">RETURN TO OPERATIONS</button><div class="case-footer">BLACKTHORN HOUSE <span>END OF REPORT</span></div>`;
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
    this.setEntity(selectEntity(this.entityIndex, Math.random, this.progression.ownedTools));
    this.found.clear(); this.contactTime = 0; this.feedbackTime = 0; this.feedback.classList.remove('is-visible');
    this.refreshTools();
    this.setTool('emf-reader');
    this.game.isHiding=false;this.game.hasFlashlight=false;this.game.house.flashlightPickup.visible=true;this.game.house.closet.userData.doors.visible=true;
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
    this.feedbackTime -= dt;
    if (this.feedbackTime <= 0) this.feedback.classList.remove('is-visible');
    const ghost = this.game.ghostAI;
    if (ghost.state === 'hunt' && this.lastGhostState !== 'hunt') this.cue(120, 1.2);
    if (ghost.state === 'search' && this.lastGhostState === 'hunt') this.cue(205, .6);
    this.lastGhostState = ghost.state;
    const p = this.game.camera.position;
    const distance = ghost.group.visible ? Math.hypot(p.x - ghost.group.position.x, p.z - ghost.group.position.z) : 99;
    const threat = !this.game.isHiding && ghost.state === 'hunt' ? Math.max(0, 1 - distance / 5) : 0;
    this.vignette.style.opacity = String(threat * .85);
    if (!this.game.isHiding && ghost.state === 'hunt' && distance < .7 && ghost.hasLineOfSight(p)) this.contactTime += dt; else this.contactTime = Math.max(0, this.contactTime - dt * 2);
    if (this.contactTime > 1.4) this.finish('caught');
  }
}
