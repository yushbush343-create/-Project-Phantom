import { ENTITIES, EVIDENCE } from './CaseFiles.js';
import { GHOST_DIARY } from './GhostDiaryData.js';

export function diaryStatus(entity, notes, found, eligible) {
  const {verifiedConflict,noteConflict,crossed}=notes.assess(entity,found);
  return crossed ? 'Crossed out by you'
    : verifiedConflict ? 'Ruled out · '+EVIDENCE[verifiedConflict].name
    : noteConflict ? 'Notes conflict · '+EVIDENCE[noteConflict].name
    : eligible ? 'Possible suspect' : 'Not available in this case';
}

export function ghostDiaryMarkup(profile, notes, found, available, discovered = () => []) {
  const entity=ENTITIES.find(candidate=>candidate.profile===profile);
  const kicker='<div class="case-kicker">BLACKTHORN INVESTIGATION JOURNAL <span class="case-number">GHOSTS</span></div>';
  if (!entity) {
    const count=ENTITIES.filter(ghost=>available.has(ghost.profile)&&
      diaryStatus(ghost,notes,found,true)==='Possible suspect').length;
    return `${kicker}<h2 id="session-title">Ghost <em>entries.</em></h2>
      <p class="case-lead">${count} on your case shortlist · Open any name to read its page, even if you crossed it out.</p>
      <div class="diary-index">${ENTITIES.map(ghost=>{
        const status=diaryStatus(ghost,notes,found,available.has(ghost.profile));
        return `<button type="button" data-diary-profile="${ghost.profile}" data-eliminated="${/^(Crossed out|Ruled out)/.test(status)}"><strong>${ghost.name}</strong><small>${status}</small></button>`;
      }).join('')}</div>`;
  }
  const entry=GHOST_DIARY[entity.profile];
  const eligible=available.has(entity.profile);
  const status=diaryStatus(entity,notes,found,eligible);
  const unlocked=discovered(entity.profile);
  const sealed=[0,1].map(i=>unlocked[i]
    ? `<li><mark>${unlocked[i]}</mark></li>`
    : '<li data-sealed>Sealed field note · Not yet observed</li>').join('');
  const readings=entity.evidence.map(key=>`<li>${EVIDENCE[key].name}</li>`).join('');
  return `${kicker}<button type="button" class="diary-back" id="diary-index">← All ghosts</button>
    <h2 id="session-title">${entity.name}</h2>
    <p data-diary-status>${status}</p>
    <div class="diary-spread">
      <section><h3>Archive account</h3><p class="diary-lore">${entry.lore}</p>
        <h3>Description &amp; behavior</h3><p data-diary-description>${entity.tell}</p>
        <h3>Possible readings</h3><ul class="diary-readings">${readings}${entity.profile==='mimic'?'<li>One borrowed trace</li>':''}</ul></section>
      <section><h3>Highlighted field traits</h3>
        <ol class="diary-traits">${entry.traits.map(trait=>`<li><mark>${trait}</mark></li>`).join('')}${sealed}</ol>
        ${eligible?`<button type="button" id="diary-cross" aria-pressed="${notes.crossed.has(entity.profile)}">${notes.crossed.has(entity.profile)?'Restore suspect':'Cross out suspect'}</button>`:''}
      </section>
    </div>`;
}
