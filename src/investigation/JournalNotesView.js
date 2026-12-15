import { EVIDENCE, caseRoster } from './CaseFiles.js';

const MARK_LABEL = { unknown:'Unknown', observed:'Observed', excluded:'Ruled out' };

export function personalConflict(notes, position) {
  if (!position.noteConflict) return '';
  const name = EVIDENCE[position.noteConflict].name;
  return notes.mark(position.noteConflict) === 'observed'
    ? `Your notes include ${name}, which this suspect does not leave.`
    : `Your notes rule out ${name}, which this suspect can leave.`;
}

export function notebookMarkup(notes, found, tools, clearing, available = caseRoster()) {
  const evidence = new Set(available.flatMap(({entity})=>entity.evidence));
  const marks = Object.entries(EVIDENCE).filter(([key])=>evidence.has(key)).map(([key,item]) => {
    const mark=notes.mark(key), label=MARK_LABEL[mark];
    const tool=tools.find(entry=>entry.id===item.tool)?.label ?? '';
    return `<button type="button" class="notebook-row" data-evidence-note="${key}" data-mark="${mark}" aria-label="${item.name}: ${label}. Cycle personal mark.">
      <span><strong>${item.name}</strong><small>${tool}${found.has(key) ? ' · FIELD CONFIRMED' : ''}</small></span><b>${label}</b></button>`;
  }).join('');
  const positions=available.map(({entity})=>notes.assess(entity,found));
  const shortlist=positions.filter(item=>!item.crossed&&!item.noteConflict&&!item.verifiedConflict).length;
  const roster=available.map(({entity},i)=>{
    const position=positions[i];
    const reason=position.verifiedConflict ? 'Field evidence: ' + EVIDENCE[position.verifiedConflict].name + ' does not match.'
      : personalConflict(notes,position) || 'No evidence conflict.';
    return `<button type="button" class="notebook-row" data-suspect-note="${entity.profile}" aria-pressed="${position.crossed}" aria-label="${entity.name}: ${position.crossed ? 'crossed out; restore suspect' : 'cross out suspect'}">
      <span><strong>${entity.name}</strong><small>${reason}</small></span><b>${position.crossed ? 'Restore' : 'Cross out'}</b></button>`;
  }).join('');
  const actions=clearing
    ? `<div class="notebook-confirm"><span>Clear your marks and cross-outs? Scanner evidence stays.</span><button id="keep-notes">Keep notes</button><button id="confirm-clear-notes">Clear notes</button></div>`
    : `<div class="notebook-tools"><button id="undo-note" ${notes.canUndo?'':'disabled'}>Undo</button><button id="clear-notes" ${notes.hasMarks?'':'disabled'}>Clear notes</button></div>`;
  return `<div class="case-kicker"><span class="live-dot"></span> INVESTIGATOR’S NOTEBOOK <span class="case-number">${shortlist} / ${available.length} ON SHORTLIST</span></div>
    <h2 id="session-title">My <em>notes.</em></h2>
    <p class="case-lead">Tap to cycle: Unknown → Observed → Ruled out. These are your notes, not scanner results.</p>
    <div class="journal-columns">
      <div><div class="section-label">01 / EVIDENCE MARKS</div>${marks}</div>
      <div><div class="section-label">02 / SUSPECT SHORTLIST</div>${roster}${actions}</div>
    </div>`;
}
