import { createProject, createRisk, createControl, createEvidence, serializeBackup, serializeRecovery, createBackupBatches, validateBackup, prepareImport, validateProject, exportMarkdown, checkProject, uid, LIMITS, MAX_BACKUP_BYTES } from './model.js';
import { openStore, ConflictError } from './db.js';
import { configureSources } from './markdown.js';
import { answerStates, riskFields, riskEnums, controlFields, controlEnums, evidenceFields, evidenceEnums, evidenceClasses, gateFields, gateEnums, decisionFields, decisionEnums, yesNo } from './definitions.js';
import { h, button, link, md, sourceDetails, field, askName, confirmAction, modal, download } from './ui.js';
import { initializePWA, onOfflineStatus, refreshOfflineStatus, activateUpdate, installApp } from './pwa.js';
const content = document.querySelector('#content'),
  nav = document.querySelector('#navigation');
let schema,
  store,
  projects = [],
  incompatible = [],
  active = null,
  dirty = 0,
  saved = 0,
  saveProblem = null,
  saving = null,
  timer = null,
  renderVersion = 0,
  openRecord = '',
  offlineStatus = null,
  printVisible = false;
const defaultRoute = 'projects';
const projectRoutes = [['overview', 'Prehľad DPIA'], ['fields/0.1', 'Otázky F01–F57'], ['worksheets/k01', 'Karty a prílohy 09'], ['risks', 'Riziká a scenáre'], ['controls', 'Opatrenia a skúšky'], ['evidence', 'Register EVID'], ['gates', 'Podmienky a rozhodnutie'], ['review', 'Kontrola podkladov'], ['export', 'Export a zálohy']];
function notice(text) {
  const el = document.querySelector('#notice');
  el.hidden = !text;
  el.textContent = text;
}
function route() {
  try {
    return decodeURI(location.hash.slice(1) || defaultRoute);
  } catch {
    return defaultRoute;
  }
}
function navigation() {
  nav.replaceChildren(link('Moje DPIA', 'projects', 'nav-link'));
  if (active) {
    nav.append(h('div', {
      class: 'nav-divider'
    }), h('div', {
      class: 'nav-project-label'
    }, 'Otvorená DPIA'));
    for (const [r, label] of projectRoutes) nav.append(link(label, r, 'nav-link'));
  }
  nav.append(h('div', {
    class: 'nav-divider'
  }), link('Podklady a zdroje', 'library', 'nav-link'));
  const now = route().split('/')[0];
  for (const a of nav.querySelectorAll('a')) if (a.hash.slice(1).split('/')[0] === now) a.setAttribute('aria-current', 'page');
}
function savedState() {
  const el = document.querySelector('#save-state');
  el.textContent = !active ? 'Vyberte DPIA' : saveProblem ? 'Chyba uloženia — návrh v pamäti' : saving ? 'Ukladám…' : dirty > saved ? 'Čaká na uloženie' : 'Uložené v tomto prehliadači';
  document.querySelector('#current-project').textContent = active ? active.name : 'AgentDPIA';
  const error = document.querySelector('#save-error');
  error.hidden = !saveProblem;
  if (saveProblem) {
    error.replaceChildren(h('p', {}, saveProblem.message || String(saveProblem)), h('p', {}, 'Nezatvárajte túto kartu pred exportom návrhu. Váš rozpracovaný obsah zostáva v pamäti tejto karty.'), h('div', {
      class: 'actions'
    }, button('Exportovať neuložený návrh', () => backupDraft()), button('Načítať uloženú kópiu', () => reloadSaved()), button('Uložiť návrh ako novú kópiu', () => rescueCopy()), button('Skúsiť uložiť znova', () => {
      saveProblem = null;
      flush().catch(() => {});
    })));
  }
}
function changed() {
  dirty++;
  savedState();
  clearTimeout(timer);
  if (!saveProblem) timer = setTimeout(() => flush().catch(() => {}), 450);
}
async function flush() {
  clearTimeout(timer);
  if (!active || dirty === saved) return;
  if (saveProblem) throw saveProblem;
  if (saving) return saving;
  // Defer work until after assigning the promise: even a synchronous storage
  // failure must clear `saving`, so the user's next retry can make progress.
  saving = Promise.resolve().then(async () => {
    if (!store) store = await openStore(undefined, schema);
    while (saved < dirty) {
      const version = dirty;
      const snapshot = structuredClone(active);
      validateProject(snapshot, schema);
      const persisted = await store.save(snapshot, active.revision);
      active.revision = persisted.revision;
      active.updatedAt = persisted.updatedAt;
      saved = version;
      const index = projects.findIndex(p => p.id === active.id);
      if (index >= 0) projects[index] = persisted;else projects.push(persisted);
    }
  }).catch(error => {
    saveProblem = error;
    throw error;
  }).finally(() => {
    saving = null;
    savedState();
  });
  savedState();
  return saving;
}
async function backupDraft() {
  if (!active) return;
  try {
    const text = serializeBackup([active], schema);
    download(text, 'dpia-neulozeny-navrh.json');
    notice('Exportovaná bola štandardná obnoviteľná záloha aktuálneho návrhu z pamäte. Obsah externých dôkazov nie je súčasťou JSON.');
  } catch (error) {
    await modal(error.name === 'ProjectBudgetError' ? 'Surová obnova nadlimitného návrhu' : 'Surová obnova nekompatibilného návrhu', h('div', {}, h('p', {}, error.message), note('Tento obsah aktuálny importer nevie prijať ako štandardnú zálohu. Raw recovery JSON zachová všetky pôvodné dáta bez orezania; vyžaduje pôvodnú aplikáciu alebo riadenú obnovu. Návrh v tejto karte ostáva nezmenený.', 'amber')), finish => [button('Zrušiť', () => finish(false)), button('Stiahnuť raw recovery JSON', () => {
      download(serializeRecovery([active], error.message), 'dpia-neulozeny-navrh-recovery.json');
      finish(true);
    }, 'primary')]);
  }
}
async function reloadSaved() {
  if (!active || !store) return;
  if (!(await confirmAction('Načítať uloženú kópiu?', 'Neuložený návrh v tejto karte sa nahradí uloženou verziou. Najprv ho môžete exportovať.', 'Načítať uloženú kópiu'))) return;
  const p = await store.get(active.id);
  if (!p) {
    notice('Táto DPIA bola v inej karte odstránená. Exportujte návrh alebo ho uložte ako novú kópiu.');
    return;
  }
  try {
    validateProject(p, schema);
  } catch (error) {
    await refreshProjects();
    notice(error.message);
    render();
    return;
  }
  active = p;
  dirty = 0;
  saved = 0;
  saveProblem = null;
  savedState();
  render();
}
async function rescueCopy() {
  if (!active || !store) return;
  try {
    if (projects.length + incompatible.length >= LIMITS.projects) throw Error('Limit je 100 lokálnych DPIA. Najprv zálohujte a odstráňte nepotrebné kópie.');
    const copy = structuredClone(active);
    copy.id = uid();
    copy.name = (copy.name + ' (zachránený návrh)').slice(0, 200);
    copy.revision = 0;
    copy.createdAt = new Date().toISOString();
    validateProject(copy, schema);
    const persisted = await store.save(copy, 0);
    active = persisted;
    await refreshProjects();
    dirty = saved = 0;
    saveProblem = null;
    savedState();
    render();
    notice('Návrh bol uložený ako nová kópia; stará DPIA ostáva samostatná.');
  } catch (error) {
    notice(error.message);
  }
}
function guarded(fn) {
  return async () => {
    try {
      await fn();
    } catch (error) {
      notice(error.message || String(error));
    }
  };
}
function note(text, type = '') {
  return h('div', {
    class: 'note ' + type
  }, h('p', {}, text));
}
function sectionHeading(title, description) {
  return h('div', {}, h('h1', {}, title), description ? h('p', {
    class: 'lead'
  }, description) : null);
}
const originPath = 'dpia-agenticka-ai/';
function sourceRoute(source) {
  const [path, anchor] = source.split('#');
  return 'library/' + encodeURIComponent(path) + (anchor ? '/' + encodeURIComponent(anchor) : '');
}
function genericFields(record, defs, enums, change = changed) {
  return h('div', {
    class: 'record-grid'
  }, Object.entries(defs).map(([key, label]) => {
    const el = field(label, record, key, change, {
      options: enums[key],
      small: ['code', 'owner', 'verifier', 'date', 'phase', 'deadline', 'authority', 'actor', 'validUntil', 'version'].includes(key)
    });
    if (['description', 'cause', 'harm', 'reason', 'scope', 'inherentReason', 'residualReason', 'criticalReason', 'results', 'limits', 'criterion', 'condition', 'conditions'].includes(key)) el.classList.add('wide');
    return el;
  }));
}
async function setActive(p) {
  validateProject(p, schema);
  try {
    await flush();
  } catch {
    notice('Najprv zachráňte neuložený návrh v otvorenej DPIA.');
    return false;
  }
  active = structuredClone(p);
  dirty = saved = 0;
  saveProblem = null;
  printVisible = false;
  savedState();
  location.hash = 'overview';
  render();
  return true;
}
async function newProject() {
  const name = await askName('Vytvoriť prázdnu DPIA', '', 'Vytvoriť prázdnu DPIA');
  if (!name) return;
  try {
    await flush();
  } catch {
    notice('Otvorený návrh ešte nie je uložený. Exportujte ho alebo ho zachráňte ako novú kópiu.');
    return;
  }
  if (projects.length + incompatible.length >= LIMITS.projects) {
    notice('Limit je 100 lokálnych DPIA. Pred ďalšou najprv zálohujte a odstráňte nepotrebné kópie.');
    return;
  }
  active = createProject(schema, name);
  dirty = 1;
  saved = 0;
  saveProblem = null;
  location.hash = 'overview';
  render();
  flush().catch(() => {});
}
function importInput() {
  return h('label', {
    class: 'file-label'
  }, 'Importovať JSON zálohu', h('input', {
    id: 'import-file',
    type: 'file',
    accept: '.json,application/json',
    onchange: guarded(async () => {
      const input = document.querySelector('#import-file'),
        file = input.files[0];
      if (!file) return;
      try {
        if (file.size > MAX_BACKUP_BYTES) throw Error('Súbor prekračuje limit 20 MiB. Nič sa neimportovalo.');
        const backup = validateBackup(await file.text(), schema);
        if (projects.length + incompatible.length + backup.projects.length > LIMITS.projects) throw Error('Po importe by bol prekročený limit 100 DPIA. Nič sa neimportovalo.');
        const ok = await modal('Overená záloha: ' + backup.projects.length + ' DPIA', h('div', {}, h('p', {}, 'Import vytvorí nové kópie. Existujúce DPIA neprepíše. Záloha obsahuje iba metadata dôkazov, nie ich prílohy.'), h('ul', {}, backup.projects.map(p => h('li', {}, p.name)))), finish => [button('Zrušiť', () => finish(false)), button('Importovať ' + backup.projects.length + ' kópií', () => finish(true), 'primary')]);
        if (!ok) return;
        if (!store) throw Error('Úložisko nie je dostupné. Import nebol zapísaný.');
        const copies = prepareImport(backup.projects, schema);
        await store.insertMany(copies);
        await refreshProjects();
        notice('Importované nové kópie: ' + copies.length + '.');
        render();
      } finally {
        input.value = '';
      }
    })
  }));
}
async function refreshProjects() {
  const records = await store.list();
  projects = [];
  incompatible = [];
  for (const project of records) {
    try {
      validateProject(project, schema);
      projects.push(project);
    } catch (error) {
      incompatible.push({
        project,
        reason: error.message
      });
    }
  }
}
function recoveryPanel() {
  if (!incompatible.length) return null;
  return h('section', {
    id: 'incompatible-projects',
    class: 'minor-section'
  }, h('h2', {}, 'Pôvodné dáta vyžadujú riadenú obnovu'), note('Tieto lokálne záznamy majú nekompatibilné podklady alebo presahujú rozpočet obnoviteľnej zálohy. Ostávajú nezmenené v úložisku. Export zachová surové pôvodné dáta; nejde o importovateľnú zálohu tejto verzie. Použite pôvodnú verziu aplikácie alebo riadenú migráciu.', 'amber'), incompatible.map(item => h('article', {
    class: 'project-card'
  }, h('h3', {}, String(item.project.name || 'Pôvodná DPIA')), h('p', {}, item.reason), button('Exportovať pôvodné dáta bez reinterpretácie', () => download(serializeRecovery([item.project], item.reason), 'dpia-povodne-data-recovery.json')))));
}
function projectsView() {
  const list = [...projects];
  if (active && dirty > saved && !list.some(p => p.id === active.id)) list.unshift(active);
  const view = h('div', {}, h('div', {
    class: 'title-row'
  }, sectionHeading('Moje DPIA', 'DPIA uložené v tomto prehliadači. Každá začína prázdna; podklady a pomôcky si vyberáte podľa svojej operácie.'), button('Vytvoriť DPIA', guarded(newProject), 'primary')));
  if (!list.length) view.append(h('div', {
    class: 'empty-state'
  }, h('h2', {}, 'Vytvorte prvú DPIA'), h('p', {}, 'Zadajte vlastný názov DPIA. Otázky, riziká, opatrenia aj právne výsledky ostanú bez odpovedí.'), button('Vytvoriť prvú DPIA', guarded(newProject), 'primary')));else view.append(h('div', {
    class: 'project-list'
  }, list.map(p => h('article', {
    class: 'project-card'
  }, h('h2', {}, p.name), h('div', {
    class: 'meta'
  }, 'Posledné uloženie ' + new Date(p.updatedAt).toLocaleString('sk-SK') + ' · Revízia ' + p.revision), h('div', {
    class: 'actions'
  }, button('Otvoriť DPIA', guarded(() => setActive(p)), 'primary'), button('Premenovať', guarded(async () => {
    if (active?.id !== p.id && !(await setActive(p))) return;
    const name = await askName('Premenovať DPIA', p.name, 'Premenovať');
    if (name) {
      active.name = name;
      changed();
      await flush();
      render();
    }
  })), button('Duplikovať', guarded(async () => {
    await flush();
    if (projects.length + incompatible.length >= LIMITS.projects) throw Error('Limit je 100 lokálnych DPIA.');
    const original = active?.id === p.id ? active : p;
    const name = await askName('Duplikovať DPIA', (original.name + ' (kópia)').slice(0, 200), 'Vytvoriť kópiu');
    if (!name) return;
    const copy = structuredClone(original);
    copy.id = uid();
    copy.name = name;
    copy.revision = 0;
    copy.createdAt = new Date().toISOString();
    if (!store) throw Error('Úložisko nie je dostupné.');
    validateProject(copy, schema);
    await store.save(copy, 0);
    await refreshProjects();
    render();
    notice('Vytvorená samostatná lokálna kópia.');
  })), button('Vymazať', guarded(async () => {
    if (!(await confirmAction('Vymazať túto DPIA?', `DPIA „${p.name}“ sa odstráni z tohto prehliadača. Pred odstránením si môžete vytvoriť JSON zálohu.`, 'Vymazať DPIA'))) return;
    if (active?.id === p.id) await flush();
    if (!store) throw Error('Úložisko nie je dostupné.');
    await store.delete(p.id, active?.id === p.id ? active.revision : p.revision);
    if (active?.id === p.id) {
      active = null;
      dirty = saved = 0;
      saveProblem = null;
    }
    await refreshProjects();
    render();
  }), 'danger'))))));
  const recovery = recoveryPanel();
  if (recovery) view.append(recovery);
  view.append(note('DPIA sa neodosielajú na server a nie sú šifrované. Úložisko prehliadača nie je automatická záloha. Pravidelne exportujte JSON a chráňte prístup k svojmu profilu.'), h('section', {
    class: 'minor-section'
  }, h('h2', {}, 'Obnoviť vlastnú zálohu'), h('p', {}, 'Najprv sa overí celý súbor. Až potom sa všetky nové kópie zapíšu jednou transakciou. Limit: 20 MiB a 100 DPIA.'), importInput()));
  return view;
}
function overviewView() {
  const complete = schema.fields.filter(f => {
    const a = active.fields[f.id];
    return a.status === 'na' ? a.reason.trim() : a.status === 'answered' && (a.choices.length || a.text.trim());
  }).length;
  const issues = checkProject(active, schema);
  return h('div', {}, sectionHeading(active.name, 'Záznamy vašej DPIA. Jedno miesto pre odpovede, podklady, riziká a faktické rozhodnutie prevádzkovateľa.'), h('div', {
    class: 'mini-grid'
  }, h('article', {}, h('strong', {}, `${complete}/57`), h('span', {}, 'otázok so zaznamenanou odpoveďou')), h('article', {}, h('strong', {}, active.risks.length), h('span', {}, 'výslovne pridaných miestnych scenárov')), h('article', {}, h('strong', {}, issues.length), h('span', {}, 'medzier pri kontrole podkladov'))), note('Počet vyplnených položiek vyjadruje prácu na dokumente. Nevyjadruje percento súladu s GDPR, právnu správnosť ani povolenie začať spracúvanie.'), h('div', {
    class: 'actions'
  }, link('Začať otázkami F01–F57', 'fields/0.1', 'link-button primary'), link('Pozrieť postup a prílohy', 'worksheets/postup', 'link-button'), link('Skontrolovať podklady', 'review', 'link-button')), h('h2', {}, 'Postup vypracovania DPIA'), h('ol', {
    class: 'privacy-list'
  }, h('li', {}, 'Určite operáciu, účely a fázy. Zaznamenajte skutky vo F01–F57 a príslušných kartách K01–K09.'), h('li', {}, 'Posúďte relevantnosť referenčných rizík. Miestne scenáre, opatrenia a skúšky pridávajte výslovne.'), h('li', {}, 'Priraďte skutočné podklady a ich limity. Zavedenie opatrenia a výsledok validácie veďte oddelene.'), h('li', {}, 'Uzavrite medzery pre konkrétnu fázu a zaznamenajte rozhodnutie oprávneného prevádzkovateľa. DPO radí a monitoruje.')), h('p', {
    class: 'source-foot'
  }, 'Zdrojový stav podkladov: 2.12.2026. SYN možnosti sú pomôcky na vlastné posúdenie, nie tvrdenia o firme.'), link('Čítať metodické podklady', 'library', 'link-button'));
}
function editorTools(selected) {
  const selector = h('select', {
    'aria-label': 'Sekcia DPIA',
    onchange: () => {
      location.hash = 'fields/' + selector.value;
    }
  }, schema.nodes.map(n => h('option', {
    value: n.id
  }, n.title)));
  selector.value = selected;
  const jump = h('select', {
    'aria-label': 'Prejsť na otázku',
    onchange: () => {
      const f = schema.fields.find(f => f.id === jump.value);
      if (f) {
        location.hash = 'fields/' + f.nodeId;
        setTimeout(() => document.querySelector('#field-' + f.id)?.scrollIntoView({
          block: 'start'
        }), 50);
      }
    }
  }, h('option', {
    value: ''
  }, 'Vyberte F-ID'), schema.fields.map(f => h('option', {
    value: f.id
  }, f.id + ' — ' + f.title)));
  return h('div', {
    class: 'section-tools'
  }, h('label', {}, 'Sekcia DPIA', selector), h('label', {}, 'Prejsť na otázku', jump));
}
function fieldCard(f) {
  const a = active.fields[f.id];
  const choices = h('fieldset', {
    class: 'options-box'
  }, h('legend', {}, 'Voliteľné pomôcky SYN'), h('p', {
    class: 'hint'
  }, 'Vyberte žiadnu, jednu alebo viac možností. Voľby možno kombinovať s vlastným textom. Sú to nevýlučné príklady; nič nepredpokladajú o vašej organizácii.'), h('div', {
    class: 'options-grid'
  }, f.options.map(o => {
    const checkbox = h('input', {
      type: 'checkbox',
      value: o.id,
      checked: a.choices.includes(o.id),
      onchange: () => {
        a.choices = checkbox.checked ? [...a.choices, o.id] : a.choices.filter(id => id !== o.id);
        changed();
      }
    });
    return h('label', {
      class: 'check-label'
    }, checkbox, h('span', {}, o.label));
  })));
  const card = h('section', {
    class: 'field-card',
    id: 'field-' + f.id
  }, h('div', {
    class: 'field-title'
  }, h('span', {
    class: 'field-id'
  }, f.id), h('h2', {}, f.title)), h('div', {
    class: 'question'
  }, md(f.question, f.source.split('#')[0])), choices);
  if (['F09', 'F24', 'F25', 'F26', 'F27', 'F33', 'F34', 'F35', 'F36', 'F55', 'F56', 'F57'].includes(f.id)) card.append(note('Zvolená možnosť sama nepotvrdzuje právny základ, výnimku alebo povolenie. Pre každý účel a relevantnú operáciu doložte všetky podmienky, skutkové dôvody a zdroje.', 'amber'));
  card.append(field('Vlastná odpoveď', a, 'text', changed, {
    rows: 5,
    attrs: {
      'data-answer': 'text'
    }
  }), h('div', {
    class: 'compact-row'
  }, field('Stav záznamu', a, 'status', changed, {
    options: answerStates,
    attrs: {
      'data-answer': 'status'
    }
  }), field('Vlastné väzby F / K / R / C / T / G / EVID', a, 'refs', changed, {
    small: true,
    attrs: {
      'data-answer': 'refs'
    }
  })), field('Odôvodnenie a prípadný dôvod N/A', a, 'reason', changed, {
    attrs: {
      'data-answer': 'reason'
    }
  }), sourceDetails('Celé pôvodné pokyny, informačné tabuľky a REF', f.markdown, f.source.split('#')[0]), h('p', {
    class: 'source-foot'
  }, 'Zdroj: ' + f.source + ' · ' + f.dt.join(', ') + ' · ', link('Otvoriť v čítačke', sourceRoute(f.source))));
  return card;
}
function fieldsView(id = '0.1') {
  const node = schema.nodes.find(n => n.id === id) || schema.nodes[1];
  const view = h('div', {
    class: 'editor'
  }, editorTools(node.id), sectionHeading(node.title));
  if (!node.fields.length) {
    const next = schema.nodes.filter(n => n.id.startsWith(node.id + '.'));
    view.append(h('p', {}, 'Vyberte pôvodnú podsekciu. Označenie aj poradie vychádzajú zo zdrojového formulára.'), h('ul', {
      class: 'section-index'
    }, next.map(n => h('li', {
      class: 'level-' + n.level
    }, link(n.title, 'fields/' + n.id)))));
  } else for (const id of node.fields) view.append(fieldCard(schema.fields.find(f => f.id === id)));
  const index = schema.nodes.indexOf(node);
  view.append(h('nav', {
    class: 'prev-next',
    'aria-label': 'Susedné sekcie'
  }, index > 0 ? link('Predchádzajúca sekcia', 'fields/' + schema.nodes[index - 1].id) : h('span'), index < schema.nodes.length - 1 ? link('Ďalšia sekcia', 'fields/' + schema.nodes[index + 1].id) : link('Podmienky a rozhodnutie', 'gates')));
  return view;
}
function worksheetsView(id = 'k01') {
  const w = schema.worksheets.find(w => w.id === id) || schema.worksheets[0],
    a = active.worksheets[w.id];
  const picker = h('select', {
    'aria-label': 'Karta alebo príloha',
    onchange: () => {
      location.hash = 'worksheets/' + picker.value;
    }
  }, schema.worksheets.map(w => h('option', {
    value: w.id
  }, w.title)));
  picker.value = w.id;
  const view = h('div', {
    class: 'editor'
  }, sectionHeading('Karty a prílohy 09', 'Vyplniteľné karty, informačný protokol, varianty, dôkazové triedy a prijatá metóda. N/A vždy potrebuje odôvodnenie.'), h('label', {
    class: 'field'
  }, 'Karta alebo príloha', picker), h('h2', {}, w.title), sourceDetails('Celý pôvodný kontext, podmienky a zdroje', w.markdown, w.source.split('#')[0]), h('div', {
    class: 'compact-row'
  }, field('Stav karty', a, 'status', changed, {
    options: answerStates
  }), field('Väzby a podklady / EVID', a, 'refs', changed, {
    small: true
  })), field('Odôvodnenie uplatniteľnosti alebo N/A', a, 'reason', changed));
  for (const p of w.prompts) {
    const parts = p.label.split(' | ');
    view.append(h('section', {
      class: 'subform'
    }, parts.length > 1 ? h('details', {
      class: 'prompt-context'
    }, h('summary', {}, 'Podmienky bodu: ' + parts[0]), h('p', {}, parts.slice(1).join(' | '))) : null, field(parts[0], a.prompts, p.id, changed, {
      rows: 3
    })));
  }
  for (const t of w.tables) {
    const holder = h('section', {
      class: 'subform'
    }, h('h3', {}, t.label), h('p', {
      class: 'hint'
    }, 'Pridajte vlastný riadok pre každú operáciu, účel alebo variant. Zdrojová tabuľka sa nepreberá ako odpoveď.'));
    a.tables[t.id].forEach((row, index) => holder.append(h('article', {
      class: 'table-record'
    }, h('h3', {}, 'Záznam ' + (index + 1)), h('div', {
      class: 'record-grid'
    }, t.headers.map((header, i) => field(header, row.values, i, changed))), h('div', {
      class: 'actions'
    }, button('Odstrániť tento riadok', guarded(async () => {
      if (await confirmAction('Odstrániť záznam?', 'Vyplnený riadok sa odstráni z tejto karty.', 'Odstrániť riadok')) {
        a.tables[t.id] = a.tables[t.id].filter(r => r.id !== row.id);
        changed();
        render();
      }
    }), 'danger')))));
    holder.append(button('Pridať prázdny riadok', () => {
      if (a.tables[t.id].length >= LIMITS.rows) {
        notice('Limit jednej tabuľky je 200 riadkov.');
        return;
      }
      a.tables[t.id].push({
        id: uid('w'),
        values: t.headers.map(() => '')
      });
      changed();
      render();
    }));
    view.append(holder);
  }
  view.append(field('Vlastný súhrn, záver, medzery a ďalší krok', a, 'text', changed, {
    rows: 5
  }), link('Pôvodná príloha 09 v čítačke', sourceRoute(w.source), 'link-button'));
  return view;
}
function localRecord(type, record, source) {
  const isRisk = type === 'risks',
    isControl = type === 'controls';
  const defs = isRisk ? riskFields : isControl ? controlFields : evidenceFields,
    enums = isRisk ? riskEnums : isControl ? controlEnums : evidenceEnums;
  const title = record.code || record.title || (isRisk ? 'Nový miestny scenár' : isControl ? 'Nové miestne opatrenie' : 'Nový podklad EVID');
  const body = h('div', {
    class: 'record-content'
  }, source ? note(`Referenčný podklad ${source.id}${source.testId ? ' / ' + source.testId : ''}: ${source.title}. Je to SYN hypotéza alebo návrh. Vaše odpovede sa nepreberajú z príkladu.`) : null);
  if (isRisk) body.append(note('Ujma nemusí už vzniknúť. Inherentný odhad uveďte s presnou počiatočnou baseline; skutočné zavedenie a validáciu doložte oddelene. Interná matica neurčuje zákonný prah čl. 36.', 'amber'), sourceDetails('Pôvodná riziková karta a jej povinný obsah', schema.sections09.find(s => s.id === 'rizikova-karta').markdown, originPath + '09-firemny-postup-a-prilohy.md'));
  if (isControl) body.append(note('Vyplňte kritérium, metódu, prípady a funkčné kontroly pred skúškou. Stav zavedenia sa vedie oddelene od výsledku validácie. Nevykonaná skúška nie je úspech.', 'amber'), sourceDetails('Celý opakovateľný protokol skúšky a hraníc', schema.sections09.find(s => s.id === 'test-protokol').markdown, originPath + '09-firemny-postup-a-prilohy.md'));
  body.append(genericFields(record, defs, enums));
  if (type === 'evidence') body.append(h('fieldset', {
    class: 'options-box'
  }, h('legend', {}, 'Dôkazové triedy SYN — možno kombinovať'), h('div', {
    class: 'options-grid'
  }, Object.entries(evidenceClasses).map(([id, label]) => {
    const c = h('input', {
      type: 'checkbox',
      checked: record.classes.includes(id),
      onchange: () => {
        record.classes = c.checked ? [...record.classes, id] : record.classes.filter(x => x !== id);
        changed();
      }
    });
    return h('label', {
      class: 'check-label'
    }, c, label);
  }))));
  if (source) body.append(sourceDetails('Celý referenčný podklad a REF', source.markdown, source.source.split('#')[0]));
  body.append(button('Odstrániť tento záznam', guarded(async () => {
    if (await confirmAction('Odstrániť záznam?', 'Záznam sa odstráni z tejto DPIA. Textové väzby v ostatných častiach skontrolujte samostatne.', 'Odstrániť záznam')) {
      active[type] = active[type].filter(r => r.id !== record.id);
      changed();
      render();
    }
  }), 'danger'));
  return h('details', {
    class: 'record-card',
    id: 'record-' + record.id,
    open: openRecord === record.id
  }, h('summary', {}, title), body);
}
function addRecord(type, sourceId = '') {
  if (active[type].length >= LIMITS.records) {
    notice('Limit registra je 500 záznamov.');
    return;
  }
  const r = type === 'risks' ? createRisk(sourceId) : type === 'controls' ? createControl(sourceId) : createEvidence();
  active[type].push(r);
  openRecord = r.id;
  changed();
  render();
  document.querySelector('#record-' + r.id)?.scrollIntoView({
    block: 'start'
  });
}
function risksView() {
  const view = h('div', {
    class: 'editor'
  }, sectionHeading('Riziká a scenáre', 'Najprv posúďte relevantnosť každej referenčnej hypotézy. Miestnu kartu pridajte len vtedy, keď ju chcete rozpracovať pre svoju operáciu.'), note('Katalóg R01–R24 je SYN: opisuje možnosti na overenie. Nie je dôkazom incidentu, rozšírenosti rizika ani automatickej nezákonnosti technológie.'), h('h2', {}, 'Miestne scenáre'), button('Pridať vlastný miestny scenár', () => addRecord('risks'), 'primary'));
  if (!active.risks.length) view.append(h('p', {
    class: 'hint'
  }, 'Zatiaľ nie je pridaný žiadny miestny scenár.'));
  for (const r of active.risks) view.append(localRecord('risks', r, schema.risks.find(s => s.id === r.sourceId)));
  view.append(h('h2', {}, 'Referenčný katalóg R01–R24'));
  for (const r of schema.risks) {
    const d = active.dispositions[r.id];
    view.append(h('details', {
      class: 'record-card'
    }, h('summary', {}, r.id + ' · ' + r.title), h('div', {
      class: 'record-content'
    }, h('p', {
      class: 'hint'
    }, 'Referenčný typ ' + r.type + '. Miestny typ vyberte podľa vlastného scenára.'), field('Relevantnosť ' + r.id, d, 'status', changed, {
      options: {
        '': 'Neposúdené',
        yes: 'Relevantné',
        no: 'Nerelevantné',
        uncertain: 'Neisté'
      }
    }), field('Skutkový dôvod relevantnosti / N/A / neistoty', d, 'reason', changed), button('Pridať miestny scenár z ' + r.id, () => addRecord('risks', r.id)), sourceDetails('Celá referenčná hypotéza a zdroje', r.markdown, r.source.split('#')[0]))));
  }
  view.append(link('Prijatá metóda a definície', 'worksheets/syn-m1', 'link-button'));
  return view;
}
function controlsView() {
  const view = h('div', {
    class: 'editor'
  }, sectionHeading('Opatrenia a skúšky', 'Vyberte primerané opatrenia a relevantné skúšky. Katalóg C01–C26 / T01–T26 je pomôcka; všetkých 26 nie je povinný balík pre každú operáciu.'), h('h2', {}, 'Miestne opatrenia a protokoly'), button('Pridať vlastné opatrenie a protokol', () => addRecord('controls'), 'primary'));
  if (!active.controls.length) view.append(h('p', {
    class: 'hint'
  }, 'Žiadne opatrenie ani výsledok testu nie sú vopred pridané.'));
  for (const c of active.controls) view.append(localRecord('controls', c, schema.controls.find(s => s.id === c.sourceId)));
  view.append(h('h2', {}, 'Referenčný katalóg C / T'));
  for (const c of schema.controls) view.append(h('details', {
    class: 'record-card'
  }, h('summary', {}, c.id + ' / ' + c.testId + ' · ' + c.title), h('div', {
    class: 'record-content'
  }, button('Vybrať ' + c.id + ' / ' + c.testId, () => addRecord('controls', c.id)), sourceDetails('Celé opatrenie, scenár skúšky a REF', c.markdown, c.source.split('#')[0]))));
  return view;
}
function evidenceView() {
  return h('div', {
    class: 'editor'
  }, sectionHeading('Register EVID', 'Jeden index podkladov a príloh pre túto DPIA. Uveďte, čo dôkaz naozaj pokrýva, kto ho overil a kde má limity.'), note('Táto aplikácia uchováva iba metadata a textové odkazy. Súbory dôkazov sa nepripájajú ani nenačítavajú. Ich obsah nie je súčasťou JSON zálohy ani exportu DPIA.', 'amber'), button('Pridať podklad EVID', () => addRecord('evidence'), 'primary'), active.evidence.length ? active.evidence.map(e => localRecord('evidence', e)) : h('p', {
    class: 'hint'
  }, 'Register je prázdny. Dostupný podklad sa nepovažuje automaticky za overený.'), sourceDetails('Pôvodný inventár a pravidlá registra', schema.sections09.find(s => s.id === 'evid-register').markdown, originPath + '09-firemny-postup-a-prilohy.md'), link('Dôkazové triedy a hranice viditeľnosti', 'worksheets/dokazy', 'link-button'));
}
function gatesView() {
  return h('div', {
    class: 'editor'
  }, sectionHeading('Podmienky a rozhodnutie', 'G01–G06 zaznamenávajú dôvody a podklady konkrétnej fázy. Aplikácia skontroluje prázdne položky a viditeľné medzery.'), note('Aplikácia neudeľuje povolenie štartu ani potvrdenie súladu.', 'amber'), h('p', {}, 'Právne a vecné podmienky uzatvára oprávnený prevádzkovateľ. DPO je poradná a monitorovacia rola. „Analýza dokončená“ ani podmienečné rozhodnutie neoprávňuje začať danú fázu.'), sourceDetails('Celé rozhodovacie pravidlo a rozlíšenie stavov', schema.sections09.find(s => s.id === 'rozhodnutie').markdown, originPath + '09-firemny-postup-a-prilohy.md'), schema.gates.map((g, i) => h('details', {
    class: 'record-card',
    open: i === 0
  }, h('summary', {}, g.id + ' · ' + g.title), h('div', {
    class: 'record-content'
  }, genericFields(active.gates[g.id], gateFields, gateEnums)))), h('section', {
    class: 'minor-section'
  }, h('h2', {}, 'Faktické rozhodnutie prevádzkovateľa'), h('p', {
    class: 'hint'
  }, 'Zapisujete skutočne prijaté rozhodnutie a právomoc jeho autora. Výber stavu v aplikácii rozhodnutie nevydáva.'), genericFields(active.decision, decisionFields, decisionEnums), h('div', {
    class: 'actions'
  }, link('Doplniť F55–F57', 'fields/6', 'link-button'), link('Kontrola podkladov', 'review', 'link-button'))));
}
function reviewView() {
  const issues = checkProject(active, schema);
  const grouped = new Map();
  for (const i of issues) {
    const group = i.route.split('/')[0];
    if (!grouped.has(group)) grouped.set(group, []);
    grouped.get(group).push(i);
  }
  return h('div', {
    class: 'editor'
  }, sectionHeading('Kontrola podkladov', 'Pomôcka na dohľadanie nevyplnených miest, dôvodov N/A, neuzavretých G a chýbajúcich odkazov na EVID.'), note('Počet medzier nie je hodnotenie GDPR súladu. Aj úplne vyplnené odpovede môžu byť vecne nesprávne alebo nedostatočné. Aplikácia neschvaľuje štart.', 'amber'), h('h2', {}, 'Zistené medzery: ' + issues.length), issues.length ? [...grouped].map(([group, items]) => h('details', {
    class: 'record-card',
    open: group === 'fields'
  }, h('summary', {}, ({
    fields: 'Otázky F01–F57',
    worksheets: 'Karty a prílohy',
    risks: 'Riziká',
    controls: 'Opatrenia a skúšky',
    evidence: 'EVID register',
    gates: 'G a rozhodnutie'
  }[group] || group) + ' (' + items.length + ')'), h('div', {
    class: 'record-content'
  }, h('ul', {
    class: 'issue-list'
  }, items.map(i => h('li', {}, i.message, link('Otvoriť', i.route))))))) : h('p', {}, 'Pravidlá nenašli prázdne miesta. Skontrolujte vecnú správnosť, účinnosť opatrení a použiteľnosť podkladov.'), h('h2', {}, 'Čo kontrola neposúdi'), h('p', {}, 'Pravdivosť tvrdení, úplnosť právnych podmienok, vhodnosť testov, obsah externých dôkazov ani oprávnenie rozhodujúcej osoby. Právne vysoké zvyšné riziko a čl. 36 sa posudzujú samostatne.'), link('Podmienky a rozhodnutie', 'gates', 'link-button'));
}
async function exportCurrent(kind) {
  try {
    await flush();
  } catch {
    notice('Uloženie zlyhalo. Na zachovanie rozpracovaného obsahu použite Exportovať neuložený návrh v upozornení hore.');
    return;
  }
  if (kind === 'json') download(serializeBackup([active], schema), 'dpia-zaloha.json');else if (kind === 'markdown') download(exportMarkdown(active, schema), 'dpia-posudenie.md', 'text/markdown;charset=utf-8');
}
async function backupAll() {
  try {
    await flush();
  } catch {
    notice('Pred zálohou všetkých DPIA exportujte neuložený návrh alebo ho uložte ako novú kópiu.');
    return;
  }
  const records = store ? await store.list() : [];
  const all = records.filter(p => {
    try {
      validateProject(p, schema);
      return true;
    } catch {
      return false;
    }
  });
  if (all.length !== records.length) notice('Štandardná záloha obsahuje iba kompatibilné DPIA. Ostatné pôvodné záznamy exportujte samostatne na obrazovke Moje DPIA.');
  if (!all.length) {
    notice('Nie je dostupná žiadna uložená DPIA.');
    return;
  }
  const batches = createBackupBatches(all, schema);
  if (batches.length === 1) {
    download(serializeBackup(batches[0], schema), 'dpia-vsetky-zaloha.json');
    return;
  }
  await modal('Stiahnutie zálohy po častiach', h('div', {}, h('p', {}, 'Celá záloha má ' + all.length + ' DPIA a je rozdelená do ' + batches.length + ' samostatne obnoviteľných častí do 20 MiB.'), h('p', {}, 'Stiahnite každú časť vlastným tlačidlom a uchovajte všetky súbory. Každú časť možno samostatne importovať; obsah externých dôkazov sa nepripája.')), finish => [...batches.map((batch, index) => button('Stiahnuť časť ' + (index + 1) + ' z ' + batches.length, guarded(() => {
    download(serializeBackup(batch, schema), 'dpia-zaloha-cast-' + (index + 1) + '-z-' + batches.length + '.json');
  }), 'primary')), button('Zavrieť', () => finish(true))]);
}
async function showPrint() {
  try {
    await flush();
  } catch {
    notice('Návrh ešte nie je uložený. Exportujte ho cez upozornenie hore a potom skúste uloženie znova.');
    return;
  }
  printVisible = true;
  render();
  setTimeout(() => document.querySelector('#print-document')?.scrollIntoView({
    block: 'start'
  }), 30);
}
function exportView() {
  const view = h('div', {}, sectionHeading('Export a zálohy', 'JSON slúži na obnovenie celej DPIA. Markdown a tlač slúžia na čítanie a revíziu vyplnenej DPIA.'), h('section', {
    class: 'minor-section'
  }, h('h2', {}, 'Obnoviteľná záloha'), h('p', {}, 'Uchová voľby aj vlastné odpovede, karty, miestne riziká, opatrenia, protokoly, G, rozhodnutie a metadata EVID. Obsah externých dôkazov sa nepripája.'), h('div', {
    class: 'actions'
  }, button('Zálohovať túto DPIA (JSON)', guarded(() => exportCurrent('json')), 'primary'), button('Zálohovať všetky DPIA (JSON)', guarded(backupAll)))), h('section', {
    class: 'minor-section'
  }, h('h2', {}, 'Dokument na čítanie a revíziu'), h('p', {}, 'Zachová pôvodnú sekčnú hierarchiu, skutočné odpovede, vybrané pomôcky, zdrojové väzby aj nevyplnené časti. Tlač obsahuje vyplnený dokument.'), h('div', {
    class: 'actions'
  }, button('Exportovať Markdown', guarded(() => exportCurrent('markdown'))), button('Zobraziť tlačový dokument', guarded(showPrint)), printVisible ? button('Tlačiť / uložiť PDF', guarded(async () => {
    await flush();
    window.print();
  }), 'primary') : null)), note('Vyplnené DPIA ani JSON zálohy neukladajte do verejného repozitára. Uchovávajte ich na vlastnom chránenom mieste. Export Markdown odkazuje na verejné podklady v distribúcii; samostatný súbor ich neobsahuje.', 'amber'));
  if (printVisible) view.append(h('section', {
    id: 'print-document',
    class: 'print-preview'
  }, md(exportMarkdown(active, schema))));
  return view;
}
let libraryFilter = '',
  showAllMaterials = false;
function materialLink(m) {
  return m.path.endsWith('.md') ? link(m.title || m.path, sourceRoute(m.path)) : h('a', {
    href: './podklady/' + m.path,
    target: '_blank',
    rel: 'noopener noreferrer',
    referrerpolicy: 'no-referrer'
  }, m.path);
}
async function cacheMaterial(m) {
  if (!navigator.serviceWorker?.controller) {
    notice('Offline vrstva ešte nie je aktívna. Počkajte na jej prípravu a obnovte stránku.');
    return;
  }
  notice('Ukladám nemenný podklad offline: ' + m.path);
  const response = await fetch('./podklady/' + m.path, {
    cache: 'reload'
  });
  if (!response.ok) throw Error('Podklad sa nepodarilo stiahnuť.');
  await response.arrayBuffer();
  const status = await refreshOfflineStatus();
  const expected = new URL('./podklady/' + m.path, location.href).href;
  if (status?.cached?.includes(expected)) {
    notice('Podklad je v offline cache: ' + m.path);
    render();
  } else notice('Stiahnutie sa dokončilo, uloženie v offline cache zatiaľ nie je potvrdené.');
}
function libraryView(path = '', anchor = '', version = renderVersion) {
  const view = h('div', {}, sectionHeading('Podklady a zdroje', 'Metodické podklady, zdrojové referencie a mapa položiek EDPB. Zdrojový stav: 2.12.2026.'), note('SYN označuje vlastnú adaptáciu. Šablónu treba prispôsobiť konkrétnemu nasadeniu a odborne skontrolovať.'));
  if (path) {
    const m = schema.materials.find(m => m.path === path);
    if (!m || !m.path.endsWith('.md')) {
      view.append(h('p', {}, 'Tento dokument nie je v zozname nemenných podkladov.'), link('Všetky podklady', 'library', 'link-button'));
      return view;
    }
    view.append(h('div', {
      class: 'actions'
    }, link('Všetky podklady', 'library', 'link-button'), h('a', {
      class: 'link-button',
      href: './podklady/' + m.path,
      download: ''
    }, 'Stiahnuť dokument')), h('p', {
      class: 'source-foot'
    }, m.path + ' · SHA-256 ' + m.sha256));
    const reader = h('article', {}, h('p', {}, 'Načítavam dokument…'));
    view.append(reader);
    fetch('./podklady/' + m.path).then(r => {
      if (!r.ok) throw Error('Dokument nie je dostupný.');
      return r.text();
    }).then(text => {
      if (version !== renderVersion) return;
      reader.replaceChildren(md(text, m.path));
      if (anchor) setTimeout(() => document.getElementById('source-' + anchor)?.scrollIntoView({
        block: 'start'
      }), 30);
    }).catch(error => {
      reader.replaceChildren(h('p', {}, error.message));
    });
    return view;
  }
  const filter = h('input', {
    type: 'search',
    placeholder: 'Názov alebo súbor…',
    'aria-label': 'Hľadať v podkladoch',
    value: libraryFilter,
    oninput: () => {
      libraryFilter = filter.value;
      populate();
    }
  });
  const list = h('ul', {
    class: 'library-list'
  });
  function populate() {
    list.replaceChildren();
    for (const m of schema.materials.filter(m => (showAllMaterials || m.path.endsWith('.md')) && ((m.title || '') + ' ' + m.path).toLocaleLowerCase('sk').includes(libraryFilter.toLocaleLowerCase('sk')))) {
      const url = new URL('./podklady/' + m.path, location.href).href,
        cached = offlineStatus?.cached?.includes(url);
      list.append(h('li', {}, materialLink(m), h('div', {
        class: 'meta library-file'
      }, m.path + ' · ' + (m.bytes / 1024 / 1024).toFixed(2) + ' MiB'), h('div', {
        class: 'meta'
      }, m.path.endsWith('.md') ? 'Súčasť povinnej offline prípravy' : cached ? 'Uložené offline' : 'Offline kópia zatiaľ nie je potvrdená.'), !m.path.endsWith('.md') ? h('div', {
        class: 'actions'
      }, button(cached ? 'Obnoviť offline kópiu' : 'Uložiť tento podklad offline', guarded(() => cacheMaterial(m)), 'quiet')) : null));
    }
  }
  view.append(h('div', {
    class: 'library-tabs'
  }, button(`Dokumenty (${schema.materials.filter(m => m.path.endsWith('.md')).length})`, () => {
    showAllMaterials = false;
    render();
  }), button(`Všetky súbory (${schema.materials.length})`, () => {
    showAllMaterials = true;
    render();
  })), h('div', {
    class: 'library-filter'
  }, filter), list, h('p', {
    class: 'source-foot'
  }, 'Manifest uvádza kontrolné súčty aktuálnych podkladov a pravidlá ich prevodu do formulárov.'), h('a', {
    href: './source-transform-manifest.json',
    download: 'source-transform-manifest.json',
    class: 'link-button'
  }, 'Stiahnuť manifest podkladov'));
  populate();
  return view;
}
function settingsView() {
  const view = h('div', {
    class: 'editor'
  }, sectionHeading('Ochrana dát a inštalácia', 'Konkrétne vlastnosti lokálnej aplikácie a postupy na zachovanie vašich DPIA.'), h('h2', {}, 'Kde sú vaše odpovede'), h('ul', {
    class: 'privacy-list'
  }, h('li', {}, 'Iba v IndexedDB tohto prehliadača a profilu. Dáta nie sú šifrované. Aplikácia nepoužíva backend, účty, vzdialenú AI, analytiku ani CDN.'), h('li', {}, 'Úložisko prehliadača nie je automatická záloha. Prehliadač alebo používateľ ho môže odstrániť. Súkromný režim a obmedzená kapacita môžu ukladanie obmedziť.'), h('li', {}, 'Pri chybe uloženia zostáva aktuálny návrh v pamäti otvorenej karty. Pred jej zavretím použite export návrhu. Pri súbehu kariet sa staršia revízia neprepíše potichu.'), h('li', {}, 'EVID uchováva iba metadata a odkazy. Súbory dôkazov zálohujte samostatne.'), h('li', {}, 'GitHub Pages môže zaznamenať IP návštevy a požiadavky na verejné súbory. Aplikácia neodosiela text DPIA v požiadavkách, URL ani cookies.'), h('li', {}, 'Rôzne projektové cesty GitHub Pages na rovnakom origin majú spoločnú bezpečnostnú hranicu. Názov databázy podľa cesty obmedzí nechcené miešanie; nie je bezpečnostná izolácia pred inou aplikáciou toho istého originu. Chráňte prístup k profilu a dôverujte celému hostiteľskému originu.')), h('h2', {}, 'Záloha a obnova'), h('ol', {
    class: 'privacy-list'
  }, h('li', {}, 'V otvorenej DPIA zvoľte Export a zálohy. Stiahnite JSON jednej alebo všetkých DPIA.'), h('li', {}, 'Uložte súbor na vlastné chránené miesto a samostatne zachovajte súkromné prílohy.'), h('li', {}, 'Na obrazovke Moje DPIA zvoľte vlastný JSON. Po úplnom overení potvrďte vytvorenie nových kópií.'), h('li', {}, 'Jednu DPIA vymažete potvrdením na obrazovke Moje DPIA. Vymazanie dát lokality v nastavení prehliadača odstráni aj úložisko aplikácie. Najprv vytvorte a overte zálohu.')), h('h2', {}, 'Používanie bez siete'), h('p', {}, '„Pripravené offline“ sa zobrazí po uložení aplikácie, pomôcok, metodických dokumentov a licencií. Odkazy na originálne publikácie vydavateľov potrebujú sieť.'), h('p', {}, offlineStatus?.ready ? 'Povinná offline sada je pripravená v tejto inštalácii.' : 'Príprava offline sady zatiaľ nie je potvrdená. Neodpájajte sa, kým sa nezobrazí pripravené.'), button('Overiť offline pripravenosť', guarded(async () => {
    await refreshOfflineStatus();
    render();
  })), offlineStatus?.update ? button('Použiť pripravenú aktualizáciu', guarded(async () => {
    await flush();
    await activateUpdate();
    location.reload();
  }), 'primary') : null, h('h2', {}, 'Nainštalovať aplikáciu'), h('p', {}, 'Inštalácia závisí od prehliadača. V podporovanom prehliadači použite jeho ponuku Nainštalovať aplikáciu alebo Pridať na plochu. Na iPhone/iPade sa zvyčajne používa Zdieľať → Pridať na plochu. Ak prehliadač ponúka vlastnú inštalačnú výzvu, zobrazí sa aj tlačidlo v bočnom paneli.'), h('p', {}, 'Na verejnom hostingu je potrebné HTTPS. Na lokálny test použite server na localhost; samotné otvorenie index.html zo súboru neaktivuje PWA.'), h('h2', {}, 'Kapacita a uchovanie'));
  const estimate = h('p', {
    class: 'hint'
  }, 'Kapacitu určuje prehliadač.');
  view.append(estimate);
  navigator.storage?.estimate?.().then(e => {
    estimate.textContent = 'Aktuálne využitie celého originu približne ' + ((e.usage || 0) / 1024 / 1024).toFixed(1) + ' MiB z odhadovanej kvóty ' + ((e.quota || 0) / 1024 / 1024).toFixed(0) + ' MiB. Tento údaj sa týka aj iných aplikácií rovnakého originu.';
  });
  if (navigator.storage?.persist) view.append(button('Požiadať prehliadač o trvalejšie uloženie', guarded(async () => {
    const ok = await navigator.storage.persist();
    notice(ok ? 'Prehliadač udelil trvalejšie uloženie. Stále pravidelne exportujte JSON.' : 'Prehliadač trvalejšie uloženie neudelil. Používajte pravidelné JSON zálohy.');
  })));
  view.append(h('p', {
    class: 'source-foot'
  }, 'Podporu inštalácie a dostupnú kapacitu úložiska určuje váš prehliadač.'), h('a', {
    href: './README.md',
    target: '_blank',
    rel: 'noopener noreferrer',
    referrerpolicy: 'no-referrer',
    class: 'link-button'
  }, 'Návod a nasadenie GitHub Pages'));
  return view;
}
function render() {
  const version = ++renderVersion;
  navigation();
  savedState();
  const parts = route().split('/'),
    name = parts[0];
  let view;
  if (name === 'projects') view = projectsView();else if (name === 'library') {
    let path = '',
      anchor = '';
    try {
      path = decodeURIComponent(parts[1] || '');
      anchor = decodeURIComponent(parts[2] || '');
    } catch {}
    view = libraryView(path, anchor, version);
  } else if (name === 'settings') view = settingsView();else if (!active) view = h('div', {}, note('Na pokračovanie vyberte lokálnu DPIA. Názvy ani odpovede sa neukladajú do adresy stránky.'), projectsView());else if (name === 'fields') view = fieldsView(parts[1]);else if (name === 'worksheets') view = worksheetsView(parts[1]);else if (name === 'risks') view = risksView();else if (name === 'controls') view = controlsView();else if (name === 'evidence') view = evidenceView();else if (name === 'gates') view = gatesView();else if (name === 'review') view = reviewView();else if (name === 'export') view = exportView();else view = overviewView();
  content.replaceChildren(...(name === 'export' ? Array.from(view.childNodes) : [view]));
  document.title = active ? 'AgentDPIA — DPIA' : 'AgentDPIA';
}
window.addEventListener('hashchange', () => {
  document.body.removeAttribute('data-menu-open');
  document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'false');
  flush().catch(() => {}).finally(() => {
    render();
    window.scrollTo(0, 0);
  });
});
window.addEventListener('beforeunload', event => {
  if (dirty > saved) {
    event.preventDefault();
    event.returnValue = '';
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flush().catch(() => {});
});
document.querySelector('#menu-toggle').addEventListener('click', () => {
  const open = document.body.toggleAttribute('data-menu-open');
  document.querySelector('#menu-toggle').setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    document.body.removeAttribute('data-menu-open');
    document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'false');
  }
});
document.querySelector('#install-button').addEventListener('click', () => installApp().catch(error => notice(error.message)));
onOfflineStatus(status => {
  offlineStatus = status;
  const el = document.querySelector('#offline-state');
  el.textContent = status.unsupported ? 'Offline režim tento prehliadač nepodporuje' : status.ready ? 'Pripravené offline' + (status.update ? ' · dostupná aktualizácia' : '') : status.error ? 'Offline príprava sa nepodarila' : 'Pripravujem offline podklady…';
});
async function start() {
  try {
    const response = await fetch('./data/schema.json');
    if (!response.ok) throw Error('Chýba formulárová schéma.');
    schema = await response.json();
    configureSources(schema.materials);
    try {
      store = await openStore(undefined, schema);
      await refreshProjects();
    } catch (error) {
      store = null;
      notice('Lokálne úložisko nie je dostupné: ' + error.message + ' Novú DPIA môžete rozpracovať v pamäti a exportovať návrh.');
    }
    render();
    initializePWA();
  } catch (error) {
    content.replaceChildren(sectionHeading('Aplikáciu sa nepodarilo načítať'), h('p', {}, error.message), h('p', {}, 'Spustite lokálny server alebo skontrolujte nahratie všetkých súborov na hostingu. Dáta prehliadača nemažte bez zálohy.'));
  }
}
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  content.focus({
    preventScroll: true
  });
  content.scrollIntoView({
    block: 'start'
  });
});
start();
