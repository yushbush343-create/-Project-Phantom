// Evidence is created by entity activity, never by predefined room coordinates.
export class EvidenceActivity {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.records = [];
    this.confirmedKeys = new Set();
    this.nextId = 1;
  }

  get pendingCount() {
    return this.records.filter(record => !record.consumed).length;
  }

  emit(position, signature, reason = 'activity') {
    if (!position || !Array.isArray(signature) || signature.length === 0) return null;
    const counts = new Map(signature.map(key => [key, this.confirmedKeys.has(key) ? 1 : 0]));
    for (const record of this.records) {
      if (!record.consumed && counts.has(record.key)) counts.set(record.key, counts.get(record.key) + 1);
    }
    const minimum = Math.min(...counts.values());
    const choices = signature.filter(key => counts.get(key) === minimum);
    const key = choices[Math.min(choices.length - 1, Math.floor(this.random() * choices.length))];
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

  scan(position, toolId, catalog, radius = 2.6) {
    let nearest = null, nearestDistance = radius;
    let matching = null, matchingDistance = radius;
    for (const record of this.records) {
      if (record.consumed) continue;
      const distance = Math.hypot(position.x - record.x, position.z - record.z);
      if (distance > radius) continue;
      if (distance < nearestDistance) {
        nearest = record;
        nearestDistance = distance;
      }
      if (catalog[record.key]?.tool === toolId && distance < matchingDistance) {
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
