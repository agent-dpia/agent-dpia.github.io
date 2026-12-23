import {dpoExcluded} from './dpo-status.js';
// The choice IDs belong to the unchanged source template. A selection made
// there is never enough to infer that a controller took an actual decision.
const choiceState = {
  'F57-01':'analysis', 'F57-02':'conditional', 'F57-03':'phase',
  'F57-04':'rework', 'F57-05':'article36'
};

export function decisionConflict(p) {
  const state = p.decision?.state;
  if (!state) return false;
  const note = p.fields?.F57;
  return note?.status === 'na' || !!note?.choices?.some(key => choiceState[key] !== state);
}

// Call only after an explicit change of the controller's recorded choice.
// Preserve notes, evidence, tasks and the distinction between draft and review.
export function syncDecisionChoice(p) {
  const note = p.fields.F57;
  if (note.status === 'na') return;
  note.choices = [];
  if (note.status !== 'waiting') note.status = 'working';
}

// Copying the DPO's recommendation alone must not count as a response.
// Compare the source verbatim, not keywords in a controller's own account.
export function hasDecisionResponse(p) {
  const text = p.decision?.dpo?.trim();
  const advice = p.fields?.F51?.text?.trim();
  if (!text) return false;
  return !advice || ![advice, 'Rada DPO · ' + advice, 'DPO advice · ' + advice].includes(text);
}

// Completeness of the record, never a permission or a compliance finding.
// Substantive checks including conflicts with a launch remain in checkProject.
export function decisionGap(p, lang='sk') {
  const en = lang === 'en';
  const d = p.decision || {};
  if (!Object.values(choiceState).includes(d.state)) return en ?
    'Record the controller’s actual decision or leave the question open and assign a task.' :
    'Zaznamenajte rozhodnutie prevádzkovateľa alebo ponechajte otázku otvorenú a pridajte úlohu.';
  if (decisionConflict(p)) return en ?
    'Reconcile the earlier answer with the recorded decision.' :
    'Zosúlaďte pôvodnú odpoveď so zaznamenaným rozhodnutím.';
  const questions = [
    ['scope','Na ktorú fázu a nastavenia sa rozhodnutie vzťahuje?', 'Which phase and settings does the decision cover?'],
    ['actor','Kto za prevádzkovateľa rozhodol?', 'Who decided on behalf of the controller?'],
    ['authority','Aké oprávnenie mala táto osoba rozhodnúť?', 'What authority did this person have to decide?'],
    ['date','Kedy bolo rozhodnutie prijaté?', 'When was the decision taken?'],
    ['conditions','Aké podmienky platia a kto ich má splniť?', 'What conditions apply and who must meet them?'],
    ['dpo','Čo odporučila zodpovedná osoba a ako prevádzkovateľ reagoval?', 'What did the DPO advise and how did the controller respond?'],
    ['review','Kedy alebo pri akej zmene rozhodnutie prehodnotíte?', 'When or after what change will you review the decision?']
  ];
  const missing = questions.find(([key]) => key === 'dpo' ? !dpoExcluded(p) && !hasDecisionResponse(p) : !d[key]?.trim());
  return missing ? missing[en ? 2 : 1] : '';
}
