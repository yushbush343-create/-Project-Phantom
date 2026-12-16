// Each case has five possible field readings. The Mimic borrows its fifth.
export const EVIDENCE = {
  cold: { name: 'Cold spot', description: 'A sudden drop in temperature. The air feels impossibly still.', tool: 'thermometer', trigger: 'state:patrol' },
  imprint: { name: 'Residual imprint', description: 'A lingering handprint, where no living hand has been.', tool: 'uv-light', trigger: 'state:manifest' },
  resonance: { name: 'Spirit resonance', description: 'A low frequency pulses through the floorboards.', tool: 'emf-reader', trigger: 'state:hunt' },
  displaced: { name: 'Displaced objects', description: 'Objects have shifted against the dust around them.', tool: 'motion-sensor', trigger: 'movement' },
  whisper: { name: 'Whispering', description: 'A fragment of a voice surfaces beneath the static.', tool: 'spirit-box', trigger: 'state:investigate' },
  static: { name: 'Radio static', description: 'A burst of interference repeats even after the receiver is silent.', tool: 'rf-detector', trigger: 'state:search' },
  ultraviolet: { name: 'Ultraviolet trace', description: 'A pale residue glows under the investigation light.', tool: 'uv-light', trigger: 'movement:trail' },
  writing: { name: 'Automatic writing', description: 'Unfamiliar words appear in a place that was clean moments ago.', tool: 'writing-book', trigger: 'writing-disturbance' },
  thread: { name: 'Thread Imprint', description: 'Under ultraviolet light, a broken seam appears where the fabric was pulled taut.', tool: 'uv-light', trigger: 'fabric-tension' },
  scorch: { name: 'Electrical Scorch', description: 'A fresh soot fan stains the fixture. The circuit still gives off an uneven electromagnetic pulse.', tool: 'emf-reader', trigger: 'fixture-surge' },
  grid: { name: 'Laser Grid Interruption', description: 'A section of the projected grid breaks across disturbed furniture.', tool: 'laser-projector', trigger: 'foyer-rattle' },
  ectoplasm: { name: 'Spectral residue', description: 'A faint, cold film remains where the entity manifested.', tool: 'residue-sampler', trigger: 'state:cooldown' }
};

export const ENTITIES = [
  { name: 'The Revenant', profile: 'revenant', tell: 'Relentless in a clear hall. It picks up speed as long as it keeps you in sight.', evidence: ['cold', 'imprint', 'resonance', 'displaced', 'whisper'] },
  { name: 'The Wraith', profile: 'wraith', tell: 'Hears distant sounds and lingers where they came from. Look for faint footprints under UV.', evidence: ['cold', 'displaced', 'whisper', 'ultraviolet', 'static'] },
  { name: 'The Echo', profile: 'echo', tell: 'Searches the last place it saw you, then checks a nearby passage. It stays in search longer than most ghosts.', evidence: ['resonance', 'whisper', 'displaced', 'writing', 'ectoplasm'] },
  { name: 'The Poltergeist', profile: 'poltergeist', minClearance: 3, tell: 'Drawn to the foyer furniture; its hunt is steadier than the Revenant’s.', evidence: ['displaced', 'whisper', 'resonance', 'imprint', 'grid'] },
  { name: 'The Mimic', profile: 'mimic', minClearance: 3, tell: 'Copies another entity’s habits. One borrowed trace can pass a field scan.', evidence: ['cold', 'imprint', 'displaced', 'static'] },
  { name: 'The Seamstress', profile: 'seamstress', minClearance: 4, tell: 'Haunts the sewing room and pulls nearby hanging fabric taut.', evidence: ['displaced', 'whisper', 'resonance', 'imprint', 'thread'] },
  { name: 'The Ashen', profile: 'ashen', minClearance: 4, tell: 'A burned presence that pulls the current from kitchen fixtures and leaves fresh soot.', evidence: ['displaced', 'whisper', 'resonance', 'imprint', 'scorch'] },
  { name: 'The Lurker', profile: 'lurker', minClearance: 4, tell: 'Whispers from blind corners and creeps closer when ignored. Direct flashlight light drives it back before a hunt.', evidence: ['displaced', 'whisper', 'resonance', 'writing', 'imprint'] },
  { name: 'The Pilgrim', profile: 'pilgrim', minClearance: 4, tell: 'Repeats a short route, with the same steps and taps at its crossings. It does not leave the circuit just to investigate a sound.', evidence: ['displaced', 'cold', 'imprint', 'resonance', 'ultraviolet'] },
  { name: 'The Drowned', profile: 'drowned', minClearance: 4, tell: 'Drips follow it through the laundry. It gains speed there during hunts but loses that advantage past the threshold.', evidence: ['cold', 'displaced', 'whisper', 'resonance', 'ultraviolet'] },
  { name: 'The Bellman', profile: 'bellman', minClearance: 4, tell: 'Three metallic chimes repeat at the caretaker’s bell. A single note can lure you into the wrong room.', evidence: ['resonance', 'writing', 'cold', 'imprint', 'whisper'] },
  { name: 'The Knocker', profile: 'knocker', minClearance: 4, tell: 'Two light knocks and a heavier third at a wooden frame. Knock back while it is quiet, then check the wood with UV.', evidence: ['imprint', 'writing', 'displaced', 'resonance', 'ultraviolet'] },
  { name: 'The Pale Child', profile: 'pale', minClearance: 4, tell: 'A small wooden toy rolls across the study when no one is touching it. Check where it settles, not where it started.', evidence: ['displaced', 'whisper', 'writing', 'imprint', 'ultraviolet'] },
  { name: 'The Gravedigger', profile: 'grave', minClearance: 4, tell: 'Gravel scrapes just inside the porch. Its damp tread marks only show up if you aim UV across the threshold.', evidence: ['ultraviolet', 'cold', 'resonance', 'writing', 'displaced'] },
  { name: 'The Usher', profile: 'usher', minClearance: 4, tell: 'Two metal latches turn in sequence along its route. The one that moves last carries a steady EMF reading.', evidence: ['resonance', 'displaced', 'writing', 'cold', 'imprint'] },
  { name: 'The Watcher', profile: 'watcher', minClearance: 4, tell: 'It holds the far end of a sightline while you look. Turn away and listen for it changing position. A flashlight alone does not drive it off.', evidence: ['whisper', 'ultraviolet', 'resonance', 'writing', 'cold'] },
  { name: 'The Rattler', profile: 'rattler', minClearance: 4, tell: 'One little object rolls, then a second skitters. Follow the last sound to where the second prop settles.', evidence: ['displaced', 'ultraviolet', 'writing', 'resonance', 'whisper'] },
  { name: 'The Hush', profile: 'hush', minClearance: 4, tell: 'The room tone dies near the fluttering tag, not throughout the house. Check that quiet patch for radio static.', evidence: ['static', 'cold', 'resonance', 'writing', 'imprint'] },
  { name: 'The Lantern', profile: 'lantern', minClearance: 4, tell: 'Nearby lamps flicker as it passes. A steady flashlight beam calms the lamp, not the ghost, and leaves an EMF reading.', evidence: ['resonance', 'writing', 'whisper', 'ultraviolet', 'imprint'] },
  { name: 'The Drifter', profile: 'drifter', minClearance: 4, tell: 'It never stays in one room for long. Its old room is briefly colder than the doorway it just crossed.', evidence: ['cold', 'displaced', 'whisper', 'writing', 'imprint'] },
  { name: 'The Wailer', profile: 'wailer', minClearance: 4, tell: 'A rising wail fades into the foyer. It can stain the wood where it ends without beginning a hunt.', evidence: ['ectoplasm', 'ultraviolet', 'resonance', 'cold', 'imprint'] },
  { name: 'The Collector', profile: 'collector', minClearance: 4, tell: 'Small possessions slide into a neat pile. Sweep the last item with ultraviolet light; it leaves your equipment alone.', evidence: ['ultraviolet', 'writing', 'imprint', 'cold', 'whisper'] },
  { name: 'The Marrow', profile: 'marrow', minClearance: 4, tell: 'Two dry clicks warn of a lunge. Break sight and it has to recover. The floor where it lunges holds an EMF pulse.', evidence: ['resonance', 'displaced', 'cold', 'whisper', 'writing'] },
  { name: 'The Bound', profile: 'bound', minClearance: 4, tell: 'It turns back at the old entry plate. The brass shifts and buzzes when it reaches the limit; during a hunt it can still follow you.', evidence: ['resonance', 'imprint', 'ultraviolet', 'cold', 'writing'] },
  { name: 'The Scribe', profile: 'scribe', minClearance: 4, tell: 'The register starts to write while it roams. Let go of the register and come back; it has changed the line.', evidence: ['writing', 'ultraviolet', 'cold', 'displaced', 'imprint'] },
  { name: 'The Fever', profile: 'fever', minClearance: 4, tell: 'The brass cup rattles faster the longer you linger in the living room. Step out and it quiets, but the saucer can retain an EMF reading.', evidence: ['resonance', 'cold', 'whisper', 'ultraviolet', 'imprint'] },
  { name: 'The Faceless', profile: 'faceless', minClearance: 4, tell: 'Its shape tears at the edge when you break sight during a hunt. Check the last place it held together with UV after the pursuit.', evidence: ['ultraviolet', 'cold', 'imprint', 'displaced', 'whisper'] },
  { name: 'The Undertaker', profile: 'undertaker', minClearance: 4, tell: 'It returns to the ledger after you confirm the disturbance. Inspect the new residue with the Sampler; your original evidence stays recorded.', evidence: ['displaced', 'ectoplasm', 'cold', 'imprint', 'writing'] },
  { name: 'The Mourner', profile: 'mourner', minClearance: 4, tell: 'Two sets of footsteps draw a low, grieving reply near the study. Listen there with the Spirit Box rather than following it blindly.', evidence: ['whisper', 'resonance', 'displaced', 'ultraviolet', 'imprint'] },
  { name: 'The Hollow', profile: 'hollow', minClearance: 4, tell: 'The room goes dead just before it hunts. After you get clear, check where the silence began with an RF Detector.', evidence: ['static', 'resonance', 'imprint', 'ultraviolet', 'writing'] },
  { name: 'The Widow', profile: 'widow', minClearance: 4, tell: 'It lingers at the study threshold when it is not watched. Look for an ultraviolet hand trace after the wood creaks.', evidence: ['ultraviolet', 'displaced', 'whisper', 'writing', 'cold'] }
];

// Every borrowed trace uses a starter instrument, even when the donor's
// ordinary case would require its own specialist rental.
const MIMIC_DISGUISES = [
  { behaviorProfile:'revenant', borrowedEvidence:'whisper' },
  { behaviorProfile:'wraith', borrowedEvidence:'ultraviolet' },
  { behaviorProfile:'echo', borrowedEvidence:'writing' },
  { behaviorProfile:'poltergeist', borrowedEvidence:'grid' }
];

export function rollGhostCase(entity, random = Math.random) {
  const disguise = entity.profile === 'mimic'
    ? MIMIC_DISGUISES[Math.floor(random()*MIMIC_DISGUISES.length)]
    : { behaviorProfile:entity.profile, borrowedEvidence:null };
  return { ...disguise, signature:disguise.borrowedEvidence
    ? [...entity.evidence,disguise.borrowedEvidence] : entity.evidence };
}

// Journal hypotheses never consult the active case's hidden disguise.
export const evidenceVariants = entity => entity.profile === 'mimic'
  ? MIMIC_DISGUISES.map(({borrowedEvidence})=>[...entity.evidence,borrowedEvidence])
  : [entity.evidence];

export const entityEligible = (entity, ownedTools, clearance) => Boolean(entity &&
  clearance >= (entity.minClearance ?? 1) &&
  (!ownedTools || entity.evidence.every(key=>ownedTools.includes(EVIDENCE[key].tool))));

export const caseRoster = (clearance = 1) => ENTITIES.map((entity,index)=>({entity,index}))
  .filter(({entity})=>entityEligible(entity,null,clearance));

// Fresh cases prefer a different compatible profile when one is available.
export function selectEntity(previous = -1, random = Math.random, ownedTools = null, clearance = 1) {
  const roster = caseRoster(clearance);
  const compatible = roster.filter(({entity})=>entityEligible(entity,ownedTools,clearance));
  const pool = compatible.length ? compatible : roster.slice(0,1);
  const alternate = pool.filter(({index})=>index!==previous);
  const choices = alternate.length ? alternate : pool;
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))].index;
}
