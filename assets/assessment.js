import {phrase, bindLabels, t} from './i18n.js';
// The optional SYN-M1 scale comes from 09-firemny-postup-a-prilohy.md.
// It does not determine the organisation's method or an Article 36 outcome.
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

// A source identifier, not a declaration that the controller adopted the
// method. Record the edition of the methodology rather than the app build.
export function referenceMethod(schema) {
  return 'SYN-M1 · AgentDPIA ' + schema.methodology + ' · Z1–Z4 × P1–P4';
}

// The period belongs to the risk record and is shared by the two estimates.
// Reuse is explicit, limited to existing risks and never replaces an entry.
export function shareHorizon(risks, source) {
  if (!risks.includes(source) || !source.horizon.trim()) return 0;
  const targets = risks.filter(row => !row.horizon.trim());
  for (const row of targets) row.horizon = source.horizon;
  return targets.length;
}

export function estimate(r, stage) {
  const level = r[stage + 'Level'],
    reason = r[stage + 'Reason'].trim();
  const expected = referenceLevel(r[stage + 'Severity'], r[stage + 'Likelihood']);
  const label = riskEnums.inherentLevel;
  const before = stage === 'inherent';
  const name = before ? phrase('Východiskové riziko') : phrase('Riziko po opatreniach');
  const value = label[level] || phrase('Neurčené');
  const differences = [];
  if (level && level !== 'unknown') {
    if (!expected || expected === 'unknown') differences.push(
      phrase('Chýba podklad pre závažnosť alebo pravdepodobnosť. Zvážte voľbu „Nehodnotiteľné“.'));
    if (!r.method.trim() && !r.horizon.trim()) differences.push(phrase('Doplňte metódu s verziou a obdobie hodnotenia.'));
    else if (!r.method.trim()) differences.push(t.locale==='en'?'Add the method and its version.':'Doplňte metódu a jej verziu.');
    else if (!r.horizon.trim()) differences.push(t.locale==='en'?'Add the assessment period.':'Doplňte obdobie hodnotenia.');
    if (!reason) differences.push(phrase('Vysvetlite dôvody odhadu.'));
  }
  const different = level && expected && expected !== 'unknown' && level !== expected && level !== 'unknown';
  const comparison = different ? phrase('Podľa stupnice šablóny vychádza „') + label[expected] + phrase('“, zvolili ste „') + value + phrase('“.') : '';
  if (different && !(reason && r.owner.trim() && r.authority.trim() && r.evidence.trim()))
    differences.push(phrase('Pri vlastnej metóde alebo odchýlke doložte pravidlo, dôvod, podklad, autora a rozhodujúcu osobu.'));
  if (!before && level && !r.residualBasis) differences.push(phrase('Odlíšte predpoklad od odhadu po skúške.'));
  const message = [comparison, ...differences].filter(Boolean).join(' ');
  return {
    name,
    expected,
    comparison,
    gaps: differences.join(' '),
    message,
    pending: differences.length > 0,
    value
  };
}

export function controlState(c) {
  const state = c.state ? controlEnums.state[c.state] : phrase('zavedenie neurčené');
  const result = c.validation ? controlEnums.validation[c.validation] : phrase('výsledok skúšky chýba');
  return state + ' · ' + result;
}

export function riskState(r, flags = []) {
  const assessment = estimate(r, 'residual');
  const impacted = flags.some(x => x.riskIds?.includes(r.id));
  const pending = impacted || assessment.pending || flags.some(x => x.path.startsWith('risks.' + r.id + '.') &&
    /\.(protection|conflict)$/.test(x.path));
  let level = phrase('Zostávajúce riziko zatiaľ nebolo určené.');
  if (r.residualLevel) {
    const basis = r.residualBasis === 'projected' ? phrase('Iba predpoklad po plánovaných zmenách') :
      r.residualBasis === 'validated' ? phrase('Odhad po skúške podľa záznamu') : phrase('Odhad bez uvedeného podkladu');
    level = basis + ' · ' + assessment.value + (pending ? phrase(' · treba preveriť') : '');
  }
  const legal = {
    yes: phrase('Vysoké riziko pre ľudí zostáva. Preverte postup podľa článku 36.'),
    no: pending || r.residualBasis !== 'validated' || !r.residualLevel || r.residualLevel === 'unknown'
      ? (t.locale === 'en'
        ? 'Recorded answer to “Does high risk remain?” · No. Reassess the current risk and Article 36 before relying on this answer.'
        : 'Zaznamenaná odpoveď na otázku „Zostáva vysoké riziko?“ · Nie. Pred použitím tohto záveru znovu posúďte aktuálne riziko a postup podľa článku 36.')
      : (t.locale === 'en'
        ? 'Recorded answer to “Does high risk remain?” · No.'
        : 'Zaznamenaná odpoveď na otázku „Zostáva vysoké riziko?“ · Nie.'),
    uncertain: phrase('Či zostáva vysoké riziko pre ľudí, ešte nevieme.'),
    '': phrase('Vysoké riziko pre ľudí treba osobitne posúdiť.')
  };
  return level.replace(/\.?$/, '.') + ' ' + legal[r.legalHigh];
}

export let flowKeys;
bindLabels(() => {
  flowKeys = {
    source: phrase('Odkiaľ údaje prichádzajú?'),
    data: phrase('Ktoré údaje?'),
    purpose: phrase('Na čo?'),
    system: phrase('V akom systéme?'),
    recipient: phrase('Kto ich dostane?'),
    country: phrase('V ktorej krajine?'),
    retention: phrase('Ako dlho a ako ich vymaže?')
  };
});
export const openFacts = () => ({
  law: '',
  link: '',
  need: '',
  sensitive: '',
  flows: []
});
// Article 6(3) applies to both 6(1)(c) and 6(1)(e). The fields record
// the user's evidence without deciding whether the cited law is sufficient.
export const needsLaw = choices => choices.includes('F25-03') || choices.includes('F25-05');
export function factsText(p, id) {
  if (id === 'F09' && p.screening) return '';
  const d = p.guide?.facts;
  if (!d) return '';
  if (id === 'F25' && (d.law || d.link)) return [d.law && phrase('Právny predpis a ustanovenie · ') + d.law,
    d.link && phrase('Súvislosť s účelom · ') + d.link
  ].filter(Boolean).join('\n\n');
  if (id === 'F20') return d.flows.map((row, i) => phrase('Krok ') + (i + 1) + ' · ' +
    Object.keys(flowKeys).map((key, j) => [phrase('Zdroj'), phrase('Údaje'), phrase('Účel'), phrase('Systém'), phrase('Príjemca'), phrase('Krajina'), phrase('Uchovanie a výmaz')][j] + ' – ' +
      (row[key].trim() || phrase('na overenie'))).join(' / ')).join('\n\n');
  const state = id === 'F09' ? d.need : id === 'F27' ? d.sensitive : '';
  if (id==='F09' && state==='reviewed') return phrase('Skorší záznam uvádza preverenie potreby DPIA. Porovnajte ho s odbornou kartou.');
  return state === 'open' ? phrase('Ešte preverujeme.') : state === 'reviewed' ? phrase('Posúdené podľa priloženého odôvodnenia.') : '';
}
export function factsGap(p, id) {
  if (id === 'F09' && p.screening) return '';
  const d = p.guide?.facts;
  if (id === 'F25' && needsLaw(p.fields.F25.choices) && (!d?.law.trim() || !d?.link.trim()))
    return phrase('Doplňte konkrétny predpis, ustanovenie a súvislosť s účelom.');
  if (id === 'F20' && d?.flows.some(row => Object.values(row).some(v => !v.trim())))
    return phrase('Chýbajúce údaje doplňte alebo pokračujte s úlohou na overenie. Krok zostane otvorený.');
  if (id === 'F27' && d?.sensitive !== 'reviewed')
    return phrase('Potvrďte, či ste už preverili citlivé údaje a podmienky ich použitia.');
  return '';
}
