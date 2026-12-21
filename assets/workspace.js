import {screenPanel} from './screen-editor.js';
import {purposeEditor} from './purpose-editor.js';
import {purposeApplies} from './guide.js';
import { t, exportName, lower, language } from './i18n.js';
import { significantAutomation } from './project.js';
import { catalogName } from './catalog-names.js';
import { riskOverview } from './risk-overview.js';
import { systemEditor } from './system-editor.js';
import {
  h,
  button,
  link,
  field,
  md,
  sourceDetails,
  modal,
  confirmAction,
  download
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
  icon,
  longDate
} from './components.js';
import {
  topics,
  order,
  topicFor,
  cards,
  questions,
  specials,
  nameOf,
  attachGuide,
  fieldText,
  fieldGap,
  complete,
  checks,
  checkLabels,
  sendLabels,
  recipients,
  linked,
  selection,
  plainOption,
  plainTitle
} from './guide.js';
import {
  checkProject,
  uid,
  exportMarkdown
} from './model.js';
import {
  reportNames,
  recordName
} from './report.js';

import {
  flowKeys,
  openFacts,
  factsGap
} from './assessment.js';
import {
  hints,
  colleagues
} from './prompts.js';
import {
  LIMITS
} from './model.js';
// The shorter first pass never changes the coverage or completion rules.
const firstPass = ['F14', 'F19', 'F10', 'F13', 'F20', 'F25', 'F43', 'F45'];
const contextLabels = {
  F02: 'Dohody a zodpovednosti dodávateľov',
  F09: 'Potreba DPIA a skoršie posúdenia · odborná karta',
  F20: 'Tok a životnosť údajov',
  F33: 'Kto v skutočnosti rozhoduje',
  F44: 'Stupnica a pravidlá hodnotenia · odborná karta',
  F56: 'Kedy treba konzultovať s úradom'
};
export const cleanTitle = s => s.startsWith('K02 ') ? 'Potreba DPIA a skoršie posúdenia' : s.replace(/^(K\d\d|INFO-01|SYN-M1) /, '')
  .replace('Screening', 'Posúdenie');
export function topicIndex({
  p,
  s
}, expert = false) {
  const search = h('input', {
    type: 'search',
    placeholder: 'Hľadať otázku, tému alebo označenie',
    'aria-label': 'Hľadať v témach'
  });
  const box = div('topics'),
    shown = div('actions', jump('Riziká', 'risks', 'link-button'), jump('Opatrenia', 'controls', 'link-button'), jump('Podklady k DPIA',
      'evidence', 'link-button'), jump('Rozhodnutie', 'gates', 'link-button'));
  const where = topicFor(p.guide?.last || 'F14');
  const view = div('narrow', head(expert ? 'Odborný prehľad' : 'Všetky témy', expert ?
      'Pôvodné členenie, formulácie a záznamy tej istej DPIA. Zmeny sa prejavia aj v sprievodcovi.' :
      'Začnite prvou témou alebo prejdite priamo na otázku, ku ktorej máte podklady.'),
    div('actions', jump('Pokračovať v sprievodcovi', 'guide', 'link-button primary', 'arrow'), jump(expert ? 'Témy sprievodcu' :
      'Odborný prehľad', expert ? 'topics' : 'expert', 'textlink', 'guide')), shown, search, box);

  if (!expert) shown.prepend(jump('Potreba DPIA', 'screening/1', 'link-button', 'list'));
  if (!expert) view.insertBefore(div('guided-box', h('strong', {}, 'Prvý prechod'),
      para('Osem otázok na zorientovanie sa v prípade. Zvyšok doplníte v siedmich témach.'),
      jump('Prejsť základné otázky', 'guide/' + (firstPass.find(id => !complete(p, id)) || 'F14') + '/start', 'textlink', 'arrow')),
    shown);

  function fill() {
    const q = lower(search.value.trim());
    box.replaceChildren();
    const entries = expert ? s.nodes.filter(n => n.fields.length).map(n => ({
      ids: n.fields,
      name: n.title,
      node: n.id
    })) : topics;
    entries.forEach((topic, i) => {
      const ids = topic.ids.filter(id => !q || lower([id, topic.name, nameOf(id), questions[id]?.[1],
        s.fields.find(f => f.id === id)?.title].join(' ')).includes(q));
      if (!ids.length) return;
      const answered = ids.filter(id => questions[id] && complete(p, id)).length;
      const entries = ids.map(id => {
        const f = s.fields.find(x => x.id === id);
        const label = expert ? id + ' · ' + f.title : nameOf(id);
        const a = jump(label, f ? (expert ? 'fields/' + topic.node + '/' + id : 'guide/' + id) : id, 'index-link', f && complete(p,
          id) ? 'checked' : f ? 'doc' : 'list');
        if (f) a.append(h('small', {}, complete(p, id) ? p.fields[id].status === 'na' ? 'Vylúčené' : 'Zodpovedané' : p.guide?.tasks
          .some(t => t.field === id && !t.done) ? 'Na overenie' : p.fields[id].status ? 'Rozpracované' : ''));
        return a;
      });
      const details = fold(div('topic-label', !expert ? h('span', {
        class: 'step-circle'
      }, i + 1) : null, h('strong', {}, topic.name), !expert ? h('small', {}, answered + ' / ' + ids.filter(id => questions[id])
        .length + (ids.some(id => specials[id]) ? ' otázok + ' + ids.filter(id => specials[id]).length + ' ďalší krok' + (ids
          .filter(id => specials[id]).length > 1 ? 'y' : '') : '')) : null), entries);
      details.open = !!q || where === topic;
      box.append(details);
    });
    const sheets = s.worksheets.filter(w => lower(w.title + ' ' + w.id).includes(q));
    if (sheets.length) {
      const details = fold('Doplňujúce karty a protokoly', sheets.map(w => jump(expert ? w.title : cleanTitle(w.title), 'worksheets/' + w
        .id, 'index-link', 'file')));
      details.open = !!q;
      box.append(details);
    }
    if (!box.children.length) box.append(para('Nenašla sa žiadna téma. Skúste iný názov.'));
  }
  search.addEventListener('input', fill);
  fill();
  return view;
}
const dependencyNotes = {
  F26: 'Zmenilo sa posúdenie oprávneného záujmu. Preverte dotknuté účely a rozhodnutie.',
  F14: 'Zmenil sa účel. Preverte použitý právny základ, rozsah údajov, alternatívy, riziká a rozhodnutie.',
  F19: t('flow.changedActions', 'Zmenil sa postup systému. Preverte povolené úkony, dohľad človeka, riziká, skúšky a rozhodnutie.'),
  F22: 'Zmenili sa oprávnenia. Preverte tok údajov, možnú ujmu, skúšky a rozhodnutie.',
  F23: 'Zmenilo sa uchovávanie údajov. Preverte lehoty, výkon práv, oddelenie pamäte a skúšky.',
  F02: 'Zmenili sa dodávatelia. Preverte roly, zmluvy a cezhraničný prístup.',
  F13: 'Zmenili sa údaje alebo skupiny ľudí. Preverte potrebu DPIA, právny základ aj dopady.',
  F25: 'Zmenil sa právny základ. Preverte súvisiace podmienky a rozhodnutie.',
  F35: 'Zmenili sa údaje o prenosoch. Overte príjemcov, použiteľné záruky a rozhodnutie.'
};
export function changeWatcher(ctx, f) {
  const {
    p,
    changed
  } = ctx, a = p.fields[f.id], g = attachGuide(p);
  const text = () => [fieldText(p, f), selection(f, a).join(' · ')].filter(Boolean).join('\n');
  const before = text(),
    answered = complete(p, f.id) || !!p.decision.state;
  let noted = false;
  return () => {
    if (!noted && answered && before && before !== text() && dependencyNotes[f.id]) {
      g.changes.unshift({
        id: uid('h'),
        field: f.id,
        date: new Date().toISOString(),
        message: dependencyNotes[f.id],
        previous: before.length>1750000 ? before.slice(0,1750000)+'\n[Záznam zmeny obsahuje iba začiatok pôvodnej odpovede.]' : before,
        resolution: ''
      });
      noted = true;
    }
    changed();
  };
}

function modeGroup(entries, current, onChange, key) {
  return div('picklist', Object.entries(entries).map(([v, label]) => choice(label, current === v, () => onChange(v), 'radio', key, v)));
}

function guidePurpose(ctx, refresh) {
  const {
    p
  } = ctx, g = p.guide;
  const area = div('purpose');
  const prompts = [
    ['result', t('flow.purpose', 'Akú úlohu má systém splniť?'), 'napr. navrhnúť odpoveď', ['pripraviť návrh odpovede na reklamáciu',
      'vyhľadať informácie v interných dokumentoch', 'rozdeliť prijaté požiadavky podľa témy'
    ]],
    ['people', 'Pre koho je výsledok určený?', 'napr. pracovníkov podpory', ['pracovníkov podpory', 'zákazníkov e-shopu',
      'zamestnancov'
    ]],
    ['data', 'Ktoré údaje na to potrebuje?', 'napr. číslo objednávky', ['číslo objednávky a stav reklamácie', 'text prijatej žiadosti',
      'kontaktné údaje zákazníka'
    ]],
    ['why', 'Prečo práve tieto údaje?', 'Vysvetlite, na čo slúžia a čo by bez nich nebolo možné.', []]
  ];
  for (const [k, label, ph, options] of prompts) {
    const block = field(label, g.purpose, k, refresh, {
      small: k !== 'why',
      rows: 2,
      attrs: {
        placeholder: ph,
        id: 'purpose-' + k,
        autocomplete: 'off'
      }
    });
    area.append(block);
    if (options.length) {
      const input = block.querySelector('input');
      const btn = action('Vybrať príklad', async () => {
        const result = await modal(label, div('', para(
          'Vyberte formuláciu iba vtedy, ak zodpovedá vášmu prípadu. Potom ju môžete upraviť.', 'hint')), finish => [...options
          .map(o => button(o, () => finish(o), 'pick-sample')), button('Napísať vlastnú odpoveď', () => finish(null), 'soft')
        ]);
        if (result) {
          if (input.value.trim() && input.value !== result && !await confirmAction('Nahradiť túto odpoveď?', result, 'Použiť výber'))
            return;
          input.value = result;
          g.purpose[k] = result;
          refresh();
        }
        input.focus();
      }, 'sample');
      block.querySelector('span').classList.add('sample-label');
      const wrapper = div('example-field', block, btn);
      area.append(wrapper);
    }
  }
  return area;
}

function sendPart(ctx, refresh) {
  const g = ctx.p.guide;
  const follow = div('follow');

  function draw() {
    follow.replaceChildren();
    if (g.send === 'person') {
      const picks = div('picklist');
      for (const [k, label] of Object.entries(checkLabels)) picks.append(choice(label, g.checks.includes(k), on => {
        g.checks = !on ? g.checks.filter(x => x !== k) : k === 'only' ? ['only'] : [...g.checks.filter(x => x !== 'only'), k];
        picks.querySelectorAll('input').forEach(n => n.checked = g.checks.includes(n.value));
        refresh();
      }, 'checkbox', 'worker', k));
      follow.append(h('h3', {}, 'Čo môže pracovník urobiť?'), picks);
    }
    if (g.send === 'agent') follow.append(h('h3', {}, 'Odkiaľ získa adresu príjemcu?'), modeGroup(recipients, g.recipient, k => {
      g.recipient = k;
      const custom = follow.querySelector('details');
      if (custom && (k === 'other' || !g.detail)) custom.open = k === 'other';
      refresh()
    }, 'recipient'));
    if (g.send === 'unknown') follow.append(callout(
      'Po pokračovaní sa otázka pridá do časti Na overenie. Môžete ju prideliť správcovi aplikácie.'));
    if (['person', 'agent'].includes(g.send)) {
      const custom = fold('Iný postup alebo spresnenie', field('Akú ďalšiu možnosť má človek alebo agent?', g, 'detail', refresh, {
        rows: 2
      }));
      custom.open = !!g.detail || g.recipient === 'other';
      follow.append(custom);
    }
  }
  const radios = modeGroup(sendLabels, g.send, async key => {
    if (g.send !== key && (g.detail || g.checks.length || g.recipient) && !await confirmAction('Zmeniť postup?',
        'Doplnenia k predchádzajúcemu spôsobu odosielania sa nahradia. Po zmene potvrdenej odpovede nájdete predošlé znenie v časti Na overenie.',
        'Zmeniť postup')) {
      radios.querySelectorAll('input').forEach(x => x.checked = x.value === g.send);
      return;
    }
    g.send = key;
    g.checks = [];
    g.recipient = '';
    g.detail = '';
    draw();
    refresh();
  }, 'sending');
  draw();
  return div('sender', h('h3', {}, 'Kto odosiela správy?'), radios, follow);
}

function upsertTask(p, id, question) {
  const g = attachGuide(p);
  let t = id && g.tasks.find(t => !t.done && t.field === id);
  if (!t) {
    t = {
      id: uid('t'),
      field: id,
      question,
      owner: '',
      due: '',
      reply: '',
      done: false
    };
    g.tasks.unshift(t);
  }
  return t;
}
function missingFlowQuestions(p) {
  const rows = p.guide?.facts?.flows || [];
  return rows.flatMap((row, i) => {
    const questions = Object.entries(flowKeys).filter(([key]) => !row[key].trim()).map(([, label]) => label);
    return questions.length ? [t('flow.stepMissing', 'Krok {step} · {questions}', {
      step: i + 1,
      questions: questions.join(' ')
    })] : [];
  }).join('\n');
}

export async function makeTask(ctx, id = '', question = '', role = '', destination = '') {
  const {
    p,
    changed,
    render
  } = ctx;
  const gaps = id === 'F20' ? missingFlowQuestions(p) : '';
  let prompt = gaps ? t('flow.requestMissing', 'Prosím, doplňte informácie o týchto krokoch spracúvania.') + '\n' + gaps : '';
  if (prompt.length > LIMITS.text) prompt = t('flow.manyMissing',
    'Ktoré údaje chýbajú pri jednotlivých krokoch spracúvania? Doplňte prosím všetky otvorené položky.');
  const obj = {
    question: prompt || question || nameOf(id),
    owner: role,
    due: ''
  };
  if (!id && !question) obj.question = '';
  const old = id && p.guide?.tasks.find(task => task.field === id && !task.done && (!role || task.owner === role));
  if (old) Object.assign(obj, old);
  const body = div('',
    old ? para(t('flow.updateExisting', 'K tejto otázke už máte otvorenú úlohu. Tu ju môžete upraviť.')) : null,
    destination === 'advance' ? para(t('flow.advance', 'Po uložení sa posuniete ďalej. Otázku nájdete v časti Na overenie.')) :
    destination === 'stay' ? para(t('flow.stay', 'Po uložení zostanete pri tejto otázke.')) : null,
    para('Úloha zostane v tomto prehliadači. Nič sa automaticky neodosiela.', 'hint'), field('Čo treba zistiť?', obj,
    'question', () => {}, {
      rows: gaps ? 5 : 3
    }), field('Kto to overí?', obj, 'owner', () => {}, {
    small: true,
    attrs: {
      placeholder: 'Napríklad správca aplikácie'
    }
  }), field('Dokedy?', obj, 'due', () => {}, {
    small: true,
    attrs: {
      type: 'date'
    }
  }));
  const templates = div('actions');
  for (const [role, prompts] of Object.entries(colleagues)) {
    if (!prompts[id]) continue;
    templates.append(button(({
      IT: 'Pre IT',
      Dodávateľ: 'Pre dodávateľa',
      Vedenie: 'Pre vedenie'
    })[role] || 'Pre právne oddelenie', () => {
      const area = body.querySelector('textarea'),
        owner = body.querySelector('input');
      if (!prompt) area.value = obj.question = prompts[id];
      owner.value = obj.owner = role;
      area.focus();
    }, 'soft'));
  }
  if (templates.children.length && !old) body.prepend(templates);
  if (old && prompt && !old.question.includes(gaps)) {
    body.append(para(gaps, 'prose'), button(t('flow.addMissing', 'Pripojiť chýbajúce otázky'), () => {
      const area = body.querySelector('textarea');
      const missing = gaps.split('\n').filter(line => !obj.question.includes(line));
      const joined = [obj.question, ...missing].filter(Boolean).join('\n');
      if (joined.length > LIMITS.text) return ctx.notice(t('flow.limit', 'Pred pridaním skráťte znenie otázky.'));
      area.value = obj.question = joined;
      area.focus();
    }, 'soft'));
  }
  const ok = await modal(old ? t('flow.taskReview', 'Skontrolovať úlohu') : 'Pridať na overenie', body, finish => [
    button('Zrušiť', () => finish(false)), button('Uložiť úlohu', () => {
      if (!obj.question.trim()) {
        body.querySelector('textarea').focus();
        return;
      }
      finish(true);
    }, 'primary')]);
  if (!ok) return;
  if (!old && p.guide?.tasks.length >= LIMITS.records) return ctx.notice('Dosiahli ste limit počtu úloh.');
  const task = old || upsertTask(p, role ? '' : id, obj.question);
  task.field = id;
  Object.assign(task, obj);
  if (id && p.fields[id].status !== 'na') p.fields[id].status = 'working';
  changed();
  if (!id) render();
  return task;
}
const exportCaution = () => callout(t('flow.exportCaution',
  'Export môže obsahovať citlivé údaje. Aplikácia ich automaticky neodstráni. Pred zdieľaním skontrolujte celý súbor. Záloha JSON je určená na obnovu.'), true);

const examples = {
  F01: 'O účele agenta rozhoduje Obchod, s. r. o. Kontakt na tím je podpora@example.org a na zodpovednú osobu dpo@example.org.',
  F03: 'Vybavovanie reklamácií zákazníkov v e-shope.',
  F04: 'Zatiaľ používame vymyslené objednávky. Termín pilotu s reálnymi údajmi preverí vedúca podpory.',
  F05: 'Po skončení pilotu správca odoberie oprávnenia a od dodávateľa si vyžiada potvrdenie o vymazaní kópií.',
  F07: 'Podpora opisuje postup, správca preverí prístupy, zodpovedná osoba poskytne radu. Rozhodnutie prijíma konateľ.',
  F09: 'Pri zámene prípadov môže niekto získať adresu cudzieho zákazníka. Potrebu posúdenia ešte preverujeme.',
  F11: 'Posúdenie skontrolujeme pred pilotom a pri zmene modelu, príjemcov alebo oprávnení.',
  F12: 'Dokument bude prístupný vedúcej podpory, IT, zodpovednej osobe a konateľovi.',
  F27: 'Pri reklamácii sa môže objaviť údaj o zdraví. Preverujeme, ako oddeliť prílohy pred odovzdaním agentovi.',
  F45: 'Pracovník musí návrh skontrolovať. Či systém spoľahlivo oddeľuje dva prípady, preverí IT.',
  F10: 'Posudzujeme skúšobnú verziu asistenta pre reklamácie. Agent číta jednu objednávku. Nemá rozhodovať o vrátení peňazí.',
  F13: 'O zákazníkovi používame číslo objednávky a opis reklamácie. O pracovníkovi podpory evidujeme, kto odpoveď schválil.',
  F20: 'Pracovník otvorí reklamáciu. Agent dostane číslo prípadu a jeho stav. Návrh sa vráti do systému podpory. Dobu uchovávania u dodávateľa treba ešte overiť.',
  F22: 'Agent smie prečítať len objednávku priradenú k otvorenej reklamácii. Zmenu adresy ani vrátenie peňazí mu systém nedovolí.',
  F23: 'Po zatvorení prípadu sa konverzácia odstráni. Správca ešte overí, či dodávateľ uchováva kópie v technických záznamoch.',
  F25: 'Rozlíšte napríklad vybavenie reklamácie a využitie správ na učenie modelu. Pri každom zvlášť vysvetlite právny dôvod, podmienky a podklady.',
  F33: 'Pracovník vidí pôvodnú žiadosť aj objednávku, môže návrh odmietnuť a rozhodnutie zdôvodní sám. Preverte aj to, ako postup vyzerá v praxi.',
  F41: 'Na oznámenie stavu reklamácie stačí jedna objednávka. Porovnajte výsledok so sprístupnením celej histórie nákupov aj s riešením bez agenta.',
  F43: 'Agent spojí objednávky dvoch zákazníkov. Jeden z nich sa z odpovede dozvie, čo kúpil ten druhý.',
  F47: 'Pred zobrazením odpovede systém porovná zákazníka pri objednávke s účtom otvoreného prípadu. Pri nezhode návrh nezobrazí.',
  F48: 'Skúška zatiaľ pokryla len odpovede vo webovej aplikácii. Pri prílohách nevieme odhadnúť účinnosť kontroly. Túto neistotu treba zohľadniť pred rozhodnutím.',
  F49: 'Správca pred pilotom preverí oddelenie dvoch skúšobných účtov. Pri zámene sa nesmie zobraziť ani návrh správy. Výsledok zdokumentuje nezávislý overovateľ.'
};
const extraHelp = {
  F08: 'Kolega musí vedieť zopakovať hodnotenie aj po zmene dodávateľa alebo verzie modelu.',
  F09: 'Aby bolo zrejmé, prečo posúdenie robíte. Uveďte aj prípadné dobrovoľné dôvody a otvorené podmienky.',
  F10: 'Pri zmene z prípravy návrhu na samostatné odosielanie už pôvodné posúdenie nemusí vystihovať všetky riziká.',
  F20: 'Kópia správy môže zostať v zálohách či u dodávateľa aj po tom, ako ju pracovník zo schránky odstránil.',
  F44: 'Rovnaká stupnica umožní porovnať odhad pred zmenou aj po zmene.',
  F14: 'Názov oblasti, ako je zákaznícka podpora, ešte nevysvetľuje účel. Konkrétny výsledok potrebujete pri posudzovaní, či sú údaje naozaj potrebné.',
  F19: 'Odoslať návrh a rozhodnúť o uznaní reklamácie sú rozdielne úkony. Každý si môže vyžadovať inú ochranu.',
  F22: 'Porovnajte bežnú úlohu s tým, čo nástroj technicky dovolí. Overte aj to, čo je agentovi výslovne zakázané.',
  F23: 'Presvedčte sa aj o tom, či údaje zostávajú v záznamoch služby alebo v zálohách po zmazaní konverzácie.',
  F25: 'Rovnaké údaje môžu slúžiť viacerým účelom. Pre každý osobitne uveďte právny dôvod aj jeho podmienky.',
  F33: 'Skontrolujte, či človek dostáva podklady, čas a právomoc rozhodnutie zmeniť. Posúdenie potreby DPIA prebehne samostatne.',
  F41: 'Ak na rovnaký výsledok postačí jednoduchšia cesta s menším zásahom, treba výber riešenia znovu zvážiť.',
  F48: 'Naplánovaná skúška ešte nevypovedá o skutočnej účinnosti. Oddeľte predpoklad od toho, čo bolo preukázané.'
};
export function guideView(ctx, id, ret, sub) {
  const {
    p,
    s,
    changed,
    render,
    sourceRoute
  } = ctx, g = attachGuide(p);
  if (!questions[id] || !Object.hasOwn(questions, id)) id = questions[g.last] ? g.last : 'F14';
  const f = s.fields.find(o => o.id === id),
    a = p.fields[id],
    topic = topicFor(id),
    number = topics.indexOf(topic) + 1;
  const index = order.indexOf(id),
    idx = topic.ids.indexOf(id);
  const dest = next => questions[next] ? 'guide/' + next : next || 'document';
  const short = (ret === 'start' || (!ret && g.firstPass && g.last === id)) && firstPass.includes(id);
  const position = firstPass.indexOf(id);
  const shortNext = firstPass[position + 1];
  const after = short ? (shortNext ? 'guide/' + shortNext + '/start' : 'risks') : ret === 'document' ? 'document/' + (Object.hasOwn(
      reportNames, sub) ? sub : 'full') + '/' + id : ret === 'todo' ? 'todo' :
    dest(order[index + 1]);
  const preview = div('paper'),
    status = div('answer-state'),
    error = div('inline-error');
  error.setAttribute('role', 'alert');
  preview.setAttribute('aria-live', 'polite');
  const watcher = changeWatcher(ctx, f);
  const options = div('option-list');
  const na = a.status === 'na';
  const fieldMain = div('answer-form');
  const heading = h('h1', {}, questions[id][0]);
  const stepbar = div('stepbar', div('step-head', div('step-title', h('span', {
      class: 'step-circle'
    }, number), div('', para('Téma ' + number + ' zo 7', 'meta'), h('strong', {}, topic.name))), jump('Všetky témy', 'topics',
      'textlink', 'list')),
    div('step-track', topics.map((t, i) => jump(h('span', {
      class: 'sr-only'
    }, t.name), dest(t.ids[0]), i === number - 1 ? 'active' : t.ids.every(x => !questions[x] || complete(p, x)) ? 'done' : ''))));
  const questionIds = topic.ids.filter(key => questions[key]);
  const side = div('question-side', stepbar, div('question-block', para(short ? 'Prvý prechod · otázka ' + (position + 1) + ' z ' +
      firstPass.length : 'Otázka ' + (questionIds.indexOf(id) + 1) + ' z ' + questionIds.length, 'kicker'),
    heading, para(questions[id][1], 'lead'), fieldMain));

  if (short) stepbar.replaceChildren(div('step-head', h('strong', {}, 'Prvý prechod'), jump('Všetky témy', 'topics', 'textlink', 'list')),
    para('Zbierate základné fakty. Ďalšie otázky zostanú otvorené.', 'hint'),
    jump('Prejsť na všetky otázky', 'guide/' + id + '/all', 'textlink'),
    div('step-track', firstPass.map((key, i) => jump(h('span', {
      class: 'sr-only'
    }, nameOf(key)), 'guide/' + key + '/start', i === position ? 'active' : complete(p, key) ? 'done' : ''))));
  else if (id === 'F14') stepbar.append(jump('Začať kratšie · 8 otázok a potom riziká', 'guide/F14/start', 'textlink', 'arrow'));
  const lawPanel = div('guided-box');
  let supplemental, hadPurposes = !!p.purposes?.length;
  const nextLabel = short && !shortNext ? 'Prejsť na riziká' : ret === 'document' ? 'Späť do dokumentu' : ret === 'todo' ?
    'Späť na overenie' : 'Pokračovať';
  const needsFlowTask = () => id === 'F20' && !na && !!factsGap(p, id);

  function paint() {
    lawPanel.hidden = !a.choices.includes('F25-03') && !g.facts?.law && !g.facts?.link;
    const copy = fieldText(p, f),
      gap = fieldGap(p, id),
      chosen = selection(f, a);
    const related = checks(p).filter(x => x.route === 'guide/' + id);
    const task = g.tasks.find(t => !t.done && t.field === id);
    if (id === 'F20') next.lastChild.textContent = needsFlowTask() ?
      t('flow.continueWithTask', 'Uložiť a pokračovať s úlohou') : nextLabel;
    preview.replaceChildren(div('paper-label', icon('doc'), 'Ako to bude v DPIA'), h('h2', {}, plainTitle(f)),
      ...(copy ? [para(copy, 'prose')] : [para('Tu sa z vašich odpovedí začne skladať text posúdenia.', 'paper-empty')]),
      ...(chosen.length ? [div('paper-picks', h('b', {}, 'Vybrané možnosti'), para(chosen.join(' · ')))] : []),
      ...(related.length ? [callout(related[0].message, true)] : task ? [callout('Čaká na overenie' + (task.owner ? ' · ' + task.owner :
        ''), true)] : gap && copy ? [callout(gap, true)] : []),
      jump('Pozrieť dokument', 'document/full/' + id, 'textlink', 'eye'));
    status.textContent = na ? 'Netýka sa nás' : task ? 'Na overenie' : complete(p, id) ? 'Odpoveď zaznamenaná' : copy || chosen.length ?
      'Rozpracované' : '';
  }

  function rememberMode() {
    if (short) g.firstPass = true;
    else if (!ret || ret === 'all') delete g.firstPass;
  }

  function refresh() {
    rememberMode();
    if (supplemental && hadPurposes!==!!p.purposes?.length) {
      hadPurposes=!!p.purposes?.length;
      if (!a.text && !a.choices.length && !g.facts?.law && !g.facts?.link) supplemental.open=!hadPurposes;
    }
    if (!na) a.status = 'working';
    g.last = id;
    error.replaceChildren();
    watcher();
    paint();
  }
  const items = id === 'F13' ? [...f.options.slice(11), ...f.options.slice(6, 11), ...f.options.slice(0, 6)] : f.options;
  for (const o of items) {
    const section = ({
      'F13-12': 'Koho sa údaje týkajú?',
      'F13-07': 'Ktoré údaje o nich používate?',
      'F13-01': 'Kde sa ešte môžu objaviť údaje?',
      'F22-01': t('flow.permissions', 'Čo má systém povolené?'),
      'F22-06': 'Na ktoré konkrétne úkony má prístup?'
    })[o.id];
    if (section) options.append(h('h3', {}, section));
    options.append(choice(plainOption(o), a.choices.includes(o.id), on => {
      a.choices = on ? [...a.choices, o.id] : a.choices.filter(x => x !== o.id);
      refresh();
    }, 'checkbox', id, o.id));
  }
  const reason = field(na ? 'Prečo sa vás to netýka?' : 'Ďalšie odôvodnenie', a, 'reason', refresh, {
    rows: 3,
    attrs: {
      placeholder: na ? 'Vysvetlite skutkový a právny dôvod.' : ''
    }
  });
  const refs = field('Odkiaľ to viete?', a, 'refs', refresh, {
    rows: 2,
    attrs: {
      placeholder: 'Názov dokumentu, verzia alebo odkaz na váš podklad'
    }
  });
  const text = field(id === 'F14' ? 'Súvislý opis alebo ďalšie účely' : id === 'F19' ?
    t('flow.systemProcess', 'Ako postupuje systém od zadania po výsledok?') :
    'Vaša odpoveď', a, 'text', refresh, {
      rows: id === 'F14' ? 3 : 4,
      attrs: {
        'data-answer': 'text',
        placeholder: id === 'F14' ? 'Môžete opísať celý účel aj vlastnými slovami.' : 'Opíšte, ako to prebieha u vás.'
      }
    });
  const shortcuts = div('related');
  if (cards[id]) shortcuts.append(jump(contextLabels[id] || cleanTitle(s.worksheets.find(w => w.id === cards[id]).title), 'worksheets/' +
    cards[id] + '/' + id, 'textlink', 'file'));
  if (id === 'F31') shortcuts.append(jump('Overiť zrozumiteľnosť informácií', 'worksheets/info-01/F31', 'textlink', 'file'));
  if (['F40', 'F43', 'F44', 'F45', 'F46', 'F48'].includes(id)) shortcuts.append(jump('Pozrieť riziká pre ľudí', 'risks', 'textlink',
    'list'));
  if (['F47', 'F48', 'F49', 'F50'].includes(id)) shortcuts.append(jump('Opatrenia a skúšky', 'controls', 'textlink', 'shield'));
  if (['F55', 'F56', 'F57'].includes(id)) shortcuts.append(jump('Podmienky rozhodnutia', 'gates', 'textlink', 'file'));
  const details = g.facts || openFacts();
  const touch = () => {
    g.facts = details;
    refresh();
  };
  const reviewedKey = id === 'F27' ? 'sensitive' : '';
  const review = reviewedKey ? field('Máte už dosť podkladov na záver?', details, reviewedKey, touch, {
    options: {
      '': 'Vyberte stav',
      open: 'Ešte preverujeme',
      reviewed: 'Posúdené – dôvody uvádzam v odpovedi'
    }
  }) : null;
  const insert = (label, value, fromScreen=false) => button(label, () => {
    if (fromScreen && a.text.includes(value)) {
      ctx.notice('Text už v odpovedi je.');
      return;
    }
    const next = [a.text, value].filter(Boolean).join('\n');
    if (next.length > LIMITS.text) return ctx.notice('Skráťte odpoveď pred vložením.');
    text.querySelector('textarea').value = a.text = next;
    if (fromScreen && text.closest('details')) text.closest('details').open=true;
    refresh();
    text.querySelector('textarea').focus();
  }, 'soft');
  if (!na) {
    if (id === 'F14') {
      if (p.screening) {
        const previous=p.screening.operation.trim();
        fieldMain.append(div('guided-box', h('strong',{},'Máte uložený screening.'),
          previous ? fold('Opis operácie zo screeningu',para(previous,'prose'),
            para('Opis môžete prevziať ako východisko a potom upraviť. Zdrojový záznam ostane zachovaný.','hint'),
            insert('Prevziať opis',previous,true)) : null,
          jump('Výsledok screeningu','screening/6','textlink','doc')));
      }
      const build = guidePurpose(ctx, refresh);
      const detail = fold('Vlastný opis alebo ďalší účel', text);
      if (a.text) detail.open = true;
      fieldMain.append(build, purposeEditor(p,refresh,id), detail, fold('Vybrať oblasť činnosti', options));
    } else if (id === 'F19') {
      const process = fold('Postup od zadania po výsledok', text, options);
      process.open = !!a.text || !!a.choices.length || g.send === 'none';
      const sender = sendPart(ctx, refresh);
      sender.addEventListener('change', e => {
        if (e.target.value === 'none') process.open = true
      });
      fieldMain.append(systemEditor(p, refresh, s), sender, process);
    } else {
      if (id==='F01' && p.screening?.controller.trim()) {
        const controller=p.screening.controller.trim();
        fieldMain.append(div('guided-box',para('Prevádzkovateľ v screeningu · '+controller),
          insert('Prevziať prevádzkovateľa',controller,true)));
      }
      if (id === 'F09') fieldMain.append(screenPanel(ctx));
      if (id === 'F25' || id === 'F26') fieldMain.append(purposeEditor(p,refresh,id));
      const related = relatedText(ctx, id);
      if (related) fieldMain.append(related);
      if (['F46', 'F48'].includes(id)) fieldMain.append(riskOverview(p, s));
      if (id === 'F12') fieldMain.append(exportCaution());
      if (hints[id]) fieldMain.append(para(hints[id], 'guide-tip'));
      if (id === 'F44') fieldMain.append(fold('Ako vyberiem stupeň rizika?',
        para(
          'Zvážte trvanie ujmy a možnosť nápravy. Napríklad vyzradenú adresu nemožno vziať späť. Potom odhadnite, ako často by ju mohol dostať nesprávny človek.'
          ),
        para('Šablóna porovná oba stupne podľa voliteľnej tabuľky. Vlastný postup vysvetlite a uveďte, kto ho schválil.'),
        jump('Otvoriť pravidlá a tabuľku', 'worksheets/syn-m1/F44')));
      if (id === 'F26' && complete(p, 'F25') && (p.fields.F25.choices.length || p.purposes?.length) &&
          !purposeApplies(p,'F26') && !p.fields.F25.choices.includes('F25-06') && !a.text && !a
        .reason && !a.choices.length)
        fieldMain.append(div('guided-box', h('strong', {}, 'Používate oprávnený záujem pri inom účele?'),
          para('Ak áno, pokračujte nižšie. Inak si skontrolujte navrhnutý dôvod a potvrďte ho.'),
          button('Nie, navrhnúť dôvod vylúčenia', async () => {
            if (a.text || a.reason || a.choices.length) return ctx.notice('Odpoveď už obsahuje údaje. Skontrolujte ich cez voľbu „Netýka sa nás“.');
            const proposal = {reason: 'Pri žiadnom z posudzovaných účelov neuplatňujeme oprávnený záujem.'};
            const input = field('Dôvod vylúčenia',proposal,'reason',()=>{});
            const ok = await modal('Potvrdiť dôvod vylúčenia?',input,finish=>[
              button('Zrušiť',()=>finish(false)),button('Potvrdiť dôvod',()=>{
                if(proposal.reason.trim()) finish(true);
                else input.querySelector('textarea').focus();
              },'primary')]);
            if(!ok) return;
            a.reason = proposal.reason;
            a.status = 'na';
            g.last = id;
            watcher();
            render();
          }, 'soft')));
      if (id === 'F54' && complete(p, 'F53') && p.fields.F53.status !== 'na' &&
          p.fields.F53.choices.includes('F53-04')) {
        const consulted = p.fields.F53.choices.some(item => ['F53-01', 'F53-02'].includes(item));
        fieldMain.append(para(consulted ? t('flow.partialConsultation',
          'Ak ste oslovili iba časť ľudí, opíšte získané názory a spresnite, koho ste neoslovili a prečo.') :
          t('flow.noConsultation',
            'Uviedli ste, že ste názory nezískali. Skontrolujte aj prípadné názory ďalších skupín alebo ich zástupcov. Ak nemáte žiadne zistenia, zvoľte „Netýka sa nás“ a vysvetlite dôvod.'),
          'guide-tip'));
      }
      if (id === 'F20') fieldMain.append(flowEditor(ctx, details, touch));
      if (examples[id]) fieldMain.append(fold('Ako môže vyzerať odpoveď?', para(examples[id]), para(
        'Fiktívny príklad. Použite iba to, čo u vás platí.', 'hint'), insert('Vložiť príklad na úpravu', examples[id])));
      if (['F03', 'F06'].includes(id)) fieldMain.append(field(id === 'F03' ? 'Číslo alebo odkaz na evidenciu' : 'Dátum posúdenia', a,
        'refs', refresh, {
          small: true
        }));
      if (id === 'F08') fieldMain.append(insert('Vložiť názov a verziu metodiky', 'Používame metodiku AgentDPIA vo verzii ' + s
        .methodology + '.'));
      if (id === 'F25') lawPanel.append(h('strong', {}, 'Z čoho vyplýva právna povinnosť?'),
        field('Predpis a konkrétne ustanovenie', details, 'law', touch, {
          rows: 2
        }),
        field('Na ktorý účel sa povinnosť vzťahuje a prečo?', details, 'link', touch, {
          rows: 2
        }));
      if (id === 'F33' && significantAutomation(p.system)) fieldMain.append(callout(t('flow.autoDecision',
        'Systém vykonáva úkon samostatne. Má pre človeka právny alebo podobne významný účinok? Kto môže rozhodnutie zmeniť alebo zastaviť ešte pred týmto účinkom? Kontrola správy sama osebe nemusí stačiť.'), true));
      else if (id === 'F33' && g.send === 'person') fieldMain.append(para(
        'Uviedli ste, že správu posiela pracovník. Kto rozhodne o samotnom výsledku a môže ho zmeniť?', 'guide-tip'));
      if (id === 'F22' && g.send === 'agent') fieldMain.append(para(
        'Agent môže odosielať správy. Skontrolujte aj príjemcu a obmedzenia pri prílohách.', 'guide-tip'));
      if (id === 'F22' && significantAutomation(p.system)) fieldMain.append(callout(t('flow.autoPermissions',
        'Systém môže konať samostatne. Kde sa technicky overuje oprávnenie na každý úkon? Vyskúšajte, či systém zastaví pokus o prekročenie povoleného rozsahu ešte pred vykonaním úkonu.'), true));
      if (id === 'F27' && p.fields.F13.choices.includes('F13-06')) fieldMain.append(callout(
        'V údajoch ste uviedli citlivý obsah. Preverte, za akých podmienok ho smiete spracúvať.', true));
      if (['F09','F25','F26'].includes(id)) {
        const supplementary=fold('Ďalšie poznámky a možnosti',para('Sem patria doplnenia k záznamu. Údaje z formulára už sú zahrnuté v dokumente.','hint'),options,
          ...(id==='F25' ? [lawPanel] : []),text);
        supplemental=supplementary;
        supplementary.open=(id!=='F09' && !p.purposes?.length) || !!(a.text || a.choices.length || (id==='F25' && (details.law || details.link)));
        fieldMain.append(supplementary);
      } else fieldMain.append(para(id === 'F13' ?
          'Vyberte skupinu ľudí a konkrétne údaje. Pri viacerých skupinách doplňte, ktoré údaje patria ku ktorej.' : id === 'F16' ?
          'Môžete vybrať viac činností alebo opísať vlastnú.' :
          'Možnosti slúžia ako pomôcka. Vyberte, čo platí, a doplňte podrobnosti. Môžete napísať aj iba vlastnú odpoveď.', 'hint'),
        options, ...(id === 'F25' ? [lawPanel] : []), text, ...(review ? [review] : []));
      if (review) fieldMain.append(para('Pri voľbe „Ešte preverujeme“ v ďalšom kroku pripravíte otázku pre kolegu.', 'hint'));
    }
  } else {
    fieldMain.append(callout('Otázka je označená ako nepoužiteľná. Odôvodnenie sa zobrazí aj v dokumente.'), reason);
  }
  const extra = fold('Odôvodnenie a podklady', na ? null : reason, !na && ['F03', 'F06'].includes(id) ? null : refs, relatedRecords(ctx, id,
    refresh), evidencePicker(ctx, id,
    refresh));
  fieldMain.append(extra, shortcuts, fold('Prečo sa pýtame?', para(extraHelp[id] || f.question.replace(/\*+/g, '')), para(
      'Toto je zjednodušená otázka autorov aplikácie. V odbornom znení nájdete úplný rozsah a odkazy na zdroje.', 'hint'),
    sourceDetails('Odborné znenie a citácie', f.markdown, f.source.split('#')[0]), jump('Otvoriť zdroj', '' + sourceRoute(f.source),
      'textlink', 'guide')));

  for (const task of g.tasks.filter(t => t.field === id && t.reply.trim())) {
    const reply = task.reply.trim();
    const box = div('guided-box', h('strong', {}, 'Výsledok overenia'),
      task.owner ? para(task.owner, 'hint') : null, para(reply, 'prose'));
    if (!na && !a.text.includes(reply)) box.append(insert('Pripojiť k odpovedi', reply));
    if (needsFlowTask()) box.append(para(t('flow.applyReply',
      'Podľa výsledku doplňte aj chýbajúce polia v príslušnom kroku. Pripojenie textu ich nezmení.'), 'hint'));
    fieldMain.prepend(box);
  }

  function advance() {
    rememberMode();
    if (short) {
      g.last = shortNext || 'risks';
      if (!shortNext) delete g.firstPass;
    } else if (ret !== 'document' && ret !== 'todo') g.last = order[index + 1] || id;
    changed();
    location.hash = after;
  }
  const next = action(nextLabel, async () => {
      if (!na && id === 'F19' && g.send === 'unknown') {
        if (g.tasks.length >= LIMITS.records && !g.tasks.some(t => t.field === id && !t.done)) return ctx.notice(
          'Dosiahli ste limit počtu úloh.');
        upsertTask(p, id, 'Kto má právo odosielať správy a ako je to nastavené?');
        a.status = 'working';
        advance();
        return
      }
      if (needsFlowTask() || (!na && reviewedKey && details[reviewedKey] === 'open')) {
        if (await makeTask(ctx, id, '', '', 'advance')) advance();
        return;
      }
      const missing = fieldGap(p, id);
      if (missing) {
        error.replaceChildren(callout(missing + (na ? '' : ' Ak údaje ešte nemáte, zvoľte „Zatiaľ neviem“.'), true));
        error.scrollIntoView({
          block: 'nearest'
        });
        return
      }
      if (!na) a.status = 'answered';
      advance();
    }, 'primary', 'arrow');
  const naButton = button(na ? 'Vrátiť sa k odpovedi' : 'Netýka sa nás', async () => {
    if (!na && (purposeApplies(p,id) || (p.screening && id==='F09'))) {
      error.replaceChildren(callout(id==='F09'?'V screeningu je samostatný záznam. Upravte ho priamo alebo ponechajte záver otvorený.':
        'Otázka súvisí so zaznamenanými účelmi. Skontrolujte ich pred vylúčením.',true));
      return;
    }
    if (!na && (a.choices.length || a.text || a.reason || fieldText(p, f) || id === 'F19' && (g.send || p.system))) {
      if (!await confirmAction('Nahradiť odpoveď odôvodnením?', id === 'F19' && p.system ? t('flow.resetSystem',
          'Vymaže sa aj typ systému a zoznam jeho úkonov. Zdrojové odkazy zostanú.') :
          'Text a výbery k tejto otázke sa vymažú. Zdrojové odkazy zostanú.',
          'Nahradiť odpoveď')) return;
      a.text = '';
      a.choices = [];
      a.reason = '';
      if (id === 'F14')
        for (const k in g.purpose) g.purpose[k] = '';
      if (id === 'F19') {
        delete p.system;
        Object.assign(g, { send: '', checks: [], detail: '', recipient: '' });
      }
    }
    if (!na && g.facts) {
      if (reviewedKey) details[reviewedKey] = '';
      if (id === 'F25') details.law = details.link = '';
      if (id === 'F20') details.flows = [];
    }
    a.status = na ? 'working' : 'na';
    g.last = id;
    watcher();
    render();
    document.querySelector('[data-answer="text"],.answer-form textarea')?.focus();
  }, 'subtle');
  const later = button('Zatiaľ neviem', async () => {
    if (await makeTask(ctx, id, questions[id][0], '', 'advance')) {
      if (reviewedKey) {
        details[reviewedKey] = 'open';
        g.facts = details;
      }
      advance();
    }
  }, 'subtle');
  const atNext = advance;
  if (!na && Object.values(colleagues).some(map => map[id])) fieldMain.append(
    button(t('flow.askAndStay', 'Pripraviť otázku a zostať tu'), async () => {
      if (await makeTask(ctx, id, '', '', 'stay')) render()
    }, 'textlink'), para(t('flow.taskNext',
      'Ak chcete po uložení úlohy prejsť ďalej, zvoľte „Zatiaľ neviem“.'), 'hint'));
  fieldMain.append(error, div('decision-row', na ? null : later, naButton, button('Preskočiť', atNext, 'subtle')), div('actions next-row',
    short && position > 0 ? jump('Späť', 'guide/' + firstPass[position - 1] + '/start', 'textlink', 'back') : index ? jump('Späť', dest(
      order[index - 1]), 'textlink', 'back') : null, status, next));
  paint();
  return div('case-layout', side, div('paper-side', preview, div('aside-links', jump('Odborný prehľad', 'expert', 'textlink', 'guide'),
    jump('Pridať podklad', 'evidence', 'textlink', 'add'))));
}

function relatedText({
  p,
  s
}, id) {
  const mapping = {
    F25: 'F14',
    F26: 'F25',
    F28: 'F13',
    F41: 'F14',
    F42: 'F41',
    F22: 'F19',
    F33: 'F19',
    F23: 'F20',
    F34: 'F02',
    F35: 'F20',
    F48: 'F46',
    F52: 'F51',
    F54: 'F53',
    F56: 'F48'
  };
  const f = s.fields.find(x => x.id === mapping[id]);
  if (['F46', 'F48'].includes(id)) return null;
  if (['F47', 'F49', 'F50'].includes(id) && (p.risks.length || p.controls.length)) {
    return fold('Zaznamenané riziká a ochrana', ...p.risks.map((r, i) => jump(recordName(r, s), 'risks/' + i, 'index-link')), ...p.controls
      .map((c, i) => jump(recordName(c, s), 'controls/' + i, 'index-link')));
  }
  if (!f || !fieldText(p, f)) return null;
  return fold('Už ste uviedli · ' + plainTitle(f), para(fieldText(p, f), 'prose'), jump('Upraviť', 'guide/' + f.id));
}
export function relatedRecords({
  p,
  s
}, id, change) {
  const g = attachGuide(p);
  const groups = [
    ['Riziká', p.risks],
    ['Opatrenia a skúšky', p.controls]
  ];
  if (!Object.hasOwn(questions, id)) groups.push(['Podklady', p.evidence]);
  const box = div('linked-picks');
  for (const [name, rows] of groups) {
    if (!rows.length) continue;
    const list = div('picklist');
    for (const item of rows) {
      const same = l => l.from === id && l.to === item.id;
      list.append(choice(recordName(item, s), g.links.some(same), on => {
        if (on) g.links.push({
          from: id,
          to: item.id
        });
        else g.links = g.links.filter(l => !same(l));
        change();
      }));
    }
    box.append(fold('Prepojiť · ' + name, list));
  }
  return box;
}
export function evidencePicker({
  p,
  s
}, id, change) {
  const g = attachGuide(p);
  if (!p.evidence.length) return jump('Pridať podklad k posúdeniu', 'evidence', 'textlink', 'add');
  return div('picklist', para('Prepojiť s podkladmi', 'hint'), p.evidence.map(e => choice(recordName(e, s), g.links.some(x => x.from ===
    id && x.to === e.id), on => {
    if (on) g.links.push({
      from: id,
      to: e.id
    });
    else g.links = g.links.filter(x => x.from !== id || x.to !== e.id);
    change();
  })));
}
export function tasksView(ctx, taskId) {
  const {
    p,
    s,
    changed,
    render,
    notice,
    guarded
  } = ctx, g = attachGuide(p);
  const issues = checkProject(p, s),
    flags = issues.filter(x => /\.(conflict|high|protection|excluded|unrated|unlinked)$/.test(x.path));
  const view = div('narrow', div('title-row', head('Na overenie',
    'Zistite, čo ešte potrebujete od kolegov a ktoré odpovede si vyžadujú kontrolu.'), action('Pridať úlohu', guarded(() => makeTask(
    ctx)), 'primary', 'add')));
  const missing = assessmentGaps(flags);
  const prioritiesBox = priorities(p, s, issues, missing);
  if (prioritiesBox) view.append(prioritiesBox);
  view.append(fold('Otázky pre kolegov', para('Vyberte otázku, upravte ju a skopírujte pre kolegu. Aplikácia ju sama neodosiela.'),
    ...Object.entries(colleagues).map(([role, items]) => fold(role, ...Object.entries(items).map(([id, line]) =>
      div('prompt-row', para(line), button('Pripraviť úlohu', async () => {
        if (await makeTask(ctx, id, line, role)) render();
      }, 'soft'), button('Kopírovať', guarded(async () => {
        await navigator.clipboard.writeText(line);
        notice('Otázka je v schránke.')
      }), 'textlink')))))));
  const pending = g.tasks.filter(t => !t.done);
  const alerts = g.changes.filter(x => !x.resolution.trim());
  if (flags.length) view.append(fold('Všetky upozornenia · ' + flags.length, flags.map(x => callout(div('', para(x.message), jump(
    'Preveriť', x
    .route)), true)).reduce((a, b) => {
    a.append(b);
    return a
  }, div('stack'))));
  for (const x of alerts) {
    const obj = {
      resolution: ''
    };
    view.append(div('sheet', para('Zmena v posúdení · ' + longDate(x.date), 'kicker'), h('h3', {}, x.message),
      fold('Čo bolo uvedené pred zmenou?', para(x.previous, 'prose')),
      div('actions', jump('Upraviť odpoveď', 'guide/' + x.field + '/todo'), jump('Oprávnenia', 'guide/F22/todo'), jump('Riziká',
        'risks'), jump('Opatrenia', 'controls'), jump('Rozhodnutie', 'gates')),
      field('Čo ste preverili a aký je výsledok?', obj, 'resolution', () => {}),
      button('Zaznamenať kontrolu', () => {
        if (!obj.resolution.trim()) return notice('Najprv doplňte výsledok kontroly.');
        x.resolution = obj.resolution;
        changed();
        render()
      }, 'soft')));
  }
  if (!pending.length && !alerts.length && !flags.length) view.append(div('empty-inline', icon('list'), div('', h('h3', {},
    'Zatiaľ nemáte otvorené úlohy'), para(
    'Ak niečo neviete, v sprievodcovi zvoľte „Zatiaľ neviem“. Ostatné nedokončené časti nájdete nižšie.'))));

  function taskBlock(t) {
    const body = div('sheet task');
    if (t.id === taskId) requestAnimationFrame(() => body.querySelector('textarea')?.focus());
    if (t.field) {
      const current = fieldText(p, s.fields.find(x => x.id === t.field));
      body.append(fold('Doterajšia odpoveď', para(current || 'Odpoveď zatiaľ chýba.', 'prose')));
    }
    body.append(div('kicker', t.done ? 'Vybavené' : t.field ? 'Zo sprievodcu' : 'Vlastná úloha'),
      field('Čo treba zistiť?', t, 'question', changed, {
        rows: 2
      }),
      div('compact-row', field('Kto to overí?', t, 'owner', changed, {
        small: true
      }), field('Dokedy?', t, 'due', changed, {
        small: true,
        attrs: {
          type: 'date'
        }
      })),
      field('Výsledok overenia', t, 'reply', () => {
        if (!t.reply.trim()) t.done = false;
        changed()
      }),
      t.field && p.fields[t.field].status !== 'na' && !t.done ? h('label', {
        class: 'pick'
      }, h('input', {
        type: 'checkbox',
        'data-apply': 'yes'
      }), 'Pri uzavretí skontrolovať a pripojiť výsledok k odpovedi') : '',
      div('actions', t.field ? jump('Doplniť odpoveď', 'guide/' + t.field + '/todo', 'link-button soft', 'edit') : null,
        action('Kopírovať otázku', guarded(async () => {
          await navigator.clipboard.writeText(t.question);
          notice('Otázka je v schránke.')
        }), 'quiet', 'copy'),
        button(t.done ? 'Znovu otvoriť' : 'Označiť ako vybavené', async () => {
          const ta = body.querySelectorAll('textarea')[1];
          if (!t.done && !t.reply.trim()) {
            ta.focus();
            ta.setCustomValidity('Uveďte výsledok overenia.');
            ta.reportValidity();
            ta.addEventListener('input', () => ta.setCustomValidity(''), {
              once: true
            });
            return
          }
          if (!t.done && t.field) {
            const a = p.fields[t.field];
            const reply = t.reply.trim();
            if (a.status !== 'na' && !a.text.includes(reply)) {
              const excerpt = (a.text || 'Zatiaľ bez textu') + '\n\nDoplnenie\n' + reply;
              if (body.querySelector('[data-apply]')?.checked) {
                if (a.text.length + reply.length + 2 > LIMITS.text) return notice('Skráťte text výsledku pred pripojením.');
                if (!await modal('Pripojiť výsledok k odpovedi?', para(excerpt, 'prose'), finish => [
                    button('Zrušiť', () => finish(false)), button('Pripojiť výsledok', () => finish(true), 'primary')
                  ])) return;
                const watch = changeWatcher(ctx, s.fields.find(x => x.id === t.field));
                a.text = [a.text, reply].filter(Boolean).join('\n\n');
                a.status = 'working';
                watch();
              }
            }
          }
          t.done = !t.done;
          changed();
          render();
          if (t.done && t.field) notice('Výsledok je uložený pri úlohe. Skontrolujte aj príslušnú odpoveď v dokumente.');
        }, 'primary'),
        button('Odstrániť', guarded(async () => {
          if (await confirmAction('Odstrániť úlohu?', 'Odstráni sa aj výsledok overenia. Odpoveď v posúdení zostane.',
              'Odstrániť')) {
            g.tasks = g.tasks.filter(x => x !== t);
            changed();
            render()
          }
        }), 'subtle danger')));
    return body;
  }
  for (const t of pending) view.append(taskBlock(t));
  if (g.tasks.some(t => t.done)) view.append(fold('Vybavené úlohy', g.tasks.filter(t => t.done).map(taskBlock)));
  if (g.changes.length > flags.length || g.changes.some(x => x.resolution.trim())) {
    const done = g.changes.filter(x => x.resolution.trim());
    if (done.length) view.append(fold('Skontrolované zmeny', done.map(x => div('subform', h('strong', {}, x.message), para(x.previous),
      para(x.resolution)))));
  }
  view.append(h('h2', {}, 'Čo ešte doplniť v posúdení'), para(
    'Kontrola vyhľadá chýbajúce údaje a vybrané rozpory. Zákonnosť ani správnosť odpovedí neposudzuje.', 'hint'));
  for (const topic of topics) {
    const ids = topic.ids.filter(id => questions[id] && !complete(p, id));
    if (ids.length) view.append(fold(topic.name + ' · ' + ids.length, ids.map(id => jump(nameOf(id), 'guide/' + id + '/todo', 'index-link',
      'edit'))));
  }
  const groups = {
    worksheets: 'Doplňujúce karty',
    dispositions: 'Výber rizík',
    risks: 'Riziká pre ľudí',
    controls: 'Opatrenia a skúšky',
    evidence: 'Podklady',
    gates: 'Podmienky rozhodnutia',
    decision: 'Rozhodnutie prevádzkovateľa'
  };
  for (const [type, label] of Object.entries(groups)) {
    const all = issues.filter(x => x.path.startsWith(type + '.'));
    if (!all.length) continue;
    const ids = [...new Set(all.map(x => x.path.split('.')[1]))];
    const items = type === 'decision' ? [jump('Doplniť rozhodnutie', 'gates/decision', 'index-link')] : ids.map(id => {
      const rec = p[type]?.find?.(x => x.id === id);
      if (rec) return jump(recordName(rec, s), all.find(x => x.path.split('.')[1] === id)?.route || type + '/' + p[type].indexOf(rec),
        'index-link', 'edit');
      const item = [...s.worksheets, ...s.risks, ...s.gates].find(x => x.id === id);
      const title = type === 'dispositions' ? catalogName(id) : '';
      return jump(title || (item ? cleanTitle(item.title) : 'Overiť prepojenia'), type === 'dispositions' ? 'risks/catalog/' + id : type + '/' +
        id, 'index-link', 'edit');
    });
    view.append(fold(label, items));
  }
  view.append(fold('Podrobná kontrola pre odborníka', issues.length ? issues.map(x => jump(x.message, x.route, 'index-link')) : para(
    'Pravidlá nenašli prázdne položky. Potrebná je odborná kontrola.')), div('actions', jump('Späť k otázkam', 'guide', 'textlink',
    'back'), jump('Pozrieť dokument', 'document', 'link-button primary', 'doc')));
  return view;
}
export function documentView(ctx, mode, focus) {
  const {
    p,
    s,
    flush,
    guarded,
    backup,
    backupAll
  } = ctx;
  if (!Object.hasOwn(reportNames, mode)) mode = 'summary';
  const text = exportMarkdown(p, s, mode);
  const modes = div('report-tabs', Object.entries(reportNames).map(([v, label]) => {
    const a = jump(label, 'document/' + v, 'report-tab');
    if (mode === v) a.setAttribute('aria-current', 'page');
    return a;
  }));
  const toolbar = div('actions', action('Tlačiť alebo uložiť PDF', guarded(async () => {
      await flush();
      window.print()
    }), 'primary', 'printer'),
    action('Stiahnuť Markdown', guarded(async () => {
      await flush();
      download(exportMarkdown(p, s, mode), exportName(mode, 'md'), 'text/markdown;charset=utf-8')
    }), 'soft', 'download'),
    action('Záloha JSON', guarded(backup), 'soft', 'download'));
  const paper = h('article', {
    id: 'print-document',
    class: 'print-preview', lang: language.report
  }, md(text));
  if (mode === 'all') {
    for (const heading of paper.querySelectorAll('h2'))
      if ([s.nodes[0].title, 'Auditná príloha'].includes(heading.textContent)) heading.classList.add('page-break');
  }
  const intro = head('Dokument', 'Vyberte, čo chcete čítať, vytlačiť alebo stiahnuť. Na neskoršie úpravy si uložte ešte aj zálohu JSON.');
  const report = div('doc-view', div('no-print', intro, modes, exportCaution(), toolbar, para('Vybraný rozsah · ' + reportNames[mode] +
      '. Externé dôkazové súbory nie sú súčasťou exportu.', 'hint')), paper,
    div('actions no-print', p.screening ? jump('Výsledok screeningu','screening/6','link-button') : null, jump('Na overenie', 'todo', 'link-button'), action('Zálohovať všetky DPIA', guarded(backupAll), 'quiet',
      'download')));
  if (['full', 'all'].includes(mode)) {
    const headings = [...paper.querySelectorAll('h2,h3,h4')];
    let cursor = 0;
    for (const node of s.nodes) {
      const item = headings.find((e, i) => i >= cursor && e.textContent === node.title);
      if (!item) continue;
      cursor = headings.indexOf(item) + 1;
      if (!node.fields.length) continue;
      const nav = div('doc-edit no-print', node.fields.map(id => {
        const f = s.fields.find(o => o.id === id),
          b = jump(node.fields.length === 1 ? 'Upraviť odpoveď' : plainTitle(f), 'guide/' + id + '/document/' + mode, 'textlink',
            'edit');
        b.dataset.target = id;
        return b;
      }));
      item.after(nav);
      if (node.fields.includes(focus)) requestAnimationFrame(() => item.scrollIntoView({
        block: 'center'
      }));
    }
  } else if (mode === 'summary') {
    paper.append(div('actions no-print', jump('Upraviť odpovede', 'topics', 'textlink', 'edit'), jump('Prejsť na úplné posúdenie',
      'document/full', 'textlink', 'doc')));
  }
  return report;
}

function flowEditor(ctx, details, touch) {
  const box = div('flow-list');
  const paint = () => {
    box.replaceChildren(...details.flows.map((row, i) => {
      const cells = Object.entries(flowKeys).map(([k, label]) => field(label, row, k, touch, {
        small: true,
        attrs: {
          maxlength: 1000
        }
      }));
      return div('guided-box', h('strong', {}, 'Krok ' + (i + 1)), div('flow-grid', cells),
        button('Odstrániť krok', async () => {
          if (Object.values(row).some(Boolean) && !await confirmAction('Odstrániť krok?', 'Ostatné kroky zostanú zachované.',
              'Odstrániť')) return;
          details.flows.splice(i, 1);
          touch();
          paint();
        }, 'subtle danger'));
    }));
  };
  paint();
  return div('flow-list', para(t('flow.howTo',
    'Pridajte kroky alebo opíšte celý postup nižšie vlastnými slovami. Neznáme údaje nechajte prázdne. Pri pokračovaní skontrolujete úlohu na ich doplnenie.'), 'hint'), box,
    button('Pridať krok toku údajov', () => {
      if (details.flows.length >= LIMITS.rows) return ctx.notice('Dosiahli ste limit počtu krokov.');
      details.flows.push(Object.fromEntries(Object.keys(flowKeys).map(key => [key, ''])));
      touch();
      paint();
      box.lastChild.querySelector('input').focus();
    }, 'soft'));
}

function assessmentGaps(flags) {
  const gaps = [];
  for (const kind of ['unrated', 'unlinked']) {
    const items = flags.filter(x => x.path.endsWith('.' + kind));
    if (!items.length) continue;
    // One risk may be missing both estimates. Count records, not validation messages.
    const count = new Set(items.map(x => x.path.split('.')[1])).size;
    const text = kind === 'unrated' ?
      t('flow.unrated', 'Riziká s chýbajúcim hodnotením · {count}', { count }) :
      t('flow.unlinked', 'Opatrenia bez priradeného rizika · {count}', { count });
    gaps.push({ text, route: items[0].route });
  }
  return gaps;
}

function priorities(p, s, issues, missing) {
  const candidates = [];
  const add = (who, text, route) => {
    if (!candidates.some(x => x.route === route)) candidates.push({
      who,
      text,
      route
    });
  };
  for (const x of issues.filter(x => x.path === 'decision.conflict' || x.path.endsWith('.high')))
    add('Vedenie a zodpovedná osoba', x.message, x.route);
  for (const gap of missing) add(t('flow.reviewTeam', 'Tím posúdenia'), gap.text, gap.route);
  for (const id of ['F25', 'F09', 'F27', 'F56']) {
    const a = p.fields[id];
    if (!complete(p, id) && (a.status || a.choices.length || a.text)) add(p.guide.tasks.find(t => t.field === id && !t.done)?.owner ||
      'Zodpovedná osoba', factsGap(p, id) || nameOf(id), 'guide/' + id + '/todo');
  }
  for (const x of issues.filter(x => /\.(conflict|protection|excluded)$/.test(x.path)))
    add('Tím posúdenia', x.message, x.route);
  for (const task of p.guide.tasks.filter(t => !t.done)) add(task.owner || 'Určte kolegu', task.question, 'todo/task/' + task.id);
  for (const [i, c] of p.controls.entries())
    if (c.critical === 'yes' && c.validation !== 'pass')
      add(c.owner || 'IT', 'Overte opatrenie „' + recordName(c, s) + '“.', 'controls/' + i + '/validation');
  for (const id of order.filter(id => questions[id] && !complete(p, id))) add('Tím posúdenia', nameOf(id), 'guide/' + id + '/todo');
  for (const issue of issues) add('Odborné posúdenie', issue.message, issue.route);
  if (!candidates.length) return null;
  const first = candidates.slice(0, 3);
  const otherGaps = missing.filter(gap => !first.some(x => x.route === gap.route && x.text === gap.text));
  return div('priorities', h('h2', {}, 'Čím začať'), para('Odporúčané poradie. Všetky otvorené body nájdete nižšie.', 'hint'),
    ...first.map(({
      who,
      text,
      route
    }, i) => jump(div('priority', h('span', {
        class: 'step-circle'
      }, i + 1),
      div('', h('small', {}, who), h('strong', {}, text)), icon('chevron')), route, 'index-link')),
    otherGaps.length ? callout(div('stack', otherGaps.map(x => jump(x.text, x.route, 'textlink', 'edit'))), true) : null);
}
