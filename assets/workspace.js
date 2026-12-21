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
  dateSK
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

const contextLabels = {
  F02: 'Dohody a zodpovednosti dodávateľov',
  F09: 'Ako posúdiť potrebu DPIA',
  F20: 'Tok a životnosť údajov',
  F33: 'Kto v skutočnosti rozhoduje',
  F44: 'Ako zvoliť stupne rizika',
  F56: 'Kedy treba konzultovať s úradom'
};
export const cleanTitle = s => s.replace(/^(K\d\d|INFO-01|SYN-M1) /, '').replace('Screening', 'Posúdenie');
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

  function fill() {
    const q = search.value.trim().toLocaleLowerCase('sk');
    box.replaceChildren();
    const entries = expert ? s.nodes.filter(n => n.fields.length).map(n => ({
      ids: n.fields,
      name: n.title,
      node: n.id
    })) : topics;
    entries.forEach((topic, i) => {
      const ids = topic.ids.filter(id => !q || [id, topic.name, nameOf(id), questions[id]?.[1], s.fields.find(f => f.id === id)?.title]
        .join(' ').toLocaleLowerCase('sk').includes(q));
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
        .length) : null), entries);
      details.open = !!q || where === topic;
      box.append(details);
    });
    const sheets = s.worksheets.filter(w => (w.title + ' ' + w.id).toLocaleLowerCase('sk').includes(q));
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
  F14: 'Zmenil sa účel. Preverte použitý právny základ, rozsah údajov, alternatívy, riziká a rozhodnutie.',
  F19: 'Zmenil sa postup agenta. Preverte oprávnenia, kontrolu príjemcu, riziká, skúšky a rozhodnutie.',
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
        previous: before,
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
    ['result', 'Akú úlohu má agent splniť?', 'napr. navrhnúť odpoveď', ['pripraviť návrh odpovede na reklamáciu',
      'vyhľadať informácie v interných dokumentoch', 'rozdeliť prijaté požiadavky podľa témy'
    ]],
    ['people', 'Pre koho je výsledok určený?', 'napr. pracovníkov podpory', ['pracovníkov podpory', 'zákazníkov e-shopu',
    'zamestnancov']],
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
export async function makeTask(ctx, id = '', question = '') {
  const {
    p,
    changed,
    render
  } = ctx;
  const obj = {
    question: question || nameOf(id),
    owner: '',
    due: ''
  };
  if (!id && !question) obj.question = '';
  const old = id && p.guide?.tasks.find(t => t.field === id && !t.done);
  if (old) Object.assign(obj, old);
  const body = div('', para('Úloha zostane v tomto prehliadači. Nič sa automaticky neodosiela.', 'hint'), field('Čo treba zistiť?', obj,
    'question', () => {}, {
      rows: 3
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
  const ok = await modal('Pridať na overenie', body, finish => [button('Zrušiť', () => finish(false)), button('Uložiť úlohu', () => {
    if (!obj.question.trim()) {
      body.querySelector('textarea').focus();
      return
    }
    finish(true)
  }, 'primary')]);
  if (!ok) return;
  const t = upsertTask(p, id, obj.question);
  Object.assign(t, obj);
  if (id) p.fields[id].status = 'working';
  changed();
  if (!id) render();
  return t;
}
const examples = {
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
  const after = ret === 'document' ? 'document/' + (Object.hasOwn(reportNames, sub) ? sub : 'full') + '/' + id : ret === 'todo' ? 'todo' :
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
  const side = div('question-side', stepbar, div('question-block', para('Otázka ' + (idx + 1) + ' z ' + topic.ids.length, 'kicker'),
    heading, para(questions[id][1], 'lead'), fieldMain));

  function paint() {
    const copy = fieldText(p, f),
      gap = fieldGap(p, id),
      chosen = selection(f, a);
    const related = checks(p).filter(x => x.route === 'guide/' + id);
    const task = g.tasks.find(t => !t.done && t.field === id);
    preview.replaceChildren(div('paper-label', icon('doc'), 'Ako to bude v DPIA'), h('h2', {}, plainTitle(f)),
      ...(copy ? [para(copy, 'prose')] : [para('Tu sa z vašich odpovedí začne skladať text posúdenia.', 'paper-empty')]),
      ...(chosen.length ? [div('paper-picks', h('b', {}, 'Vybrané možnosti'), para(chosen.join(' · ')))] : []),
      ...(related.length ? [callout(related[0].message, true)] : task ? [callout('Čaká na overenie' + (task.owner ? ' · ' + task.owner :
        ''), true)] : gap && copy ? [callout(gap, true)] : []),
      jump('Pozrieť dokument', 'document/full/' + id, 'textlink', 'eye'));
    status.textContent = na ? 'Netýka sa nás' : task ? 'Na overenie' : complete(p, id) ? 'Odpoveď zaznamenaná' : copy || chosen.length ?
      'Rozpracované' : '';
  }

  function refresh() {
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
      'F22-01': 'Čo má agent povolené?',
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
  const text = field(id === 'F14' ? 'Súvislý opis alebo ďalšie účely' : id === 'F19' ? 'Ako postupuje agent od zadania po výsledok?' :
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
  if (!na) {
    if (id === 'F14') {
      const build = guidePurpose(ctx, refresh);
      const detail = fold('Vlastný opis alebo ďalší účel', text);
      if (a.text) detail.open = true;
      fieldMain.append(build, detail, fold('Vybrať oblasť činnosti', options));
    } else if (id === 'F19') {
      const process = fold('Postup od zadania po výsledok', text, options);
      process.open = !!a.text || !!a.choices.length || g.send === 'none';
      const sender = sendPart(ctx, refresh);
      sender.addEventListener('change', e => {
        if (e.target.value === 'none') process.open = true
      });
      fieldMain.append(sender, process);
    } else {
      const related = relatedText(ctx, id);
      if (related) fieldMain.append(related);
      if (examples[id]) fieldMain.append(fold('Ako môže vyzerať odpoveď?', para(examples[id]), para(
        'Fiktívny príklad. Do posúdenia sa neprenesie.', 'hint')));
      fieldMain.append(para(id === 'F13' ?
          'Vyberte skupinu ľudí a konkrétne údaje. Pri viacerých skupinách doplňte, ktoré údaje patria ku ktorej.' : id === 'F16' ?
          'Môžete vybrať viac činností alebo opísať vlastnú.' :
          'Možnosti slúžia ako pomôcka. Vyberte, čo platí, a doplňte podrobnosti. Môžete napísať aj iba vlastnú odpoveď.', 'hint'),
        options, text);
    }
  } else {
    fieldMain.append(callout('Otázka je označená ako nepoužiteľná. Odôvodnenie sa zobrazí aj v dokumente.'), reason);
  }
  const extra = fold('Odôvodnenie a podklady', na ? null : reason, refs, relatedRecords(ctx, id, refresh), evidencePicker(ctx, id,
  refresh));
  fieldMain.append(extra, shortcuts, fold('Prečo sa pýtame?', para(extraHelp[id] || f.question.replace(/\*+/g, '')), para(
      'Toto je zjednodušená otázka autorov aplikácie. V odbornom znení nájdete úplný rozsah a odkazy na zdroje.', 'hint'),
    sourceDetails('Odborné znenie a citácie', f.markdown, f.source.split('#')[0]), jump('Otvoriť zdroj', '' + sourceRoute(f.source),
      'textlink', 'guide')));

  function advance() {
    if (ret !== 'document' && ret !== 'todo') g.last = order[index + 1] || id;
    changed();
    location.hash = after;
  }
  const next = action(ret === 'document' ? 'Späť do dokumentu' : ret === 'todo' ? 'Späť na overenie' : 'Pokračovať', () => {
    if (!na && id === 'F19' && g.send === 'unknown') {
      upsertTask(p, id, 'Kto má právo odosielať správy a ako je to nastavené?');
      a.status = 'working';
      advance();
      return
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
    if (!na && (a.choices.length || a.text || a.reason || fieldText(p, f) || id === 'F19' && g.send)) {
      if (!await confirmAction('Nahradiť odpoveď odôvodnením?', 'Text a výbery k tejto otázke sa vymažú. Zdrojové odkazy zostanú.',
          'Nahradiť odpoveď')) return;
      a.text = '';
      a.choices = [];
      a.reason = '';
      if (id === 'F14')
        for (const k in g.purpose) g.purpose[k] = '';
      if (id === 'F19') Object.assign(g, {
        send: '',
        checks: [],
        detail: '',
        recipient: ''
      });
    }
    a.status = na ? 'working' : 'na';
    g.last = id;
    watcher();
    render();
    document.querySelector('[data-answer="text"],.answer-form textarea')?.focus();
  }, 'subtle');
  const later = button('Zatiaľ neviem', async () => {
    if (await makeTask(ctx, id, questions[id][0])) advance()
  }, 'subtle');
  const atNext = advance;
  fieldMain.append(error, div('decision-row', na ? null : later, naButton, button('Preskočiť', atNext, 'subtle')), div('actions next-row',
    index ? jump('Späť', dest(order[index - 1]), 'textlink', 'back') : null, status, next));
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
  if (['F46', 'F47', 'F48', 'F49', 'F50'].includes(id) && (p.risks.length || p.controls.length)) {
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
export function tasksView(ctx) {
  const {
    p,
    s,
    changed,
    render,
    notice,
    guarded
  } = ctx, g = attachGuide(p);
  const issues = checkProject(p, s),
    flags = issues.filter(x => x.path.endsWith('.conflict') || x.path.endsWith('.high') || x.path.endsWith('.protection') || x.path
      .endsWith('.excluded'));
  const view = div('narrow', div('title-row', head('Na overenie',
    'Zistite, čo ešte potrebujete od kolegov a ktoré odpovede si vyžadujú kontrolu.'), action('Pridať úlohu', guarded(() => makeTask(
    ctx)), 'primary', 'add')));
  const pending = g.tasks.filter(t => !t.done);
  const alerts = g.changes.filter(x => !x.resolution.trim());
  if (flags.length) view.append(h('h2', {}, 'Skontrolujte súvislosti'), flags.map(x => callout(div('', para(x.message), jump('Preveriť', x
    .route)), true)).reduce((a, b) => {
    a.append(b);
    return a
  }, div('stack')));
  for (const x of alerts) {
    const obj = {
      resolution: ''
    };
    view.append(div('sheet', para('Zmena v posúdení · ' + dateSK(x.date), 'kicker'), h('h3', {}, x.message),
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
      div('actions', t.field ? jump('Doplniť odpoveď', 'guide/' + t.field + '/todo', 'link-button soft', 'edit') : null,
        action('Kopírovať otázku', guarded(async () => {
          await navigator.clipboard.writeText(t.question);
          notice('Otázka je v schránke.')
        }), 'quiet', 'copy'),
        button(t.done ? 'Znovu otvoriť' : 'Označiť ako vybavené', () => {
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
      if (rec) return jump(recordName(rec, s), type + '/' + p[type].indexOf(rec), 'index-link', 'edit');
      const item = [...s.worksheets, ...s.risks, ...s.gates].find(x => x.id === id);
      return jump(item ? cleanTitle(item.title) : 'Overiť prepojenia', type === 'dispositions' ? 'risks/catalog/' + id : type + '/' +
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
      download(exportMarkdown(p, s, mode), 'dpia-' + mode + '.md', 'text/markdown;charset=utf-8')
    }), 'soft', 'download'),
    action('Záloha JSON', guarded(backup), 'soft', 'download'));
  const paper = h('article', {
    id: 'print-document',
    class: 'print-preview'
  }, md(text));
  if (mode === 'all') {
    for (const heading of paper.querySelectorAll('h2'))
      if ([s.nodes[0].title, 'Auditná príloha'].includes(heading.textContent)) heading.classList.add('page-break');
  }
  const intro = head('Dokument', 'Vyberte, čo chcete čítať, vytlačiť alebo stiahnuť. Na neskoršie úpravy si uložte ešte aj zálohu JSON.');
  const report = div('doc-view', div('no-print', intro, modes, toolbar, para('Vybraný rozsah · ' + reportNames[mode] +
      '. Externé dôkazové súbory nie sú súčasťou exportu.', 'hint')), paper,
    div('actions no-print', jump('Na overenie', 'todo', 'link-button'), action('Zálohovať všetky DPIA', guarded(backupAll), 'quiet',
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
