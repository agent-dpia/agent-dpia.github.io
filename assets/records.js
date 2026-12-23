import {scopedTrial,isNeutral,markOrigin,previewSource,recordSource} from './universal-risks.js';
import {riskProposalSource} from './context-risks.js';
import {taskFields} from './adaptive-state.js';
import {syncDecisionChoice} from './decision-gap.js';
import {getDecisionReview} from './decision-review.js';
import {evidenceReviewPanel} from './decision-review-panel.js';
import {phrase, bindLabels, t, lower} from './i18n.js';
import {recordTitle} from './catalog-names.js';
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
import {actionLinks} from './system-editor.js';
import {ratingTools,deviationPrompt,independencePanel} from './rating-tools.js';

const say = (sk, en) => t.locale === 'en' ? en : sk;

const label = x => x.universal?x.title:catalogName(x.id) || x.title;
const trialFor = (p,id) => scopedTrial(p,id,t.locale) || trial(id);
let types;
bindLabels(() => {
  types = {
    risks: {
      name: phrase('Riziká pre ľudí'),
      desc: phrase('Vyberte situáciu, ktorá u vás môže nastať. Opíšte, čo by znamenala pre konkrétneho človeka. Zvážte aj bežnú prevádzku bez poruchy.'),
      add: phrase('Vlastné riziko'),
      new: phrase('Nové riziko'),
      defs: riskFields,
      enums: riskEnums,
      create: createRisk,
      groups: [
        [phrase('Čo sa môže stať?'), 'title type cause harm scope owner'],
        [phrase('Ako budete riziko hodnotiť?'), 'phase configuration method horizon assumptions'],
        [phrase('Aká ochrana je v návrhu?'), 'baseline initialControls critical initialState validation'],
        [phrase('Aké vážne je východiskové riziko?'), 'inherentSeverity inherentLikelihood inherentLevel inherentReason'],
        [phrase('Čo ešte zmeníte?'), 'additionalControls sideEffects deadline'],
        [phrase('Čo zostane po opatreniach?'),
          'residualSeverity residualLikelihood residualLevel residualBasis residualScope residualReason legalHigh legalHighReason'
        ],
        [phrase('Rozhodnutie a ďalšia kontrola'), 'authority decision dpo monitoring review'],
        [phrase('Označenie a podklady'), 'code evidence refs']
      ]
    },
    controls: {
      name: phrase('Opatrenia a skúšky'),
      desc: phrase('Pri každom opatrení odlíšte plán, skutočné zavedenie a výsledok overenia. Vopred určte, podľa čoho skúška uspeje.'),
      add: phrase('Vlastné opatrenie'),
      new: phrase('Nové opatrenie'),
      defs: controlFields,
      enums: controlEnums,
      create: createControl,
      groups: [
        [phrase('Ako chcete chrániť ľudí?'), 'title description reason scope state owner deadline'],
        [phrase('Čo je nevyhnutné pred spustením?'), 'critical criticalReason configuration prerequisites'],
        [phrase('Ako bude vyzerať skúška?'), 'verifier method cases criterion positive negative testData'],
        [phrase('Rozsah a opakovanie skúšky'), 'testBranch observability repetitions metric horizon'],
        [phrase('Čo sa podarilo overiť?'), 'date results limits validation evidence'],
        [phrase('Ako budete pokračovať?'), 'remediation retest review'],
        [phrase('Označenie a ďalšie väzby'), 'code refs']
      ]
    },
    evidence: {
      name: phrase('Podklady k posúdeniu'),
      desc: phrase('Uveďte, čím svoje tvrdenia doložíte a kde sa to dá overiť. Do aplikácie sa uloží popis a odkaz. Samotné súbory ostávajú u vás.'),
      add: phrase('Pridať podklad'),
      new: phrase('Nový podklad'),
      defs: evidenceFields,
      enums: evidenceEnums,
      create: createEvidence,
      groups: [
        [phrase('Čím to doložíte?'), 'code content location status reason'],
        [phrase('Čo podklad pokrýva?'), 'scope configuration version limits refs'],
        [phrase('Kto ho overil a dokedy platí?'), 'owner verifier date validUntil invalidation']
      ]
    }
  };
});
export let recordGroups;
bindLabels(() => {
  recordGroups = types;
});
let easy;
bindLabels(() => {
  easy = {
    content: phrase('Čo podklad dokazuje?'),
    initialValidation: phrase('Aká skúška už prebehla?'),
    testData: phrase('Odkiaľ pochádzajú skúšobné údaje a smiete ich použiť?'),
    cases: phrase('Ktoré prípady preskúšate a čo očakávate?'),
    repetitions: phrase('Ktorú verziu skúšky a koľko opakovaní použijete?'),
    prerequisites: phrase('Čo musí byť pripravené pred skúškou?'),
    title: phrase('Názov'),
    type: phrase('Kedy môže situácia nastať?'),
    cause: phrase('Čo ju spôsobí a ako prebehne?'),
    harm: phrase('Komu môže vzniknúť ujma a aké právo môže byť dotknuté?'),
    scope: phrase('Ktorej činnosti, osôb a údajov sa to týka?'),
    phase: phrase('Fáza používania'),
    configuration: phrase('Verzia a konkrétne nastavenia'),
    owner: phrase('Kto za to zodpovedá?'),
    method: phrase('Použitá metóda a jej verzia'),
    horizon: phrase('Obdobie hodnotenia'),
    baseline: phrase('Čo zahŕňa východiskový návrh?'),
    initialControls: phrase('S čím v návrhu počítate?'),
    critical: phrase('Je opatrenie nevyhnutné pre túto fázu?'),
    initialState: phrase('Čo už skutočne funguje?'),
    inherentSeverity: phrase('Závažnosť ujmy'),
    inherentLikelihood: phrase('Pravdepodobnosť'),
    inherentLevel: phrase('Úroveň rizika pred ďalšími opatreniami'),
    inherentReason: phrase('Ako ste k tomuto odhadu dospeli?'),
    additionalControls: phrase('Ako ďalšia ochrana zníži riziko?'),
    sideEffects: phrase('Nové vplyvy opatrenia na súkromie'),
    deadline: phrase('Kto a dokedy zabezpečí zmenu?'),
    residualSeverity: phrase('Závažnosť po opatreniach'),
    residualLikelihood: phrase('Pravdepodobnosť po opatreniach'),
    residualLevel: phrase('Zostávajúce riziko'),
    residualBasis: phrase('Na čom je tento odhad založený?'),
    residualScope: phrase('Čo sa zaviedlo a čo ste skutočne preverili?'),
    residualReason: phrase('Dôvody a hranice záveru'),
    legalHigh: phrase('Zostáva vysoké riziko pre práva a slobody ľudí?'),
    legalHighReason: phrase('Prečo? Aký je ďalší postup podľa článku 36?'),
    evidence: phrase('Odkaz na dôkaz, jeho pôvod a platnosť'),
    refs: phrase('Ďalšie súvislosti a odkazy'),
    dpo: phrase('Rada zodpovednej osoby a reakcia firmy'),
    code: phrase('Vlastné označenie'),
    monitoring: phrase('Čo budete sledovať a kedy zopakujete posúdenie?'),
    testBranch: phrase('Ktoré varianty skúšate?'),
    observability: phrase('Čo a kde viete priamo pozorovať?'),
    positive: phrase('Čo musí fungovať pri povolenej úlohe?'),
    negative: phrase('Čomu musí systém zabrániť a ako to preukážete?'),
    criterion: phrase('Podľa čoho vopred určíte úspech?'),
    limits: phrase('Čo nebolo pokryté a čo zostáva neisté?'),
    remediation: phrase('Kto odstráni zistené nedostatky a dokedy?'),
    retest: phrase('Opakovaná skúška a ďalší krok'),
    criticalReason: phrase('Prečo je toto opatrenie potrebné alebo nepoužiteľné?'),
    description: phrase('Ako ochrana funguje?'),
    reason: phrase('Dôvod a odôvodnenie vo vašom prípade'),
    verifier: phrase('Kto to overí alebo overil?'),
    invalidation: phrase('Kedy podklad prestane platiť?'),
    date: phrase('Dátum'),
    location: phrase('Kde je podklad uložený?'),
    actor: phrase('Kto za organizáciu rozhodol?'),
    state: phrase('Stav zavedenia'),
    assumptions: phrase('Z čoho vychádzate a čo zatiaľ neviete?')
  };
});
let options;
bindLabels(() => {
  options = {
    inherentSeverity: severity,
    residualSeverity: severity,
    inherentLikelihood: probability,
    residualLikelihood: probability,
    type: {
      '': phrase('Vyberte situáciu'),
      N: phrase('Aj pri správnom fungovaní'),
      U: phrase('Pri chybe, odchýlke alebo zneužití')
    },
    residualBasis: {
      '': phrase('Vyberte druh odhadu'),
      projected: phrase('Predpoklad po plánovaných zmenách'),
      validated: phrase('Podložené zavedením a vykonanými skúškami')
    }
  };
});

function add(ctx, type, source = '', parent = '') {
  const {
    p,
    notice,
    changed
  } = ctx;
  if (p[type].length >= LIMITS.records) return notice(phrase('Dosiahli ste limit počtu záznamov.'));
  const item = types[type].create(source);
  // Explicit catalogue selection provides the editable label, never a risk judgement.
  if (source && 'title' in item) {
    markOrigin(p,item,null,riskProposalSource(p,p.risks.find(r=>r.id===parent)));
    item.title=label(recordSource(p,ctx.s,item,t.locale));
  }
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
    title: isNeutral(ctx.p) ? (type==='risks'?say('Napríklad zámena dvoch spisov','For example, mixing up two records'):say('Napríklad kontrola oprávnení','For example, an access review')) : type === 'risks' ? phrase('Napríklad zámena údajov dvoch zákazníkov') : phrase('Napríklad obmedzenie prístupu na jednu objednávku'),
    harm: phrase('Opíšte konkrétny následok pre človeka.'),
    code: type === 'evidence' ? phrase('Napríklad protokol o skúške prístupov') : phrase('Váš interný názov alebo číslo'),
    location: phrase('Názov súboru alebo interná cesta')
  };
  for (const k of keys.split(' ')) {
    const short = ['code', 'title', 'owner', 'verifier', 'date', 'actor', 'phase', 'deadline', 'version', 'validUntil', 'authority']
      .includes(k);
    let title = easy[k] || defs[k];
    if (k === 'validation') title = type === 'risks' ? phrase('Čo ste na začiatku overili a s akým výsledkom?') : phrase('Výsledok skúšky');
    if (k === 'critical' && type === 'risks') title = phrase('Ktorá ochrana je nevyhnutná a prečo?');
    if (k === 'method' && type === 'controls') title = phrase('Ako skúšku vykonáte?');
    if (type === 'gates') title = {
      applicability: say('Týka sa táto podmienka danej fázy?', 'Does this condition apply to this phase?'),
      result: say('Čo ste zistili?', 'What did you find?'),
      reason: say('O čo sa váš záver opiera?', 'What supports this finding?'),
      condition: say('Čo ešte treba vyriešiť a v akom je to stave?', 'What still needs to happen and how far have you got?'),
      evidence: say('Ktoré podklady to dokazujú a dokedy platia?', 'Which evidence supports this and how long is it valid?')
    }[k] || defs[k];
    if (type === 'decision') title = {
      dpo: say('Čo odporučila zodpovedná osoba a ako prevádzkovateľ reagoval?', 'What did the DPO advise and how did the controller respond?'),
      conditions: say('Ktoré podmienky platia pred spustením a kto zodpovedá za ich splnenie?', 'What must happen before launch and who is responsible?'),
      scope: say('Na ktorú fázu a nastavenia sa rozhodnutie vzťahuje? Kedy môže fáza začať?', 'Which phase and settings does the decision cover? When may the phase start?')
    }[k] || defs[k];
    if (type === 'controls' && k === 'deadline') title = say('Termín zavedenia opatrenia', 'Implementation deadline');
    if (type === 'controls' && k === 'results') title = say('Čo sa pri skúške skutočne stalo?', 'What happened during the test?');
    if (type === 'controls' && k === 'date') title = say('Dátum skúšky', 'Test date');
    const choices = options[k] || enums[k];
    const items = choices && Object.fromEntries(Object.entries(choices).map(([v, display]) =>
      [v, t('records.' + type + '.' + k + '.' + (v || 'empty'), display.replaceAll('N/A', phrase('Netýka sa nás')))]));
    const target = k === 'title' && obj.sourceId ? {
      get title() { return recordTitle(obj); },
      set title(value) { obj.title = value; }
    } : obj;
    box.append(field(t('records.' + type + '.' + k, title), target, k, cb, {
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
  const view = div('catalog', h('h2', {}, isRisk ? phrase('Ktoré situácie u vás prichádzajú do úvahy?') : phrase('Vyberte vhodné opatrenie')),
    para(isRisk ? phrase('Začnite návrhmi podľa vašich odpovedí. Skontrolujte aj ostatné situácie a pri každej odôvodnite svoj výber.') :
      phrase('Otvorte návrh a prečítajte si, ako možno overiť jeho účinnosť. Do vašej DPIA sa pridá iba po výbere.'), 'hint'));
  const rows = s[type].slice();
  const remaining = h('div', { class: 'catalog-count', 'aria-live': 'polite' });
  const statuses = {
    '': t('records.open', phrase('Zatiaľ neposúdené')),
    yes: t('records.yes', phrase('Áno, môže sa to stať')),
    no: t('records.no', phrase('Netýka sa nás')),
    uncertain: t('records.uncertain', phrase('Zatiaľ neviem'))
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
      open: t('records.unseen', phrase('Bez výberu')),
      uncertain: t('records.waiting', phrase('Na overenie')),
      reason: t('records.reasonNeeded', phrase('Chýba dôvod')),
      missing: t('records.addNeeded', phrase('Treba pridať riziko'))
    };
    remaining.replaceChildren(h('strong', {}, t('records.pending', phrase('Na posúdenie zostáva {count} z {total} situácií.'),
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
      const source=riskProposalSource(p,risk);
      for (const key of matchedControls(s.risks.find(r=>r.id===source))) {
        const control=s.controls.find(c=>c.id===key);
        if (control && previewSource(p,s,control,t.locale,null,source).title===control.title)
          show.set(key, phrase('Súvisí s rizikom „') + recordName(risk,s) + phrase('“.'));
      }
    }
  const query = h('input', {
    type: 'search',
    placeholder: isRisk ? phrase('Vyhľadať situáciu') : phrase('Vyhľadať opatrenie'),
    'aria-label': phrase('Hľadať v katalógu')
  });
  const list = div('catalog-list');
  view.append(query, list);

  function item(x) {
    const detail = fold(div('catalog-title', h('span', {}, label(x))), para(show.get(x.id) || (isRisk ?
      phrase('Môže sa to stať pri vašom spôsobe práce?') : phrase('Zvážte, či by opatrenie znížilo konkrétne riziko.')), 'hint'));
    const body = detail.lastElementChild;
    const src = sourceDetails(isRisk ? phrase('Opis situácie a zdroje') : phrase('Návrh opatrenia, skúšky a zdroje'), x.markdown, x.source.split('#')[0]);
    const orig = x.markdown.split('\n').filter(l => l.startsWith('**')).slice(0, 2).map(l => l.split('**').slice(2).join('').trim()).filter(
      Boolean);
    if(isRisk && x.universal) body.append(para(x.cause),para(x.harm,'hint'));
    else if (isRisk && x.id === 'R13') body.append(para(
      phrase('Pri vybavení jednej žiadosti sa v odpovedi objavia údaje iného človeka. Kto ich uvidí a aké následky to môže mať?')));
    else if (!isRisk) body.append(para(trialFor(p,x.id), 'guide-tip'));
    else if (orig.length) body.append(fold(phrase('Odborné vysvetlenie'), orig.map(l => para(l))));
    if (isRisk) {
      const d = p.dispositions[x.id];
      const state = h('small', {}, d.status ? statuses[d.status] : '');
      detail.querySelector('.catalog-title').append(state);
      body.append(field(phrase('Je táto situácia relevantná?'), d, 'status', () => {
        changed();
        count();
        state.textContent = d.status ? statuses[d.status] : ''
      }, {
        options: statuses
      }), field(phrase('Prečo?'), d, 'reason', () => {
        changed();
        count();
      }, {
        rows: 2
      }));
    }
    body.append(src);
    for (const record of p[type].filter(r => r.sourceId === x.id)) body.append(jump(recordName(record, s), type + '/' + p[type].indexOf(
      record), 'index-link', 'doc'));
    body.append(action(isRisk ? phrase('Pridať toto riziko') : phrase('Pridať toto opatrenie'), () => add(ctx, type, x.id), 'primary', 'add'));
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
    if (picks.length) list.append(para(phrase('Podľa vášho prípadu'), 'kicker'), ...picks.map(item));
    if (rest.length) {
      if (picks.length) list.append(para(phrase('Ďalšie možnosti'), 'kicker'));
      list.append(...rest.map(item))
    }
    if (!filtered.length) list.append(para(phrase('Nenašla sa zhoda. Môžete pridať vlastný záznam.')));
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
    area.append(h('h3', {}, phrase('Ako znížite riziko?')));
    if (p.controls.length) area.append(div('picklist', p.controls.map(c => relation(obj, c))));
    const source=riskProposalSource(p,obj);
    const picks = matchedControls(s.risks.find(x => x.id === source)).filter(id=>s.controls.some(c=>c.id===id));
    if (picks.length) area.append(fold(phrase('Návrhy ochrany pre toto riziko'), picks.map(id => {
      const c = previewSource(p,s,s.controls.find(x=>x.id===id),t.locale,null,source);
      return div('pick-control', h('strong', {}, label(c)), fold(phrase('Ako ochranu overiť?'), para(c.method||trialFor(p,id)), sourceDetails(
        phrase('Technický protokol a zdroje'), c.markdown, c.source.split('#')[0])), action(phrase('Pridať a prepojiť'), () => add(ctx,
        'controls', id, obj.id), 'soft', 'add'));
    })));
    area.append(action(phrase('Pridať vlastné opatrenie'), () => add(ctx, 'controls', '', obj.id), 'textlink', 'add'));
  }
  if (type === 'controls') {
    picker.append(h('h3', {}, t('records.controlRisks', phrase('Ktoré riziká má opatrenie znížiť?'))),
      para(t('records.linkLater', phrase('Vyberte aj viac rizík. Ak ich ešte nepoznáte, k prepojeniu sa môžete vrátiť neskôr.')), 'hint'),
      p.risks.length ? div('picklist', p.risks.map(r => relation(r, obj))) : jump(phrase('Pridať riziko'), 'risks'));
  }
  if (type !== 'evidence') {
    area.append(h('h3', {}, phrase('Čím to doložíte?')));
    if (p.evidence.length) area.append(evidencePicker(ctx, obj.id, () => {
      changed();
      update();
      refreshLinks();
    }));
    area.append(action(phrase('Pridať a prepojiť podklad'), () => add(ctx, 'evidence', '', obj.id), 'textlink', 'add'));
  }
  const links = div('linked-items');
  area.append(links);
  function refreshLinks() {
    links.replaceChildren();
    for (const rec of linked(p, obj.id)) {
      const to = rec.classes ? 'evidence' : rec.harm !== undefined ? 'risks' : 'controls';
      links.append(jump(phrase('Otvoriť · ') + recordName(rec, s), to + '/' + p[to].indexOf(rec), 'index-link', 'doc'));
    }
  }
  refreshLinks();
  for (const x of g.links.filter(x => x.to === obj.id)) {
    const section = [...s.gates, ...s.worksheets, ...s.fields].find(f => f.id === x.from);
    if (!section && x.from !== 'decision') continue;
    const dest = x.from === 'decision' || x.from.startsWith('G') ? 'gates/' : x.from.startsWith('F') ? 'guide/' : 'worksheets/';
    area.append(jump(section?.title || phrase('Rozhodnutie prevádzkovateľa'), dest + x.from, 'index-link', 'file'));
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
  if(r.sourceId && (k==='title' && !r.title || type==='controls' && k==='method')) {
    const source=recordSource(p,s,r,t.locale);
    if(source && !source.context && !source.review)options.add(k==='title'?label(source):source.method||trial(r.sourceId));
  }
  if (['owner', 'phase', 'horizon', 'configuration', 'scope'].includes(k) || (type === 'risks' && k === 'method'))
    for (const rec of [...p.risks, ...p.controls]) {
      if (rec !== r && rec[k] && !(k === 'method' && rec.description !== undefined)) options.add(rec[k]);
    }
  for (const val of [...options].filter(v => v && v.length <= LIMITS.text).slice(0, 2)) {
    const input = box.querySelector('input,textarea');
    const sample = button(phrase('Použiť · ') + (val.length > 80 ? val.slice(0, 80) + '…' : val), () => {
      if (input.value) return;
      r[k] = input.value = val;
      sync();
      if(k==='owner')input.dispatchEvent(new Event('input'));
      else cb();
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
  const tools = ratingTools(ctx,r,shared,notify);
  for (const input of shared.querySelectorAll('[data-key]')) {
    reuse(ctx, 'risks', r, input.dataset.key, input.closest('label'), notify);
  }
  const stages = div('rating-pair');
  const refresh = [tools.refresh];
  for (const [stage, keys] of Object.entries(ratingFields)) {
    const before = stage === 'inherent';
    const group = inputs(keys);
    const level = group.querySelector('[data-key="' + stage + 'Level"]');
    const deviation = deviationPrompt(group.querySelector('[data-key="' + stage + 'Reason"]').closest('label'));
    const status = h('div', { class: 'estimate', 'aria-live': 'polite' });
    // Native select text may be clipped by the browser at narrow widths.
    const explanation = para('', 'scale-help');
    const basis = group.querySelector('[data-key="residualBasis"]');
    group.querySelector('[data-key="' + stage + 'Likelihood"]').closest('label').after(explanation);
    const basisHelp = para('', 'scale-help');
    if (basis) basis.closest('label').after(basisHelp);
    const output = para('', 'scale-value');
    const message = para('', 'scale-message');
    const apply = button(t('records.useScale', phrase('Použiť návrh stupnice')), () => {
      const expected = estimate(r, stage).expected;
      if (!expected || expected === 'unknown') return;
      r[stage + 'Level'] = level.value = expected;
      level.focus();
      notify();
    }, 'soft');
    status.append(output, apply, message);
    level.closest('label').after(status,deviation.view);
    const heading = before ? t('records.before', phrase('Pred ďalšími opatreniami')) :
      t('records.after', phrase('Po ďalších opatreniach'));
    stages.append(h('section', { class: 'rating-stage', 'aria-label': heading }, h('h3', {}, heading), group));
    refresh.push(() => {
      const e = estimate(r, stage);
      const possible = e.expected && e.expected !== 'unknown';
      const hasLevel = !!level.value && level.value !== 'unknown';
      const criteria = ['Severity', 'Likelihood'].map(suffix =>
        group.querySelector('[data-key="' + stage + suffix + '"]'));
      explanation.textContent = criteria.filter(x => x.value).map(x => x.selectedOptions[0].textContent).join(' · ');
      if (basis) basisHelp.textContent = basis.value ? basis.selectedOptions[0].textContent : '';
      const proposal = possible ? t('records.scaleProposal', phrase('Voliteľná stupnica šablóny · {level}'), {
        level: Array.from(level.options).find(option => option.value === e.expected)?.textContent
      }) : '';
      if (output.textContent !== proposal) output.textContent = proposal;
      output.hidden = !possible;
      apply.hidden = !possible || e.expected === level.value;
      const gap = !level.value ? t('records.missingRating', phrase('Vyberte stupeň rizika. Bez neho zostane hodnotenie otvorené.')) :
        !hasLevel ? t('records.unclearRating', phrase('Vysvetlite, čo treba na posúdenie ešte zistiť.')) : '';
      deviation.refresh(e);
      const text = [gap, e.gaps].filter(Boolean).join(' ');
      if (message.textContent !== text) message.textContent = text;
      message.hidden = !message.textContent;
      status.classList.toggle('needs-review', !hasLevel || e.pending);
      status.hidden = output.hidden && message.hidden;
    });
  }
  const view = div('sheet risk-estimates',
    h('h2', {}, t('records.ratings', phrase('Aké veľké je riziko pre ľudí?'))),
    para(t('records.period', phrase('Porovnajte tú istú ujmu za rovnaké obdobie. Ak podklady chýbajú, môžete odhad nechať otvorený.')), 'hint'),
    jump(t('records.openScale', phrase('Ako funguje voliteľná stupnica?')), 'worksheets/syn-m1'),
    shared, tools.view, stages,
    h('h3', {}, t('records.legalReview', phrase('Samostatné posúdenie vysokého rizika'))),
    para(say('Posúďte dnešný stav podľa toho, čo bolo skutočne overené. Pri nedostatku podkladov vyberte neistý výsledok. Predpoklad po plánovaných zmenách nestačí na určenie ďalšieho postupu podľa článku 36.',
      'Assess the current position using what you have actually verified. Choose “Uncertain” if evidence is missing. A projection alone cannot settle the next step under Article 36.'),'hint'),
    inputs(reviewFields));
  return { view, refresh: () => refresh.forEach(fn => fn()) };
}

// A count of completed fields says nothing about whether a safeguard works.
// The three statuses link directly to the inputs that support each claim.
function safeguardOverview(c, fields, focus) {
  const entries = [
    [say('Plán skúšky','Test plan'), 'method'],
    [say('Zavedenie','Implementation'), 'state'],
    [say('Overenie účinnosti','Effectiveness test'), 'validation']
  ];
  const items = entries.map(([name, key]) => {
    const item = button('', () => focus(key), 'test-step');
    item.append(h('span',{},name),h('strong'));
    return item;
  });
  const critical = para('', 'test-essential');
  const view = div('safeguard-stages', critical, div('test-steps',items));
  const refresh = alerts => {
    const ready = fields.every(k=>c[k].trim()) && c.critical !== 'uncertain';
    const failed = c.validation === 'fail';
    const disputed = alerts.some(item => item.source==='control') ||
      alerts.some(item => item.kind==='failed' || item.kind==='conflict');
    const state = [
      [ready ? say('Základný plán vyplnený','Basic plan recorded') : say('Treba doplniť','Details needed'),ready],
      [controlEnums.state[c.state], c.state==='implemented'],
      [c.validation==='pass' && disputed ? say('Úspech treba preveriť','Recheck the pass') :
        c.validation ? controlEnums.validation[c.validation] : say('Bez výsledku','No result yet'),
        c.validation==='pass' && !disputed]
    ];
    items.forEach((item, i) => {
      item.lastElementChild.textContent = state[i][0];
      item.dataset.tone = i===2 && failed ? 'failed' : state[i][1] ? 'recorded' : 'open';
    });
    critical.textContent = c.critical==='yes' ? say('Nevyhnutné pred spustením tejto fázy','Essential before this phase starts') :
      c.critical==='no' ? say('Označené ako nepovinné pre túto fázu','Marked as non-essential for this phase') :
        say('Preverte, či je opatrenie pre túto fázu nevyhnutné.','Check whether this phase depends on the safeguard.');
  };
  return {view,refresh};
}

function issueLinks(ctx, issue, {currentControl, currentRisk} = {}) {
  const {p,s} = ctx;
  const links = [];
  const control = p.controls.find(c=>c.id === issue.controlId);
  if (control && currentControl!==control)
    links.push(jump(say('Skontrolovať skúšku · ', 'Review test · ') + recordName(control,s),
      'controls/'+p.controls.indexOf(control)+'/validation','textlink','edit'));
  if (issue.source==='action') {
    const index = p.system?.actions.findIndex(row=>row.details?.id===issue.actionId);
    if (index>=0) links.push(jump(say('Preveriť úkon ','Review action ')+(index+1),'guide/F19/tests/'+(index+1),'textlink','arrow'));
  }
  for (const id of issue.riskIds || []) {
    const risk = p.risks.find(r=>r.id===id);
    if (risk && risk!==currentRisk) links.push(jump(
      say('Prehodnotiť riziko · ','Reassess risk · ')+recordName(risk,s),'risks/'+p.risks.indexOf(risk)+'/residualBasis','textlink','arrow'));
  }
  if (issue.route==='todo') links.push(jump(say('Preveriť skorší záver','Review earlier finding'),'todo','textlink','arrow'));
  else if (!links.length && !currentControl && !currentRisk && issue.route)
    links.push(jump(say('Otvoriť záznam','Open record'),issue.route,'textlink','arrow'));
  const followUp = control && issue.kind==='failed' && !currentControl ?
    [control.remediation || control.owner, control.retest].filter(Boolean).join(' · ') : '';
  return h('div',{class:'review-issue', 'data-tone':issue.severity},
    h('strong',{},issue.message),followUp ? para(followUp) : null, links);
}

// Keep test results and outstanding actions visible outside the technical appendix.
function verification(ctx,c,notify) {
  const inputs = keys => inputGroup(ctx,c,controlFields,controlEnums,keys,'controls',notify);
  const outcome = inputs('state deadline validation date results limits evidence');
  const failure = div('test-followup');
  const correction = inputs('remediation retest review');
  const view = div('sheet verification',h('h2',{},say('Zavedenie a výsledok skúšky','Implementation and test results')),
    para(say('Opatrenie môže byť zavedené a v skúške zlyhať. Ak skúška ešte neprebehla, uveďte to vo výsledku.',
      'An implemented safeguard can still fail. If you have not run the test, select “Not performed”.'),'hint'),
    outcome, h('h3',{},say('Náprava a ďalšie overenie','Correction and retesting')),failure,correction);
  const refresh = alerts => {
    const failed = c.validation==='fail' || alerts.some(i=>i.kind==='failed');
    view.classList.toggle('has-failure',failed);
    failure.hidden = !failed;
    if (failed) {
      failure.replaceChildren(
        h('strong',{},say('Skúška zlyhala. Preverte aj odhady, ktoré sa opierali o úspešný výsledok.',
          'A test failed. Revisit estimates that depended on it passing.')),
        para(say('Za opatrenie zodpovedá · ','Safeguard owner · ')+(c.owner.trim() || say('treba určiť','unassigned'))),
        para(say('Určte, kto a dokedy chybu odstráni a kedy skúšku zopakujete.',
          'Name the person who will fix the problem, set a deadline and plan the retest.')));
    }
  };
  return {view,refresh};
}

function editView(ctx, type, index, focus) {
  const {
    p,
    s,
    changed,
    guarded,
    render
  } = ctx, def = types[type], r = p[type][index], source = recordSource(p,s,r,t.locale);
  const check = div('record-state');
  const view = div('narrow', jump(def.name, type, 'textlink', 'back'), head(def.new.replace(phrase('Nové '), phrase('Upraviť ')).replace(phrase('Nový podklad'),
    phrase('Podklad k posúdeniu')), source ? label(source) : def.desc));
  if (source) view.append(sourceDetails(type === 'risks' ? phrase('Príklad situácie a pôvodný podklad') : phrase('Návrh ochrany a overenie účinnosti'),
    source.markdown, source.source.split('#')[0]));
  const steps = div('record-steps');
  const short = type === 'risks' ? 'title cause harm owner additionalControls' :
    type === 'controls' ? 'title description critical owner method criterion' : '';
  const shortKeys = short.split(' ');
  const notify = () => {
    const field=type==='risks'?'F43':type==='controls'?'F47':null;
    if (field && p.fields[field].status==='answered') p.fields[field].status='working';
    changed();
    update();
  };
  const test = type === 'controls' ? verification(ctx,r,notify) : null;
  const testKeys = test ? [...test.view.querySelectorAll('[data-key]')].map(i=>i.dataset.key) : [];
  const plan = test ? safeguardOverview(r,short.split(' '),focusKey) : null;
  shortKeys.push(...testKeys);
  const ratings = type === 'risks' ? ratingPanel(ctx, r, notify) : null;
  if (ratings) shortKeys.push(...[sharedFields, reviewFields, ...Object.values(ratingFields)].join(' ').split(' '));
  const detailed = def.groups.map(([title, keys]) => [title, keys.split(' ').filter(k => !shortKeys.includes(k)).join(' ')]).filter(row =>
    row[1]);
  const groups = short ? [
    [type === 'risks' ? phrase('Komu a ako môže vzniknúť ujma?') : say('Základný plán opatrenia a skúšky','Safeguard and test plan'), short], ...detailed
  ] : def.groups;
  const details = fold(phrase('Odborné podrobnosti'), para(
    phrase('Pred rozhodnutím prejdite aj tieto časti. Zostávajú v kontrole úplnosti aj v dokumente.'), 'hint'));
  const detailBody = details.lastElementChild;
  if (type === 'controls' && source && !source.context && !source.review)
    view.append(para(source.method || trial(source.id), 'guide-tip'));
  const panels = [];
  const go = i => {
    if (short && i > 0) details.open = true;
    panels.forEach((v, j) => v.open = i === j);
    panels[i].querySelector('summary').focus();
    panels[i].scrollIntoView({
      block: 'start'
    })
  };

  function focusKey(key) {
    const i = groups.findIndex(row => row[1].split(' ').includes(key));
    if (i>=0 && (!panels[i].open || i>0)) go(i);
    const input = [...view.querySelectorAll('[data-key]')].find(el=>el.dataset.key===key);
    if (!input) return false;
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'center'});
    return true;
  }

  function update() {
    const flags = checks(p);
    const alerts = flags.filter(x => x.severity && (x.controlId===r.id || x.riskIds?.includes(r.id)));
    const validity=getDecisionReview(p,t.locale,flags);
    const otherFlags = flags.filter(x => !x.severity && x.path.split('.')[1]===r.id &&
      (!ratings || !/\.(inherent|residual)\.conflict$/.test(x.path)));
    const current = {currentControl:test ? r : undefined,currentRisk:ratings ? r : undefined};
    check.replaceChildren(...alerts.map(x=>issueLinks(ctx,x,current)), ...otherFlags.map(x => callout(x.message, true)));
    if(validity.reason && (validity.controlIds.has(r.id) || validity.riskIds.has(r.id)))
      check.append(callout(validity.reason,true));
    test?.refresh(alerts);
    plan?.refresh(alerts);
    ratings?.refresh();
    if (short) {
      const hiddenKeys = new Set(detailed.flatMap(([, keys]) => keys.split(' ')));
      const missing = checkProject(p, s).filter(x => x.path.startsWith(type + '.' + r.id + '.') && hiddenKeys.has(x.path.split('.')[2]));
      details.querySelector('summary').firstChild.textContent = phrase('Odborné podrobnosti') + (missing.length ? phrase(' · na preverenie ') + missing
        .length : '');
    }
    panels.forEach((v, j) => {
      const group = groups[j][1].split(' ');
      const cnt = group.filter(k => r[k]).length;
      v.querySelector('small').textContent = cnt && !(test && j===0) ? cnt + ' / ' + group.length : ''
    });
  }
  groups.forEach(([title, keys], i) => {
    const panel = fold(div('topic-label', h('span', {
      class: 'step-circle'
    }, i + 1), h('strong', {}, title), h('small')));
    const body = panel.lastChild;
    const inputs = inputGroup(ctx, r, def.defs, def.enums, keys, type, notify);
    body.append(inputs);
    for (const input of inputs.querySelectorAll('[data-key]')) {
      const k = input.dataset.key;
      if (short && input.tagName !== 'SELECT') reuse(ctx, type, r, k, input.closest('label'), notify);
    }
    if (type === 'evidence' && !i) body.append(h('h3', {}, phrase('O aký podklad ide?')), div('picklist', Object.entries(evidenceClasses).map(([
      v, title
    ]) => choice(title.slice(4), r.classes.includes(v), yes => {
      r.classes = yes ? [...r.classes, v] : r.classes.filter(k => k !== v);
      changed()
    }))));
    if (ratings && !i) body.append(div('actions', action(t('records.goRate', phrase('Prejsť na hodnotenie rizika')), () => {
      ratings.view.querySelector('textarea,select').focus();
      ratings.view.scrollIntoView({ block: 'start' });
    }, 'soft', 'arrow')));
    else if (test && !i) body.append(div('actions',action(say('Prejsť k výsledkom skúšky','Go to test results'),()=>focusKey('state'),'soft','arrow')));
    else body.append(div('actions', i < groups.length - 1 ? action(phrase('Ďalšia časť'), () => go(i + 1),
      'soft', 'arrow') : jump(
      phrase('Späť na zoznam'), type, 'link-button primary')));
    panel.open = i === 0;
    panels.push(panel);
    (short && i > 0 ? detailBody : steps).append(panel);
  });
  update();
  const picker = type === 'controls' ? div('sheet risk-picker') : null;
  if (plan) view.append(plan.view);
  view.append(check);
  if (picker) view.append(picker);
  view.append(steps);
  if (ratings) view.append(ratings.view);
  if (test) view.append(test.view);
  const attach = actionLinks(p,type,r,notify);
  if (attach) view.append(attach);
  view.append(joins(ctx, type, r, update, picker), ...(short ? [details] : []), div('actions', jump(phrase('Späť na zoznam'), type,
    'link-button primary'), jump(phrase('Na overenie'),
    'todo'), button(phrase('Odstrániť záznam'), guarded(async () => {
    const idsKey = {risks:'riskIds', controls:'controlIds', evidence:'evidenceIds'}[type];
    const usedBy = p.system?.actions.findIndex(row=>row.details?.[idsKey]?.includes(r.id));
    if (usedBy >= 0) {
      ctx.notice(phrase('Záznam je priradený k úkonu ') + (usedBy+1) + say('. Najprv ho odpojte v kroku 2.','. Unlink it in step 2 first.'));
      window.scrollTo(0,0);
      return;
    }
    if (!await confirmAction(phrase('Odstrániť záznam?'), phrase('Záznam aj jeho prepojenia sa odstránia. Samostatné podklady zostanú.'),
        phrase('Odstrániť'))) return;
    p[type].splice(index, 1);
    p.guide.links = p.guide.links.filter(x => x.from !== r.id && x.to !== r.id);
    changed();
    location.hash = type;
  }), 'danger subtle')));
  if(type==='controls') {
    const verifier=view.querySelector('[data-key="verifier"]');
    verifier.closest('label').after(independencePanel(view.querySelector('[data-key="owner"]'),verifier));
  }
  if (focus) requestAnimationFrame(() => {
    if (view.isConnected && !focusKey(focus)) picker?.querySelector('input,a')?.focus();
  });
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
  // Show failures before routine missing fields from the same record.
  for (const x of issues.filter(x=>x.severity)) {
    if (gate==='G03' && (x.source==='control' || x.source==='action')) {
      const [group,id]=x.path.split('.');
      add(x.route,x.message,group+'/'+id);
    }
    if (gate==='G04' && x.riskIds?.length) add(x.route,x.message);
  }
  for (const task of p.guide.tasks) {
    if (task.done || !(taskFields(p,task).some(id=>relevant.has(id)) || (!task.field && gate === 'G05'))) continue;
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
    if (gate === 'G05' && group === 'dispositions') add('risks', t('records.openSituations', phrase('Skontrolovať výber rizík')));
    if (gate === 'G06' && group === 'changes') add('todo', t('records.openChanges', phrase('Preveriť zmeny posúdenia')));
  }
  if (!links.size) return null;
  const items = [...links.values()].map(({label, route}) => jump(label, route, 'index-link', 'edit'));
  return div('gate-gaps', para(say('Súvisiace otázky a záznamy','Related questions and records'), 'hint'),
    ...items.slice(0, 3), items.length > 3 ? fold(t('records.moreLinks', phrase('Ďalšie otvorené body')), ...items.slice(3)) : null);
}

function decisionChecks(ctx, flags) {
  const box=div('decision-checks');
  const relevant=flags.filter(x=>x.severity).sort((a,b)=>
    Number(b.severity==='blocker')-Number(a.severity==='blocker') ||
    Number(b.kind==='failed')-Number(a.kind==='failed'));
  if (!relevant.length) return box;
  const heading=relevant.some(x=>x.severity==='blocker') ?
    say('Chýba potvrdenie kritickej ochrany','Critical safeguards need attention') :
    say('Čo ešte treba preveriť','Findings to review');
  box.append(h('h2',{},heading), ...relevant.slice(0,3).map(x=>issueLinks(ctx,x)));
  if (relevant.length>3) box.append(fold(say('Ďalšie zistenia','More findings'), ...relevant.slice(3).map(x=>issueLinks(ctx,x))));
  return box;
}

function decision(ctx, id) {
  const {
    p,
    s,
    changed
  } = ctx;
  const warnings = div('stack');
  const issues = checkProject(p, s);
  const states = [];
  const record=para('','decision-state');
  const update = () => {
    const flags = checks(p);
    const {gateNotes,consultation}=getDecisionReview(p,t.locale,flags);
    states.forEach(([element,data,id])=>{
      element.textContent = [gateNotes[id],data.result ? gateEnums.result[data.result] : say('Bez záveru','No finding yet')].filter(Boolean).join(' · ');
      element.dataset.tone = data.result==='blocked' ? 'failed' : data.result==='clear' && !gateNotes[id] ? 'recorded' : 'open';
    });
    record.textContent = say('Zaznamenané rozhodnutie · ','Recorded decision · ') + decisionEnums.state[p.decision.state];
    warnings.replaceChildren(...flags.filter(i => i.path.endsWith('.conflict') || i.path.endsWith('.high')).map(i => callout(i.message,
      true)));
    if(consultation)warnings.append(callout(consultation,true));
    if (p.decision.state === 'phase' && checkProject(p, s).length) warnings.append(callout(
      phrase('Pred spustením preverte všetky otvorené položky. Aplikácia nevydáva povolenie ani nepotvrdzuje súlad.'), true));
  };
  const view = div('narrow', head(phrase('Pred rozhodnutím'),
      phrase('Pre každú fázu skontrolujte podmienky. O nasadení rozhoduje oprávnená osoba prevádzkovateľa. Zodpovedná osoba pre ochranu údajov poskytuje radu.')
    ),
    decisionChecks(ctx,issues), evidenceReviewPanel(ctx), sourceDetails(phrase('Ako posúdiť jednotlivé podmienky'), s.sections09.find(x => x.id === 'rozhodnutie').markdown,
      'dpia-agenticka-ai/09-firemny-postup-a-prilohy.md'), jump(phrase('Preveriť otvorené body'), 'todo', 'textlink', 'list'));
  let previousState=p.decision.state;
  let snapshot=JSON.stringify(p.decision);
  const onChange = () => {
    const current=JSON.stringify(p.decision);
    if(snapshot!==current && p.fields.F57.status==='answered') p.fields.F57.status='working';
    snapshot=current;
    if (previousState!==p.decision.state) {
      syncDecisionChoice(p);
      previousState=p.decision.state;
    }
    changed();
    update()
  };
  for (const [i, gate] of s.gates.entries()) {
    const data = p.gates[gate.id];
    const state=h('small',{class:'gate-state'});
    states.push([state,data,gate.id]);
    const panel = fold(div('topic-label', h('span', {
        class: 'step-circle'
      }, i + 1), h('strong',{},gate.title),state),
      gateLinks(p, issues, gate.id),
      inputGroup(ctx, data, gateFields, gateEnums, 'applicability result reason condition', 'gates', onChange),
      fold(phrase('Rozsah, zodpovednosti a podklady'), relatedRecords(ctx, gate.id, onChange), inputGroup(ctx, data, gateFields, gateEnums,
        'scope phase configuration evidence owner verifier date', 'gates', onChange)));
    panel.dataset.gate=gate.id;
    panel.open = gate.id === id;
    view.append(panel);
  }
  const panel = fold(phrase('Rozhodnutie prevádzkovateľa'), para(
      phrase('Zapíšte iba rozhodnutie, ktoré bolo skutočne prijaté. Ak pretrváva vysoké riziko, posúďte predchádzajúcu konzultáciu pred spracúvaním.'),
      'hint'),
    issues.some(x=>x.severity==='blocker') ?
      callout(say('Pred zaznamenaním rozhodnutia skontrolujte vyššie uvedené kritické opatrenia.',
        'Review the critical safeguards highlighted above before recording the decision.'),true) : null,
    jump(phrase('Posúdenie článku 36'), 'guide/F56'), relatedRecords(ctx, 'decision', onChange), inputGroup(ctx, p.decision, decisionFields,
      decisionEnums, Object.keys(decisionFields).join(' '), 'decision', onChange));
  panel.open = id === 'decision';
  panel.dataset.gate='decision';
  view.append(panel,record,warnings, div('actions', jump(phrase('Späť k odôvodneniu'), 'guide/F57'), jump(phrase('Prejsť na dokument'), 'document',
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
    const validity=getDecisionReview(p,t.locale,flags);
    for (const [i, r] of p[type].entries()) {
      let info;
      if (type === 'risks') {
        const before = estimate(r, 'inherent');
        const value = !r.inherentLevel ? t('records.beforeMissing', phrase('Chýba východiskové hodnotenie.')) :
          before.name + ' · ' + before.value + (before.pending ? t('records.needsReview', phrase(' · treba preveriť')) : '') + '.';
        info = value + ' ' + riskState(r, flags);
      } else if (type === 'controls') {
        const paired = p.guide.links.some(x => x.to === r.id && p.risks.some(risk => risk.id === x.from));
        const critical=r.critical==='yes' ? say('Kritické opatrenie · ','Critical safeguard · ') : '';
        const alert=flags.find(x=>x.controlId===r.id && x.severity);
        info = critical + controlState(r) + (alert ? say(' · treba preveriť',' · review needed') : '') +
          (paired ? '' : t('records.controlMissing', phrase(' · bez priradeného rizika')));
      } else info = evidenceEnums.status[r.status];
      if(validity.reason && (validity.controlIds.has(r.id) || validity.riskIds.has(r.id))) info+=' · '+validity.reason;
      const failed = type==='controls' && r.validation==='fail' ||
        type==='risks' && flags.some(x=>x.kind==='failed' && x.riskIds?.includes(r.id));
      list.append(jump(div('record-link', h('strong', {}, recordName(r, s)), h('small', {'data-tone':failed?'failed':null}, info), icon('chevron')), type + '/' + i,
        'index-link'));
    }
    view.append(list);
  }
  const nextRow = () => div('actions next-row', jump(phrase('Späť'), url(prev), 'textlink', 'back'), action(type === 'risks' ?
    phrase('Pokračovať k hodnoteniu') : type === 'controls' ? phrase('Pokračovať k podkladom') : phrase('Pokračovať v posúdení'), () => {
      p.guide.last = next;
      changed();
      location.hash = url(next)
    }, 'primary', 'arrow'));
  if (type === 'risks') view.append(jump(phrase('Všetky témy'), 'topics', 'textlink', 'list'));
  view.append(nextRow());
  if (type !== 'evidence') view.append(catalog(ctx, type, sub), nextRow());
  else if (!p.evidence.length) view.append(callout(
    phrase('Príkladom je protokol o skúške s uvedením verzie, rozsahu, dátumu a výsledku. Po pridaní ho môžete priradiť k otázke, riziku aj opatreniu.')
  ));
  return view;
}
