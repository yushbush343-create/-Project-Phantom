import assert from 'node:assert/strict';
import { Progression, TOOL_CATALOG, STARTER_TOOLS, XP_LEVELS } from '../src/progression/Progression.js';
import { selectEntity } from '../src/investigation/CaseFiles.js';

class MemoryStorage {
  constructor(seed = null) { this.data = new Map(seed ? [['project-phantom-profile-v1', JSON.stringify(seed)]] : []); }
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, value); }
  removeItem(key) { this.data.delete(key); }
}

const storage = new MemoryStorage();
const progression = new Progression(storage);
assert.equal(progression.level, 1, 'new profiles start at level one');
assert.equal(progression.credits, 0, 'new profiles start with no credits');
assert.deepEqual(progression.ownedTools, STARTER_TOOLS, 'nine starter tools are available every investigation');
assert.equal(STARTER_TOOLS.length, 9);
assert.equal(progression.ownsTool('flashlight'), true);
assert.equal(progression.ownsTool('video-camera'), true);

const reward = progression.awardCase({ caseId: 'case-001', evidenceCount: 5, correct: true });
assert.deepEqual({ credits: reward.credits, xp: reward.xp, level: reward.level }, { credits: 220, xp: 135, level: 2 });
assert.equal(progression.awardCase({ caseId: 'case-001', evidenceCount: 5, correct: true }), null);
assert.equal(progression.level, 2);
assert.equal(selectEntity(-1, () => 0, progression.ownedTools), 0);

assert.equal(progression.buyTool('rf-detector').ok, true, 'eligible specialist tool can be bought for this run');
assert.ok(progression.ownsTool('rf-detector'), 'run purchase is available during this investigation');
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 1);
assert.equal(progression.buyTool('rf-detector').reason, 'purchased', 'duplicate run purchase is rejected');
assert.equal(progression.buyTool('writing-book').reason, 'starter', 'starter equipment is never sold');
assert.equal(progression.credits, 120, 'specialist purchase deducts credits once');

progression.awardCase({ caseId: 'case-002', evidenceCount: 5, correct: true });
assert.equal(progression.level, 3);
assert.equal(progression.buyTool('residue-sampler').reason, 'level', 'level-locked tool cannot be bought early');
progression.awardCase({ caseId: 'case-003', evidenceCount: 5, correct: true });
progression.awardCase({ caseId: 'case-004', evidenceCount: 5, correct: true });
assert.equal(progression.level, 4);
assert.equal(progression.buyTool('residue-sampler').ok, true);
assert.equal(selectEntity(-1, () => 0.99, progression.ownedTools), 2);

const remainingCredits = progression.credits;
const restored = new Progression(storage);
assert.equal(restored.credits, remainingCredits, 'credits persist after reload');
assert.equal(restored.level, progression.level, 'level persists after reload');
assert.equal(restored.ownsTool('rf-detector'), true, 'pending run purchases survive reload before the investigation starts');
assert.equal(restored.ownsTool('residue-sampler'), true);
assert.equal(restored.runRentalSpend,220,'Snapshots report the paid prices for both rentals after reload');
assert.deepEqual(restored.ownedTools, [...STARTER_TOOLS, 'rf-detector', 'residue-sampler']);

assert.deepEqual(progression.endInvestigation().sort(), ['residue-sampler','rf-detector']);
assert.equal(progression.ownsTool('rf-detector'), false, 'run-end clears temporary equipment');
assert.equal(progression.credits, remainingCredits, 'ending a run does not remove remaining credits');
assert.equal(new Progression(storage).ownsTool('rf-detector'), false, 'expired specialist tools are not restored in a later session');

const interruptedStorage = new MemoryStorage({ xp: 100, credits: 500 });
const interruptedBuyer = new Progression(interruptedStorage);
assert.equal(interruptedBuyer.buyTool('rf-detector').ok, true);
interruptedBuyer.beginInvestigation();
const interruptedReload = new Progression(interruptedStorage);
assert.equal(interruptedReload.ownsTool('rf-detector'), false, 'a reload during an active investigation expires its temporary purchases');
assert.equal(interruptedReload.credits, 400, 'interrupted runs do not refund already-spent credits');

const legacyStorage = new MemoryStorage({
  xp: 250, credits: 75, ownedTools: ['emf-reader','rf-detector','residue-sampler'], rewardedCases: ['old-case']
});
const migrated = new Progression(legacyStorage);
migrated.save();
assert.equal(migrated.level, 3, 'legacy profile level is reconstructed from saved XP');
assert.equal(migrated.credits, 75, 'legacy credits are preserved');
assert.equal(migrated.ownsTool('rf-detector'), false, 'legacy permanent specialist ownership is not migrated');
assert.deepEqual(migrated.profile.rewardedCases, ['old-case'], 'duplicate reward protection survives migration');
assert.equal(JSON.parse(legacyStorage.getItem('project-phantom-profile-v1')).ownedTools, undefined, 'saved profile no longer persists tool ownership');

const poor = new Progression(new MemoryStorage());
assert.equal(poor.buyTool('rf-detector').reason, 'level', 'level gate is checked before purchase');
assert.ok(XP_LEVELS.length >= 4);
assert.equal(TOOL_CATALOG.length, 12, 'nine starter tools, two specialists, and backpack appear in catalog');
const backpackLocked = new Progression(new MemoryStorage({ xp: 0, credits: 1000 }));
assert.equal(backpackLocked.buyTool('backpack').reason, 'level', 'backpack is locked until level two');
const backpackPoor = new Progression(new MemoryStorage({ xp: 100, credits: 249 }));
assert.equal(backpackPoor.buyTool('backpack').reason, 'credits', 'backpack purchase rejects insufficient credits');
const backpackStorage = new MemoryStorage({ xp: 100, credits: 300 });
const backpackBuyer = new Progression(backpackStorage);
const backpackPurchase = backpackBuyer.buyTool('backpack');
assert.equal(backpackPurchase.ok, true, 'level-two investigator can buy the backpack');
assert.equal(backpackPurchase.tool.price, 250, 'backpack costs 250 credits');
assert.equal(backpackBuyer.credits, 50, 'backpack purchase deducts 250 credits exactly once');
assert.equal(backpackBuyer.ownsTool('backpack'), true, 'purchased backpack is available for this investigation');
assert.equal(backpackBuyer.buyTool('backpack').reason, 'purchased', 'backpack cannot be purchased twice in one run');
const pendingBackpack = new Progression(backpackStorage);
assert.equal(pendingBackpack.ownsTool('backpack'), true, 'backpack purchase survives reload before a case starts');
assert.deepEqual(pendingBackpack.endInvestigation(), ['backpack'], 'backpack expires when the investigation ends');
assert.equal(new Progression(backpackStorage).ownsTool('backpack'), false, 'backpack is not permanently owned');
assert.equal(new Progression(backpackStorage).credits, 50, 'ending the run does not refund the backpack purchase');

const rentals = new Progression(new MemoryStorage({xp:450,credits:500}));
assert.equal(rentals.buyTool('residue-sampler').tool.price,120);
assert.equal(rentals.credits,380,'rental debited once upon ordering');
const echoWin = rentals.awardCase({caseId:'echo-win',evidenceCount:1,correct:true});
assert.deepEqual([echoWin.credits,echoWin.rentalSpend,echoWin.netCredits,rentals.credits],[140,120,20,520]);
assert.equal(rentals.awardCase({caseId:'echo-win',evidenceCount:1,correct:true}),null);
assert.equal(rentals.credits,520);
rentals.endInvestigation();
assert.equal(rentals.runRentalSpend,0);
assert.equal(rentals.buyTool('rf-detector').tool.price,100);
const failed = rentals.awardCase({caseId:'wraith-failed',evidenceCount:1});
assert.deepEqual([failed.credits,failed.rentalSpend,failed.netCredits,rentals.credits],[50,100,-50,470]);

const olderReceipt = new MemoryStorage({xp:450,credits:170});
olderReceipt.setItem('project-phantom-run-purchases-v1',JSON.stringify(['rf-detector','residue-sampler','backpack','rf-detector']));
const upgraded = new Progression(olderReceipt);
assert.equal(upgraded.credits,170,'migration never changes previously charged credits');
assert.equal(upgraded.runRentalSpend,830,'legacy pending gear is reported at the prices that were actually charged');
upgraded.saveRunPurchases();
assert.equal(new Progression(olderReceipt).runRentalSpend,830,'legacy spend survives storage migration');

const adminStorage = new MemoryStorage();
const adminProfile = new Progression(adminStorage);
assert.deepEqual(adminProfile.grantAdminRewards({ levels: 3, credits: 500 }), {
  ok: true, previousLevel: 1, level: 4, levelsGranted: 3, creditsGranted: 500
});
assert.equal(adminProfile.xp, XP_LEVELS[3]);
assert.equal(adminProfile.credits, 500);
assert.equal(new Progression(adminStorage).level, 4);
assert.equal(new Progression(adminStorage).credits, 500);
assert.equal(adminProfile.grantAdminRewards({ levels: -1, credits: 0 }).reason, 'invalid');
assert.equal(adminProfile.grantAdminRewards({ levels: 1.5, credits: 0 }).reason, 'invalid');
assert.equal(adminProfile.grantAdminRewards({ levels: 0, credits: 1000000001 }).reason, 'limit');
assert.equal(adminProfile.grantAdminRewards({ levels: 99, credits: 0 }).reason, 'limit');

console.log('PASS: progression rewards, nine starter tools, temporary purchases, migration, admin rewards, and persistence');
