// Each entity has a five-part evidence signature assembled from distinct field readings.
export const EVIDENCE = {
  cold: { name: 'Cold spot', description: 'A sudden drop in temperature. The air feels impossibly still.', tool: 'thermometer', trigger: 'state:patrol' },
  imprint: { name: 'Residual imprint', description: 'A lingering handprint, where no living hand has been.', tool: 'uv-light', trigger: 'state:manifest' },
  resonance: { name: 'Spirit resonance', description: 'A low frequency pulses through the floorboards.', tool: 'emf-reader', trigger: 'state:hunt' },
  displaced: { name: 'Displaced objects', description: 'Objects have shifted against the dust around them.', tool: 'motion-sensor', trigger: 'movement' },
  whisper: { name: 'Whispering', description: 'A fragment of a voice surfaces beneath the static.', tool: 'spirit-box', trigger: 'state:investigate' },
  static: { name: 'Radio static', description: 'A burst of interference repeats even after the receiver is silent.', tool: 'rf-detector', trigger: 'state:search' },
  ultraviolet: { name: 'Ultraviolet trace', description: 'A pale residue glows under the investigation light.', tool: 'uv-light', trigger: 'movement:trail' },
  writing: { name: 'Automatic writing', description: 'Unfamiliar words appear in a place that was clean moments ago.', tool: 'writing-book', trigger: 'writing-disturbance' },
  grid: { name: 'Laser Grid Interruption', description: 'A section of the projected grid breaks across disturbed furniture.', tool: 'laser-projector', trigger: 'foyer-rattle' },
  ectoplasm: { name: 'Spectral residue', description: 'A faint, cold film remains where the entity manifested.', tool: 'residue-sampler', trigger: 'state:cooldown' }
};

export const ENTITIES = [
  { name: 'The Revenant', profile: 'revenant', tell: 'Broad and relentless; it closes distance quickly during a hunt.', evidence: ['cold', 'imprint', 'resonance', 'displaced', 'whisper'] },
  { name: 'The Wraith', profile: 'wraith', tell: 'A narrow silhouette; it is unusually sensitive to distant sounds.', evidence: ['cold', 'displaced', 'whisper', 'ultraviolet', 'static'] },
  { name: 'The Echo', profile: 'echo', tell: 'A fractured halo; it lingers longer when searching for a lost target.', evidence: ['resonance', 'whisper', 'displaced', 'writing', 'ectoplasm'] },
  { name: 'The Poltergeist', profile: 'poltergeist', minClearance: 3, tell: 'Drawn to the foyer furniture; its hunt is steadier than the Revenant’s.', evidence: ['displaced', 'whisper', 'resonance', 'imprint', 'grid'] }
];

export const caseRoster = (clearance = 1) => ENTITIES.map((entity,index)=>({entity,index}))
  .filter(({entity})=>clearance >= (entity.minClearance ?? 1));

// Fresh cases prefer a different compatible profile when one is available.
export function selectEntity(previous = -1, random = Math.random, ownedTools = null, clearance = 1) {
  const roster = caseRoster(clearance);
  const owned = Array.isArray(ownedTools) ? new Set(ownedTools) : null;
  const compatible = owned ? roster.filter(({entity})=>entity.evidence.every(key=>owned.has(EVIDENCE[key]?.tool))) : roster;
  const pool = compatible.length ? compatible : roster.slice(0,1);
  const alternate = pool.filter(({index})=>index!==previous);
  const choices = alternate.length ? alternate : pool;
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))].index;
}
