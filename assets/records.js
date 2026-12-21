import {
  h,
  button,
  field,
  sourceDetails,
  confirmAction
} from './ui.js';
import {
  action,
  jump,
  div,
  para,
  head,
  fold,
  callout,
  choice,
  icon
} from './components.js';
import {
  order,
  nameOf,
  attachGuide,
  suggested,
  matchedControls,
  linked,
  checks
} from './guide.js';
import {
  createRisk,
  createControl,
  createEvidence,
  LIMITS,
  checkProject
} from './model.js';
import {
  riskFields,
  riskEnums,
  controlFields,
  controlEnums,
  evidenceFields,
  evidenceEnums,
  evidenceClasses,
  gateFields,
  gateEnums,
  decisionFields,
  decisionEnums
} from './definitions.js';
import {
  recordName
} from './report.js';
import {
  evidencePicker,
  relatedRecords
} from './workspace.js';

import {
  estimate,
  riskState,
  controlState
} from './assessment.js';
import {
  trial
} from './prompts.js';
import {
  fieldText
} from './guide.js';

import { catalogName, severity, probability } from './catalog-names.js';
import { t, lower } from './i18n.js';

const label = x => catalogName(x.id) || x.title;
const types = {
  risks: {
    name: 'Riziká pre ľudí',
    desc: 'Vyberte situáciu, ktorá u vás môže nastať. Opíšte, čo by znamenala pre konkrétneho človeka. Zvážte aj bežnú prevádzku bez poruchy.',
    add: 'Vlastné riziko',
    new: 'Nové riziko',
    defs: riskFields,
    enums: riskEnums,
    create: createRisk,
    groups: [
      ['Čo sa môže stať?', 'title type cause harm scope owner'],
      ['Ako budete riziko hodnotiť?', 'phase configuration method horizon assumptions'],
      ['Aká ochrana je v návrhu?', 'baseline initialControls critical initialState validation'],
      ['Aké vážne je východiskové riziko?', 'inherentSeverity inherentLikelihood inherentLevel inherentReason'],
      ['Čo ešte zmeníte?', 'additionalControls sideEffects deadline'],
      ['Čo zostane po opatreniach?',
        'residualSeverity residualLikelihood residualLevel residualBasis residualScope residualReason legalHigh legalHighReason'
      ],
      ['Rozhodnutie a ďalšia kontrola', 'authority decision dpo monitoring review'],
      ['Označenie a podklady', 'code evidence refs']
    ]
  },
  controls: {
    name: 'Opatrenia a skúšky',
    desc: 'Pri každom opatrení odlíšte plán, skutočné zavedenie a výsledok overenia. Vopred určte, podľa čoho skúška uspeje.',
    add: 'Vlastné opatrenie',
    new: 'Nové opatrenie',
    defs: controlFields,
    enums: controlEnums,
    create: createControl,
    groups: [
      ['Ako chcete chrániť ľudí?', 'title description reason scope state owner deadline'],
      ['Čo je nevyhnutné pred spustením?', 'critical criticalReason configuration prerequisites'],
      ['Ako bude vyzerať skúška?', 'verifier method cases criterion positive negative testData'],
      ['Rozsah a opakovanie skúšky', 'testBranch observability repetitions metric horizon'],
      ['Čo sa podarilo overiť?', 'date results limits validation evidence'],
      ['Ako budete pokračovať?', 'remediation retest review'],
      ['Označenie a ďalšie väzby', 'code refs']
    ]
  },
  evidence: {
    name: 'Podklady k posúdeniu',
    desc: 'Uveďte, čím svoje tvrdenia doložíte a kde sa to dá overiť. Do aplikácie sa uloží popis a odkaz. Samotné súbory ostávajú u vás.',
    add: 'Pridať podklad',
    new: 'Nový podklad',
    defs: evidenceFields,
    enums: evidenceEnums,
    create: createEvidence,
    groups: [
      ['Čím to doložíte?', 'code content location status reason'],
      ['Čo podklad pokrýva?', 'scope configuration version limits refs'],
      ['Kto ho overil a dokedy platí?', 'owner verifier date validUntil invalidation']
    ]
  }
};
export const recordGroups = types;
const easy = {
  content: 'Čo podklad dokazuje?',
  initialValidation: 'Aká skúška už prebehla?',
  testData: 'Odkiaľ pochádzajú skúšobné údaje a smiete ich použiť?',
  cases: 'Ktoré prípady preskúšate a čo očakávate?',
  repetitions: 'Ktorú verziu skúšky a koľko opakovaní použijete?',
  prerequisites: 'Čo musí byť pripravené pred skúškou?',
  title: 'Názov',
  type: 'Kedy môže situácia nastať?',
  cause: 'Čo ju spôsobí a ako prebehne?',
  harm: 'Komu môže vzniknúť ujma a aké právo môže byť dotknuté?',
  scope: 'Ktorej činnosti, osôb a údajov sa to týka?',
  phase: 'Fáza používania',
  configuration: 'Verzia a konkrétne nastavenia',
  owner: 'Kto za to zodpovedá?',
  method: 'Použitá metóda a jej verzia',
  horizon: 'Obdobie hodnotenia',
  baseline: 'Čo zahŕňa východiskový návrh?',
  initialControls: 'S čím v návrhu počítate?',
  critical: 'Je opatrenie nevyhnutné pre túto fázu?',
  initialState: 'Čo už skutočne funguje?',
  inherentSeverity: 'Závažnosť ujmy',
  inherentLikelihood: 'Pravdepodobnosť',
  inherentLevel: 'Úroveň rizika pred ďalšími opatreniami',
  inherentReason: 'Ako ste k tomuto odhadu dospeli?',
  additionalControls: 'Ako ďalšia ochrana zníži riziko?',
  sideEffects: 'Nové vplyvy opatrenia na súkromie',
  deadline: 'Kto a dokedy zabezpečí zmenu?',
  residualSeverity: 'Závažnosť po opatreniach',
  residualLikelihood: 'Pravdepodobnosť po opatreniach',
  residualLevel: 'Zostávajúce riziko',
  residualBasis: 'Na čom je tento odhad založený?',
  residualScope: 'Čo sa zaviedlo a čo ste skutočne preverili?',
  residualReason: 'Dôvody a hranice záveru',
  legalHigh: 'Zostáva vysoké riziko pre práva a slobody ľudí?',
  legalHighReason: 'Prečo? Aký je ďalší postup podľa článku 36?',
  evidence: 'Odkaz na dôkaz, jeho pôvod a platnosť',
  refs: 'Ďalšie súvislosti a odkazy',
  dpo: 'Rada zodpovednej osoby a reakcia firmy',
  code: 'Vlastné označenie',
  monitoring: 'Čo budete sledovať a kedy zopakujete posúdenie?',
  testBranch: 'Ktoré varianty skúšate?',
  observability: 'Čo a kde viete priamo pozorovať?',
  positive: 'Čo musí fungovať pri povolenej úlohe?',
  negative: 'Čomu musí systém zabrániť a ako to preukážete?',
  criterion: 'Podľa čoho vopred určíte úspech?',
  limits: 'Čo nebolo pokryté a čo zostáva neisté?',
  remediation: 'Kto odstráni zistené nedostatky a dokedy?',
  retest: 'Opakovaná skúška a ďalší krok',
  criticalReason: 'Prečo je toto opatrenie potrebné alebo nepoužiteľné?',
  description: 'Ako ochrana funguje?',
  reason: 'Dôvod a odôvodnenie vo vašom prípade',
  verifier: 'Kto to overí alebo overil?',
  invalidation: 'Kedy podklad prestane platiť?',
  date: 'Dátum',
  location: 'Kde je podklad uložený?',
  actor: 'Kto za organizáciu rozhodol?',
  state: 'Stav zavedenia',
  assumptions: 'Z čoho vychádzate a čo zatiaľ neviete?'
};
const options = {
  inherentSeverity: severity,
  residualSeverity: severity,
  inherentLikelihood: probability,
  residualLikelihood: probability,
  type: {
    '': 'Vyberte situáciu',
    N: 'Aj pri správnom fungovaní',
    U: 'Pri chybe, odchýlke alebo zneužití'
  },
  residualBasis: {
    '': 'Vyberte druh odhadu',
    projected: 'Predpoklad po plánovaných zmenách',
    validated: 'Podložené zavedením a vykonanými skúškami'
  }
};

function add(ctx, type, source = '', parent = '') {
  const {
    p,
    notice,
    changed
  } = ctx;
  if (p[type].length >= LIMITS.records) return notice('Dosiahli ste limit počtu záznamov.');
  const item = types[type].create(source);
  // Explicit catalogue selection provides the editable label, never a risk judgement.
  if (source && 'title' in item) item.title = catalogName(source);
  p[type].push(item);
  if (parent) attachGuide(p).links.push({
    from: parent,
    to: item.id
  });
  changed();
  location.hash = type + '/' + (p[type].length - 1);
}

function inputGroup(ctx, obj, defs, enums, keys, type, cb) {
  const box = div('formstack');
  const ph = {
    title: type === 'risks' ? 'Napríklad zámena údajov dvoch zákazníkov' : 'Napríklad obmedzenie prístupu na jednu objednávku',
    harm: 'Opíšte konkrétny následok pre človeka.',
    code: type === 'evidence' ? 'Napríklad protokol o skúške prístupov' : 'Váš interný názov alebo číslo',
    location: 'Názov súboru alebo interná cesta'
  };
  for (const k of keys.split(' ')) {
    const short = ['code', 'title', 'owner', 'verifier', 'date', 'actor', 'phase', 'deadline', 'version', 'validUntil', 'authority']
      .includes(k);
    let title = easy[k] || defs[k];
    if (k === 'validation') title = type === 'risks' ? 'Čo ste na začiatku overili a s akým výsledkom?' : 'Výsledok skúšky';
    if (k === 'critical' && type === 'risks') title = 'Ktorá ochrana je nevyhnutná a prečo?';
    if (k === 'method' && type === 'controls') title = 'Ako skúšku vykonáte?';
    if (type === 'decision' || type === 'gates') title = defs[k].replace('EVID', 'Podklad').replace('DPO', 'zodpovednej osoby');
    const choices = options[k] || enums[k];
    const items = choices && Object.fromEntries(Object.entries(choices).map(([v, display]) =>
      [v, t('records.' + type + '.' + k + '.' + (v || 'empty'), display.replaceAll('N/A', 'Netýka sa nás'))]));
    box.append(field(t('records.' + type + '.' + k, title), obj, k, cb, {
      small: short,
      rows: 2,
      options: items,
      attrs: {
        'data-key': k,
        placeholder: ph[k]
      }
    }));
  }
  return box;
}

function catalog(ctx, type, id) {
  const {
    p,
    s,
    changed
  } = ctx, isRisk = type === 'risks', def = types[type], suggestions = suggested(p);
  const view = div('catalog', h('h2', {}, isRisk ? 'Ktoré situácie u vás prichádzajú do úvahy?' : 'Vyberte vhodné opatrenie'),
    para(isRisk ? 'Začnite návrhmi podľa vašich odpovedí. Skontrolujte aj ostatné situácie a pri každej odôvodnite svoj výber.' :
      'Otvorte návrh a prečítajte si, ako možno overiť jeho účinnosť. Do vašej DPIA sa pridá iba po výbere.', 'hint'));
  const rows = s[type].slice();
  const remaining = h('div', { class: 'catalog-count', 'aria-live': 'polite' });
  const statuses = {
    '': t('records.open', 'Zatiaľ neposúdené'),
    yes: t('records.yes', 'Áno, môže sa to stať'),
    no: t('records.no', 'Netýka sa nás'),
    uncertain: t('records.uncertain', 'Zatiaľ neviem')
  };

  function count() {
    if (!isRisk) return;
    const registered = new Set(p.risks.map(r => r.sourceId));
    // Each outstanding scenario has a single next action even if several things need work.
    const counts = { open: 0, uncertain: 0, reason: 0, missing: 0 };
    for (const row of rows) {
      const d = p.dispositions[row.id];
      if (!d.status) counts.open++;
      else if (d.status === 'uncertain') counts.uncertain++;
      else if (!d.reason.trim()) counts.reason++;
      else if (d.status === 'yes' && !registered.has(row.id)) counts.missing++;
    }
    const pending = Object.values(counts).reduce((a, b) => a + b, 0);
    const labels = {
      open: t('records.unseen', 'Bez výberu'),
      uncertain: t('records.waiting', 'Na overenie'),
      reason: t('records.reasonNeeded', 'Chýba dôvod'),
      missing: t('records.addNeeded', 'Treba pridať riziko')
    };
    remaining.replaceChildren(h('strong', {}, t('records.pending', 'Na posúdenie zostáva {count} z {total} situácií.',
      { count: pending, total: rows.length })), ...Object.entries(counts).filter(([, n]) => n).map(([k, n]) =>
      h('span', {}, labels[k], ' · ', n)));
  }
  if (isRisk) {
    count();
    view.append(remaining);
  }
  const show = new Map();
  if (isRisk)
    for (const [k, v] of suggestions) show.set(k, v);
  else
    for (const risk of p.risks) {
      for (const key of matchedControls(s.risks.find(r => r.id === risk.sourceId))) show.set(key, 'Súvisí s rizikom „' + recordName(risk,
        s) + '“.');
    }
  const query = h('input', {
    type: 'search',
    placeholder: isRisk ? 'Vyhľadať situáciu' : 'Vyhľadať opatrenie',
    'aria-label': 'Hľadať v katalógu'
  });
  const list = div('catalog-list');
  view.append(query, list);

  function item(x) {
    const detail = fold(div('catalog-title', h('span', {}, label(x))), para(show.get(x.id) || (isRisk ?
      'Môže sa to stať pri vašom spôsobe práce?' : 'Zvážte, či by opatrenie znížilo konkrétne riziko.'), 'hint'));
    const body = detail.lastElementChild;
    const src = sourceDetails(isRisk ? 'Opis situácie a zdroje' : 'Návrh opatrenia, skúšky a zdroje', x.markdown, x.source.split('#')[0]);
    const orig = x.markdown.split('\n').filter(l => l.startsWith('**')).slice(0, 2).map(l => l.split('**').slice(2).join('').trim()).filter(
      Boolean);
    if (isRisk && x.id === 'R13') body.append(para(
      'Pri vybavení jednej žiadosti sa v odpovedi objavia údaje iného človeka. Kto ich uvidí a aké následky to môže mať?'));
    else if (!isRisk) body.append(para(trial(x.id), 'guide-tip'));
    else if (orig.length) body.append(fold('Odborné vysvetlenie', orig.map(l => para(l))));
    if (isRisk) {
      const d = p.dispositions[x.id];
      const state = h('small', {}, d.status ? statuses[d.status] : '');
      detail.querySelector('.catalog-title').append(state);
      body.append(field('Je táto situácia relevantná?', d, 'status', () => {
        changed();
        count();
        state.textContent = d.status ? statuses[d.status] : ''
      }, {
        options: statuses
      }), field('Prečo?', d, 'reason', () => {
        changed();
        count();
      }, {
        rows: 2
      }));
    }
    body.append(src);
    for (const record of p[type].filter(r => r.sourceId === x.id)) body.append(jump(recordName(record, s), type + '/' + p[type].indexOf(
      record), 'index-link', 'doc'));
    body.append(action(isRisk ? 'Pridať toto riziko' : 'Pridať toto opatrenie', () => add(ctx, type, x.id), 'primary', 'add'));
    detail.dataset.catalog = x.id;
    if (id === x.id) {
      detail.open = true;
      requestAnimationFrame(() => detail.scrollIntoView({
        block: 'start'
      }))
    }
    return detail;
  }

  function fill() {
    const q = lower(query.value.trim());
    list.replaceChildren();
    const filtered = rows.filter(x => lower([label(x), x.title, x.id, x.testId].join(' ')).includes(q));
    const picks = filtered.filter(x => show.has(x.id));
    const rest = filtered.filter(x => !show.has(x.id));
    if (picks.length) list.append(para('Podľa vášho prípadu', 'kicker'), ...picks.map(item));
    if (rest.length) {
      if (picks.length) list.append(para('Ďalšie možnosti', 'kicker'));
      list.append(...rest.map(item))
    }
    if (!filtered.length) list.append(para('Nenašla sa zhoda. Môžete pridať vlastný záznam.'));
  }
  query.oninput = fill;
  fill();
  return view;
}

function joins(ctx, type, obj, update, picker) {
  const {
    p,
    s,
    changed
  } = ctx, g = attachGuide(p);
  const area = div('sheet joins');
  const relation = (r, c) => choice(recordName(type === 'risks' ? c : r, s), g.links.some(x => x.from === r.id && x.to === c.id), yes => {
    if (yes) g.links.push({
      from: r.id,
      to: c.id
    });
    else g.links = g.links.filter(x => x.from !== r.id || x.to !== c.id);
    changed();
    update();
    refreshLinks();
  });
  if (type === 'risks') {
    area.append(h('h3', {}, 'Ako znížite riziko?'));
    if (p.controls.length) area.append(div('picklist', p.controls.map(c => relation(obj, c))));
    const picks = matchedControls(s.risks.find(x => x.id === obj.sourceId));
    if (picks.length) area.append(fold('Návrhy ochrany pre toto riziko', picks.map(id => {
      const c = s.controls.find(x => x.id === id);
      return div('pick-control', h('strong', {}, label(c)), fold('Ako ochranu overiť?', para(trial(id)), sourceDetails(
        'Technický protokol a zdroje', c.markdown, c.source.split('#')[0])), action('Pridať a prepojiť', () => add(ctx,
        'controls', id, obj.id), 'soft', 'add'));
    })));
    area.append(action('Pridať vlastné opatrenie', () => add(ctx, 'controls', '', obj.id), 'textlink', 'add'));
  }
  if (type === 'controls') {
    picker.append(h('h3', {}, t('records.controlRisks', 'Ktoré riziká má opatrenie znížiť?')),
      para(t('records.linkLater', 'Vyberte aj viac rizík. Ak ich ešte nepoznáte, k prepojeniu sa môžete vrátiť neskôr.'), 'hint'),
      p.risks.length ? div('picklist', p.risks.map(r => relation(r, obj))) : jump('Pridať riziko', 'risks'));
  }
  if (type !== 'evidence') {
    area.append(h('h3', {}, 'Čím to doložíte?'));
    if (p.evidence.length) area.append(evidencePicker(ctx, obj.id, () => {
      changed();
      update();
      refreshLinks();
    }));
    area.append(action('Pridať a prepojiť podklad', () => add(ctx, 'evidence', '', obj.id), 'textlink', 'add'));
  }
  const links = div('linked-items');
  area.append(links);
  function refreshLinks() {
    links.replaceChildren();
    for (const rec of linked(p, obj.id)) {
      const to = rec.classes ? 'evidence' : rec.harm !== undefined ? 'risks' : 'controls';
      links.append(jump('Otvoriť · ' + recordName(rec, s), to + '/' + p[to].indexOf(rec), 'index-link', 'doc'));
    }
  }
  refreshLinks();
  for (const x of g.links.filter(x => x.to === obj.id)) {
    const section = [...s.gates, ...s.worksheets, ...s.fields].find(f => f.id === x.from);
    if (!section && x.from !== 'decision') continue;
    const dest = x.from === 'decision' || x.from.startsWith('G') ? 'gates/' : x.from.startsWith('F') ? 'guide/' : 'worksheets/';
    area.append(jump(section?.title || 'Rozhodnutie prevádzkovateľa', dest + x.from, 'index-link', 'file'));
  }
  return area;
}

function reuse(ctx, type, r, k, box, cb) {
  const {
    p,
    s
  } = ctx;
  const question = {
    scope: 'F10',
    method: 'F44',
    configuration: 'F21',
    baseline: 'F45'
  } [k];
  const options = new Set();
  if (question && !(type === 'controls' && k === 'method') && p.fields[question].status !== 'na')
    options.add(fieldText(p, s.fields.find(x => x.id === question)));
  if (k === 'title' && r.sourceId && !r.title) options.add(catalogName(r.sourceId));
  if (type === 'controls' && k === 'method' && r.sourceId) options.add(trial(r.sourceId));
  if (['owner', 'phase', 'horizon', 'configuration', 'scope'].includes(k) || (type === 'risks' && k === 'method'))
    for (const rec of [...p.risks, ...p.controls]) {
      if (rec !== r && rec[k] && !(k === 'method' && rec.description !== undefined)) options.add(rec[k]);
    }
  for (const val of [...options].filter(v => v && v.length <= LIMITS.text).slice(0, 2)) {
    const input = box.querySelector('input,textarea');
    const sample = button('Použiť · ' + (val.length > 80 ? val.slice(0, 80) + '…' : val), () => {
      if (input.value) return;
      r[k] = input.value = val;
      sync();
      cb();
      input.focus();
    }, 'reuse-value');
    const sync = () => sample.hidden = !!input.value;
    input.addEventListener('input', sync);
    sync();
    box.after(sample);
  }
}

const ratingFields = {
  inherent: 'inherentSeverity inherentLikelihood inherentLevel inherentReason',
  residual: 'residualSeverity residualLikelihood residualLevel residualReason residualBasis'
};
const sharedFields = 'method horizon';
const reviewFields = 'legalHigh legalHighReason';

// Both estimates are part of the ordinary form, including their assumptions.
// The scale only suggests a value. Applying it never changes the legal finding.
function ratingPanel(ctx, r, notify) {
  const inputs = keys => inputGroup(ctx, r, riskFields, riskEnums, keys, 'risks', notify);
  const shared = inputs(sharedFields);
  for (const input of shared.querySelectorAll('[data-key]')) {
    reuse(ctx, 'risks', r, input.dataset.key, input.closest('label'), notify);
  }
  const stages = div('rating-pair');
  const refresh = [];
  for (const [stage, keys] of Object.entries(ratingFields)) {
    const before = stage === 'inherent';
    const group = inputs(keys);
    const level = group.querySelector('[data-key="' + stage + 'Level"]');
    const status = h('div', { class: 'estimate', 'aria-live': 'polite' });
    // Native select text may be clipped by the browser at narrow widths.
    const explanation = para('', 'scale-help');
    const basis = group.querySelector('[data-key="residualBasis"]');
    group.querySelector('[data-key="' + stage + 'Likelihood"]').closest('label').after(explanation);
    const basisHelp = para('', 'scale-help');
    if (basis) basis.closest('label').after(basisHelp);
    const output = para('', 'scale-value');
    const message = para('', 'scale-message');
    const apply = button(t('records.useScale', 'Použiť návrh stupnice'), () => {
      const expected = estimate(r, stage).expected;
      if (!expected || expected === 'unknown') return;
      r[stage + 'Level'] = level.value = expected;
      level.focus();
      notify();
    }, 'soft');
    status.append(output, apply, message);
    level.closest('label').after(status);
    const heading = before ? t('records.before', 'Pred ďalšími opatreniami') :
      t('records.after', 'Po ďalších opatreniach');
    stages.append(h('section', { class: 'rating-stage', 'aria-label': heading }, h('h3', {}, heading), group));
    refresh.push(() => {
      const e = estimate(r, stage);
      const possible = e.expected && e.expected !== 'unknown';
      const hasLevel = !!level.value && level.value !== 'unknown';
      const criteria = ['Severity', 'Likelihood'].map(suffix =>
        group.querySelector('[data-key="' + stage + suffix + '"]'));
      explanation.textContent = criteria.filter(x => x.value).map(x => x.selectedOptions[0].textContent).join(' · ');
      if (basis) basisHelp.textContent = basis.value ? basis.selectedOptions[0].textContent : '';
      const proposal = possible ? t('records.scaleProposal', 'Voliteľná stupnica šablóny · {level}', {
        level: Array.from(level.options).find(option => option.value === e.expected)?.textContent
      }) : '';
      if (output.textContent !== proposal) output.textContent = proposal;
      output.hidden = !possible;
      apply.hidden = !possible || e.expected === level.value;
      const gap = !level.value ? t('records.missingRating', 'Vyberte stupeň rizika. Bez neho zostane hodnotenie otvorené.') :
        !hasLevel ? t('records.unclearRating', 'Vysvetlite, čo treba na posúdenie ešte zistiť.') : '';
      const text = [gap, e.message].filter(Boolean).join(' ');
      if (message.textContent !== text) message.textContent = text;
      message.hidden = !message.textContent;
      status.classList.toggle('needs-review', !hasLevel || e.pending);
      status.hidden = output.hidden && message.hidden;
    });
  }
  const view = div('sheet risk-estimates',
    h('h2', {}, t('records.ratings', 'Aké veľké je riziko pre ľudí?')),
    para(t('records.period', 'Porovnajte tú istú ujmu za rovnaké obdobie. Ak podklady chýbajú, môžete odhad nechať otvorený.'), 'hint'),
    jump(t('records.openScale', 'Ako funguje voliteľná stupnica?'), 'worksheets/syn-m1'),
    shared, stages,
    h('h3', {}, t('records.legalReview', 'Samostatné posúdenie vysokého rizika')),
    para(t('records.legalHint', 'Stupeň rizika sám o sebe nerozhoduje o potrebe konzultácie s úradom.'), 'hint'),
    inputs(reviewFields));
  return { view, refresh: () => refresh.forEach(fn => fn()) };
}

function editView(ctx, type, index, focus) {
  const {
    p,
    s,
    changed,
    guarded,
    render
  } = ctx, def = types[type], r = p[type][index], source = s[type]?.find(x => x.id === r.sourceId);
  const check = div('record-state');
  const view = div('narrow', jump(def.name, type, 'textlink', 'back'), head(def.new.replace('Nové ', 'Upraviť ').replace('Nový podklad',
    'Podklad k posúdeniu'), source ? label(source) : def.desc));
  if (source) view.append(sourceDetails(type === 'risks' ? 'Príklad situácie a pôvodný podklad' : 'Návrh ochrany a overenie účinnosti',
    source.markdown, source.source.split('#')[0]));
  const steps = div('record-steps');
  const short = type === 'risks' ? 'title cause harm owner additionalControls' :
    type === 'controls' ? 'title description state owner method criterion' : '';
  const shortKeys = short.split(' ');
  const ratings = type === 'risks' ? ratingPanel(ctx, r, () => {
    changed();
    update();
  }) : null;
  if (ratings) shortKeys.push(...[sharedFields, reviewFields, ...Object.values(ratingFields)].join(' ').split(' '));
  const detailed = def.groups.map(([title, keys]) => [title, keys.split(' ').filter(k => !shortKeys.includes(k)).join(' ')]).filter(row =>
    row[1]);
  const groups = short ? [
    [type === 'risks' ? 'Komu a ako môže vzniknúť ujma?' : 'Čo zmeníme a ako to preveríme?', short], ...detailed
  ] : def.groups;
  const details = fold('Odborné podrobnosti', para(
    'Pred rozhodnutím prejdite aj tieto časti. Zostávajú v kontrole úplnosti aj v dokumente.', 'hint'));
  const detailBody = details.lastElementChild;
  if (type === 'controls' && source) view.append(para(trial(source.id), 'guide-tip'));
  const panels = [];
  const go = i => {
    if (short && i > 0) details.open = true;
    panels.forEach((v, j) => v.open = i === j);
    panels[i].querySelector('summary').focus();
    panels[i].scrollIntoView({
      block: 'start'
    })
  };

  function update() {
    const flags = checks(p).filter(x => x.path.includes(r.id));
    const otherFlags = flags.filter(x => !ratings || !/\.(inherent|residual)\.conflict$/.test(x.path));
    check.replaceChildren(...otherFlags.map(x => callout(x.message, true)));
    ratings?.refresh();
    if (short) {
      const hiddenKeys = new Set(detailed.flatMap(([, keys]) => keys.split(' ')));
      const missing = checkProject(p, s).filter(x => x.path.startsWith(type + '.' + r.id + '.') && hiddenKeys.has(x.path.split('.')[2]));
      details.querySelector('summary').firstChild.textContent = 'Odborné podrobnosti' + (missing.length ? ' · na preverenie ' + missing
        .length : '');
    }
    panels.forEach((v, j) => {
      const group = groups[j][1].split(' ');
      const cnt = group.filter(k => r[k]).length;
      v.querySelector('small').textContent = cnt ? cnt + ' / ' + group.length : ''
    });
  }
  groups.forEach(([title, keys], i) => {
    const panel = fold(div('topic-label', h('span', {
      class: 'step-circle'
    }, i + 1), h('strong', {}, title), h('small')));
    const body = panel.lastChild;
    if (type === 'controls' && keys.includes('results')) body.append(para(
      'Odlišujte plánovanú a vykonanú skúšku. Pri neúspechu zachyťte aj nápravu a opakovanie.', 'hint'));
    const notify = () => {
      changed();
      update();
    };
    const inputs = inputGroup(ctx, r, def.defs, def.enums, keys, type, notify);
    body.append(inputs);
    for (const input of inputs.querySelectorAll('[data-key]')) {
      const k = input.dataset.key;
      if (short && input.tagName !== 'SELECT') reuse(ctx, type, r, k, input.closest('label'), notify);
    }
    if (type === 'evidence' && !i) body.append(h('h3', {}, 'O aký podklad ide?'), div('picklist', Object.entries(evidenceClasses).map(([
      v, title
    ]) => choice(title.slice(4), r.classes.includes(v), yes => {
      r.classes = yes ? [...r.classes, v] : r.classes.filter(k => k !== v);
      changed()
    }))));
    if (ratings && !i) body.append(div('actions', action(t('records.goRate', 'Prejsť na hodnotenie rizika'), () => {
      ratings.view.querySelector('textarea,select').focus();
      ratings.view.scrollIntoView({ block: 'start' });
    }, 'soft', 'arrow')));
    else body.append(div('actions', i < groups.length - 1 ? action(short && !i ? 'Doplniť odborné údaje' : 'Ďalšia časť', () => go(i + 1),
      'soft', 'arrow') : jump(
      'Späť na zoznam', type, 'link-button primary')));
    panel.open = i === 0;
    panels.push(panel);
    (short && i > 0 ? detailBody : steps).append(panel);
  });
  update();
  const picker = type === 'controls' ? div('sheet risk-picker') : null;
  if (picker) view.append(picker, check);
  view.append(steps);
  if (ratings) view.append(ratings.view);
  view.append(...(picker ? [] : [check]), joins(ctx, type, r, update, picker), ...(short ? [details] : []), div('actions', jump('Späť na zoznam', type,
    'link-button primary'), jump('Na overenie',
    'todo'), button('Odstrániť záznam', guarded(async () => {
    const idsKey = {risks:'riskIds', controls:'controlIds', evidence:'evidenceIds'}[type];
    const usedBy = p.system?.actions.findIndex(row=>row.details?.[idsKey]?.includes(r.id));
    if (usedBy >= 0) {
      ctx.notice('Záznam je priradený k úkonu ' + (usedBy+1) + '. Najprv ho odpojte v sprievodcovi pri opise úkonov AI.');
      window.scrollTo(0,0);
      return;
    }
    if (!await confirmAction('Odstrániť záznam?', 'Záznam aj jeho prepojenia sa odstránia. Samostatné podklady zostanú.',
        'Odstrániť')) return;
    p[type].splice(index, 1);
    p.guide.links = p.guide.links.filter(x => x.from !== r.id && x.to !== r.id);
    changed();
    location.hash = type;
  }), 'danger subtle')));
  if (focus) {
    const i = groups.findIndex(row => row[1].split(' ').includes(focus));
    if (i < 0 && picker) requestAnimationFrame(() => {
      if (view.isConnected) picker.querySelector('input,a')?.focus();
    });
    if (i < 0 && ratings && shortKeys.includes(focus)) requestAnimationFrame(() => {
      if (view.isConnected) ratings.view.querySelector('[data-key="' + focus + '"]')?.focus();
    });
    if (i >= 0) requestAnimationFrame(() => {
      if (!view.isConnected) return;
      go(i);
      panels[i].querySelector('[data-key="' + focus + '"]')?.focus();
    });
  }
  return view;
}

// Navigation hints based on the six project gates. No answer is inferred.
const gateQuestions = {
  G01: 'F02 F14 F15 F25 F26 F27 F33 F34 F35 F36',
  G02: 'F13 F14 F17 F18 F28 F40 F41 F42',
  G03: 'F22 F23 F29 F30 F37 F38 F39 F45 F47 F49',
  G04: 'F43 F44 F46 F48 F56',
  G05: 'F01 F07 F08 F09 F12 F31 F32 F51 F52 F53 F54 F55 F57',
  G06: 'F03 F04 F05 F06 F10 F11 F16 F19 F20 F21 F24 F50'
};
function gateLinks(p, issues, gate) {
  const relevant = new Set(gateQuestions[gate].split(' '));
  const links = new Map();
  const add = (route, label, key = route) => {
    if (!links.has(key)) links.set(key, {route, label});
  };
  for (const task of p.guide.tasks) {
    if (task.done || !(relevant.has(task.field) || (!task.field && gate === 'G05'))) continue;
    add('todo/task/' + task.id, [task.owner, task.question || nameOf(task.field), task.due].filter(Boolean).join(' · '));
  }
  for (const x of issues) {
    const [group, id, key] = x.path.split('.');
    if ((group==='actions' && ['G03','G06'].includes(gate)) || (group==='screening' && gate==='G05') ||
        (group==='purposes' && gate==='G01')) add(x.route,x.message,group+'/'+id);
    if (group === 'fields' && relevant.has(id)) add(x.route, nameOf(id));
    if (gate === 'G03' && (group === 'controls' || group === 'evidence' || key === 'protection')) {
      add(x.route, x.message, group + '/' + id);
    }
    if (gate === 'G04' && group === 'risks' && /^(inherentLevel|residualLevel|legalHigh|high|inherent|residual)$/.test(key))
      add(x.route, x.message);
    if (gate === 'G05' && group === 'dispositions') add('risks', t('records.openSituations', 'Skontrolovať výber rizík'));
    if (gate === 'G06' && group === 'changes') add('todo', t('records.openChanges', 'Preveriť zmeny posúdenia'));
  }
  if (!links.size) return null;
  const items = [...links.values()].map(({label, route}) => jump(label, route, 'index-link', 'edit'));
  return div('gate-gaps', para(t('records.openLinks', 'Súvisiace otvorené body · {count}', { count: items.length }), 'hint'),
    ...items.slice(0, 3), items.length > 3 ? fold(t('records.moreLinks', 'Ďalšie otvorené body'), ...items.slice(3)) : null);
}

function decision(ctx, id) {
  const {
    p,
    s,
    changed
  } = ctx;
  const warnings = div('stack');
  const issues = checkProject(p, s);
  const update = () => {
    const flags = checks(p);
    warnings.replaceChildren(...flags.filter(i => i.path.endsWith('.conflict') || i.path.endsWith('.high')).map(i => callout(i.message,
      true)));
    if (p.decision.state === 'phase' && checkProject(p, s).length) warnings.append(callout(
      'Pred spustením preverte všetky otvorené položky. Aplikácia nevydáva povolenie ani nepotvrdzuje súlad.', true));
  };
  const view = div('narrow', head('Pred rozhodnutím',
      'Pre každú fázu skontrolujte podmienky. O nasadení rozhoduje oprávnená osoba prevádzkovateľa. Zodpovedná osoba pre ochranu údajov poskytuje radu.'
    ),
    sourceDetails('Ako posúdiť jednotlivé podmienky', s.sections09.find(x => x.id === 'rozhodnutie').markdown,
      'dpia-agenticka-ai/09-firemny-postup-a-prilohy.md'), jump('Preveriť otvorené body', 'todo', 'textlink', 'list'));
  const onChange = () => {
    changed();
    update()
  };
  for (const [i, gate] of s.gates.entries()) {
    const data = p.gates[gate.id];
    const panel = fold(div('topic-label', h('span', {
        class: 'step-circle'
      }, i + 1), gate.title),
      gateLinks(p, issues, gate.id),
      inputGroup(ctx, data, gateFields, gateEnums, 'applicability result reason condition', 'gates', onChange),
      fold('Rozsah, zodpovednosti a podklady', relatedRecords(ctx, gate.id, onChange), inputGroup(ctx, data, gateFields, gateEnums,
        'scope phase configuration evidence owner verifier date', 'gates', onChange)));
    panel.open = gate.id === id;
    view.append(panel);
  }
  const panel = fold('Rozhodnutie prevádzkovateľa', para(
      'Zapíšte iba rozhodnutie, ktoré bolo skutočne prijaté. Ak pretrváva vysoké riziko, posúďte predchádzajúcu konzultáciu pred spracúvaním.',
      'hint'),
    jump('Posúdenie článku 36', 'guide/F56'), relatedRecords(ctx, 'decision', onChange), inputGroup(ctx, p.decision, decisionFields,
      decisionEnums, Object.keys(decisionFields).join(' '), 'decision', onChange));
  panel.open = id === 'decision';
  view.append(panel, warnings, div('actions', jump('Späť k odôvodneniu', 'guide/F57'), jump('Prejsť na dokument', 'document',
    'link-button primary', 'doc')));
  update();
  if (id) requestAnimationFrame(() => view.querySelector('details[open]')?.scrollIntoView());
  return view;
}
export function recordsView(ctx, type, id, sub) {
  const {
    p,
    s,
    changed
  } = ctx;
  attachGuide(p);
  if (type === 'gates') return decision(ctx, id);
  const def = types[type];
  if (/^\d+$/.test(id) && p[type][Number(id)]) return editView(ctx, type, Number(id), sub);
  const view = div('narrow', div('title-row', head(def.name, def.desc), action(def.add, () => add(ctx, type), 'primary', 'add')));
  const next = order[order.indexOf(type) + 1],
    prev = order[order.indexOf(type) - 1];
  const url = k => k.startsWith('F') ? 'guide/' + k : k;
  if (p[type].length) {
    const list = div('record-list');
    const flags = checks(p);
    for (const [i, r] of p[type].entries()) {
      let info;
      if (type === 'risks') {
        const before = estimate(r, 'inherent');
        const value = !r.inherentLevel ? t('records.beforeMissing', 'Chýba východiskové hodnotenie.') :
          before.name + ' · ' + before.value + (before.pending ? t('records.needsReview', ' · treba preveriť') : '') + '.';
        info = value + ' ' + riskState(r, flags);
      } else if (type === 'controls') {
        const paired = p.guide.links.some(x => x.to === r.id && p.risks.some(risk => risk.id === x.from));
        info = controlState(r) + (paired ? '' : t('records.controlMissing', ' · bez priradeného rizika'));
      } else info = evidenceEnums.status[r.status];
      list.append(jump(div('record-link', h('strong', {}, recordName(r, s)), h('small', {}, info), icon('chevron')), type + '/' + i,
        'index-link'));
    }
    view.append(list);
  }
  const nextRow = () => div('actions next-row', jump('Späť', url(prev), 'textlink', 'back'), action(type === 'risks' ?
    'Pokračovať k hodnoteniu' : type === 'controls' ? 'Pokračovať k podkladom' : 'Pokračovať v posúdení', () => {
      p.guide.last = next;
      changed();
      location.hash = url(next)
    }, 'primary', 'arrow'));
  if (type === 'risks') view.append(jump('Všetky témy', 'topics', 'textlink', 'list'));
  view.append(nextRow());
  if (type !== 'evidence') view.append(catalog(ctx, type, sub), nextRow());
  else if (!p.evidence.length) view.append(callout(
    'Príkladom je protokol o skúške s uvedením verzie, rozsahu, dátumu a výsledku. Po pridaní ho môžete priradiť k otázke, riziku aj opatreniu.'
  ));
  return view;
}
