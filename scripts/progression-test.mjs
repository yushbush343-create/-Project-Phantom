import assert from 'node:assert/strict';
import { Progression, TOOL_CATALOG, XP_LEVELS } from '../src/progression/Progression.js';
import { selectEntity } from '../src/investigation/CaseFiles.js';
import { selectEntity } from '../src/investigation/CaseFiles.js';

class MemoryStorage {
  constructor() { this.data = new Map(); }
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, value); }
}

const storage = new MemoryStorage();
const progression = new Progression(storage);
assert.equal(progression.level, 1, 'new profiles start at level one');
assert.equal(progression.credits, 0, 'new profiles start with no credits');
assert.deepEqual(progression.ownedTools, ['emf-reader', 'uv-light', 'thermometer', 'motion-sensor', 'spirit-box'], 'starter kit contains five essential tools');

const reward = progression.awardCase({ caseId: 'case-001', evidenceCount: 5, correct: true });
assert.deepEqual({ credits: reward.credits, xp: reward.xp, level: reward.level }, { credits: 220, xp: 135, level: 2 }, 'successful research awards evidence and identification rewards');
assert.equal(progression.awardCase({ caseId: 'case-001', evidenceCount: 5, correct: true }), null, 'a case cannot pay rewards twice');
assert.equal(progression.level, 2, 'earned XP advances the profile level');

assert.equal(selectEntity(-1, () => 0, progression.ownedTools), 0, 'starter equipment only generates cases it can fully investigate');

assert.equal(selectEntity(-1, () => 0, progression.ownedTools), 0, 'starter equipment only generates cases it can fully investigate');

const rf = TOOL_CATALOG.find(tool => tool.id === 'rf-detector');
assert.equal(progression.buyTool('rf-detector').ok, true, 'eligible tool can be purchased');
assert.ok(progression.ownsTool('rf-detector'), 'purchased tool becomes owned');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 1, 'purchasing RF equipment makes compatible case profiles available');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 1, 'purchasing RF equipment makes compatible case profiles available');
assert.equal(progression.buyTool('rf-detector').reason, 'owned', 'owned tools cannot be purchased twice');

const writing = TOOL_CATALOG.find(tool => tool.id === 'writing-book');
assert.equal(progression.buyTool('writing-book').reason, 'level', 'level-locked tool cannot be bought early');
progression.awardCase({ caseId: 'case-002', evidenceCount: 5, correct: true });
assert.equal(progression.level, 3, 'second successful case advances to level three');
assert.equal(progression.buyTool('writing-book').ok, true, 'tool unlocks at its required level');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 1, 'incomplete specialist kits never generate impossible cases');
progression.awardCase({ caseId: 'case-003', evidenceCount: 5, correct: true });
progression.awardCase({ caseId: 'case-004', evidenceCount: 5, correct: true });
assert.equal(progression.level, 4, 'later research unlocks the fourth clearance level');
assert.equal(progression.buyTool('residue-sampler').ok, true, 'level-four specialist tool can be purchased');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 2, 'fully owned specialist kit unlocks the Echo case profile');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 1, 'incomplete specialist kits never generate impossible cases');
progression.profile.credits += 400;
assert.equal(progression.buyTool('residue-sampler').ok, true, 'level-four specialist tool can be purchased');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 2, 'fully owned specialist kit unlocks the Echo case profile');

const restored = new Progression(storage);
assert.equal(restored.credits, progression.credits, 'credits persist after reload');
assert.equal(restored.level, progression.level, 'level persists after reload');
assert.ok(restored.ownsTool('writing-book'), 'purchases persist after reload');

const poor = new Progression(new MemoryStorage());
assert.equal(poor.buyTool('rf-detector').reason, 'level', 'level gate is checked before purchase');
assert.ok(XP_LEVELS.length >= 4, 'progression defines multiple level thresholds');
console.log('PASS: progression economy, rewards, unlocks, purchases, duplicate protection, and persistence');
