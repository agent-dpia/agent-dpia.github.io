import {automationPanel,coverageHelp,dpoHelp} from './legal-panel.js';
import {employmentConsent,consentNote,relevantLinks} from './scope.js';
import {steps,taskFields,pendingFor,stale} from './adaptive-state.js';
import {supplierReply, supplierHint, commitmentPanel} from './supplier-editor.js';
import {isLinked} from './supplier.js';
import {progressLabel} from './answer-progress.js';
import {displayPrevious} from './consistency.js';
import {overview, firstPass} from './overview.js';
import {requestFor, requestPanel} from './requests.js';
import {portableMarkdown} from './portable.js';
import {sharingNotice} from './components.js';
import {documentSelector} from './document-selector.js';
import {phrase, bindLabels, t, exportName, lower, language, inReport} from './i18n.js';
import {languageSettings} from './language-controls.js';
import {assessmentView} from './scoped.js';
import {usesAI,mode} from './profile.js';
import {screenPanel} from './screen-editor.js';
import {purposeEditor,purposeReview} from './purpose-editor.js';
import {interestHelp,lawFields} from './basis-guide.js';
import {basisCaption} from './purposes.js';
import {purposeApplies,canContinueScreening} from './guide.js';
import {changeMessage, dependencyNotes, sameRole} from './defaults.js';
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
const say = (sk,en) => t.locale === 'en' ? en : sk;
let contextLabels;
bindLabels(() => {
  contextLabels = {
    F02: phrase('Dohody a zodpovednosti dodávateľov'),
    F09: phrase('Potreba DPIA a skoršie posúdenia · odborná karta'),
    F20: phrase('Tok a životnosť údajov'),
    F33: phrase('Kto v skutočnosti rozhoduje'),
    F44: phrase('Stupnica a pravidlá hodnotenia · odborná karta'),
    F56: phrase('Kedy treba konzultovať s úradom')
  };
});
export const cleanTitle = s => s.startsWith('K02 ') ? phrase('Potreba DPIA a skoršie posúdenia') : s.replace(/^(K\d\d|INFO-01|SYN-M1) /, '')
  .replace(phrase('Screening'), phrase('Posúdenie'));
export function topicIndex({
  p,
  s
}, expert = false) {
  const search = h('input', {
    type: 'search',
    placeholder: phrase('Hľadať otázku, tému alebo označenie'),
    'aria-label': phrase('Hľadať v témach')
  });
  const box = div('topics'),
    shown = div('actions', jump(phrase('Riziká'), 'risks', 'link-button'), jump(phrase('Opatrenia'), 'controls', 'link-button'), jump(phrase('Podklady k DPIA'),
      'evidence', 'link-button'), jump(phrase('Rozhodnutie'), 'gates', 'link-button'));
  const where = topicFor(p.guide?.last || 'F14');
  const view = div('narrow', head(expert ? phrase('Odborný prehľad') : say('Prehľad posúdenia','Assessment overview'), expert ?
      phrase('Pôvodné členenie, formulácie a záznamy tej istej DPIA. Zmeny sa prejavia aj v sprievodcovi.') :
      p.name),
    expert ? null : overview(p),
    div('actions', jump(phrase('Pokračovať v sprievodcovi'), 'guide', 'link-button primary', 'arrow'), jump(expert ? phrase('Témy sprievodcu') :
      phrase('Odborný prehľad'), expert ? 'topics' : 'expert', 'textlink', 'guide')), shown, search, box);

  if (!expert) shown.prepend(jump(phrase('Potreba DPIA'), 'screening/1', 'link-button', 'list'));
  if (!expert) shown.prepend(jump(say('Prehľad šiestich tém','View all six topics'), 'simple/list', 'link-button', 'list'));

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
        if (f) a.append(h('small', {}, progressLabel(p,id,language.ui)));
        return a;
      });
      const details = fold(div('topic-label', !expert ? h('span', {
        class: 'step-circle'
      }, i + 1) : null, h('strong', {}, topic.name), !expert ? h('small', {}, answered + ' / ' + ids.filter(id => questions[id])
        .length + (ids.some(id => specials[id]) ? phrase(' otázok + ') + ids.filter(id => specials[id]).length + phrase(' ďalší krok') + (ids
          .filter(id => specials[id]).length > 1 ? (language.ui === 'en' ? 's' : 'y') : '') : '')) : null), entries);
      details.open = !!q || where === topic;
      box.append(details);
    });
    const sheets = s.worksheets.filter(w => lower(w.title + ' ' + w.id).includes(q));
    if (sheets.length) {
      const details = fold(phrase('Doplňujúce karty a protokoly'), sheets.map(w => jump(expert ? w.title : cleanTitle(w.title), 'worksheets/' + w
        .id, 'index-link', 'file')));
      details.open = !!q;
      box.append(details);
    }
    if (!box.children.length) box.append(para(phrase('Nenašla sa žiadna téma. Skúste iný názov.')));
  }
  search.addEventListener('input', fill);
  fill();
  return view;
}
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
    if (!noted && answered && before && before !== text() && f.id !== 'F48' && dependencyNotes[f.id]) {
      g.changes.unshift({
        id: uid('h'),
        field: f.id,
        date: new Date().toISOString(),
        message: phrase(dependencyNotes[f.id]),
        previous: before.length>1750000 ? before.slice(0,1750000)+phrase('\n[Záznam zmeny obsahuje iba začiatok pôvodnej odpovede.]') : before,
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
    ['result', t('flow.purpose', phrase('Akú úlohu má systém splniť?')), phrase('napr. navrhnúť odpoveď'), [phrase('pripraviť návrh odpovede na reklamáciu'),
      phrase('vyhľadať informácie v interných dokumentoch'), phrase('rozdeliť prijaté požiadavky podľa témy')
    ]],
    ['people', phrase('Pre koho je výsledok určený?'), phrase('napr. pracovníkov podpory'), [phrase('pracovníkov podpory'), phrase('zákazníkov e-shopu'),
      phrase('zamestnancov')
    ]],
    ['data', phrase('Ktoré údaje na to potrebuje?'), phrase('napr. číslo objednávky'), [phrase('číslo objednávky a stav reklamácie'), phrase('text prijatej žiadosti'),
      phrase('kontaktné údaje zákazníka')
    ]],
    ['why', phrase('Prečo práve tieto údaje?'), phrase('Vysvetlite, na čo slúžia a čo by bez nich nebolo možné.'), []]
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
      const btn = action(phrase('Vybrať príklad'), async () => {
        const result = await modal(label, div('', para(
          phrase('Vyberte formuláciu iba vtedy, ak zodpovedá vášmu prípadu. Potom ju môžete upraviť.'), 'hint')), finish => [...options
          .map(o => button(o, () => finish(o), 'pick-sample')), button(phrase('Napísať vlastnú odpoveď'), () => finish(null), 'soft')
        ]);
        if (result) {
          if (input.value.trim() && input.value !== result && !await confirmAction(phrase('Nahradiť túto odpoveď?'), result, phrase('Použiť výber')))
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
      follow.append(h('h3', {}, phrase('Čo môže pracovník urobiť?')), picks);
    }
    if (g.send === 'agent') follow.append(h('h3', {}, phrase('Odkiaľ získa adresu príjemcu?')), modeGroup(recipients, g.recipient, k => {
      g.recipient = k;
      const custom = follow.querySelector('details');
      if (custom && (k === 'other' || !g.detail)) custom.open = k === 'other';
      refresh()
    }, 'recipient'));
    if (g.send === 'unknown') follow.append(callout(
      phrase('Po pokračovaní sa otázka pridá do časti Na overenie. Môžete ju prideliť správcovi aplikácie.')));
    if (['person', 'agent'].includes(g.send)) {
      const custom = fold(phrase('Iný postup alebo spresnenie'), field(say('Akú ďalšiu možnosť má človek alebo systém?','What else can the person or system do?'), g, 'detail', refresh, {
        rows: 2
      }));
      custom.open = !!g.detail || g.recipient === 'other';
      follow.append(custom);
    }
  }
  const radios = modeGroup(sendLabels, g.send, async key => {
    if (g.send !== key && (g.detail || g.checks.length || g.recipient) && !await confirmAction(phrase('Zmeniť postup?'),
        phrase('Doplnenia k predchádzajúcemu spôsobu odosielania sa nahradia. Po zmene potvrdenej odpovede nájdete predošlé znenie v časti Na overenie.'),
        phrase('Zmeniť postup'))) {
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
  return div('sender', h('h3', {}, phrase('Kto odosiela správy?')), radios, follow);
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
export async function makeTask(ctx, id = '', question = '', role = '', destination = '') {
  const {
    p,
    changed,
    render
  } = ctx;
  let prompt = requestFor(p, id);
  if (prompt.length > LIMITS.text) prompt = t('flow.manyMissing',
    phrase('Ktoré údaje chýbajú pri jednotlivých krokoch spracúvania? Doplňte prosím všetky otvorené položky.'));
  const gaps = prompt;
  const obj = {
    question: prompt || question || nameOf(id),
    owner: role,
    due: ''
  };
  if (!id && !question) obj.question = '';
  const old = id && p.guide?.tasks.find(task => task.field === id && !task.done && (!role || sameRole(task.owner,role)));
  if (old) Object.assign(obj, old);
  const body = div('',
    old ? para(t('flow.updateExisting', phrase('K tejto otázke už máte otvorenú úlohu. Tu ju môžete upraviť.'))) : null,
    destination === 'advance' ? para(t('flow.advance', phrase('Po uložení sa posuniete ďalej. Otázku nájdete v časti Na overenie.'))) :
    destination === 'stay' ? para(t('flow.stay', phrase('Po uložení zostanete pri tejto otázke.'))) : null,
    para(phrase('Úloha zostane v tomto prehliadači. Nič sa automaticky neodosiela.'), 'hint'), field(phrase('Čo treba zistiť?'), obj,
    'question', () => {}, {
      rows: gaps ? 5 : 3
    }), field(phrase('Kto to overí?'), obj, 'owner', () => {}, {
    small: true,
    attrs: {
      placeholder: phrase('Napríklad správca aplikácie')
    }
  }), field(phrase('Dokedy?'), obj, 'due', () => {}, {
    small: true,
    attrs: {
      type: 'date'
    }
  }));
  const templates = div('actions');
  for (const [role, prompts] of Object.entries(colleagues)) {
    if (!prompts[id]) continue;
    templates.append(button(({
      IT: phrase('Pre IT'),
      [phrase('Dodávateľ')]: phrase('Pre dodávateľa'),
      [phrase('Vedenie')]: phrase('Pre vedenie')
    })[role] || phrase('Pre právne oddelenie'), () => {
      const area = body.querySelector('textarea'),
        owner = body.querySelector('input');
      const unedited = obj.question === (prompt || question || nameOf(id)) ||
        Object.values(colleagues).some(entries => entries[id] === obj.question);
      if (!prompt && unedited) area.value = obj.question = prompts[id];
      if (!obj.owner.trim() || Object.keys(colleagues).includes(obj.owner)) owner.value = obj.owner = role;
      area.focus();
    }, 'soft'));
  }
  if (templates.children.length && !old) body.prepend(templates);
  if (prompt) body.append(para(say(
    'Pred zdieľaním skontrolujte názvy služieb a krajín v návrhu. Neuvádzajte údaje zákazníkov ani prístupové údaje.',
    'Review service and country names in the draft before sharing. Leave out customer details and credentials.'),'hint'));
  if (old && prompt && !old.question.includes(gaps)) {
    body.append(para(gaps, 'prose'), button(t('flow.addMissing', phrase('Pripojiť chýbajúce otázky')), () => {
      const area = body.querySelector('textarea');
      const missing = gaps.split('\n').filter(line => !obj.question.includes(line));
      const joined = [obj.question, ...missing].filter(Boolean).join('\n');
      if (joined.length > LIMITS.text) return ctx.notice(t('flow.limit', phrase('Pred pridaním skráťte znenie otázky.')));
      area.value = obj.question = joined;
      area.focus();
    }, 'soft'));
  }
  const ok = await modal(old ? t('flow.taskReview', phrase('Skontrolovať úlohu')) : phrase('Pridať na overenie'), body, finish => [
    button(phrase('Zrušiť'), () => finish(false)), button(phrase('Uložiť úlohu'), () => {
      if (!obj.question.trim()) {
        body.querySelector('textarea').focus();
        return;
      }
      finish(true);
    }, 'primary')]);
  if (!ok) return;
  if (!old && p.guide?.tasks.length >= LIMITS.records) return ctx.notice(phrase('Dosiahli ste limit počtu úloh.'));
  const task = old || upsertTask(p, role ? '' : id, obj.question);
  task.field = id;
  Object.assign(task, obj);
  if (id && p.fields[id].status !== 'na') p.fields[id].status = 'working';
  changed();
  if (!id) render();
  return task;
}
const exportCaution = () => callout(sharingNotice(), true);

let examples;
bindLabels(() => {
  examples = {
    F01: phrase('O účele agenta rozhoduje Obchod, s. r. o. Kontakt na tím je podpora@example.org a na zodpovednú osobu dpo@example.org.'),
    F03: phrase('Vybavovanie reklamácií zákazníkov v e-shope.'),
    F04: phrase('Zatiaľ používame vymyslené objednávky. Termín pilotu s reálnymi údajmi preverí vedúca podpory.'),
    F05: phrase('Po skončení pilotu správca odoberie oprávnenia a od dodávateľa si vyžiada potvrdenie o vymazaní kópií.'),
    F07: phrase('Podpora opisuje postup, správca preverí prístupy, zodpovedná osoba poskytne radu. Rozhodnutie prijíma konateľ.'),
    F09: phrase('Pri zámene prípadov môže niekto získať adresu cudzieho zákazníka. Potrebu posúdenia ešte preverujeme.'),
    F11: phrase('Posúdenie skontrolujeme pred pilotom a pri zmene modelu, príjemcov alebo oprávnení.'),
    F12: phrase('Dokument bude prístupný vedúcej podpory, IT, zodpovednej osobe a konateľovi.'),
    F27: phrase('Pri reklamácii sa môže objaviť údaj o zdraví. Preverujeme, ako oddeliť prílohy pred odovzdaním agentovi.'),
    F45: phrase('Pracovník musí návrh skontrolovať. Či systém spoľahlivo oddeľuje dva prípady, preverí IT.'),
    F10: phrase('Posudzujeme skúšobnú verziu asistenta pre reklamácie. Agent číta jednu objednávku. Nemá rozhodovať o vrátení peňazí.'),
    F13: phrase('O zákazníkovi používame číslo objednávky a opis reklamácie. O pracovníkovi podpory evidujeme, kto odpoveď schválil.'),
    F20: phrase('Pracovník otvorí reklamáciu. Agent dostane číslo prípadu a jeho stav. Návrh sa vráti do systému podpory. Dobu uchovávania u dodávateľa treba ešte overiť.'),
    F22: phrase('Agent smie prečítať len objednávku priradenú k otvorenej reklamácii. Zmenu adresy ani vrátenie peňazí mu systém nedovolí.'),
    F23: phrase('Po zatvorení prípadu sa konverzácia odstráni. Správca ešte overí, či dodávateľ uchováva kópie v technických záznamoch.'),
    F25: phrase('Rozlíšte napríklad vybavenie reklamácie a využitie správ na učenie modelu. Pri každom zvlášť vysvetlite právny dôvod, podmienky a podklady.'),
    F33: phrase('Pracovník vidí pôvodnú žiadosť aj objednávku, môže návrh odmietnuť a rozhodnutie zdôvodní sám. Preverte aj to, ako postup vyzerá v praxi.'),
    F41: phrase('Na oznámenie stavu reklamácie stačí jedna objednávka. Porovnajte výsledok so sprístupnením celej histórie nákupov aj s riešením bez agenta.'),
    F43: phrase('Agent spojí objednávky dvoch zákazníkov. Jeden z nich sa z odpovede dozvie, čo kúpil ten druhý.'),
    F47: phrase('Pred zobrazením odpovede systém porovná zákazníka pri objednávke s účtom otvoreného prípadu. Pri nezhode návrh nezobrazí.'),
    F48: phrase('Skúška zatiaľ pokryla len odpovede vo webovej aplikácii. Pri prílohách nevieme odhadnúť účinnosť kontroly. Túto neistotu treba zohľadniť pred rozhodnutím.'),
    F49: phrase('Správca pred pilotom preverí oddelenie dvoch skúšobných účtov. Pri zámene sa nesmie zobraziť ani návrh správy. Výsledok zdokumentuje nezávislý overovateľ.')
  };
});
let extraHelp;
bindLabels(() => {
  extraHelp = {
    F08: phrase('Kolega musí vedieť zopakovať hodnotenie aj po zmene dodávateľa alebo verzie modelu.'),
    F09: phrase('Aby bolo zrejmé, prečo posúdenie robíte. Uveďte aj prípadné dobrovoľné dôvody a otvorené podmienky.'),
    F10: phrase('Pri zmene z prípravy návrhu na samostatné odosielanie už pôvodné posúdenie nemusí vystihovať všetky riziká.'),
    F20: phrase('Kópia správy môže zostať v zálohách či u dodávateľa aj po tom, ako ju pracovník zo schránky odstránil.'),
    F44: phrase('Rovnaká stupnica umožní porovnať odhad pred zmenou aj po zmene.'),
    F14: phrase('Názov oblasti, ako je zákaznícka podpora, ešte nevysvetľuje účel. Konkrétny výsledok potrebujete pri posudzovaní, či sú údaje naozaj potrebné.'),
    F19: phrase('Odoslať návrh a rozhodnúť o uznaní reklamácie sú rozdielne úkony. Každý si môže vyžadovať inú ochranu.'),
    F22: phrase('Porovnajte bežnú úlohu s tým, čo nástroj technicky dovolí. Overte aj to, čo je agentovi výslovne zakázané.'),
    F23: phrase('Presvedčte sa aj o tom, či údaje zostávajú v záznamoch služby alebo v zálohách po zmazaní konverzácie.'),
    F25: phrase('Rovnaké údaje môžu slúžiť viacerým účelom. Pre každý osobitne uveďte právny dôvod aj jeho podmienky.'),
    F33: phrase('Skontrolujte, či človek dostáva podklady, čas a právomoc rozhodnutie zmeniť. Posúdenie potreby DPIA prebehne samostatne.'),
    F41: phrase('Ak na rovnaký výsledok postačí jednoduchšia cesta s menším zásahom, treba výber riešenia znovu zvážiť.'),
    F48: phrase('Naplánovaná skúška ešte nevypovedá o skutočnej účinnosti. Oddeľte predpoklad od toho, čo bolo preukázané.')
  };
});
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
    topic = topicFor(id);
  const index = order.indexOf(id);
  const dest = next => questions[next] ? 'guide/' + next : next || 'document';
  const short = (ret === 'start' || (!ret && g.firstPass && g.last === id)) && firstPass.includes(id);
  const position = firstPass.indexOf(id);
  const shortNext = firstPass[position + 1];
  const after = short ? (shortNext ? 'guide/' + shortNext + '/start' : 'risks/first-pass') : ret === 'document' ? 'document/' + (Object.hasOwn(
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
  const track = short ? firstPass : order.filter(key=>questions[key]);
  const positionLabel = (short ? phrase('Prvý prechod · otázka ') : phrase('Otázka ')) +
    (track.indexOf(id)+1) + phrase(' z ') + track.length;
  const stepbar = div('stepbar',
    div('step-head', h('strong', {}, short ? phrase('Prvý prechod') : topic.name),
      jump(phrase('Všetky témy'), 'topics','textlink','list')),
    h('progress',{class:'guide-position', max:track.length, value:track.indexOf(id)+1, 'aria-label':positionLabel}));
  if (short) stepbar.append(
    para(phrase('Zbierate základné fakty. Ďalšie otázky zostanú otvorené.'), 'hint'),
    jump(phrase('Prejsť na všetky otázky'), 'guide/' + id + '/all', 'textlink'));
  const side = div('question-side', stepbar, div('question-block', para(positionLabel,'kicker'),
    heading, para(questions[id][1], 'lead'), fieldMain));
  const lawPanel = div('guided-box');
  let updateLaw;
  const consent=id==='F25' && !na?div('employment-consent',callout(consentNote(language.ui),true)):null;
  if(consent) fieldMain.append(consent);
  const legal=relevantLinks(id,language.ui,p);
  if(legal) fieldMain.append(legal);
  let useController, explainController;
  const purposeCheck = id==='F25' && !na ? purposeReview(p,fieldMain,lawPanel) : null;
  const draftScreen = id==='F09' && canContinueScreening(p);
  let supplemental, hadPurposes = !!p.purposes?.length;
  const nextLabel = short && !shortNext ? phrase('Prejsť na riziká') : ret === 'document' ? phrase('Späť do dokumentu') : ret === 'todo' ?
    phrase('Späť na overenie') : phrase('Pokračovať');
  const needsFlowTask = () => id === 'F20' && !na && !!factsGap(p, id);

  const assessment=choice(say('Potvrdzujem posúdenie tejto odpovede.','I confirm that I have assessed this answer.'),complete(p,id),on=>{
    const gap=fieldGap(p,id);
    if (on && gap) {
      error.replaceChildren(callout(gap,true));
      assessInput.checked=false;
      return;
    }
    error.replaceChildren();
    a.status=on?'answered':'working';
    watcher();
    paint();
  });
  const assessInput=assessment.querySelector('input');
  assessInput.id='guide-assessed';
  function paint() {
    assessInput.checked=complete(p,id);
    assessInput.disabled=!!pendingFor(p,id);
    updateLaw?.();
    if(consent) consent.hidden=!employmentConsent(p);
    purposeCheck?.update();
    const gap = fieldGap(p, id);
    const reportField = assessmentView(p,s,language.report).fields.find(item => item.id === id);
    const {copy, chosen, title, caption} = inReport(() => ({
      copy: fieldText(p, reportField), chosen: selection(reportField, a),
      title: plainTitle(reportField), caption: id==='F25'?basisCaption():phrase('Vybrané možnosti')
    }));
    const related = checks(p).filter(x => x.route === 'guide/' + id ||
      (id==='F19' && x.route.startsWith('guide/F19/')));
    if (useController) {
      useController.hidden=!!a.text.trim();
      explainController.hidden=!related.some(x=>x.kind==='controller');
    }
    const task = g.tasks.find(t => !t.done && t.field === id);
    if (id === 'F20') next.lastChild.textContent = needsFlowTask() ?
      t('flow.continueWithTask', phrase('Uložiť a pokračovať s úlohou')) : nextLabel;
    preview.replaceChildren(div('paper-label', icon('doc'), phrase('Ako to bude v DPIA')), h('h2', {lang:language.report}, title),
      ...(copy ? [h('p',{class:'prose',lang:language.report},copy)] : [para(phrase('Tu sa z vašich odpovedí začne skladať text posúdenia.'), 'paper-empty')]),
      ...(chosen.length ? [div('paper-picks', h('b', {lang:language.report}, caption), h('p',{lang:language.report},chosen.join(' · ')))] : []),
      ...(related.length ? [callout(related[0].message, true)] : task ? [callout(phrase('Čaká na overenie') + (task.owner ? ' · ' + task.owner :
        ''), true)] : gap && copy ? [callout(gap, true)] : []),
      jump(phrase('Pozrieť dokument'), 'document/dpia/' + id, 'textlink', 'eye'));
    status.textContent = progressLabel(p,id,language.ui);
  }

  function rememberMode() {
    if (short) g.firstPass = true;
    else if (!ret || ret === 'all') delete g.firstPass;
  }

  let automation,coverage;
  function refresh() {
    automation?.refresh();
    coverage?.refreshReview?.();
    rememberMode();
    if (supplemental && hadPurposes!==!!p.purposes?.length) {
      hadPurposes=!!p.purposes?.length;
      if (!a.text && !a.choices.length && !g.facts?.law && !g.facts?.link) supplemental.open=!hadPurposes;
    }
    if (!na && a.status!=='waiting') a.status = 'working';
    g.last = id;
    error.replaceChildren();
    watcher();
    paint();
  }
  const items = id === 'F13' ? [...f.options.slice(11), ...f.options.slice(6, 11), ...f.options.slice(0, 6)] : f.options;
  for (const o of items) {
    const section = ({
      'F13-12': phrase('Koho sa údaje týkajú?'),
      'F13-07': phrase('Ktoré údaje o nich používate?'),
      'F13-01': phrase('Kde sa ešte môžu objaviť údaje?'),
      'F22-01': t('flow.permissions', phrase('Čo má systém povolené?')),
      'F22-06': phrase('Na ktoré konkrétne úkony má prístup?')
    })[o.id];
    if (section) options.append(h('h3', {}, section));
    options.append(choice(plainOption(o), a.choices.includes(o.id), on => {
      a.choices = on ? [...a.choices, o.id] : a.choices.filter(x => x !== o.id);
      refresh();
    }, 'checkbox', id, o.id));
  }
  if (['F43','F47','F57'].includes(id)) {
    const n={F43:11,F47:12,F57:16}[id];
    fieldMain.append(div('guided-box',jump(say('Prejsť na záznam v kroku ','Edit the record in step ')+n,'simple/'+n,'link-button soft','edit'),
      para(say('Text na tejto stránke slúži ako poznámka k záznamu.','Text on this page is an accompanying note.'),'hint')));
    if (id==='F57') options.replaceChildren();
  }
  const reason = field(na ? phrase('Prečo sa vás to netýka?') : phrase('Ďalšie odôvodnenie'), a, 'reason', refresh, {
    rows: 3,
    attrs: {
      placeholder: na ? phrase('Vysvetlite skutkový a právny dôvod.') : ''
    }
  });
  const refs = field(phrase('Odkiaľ to viete?'), a, 'refs', refresh, {
    rows: 2,
    attrs: {
      placeholder: phrase('Názov dokumentu, verzia alebo odkaz na váš podklad')
    }
  });
  const text = field(id === 'F14' ? phrase('Súvislý opis alebo ďalšie účely') : id === 'F19' ?
    t('flow.systemProcess', phrase('Ako postupuje systém od zadania po výsledok?')) :
    phrase('Vaša odpoveď'), a, 'text', refresh, {
      rows: id === 'F14' ? 3 : 4,
      attrs: {
        'data-answer': 'text',
        placeholder: id === 'F14' ? phrase('Môžete opísať celý účel aj vlastnými slovami.') : phrase('Opíšte, ako to prebieha u vás.')
      }
    });
  const shortcuts = div('related');
  if (cards[id]) shortcuts.append(jump((['legacy','agent'].includes(mode(p)) && contextLabels[id]) || cleanTitle(s.worksheets.find(w => w.id === cards[id]).title), 'worksheets/' +
    cards[id] + '/' + id, 'textlink', 'file'));
  if (id === 'F31') shortcuts.append(jump(phrase('Overiť zrozumiteľnosť informácií'), 'worksheets/info-01/F31', 'textlink', 'file'));
  if (['F40', 'F43', 'F44', 'F45', 'F46', 'F48'].includes(id)) shortcuts.append(jump(phrase('Pozrieť riziká pre ľudí'), 'risks', 'textlink',
    'list'));
  if (['F47', 'F48', 'F49', 'F50'].includes(id)) shortcuts.append(jump(phrase('Opatrenia a skúšky'), 'controls', 'textlink', 'shield'));
  if (['F55', 'F56', 'F57'].includes(id)) shortcuts.append(jump(phrase('Podmienky rozhodnutia'), 'gates', 'textlink', 'file'));
  const details = g.facts || openFacts();
  const touch = () => {
    g.facts = details;
    refresh();
  };
  const reviewedKey = id === 'F27' ? 'sensitive' : '';
  const review = reviewedKey ? field(phrase('Máte už dosť podkladov na záver?'), details, reviewedKey, touch, {
    options: {
      '': phrase('Vyberte stav'),
      open: phrase('Ešte preverujeme'),
      reviewed: phrase('Posúdené – dôvody uvádzam v odpovedi')
    }
  }) : null;
  const insert = (label, value, fromScreen=false) => button(label, () => {
    if (fromScreen && a.text.includes(value)) {
      ctx.notice(phrase('Text už v odpovedi je.'));
      return;
    }
    const next = [a.text, value].filter(Boolean).join('\n');
    if (next.length > LIMITS.text) return ctx.notice(phrase('Skráťte odpoveď pred vložením.'));
    text.querySelector('textarea').value = a.text = next;
    if (fromScreen && text.closest('details')) text.closest('details').open=true;
    refresh();
    text.querySelector('textarea').focus();
  }, 'soft');
  if (!na) {
    coverage=coverageHelp(p,id,text.querySelector('textarea'),refresh);
    if(coverage)fieldMain.append(coverage);
    if(id==='F33'||id==='F19'){
      automation=automationPanel(p,id,refresh);
      fieldMain.append(automation.panel);
    }
    if(id==='F26')fieldMain.append(interestHelp(p,text.querySelector('textarea'),refresh));
    if(id==='F51')fieldMain.append(dpoHelp(ctx,watcher));
    if (id === 'F14') {
      if (!short && !ret && (!a.status || a.status === 'working')) fieldMain.append(div('switch-path',
        jump(say('Začať so šiestimi témami','Start with six topics'), 'simple/1', 'textlink', 'arrow')));
      if (p.screening) {
        const previous=p.screening.operation.trim();
        fieldMain.append(div('guided-box', h('strong',{},phrase('Máte uložený screening.')),
          previous ? fold(phrase('Opis operácie zo screeningu'),para(previous,'prose'),
            para(phrase('Opis môžete prevziať ako východisko a potom upraviť. Zdrojový záznam ostane zachovaný.'),'hint'),
            insert(phrase('Prevziať opis'),previous,true)) : null,
          jump(phrase('Výsledok screeningu'),'screening/6','textlink','doc')));
      }
      const build = usesAI(p)?guidePurpose(ctx, refresh):null;
      const detail = fold(phrase('Vlastný opis alebo ďalší účel'), text);
      if (a.text || !usesAI(p)) detail.open = true;
      if(build)fieldMain.append(build);
      fieldMain.append(purposeEditor(p,refresh,id), detail, fold(phrase('Vybrať oblasť činnosti'), options));
    } else if (id === 'F19') {
      const process = fold(phrase('Postup od zadania po výsledok'), text, options);
      process.open = !usesAI(p) || !!a.text || !!a.choices.length || g.send === 'none';
      const sender = sendPart(ctx, refresh);
      sender.addEventListener('change', e => {
        if (e.target.value === 'none') process.open = true
      });
      fieldMain.append(systemEditor(p, refresh, s));
      if(['legacy','agent'].includes(mode(p)) || g.send)fieldMain.append(sender);
      fieldMain.append(process);
    } else {
      if (id==='F01' && p.screening?.controller.trim()) {
        const controller=p.screening.controller.trim();
        useController=insert(phrase('Prevziať prevádzkovateľa'),controller,true);
        explainController=button(say('Ponechať rozdiel a vysvetliť ho','Keep and explain a difference'), () => {
          extra.open = true;
          reason.querySelector('textarea').focus();
        },'textlink');
        fieldMain.append(div('guided-box',para(phrase('Prevádzkovateľ v screeningu · ')+controller),
          para(say('Na prvý riadok odpovede napíšte celý názov prevádzkovateľa. Adresu a kontakty uveďte na ďalších riadkoch.',
            'Enter the full legal name on the first line of your answer. Add the address and contact details on separate lines.'),'hint'),
          useController,
          jump(say('Porovnať so screeningom','Compare with screening'),'screening/1','textlink','eye'),
          explainController));
      }
      if (id === 'F09') fieldMain.append(screenPanel(ctx));
      if (draftScreen) fieldMain.append(para(say(
        'Môžete pokračovať v DPIA. Screening zostane rozpracovaný. Otvorené body nájdete v časti Na overenie.',
        'You can continue the DPIA. Screening will remain incomplete. Find open items under To verify.'),'guide-tip'));
      if (purposeCheck) fieldMain.append(purposeCheck.panel);
      if (id === 'F25' || id === 'F26') fieldMain.append(purposeEditor(p,refresh,id));
      const related = relatedText(ctx, id);
      if (related) fieldMain.append(related);
      if (['F46', 'F48'].includes(id)) fieldMain.append(riskOverview(p, s));
      if (id === 'F12') fieldMain.append(exportCaution());
      if (hints[id] && (usesAI(p)||!['F10','F25','F27'].includes(id))) fieldMain.append(para(hints[id], 'guide-tip'));
      if (id === 'F44') fieldMain.append(fold(phrase('Ako vyberiem stupeň rizika?'),
        para(
          phrase('Zvážte trvanie ujmy a možnosť nápravy. Napríklad vyzradenú adresu nemožno vziať späť. Potom odhadnite, ako často by ju mohol dostať nesprávny človek.')
          ),
        para(phrase('Šablóna porovná oba stupne podľa voliteľnej tabuľky. Vlastný postup vysvetlite a uveďte, kto ho schválil.')),
        jump(phrase('Otvoriť pravidlá a tabuľku'), 'worksheets/syn-m1/F44')));
      if (id === 'F26' && complete(p, 'F25') && (p.fields.F25.choices.length || p.purposes?.length) &&
          !purposeApplies(p,'F26') && !p.fields.F25.choices.includes('F25-06') && !a.text && !a
        .reason && !a.choices.length)
        fieldMain.append(div('guided-box', h('strong', {}, phrase('Používate oprávnený záujem pri inom účele?')),
          para(phrase('Ak áno, pokračujte nižšie. Inak si skontrolujte navrhnutý dôvod a potvrďte ho.')),
          button(phrase('Nie, navrhnúť dôvod vylúčenia'), async () => {
            if (a.text || a.reason || a.choices.length) return ctx.notice(phrase('Odpoveď už obsahuje údaje. Skontrolujte ich cez voľbu „Netýka sa nás“.'));
            const proposal = {reason: phrase('Pri žiadnom z posudzovaných účelov neuplatňujeme oprávnený záujem.')};
            const input = field(phrase('Dôvod vylúčenia'),proposal,'reason',()=>{});
            const ok = await modal(phrase('Potvrdiť dôvod vylúčenia?'),input,finish=>[
              button(phrase('Zrušiť'),()=>finish(false)),button(phrase('Potvrdiť dôvod'),()=>{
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
          phrase('Ak ste oslovili iba časť ľudí, opíšte získané názory a spresnite, koho ste neoslovili a prečo.')) :
          t('flow.noConsultation',
            phrase('Uviedli ste, že ste názory nezískali. Skontrolujte aj prípadné názory ďalších skupín alebo ich zástupcov. Ak nemáte žiadne zistenia, zvoľte „Netýka sa nás“ a vysvetlite dôvod.')),
          'guide-tip'));
      }
      if (id === 'F20') fieldMain.append(flowEditor(ctx, details, touch));
      if (examples[id] && ['agent','legacy'].includes(mode(p))) fieldMain.append(fold(phrase('Ako môže vyzerať odpoveď?'), para(examples[id]), para(
        phrase('Fiktívny príklad. Použite iba to, čo u vás platí.'), 'hint'), insert(phrase('Vložiť príklad na úpravu'), examples[id])));
      if (['F03', 'F06'].includes(id)) fieldMain.append(field(id === 'F03' ? phrase('Číslo alebo odkaz na evidenciu') : phrase('Dátum posúdenia'), a,
        'refs', refresh, {
          small: true
        }));
      if (id === 'F08') fieldMain.append(insert(phrase('Vložiť názov a verziu metodiky'), phrase('Používame metodiku AgentDPIA vo verzii ') + s
        .methodology + '.'));
      if (id === 'F25') updateLaw=lawFields(lawPanel,()=>a.choices,details,touch);
      if (id === 'F33' && significantAutomation(p.system)) fieldMain.append(callout(t('flow.autoDecision',
        phrase('Systém vykonáva úkon samostatne. Má pre človeka právny alebo podobne významný účinok? Kto môže rozhodnutie zmeniť alebo zastaviť ešte pred týmto účinkom? Kontrola správy sama osebe nemusí stačiť.')), true));
      else if (id === 'F33' && g.send === 'person') fieldMain.append(para(
        phrase('Uviedli ste, že správu posiela pracovník. Kto rozhodne o samotnom výsledku a môže ho zmeniť?'), 'guide-tip'));
      if (id === 'F22' && g.send === 'agent') fieldMain.append(para(
        say('Systém môže odosielať správy. Overte aj príjemcu a obmedzenia pri prílohách.','The system can send messages. Check recipients and restrictions on attachments.'), 'guide-tip'));
      if (id === 'F22' && significantAutomation(p.system)) fieldMain.append(callout(t('flow.autoPermissions',
        phrase('Systém môže konať samostatne. Kde sa technicky overuje oprávnenie na každý úkon? Vyskúšajte, či systém zastaví pokus o prekročenie povoleného rozsahu ešte pred vykonaním úkonu.')), true));
      if (id === 'F27' && p.fields.F13.choices.includes('F13-06')) fieldMain.append(callout(
        phrase('V údajoch ste uviedli citlivý obsah. Preverte, za akých podmienok ho smiete spracúvať.'), true));
      if (['F09','F25','F26'].includes(id)) {
        const supplementary=fold(phrase('Ďalšie poznámky a možnosti'),para(phrase('Sem patria doplnenia k záznamu. Údaje z formulára už sú zahrnuté v dokumente.'),'hint'),options,
          ...(id==='F25' ? [lawPanel] : []),text);
        supplemental=supplementary;
        supplementary.open=(id!=='F09' && !p.purposes?.length) || !!(a.text || a.choices.length || (id==='F25' && (details.law || details.link)));
        fieldMain.append(supplementary);
      } else fieldMain.append(para(id === 'F13' ?
          phrase('Vyberte skupinu ľudí a konkrétne údaje. Pri viacerých skupinách doplňte, ktoré údaje patria ku ktorej.') : id === 'F16' ?
          phrase('Môžete vybrať viac činností alebo opísať vlastnú.') :
          phrase('Možnosti slúžia ako pomôcka. Vyberte, čo platí, a doplňte podrobnosti. Môžete napísať aj iba vlastnú odpoveď.'), 'hint'),
        options, ...(id === 'F25' ? [lawPanel] : []), text, ...(review ? [review] : []));
      if (review) fieldMain.append(para(phrase('Pri voľbe „Ešte preverujeme“ v ďalšom kroku pripravíte otázku pre kolegu.'), 'hint'));
    }
  } else {
    fieldMain.append(callout(phrase('Otázka je označená ako nepoužiteľná. Odôvodnenie sa zobrazí aj v dokumente.')), reason);
  }
  const extra = fold(phrase('Odôvodnenie a podklady'), na ? null : reason, !na && ['F03', 'F06'].includes(id) ? null : refs, relatedRecords(ctx, id,
    refresh), evidencePicker(ctx, id,
    refresh));
  fieldMain.append(extra, shortcuts, fold(phrase('Prečo sa pýtame?'), para((['agent','legacy'].includes(mode(p)) && extraHelp[id]) || f.question.replace(/\*+/g, '')), para(
      phrase('Toto je zjednodušená otázka autorov aplikácie. V odbornom znení nájdete úplný rozsah a odkazy na zdroje.'), 'hint'),
    sourceDetails(phrase('Odborné znenie a citácie'), f.markdown, f.source.split('#')[0]), jump(phrase('Otvoriť zdroj'), '' + sourceRoute(f.source),
      'textlink', 'guide')));

  const supplier=supplierHint(ctx,id);
  if(supplier) fieldMain.append(supplier);
  for (const task of g.tasks.filter(t => t.field === id && t.reply.trim())) {
    const reply = task.reply.trim();
    const box = div('guided-box', h('strong', {}, phrase('Výsledok overenia')),
      task.owner ? para(task.owner, 'hint') : null, para(reply, 'prose'));
    if (!na && !a.text.includes(reply)) box.append(insert(phrase('Pripojiť k odpovedi'), reply));
    if (needsFlowTask()) box.append(para(t('flow.applyReply',
      phrase('Podľa výsledku doplňte aj chýbajúce polia v príslušnom kroku. Pripojenie textu ich nezmení.')), 'hint'));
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
  const next = action(draftScreen && !['document','todo'].includes(ret) ?
    say('Pokračovať s otvorenými bodmi','Continue with open items') : nextLabel, async () => {
      if (draftScreen) {
        a.status='working';
        advance();
        return;
      }
      if (!na && id === 'F19' && g.send === 'unknown') {
        if (g.tasks.length >= LIMITS.records && !g.tasks.some(t => t.field === id && !t.done)) return ctx.notice(
          phrase('Dosiahli ste limit počtu úloh.'));
        upsertTask(p, id, phrase('Kto má právo odosielať správy a ako je to nastavené?'));
        a.status = 'working';
        advance();
        return
      }
      if (needsFlowTask() || (!na && reviewedKey && details[reviewedKey] === 'open')) {
        if (await makeTask(ctx, id, '', '', 'advance')) advance();
        return;
      }
      const missing = fieldGap(p, id);
      if (!na && ['F43','F47','F57'].includes(id) && missing && a.text.trim()) {
        a.status='working';
        advance();
        return;
      }
      if (missing) {
        if (purposeCheck?.reveal()) return;
        error.replaceChildren(callout(missing + (na ? '' : phrase(' Ak údaje ešte nemáte, zvoľte „Zatiaľ neviem“.')), true));
        error.scrollIntoView({
          block: 'nearest'
        });
        return
      }
      if (!na && id==='F09') a.status='answered';
      else if (!na && !a.status) a.status='working';
      advance();
    }, 'primary', 'arrow');
  const naButton = button(na ? phrase('Vrátiť sa k odpovedi') : phrase('Netýka sa nás'), async () => {
    if (!na && (purposeApplies(p,id) || (p.screening && id==='F09'))) {
      error.replaceChildren(callout(id==='F09'?phrase('V screeningu je samostatný záznam. Upravte ho priamo alebo ponechajte záver otvorený.'):
        phrase('Otázka súvisí so zaznamenanými účelmi. Skontrolujte ich pred vylúčením.'),true));
      return;
    }
    if (!na && (g.signals?.[id] || a.choices.length || a.text || a.reason || fieldText(p, f) || id === 'F19' && (g.send || p.system))) {
      if (!await confirmAction(phrase('Nahradiť odpoveď odôvodnením?'), id === 'F19' && p.system ? t('flow.resetSystem',
          phrase('Vymaže sa aj typ systému a zoznam jeho úkonov. Zdrojové odkazy zostanú.')) :
          phrase('Text a výbery k tejto otázke sa vymažú. Zdrojové odkazy zostanú.'),
          phrase('Nahradiť odpoveď'))) return;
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
    if (!na && g.signals) delete g.signals[id];
    a.status = na ? 'working' : 'na';
    g.last = id;
    watcher();
    render();
    document.querySelector('[data-answer="text"],.answer-form textarea')?.focus();
  }, 'subtle');
  const later = button(phrase('Zatiaľ neviem'), async () => {
    if (await makeTask(ctx, id, questions[id][0], '', 'advance')) {
      if (reviewedKey) {
        details[reviewedKey] = 'open';
        g.facts = details;
      }
      advance();
    }
  }, 'subtle');
  if (ret==='exclude' && !na) requestAnimationFrame(()=>{
    if (naButton.isConnected) {
      naButton.focus();
      naButton.scrollIntoView({block:'center'});
    }
  });
  const atNext = advance;
  if (!na && Object.values(colleagues).some(map => map[id])) fieldMain.append(
    button(t('flow.askAndStay', phrase('Pripraviť otázku a zostať tu')), async () => {
      if (await makeTask(ctx, id, '', '', 'stay')) render()
    }, 'textlink'), para(t('flow.taskNext',
      phrase('Ak chcete po uložení úlohy prejsť ďalej, zvoľte „Zatiaľ neviem“.')), 'hint'));
  if(steps.has(id) && (stale(p,id)||pendingFor(p,id)||p.guide.cues))
    fieldMain.append(jump(say('Skontrolovať súvislosti a dôvody','Review context and reasons'),'simple/'+steps.get(id).step+'/'+id,'textlink','back'));
  if (!na && id!=='F09') fieldMain.append(assessment);
  fieldMain.append(error, div('decision-row', na ? null : later, naButton, button(phrase('Preskočiť'), atNext, 'subtle')), div('actions next-row',
    short && position > 0 ? jump(phrase('Späť'), 'guide/' + firstPass[position - 1] + '/start', 'textlink', 'back') : index ? jump(phrase('Späť'), dest(
      order[index - 1]), 'textlink', 'back') : null, status, next));
  paint();
  return div('case-layout', side, div('paper-side', preview, div('aside-links', jump(phrase('Odborný prehľad'), 'expert', 'textlink', 'guide'),
    jump(phrase('Pridať podklad'), 'evidence', 'textlink', 'add'))));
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
    return fold(phrase('Zaznamenané riziká a ochrana'), ...p.risks.map((r, i) => jump(recordName(r, s), 'risks/' + i, 'index-link')), ...p.controls
      .map((c, i) => jump(recordName(c, s), 'controls/' + i, 'index-link')));
  }
  if (!f || !fieldText(p, f)) return null;
  return fold(phrase('Už ste uviedli · ') + plainTitle(f), para(fieldText(p, f), 'prose'), jump(phrase('Upraviť'), 'guide/' + f.id));
}
export function relatedRecords({
  p,
  s
}, id, change) {
  const g = attachGuide(p);
  const groups = [
    [phrase('Riziká'), p.risks],
    [phrase('Opatrenia a skúšky'), p.controls]
  ];
  if (!Object.hasOwn(questions, id)) groups.push([phrase('Podklady'), p.evidence]);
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
    box.append(fold(phrase('Prepojiť · ') + name, list));
  }
  return box;
}
export function evidencePicker({
  p,
  s
}, id, change) {
  const g = attachGuide(p);
  if (!p.evidence.length) return jump(phrase('Pridať podklad k posúdeniu'), 'evidence', 'textlink', 'add');
  return div('picklist', para(phrase('Prepojiť s podkladmi'), 'hint'), p.evidence.map(e => choice(recordName(e, s), g.links.some(x => x.from ===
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
    flags = issues.filter(x => x.severity || /\.(conflict|high|protection|excluded|unrated|unlinked)$/.test(x.path));
  const view = div('narrow', div('title-row', head(phrase('Na overenie'),
    phrase('Zistite, čo ešte potrebujete od kolegov a ktoré odpovede si vyžadujú kontrolu.')), action(phrase('Pridať úlohu'), guarded(() => makeTask(
    ctx)), 'primary', 'add')));
  const taskCount = g.tasks.filter(item=>!item.done).length;
  view.append(para(say('Otvorené úlohy pre kolegov','Open tasks for colleagues') + ' · ' + taskCount +
    say('. Číslo v menu zahŕňa iba tieto úlohy. Otázky a upozornenia sú nižšie.',
        '. The menu counts these tasks only. Open questions and alerts are listed separately.'),'hint'));
  const missing = assessmentGaps(flags);
  const prioritiesBox = priorities(p, s, issues, missing);
  if (prioritiesBox) view.append(prioritiesBox);
  const commitments=commitmentPanel(ctx);
  if(commitments) view.append(commitments);
  const bundle = div('request-slot');
  function rebuildGroups() {
    const panel = requestPanel(ctx);
    bundle.replaceChildren(...(panel ? [panel] : []));
  }
  rebuildGroups();
  view.append(bundle);
  const updateRecipient = () => { changed(); rebuildGroups(); };
  view.append(fold(phrase('Otázky pre kolegov'), para(phrase('Vyberte otázku, upravte ju a skopírujte pre kolegu. Aplikácia ju sama neodosiela.')),
    ...Object.entries(colleagues).map(([role, items]) => fold(role, ...Object.entries(items).map(([id, line]) => [id, requestFor(p,id) || line]).map(([id, line]) =>
      div('prompt-row', para(line), button(phrase('Pripraviť úlohu'), async () => {
        if (await makeTask(ctx, id, line, role)) render();
      }, 'soft'), button(phrase('Kopírovať'), guarded(async () => {
        await navigator.clipboard.writeText(line);
        notice(phrase('Otázka je v schránke.'))
      }), 'textlink')))))));
  const pending = g.tasks.filter(t => !t.done);
  const alerts = g.changes.filter(x => !x.resolution.trim());
  if (flags.length) view.append(fold(phrase('Všetky upozornenia · ') + flags.length, flags.map(x => callout(div('', para(x.message), jump(
    phrase('Preveriť'), x
    .route)), true)).reduce((a, b) => {
    a.append(b);
    return a
  }, div('stack'))));
  for (const x of alerts) {
    const obj = {
      resolution: ''
    };
    view.append(div('sheet', para(phrase('Zmena v posúdení · ') + longDate(x.date), 'kicker'), h('h3', {}, changeMessage(x)),
      fold(phrase('Čo bolo uvedené pred zmenou?'), para(displayPrevious(x), 'prose')),
      div('actions', jump(phrase('Upraviť odpoveď'), 'guide/' + x.field + '/todo'), jump(phrase('Oprávnenia'), 'guide/F22/todo'), jump(phrase('Riziká'),
        'risks'), jump(phrase('Opatrenia'), 'controls'), jump(phrase('Rozhodnutie'), 'gates')),
      field(phrase('Čo ste preverili a aký je výsledok?'), obj, 'resolution', () => {}),
      button(phrase('Zaznamenať kontrolu'), () => {
        if (!obj.resolution.trim()) return notice(phrase('Najprv doplňte výsledok kontroly.'));
        x.resolution = obj.resolution;
        changed();
        render()
      }, 'soft')));
  }
  if (!pending.length && !alerts.length && !flags.length) view.append(div('empty-inline', icon('list'), div('', h('h3', {},
    phrase('Zatiaľ nemáte otvorené úlohy')), para(
    phrase('Ak niečo neviete, v sprievodcovi zvoľte „Zatiaľ neviem“. Ostatné nedokončené časti nájdete nižšie.')))));

  function taskBlock(t) {
    const body = div('sheet task');
    const suppliers=supplierReply(ctx,t);
    const updateTask=()=>{
      updateRecipient();
      suppliers.dispatchEvent(new Event('supplierchange'));
    };
    const linked=taskFields(p,t).filter(id=>id!==t.field);
    if(linked.length) body.append(div('actions',h('strong',{},say('Súvisiace doplnenia','Linked details')),
      linked.map(id=>jump(nameOf(id),'simple/'+steps.get(id).step+'/'+id,'textlink','list'))));
    if (t.id === taskId) requestAnimationFrame(() => {
      const completed=body.closest('details');
      if(completed) completed.open=true;
      body.querySelector('textarea')?.focus();
    });
    if (t.field) {
      const current = fieldText(p, s.fields.find(x => x.id === t.field));
      body.append(fold(phrase('Doterajšia odpoveď'), para(current || phrase('Odpoveď zatiaľ chýba.'), 'prose')));
    }
    body.append(div('kicker', t.done ? phrase('Vybavené') : t.field ? phrase('Zo sprievodcu') : phrase('Vlastná úloha')),
      field(phrase('Čo treba zistiť?'), t, 'question', updateTask, {
        rows: 2
      }),
      div('compact-row', field(phrase('Kto to overí?'), t, 'owner', updateTask, {
        small: true
      }), field(phrase('Dokedy?'), t, 'due', changed, {
        small: true,
        attrs: {
          type: 'date'
        }
      })),
      field(phrase('Výsledok overenia'), t, 'reply', () => {
        if (!t.reply.trim()) t.done = false;
        changed();
        suppliers.dispatchEvent(new Event('supplierchange'));
      }),
      suppliers,
      t.field && p.fields[t.field].status !== 'na' && !t.done ? h('label', {
        class: 'pick'
      }, h('input', {
        type: 'checkbox',
        'data-apply': 'yes'
      }), phrase('Pri uzavretí skontrolovať a pripojiť výsledok k odpovedi')) : '',
      div('actions', t.field ? jump(phrase('Doplniť odpoveď'), 'guide/' + t.field + '/todo', 'link-button soft', 'edit') : null,
        action(phrase('Kopírovať otázku'), guarded(async () => {
          await navigator.clipboard.writeText(t.question);
          notice(phrase('Otázka je v schránke.'))
        }), 'quiet', 'copy'),
        button(t.done ? phrase('Znovu otvoriť') : phrase('Označiť ako vybavené'), async () => {
          const ta = body.querySelectorAll('textarea')[1];
          if (!t.done && !t.reply.trim()) {
            ta.focus();
            ta.setCustomValidity(phrase('Uveďte výsledok overenia.'));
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
              const excerpt = (a.text || phrase('Zatiaľ bez textu')) + phrase('\n\nDoplnenie\n') + reply;
              if (body.querySelector('[data-apply]')?.checked) {
                if (a.text.length + reply.length + 2 > LIMITS.text) return notice(phrase('Skráťte text výsledku pred pripojením.'));
                if (!await modal(phrase('Pripojiť výsledok k odpovedi?'), para(excerpt, 'prose'), finish => [
                    button(phrase('Zrušiť'), () => finish(false)), button(phrase('Pripojiť výsledok'), () => finish(true), 'primary')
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
          if (t.done && t.field) notice(phrase('Výsledok je uložený pri úlohe. Skontrolujte aj príslušnú odpoveď v dokumente.'));
        }, 'primary'),
        button(phrase('Odstrániť'), guarded(async () => {
          if(isLinked(p,t)) return notice(say('Najprv odpojte podklady z tejto úlohy na kartách dodávateľov.',
            'Unlink this reply on the supplier cards before deleting the task.'));
          if (await confirmAction(phrase('Odstrániť úlohu?'), phrase('Odstráni sa aj výsledok overenia. Odpoveď v posúdení zostane.'),
              phrase('Odstrániť'))) {
            g.tasks = g.tasks.filter(x => x !== t);
            changed();
            render()
          }
        }), 'subtle danger')));
    return body;
  }
  for (const t of pending) view.append(taskBlock(t));
  if (g.tasks.some(t => t.done)) view.append(fold(phrase('Vybavené úlohy'), g.tasks.filter(t => t.done).map(taskBlock)));
  if (g.changes.length > flags.length || g.changes.some(x => x.resolution.trim())) {
    const done = g.changes.filter(x => x.resolution.trim());
    if (done.length) view.append(fold(phrase('Skontrolované zmeny'), done.map(x => div('subform', h('strong', {}, changeMessage(x)), para(displayPrevious(x)),
      para(x.resolution)))));
  }
  view.append(h('h2', {}, phrase('Čo ešte doplniť v posúdení')), para(
    phrase('Kontrola vyhľadá chýbajúce údaje a vybrané rozpory. Zákonnosť ani správnosť odpovedí neposudzuje.'), 'hint'));
  for (const topic of topics) {
    const ids = topic.ids.filter(id => questions[id] && !complete(p, id));
    if (ids.length) view.append(fold(topic.name + ' · ' + ids.length, ids.map(id => jump(nameOf(id), 'guide/' + id + '/todo', 'index-link',
      'edit'))));
  }
  const groups = {
    worksheets: phrase('Doplňujúce karty'),
    dispositions: phrase('Výber rizík'),
    risks: phrase('Riziká pre ľudí'),
    controls: phrase('Opatrenia a skúšky'),
    evidence: phrase('Podklady'),
    gates: phrase('Podmienky rozhodnutia'),
    decision: phrase('Rozhodnutie prevádzkovateľa')
  };
  for (const [type, label] of Object.entries(groups)) {
    const all = issues.filter(x => x.path.startsWith(type + '.'));
    if (!all.length) continue;
    const ids = [...new Set(all.map(x => x.path.split('.')[1]))];
    const items = type === 'decision' ? [jump(phrase('Doplniť rozhodnutie'), 'gates/decision', 'index-link')] : ids.map(id => {
      const rec = p[type]?.find?.(x => x.id === id);
      if (rec) return jump(recordName(rec, s), all.find(x => x.path.split('.')[1] === id)?.route || type + '/' + p[type].indexOf(rec),
        'index-link', 'edit');
      const item = [...s.worksheets, ...s.risks, ...s.gates].find(x => x.id === id);
      const title = type === 'dispositions' ? catalogName(id,t,p) : '';
      return jump(title || (item ? cleanTitle(item.title) : phrase('Overiť prepojenia')), type === 'dispositions' ? 'risks/catalog/' + id : type + '/' +
        id, 'index-link', 'edit');
    });
    view.append(fold(label, items));
  }
  view.append(fold(phrase('Podrobná kontrola pre odborníka'), issues.length ? issues.map(x => jump(x.message, x.route, 'index-link')) : para(
    phrase('Pravidlá nenašli prázdne položky. Potrebná je odborná kontrola.'))), div('actions', jump(phrase('Späť k otázkam'), 'guide', 'textlink',
    'back'), jump(phrase('Pozrieť dokument'), 'document', 'link-button primary', 'doc')));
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
  if (!Object.hasOwn(reportNames, mode)) mode = 'dpia';
  const reportSchema = assessmentView(p,s,language.report);
  const text = exportMarkdown(p, s, mode);
  const modes = documentSelector(p,mode,reportNames);
  const toolbar = div('actions', action(phrase('Tlačiť alebo uložiť PDF'), guarded(async () => {
      await flush();
      window.print()
    }), 'primary', 'printer'),
    action(phrase('Stiahnuť Markdown'), guarded(async () => {
      await flush();
      download(portableMarkdown(exportMarkdown(p, s, mode), reportSchema.materials), exportName(mode, 'md'), 'text/markdown;charset=utf-8')
    }), 'soft', 'download'),
    action(phrase('Záloha JSON'), guarded(backup), 'soft', 'download'));
  const paper = h('article', {
    id: 'print-document',
    class: 'print-preview mode-'+mode, lang: language.report
  }, md(text));
  if (mode === 'all') {
    for (const heading of paper.querySelectorAll('h2'))
      if ([reportSchema.nodes[0].title, language.report === 'en' ? 'Audit annex' : 'Auditná príloha'].includes(heading.textContent)) heading.classList.add('page-break');
  }
  const intro = head(phrase('Dokument'), phrase('Vyberte, čo chcete čítať, vytlačiť alebo stiahnuť. Na neskoršie úpravy si uložte ešte aj zálohu JSON.'));
  const report = div('doc-view', div('no-print', intro, modes, languageSettings(ctx.chooseLanguage), exportCaution(), toolbar, para(phrase('Vybraný rozsah · ') + (mode==='full'?say('Iba hlavná časť','Main assessment only'):mode==='summary'?say('Rozšírené zhrnutie','Extended summary'):reportNames[mode]) +
      phrase('. Externé dôkazové súbory nie sú súčasťou exportu.'), 'hint')), paper,
    div('actions no-print', p.screening ? jump(phrase('Výsledok screeningu'),'screening/6','link-button') : null, jump(phrase('Na overenie'), 'todo', 'link-button'), action(phrase('Zálohovať všetky DPIA'), guarded(backupAll), 'quiet',
      'download')));
  if (['dpia','full', 'all'].includes(mode)) {
    const headings = [...paper.querySelectorAll('h2,h3,h4')];
    let cursor = 0;
    for (const node of reportSchema.nodes) {
      const item = headings.find((e, i) => i >= cursor && e.textContent === node.title);
      if (!item) continue;
      cursor = headings.indexOf(item) + 1;
      if (!node.fields.length) continue;
      const nav = div('doc-edit no-print', node.fields.map(id => {
        const f = s.fields.find(o => o.id === id),
          b = jump(node.fields.length === 1 ? phrase('Upraviť odpoveď') : plainTitle(f), 'guide/' + id + '/document/' + mode, 'textlink',
            'edit');
        b.dataset.target = id;
        return b;
      }));
      item.after(nav);
      if (node.fields.includes(focus)) requestAnimationFrame(() => item.scrollIntoView({
        block: 'center'
      }));
    }
  } else if (['brief','plan','summary'].includes(mode)) {
    paper.append(div('actions no-print', jump(phrase('Upraviť odpovede'), 'topics', 'textlink', 'edit'), jump(phrase('Prejsť na úplné posúdenie'),
      'document/dpia', 'textlink', 'doc')));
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
      return div('guided-box', h('strong', {}, phrase('Krok ') + (i + 1)), div('flow-grid', cells),
        button(phrase('Odstrániť krok'), async () => {
          if (Object.values(row).some(Boolean) && !await confirmAction(phrase('Odstrániť krok?'), phrase('Ostatné kroky zostanú zachované.'),
              phrase('Odstrániť'))) return;
          details.flows.splice(i, 1);
          touch();
          paint();
        }, 'subtle danger'));
    }));
  };
  paint();
  return div('flow-list', para(t('flow.howTo',
    phrase('Pridajte kroky alebo opíšte celý postup nižšie vlastnými slovami. Neznáme údaje nechajte prázdne. Pri pokračovaní skontrolujete úlohu na ich doplnenie.')), 'hint'), box,
    button(phrase('Pridať krok toku údajov'), () => {
      if (details.flows.length >= LIMITS.rows) return ctx.notice(phrase('Dosiahli ste limit počtu krokov.'));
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
      t('flow.unrated', phrase('Riziká s chýbajúcim hodnotením · {count}'), { count }) :
      t('flow.unlinked', phrase('Opatrenia bez priradeného rizika · {count}'), { count });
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
  for (const x of issues.filter(x=>x.severity==='blocker').sort((a,b)=>Number(b.kind==='failed')-Number(a.kind==='failed')))
    add(say('Kritické upozornenie','Critical alert'),x.message,x.route);
  for (const x of issues.filter(x => x.path === 'decision.conflict' || x.path.endsWith('.high')))
    add(phrase('Vedenie a zodpovedná osoba'), x.message, x.route);
  for (const x of issues.filter(x=>x.severity==='review')) add(say('Skontrolujte záver','Review finding'),x.message,x.route);
  for (const gap of missing) add(t('flow.reviewTeam', phrase('Tím posúdenia')), gap.text, gap.route);
  for (const id of ['F25', 'F09', 'F27', 'F56']) {
    const a = p.fields[id];
    if (!complete(p, id) && (a.status || a.choices.length || a.text)) add(p.guide.tasks.find(t => t.field === id && !t.done)?.owner ||
      phrase('Zodpovedná osoba'), factsGap(p, id) || nameOf(id), 'guide/' + id + '/todo');
  }
  for (const x of issues.filter(x => /\.(conflict|protection|excluded)$/.test(x.path)))
    add(phrase('Tím posúdenia'), x.message, x.route);
  for (const task of p.guide.tasks.filter(t => !t.done)) add(task.owner || phrase('Určte kolegu'), task.question, 'todo/task/' + task.id);
  for (const [i, c] of p.controls.entries())
    if (c.critical === 'yes' && c.validation !== 'pass')
      add(c.owner || 'IT', phrase('Overte opatrenie „') + recordName(c, s) + phrase('“.'), 'controls/' + i + '/validation');
  for (const id of order.filter(id => questions[id] && !complete(p, id))) add(phrase('Tím posúdenia'), nameOf(id), 'guide/' + id + '/todo');
  for (const issue of issues) add(phrase('Odborné posúdenie'), issue.message, issue.route);
  if (!candidates.length) return null;
  const first = candidates.slice(0, 3);
  const otherGaps = missing.filter(gap => !first.some(x => x.route === gap.route && x.text === gap.text));
  return div('priorities', h('h2', {}, phrase('Čím začať')), para(phrase('Odporúčané poradie. Všetky otvorené body nájdete nižšie.'), 'hint'),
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
