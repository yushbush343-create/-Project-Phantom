import { ENTITIES, EVIDENCE, evidenceVariants } from './CaseFiles.js';

const NEXT_MARK = { unknown:'observed', observed:'excluded', excluded:'unknown' };

// Personal hypotheses are scoped to one investigation. Verified evidence is a
// read-only input to assessment, not part of undo, reset or mark state.
export class JournalNotes {
  constructor() { this.reset(); }

  reset() {
    this.marks = new Map();
    this.crossed = new Set();
    this.previous = null;
  }

  get hasMarks() { return this.marks.size > 0 || this.crossed.size > 0; }
  get canUndo() { return this.previous !== null; }
  mark(key) { return this.marks.get(key) ?? 'unknown'; }

  checkpoint() { this.previous = { marks:new Map(this.marks), crossed:new Set(this.crossed) }; }

  cycle(key) {
    if (!Object.prototype.hasOwnProperty.call(EVIDENCE,key)) return false;
    this.checkpoint();
    const next = NEXT_MARK[this.mark(key)];
    if (next === 'unknown') this.marks.delete(key);
    else this.marks.set(key,next);
    return next;
  }

  toggle(profile) {
    if (!ENTITIES.some(entity=>entity.profile===profile)) return false;
    this.checkpoint();
    if (this.crossed.delete(profile)) return false;
    this.crossed.add(profile);
    return true;
  }

  clear() {
    if (!this.hasMarks) return;
    this.checkpoint();
    this.marks.clear();
    this.crossed.clear();
  }

  undo() {
    if (!this.previous) return false;
    ({ marks:this.marks, crossed:this.crossed } = this.previous);
    this.previous = null;
    return true;
  }

  assess(entity, found) {
    let variants = evidenceVariants(entity);
    const verifiedConflict = [...found].find(key=>{
      const compatible = variants.filter(signature=>signature.includes(key));
      if (!compatible.length) return true;
      variants = compatible;
      return false;
    }) ?? null;
    let noteConflict = null;
    for (const [key, mark] of this.marks) {
      if (found.has(key)) continue;
      const compatible = variants.filter(signature=>signature.includes(key) === (mark === 'observed'));
      if (!compatible.length) {
        noteConflict = key;
        break;
      }
      variants = compatible;
    }
    return { verifiedConflict, noteConflict, crossed:this.crossed.has(entity.profile) };
  }
}
