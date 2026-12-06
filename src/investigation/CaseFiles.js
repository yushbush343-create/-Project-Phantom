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
  ectoplasm: { name: 'Spectral residue', description: 'A faint, cold film remains where the entity manifested.', tool: 'residue-sampler', trigger: 'state:cooldown' }
};

export const ENTITIES = [
  { name: 'The Revenant', profile: 'revenant', tell: 'Broad and relentless; it closes distance quickly during a hunt.', evidence: ['cold', 'imprint', 'resonance', 'displaced', 'whisper'] },
  { name: 'The Wraith', profile: 'wraith', tell: 'A narrow silhouette; it is unusually sensitive to distant sounds.', evidence: ['cold', 'displaced', 'whisper', 'ultraviolet', 'static'] },
  { name: 'The Echo', profile: 'echo', tell: 'A fractured halo; it lingers longer when searching for a lost target.', evidence: ['resonance', 'whisper', 'displaced', 'writing', 'ectoplasm'] }
];

// A fresh case never repeats the previous profile immediately. Random is injectable for tests.
export function selectEntity(previous = -1, random = Math.random, ownedTools = null) {
  let choices = ENTITIES.map((entity, index) => ({ entity, index }))
    .filter(({ index }) => index !== previous);
  if (Array.isArray(ownedTools)) {
    const owned = new Set(ownedTools);
    const compatible = choices.filter(({ entity }) =>
      entity.evidence.every(key => owned.has(EVIDENCE[key]?.tool))
    );
    if (compatible.length) choices = compatible;
    else choices = ENTITIES.map((entity, index) => ({ entity, index }))
      .filter(({ entity }) => entity.evidence.every(key => owned.has(EVIDENCE[key]?.tool)));
  }
  if (!choices.length) choices = ENTITIES.map((entity, index) => ({ entity, index }));
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))].index;
}
