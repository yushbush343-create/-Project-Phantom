import { DEFAULT_FIELD_SKILL, fieldSkill, findFieldSkill } from './FieldSkills.js';
import { DEFAULT_FIELD_PERK, fieldPerk, findFieldPerk } from './FieldPerks.js';
import { DEFAULT_FIELD_CLASS, fieldClass, findFieldClass } from './FieldClasses.js';

export const XP_LEVELS = [0, 100, 250, 450, 700, 1000, 1400, 1850, 2350, 2900];

export const TOOL_CATALOG = [
  { id: 'emf-reader', label: 'EMF Reader', category: 'SIGNAL', description: 'Detects electromagnetic disturbances around active manifestations.', price: 0, level: 1, starter: true },
  { id: 'uv-light', label: 'UV Light', category: 'TRACE', description: 'Reveals residual imprints and ultraviolet trails.', price: 0, level: 1, starter: true },
  { id: 'thermometer', label: 'Thermometer', category: 'ENVIRONMENT', description: 'Measures unnatural temperature drops and cold spots.', price: 0, level: 1, starter: true },
  { id: 'motion-sensor', label: 'Motion Sensor', category: 'MOVEMENT', description: 'Tracks displaced objects and unexplained movement.', price: 0, level: 1, starter: true },
  { id: 'spirit-box', label: 'Spirit Box', category: 'AUDIO', description: 'Searches for direct voice fragments beneath radio noise.', price: 0, level: 1, starter: true },
  { id: 'flashlight', label: 'Flashlight', category: 'ILLUMINATION', description: 'A portable beam for navigating unlit rooms.', price: 0, level: 1, starter: true },
  { id: 'laser-projector', label: 'Laser Projector', category: 'OPTICAL', description: 'Projects a fine detection grid to reveal interruptions.', price: 0, level: 1, starter: true },
  { id: 'writing-book', label: 'Spirit Writing Book', category: 'INTERACTION', description: 'Records messages formed through unexplained contact.', price: 0, level: 1, starter: true },
  { id: 'video-camera', label: 'Video Camera', category: 'RECORDING', description: 'Records visual anomalies for later review.', price: 0, level: 1, starter: true },
  { id: 'rf-detector', label: 'RF Detector', category: 'SIGNAL', description: 'Separates repeating radio-frequency anomalies from ordinary interference.', price: 100, level: 2 },
  { id: 'residue-sampler', label: 'Residue Sampler', category: 'TRACE', description: 'Collects and analyzes spectral material left after manifestations.', price: 120, level: 4 },
  { id: 'backpack', label: 'Backpack', category: 'CARRY', description: 'A temporary field pack that expands carried equipment from four slots to eight.', price: 250, level: 2 }
];

export const STARTER_TOOLS = TOOL_CATALOG.filter(tool => tool.starter).map(tool => tool.id);
const STORAGE_KEY = 'project-phantom-profile-v1';
const RUN_PURCHASES_KEY = 'project-phantom-run-purchases-v1';
const ACTIVE_RUN_KEY = 'project-phantom-run-active-v1';
const LEGACY_RENTAL_PRICES = { 'rf-detector':180, 'residue-sampler':400, backpack:250 };

function levelForXP(xp) {
  let level = 1;
  for (let index = 1; index < XP_LEVELS.length; index += 1) {
    if (xp < XP_LEVELS[index]) break;
    level = index + 1;
  }
  return level;
}

function safeProfile(raw) {
  const xp = Number.isFinite(raw?.xp) && raw.xp >= 0 ? Math.floor(raw.xp) : 0;
  const credits = Number.isFinite(raw?.credits) && raw.credits >= 0 ? Math.floor(raw.credits) : 0;
  const level = levelForXP(xp);
  const ownedClasses = Array.isArray(raw?.ownedClasses)
    ? [...new Set(raw.ownedClasses.filter(id=>{const plan=findFieldClass(id);return plan?.price>0&&plan.level<=level;}))]
    : [];
  const equippedClassId = ownedClasses.includes(raw?.equippedClassId) ? raw.equippedClassId : DEFAULT_FIELD_CLASS.id;
  const ownedPerks = Array.isArray(raw?.ownedPerks)
    ? [...new Set(raw.ownedPerks.filter(id=>{const plan=findFieldPerk(id);return plan?.price>0&&plan.level<=level;}))]
    : [];
  const equippedPerkId = ownedPerks.includes(raw?.equippedPerkId) ? raw.equippedPerkId : DEFAULT_FIELD_PERK.id;
  const ownedSkills = Array.isArray(raw?.ownedSkills)
    ? [...new Set(raw.ownedSkills.filter(id=>{const plan=findFieldSkill(id);return plan?.price>0&&plan.level<=level;}))]
    : [];
  const equippedSkillId = ownedSkills.includes(raw?.equippedSkillId) ? raw.equippedSkillId : DEFAULT_FIELD_SKILL.id;
  return {
    xp,
    credits,
    level,
    ownedClasses,
    equippedClassId,
    ownedPerks,
    equippedPerkId,
    ownedSkills,
    equippedSkillId,
    rewardedCases: Array.isArray(raw?.rewardedCases) ? raw.rewardedCases.filter(id => typeof id === 'string').slice(-250) : []
  };
}

export class Progression {
  constructor(storage) {
    if (storage === undefined) {
      try { storage = globalThis.localStorage; } catch { storage = null; }
    }
    this.storage = storage;
    this.profile = this.load();
    this.caseActive = false;
    const pending = this.loadRunLoadout();
    this.runPurchases = pending.ids;
    this.runCosts = pending.costs;
    let interrupted = false;
    try { interrupted = this.storage?.getItem(ACTIVE_RUN_KEY) === 'true'; } catch {}
    if (interrupted) {
      this.runPurchases = [];
      this.runCosts = {};
      this.saveRunPurchases();
      try { this.storage?.removeItem(ACTIVE_RUN_KEY); } catch {}
    }
  }

  load() {
    if (!this.storage) return safeProfile(null);
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const profile = safeProfile(parsed);
      if (parsed && Object.hasOwn(parsed, 'ownedTools')) {
        try { this.storage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch {}
      }
      return profile;
    } catch {
      return safeProfile(null);
    }
  }

  save() {
    try { this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.profile)); } catch { /* Play remains available if storage is blocked. */ }
  }

  loadRunLoadout() {
    const ids = [], costs = {};
    try {
      const raw = JSON.parse(this.storage?.getItem(RUN_PURCHASES_KEY) || '[]');
      const legacy = Array.isArray(raw);
      const entries = legacy ? raw.map(id=>({id,paid:LEGACY_RENTAL_PRICES[id]})) : raw?.rentals;
      const valid = new Set(TOOL_CATALOG.filter(tool=>!tool.starter&&Number.isSafeInteger(tool.price)).map(tool=>tool.id));
      for(const {id,paid} of Array.isArray(entries) ? entries.filter(entry=>entry&&typeof entry==='object') : []) {
        if (!valid.has(id) || ids.includes(id) || !Number.isSafeInteger(paid) || paid<0) continue;
        ids.push(id);
        costs[id]=paid;
      }
    } catch { /* An unavailable receipt does not alter the credit balance. */ }
    return {ids,costs};
  }

  saveRunPurchases() {
    const rentals = this.runPurchases.filter(id=>Object.hasOwn(this.runCosts,id)).map(id=>({id,paid:this.runCosts[id]}));
    try { this.storage?.setItem(RUN_PURCHASES_KEY, JSON.stringify({rentals})); } catch { /* The current case can still use the in-memory receipt. */ }
  }

  beginInvestigation() {
    this.caseActive = true;
    try { this.storage?.setItem(ACTIVE_RUN_KEY, 'true'); } catch { /* The run remains playable without session persistence. */ }
  }

  get equippedClass() { return fieldClass(this.profile.equippedClassId); }
  ownsClass(id) { return id === DEFAULT_FIELD_CLASS.id || this.profile.ownedClasses.includes(id); }

  buyClass(id) {
    const item = findFieldClass(id);
    if (!item) return {ok:false,reason:'missing'};
    if (this.caseActive) return {ok:false,reason:'active-case'};
    if (this.ownsClass(id)) return {ok:false,reason:'owned'};
    if (this.level<item.level) return {ok:false,reason:'level'};
    if (this.credits<item.price) return {ok:false,reason:'credits'};
    this.profile.credits -= item.price;
    this.profile.ownedClasses.push(id);
    this.save();
    return {ok:true,item};
  }

  equipClass(id) {
    const item = findFieldClass(id);
    if (!item) return {ok:false,reason:'missing'};
    if (this.caseActive) return {ok:false,reason:'active-case'};
    if (!this.ownsClass(id) || this.level<item.level) return {ok:false,reason:'not-owned'};
    this.profile.equippedClassId = id;
    this.save();
    return {ok:true,item};
  }

  get equippedPerk() { return fieldPerk(this.profile.equippedPerkId); }
  ownsPerk(id) { return id === DEFAULT_FIELD_PERK.id || this.profile.ownedPerks.includes(id); }

  buyPerk(id) {
    const item = findFieldPerk(id);
    if (!item) return {ok:false,reason:'missing'};
    if (this.caseActive) return {ok:false,reason:'active-case'};
    if (this.ownsPerk(id)) return {ok:false,reason:'owned'};
    if (this.level<item.level) return {ok:false,reason:'level'};
    if (this.credits<item.price) return {ok:false,reason:'credits'};
    this.profile.credits -= item.price;
    this.profile.ownedPerks.push(id);
    this.save();
    return {ok:true,item};
  }

  equipPerk(id) {
    const item = findFieldPerk(id);
    if (!item) return {ok:false,reason:'missing'};
    if (this.caseActive) return {ok:false,reason:'active-case'};
    if (!this.ownsPerk(id) || this.level<item.level) return {ok:false,reason:'not-owned'};
    this.profile.equippedPerkId = id;
    this.save();
    return {ok:true,item};
  }

  get equippedSkill() { return fieldSkill(this.profile.equippedSkillId); }
  ownsSkill(id) { return id === DEFAULT_FIELD_SKILL.id || this.profile.ownedSkills.includes(id); }

  buySkill(id) {
    const item = findFieldSkill(id);
    if (!item) return {ok:false,reason:'missing'};
    if (this.caseActive) return {ok:false,reason:'active-case'};
    if (this.ownsSkill(id)) return {ok:false,reason:'owned'};
    if (this.level<item.level) return {ok:false,reason:'level'};
    if (this.credits<item.price) return {ok:false,reason:'credits'};
    this.profile.credits -= item.price;
    this.profile.ownedSkills.push(id);
    this.save();
    return {ok:true,item};
  }

  equipSkill(id) {
    const item = findFieldSkill(id);
    if (!item) return {ok:false,reason:'missing'};
    if (this.caseActive) return {ok:false,reason:'active-case'};
    if (!this.ownsSkill(id) || this.level<item.level) return {ok:false,reason:'not-owned'};
    this.profile.equippedSkillId = id;
    this.save();
    return {ok:true,item};
  }

  get level() { return this.profile.level; }
  get xp() { return this.profile.xp; }
  get credits() { return this.profile.credits; }
  paidFor(toolId) { return this.runCosts[toolId] ?? 0; }
  get runRentalSpend() { return this.runPurchases.reduce((sum,id)=>sum+this.paidFor(id),0); }
  get ownedTools() { return [...STARTER_TOOLS, ...this.runPurchases]; }
  ownsTool(toolId) { return STARTER_TOOLS.includes(toolId) || this.runPurchases.includes(toolId); }

  get nextLevelXP() {
    return XP_LEVELS[this.level] ?? null;
  }

  get levelProgress() {
    const next = this.nextLevelXP;
    if (next === null) return 100;
    const previous = XP_LEVELS[this.level - 1];
    return Math.max(0, Math.min(100, ((this.xp - previous) / (next - previous)) * 100));
  }

  awardCase({ caseId, evidenceCount = 0, correct = false } = {}) {
    if (typeof caseId !== 'string' || !caseId || this.profile.rewardedCases.includes(caseId)) return null;
    const evidence = Math.max(0, Math.min(5, Math.floor(Number(evidenceCount) || 0)));
    const xp = evidence * 15 + (correct ? 60 : 15);
    const credits = evidence * 20 + (correct ? 120 : 30);
    const previousLevel = this.level;
    this.profile.xp += xp;
    this.profile.credits += credits;
    this.profile.rewardedCases.push(caseId);
    this.profile.level = levelForXP(this.profile.xp);
    this.save();
    const rentalSpend = this.runRentalSpend;
    return { xp, credits, rentalSpend, netCredits:credits-rentalSpend, previousLevel, level:this.level, leveledUp:this.level>previousLevel };
  }

  grantAdminRewards({ levels = 0, credits = 0 } = {}) {
    if (!Number.isSafeInteger(levels) || !Number.isSafeInteger(credits) || levels < 0 || credits < 0) {
      return { ok: false, reason: 'invalid' };
    }
    if (levels > XP_LEVELS.length - this.level || credits > 1000000000 - this.credits) {
      return { ok: false, reason: 'limit' };
    }
    const previousLevel = this.level;
    if (levels > 0) {
      const targetLevel = this.level + levels;
      this.profile.xp = Math.max(this.profile.xp, XP_LEVELS[targetLevel - 1]);
      this.profile.level = levelForXP(this.profile.xp);
    }
    this.profile.credits += credits;
    this.save();
    return {
      ok: true,
      previousLevel,
      level: this.level,
      levelsGranted: this.level - previousLevel,
      creditsGranted: credits
    };
  }

  buyTool(toolId) {
    const tool = TOOL_CATALOG.find(item => item.id === toolId);
    if (!tool) return { ok: false, reason: 'missing' };
    if (tool.starter) return { ok: false, reason: 'starter' };
    if (tool.price === null || tool.price === undefined || tool.level === null || tool.level === undefined) return { ok: false, reason: 'unpriced' };
    if (this.runPurchases.includes(toolId)) return { ok: false, reason: 'purchased' };
    if (this.level < tool.level) return { ok: false, reason: 'level', requiredLevel: tool.level };
    if (this.credits < tool.price) return { ok: false, reason: 'credits', price: tool.price };
    this.profile.credits -= tool.price;
    this.runPurchases.push(toolId);
    this.runCosts[toolId] = tool.price;
    this.saveRunPurchases();
    this.save();
    return { ok: true, tool, temporary: true };
  }

  endInvestigation() {
    this.caseActive = false;
    const expired = [...this.runPurchases];
    this.runPurchases = [];
    this.runCosts = {};
    this.saveRunPurchases();
    try { this.storage?.removeItem(ACTIVE_RUN_KEY); } catch {}
    return expired;
  }
}
