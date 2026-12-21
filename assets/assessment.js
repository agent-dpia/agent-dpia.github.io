// Display and consistency checks only. The optional SYN-M1 scale comes from
// 09-firemny-postup-a-prilohy.md. It never sets an answer or an Art. 36 outcome.
import {
  riskEnums,
  controlEnums
} from './definitions.js';

const matrix = [
  ['low', 'low', 'medium', 'medium'],
  ['medium', 'medium', 'medium', 'high'],
  ['medium', 'high', 'high', 'high'],
  ['high', 'high', 'critical', 'critical']
];
export function referenceLevel(severity, likelihood) {
  if (severity === 'unknown' || likelihood === 'unknown') return 'unknown';
  if (!/^Z[1-4]$/.test(severity) || !/^P[1-4]$/.test(likelihood)) return '';
  return matrix[+severity[1] - 1][+likelihood[1] - 1];
}

export function estimate(r, stage) {
  const level = r[stage + 'Level'],
    reason = r[stage + 'Reason'].trim();
  const expected = referenceLevel(r[stage + 'Severity'], r[stage + 'Likelihood']);
  const label = riskEnums.inherentLevel;
  const before = stage === 'inherent';
  const name = before ? 'Východiskové riziko' : 'Riziko po opatreniach';
  const value = label[level] || 'Neurčené';
  const differences = [];
  if (level && level !== 'unknown') {
    if (!expected || expected === 'unknown') differences.push(
      'Chýba podklad pre závažnosť alebo pravdepodobnosť. Zvážte voľbu „Nehodnotiteľné“.');
    if (!r.method.trim() || !r.horizon.trim()) differences.push('Doplňte metódu s verziou a obdobie hodnotenia.');
    if (!reason) differences.push('Vysvetlite dôvody odhadu.');
  }
  const different = level && expected && expected !== 'unknown' && level !== expected && level !== 'unknown';
  const comparison = different ? 'Podľa stupnice šablóny vychádza „' + label[expected] + '“, zvolili ste „' + value + '“.' : '';
  if (different && !(reason && r.owner.trim() && r.authority.trim() && r.evidence.trim()))
    differences.push('Pri vlastnej metóde alebo odchýlke doložte pravidlo, dôvod, podklad, autora a rozhodujúcu osobu.');
  if (!before && level && !r.residualBasis) differences.push('Odlíšte predpoklad od odhadu po skúške.');
  const message = [comparison, ...differences].filter(Boolean).join(' ');
  return {
    name,
    expected,
    message,
    pending: differences.length > 0,
    value
  };
}

export function controlState(c) {
  const state = c.state ? controlEnums.state[c.state] : 'zavedenie neurčené';
  const result = c.validation ? controlEnums.validation[c.validation] : 'výsledok skúšky chýba';
  return state + ' · ' + result;
}

export function riskState(r, flags = []) {
  const assessment = estimate(r, 'residual');
  const pending = assessment.pending || flags.some(x => x.path.startsWith('risks.' + r.id + '.') &&
    /\.(protection|conflict)$/.test(x.path));
  let level = 'Zostávajúce riziko zatiaľ nebolo určené.';
  if (r.residualLevel) {
    const basis = r.residualBasis === 'projected' ? 'Iba predpoklad po plánovaných zmenách' :
      r.residualBasis === 'validated' ? 'Odhad po skúške podľa záznamu' : 'Odhad bez uvedeného podkladu';
    level = basis + ' · ' + assessment.value + (pending ? ' · treba preveriť' : '');
  }
  const legal = {
    yes: 'Vysoké riziko pre ľudí zostáva. Preverte postup podľa článku 36.',
    no: 'Podľa posúdenia vysoké riziko pre ľudí nezostáva.',
    uncertain: 'Či zostáva vysoké riziko pre ľudí, ešte nevieme.',
    '': 'Vysoké riziko pre ľudí treba osobitne posúdiť.'
  };
  return level.replace(/\.?$/, '.') + ' ' + legal[r.legalHigh];
}

export const flowKeys = {
  source: 'Odkiaľ údaje prichádzajú?',
  data: 'Ktoré údaje?',
  purpose: 'Na čo?',
  system: 'V akom systéme?',
  recipient: 'Kto ich dostane?',
  country: 'V ktorej krajine?',
  retention: 'Ako dlho a ako ich vymaže?'
};
export const openFacts = () => ({
  law: '',
  link: '',
  need: '',
  sensitive: '',
  flows: []
});
export function factsText(p, id) {
  if (id === 'F09' && p.screening) return '';
  const d = p.guide?.facts;
  if (!d) return '';
  if (id === 'F25' && (d.law || d.link)) return [d.law && 'Právny predpis a ustanovenie · ' + d.law,
    d.link && 'Súvislosť s účelom · ' + d.link
  ].filter(Boolean).join('\n\n');
  if (id === 'F20') return d.flows.map((row, i) => 'Krok ' + (i + 1) + ' · ' +
    Object.keys(flowKeys).map((key, j) => ['Zdroj', 'Údaje', 'Účel', 'Systém', 'Príjemca', 'Krajina', 'Uchovanie a výmaz'][j] + ' – ' +
      (row[key].trim() || 'na overenie')).join(' / ')).join('\n\n');
  const state = id === 'F09' ? d.need : id === 'F27' ? d.sensitive : '';
  if (id==='F09' && state==='reviewed') return 'Skorší záznam uvádza preverenie potreby DPIA. Porovnajte ho s odbornou kartou.';
  return state === 'open' ? 'Ešte preverujeme.' : state === 'reviewed' ? 'Posúdené podľa priloženého odôvodnenia.' : '';
}
export function factsGap(p, id) {
  if (id === 'F09' && p.screening) return '';
  const d = p.guide?.facts;
  if (id === 'F25' && p.fields.F25.choices.includes('F25-03') && (!d?.law.trim() || !d?.link.trim()))
    return 'Doplňte konkrétny predpis, ustanovenie a súvislosť s účelom.';
  if (id === 'F20' && d?.flows.some(row => Object.values(row).some(v => !v.trim())))
    return 'Chýbajúce údaje doplňte alebo pokračujte s úlohou na overenie. Krok zostane otvorený.';
  if (id === 'F27' && d?.sensitive !== 'reviewed')
    return 'Potvrďte, či ste už preverili citlivé údaje a podmienky ich použitia.';
  return '';
}
