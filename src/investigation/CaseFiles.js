// Each evidence signature is unique; the field guide is visible before identification.
export const EVIDENCE = {
  cold: { name: 'Cold spot', description: 'A sudden drop in temperature. The air feels impossibly still.' },
  imprint: { name: 'Residual imprint', description: 'A lingering handprint, where no living hand has been.' },
  resonance: { name: 'Spirit resonance', description: 'A low frequency pulses through the floorboards.' },
  displaced: { name: 'Displaced objects', description: 'Objects have shifted against the dust around them.' },
  whisper: { name: 'Whispering', description: 'A fragment of a voice surfaces beneath the static.' }
};

export const ENTITIES = [
  { name: 'The Revenant', evidence: ['cold', 'imprint', 'resonance'] },
  { name: 'The Wraith', evidence: ['cold', 'displaced', 'whisper'] },
  { name: 'The Echo', evidence: ['resonance', 'whisper', 'displaced'] }
];

// A fresh case never repeats the previous profile immediately. Random is injectable for tests.
export function selectEntity(previous = -1, random = Math.random) {
  const choices = ENTITIES.map((_, index) => index).filter(index => index !== previous);
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))];
}
