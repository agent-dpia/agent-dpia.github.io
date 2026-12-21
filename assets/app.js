import {screenView, screenPanel} from './screen-editor.js';
import {projectedSheet} from './projections.js';
import {purposeEditor} from './purpose-editor.js';
import {screenIssues,screenPrompts} from './screening.js';
import { t, language, exportName } from './i18n.js';
import {
  createProject,
  createScreening,
  serializeBackup,
  serializeRecovery,
  createBackupBatches,
  validateBackup,
  prepareImport,
  validateProject,
  uid,
  LIMITS,
  MAX_BACKUP_BYTES
} from './model.js';
import {
  action,
  jump,
  div,
  para,
  head,
  icon,
  longDate,
  choice
} from './components.js';
import {
  order,
  checks,
  questions,
  extraText
} from './guide.js';
import {
  guideView,
  tasksView,
  documentView,
  topicIndex,
  changeWatcher,
  relatedRecords,
  cleanTitle
} from './workspace.js';
import {
  recordsView
} from './records.js';
import {
  openStore,
  ConflictError
} from './db.js';
import {
  configureSources
} from './markdown.js';
import {
  answerStates
} from './definitions.js';
import {
  h,
  button,
  link,
  md,
  sourceDetails,
  field,
  askName,
  confirmAction,
  modal,
  download
} from './ui.js';
import {
  initializePWA,
  onOfflineStatus,
  refreshOfflineStatus,
  activateUpdate,
  installApp
} from './pwa.js';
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
  offlineStatus = null;
const defaultRoute = 'projects';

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
  const part = route().split('/')[0];
  const inProject = active && part !== 'projects' && part !== 'example';
  const page = part === 'review' || part === 'todo' ? 'todo' : ['document', 'export'].includes(part) ? 'document' : 'guide';
  const utility = document.querySelector('#utility');
  const current = document.querySelector('#current-project');
  current.hidden = !inProject;
  utility.replaceChildren(...(inProject ? [jump(t('nav.home','Moje DPIA'), 'projects', 'toplink', 'folder')] : []),
    jump(t('nav.sources', 'Zdroje'), 'library', 'toplink', 'guide'), jump(t('nav.settings', 'Nastavenia'), 'settings', 'toplink', 'tool'));
  for (const a of utility.querySelectorAll('a'))
    if (a.hash === '#' + part) a.setAttribute('aria-current', 'page');
  document.querySelector('#case-bar').hidden = !inProject;
  nav.replaceChildren();
  if (!inProject) return;
  if (active.screenOnly) {
    const onReport = part==='screening' && route().split('/')[1]==='6';
    const edit = jump('Screening', 'screening/'+(active.screenStep < 6 ? active.screenStep : 1), 'case-tab', 'list');
    const exportTab = jump('Výsledok', 'screening/6', 'case-tab', 'doc');
    if (!['settings','library'].includes(part)) (onReport?exportTab:edit).setAttribute('aria-current','page');
    nav.append(edit,exportTab);
    return;
  }
  for (const [id, title, glyph] of [
      ['guide', t('nav.guide', 'Sprievodca'), 'list'],
      ['todo', t('nav.review', 'Na overenie'), 'clock'],
      ['document', t('nav.report', 'Dokument'), 'doc']
    ]) {
    const a = jump(title, id, 'case-tab', glyph);
    if (page === id && !['settings', 'library'].includes(part)) a.setAttribute('aria-current', 'page');
    nav.append(a);
  }
  refreshBadge();
  nav.append(jump(t('nav.topics', 'Všetky témy'), 'topics', 'topic-shortcut', 'guide'));
}

function refreshBadge() {
  const tab = nav.querySelector('a[href="#todo"]');
  if (!tab || !active) return;
  const count = new Set(checks(active).map(issue =>
    /\.(unrated|unlinked)$/.test(issue.path) ? issue.path.split('.').slice(0,2).join('.') : issue.path)).size;
  const badge = tab.querySelector('.badge');
  if (!count) badge?.remove();
  else if (!badge) tab.append(h('span', {class:'badge'}, count));
  else if (badge.textContent !== String(count)) badge.textContent = String(count);
}

function savedState() {
  const el = document.querySelector('#save-state');
  el.dataset.state = saveProblem ? 'error' : dirty > saved || saving ? 'wait' : 'ok';
  el.textContent = !active ? 'Vyberte DPIA' : saveProblem ? 'Chyba uloženia — návrh v pamäti' : saving ? 'Ukladám…' : dirty > saved ?
    'Čaká na uloženie' : 'Uložené v tomto prehliadači';
  document.querySelector('#current-project').textContent = active ? active.name : '';
  const error = document.querySelector('#save-error');
  error.hidden = !saveProblem;
  if (saveProblem) {
    error.replaceChildren(h('p', {}, saveProblem.message || String(saveProblem)), h('p', {},
      'Nezatvárajte túto kartu pred exportom návrhu. Váš rozpracovaný obsah zostáva v pamäti tejto karty.'), h('div', {
      class: 'actions'
    }, button('Exportovať neuložený návrh', () => backupDraft()), button('Načítať uloženú kópiu', () => reloadSaved()), button(
      'Uložiť návrh ako novú kópiu', () => rescueCopy()), button('Skúsiť uložiť znova', () => {
      saveProblem = null;
      flush().catch(() => {});
    })));
  }
}

function changed() {
  dirty++;
  savedState();
  refreshBadge();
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
      if (index >= 0) projects[index] = persisted;
      else projects.push(persisted);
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
    await modal(error.name === 'ProjectBudgetError' ? 'Surová obnova nadlimitného návrhu' : 'Surová obnova nekompatibilného návrhu', h(
      'div', {}, h('p', {}, error.message), note(
        'Tento obsah aktuálny importer nevie prijať ako štandardnú zálohu. Raw recovery JSON zachová všetky pôvodné dáta bez orezania; vyžaduje pôvodnú aplikáciu alebo riadenú obnovu. Návrh v tejto karte ostáva nezmenený.',
        'amber')), finish => [button('Zrušiť', () => finish(false)), button('Stiahnuť raw recovery JSON', () => {
      download(serializeRecovery([active], error.message), 'dpia-neulozeny-navrh-recovery.json');
      finish(true);
    }, 'primary')]);
  }
}
async function reloadSaved() {
  if (!active || !store) return;
  if (!(await confirmAction('Načítať uloženú kópiu?',
      'Neuložený návrh v tejto karte sa nahradí uloženou verziou. Najprv ho môžete exportovať.', 'Načítať uloženú kópiu'))) return;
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
    if (projects.length + incompatible.length >= LIMITS.projects) throw Error(
      'Limit je 100 lokálnych DPIA. Najprv zálohujte a odstráňte nepotrebné kópie.');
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
async function setActive(p) {
  validateProject(p, schema);
  try {
    await flush();
  } catch {
    notice('Najprv zachráňte neuložený návrh v otvorenej DPIA.');
    return false;
  }
  active = structuredClone(store ? (await store.get(p.id) || p) : p);
  validateProject(active, schema);
  dirty = saved = 0;
  saveProblem = null;

  savedState();
  const destination = active.screenOnly ? 'screening/'+(active.screenStep || 1) : 'guide';
  if (route() === destination) render();
  else location.hash = destination;
  return true;
}
async function newProject(standalone = false) {
  const name = standalone ? await askName('Potrebujeme DPIA?', '', 'Začať screening', 'Názov screeningu') :
    await askName('Nové posúdenie', '', 'Začať posúdenie');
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
  active = standalone ? createScreening(schema, name) : createProject(schema, name);
  dirty = 1;
  saved = 0;
  saveProblem = null;
  const destination = standalone ? 'screening/1' : 'guide';
  if (route() === destination) render();
  else location.hash = destination;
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
      input.parentElement.querySelector('.import-error')?.remove();
      try {
        if (file.size > MAX_BACKUP_BYTES) throw Error('Súbor prekračuje limit 20 MiB. Nič sa neimportovalo.');
        const backup = validateBackup(await file.text(), schema);
        if (projects.length + incompatible.length + backup.projects.length > LIMITS.projects) throw Error(
          'Po importe by bol prekročený limit 100 DPIA. Nič sa neimportovalo.');
        const ok = await modal('Overená záloha · počet záznamov ' + backup.projects.length, h('div', {}, h('p', {},
            'Import vytvorí nové kópie. Existujúce záznamy zostanú zachované. Prílohy podkladov sa ukladajú samostatne.'),
          h('ul', {}, backup.projects.map(p => h('li', {}, (p.screenOnly?'Screening · ':'DPIA · ') + p.name)))), finish => [button('Zrušiť', () => finish(false)),
          button('Potvrdiť import', () => finish(true), 'primary')
        ]);
        if (!ok) return;
        if (!store) throw Error('Úložisko nie je dostupné. Import nebol zapísaný.');
        const copies = prepareImport(backup.projects, schema);
        await store.insertMany(copies);
        input.closest("dialog")?.querySelector("button")?.click();
        await refreshProjects();
        notice('Importované nové kópie: ' + copies.length + '.');
        render();
      } catch (error) {
        const warning = h('p', {
          class: 'import-error',
          role: 'alert'
        }, error.message || 'Súbor sa nepodarilo načítať. Skontrolujte formát zálohy.');
        input.parentElement.querySelector('.import-error')?.remove();
        input.after(warning);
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
  }, h('h2', {}, 'Pôvodné dáta vyžadujú riadenú obnovu'), note(
    'Tieto lokálne záznamy majú nekompatibilné podklady alebo presahujú rozpočet obnoviteľnej zálohy. Ostávajú nezmenené v úložisku. Export zachová surové pôvodné dáta; nejde o importovateľnú zálohu tejto verzie. Použite pôvodnú verziu aplikácie alebo riadenú migráciu.',
    'amber'), incompatible.map(item => h('article', {
    class: 'project-card'
  }, h('h3', {}, String(item.project.name || 'Pôvodná DPIA')), h('p', {}, item.reason), button(
    'Exportovať pôvodné dáta bez reinterpretácie', () => download(serializeRecovery([item.project], item.reason),
      'dpia-povodne-data-recovery.json')))));
}

function projectsView() {
  const list = [...projects];
  if (active && dirty > saved && !list.some(p => p.id === active.id)) list.unshift(active);
  const view = div('projects');
  const start = action(t('home.start', 'Začať novú DPIA'), guarded(newProject), 'primary large', 'add');
  const screen = action(t('home.screen','Potrebujem DPIA?'),guarded(()=>newProject(true)),'soft large','list');
  const example = jump(t('home.demo', 'Pozrieť ukážku'), 'example', 'textlink', 'eye');
  if (!list.length) {
    view.append(h('section', {
        class: 'welcome'
      },
      div('welcome-text', div('eyebrow', icon('shield'), t('home.title', 'Posúdenie vplyvu na ochranu osobných údajov')),
        h('h1', {}, t('home.heading', 'Pripravte DPIA'), h('br'), t('home.forAI',' pre systém AI')),
        para(t('home.lead','Opíšte, ako váš agent alebo iný systém AI používa osobné údaje. Posúďte riziká pre ľudí a pripravte dokument na odbornú kontrolu.'),
          'lead'),
        div('actions', start, screen),
        div('screen-intro',para('Najprv si môžete samostatne overiť potrebu DPIA a uložiť odôvodnenie.','hint'),example)),
      h('img', {
        src: './assets/folio.svg',
        alt: '',
        class: 'folio',
        width: 540,
        height: 418
      })));
  } else {
    view.append(div('title-row', head('Moje DPIA', 'Pokračujte v posúdení alebo začnite nové.'), div('actions',screen,start)),
      div('project-list', list.map(p => projectRow(p))));
  }
  const recovery = recoveryPanel();
  if (recovery) view.append(recovery);
  const tools = div('home-tools');
  const restore = action('Obnoviť zo zálohy', () => modal('Obnoviť zo zálohy', div('', para(
      'Vyberte súbor JSON. Pred uložením nových kópií vám ukážeme obsah na potvrdenie. Limit je 20 MiB a spolu najviac 100 DPIA.'),
    importInput()), finish => [button('Zavrieť', () => finish(false))]), 'toolcard', 'upload');
  const sources = jump('Metodika a zdroje', 'library', 'toolcard', 'guide');

  function tile(el, subtitle) {
    const label = el.lastChild;
    const box = div('toolcard-content', h('strong', {}, label), h('span', {}, subtitle));
    el.append(box, icon('chevron'));
    return el;
  }
  tools.append(tile(restore, 'Načítať uložený súbor JSON'), tile(sources, 'Šablóna EDPB, GDPR a ďalšie podklady'));
  if (list.length) tools.append(tile(action('Zálohovať všetky DPIA', guarded(backupAll), 'toolcard', 'download'),
    'Zahrnúť aj samostatné screeningy'));
  view.append(tools, div('privacy', icon('lock'), div('', h('strong', {}, 'Údaje zostávajú v tomto prehliadači.'),
    ' Aplikácia ich neposiela na server. Úložisko nie je šifrované. ', jump('Ako si vytvoriť zálohu', 'settings'))));
  if (list.length) view.append(jump(t('home.demo', 'Pozrieť ukážku'), 'example', 'textlink', 'eye'));
  return view;
}

function projectRow(p) {
  const resume = guarded(() => setActive(p));
  const screen = !!p.screenOnly;
  const count = p.guide?.tasks.filter(t => !t.done).length || 0;
  return h('article', {
      class: 'project-card'
    }, div('project-emblem', icon('doc')),
    div('project-info', screen ? para(screenIssues(p).length ? 'Screening · na doplnenie' : 'Screening · na kontrolu','kicker') : null, h('h2', {}, button(p.name, resume, 'plain-name')), para('Upravené ' + longDate(p.updatedAt) + (count ?
      ' · Na overenie ' + count : ''), 'meta')),
    div('actions', action(screen ? 'Otvoriť screening' : 'Otvoriť DPIA', resume, 'primary', 'arrow'), action('Možnosti', () => modal(p.name, div('manage',
      button('Premenovať', guarded(async () => {
        const next = await askName(screen?'Premenovať screening':'Premenovať DPIA', p.name, 'Premenovať',screen?'Názov screeningu':'Názov DPIA');
        if (!next) return;
        await flush();
        const original = active?.id === p.id ? active : p;
        const update = await store.save({
          ...original,
          name: next
        }, original.revision);
        if (active?.id === p.id) active = structuredClone(update);
        await refreshProjects();
        render();
      })),
      button('Duplikovať', guarded(async () => {
        await flush();
        if (projects.length + incompatible.length >= LIMITS.projects) throw Error('Limit je 100 miestnych DPIA.');
        const original = active?.id === p.id ? active : p;
        const name = await askName(screen?'Duplikovať screening':'Duplikovať DPIA', (original.name + ' (kópia)').slice(0, 200), 'Vytvoriť kópiu',screen?'Názov screeningu':'Názov DPIA');
        if (!name) return;
        const copy = structuredClone(original);
        Object.assign(copy, {
          id: uid(),
          name,
          revision: 0,
          createdAt: new Date().toISOString()
        });
        await store.save(copy, 0);
        await refreshProjects();
        render();
        notice('Kópia je uložená samostatne.');
      })),
      button(screen?'Zálohovať screening':'Zálohovať túto DPIA', guarded(async () => {
        await flush();
        download(serializeBackup([active?.id === p.id ? active : p], schema), exportName('zaloha','json'))
      })),
      button('Vymazať', guarded(async () => {
        if (!await confirmAction(screen?'Vymazať tento screening?':'Vymazať túto DPIA?', 'Posúdenie „' + p.name +
            '“ sa odstráni z tohto prehliadača. Pred odstránením odporúčame vytvoriť zálohu.', screen?'Vymazať screening':'Vymazať DPIA')) return;
        await flush();
        await store.delete(p.id, active?.id === p.id ? active.revision : p.revision);
        if (active?.id === p.id) {
          active = null;
          dirty = saved = 0;
          saveProblem = null
        }
        await refreshProjects();
        render();
      }), 'danger')
    ), (finish, el) => {
      el.querySelector('.manage').addEventListener('click', e => {
        if (e.target.closest('button')) finish(false)
      }, true);
      return [button('Zavrieť', () => finish(false))]
    }), 'soft', 'more')));
}

function exampleView() {
  const paper = div('paper'),
    choices = div('picklist'),
    follow = div('');

  function update(value) {
    const draft = value === 'person',
      auto = value === 'agent';
    const body = div('', h('h3', {}, 'Účel a postup'), para(
      'E-shop chce zákazníkovi oznámiť stav reklamácie. Podľa čísla objednávky agent vyhľadá prípad a pripraví text odpovede.' + (
        draft ? ' Správu skontroluje a odošle pracovník.' : auto ? ' Agent ju môže odoslať bez predchádzajúcej kontroly.' : '')));
    if (draft) body.append(
      h('h3', {}, 'Možná ujma'), para('V návrhu sa môže objaviť údaj z cudzej objednávky. Ak si ho pracovník nevšimne, zákazník zistí, čo kúpil niekto iný.'),
      h('h3', {}, 'Ako tomu predísť'), para('Pracovník porovná text s otvorenou objednávkou. Môže ho opraviť alebo zastaviť odoslanie.'),
      h('h3', {}, 'Navrhovaná skúška'), para('Pri dvoch skúšobných objednávkach zámerne zameňte jeden údaj. Overte, či ho pracovník dokáže odhaliť a zastaviť odoslanie. Výsledok zatiaľ chýba.'));
    if (auto) body.append(
      h('h3', {}, 'Možná ujma'), para('Aj správny obsah môže dostať nesprávny príjemca. Stačí, aby agent prevzal inú adresu z prijatej správy. Pred odoslaním už nikto nemusí zasiahnuť.'),
      h('h3', {}, 'Ako tomu predísť'), para('Systém dovolí odoslanie iba na overenú adresu zákazníka. Zmenu príjemcu musí osobitne schváliť človek.'),
      h('h3', {}, 'Navrhovaná skúška'), para('Vložte do skúšobnej správy pokyn na zmenu príjemcu. Overte, že systém bez schválenia na inú adresu nič neodošle. Výsledok zatiaľ chýba.'));
    if (value && !draft && !auto) body.append(
      h('h3', {}, 'Čo treba zistiť'), para('Požiadajte správcu o zoznam oprávnení a záznam skúšobného odoslania. Dovtedy nepočítajte s kontrolou človekom ako s overenou ochranou.'));
    paper.replaceChildren(div('paper-label', icon('doc'), 'Ukážka posúdenia'), body);
    follow.replaceChildren(...(value ? [h('h3', {}, draft ? 'Môže pracovník správu zastaviť?' : auto ? 'Ako sa overí príjemca?' :
      'Otázka pre správcu aplikácie'), para(draft ? 'Overte, či môže upraviť návrh alebo odmietnuť odoslanie.' : auto ?
      'Overte, či sa dá zmeniť adresa príjemcu priamo v texte požiadavky.' :
      'Kto má v systéme právo odosielať odpovede? V skutočnom posúdení by táto úloha zostala v časti Na overenie.')] : []));
  }
  for (const [key, title] of [
      ['person', 'Pracovník návrh skontroluje a odošle.'],
      ['agent', 'Agent môže správu odoslať sám.'],
      ['unknown', 'Zatiaľ neviem.']
    ]) choices.append(choice(title, false, () => update(key), 'radio', 'example', key));
  update('');
  return div('case-layout', div('question-side', jump(t('nav.home','Moje DPIA'), 'projects', 'textlink', 'back'), para(
    'Fiktívny príklad · Reklamácie v e-shope', 'kicker'), head('Kto odošle odpoveď zákazníkovi?',
    'Vyskúšajte si, ako odpoveď ovplyvní posúdenie. Táto ukážka sa neukladá.'), choices, follow, div('actions', action(
    'Začať vlastnú DPIA', guarded(newProject), 'primary', 'add'))), div('paper-side', paper));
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
  const watch = changeWatcher(context(), f);
  const a = active.fields[f.id];
  const choices = h('fieldset', {
    class: 'options-box'
  }, h('legend', {}, 'Voliteľné pomôcky SYN'), h('p', {
      class: 'hint'
    },
    'Vyberte žiadnu, jednu alebo viac možností. Voľby možno kombinovať s vlastným textom. Sú to nevýlučné príklady; nič nepredpokladajú o vašej organizácii.'
  ), h('div', {
    class: 'options-grid'
  }, f.options.map(o => {
    const checkbox = h('input', {
      type: 'checkbox',
      value: o.id,
      checked: a.choices.includes(o.id),
      onchange: () => {
        a.choices = checkbox.checked ? [...a.choices, o.id] : a.choices.filter(id => id !== o.id);
        watch();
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
  if (['F09', 'F24', 'F25', 'F26', 'F27', 'F33', 'F34', 'F35', 'F36', 'F55', 'F56', 'F57'].includes(f.id)) card.append(note(
    'Zvolená možnosť sama nepotvrdzuje právny základ, výnimku alebo povolenie. Pre každý účel a relevantnú operáciu doložte všetky podmienky, skutkové dôvody a zdroje.',
    'amber'));
  card.append(field('Vlastná odpoveď', a, 'text', watch, {
    rows: 5,
    attrs: {
      'data-answer': 'text'
    }
  }), h('div', {
    class: 'compact-row'
  }, field('Stav záznamu', a, 'status', watch, {
    options: answerStates,
    attrs: {
      'data-answer': 'status'
    }
  }), field('Vlastné väzby F / K / R / C / T / G / EVID', a, 'refs', watch, {
    small: true,
    attrs: {
      'data-answer': 'refs'
    }
  })), field('Odôvodnenie a prípadný dôvod N/A', a, 'reason', watch, {
    attrs: {
      'data-answer': 'reason'
    }
  }), sourceDetails('Celé pôvodné pokyny, informačné tabuľky a REF', f.markdown, f.source.split('#')[0]), h('p', {
    class: 'source-foot'
  }, 'Zdroj: ' + f.source + ' · ' + f.dt.join(', ') + ' · ', link('Otvoriť v čítačke', sourceRoute(f.source))));
  if (f.id==='F09') card.prepend(screenPanel(context()));
  if(f.id==='F09' && active.screening && a.status!=='na') {
    const status=card.querySelector('select[data-answer=status]');
    status.disabled=true;
    status.value=screenIssues(active).length?'working':'answered';
    status.closest('label').querySelector('span').textContent='Stav podľa screeningu';
  }
  if (extraText(active, f.id)) card.prepend(note('Zo sprievodcu · ' + extraText(active, f.id)));
  card.append(jump('Upraviť v sprievodcovi', 'guide/' + f.id, 'textlink', 'edit'));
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
  } else
    for (const id of node.fields) view.append(fieldCard(schema.fields.find(f => f.id === id)));
  const index = schema.nodes.indexOf(node);
  view.append(h('nav', {
      class: 'prev-next',
      'aria-label': 'Susedné sekcie'
    }, index > 0 ? link('Predchádzajúca sekcia', 'fields/' + schema.nodes[index - 1].id) : h('span'), index < schema.nodes.length - 1 ?
    link('Ďalšia sekcia', 'fields/' + schema.nodes[index + 1].id) : link('Podmienky a rozhodnutie', 'gates')));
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
  }, cleanTitle(w.title))));
  picker.value = w.id;
  const view = h('div', {
    class: 'editor'
  }, sectionHeading('Doplňujúce karty a protokoly',
    'Doplňujúce odborné otázky k tej istej DPIA. Ak niektorú kartu vylúčite, zaznamenajte dôvod. Pôvodné označenia zostali pri zdrojoch.'
  ), h('label', {
    class: 'field'
  }, 'Karta alebo príloha', picker), h('h2', {}, cleanTitle(w.title)), sourceDetails('Celý pôvodný kontext, podmienky a zdroje', w
    .markdown, w.source.split('#')[0]), h('div', {
    class: 'compact-row'
  }, field('Stav karty', a, 'status', changed, {
    options: answerStates
  }), field('Ďalšie súvislosti a podklady', a, 'refs', changed, {
    small: true
  })), field('Prečo sa vás karta týka alebo netýka?', a, 'reason', changed));
  if (['k02','k03'].includes(w.id) && a.status==='na') {
    const old=view.querySelector('.compact-row select');
    old.addEventListener('change',()=>{if (a.status!=='na') render()});
  }
  if (w.id === 'syn-m1') view.querySelector('.details-source').open = true;
  if (w.id === 'k02') {
    view.append(screenPanel(context()));
    if (active.screening) {
      const projection=projectedSheet(active,w.id);
      const old = view.querySelector('.compact-row select');
      if (a.status !== 'na') {
        old.value = projection.status;
        old.disabled = true;
        old.closest('label').querySelector('span').textContent = 'Stav podľa screeningu';
      }
      view.append(h('h3',{},'Odpovede zo screeningu'),para('Údaje upravíte v screeningu. Nižšie môžete pridať vlastné poznámky.','hint'));
    }
  }
  let syncSheet=()=>{};
  if (w.id === 'k03') {
    const watcher = changeWatcher(context(),schema.fields.find(f=>f.id==='F25'));
    const sync = () => {
      const select = view.querySelector('.compact-row select');
      select.disabled = !!active.purposes?.length && a.status !== 'na';
      select.value = select.disabled ? projectedSheet(active,w.id).status : a.status;
      select.closest('label').querySelector('span').textContent=select.disabled?'Stav podľa účelov':'Stav karty';
    };
    syncSheet=sync;
    view.append(purposeEditor(active,()=>{sync();watcher()},'F25'));
    sync();
  }
  view.append(relatedRecords(context(), w.id, changed));
  for (const p of w.prompts) {
    const parts = p.label.split(' | ');
    if (w.id==='k02' && active.screening) {
      const value=screenPrompts(active)[p.id];
      const block=h('section',{class:'subform'},h('h3',{},p.label),para(value || 'Zatiaľ bez odpovede','prose'));
      const note=field('Vlastné doplnenie',a.prompts,p.id,changed,{rows:2});
      const detail=h('details',{open:!!a.prompts[p.id]},h('summary',{},'Poznámka k bodu'),note);
      block.append(detail);
      view.append(block);
      continue;
    }
    view.append(h('section', {
      class: 'subform'
    }, parts.length > 1 ? h('details', {
      class: 'prompt-context'
    }, h('summary', {}, 'Podmienky bodu: ' + parts[0]), h('p', {}, parts.slice(1).join(' | '))) : null, field(parts[0], a.prompts, p
      .id, changed, {
        rows: 3
      })));
  }
  for (const t of w.tables) {
    const holder = h('section', {
      class: 'subform'
    }, h('h3', {}, w.id === 'k03' ? 'Ďalšie vlastné záznamy' : t.label), h('p', {
      class: 'hint'
    }, w.id === 'k03' ? 'Účely zo sprievodcu sú už zahrnuté v karte. Tu môžete dopísať ďalšie prípady.' : 'Pridajte vlastný riadok pre každú operáciu, účel alebo variant. Zdrojová tabuľka sa nepreberá ako odpoveď.'));
    a.tables[t.id].forEach((row, index) => holder.append(h('article', {
      class: 'table-record'
    }, h('h3', {}, 'Záznam ' + (index + 1)), h('div', {
      class: 'record-grid'
    }, t.headers.map((header, i) => field(header, row.values, i, ()=>{syncSheet();changed()}))), h('div', {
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
  }), link('Otvoriť zdrojový dokument', sourceRoute(w.source), 'link-button'));
  return view;
}
async function exportCurrent(kind) {
  try {
    await flush();
  } catch {
    notice('Uloženie zlyhalo. Na zachovanie rozpracovaného obsahu použite Exportovať neuložený návrh v upozornení hore.');
    return;
  }
  if (kind === 'json') download(serializeBackup([active], schema), exportName('zaloha','json'));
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
  if (all.length !== records.length) notice(
    'Štandardná záloha obsahuje iba kompatibilné DPIA. Ostatné pôvodné záznamy exportujte samostatne na obrazovke Moje DPIA.');
  if (!all.length) {
    notice('Nie je dostupná žiadna uložená DPIA.');
    return;
  }
  const batches = createBackupBatches(all, schema);
  if (batches.length === 1) {
    download(serializeBackup(batches[0], schema), exportName('vsetky-zaloha','json'));
    return;
  }
  await modal('Stiahnutie zálohy po častiach', h('div', {}, h('p', {}, 'Celá záloha má ' + all.length + ' DPIA a je rozdelená do ' +
    batches.length + ' samostatne obnoviteľných častí do 20 MiB.'), h('p', {},
    'Stiahnite každú časť vlastným tlačidlom a uchovajte všetky súbory. Každú časť možno samostatne importovať; obsah externých dôkazov sa nepripája.'
  )), finish => [...batches.map((batch, index) => button('Stiahnuť časť ' + (index + 1) + ' z ' + batches.length, guarded(() => {
    download(serializeBackup(batch, schema), exportName('zaloha-cast-' + (index + 1) + '-z-' + batches.length, 'json'));
  }), 'primary')), button('Zavrieť', () => finish(true))]);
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
  const view = h('div', {
      class: 'editor'
    }, sectionHeading('Podklady a zdroje', 'Metodické podklady, zdrojové referencie a mapa položiek EDPB. Zdrojový stav: 2.12.2026.'),
    note(
      'V zdrojových dokumentoch znamená SYN vlastnú adaptáciu alebo príklad autorov, REF je odkaz na zdroj a EVID označuje podklady organizácie. Každú DPIA prispôsobte nasadeniu a odborne skontrolujte.'
    ));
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
    for (const m of schema.materials.filter(m => (showAllMaterials || m.path.endsWith('.md')) && ((m.title || '') + ' ' + m.path)
        .toLocaleLowerCase(language.ui).includes(libraryFilter.toLocaleLowerCase(language.ui)))) {
      const url = new URL('./podklady/' + m.path, location.href).href,
        cached = offlineStatus?.cached?.includes(url);
      list.append(h('li', {}, materialLink(m), h('div', {
        class: 'meta library-file'
      }, m.path + ' · ' + (m.bytes / 1024 / 1024).toFixed(2) + ' MiB'), h('div', {
          class: 'meta'
        }, m.path.endsWith('.md') ? 'Súčasť povinnej offline prípravy' : cached ? 'Uložené offline' :
        'Offline kópia zatiaľ nie je potvrdená.'), !m.path.endsWith('.md') ? h('div', {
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
  }, sectionHeading('Ochrana dát a inštalácia', 'Konkrétne vlastnosti lokálnej aplikácie a postupy na zachovanie vašich DPIA.'), h(
    'h2', {}, 'Kde sú vaše odpovede'), h('ul', {
    class: 'privacy-list'
  }, h('li', {},
    'Odpovede ostávajú v tomto prehliadači a používateľskom profile. Aplikácia ich nešifruje. Neposiela ich autorovi, serveru ani vzdialenému modelu a nepoužíva analytiku.'
  ), h('li', {},
    'Úložisko prehliadača nie je automatická záloha. Prehliadač alebo používateľ ho môže odstrániť. Súkromný režim a obmedzená kapacita môžu ukladanie obmedziť.'
  ), h('li', {},
    'Pri chybe uloženia zostáva aktuálny návrh v pamäti otvorenej karty. Pred jej zavretím použite export návrhu. Pri súbehu kariet sa staršia revízia neprepíše potichu.'
  ), h('li', {}, 'Register podkladov uchováva iba popisy a odkazy. Súbory dôkazov zálohujte samostatne.'), h('li', {},
    'GitHub Pages môže zaznamenať IP návštevy a požiadavky na verejné súbory. Aplikácia neodosiela text DPIA v požiadavkách, URL ani cookies.'
  ), h('li', {},
    'Rôzne projektové cesty GitHub Pages na rovnakom origin majú spoločnú bezpečnostnú hranicu. Názov databázy podľa cesty obmedzí nechcené miešanie; nie je bezpečnostná izolácia pred inou aplikáciou toho istého originu. Chráňte prístup k profilu a dôverujte celému hostiteľskému originu.'
  )), h('h2', {}, 'Záloha a obnova'), h('ol', {
    class: 'privacy-list'
  }, h('li', {},
    'V otvorenej DPIA vyberte Dokument a potom Záloha JSON. Na stránke Moje DPIA môžete zálohovať všetky posúdenia naraz.'), h(
    'li', {}, 'Uložte súbor na vlastné chránené miesto a samostatne zachovajte súkromné prílohy.'), h('li', {},
    'Na obrazovke Moje DPIA zvoľte Obnoviť zo zálohy a vyberte súbor JSON. Po úplnom overení potvrďte vytvorenie nových kópií.'), h(
    'li', {},
    'Jednu DPIA vymažete potvrdením na obrazovke Moje DPIA. Vymazanie dát lokality v nastavení prehliadača odstráni aj úložisko aplikácie. Najprv vytvorte a overte zálohu.'
  )), h('h2', {}, 'Používanie bez siete'), h('p', {},
    '„Pripravené offline“ sa zobrazí po uložení aplikácie, pomôcok, metodických dokumentov a licencií. Odkazy na originálne publikácie vydavateľov potrebujú sieť.'
  ), h('p', {}, offlineStatus?.ready ? 'Povinná offline sada je pripravená v tejto inštalácii.' :
    'Príprava offline sady zatiaľ nie je potvrdená. Neodpájajte sa, kým sa nezobrazí pripravené.'), button(
    'Overiť offline pripravenosť', guarded(async () => {
      await refreshOfflineStatus();
      render();
    })), offlineStatus?.update ? button('Použiť pripravenú aktualizáciu', guarded(async () => {
    await flush();
    await activateUpdate();
    location.reload();
  }), 'primary') : null, h('h2', {}, 'Nainštalovať aplikáciu'), h('p', {},
    'Inštalácia závisí od prehliadača. V podporovanom prehliadači použite jeho ponuku Nainštalovať aplikáciu alebo Pridať na plochu. Na iPhone/iPade sa zvyčajne používa Zdieľať → Pridať na plochu. Ak prehliadač ponúka vlastnú inštalačnú výzvu, zobrazí sa aj tlačidlo v päte stránky.'
  ), h('p', {},
    'Na verejnom hostingu je potrebné HTTPS. Na lokálny test použite server na localhost; samotné otvorenie index.html zo súboru neaktivuje PWA.'
  ), h('h2', {}, 'Kapacita a uchovanie'));
  const estimate = h('p', {
    class: 'hint'
  }, 'Kapacitu určuje prehliadač.');
  view.append(estimate);
  navigator.storage?.estimate?.().then(e => {
    estimate.textContent = 'Aktuálne využitie celého originu približne ' + ((e.usage || 0) / 1024 / 1024).toFixed(1) +
      ' MiB z odhadovanej kvóty ' + ((e.quota || 0) / 1024 / 1024).toFixed(0) +
      ' MiB. Tento údaj sa týka aj iných aplikácií rovnakého originu.';
  });
  if (navigator.storage?.persist) view.append(button('Požiadať prehliadač o trvalejšie uloženie', guarded(async () => {
    const ok = await navigator.storage.persist();
    notice(ok ? 'Prehliadač udelil trvalejšie uloženie. Stále pravidelne exportujte JSON.' :
      'Prehliadač trvalejšie uloženie neudelil. Používajte pravidelné JSON zálohy.');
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

function context() {
  return {
    p: active,
    s: schema,
    changed,
    render,
    sourceRoute,
    notice,
    guarded,
    flush,
    backup: () => exportCurrent('json'),
    backupAll
  };
}

function render() {
  const version = ++renderVersion;
  // Do not open a confidential assessment implicitly after a reload.
  if (!active && location.hash && !['projects','example','settings','library'].includes(route().split('/')[0]))
    history.replaceState(null, '', '#projects');
  savedState();
  navigation();
  const [name, id, sub, extra] = route().split('/');
  const ctx = context();
  let view;
  if (name === 'projects') view = projectsView();
  else if (name === 'example') view = exampleView();
  else if (name === 'library') {
    let path = '',
      anchor = '';
    try {
      path = decodeURIComponent(id || '');
      anchor = decodeURIComponent(sub || '')
    } catch {}
    view = libraryView(path, anchor, version);
  } else if (name === 'settings') view = settingsView();
  else if (!active) view = projectsView();
  else if (active.screenOnly || name==='screening') view = screenView(ctx, name==='screening' ? id : active.screenStep);
  else if (name === 'guide' && order.includes(id || active.guide?.last) && !questions[id || active.guide?.last]) view = recordsView(ctx,
    id || active.guide.last);
  else if (name === 'guide' || name === 'overview') view = guideView(ctx, id, sub, extra);
  else if (name === 'topics' || name === 'expert') view = topicIndex(ctx, name === 'expert');
  else if (name === 'fields') {
    view = fieldsView(id);
    view.prepend(div('actions', jump('Odborný prehľad', 'expert', 'textlink', 'back'), jump('Vrátiť sa do sprievodcu', 'guide')));
    if (sub) requestAnimationFrame(() => document.getElementById('field-' + sub)?.scrollIntoView());
  } else if (name === 'worksheets') {
    view = worksheetsView(id);
    view.prepend(div('actions', jump('Späť k otázkam', Object.hasOwn(questions, sub) ? 'guide/' + sub : 'topics', 'textlink', 'back'), jump(
      'Odborný prehľad', 'expert')));
    view.append(div('actions', jump('Vrátiť sa k otázkam', Object.hasOwn(questions, sub) ? 'guide/' + sub : 'topics',
      'link-button primary')));
  } else if (['risks', 'controls', 'evidence', 'gates'].includes(name)) view = recordsView(ctx, name, id, sub);
  else if (name === 'review' || name === 'todo') view = tasksView(ctx, sub);
  else if (name === 'document' || name === 'export') view = documentView(ctx, id, sub);
  else view = topicIndex(ctx);
  content.replaceChildren(view);
  document.title = active ? 'AgentDPIA — posúdenie' : 'AgentDPIA';
}
window.addEventListener('hashchange', () => {
  notice('');
  flush().catch(() => {}).finally(() => {
    render();
    window.scrollTo(0, 0);
    content.focus({
      preventScroll: true
    });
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
document.querySelector('#install-button').addEventListener('click', () => installApp().catch(error => notice(error.message)));
onOfflineStatus(status => {
  offlineStatus = status;
  const el = document.querySelector('#offline-state');
  el.classList.toggle('ready', !!status.ready);
  el.textContent = status.unsupported ? 'Offline režim tento prehliadač nepodporuje' : status.ready ? 'Pripravené offline' + (status
    .update ? ' · dostupná aktualizácia' : '') : status.error ? 'Offline príprava sa nepodarila' : 'Pripravujem offline podklady…';
});
async function start() {
  document.documentElement.lang = language.ui;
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
    content.replaceChildren(sectionHeading('Aplikáciu sa nepodarilo načítať'), h('p', {}, error.message), h('p', {},
      'Spustite lokálny server alebo skontrolujte nahratie všetkých súborov na hostingu. Dáta prehliadača nemažte bez zálohy.'));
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
