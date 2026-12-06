import assert from 'node:assert/strict';
import { Progression, TOOL_CATALOG, XP_LEVELS } from '../src/progression/Progression.js';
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

assert.equal(progression.buyTool('rf-detector').ok, true, 'eligible tool can be purchased');
assert.ok(progression.ownsTool('rf-detector'), 'purchased tool becomes owned');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 1, 'purchasing RF equipment makes compatible case profiles available');
assert.equal(progression.buyTool('rf-detector').reason, 'owned', 'owned tools cannot be purchased twice');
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

const restored = new Progression(storage);
assert.equal(restored.credits, progression.credits, 'credits persist after reload');
assert.equal(restored.level, progression.level, 'level persists after reload');
assert.ok(restored.ownsTool('writing-book'), 'purchases persist after reload');
assert.ok(restored.ownsTool('residue-sampler'), 'later purchases persist after reload');

const poor = new Progression(new MemoryStorage());
assert.equal(poor.buyTool('rf-detector').reason, 'level', 'level gate is checked before purchase');
assert.ok(XP_LEVELS.length >= 4, 'progression defines multiple level thresholds');
assert.equal(TOOL_CATALOG.length, 8, 'all current field tools appear in the supply catalog');

const adminStorage = new MemoryStorage();
const adminProfile = new Progression(adminStorage);
assert.deepEqual(adminProfile.grantAdminRewards({ levels: 3, credits: 500 }), {
  ok: true, previousLevel: 1, level: 4, levelsGranted: 3, creditsGranted: 500
}, 'admin rewards grant levels and credits together');
assert.equal(adminProfile.xp, XP_LEVELS[3], 'admin level grants use real XP thresholds');
assert.equal(adminProfile.credits, 500, 'admin credits update the normal profile balance');
assert.equal(new Progression(adminStorage).level, 4, 'admin level rewards persist after reload');
assert.equal(new Progression(adminStorage).credits, 500, 'admin credits persist after reload');
assert.equal(adminProfile.grantAdminRewards({ levels: -1, credits: 0 }).reason, 'invalid', 'negative admin rewards are rejected');
assert.equal(adminProfile.grantAdminRewards({ levels: 1.5, credits: 0 }).reason, 'invalid', 'fractional admin levels are rejected');
assert.equal(adminProfile.grantAdminRewards({ levels: 0, credits: 1000000001 }).reason, 'limit', 'admin credit grants have a safe upper bound');
assert.equal(adminProfile.grantAdminRewards({ levels: 99, credits: 0 }).reason, 'limit', 'admin levels cannot exceed maximum clearance');

console.log('PASS: progression economy, rewards, unlocks, purchases, compatible cases, duplicate protection, and persistence');
