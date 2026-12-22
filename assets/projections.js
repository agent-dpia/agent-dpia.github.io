import {phrase} from './i18n.js';
// Read-only views. The source worksheets in a backup hold only the user's manual entries.
import {screenIssues, screenPrompts} from './screening.js';
import {purposeRows, purposeGaps} from './purposes.js';

export function projectedSheet(p, id) {
  const saved = p.worksheets[id];
  if (id === 'k02' && p.screening) {
    const screen = screenPrompts(p);
    const prompts = Object.fromEntries(Object.entries(saved.prompts).map(([key, text]) =>
      [key, [screen[key], text.trim() && phrase('Doplnenie z odbornej karty · ') + text].filter(Boolean).join('\n\n')]));
    return {...saved, status:screenIssues(p).length ? 'working' : 'answered', prompts};
  }
  if (id === 'k03' && p.purposes?.length) {
    const rows = [...purposeRows(p), ...saved.tables.t0];
    const missing = purposeGaps(p).length || saved.status === 'na' ||
      saved.tables.t0.some(row => row.values.some(value => !value.trim()));
    return {...saved, status:missing ? 'working' : 'answered', tables:{t0:rows}};
  }
  return saved;
}
export function screeningGap(p) {
  if (p.screening) return screenIssues(p)[0]?.message || '';
  const sheet = p.worksheets.k02;
  if (sheet.status === 'answered' && Object.values(sheet.prompts).every(v=>v.trim())) return '';
  return phrase('Preverte potrebu DPIA vrátane kritérií a zoznamov príslušných úradov. Otvorte screening alebo doplňte odbornú kartu.');
}

export function usesNewFormat(p) {
  return !!p.guide?.context || !!p.guide?.drafting || ['screenOnly','screening','screenStep','purposes'].some(k=>Object.hasOwn(p,k)) ||
    (Array.isArray(p.system?.actions) && p.system.actions.some(row=>row && Object.hasOwn(row,'details')));
}
