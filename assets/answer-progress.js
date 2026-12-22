import {keysFor} from './reuse.js';
import {pendingFor,uncertainCue,stale} from './adaptive-state.js';
import {complete, extraText} from './guide.js';
import {t} from './i18n.js';
import {hasDecisionResponse} from './decision-gap.js';
import {signalOpen} from './follow-ups.js';

// Status is a projection of the native answer, linked tasks, and case records.
// It says nothing about whether a particular processing operation is lawful.
const names = {
  empty: ['Nevyplnené','Not filled in'],
  waiting: ['Čakáme na informáciu','Waiting for information'],
  ready: ['Pripravené na posúdenie','Ready for assessment'],
  assessed: ['Posúdené','Assessed'],
  na: ['Neuplatňuje sa s odôvodnením','Not applicable with reasons']
};
export const stateLabel = (code,lang=t.locale) => names[code][lang==='en'?1:0];
export function hasEntry(p,id) {
  const a=p.fields[id];
  const reuse=p.guide?.reuse;
  if (reuse?.refs[id]?.length || keysFor(id).some(key=>reuse?.values[key]?.trim())) return true;
  if (a.text.trim() || a.choices.length || a.refs.trim() || a.reason.trim()) return true;
  if (id==='F09' && p.screening || p.guide?.signals?.[id]) return true;
  if (id==='F52' && hasDecisionResponse(p) ||
      id==='F46' && p.risks.some(r=>r.inherentLevel) ||
      id==='F48' && p.risks.some(r=>r.residualLevel) ||
      id==='F49' && p.controls.some(c=>c.owner || c.deadline) ||
      id==='F55' && Object.values(p.gates).some(gate=>gate.result)) return true;
  if (id==='F43' && p.risks.length || id==='F47' && p.controls.length ||
      id==='F57' && Object.values(p.decision).some(x=>x.trim())) return true;
  return !!extraText(p,id).trim();
}
export function progressCode(p,id) {
  const a=p.fields[id];
  if (pendingFor(p,id) || uncertainCue(p,id)) return 'waiting';
  if(stale(p,id)) return 'ready';
  if (complete(p,id)) return a.status==='na'?'na':'assessed';
  if (a.status==='waiting' || signalOpen(p,id)) return 'waiting';
  if (!hasEntry(p,id)) return 'empty';
  return 'ready';
}
export const progressLabel=(p,id,lang=t.locale)=>stateLabel(progressCode(p,id),lang);
export const fieldStates = (lang=t.locale)=>Object.fromEntries(
  Object.entries({'':'empty',working:'ready',waiting:'waiting',answered:'assessed',na:'na'}).map(([v,k])=>[v,stateLabel(k,lang)]));
