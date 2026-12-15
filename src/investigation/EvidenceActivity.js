// Evidence is created by a matching entity activity event, never by fixed room coordinates.
export class EvidenceActivity {
  constructor() {
    this.records = [];
    this.confirmedKeys = new Set();
    this.nextId = 1;
  }

  get pendingCount() {
    return this.records.filter(record => !record.consumed).length;
  }

  emit(position, signature, reason, catalog) {
    if (!position || !Array.isArray(signature) || !signature.length || !reason || !catalog) return null;

    // A behavior can only produce evidence explicitly associated with that behavior.
    // This prevents unrelated state changes from randomly fabricating clues.
    const key = signature.find(candidate => catalog[candidate]?.trigger === reason);
    if (!key || this.confirmedKeys.has(key) || this.records.some(record => !record.consumed && record.key === key)) return null;

    const record = {
      id: this.nextId++,
      key,
      x: Number(position.x) || 0,
      z: Number(position.z) || 0,
      reason,
      consumed: false
    };
    this.records.push(record);

    if (this.records.length > 24) {
      const oldest = this.records.findIndex(item => item.consumed);
      if (oldest >= 0) this.records.splice(oldest, 1);
      else this.records.shift();
    }
    return { ...record };
  }

  scan(position, toolId, catalog, radius = 2.6, canScan = () => true, preferredKey = null) {
    let nearest = null, nearestDistance = radius;
    let matching = null, matchingDistance = radius;
    for (const record of this.records) {
      if (record.consumed) continue;
      const distance = Math.hypot(position.x - record.x, position.z - record.z);
      if (distance > radius || !canScan(record)) continue;
      if (!nearest || distance < nearestDistance) {
        nearest = record;
        nearestDistance = distance;
      }
      // An explicitly aimed physical trace can take priority, but only
      // after the same range, occlusion, and instrument checks.
      if (catalog[record.key]?.tool === toolId && (!matching ||
          (matching.key !== preferredKey && (record.key === preferredKey || distance < matchingDistance)))) {
        matching = record;
        matchingDistance = distance;
      }
    }
    if (matching) {
      matching.consumed = true;
      this.confirmedKeys.add(matching.key);
      return { status: 'found', key: matching.key, reason: matching.reason };
    }
    if (!nearest) return { status: 'none' };
    const evidence = catalog[nearest.key];
    return { status: 'wrong-tool', key: nearest.key, requiredTool: evidence?.tool ?? null };
  }

  clear() {
    this.records.length = 0;
    this.confirmedKeys.clear();
    this.nextId = 1;
  }
}
