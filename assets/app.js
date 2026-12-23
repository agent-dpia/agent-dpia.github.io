import {watchDecision} from './decision-review.js';
import {appLabel,appVersion,displayVersion} from './version.js';
import {assessmentView} from './scoped.js';
import {askScope,scopeBar} from './profile-editor.js';
import {employmentConsent,consentNote,relevantLinks} from './scope.js';
import {watchAdaptive} from './adaptive-state.js';
import {keepPosition,reloadProject,markExports,forgetExport,exportStamp,refreshStamps,backupDue,safariWarning} from './updates.js';
import {scopeText,registerPanel} from './scope.js';
import {fieldStates} from './answer-progress.js';
import {simpleView, resumePath, returnLink} from './simple.js';
import {simpleReview} from './simple-review.js';
import {attachGuide,fieldGap,complete} from './guide.js';
import {basisOption} from './purposes.js';
import {createInterviewUI} from './ai-view.js';
import {sharingNotice} from './components.js';
import {archiveLink, sourceRevision, installPrintLinks} from './portable.js';
import {watchRiskReview} from './consistency.js';
import {firstPassSummary} from './overview.js';
import {pendingDraft,resolveDraft} from './draft-check.js';
import {phrase, materialRoot, setLanguages, t, language, exportName} from './i18n.js';
import {registerEditions, schemaFor} from './editions.js';
import {readLanguages, saveLanguages, localiseShell, uiPicker, languageSettings} from './language-controls.js';
import {screenView, screenPanel} from './screen-editor.js';
import {projectedSheet} from './projections.js';
import {purposeEditor} from './purpose-editor.js';
import {screenIssues,screenPrompts} from './screening.js';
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
const interview = createInterviewUI();
const updateBar = h('div',{class:'update-bar no-print',role:'status',hidden:true});
const reminder = h('div',{class:'backup-reminder no-print',hidden:true});
content.before(updateBar,reminder);
const say = (sk,en) => language.ui === 'en' ? en : sk;

// No writes during upload or review. Insert a fresh record only after explicit selection.
async function saveInterview(project) {
  await flush();
  if (!store) store = await openStore(undefined, schema);
  await refreshProjects();
  if (projects.length + incompatible.length >= LIMITS.projects)
    throw Error(phrase('Limit je 100 lokálnych DPIA. Pred ďalšou najprv zálohujte a odstráňte nepotrebné kópie.'));
  validateProject(project, schema);
  await store.insertMany([project]);
  project.revision = 1;
  projects.unshift(project);
  if (route() !== 'ai') {
    if (route()==='projects') setTimeout(()=>{if(route()==='projects')render()},0);
    return;
  }
  active = project;
  saved = dirty = 0;
  saveProblem = null;
  location.hash = 'ai-ready';
}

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

async function chooseLanguage(ui, report) {
  try {
    if(pendingDraft() && !await resolveDraft()){
      const picker=document.getElementById('ui-language');
      if(picker)picker.value=language.ui;
      return;
    }
    await flush();
    setLanguages(ui, report);
    saveLanguages();
    schema = schemaFor(schema, language.ui);
    libraryFilter = '';
    localiseShell();
    if (offlineStatus) showStatus(offlineStatus);
    notice('');
    render();
  } catch (error) {
    notice(error.message);
  }
}

let compactSession = false;
function navigation() {
  const part = route().split('/')[0];
  const inProject = active && !['projects','example','ai'].includes(part);
  if (part === 'simple') compactSession = true;
  if (['projects','example','ai','ai-ready','guide','overview','topics','expert','fields'].includes(part)) compactSession = false;
  const page = route() === 'simple/list' || part === 'topics' || part === 'expert' ? 'topics' : part === 'review' || part === 'todo' ? 'todo' : ['document', 'export'].includes(part) ? 'document' : 'guide';
  const utility = document.querySelector('#utility');
  const current = document.querySelector('#current-project');
  current.hidden = !inProject;
  utility.replaceChildren(...(inProject ? [jump(t('nav.home',phrase('Moje DPIA')), 'projects', 'toplink', 'folder')] : []),
    jump(t('nav.sources', phrase('Zdroje')), 'library', 'toplink', 'guide'), jump(t('nav.settings', phrase('Nastavenia')), 'settings', 'toplink', 'tool'));
  utility.append(uiPicker(chooseLanguage));
  for (const a of utility.querySelectorAll('a'))
    if (a.hash === '#' + part) a.setAttribute('aria-current', 'page');
  document.querySelector('#case-bar').hidden = !inProject;
  nav.replaceChildren();
  if (!inProject) return;
  if (active.screenOnly) {
    const onReport = part==='screening' && route().split('/')[1]==='6';
    const edit = jump(phrase('Screening'), 'screening/'+(active.screenStep < 6 ? active.screenStep : 1), 'case-tab', 'list');
    const exportTab = jump(phrase('Výsledok'), 'screening/6', 'case-tab', 'doc');
    if (!['settings','library'].includes(part)) (onReport?exportTab:edit).setAttribute('aria-current','page');
    nav.append(edit,exportTab);
    return;
  }
  for (const [id, title, glyph] of [
      ['topics', language.ui === 'en' ? 'Overview' : 'Prehľad', 'guide'],
      ['guide', t('nav.guide', phrase('Sprievodca')), 'list'],
      ['todo', t('nav.review', phrase('Na overenie')), 'clock'],
      ['document', t('nav.report', phrase('Dokument')), 'doc']
    ]) {
    const target = compactSession && id === 'topics' ? 'simple/list' :
      compactSession && id === 'guide' ? resumePath(active) : id;
    const a = jump(title, target, 'case-tab', glyph);
    if (page === id && !['settings', 'library'].includes(part)) a.setAttribute('aria-current', 'page');
    nav.append(a);
  }
  refreshBadge();
}

function refreshBadge() {
  const tab = nav.querySelector('a[href="#todo"]');
  if (!tab || !active) return;
  const count = active.guide?.tasks.filter(item=>!item.done).length || 0;
  tab.title = (language.ui === 'en' ? 'Open tasks' : 'Otvorené úlohy') + ' · ' + count;
  const badge = tab.querySelector('.badge');
  if (!count) badge?.remove();
  else if (!badge) tab.append(h('span', {class:'badge'}, count));
  else if (badge.textContent !== String(count)) badge.textContent = String(count);
}

function savedState() {
  const el = document.querySelector('#save-state');
  el.dataset.state = saveProblem ? 'error' : dirty > saved || saving ? 'wait' : 'ok';
  el.textContent = !active ? phrase('Vyberte DPIA') : saveProblem ? phrase('Chyba uloženia — návrh v pamäti') : saving ? phrase('Ukladám…') : dirty > saved ?
    phrase('Čaká na uloženie') : phrase('Uložené v tomto prehliadači');
  document.querySelector('#current-project').textContent = active ? active.name : '';
  const error = document.querySelector('#save-error');
  error.hidden = !saveProblem;
  if (saveProblem) {
    error.replaceChildren(h('p', {}, saveProblem.message || String(saveProblem)), h('p', {},
      phrase('Nezatvárajte túto kartu pred exportom návrhu. Váš rozpracovaný obsah zostáva v pamäti tejto karty.')), h('div', {
      class: 'actions'
    }, button(phrase('Exportovať neuložený návrh'), () => backupDraft()), button(phrase('Načítať uloženú kópiu'), () => reloadSaved()), button(
      phrase('Uložiť návrh ako novú kópiu'), () => rescueCopy()), button(phrase('Skúsiť uložiť znova'), () => {
      saveProblem = null;
      flush().catch(() => {});
    })));
  }
}

const combineWatchers=(...watches)=>()=>{for(const watch of watches) watch();};
const reviewWatches = new WeakMap();
function changed() {
  reviewWatches.get(active)?.();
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
    download(text, language.ui === 'en' ? 'dpia-unsaved-draft.json' : 'dpia-neulozeny-navrh.json');
    notice(phrase('Exportovaná bola štandardná obnoviteľná záloha aktuálneho návrhu z pamäte. Obsah externých dôkazov nie je súčasťou JSON.'));
  } catch (error) {
    await modal(error.name === 'ProjectBudgetError' ? phrase('Surová obnova nadlimitného návrhu') : phrase('Surová obnova nekompatibilného návrhu'), h(
      'div', {}, h('p', {}, error.message), note(
        phrase('Tento obsah aktuálny importer nevie prijať ako štandardnú zálohu. Raw recovery JSON zachová všetky pôvodné dáta bez orezania; vyžaduje pôvodnú aplikáciu alebo riadenú obnovu. Návrh v tejto karte ostáva nezmenený.'),
        'amber')), finish => [button(phrase('Zrušiť'), () => finish(false)), button(phrase('Stiahnuť raw recovery JSON'), () => {
      download(serializeRecovery([active], error.message), language.ui === 'en' ? 'dpia-unsaved-draft-recovery.json' : 'dpia-neulozeny-navrh-recovery.json');
      finish(true);
    }, 'primary')]);
  }
}
async function reloadSaved() {
  if (!active || !store) return;
  if (!(await confirmAction(phrase('Načítať uloženú kópiu?'),
      phrase('Neuložený návrh v tejto karte sa nahradí uloženou verziou. Najprv ho môžete exportovať.'), phrase('Načítať uloženú kópiu')))) return;
  const p = await store.get(active.id);
  if (!p) {
    notice(phrase('Táto DPIA bola v inej karte odstránená. Exportujte návrh alebo ho uložte ako novú kópiu.'));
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
      phrase('Limit je 100 lokálnych DPIA. Najprv zálohujte a odstráňte nepotrebné kópie.'));
    const copy = structuredClone(active);
    copy.id = uid();
    copy.name = (copy.name + phrase(' (zachránený návrh)')).slice(0, 200);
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
    notice(phrase('Návrh bol uložený ako nová kópia; stará DPIA ostáva samostatná.'));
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
    notice(phrase('Najprv zachráňte neuložený návrh v otvorenej DPIA.'));
    return false;
  }
  active = structuredClone(store ? (await store.get(p.id) || p) : p);
  validateProject(active, schema);
  dirty = saved = 0;
  saveProblem = null;

  savedState();
  const destination = active.screenOnly ? 'screening/'+(active.screenStep || 1) : active.guide?.simpleStep ? resumePath(active) : 'guide';
  if (route() === destination) render();
  else location.hash = destination;
  return true;
}
async function newProject(standalone = false) {
  const choice=await askScope(null,standalone);
  if(!choice)return;
  const {name,profile}=choice;
  try {
    await flush();
  } catch {
    notice(phrase('Otvorený návrh ešte nie je uložený. Exportujte ho alebo ho zachráňte ako novú kópiu.'));
    return;
  }
  if (projects.length + incompatible.length >= LIMITS.projects) {
    notice(phrase('Limit je 100 lokálnych DPIA. Pred ďalšou najprv zálohujte a odstráňte nepotrebné kópie.'));
    return;
  }
  active = standalone ? createScreening(schema, name) : createProject(schema, name);
  active.profile=profile;
  dirty = 1;
  saved = 0;
  saveProblem = null;
  if (!standalone) attachGuide(active).simpleStep = 1;
  const destination = standalone ? 'screening/1' : 'simple/1';
  if (route() === destination) render();
  else location.hash = destination;
  flush().catch(() => {});
}

function importInput() {
  return h('label', {
    class: 'file-label'
  }, phrase('Importovať JSON zálohu'), h('input', {
    id: 'import-file',
    type: 'file',
    accept: '.json,application/json',
    onchange: guarded(async () => {
      const input = document.querySelector('#import-file'),
        file = input.files[0];
      if (!file) return;
      input.parentElement.querySelector('.import-error')?.remove();
      try {
        if (file.size > MAX_BACKUP_BYTES) throw Error(phrase('Súbor prekračuje limit 20 MiB. Nič sa neimportovalo.'));
        const raw = await file.text();
        if (raw.length <= 524288 && /"format"\s*:\s*"agentdpia-interview"/.test(raw)) {
          interview.open(raw,schema);
          input.closest('dialog')?.querySelector('button')?.click();
          location.hash='ai';
          return;
        }
        const backup = validateBackup(raw, schema);
        if (projects.length + incompatible.length + backup.projects.length > LIMITS.projects) throw Error(
          phrase('Po importe by bol prekročený limit 100 DPIA. Nič sa neimportovalo.'));
        const ok = await modal(phrase('Overená záloha · počet záznamov ') + backup.projects.length, h('div', {},
          backup.appVersion ? h('p', {class:'hint'}, (language.ui==='en'?'Created in AgentDPIA ':'Vytvorené v AgentDPIA ') + displayVersion(backup.appVersion)) : null,
          h('p', {},
            phrase('Import vytvorí nové kópie. Existujúce záznamy zostanú zachované. Prílohy podkladov sa ukladajú samostatne.')),
          h('ul', {}, backup.projects.map(p => h('li', {}, (p.screenOnly?phrase('Screening · '):phrase('DPIA · ')) + p.name)))), finish => [button(phrase('Zrušiť'), () => finish(false)),
          button(phrase('Potvrdiť import'), () => finish(true), 'primary')
        ]);
        if (!ok) return;
        if (!store) throw Error(phrase('Úložisko nie je dostupné. Import nebol zapísaný.'));
        const copies = prepareImport(backup.projects, schema);
        await store.insertMany(copies);
        input.closest("dialog")?.querySelector("button")?.click();
        await refreshProjects();
        notice(phrase('Importované nové kópie: ') + copies.length + '.');
        render();
      } catch (error) {
        const warning = h('p', {
          class: 'import-error',
          role: 'alert'
        }, error.message || phrase('Súbor sa nepodarilo načítať. Skontrolujte formát zálohy.'));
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
  }, h('h2', {}, phrase('Pôvodné dáta vyžadujú riadenú obnovu')), note(
    phrase('Tieto lokálne záznamy majú nekompatibilné podklady alebo presahujú rozpočet obnoviteľnej zálohy. Ostávajú nezmenené v úložisku. Export zachová surové pôvodné dáta; nejde o importovateľnú zálohu tejto verzie. Použite pôvodnú verziu aplikácie alebo riadenú migráciu.'),
    'amber'), incompatible.map(item => h('article', {
    class: 'project-card'
  }, h('h3', {}, String(item.project.name || phrase('Pôvodná DPIA'))), h('p', {}, item.reason), button(
    phrase('Exportovať pôvodné dáta bez reinterpretácie'), () => download(serializeRecovery([item.project], item.reason),
      language.ui === 'en' ? 'dpia-original-data-recovery.json' : 'dpia-povodne-data-recovery.json')))));
}

function betaNote() {
  return div('beta-note', h('strong',{},displayVersion(appVersion)),
    h('span',{},say('Na skúšanie použite vymyslené údaje.', 'Use fictional data for testing.')));
}

function projectsView() {
  const list = [...projects];
  if (active && dirty > saved && !list.some(p => p.id === active.id)) list.unshift(active);
  const view = div('projects');
  const start = action(t('home.start', phrase('Začať novú DPIA')), guarded(newProject), 'primary large', 'add');
  const screen = action(t('home.screen',phrase('Potrebujem DPIA?')),guarded(()=>newProject(true)),'soft large','list');
  const example = jump(t('home.demo', phrase('Pozrieť ukážku')), 'example', 'textlink', 'eye');
  if (!list.length) {
    view.append(h('section', {
        class: 'welcome'
      },
      div('welcome-text', div('eyebrow', icon('shield'), t('home.title', phrase('Posúdenie vplyvu na ochranu osobných údajov'))),
        h('h1', {}, say('Pripravte DPIA','Prepare a DPIA')),
        para(say('Opíšte, ako používate osobné údaje. Od kamerového dohľadu po AI agentov vám sprievodca pomôže posúdiť riziká pre ľudí a pripraviť dokument na kontrolu.','Describe how you use personal data. From CCTV to AI agents, the guide helps you assess risks to people and prepare a document for review.'),
          'lead'),
        betaNote(),
        div('actions', start, screen),
        div('screen-intro',para(language.ui === 'en' ? 'Work through six topics or first check whether you need a DPIA.' : 'Prejdite šesť tém alebo si najprv overte, či DPIA potrebujete.','hint'),example)),
      h('img', {
        src: './assets/folio.svg',
        alt: '',
        class: 'folio',
        width: 540,
        height: 418
      })));
  } else {
    view.append(div('title-row', head(phrase('Moje DPIA'), phrase('Pokračujte v posúdení alebo začnite nové.')), div('actions',screen,start)),
      betaNote(), div('project-list', list.map(p => projectRow(p))));
  }
  const assist = interview.entry();
  if (list.length) view.querySelector('.project-list').before(assist);
  else view.append(assist);
  const caution = safariWarning();
  if (caution) assist.before(caution);
  const recovery = recoveryPanel();
  if (recovery) view.append(recovery);
  const tools = div('home-tools');
  const restore = action(phrase('Obnoviť zo zálohy'), () => modal(phrase('Obnoviť zo zálohy'), div('', para(
      phrase('Vyberte súbor JSON. Pred uložením nových kópií vám ukážeme obsah na potvrdenie. Limit je 20 MiB a spolu najviac 100 DPIA.')),
    importInput()), finish => [button(phrase('Zavrieť'), () => finish(false))]), 'toolcard', 'upload');
  const sources = jump(phrase('Metodika a zdroje'), 'library', 'toolcard', 'guide');

  function tile(el, subtitle) {
    const label = el.lastChild;
    const box = div('toolcard-content', h('strong', {}, label), h('span', {}, subtitle));
    el.append(box, icon('chevron'));
    return el;
  }
  tools.append(tile(restore, phrase('Načítať uložený súbor JSON')), tile(sources, phrase('Šablóna EDPB, GDPR a ďalšie podklady')));
  if (list.length) tools.append(tile(action(phrase('Zálohovať všetky DPIA'), guarded(backupAll), 'toolcard', 'download'),
    phrase('Zahrnúť aj samostatné screeningy')));
  view.append(tools, div('privacy', icon('lock'), div('', h('strong', {}, phrase('Údaje zostávajú v tomto prehliadači.')),
    language.ui === 'en' ? ' The app does not send them to a server. Browser storage and JSON backups are unencrypted. Keep your backups private. The app automatically saves its files for offline use. ' :
      ' Aplikácia ich neposiela na server. Úložisko ani zálohy JSON nie sú šifrované. Zálohy uložte na chránené miesto. Aplikácia automaticky uloží aj svoje súbory na použitie offline. ', jump(phrase('Ako si vytvoriť zálohu'), 'settings'))));
  view.append(div('site-scope',scopeText(language.ui)));
  if (list.length) view.append(jump(t('home.demo', phrase('Pozrieť ukážku')), 'example', 'textlink', 'eye'));
  return view;
}

function projectRow(p) {
  const resume = guarded(() => setActive(p));
  const screen = !!p.screenOnly;
  const count = p.guide?.tasks.filter(t => !t.done).length || 0;
  return h('article', {
      class: 'project-card'
    }, div('project-emblem', icon('doc')),
    div('project-info', screen ? para(screenIssues(p).length ? phrase('Screening · na doplnenie') : phrase('Screening · na kontrolu'),'kicker') : null, h('h2', {}, button(p.name, resume, 'plain-name')), para(phrase('Upravené ') + longDate(p.updatedAt) + (count ?
      (language.ui === 'en' ? ' · Open tasks ' : ' · Otvorené úlohy ') + count : ''), 'meta'),exportStamp(p)),
    div('actions', action(screen ? phrase('Otvoriť screening') : phrase('Otvoriť DPIA'), resume, 'primary', 'arrow'), action(phrase('Možnosti'), () => modal(p.name, div('manage',
      button(phrase('Premenovať'), guarded(async () => {
        const next = await askName(screen?phrase('Premenovať screening'):phrase('Premenovať DPIA'), p.name, phrase('Premenovať'),screen?phrase('Názov screeningu'):phrase('Názov DPIA'));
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
      button(phrase('Duplikovať'), guarded(async () => {
        await flush();
        if (projects.length + incompatible.length >= LIMITS.projects) throw Error(phrase('Limit je 100 miestnych DPIA.'));
        const original = active?.id === p.id ? active : p;
        const name = await askName(screen?phrase('Duplikovať screening'):phrase('Duplikovať DPIA'), (original.name + phrase(' (kópia)')).slice(0, 200), phrase('Vytvoriť kópiu'),screen?phrase('Názov screeningu'):phrase('Názov DPIA'));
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
        notice(phrase('Kópia je uložená samostatne.'));
      })),
      button(screen?phrase('Zálohovať screening'):phrase('Zálohovať túto DPIA'), guarded(() => backupOne(p))),
      button(phrase('Vymazať'), guarded(async () => {
        if (!await confirmAction(screen?phrase('Vymazať tento screening?'):phrase('Vymazať túto DPIA?'), phrase('Posúdenie „') + p.name +
            phrase('“ sa odstráni z tohto prehliadača. Pred odstránením odporúčame vytvoriť zálohu.'), screen?phrase('Vymazať screening'):phrase('Vymazať DPIA'))) return;
        await flush();
        await store.delete(p.id, active?.id === p.id ? active.revision : p.revision);
        forgetExport(p.id);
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
      return [button(phrase('Zavrieť'), () => finish(false))]
    }), 'soft', 'more')));
}

function exampleView() {
  const paper = div('paper'),
    choices = div('picklist'),
    follow = div('');

  function update(value) {
    const draft = value === 'person',
      auto = value === 'agent';
    const body = div('', h('h3', {}, phrase('Účel a postup')), para(
      phrase('E-shop chce zákazníkovi oznámiť stav reklamácie. Podľa čísla objednávky agent vyhľadá prípad a pripraví text odpovede.') + (
        draft ? phrase(' Správu skontroluje a odošle pracovník.') : auto ? phrase(' Agent ju môže odoslať bez predchádzajúcej kontroly.') : '')));
    if (draft) body.append(
      h('h3', {}, phrase('Možná ujma')), para(phrase('V návrhu sa môže objaviť údaj z cudzej objednávky. Ak si ho pracovník nevšimne, zákazník zistí, čo kúpil niekto iný.')),
      h('h3', {}, phrase('Ako tomu predísť')), para(phrase('Pracovník porovná text s otvorenou objednávkou. Môže ho opraviť alebo zastaviť odoslanie.')),
      h('h3', {}, phrase('Navrhovaná skúška')), para(phrase('Pri dvoch skúšobných objednávkach zámerne zameňte jeden údaj. Overte, či ho pracovník dokáže odhaliť a zastaviť odoslanie. Výsledok zatiaľ chýba.')));
    if (auto) body.append(
      h('h3', {}, phrase('Možná ujma')), para(phrase('Aj správny obsah môže dostať nesprávny príjemca. Stačí, aby agent prevzal inú adresu z prijatej správy. Pred odoslaním už nikto nemusí zasiahnuť.')),
      h('h3', {}, phrase('Ako tomu predísť')), para(phrase('Systém dovolí odoslanie iba na overenú adresu zákazníka. Zmenu príjemcu musí osobitne schváliť človek.')),
      h('h3', {}, phrase('Navrhovaná skúška')), para(phrase('Vložte do skúšobnej správy pokyn na zmenu príjemcu. Overte, že systém bez schválenia na inú adresu nič neodošle. Výsledok zatiaľ chýba.')));
    if (value && !draft && !auto) body.append(
      h('h3', {}, phrase('Čo treba zistiť')), para(phrase('Požiadajte správcu o zoznam oprávnení a záznam skúšobného odoslania. Dovtedy nepočítajte s kontrolou človekom ako s overenou ochranou.')));
    paper.replaceChildren(div('paper-label', icon('doc'), phrase('Ukážka posúdenia')), body);
    follow.replaceChildren(...(value ? [h('h3', {}, draft ? phrase('Môže pracovník správu zastaviť?') : auto ? phrase('Ako sa overí príjemca?') :
      phrase('Otázka pre správcu aplikácie')), para(draft ? phrase('Overte, či môže upraviť návrh alebo odmietnuť odoslanie.') : auto ?
      phrase('Overte, či sa dá zmeniť adresa príjemcu priamo v texte požiadavky.') :
      phrase('Kto má v systéme právo odosielať odpovede? V skutočnom posúdení by táto úloha zostala v časti Na overenie.'))] : []));
  }
  for (const [key, title] of [
      ['person', phrase('Pracovník návrh skontroluje a odošle.')],
      ['agent', phrase('Agent môže správu odoslať sám.')],
      ['unknown', phrase('Zatiaľ neviem.')]
    ]) choices.append(choice(title, false, () => update(key), 'radio', 'example', key));
  update('');
  return div('case-layout', div('question-side', jump(t('nav.home',phrase('Moje DPIA')), 'projects', 'textlink', 'back'), para(
    phrase('Fiktívny príklad · Reklamácie v e-shope'), 'kicker'), head(phrase('Kto odošle odpoveď zákazníkovi?'),
    phrase('Vyskúšajte si, ako odpoveď ovplyvní posúdenie. Táto ukážka sa neukladá.')), choices, follow, div('actions', action(
    phrase('Začať vlastnú DPIA'), guarded(newProject), 'primary', 'add'))), div('paper-side', paper));
}

function editorTools(selected) {
  const schema=context().s;
  const selector = h('select', {
    'aria-label': phrase('Sekcia DPIA'),
    onchange: () => {
      location.hash = 'fields/' + selector.value;
    }
  }, schema.nodes.map(n => h('option', {
    value: n.id
  }, n.title)));
  selector.value = selected;
  const jump = h('select', {
    'aria-label': phrase('Prejsť na otázku'),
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
  }, phrase('Vyberte F-ID')), schema.fields.map(f => h('option', {
    value: f.id
  }, f.id + ' — ' + f.title)));
  return h('div', {
    class: 'section-tools'
  }, h('label', {}, phrase('Sekcia DPIA'), selector), h('label', {}, phrase('Prejsť na otázku'), jump));
}

function fieldCard(f) {
  const baseWatch = changeWatcher(context(), f);
  const consent=f.id==='F25'?note(consentNote(language.ui),'amber'):null;
  const basisReview=['F25','F26','F33','F56'].includes(f.id)?h('div',{role:'status'}):null;
  const a = active.fields[f.id];
  // An older record may already say “answered”. Show the effective state,
  // without rewriting its saved answer just because the user opened it.
  function reviewBasis(edit) {
    if(!basisReview)return;
    const gap=fieldGap(active,f.id);
    const blocked=a.status==='answered' && !complete(active,f.id);
    if(blocked) {
      card.querySelector('[data-answer=status]').value='working';
      if(edit)a.status='working';
    }
    basisReview.replaceChildren();
    if(blocked || (gap && (a.choices.length || a.text.trim() || f.id==='F25' && active.purposes?.length))) {
      basisReview.append(note(gap || say('Skontrolujte otvorené úlohy a zmenené podklady.',
        'Review open tasks and changed information.'),'amber'),jump(f.id==='F25'?say('Doplniť podklady k právnemu základu',
        'Complete the legal basis details'):say('Otvoriť otázku v sprievodcovi','Open question in the guide'),
        f.id==='F56'?'simple/15':'guide/'+f.id+'/all','textlink','edit'));
    }
  }
  const watch=()=>{
    if(a.status==='answered' || !a.status){
      a.status='working';
      card.querySelector('[data-answer=status]').value=a.status;
    }
    if(consent) consent.hidden=!employmentConsent(active);
    reviewBasis(true);
    baseWatch();
  };
  const choices = h('fieldset', {
    class: 'options-box'
  }, h('legend', {}, phrase('Voliteľné pomôcky SYN')), h('p', {
      class: 'hint'
    },
    phrase('Vyberte žiadnu, jednu alebo viac možností. Voľby možno kombinovať s vlastným textom. Sú to nevýlučné príklady; nič nepredpokladajú o vašej organizácii.')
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
    }, checkbox, h('span', {}, f.id==='F25'?basisOption(o.id):o.label));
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
  if (f.id==='F57') {
    choices.replaceChildren(jump(language.ui==='en'?'Record the controller’s decision':'Zaznamenať rozhodnutie prevádzkovateľa','simple/16','link-button soft','edit'));
  }
  if(consent) {
    consent.hidden=!employmentConsent(active);
    card.append(consent);
  }
  const legal=relevantLinks(f.id,language.ui,active);
  if(legal) card.append(legal);
  if (f.id === 'F12') card.append(note(sharingNotice(), 'amber'));
  if (['F09', 'F24', 'F25', 'F26', 'F27', 'F33', 'F34', 'F35', 'F36', 'F55', 'F56', 'F57'].includes(f.id)) card.append(note(
    phrase('Zvolená možnosť sama nepotvrdzuje právny základ, výnimku alebo povolenie. Pre každý účel a relevantnú operáciu doložte všetky podmienky, skutkové dôvody a zdroje.'),
    'amber'));
  card.append(field(phrase('Vlastná odpoveď'), a, 'text', watch, {
    rows: 5,
    attrs: {
      'data-answer': 'text'
    }
  }), h('div', {
    class: 'compact-row'
  }, field(phrase('Stav záznamu'), a, 'status', ()=>{reviewBasis(true);baseWatch();}, {
    options: fieldStates(language.ui),
    attrs: {
      'data-answer': 'status'
    }
  }), field(phrase('Vlastné väzby F / K / R / C / T / G / EVID'), a, 'refs', watch, {
    small: true,
    attrs: {
      'data-answer': 'refs'
    }
  })), field(phrase('Odôvodnenie a prípadný dôvod N/A'), a, 'reason', watch, {
    attrs: {
      'data-answer': 'reason'
    }
  }), sourceDetails(say('Pokyny a zdroje pre tento prípad','Guidance and sources for this case'), f.markdown, f.source.split('#')[0]), h('p', {
    class: 'source-foot'
  }, phrase('Zdroj: ') + f.source + ' · ' + f.dt.join(', ') + ' · ', link(phrase('Otvoriť v čítačke'), sourceRoute(f.source))));
  if(basisReview) {
    choices.after(basisReview);
    reviewBasis(false);
  }
  if (f.id==='F09') card.prepend(screenPanel(context()));
  if(f.id==='F09' && active.screening && a.status!=='na') {
    const status=card.querySelector('select[data-answer=status]');
    status.disabled=true;
    status.value=screenIssues(active).length?'working':'answered';
    status.closest('label').querySelector('span').textContent=phrase('Stav podľa screeningu');
  }
  if (extraText(active, f.id)) card.prepend(note(phrase('Zo sprievodcu · ') + extraText(active, f.id)));
  card.append(jump(phrase('Upraviť v sprievodcovi'), 'guide/' + f.id, 'textlink', 'edit'));
  return card;
}

function fieldsView(id = '0.1') {
  const schema=context().s;
  const node = schema.nodes.find(n => n.id === id) || schema.nodes[1];
  const view = h('div', {
    class: 'editor'
  }, editorTools(node.id), sectionHeading(node.title));
  if (!node.fields.length) {
    const next = schema.nodes.filter(n => n.id.startsWith(node.id + '.'));
    view.append(h('p', {}, phrase('Vyberte pôvodnú podsekciu. Označenie aj poradie vychádzajú zo zdrojového formulára.')), h('ul', {
      class: 'section-index'
    }, next.map(n => h('li', {
      class: 'level-' + n.level
    }, link(n.title, 'fields/' + n.id)))));
  } else
    for (const id of node.fields) view.append(fieldCard(schema.fields.find(f => f.id === id)));
  const index = schema.nodes.indexOf(node);
  view.append(h('nav', {
      class: 'prev-next',
      'aria-label': phrase('Susedné sekcie')
    }, index > 0 ? link(phrase('Predchádzajúca sekcia'), 'fields/' + schema.nodes[index - 1].id) : h('span'), index < schema.nodes.length - 1 ?
    link(phrase('Ďalšia sekcia'), 'fields/' + schema.nodes[index + 1].id) : link(phrase('Podmienky a rozhodnutie'), 'gates')));
  return view;
}

function worksheetsView(id = 'k01') {
  const schema=context().s;
  const w = schema.worksheets.find(w => w.id === id) || schema.worksheets[0],
    a = active.worksheets[w.id];
  const picker = h('select', {
    'aria-label': phrase('Karta alebo príloha'),
    onchange: () => {
      location.hash = 'worksheets/' + picker.value;
    }
  }, schema.worksheets.map(w => h('option', {
    value: w.id
  }, cleanTitle(w.title))));
  picker.value = w.id;
  const view = h('div', {
    class: 'editor'
  }, sectionHeading(phrase('Doplňujúce karty a protokoly'),
    phrase('Doplňujúce odborné otázky k tej istej DPIA. Ak niektorú kartu vylúčite, zaznamenajte dôvod. Pôvodné označenia zostali pri zdrojoch.')
  ), h('label', {
    class: 'field'
  }, phrase('Karta alebo príloha'), picker), h('h2', {}, cleanTitle(w.title)), sourceDetails(say('Pokyny a zdroje pre tento prípad','Guidance and sources for this case'), w
    .markdown, w.source.split('#')[0]), h('div', {
    class: 'compact-row'
  }, field(phrase('Stav karty'), a, 'status', changed, {
    options: answerStates
  }), field(phrase('Ďalšie súvislosti a podklady'), a, 'refs', changed, {
    small: true
  })), field(phrase('Prečo sa vás karta týka alebo netýka?'), a, 'reason', changed));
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
        old.closest('label').querySelector('span').textContent = phrase('Stav podľa screeningu');
      }
      view.append(h('h3',{},phrase('Odpovede zo screeningu')),para(phrase('Údaje upravíte v screeningu. Nižšie môžete pridať vlastné poznámky.'),'hint'));
    }
  }
  let syncSheet=()=>{};
  if (w.id === 'k03') {
    const watcher = changeWatcher(context(),schema.fields.find(f=>f.id==='F25'));
    const sync = () => {
      const select = view.querySelector('.compact-row select');
      select.disabled = !!active.purposes?.length && a.status !== 'na';
      select.value = select.disabled ? projectedSheet(active,w.id).status : a.status;
      select.closest('label').querySelector('span').textContent=select.disabled?phrase('Stav podľa účelov'):phrase('Stav karty');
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
      const block=h('section',{class:'subform'},h('h3',{},p.label),para(value || phrase('Zatiaľ bez odpovede'),'prose'));
      const note=field(phrase('Vlastné doplnenie'),a.prompts,p.id,changed,{rows:2});
      const detail=h('details',{open:!!a.prompts[p.id]},h('summary',{},phrase('Poznámka k bodu')),note);
      block.append(detail);
      view.append(block);
      continue;
    }
    view.append(h('section', {
      class: 'subform'
    }, parts.length > 1 ? h('details', {
      class: 'prompt-context'
    }, h('summary', {}, phrase('Podmienky bodu: ') + parts[0]), h('p', {}, parts.slice(1).join(' | '))) : null, field(parts[0], a.prompts, p
      .id, changed, {
        rows: 3
      })));
  }
  for (const t of w.tables) {
    const holder = h('section', {
      class: 'subform'
    }, h('h3', {}, w.id === 'k03' ? phrase('Ďalšie vlastné záznamy') : t.label), h('p', {
      class: 'hint'
    }, w.id === 'k03' ? phrase('Účely zo sprievodcu sú už zahrnuté v karte. Tu môžete dopísať ďalšie prípady.') : phrase('Pridajte vlastný riadok pre každú operáciu, účel alebo variant. Zdrojová tabuľka sa nepreberá ako odpoveď.')));
    a.tables[t.id].forEach((row, index) => holder.append(h('article', {
      class: 'table-record'
    }, h('h3', {}, phrase('Záznam ') + (index + 1)), h('div', {
      class: 'record-grid'
    }, t.headers.map((header, i) => field(header, row.values, i, ()=>{syncSheet();changed()}))), h('div', {
      class: 'actions'
    }, button(phrase('Odstrániť tento riadok'), guarded(async () => {
      if (await confirmAction(phrase('Odstrániť záznam?'), phrase('Vyplnený riadok sa odstráni z tejto karty.'), phrase('Odstrániť riadok'))) {
        a.tables[t.id] = a.tables[t.id].filter(r => r.id !== row.id);
        changed();
        render();
      }
    }), 'danger')))));
    holder.append(button(phrase('Pridať prázdny riadok'), () => {
      if (a.tables[t.id].length >= LIMITS.rows) {
        notice(phrase('Limit jednej tabuľky je 200 riadkov.'));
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
  view.append(field(phrase('Vlastný súhrn, záver, medzery a ďalší krok'), a, 'text', changed, {
    rows: 5
  }), link(phrase('Otvoriť zdrojový dokument'), sourceRoute(w.source), 'link-button'));
  return view;
}
function backupReminder() {
  const visible = !document.querySelector('#case-bar').hidden && backupDue(active);
  reminder.hidden = !visible;
  if (!visible) return;
  reminder.replaceChildren(div('',h('strong',{},say('Je čas na zálohu. ','Time to back up. ')),
    say('Za posledných sedem dní tu nemáme záznam o exporte JSON. Nešifrovaný súbor uložte na chránené miesto.',
      'No JSON export was recorded here in the past seven days. Save the unencrypted file in a secure place.')),
    action(say('Stiahnuť zálohu','Download backup'),guarded(backupOne),'','download'));
}
function downloadBackup(batch,name) {
  download(serializeBackup(batch,schema),exportName(name,'json'));
  markExports(batch);
  refreshStamps(batch);
  backupReminder();
}
async function backupOne(project = active) {
  if (!project) return;
  try {
    await flush();
  } catch {
    notice(phrase('Uloženie zlyhalo. Na zachovanie rozpracovaného obsahu použite Exportovať neuložený návrh v upozornení hore.'));
    return;
  }
  // Both the list and the open editor can predate a save in another tab.
  // Never update the editor's revision here: later edits still need conflict detection.
  const record = await store.get(project.id);
  if (!record) {
    notice(say('Uložený záznam už nie je dostupný. Záloha sa nevytvorila. Obnovte zoznam v časti Moje DPIA.',
      'The saved record is no longer available. No backup was created. Refresh the list in My DPIAs.'));
    return;
  }
  downloadBackup([record],language.ui === 'en' ? 'backup' : 'zaloha');
  if (record.revision !== project.revision) notice(say(
    'Záloha obsahuje novšiu uloženú verziu, než vidíte v tejto karte. Pred úpravami záznam znova otvorte v časti Moje DPIA.',
    'The backup contains a newer saved version than this tab shows. Reopen the record in My DPIAs before editing.'));
}
async function backupAll() {
  try {
    await flush();
  } catch {
    notice(phrase('Pred zálohou všetkých DPIA exportujte neuložený návrh alebo ho uložte ako novú kópiu.'));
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
    phrase('Štandardná záloha obsahuje iba kompatibilné DPIA. Ostatné pôvodné záznamy exportujte samostatne na obrazovke Moje DPIA.'));
  if (!all.length) {
    notice(phrase('Nie je dostupná žiadna uložená DPIA.'));
    return;
  }
  const batches = createBackupBatches(all, schema);
  if (batches.length === 1) {
    downloadBackup(batches[0],language.ui === 'en' ? 'all-backup' : 'vsetky-zaloha');
    return;
  }
  await modal(phrase('Stiahnutie zálohy po častiach'), h('div', {}, h('p', {}, phrase('Celá záloha má ') + all.length + phrase(' DPIA a je rozdelená do ') +
    batches.length + phrase(' samostatne obnoviteľných častí do 20 MiB.')), h('p', {},
    phrase('Stiahnite každú časť vlastným tlačidlom a uchovajte všetky súbory. Každú časť možno samostatne importovať; obsah externých dôkazov sa nepripája.')
  )), finish => [...batches.map((batch, index) => button(phrase('Stiahnuť časť ') + (index + 1) + phrase(' z ') + batches.length, guarded(() => {
    downloadBackup(batch,language.ui === 'en' ? 'backup-part-' + (index + 1) + '-of-' + batches.length : 'zaloha-cast-' + (index + 1) + '-z-' + batches.length);
  }), 'primary')), button(phrase('Zavrieť'), () => finish(true))]);
}
let libraryFilter = '',
  showAllMaterials = false;

function materialLink(m) {
  return m.path.endsWith('.md') ? link(m.title || m.path, sourceRoute(m.path)) : h('a', {
    href: './' + materialRoot() + m.path,
    target: '_blank',
    rel: 'noopener noreferrer',
    referrerpolicy: 'no-referrer'
  }, m.path);
}
async function cacheMaterial(m) {
  if (!navigator.serviceWorker?.controller) {
    notice(phrase('Offline vrstva ešte nie je aktívna. Počkajte na jej prípravu a obnovte stránku.'));
    return;
  }
  notice(phrase('Ukladám nemenný podklad offline: ') + m.path);
  const response = await fetch('./' + materialRoot() + m.path, {
    cache: 'reload'
  });
  if (!response.ok) throw Error(phrase('Podklad sa nepodarilo stiahnuť.'));
  await response.arrayBuffer();
  const status = await refreshOfflineStatus();
  const expected = new URL('./' + materialRoot() + m.path, location.href).href;
  if (status?.cached?.includes(expected)) {
    notice(phrase('Podklad je v offline cache: ') + m.path);
    render();
  } else notice(phrase('Stiahnutie sa dokončilo, uloženie v offline cache zatiaľ nie je potvrdené.'));
}

function libraryView(path = '', anchor = '', version = renderVersion, locale = language.ui, revision = '') {
  const view = h('div', {
      class: 'editor'
    }, sectionHeading(phrase('Podklady a zdroje'), phrase('Metodické podklady, zdrojové referencie a mapa položiek EDPB. Zdrojový stav: 2.12.2026.')),
    note(
      phrase('V zdrojových dokumentoch znamená SYN vlastnú adaptáciu alebo príklad autorov, REF je odkaz na zdroj a EVID označuje podklady organizácie. Každú DPIA prispôsobte nasadeniu a odborne skontrolujte.')
    ));
  if (language.ui === 'en') view.append(para(
    'This English edition translates the original methodology. Check the rules, sector requirements and supervisory authority lists for every relevant country.', 'hint'));
  if (path) {
    const archived = archiveLink(path, anchor, locale, revision);
    if (archived && revision !== sourceRevision) {
      view.append(note(language.ui === 'en'
        ? 'This citation refers to a different edition. Open the archived source to check the original text.'
        : 'Odkaz smeruje na iné vydanie. Pôvodný text si overte v archíve.', 'amber'),
        h('a', {class:'link-button', href:archived, target:'_blank', rel:'noopener noreferrer'},
          language.ui === 'en' ? 'Open archived source' : 'Otvoriť zdroj v archíve'));
      return view;
    }
    const m = schemaFor(schema, locale).materials.find(m => m.path === path);
    if (!m || !m.path.endsWith('.md')) {
      view.append(h('p', {}, phrase('Tento dokument nie je v zozname nemenných podkladov.')), link(phrase('Všetky podklady'), 'library', 'link-button'));
      return view;
    }
    view.append(h('div', {
      class: 'actions'
    }, link(phrase('Všetky podklady'), 'library', 'link-button'), h('a', {
      class: 'link-button',
      href: './' + materialRoot(locale) + m.path,
      download: ''
    }, phrase('Stiahnuť dokument'))), h('p', {
      class: 'source-foot'
    }, m.path + phrase(' · SHA-256 ') + m.sha256));
    const reader = h('article', {lang:locale}, h('p', {}, phrase('Načítavam dokument…')));
    view.append(reader);
    fetch('./' + materialRoot(locale) + m.path).then(r => {
      if (!r.ok) throw Error(phrase('Dokument nie je dostupný.'));
      return r.text();
    }).then(text => {
      if (version !== renderVersion) return;
      reader.replaceChildren(md(text, m.path, locale));
      if (anchor) requestAnimationFrame(() => {
        if (version !== renderVersion) return;
        const marker = document.getElementById('source-' + anchor);
        if (!marker) return;
        const target = marker.closest('tr') || marker.closest('p')?.nextElementSibling || marker;
        target.classList.add('cited-section');
        target.scrollIntoView({block:'start'});
      });
    }).catch(error => {
      reader.replaceChildren(h('p', {}, error.message));
    });
    return view;
  }
  const filter = h('input', {
    type: 'search',
    placeholder: phrase('Názov alebo súbor…'),
    'aria-label': phrase('Hľadať v podkladoch'),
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
      const url = new URL('./' + materialRoot() + m.path, location.href).href,
        cached = offlineStatus?.cached?.includes(url);
      list.append(h('li', {}, materialLink(m), h('div', {
        class: 'meta library-file'
      }, m.path + ' · ' + (m.bytes / 1024 / 1024).toFixed(2) + ' MiB'), h('div', {
          class: 'meta'
        }, m.path.endsWith('.md') ? phrase('Súčasť povinnej offline prípravy') : cached ? phrase('Uložené offline') :
        phrase('Offline kópia zatiaľ nie je potvrdená.')), !m.path.endsWith('.md') ? h('div', {
        class: 'actions'
      }, button(cached ? phrase('Obnoviť offline kópiu') : phrase('Uložiť tento podklad offline'), guarded(() => cacheMaterial(m)), 'quiet')) : null));
    }
  }
  view.append(h('div', {
    class: 'library-tabs'
  }, button(`${phrase("Dokumenty (")}${schema.materials.filter(m => m.path.endsWith('.md')).length})`, () => {
    showAllMaterials = false;
    render();
  }), button(`${phrase("Všetky súbory (")}${schema.materials.length})`, () => {
    showAllMaterials = true;
    render();
  })), h('div', {
    class: 'library-filter'
  }, filter), list, h('p', {
    class: 'source-foot'
  }, phrase('Manifest uvádza kontrolné súčty aktuálnych podkladov a pravidlá ich prevodu do formulárov.')), h('a', {
    href: language.ui === 'en' ? './source-transform-manifest.en.json' : './source-transform-manifest.json',
    download: '',
    class: 'link-button'
  }, phrase('Stiahnuť manifest podkladov')));
  populate();
  view.append(registerPanel(language.ui));
  return view;
}

function settingsView() {
  const view = h('div', {
    class: 'editor'
  }, languageSettings(chooseLanguage, true), sectionHeading(phrase('Ochrana dát a inštalácia'), phrase('Konkrétne vlastnosti lokálnej aplikácie a postupy na zachovanie vašich DPIA.')), h(
    'h2', {}, phrase('Kde sú vaše odpovede')), h('ul', {
    class: 'privacy-list'
  }, h('li', {},
    phrase('Odpovede ostávajú v tomto prehliadači a používateľskom profile. Aplikácia ich nešifruje. Neposiela ich autorovi, serveru ani vzdialenému modelu a nepoužíva analytiku.')
  ), h('li', {},
    phrase('Úložisko prehliadača nie je automatická záloha. Prehliadač alebo používateľ ho môže odstrániť. Súkromný režim a obmedzená kapacita môžu ukladanie obmedziť.')
  ), h('li', {},
    phrase('Pri chybe uloženia zostáva aktuálny návrh v pamäti otvorenej karty. Pred jej zavretím použite export návrhu. Pri súbehu kariet sa staršia revízia neprepíše potichu.')
  ), h('li', {}, phrase('Register podkladov uchováva iba popisy a odkazy. Súbory dôkazov zálohujte samostatne.')), h('li', {},
    say('Pri návšteve cez GitHub Pages zaznamenáva GitHub z bezpečnostných dôvodov vašu IP adresu. Aplikácia nepridáva odpovede do sieťových požiadaviek, adries stránok ani cookies. ',
      'When you visit this site on GitHub Pages, GitHub logs your IP address for security. The app does not include answers in network requests, URLs or cookies. '),
    h('a',{href:'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection',target:'_blank',rel:'noopener noreferrer'},say('Údaje o návšteve na GitHub Pages','Data collection on GitHub Pages'))
  ), h('li', {},
    say('Aplikácia žiada prehliadač vypnúť kontrolu pravopisu v textových poliach. Skontrolujte aj nastavenia prehliadača, klávesnice a rozšírení, ktoré môžu spracúvať písaný text.',
      'The app asks the browser to disable spell checking in text fields. Also check the settings of your browser, keyboard and extensions that may process what you type.')
  ), h('li', {},
    phrase('Rôzne projektové cesty GitHub Pages na rovnakom origin majú spoločnú bezpečnostnú hranicu. Názov databázy podľa cesty obmedzí nechcené miešanie; nie je bezpečnostná izolácia pred inou aplikáciou toho istého originu. Chráňte prístup k profilu a dôverujte celému hostiteľskému originu.')
  )), h('h2', {}, phrase('Záloha a obnova')), safariWarning(), para(say(
    'Pri každom zázname na úvodnej stránke vidíte dátum poslednej žiadosti o export JSON v tomto prehliadači. Skontrolujte, či sa súbor naozaj uložil. Po siedmich dňoch bez exportu sa pri otvorení objaví pripomienka.',
    'Each record on the home page shows when you last requested a JSON export in this browser. Check that the file was actually saved. After seven days without an export, a reminder appears when you open the record.')),
  h('ol', {
    class: 'privacy-list'
  }, h('li', {},
    phrase('V otvorenej DPIA vyberte Dokument a potom Záloha JSON. Na stránke Moje DPIA môžete zálohovať všetky posúdenia naraz.')), h(
    'li', {}, phrase('Uložte súbor na vlastné chránené miesto a samostatne zachovajte súkromné prílohy.')), h('li', {},
    phrase('Na obrazovke Moje DPIA zvoľte Obnoviť zo zálohy a vyberte súbor JSON. Po úplnom overení potvrďte vytvorenie nových kópií.')), h(
    'li', {},
    phrase('Jednu DPIA vymažete potvrdením na obrazovke Moje DPIA. Vymazanie dát lokality v nastavení prehliadača odstráni aj úložisko aplikácie. Najprv vytvorte a overte zálohu.')
  )), h('h2', {}, phrase('Používanie bez siete')), h('p', {},
    phrase('„Pripravené offline“ sa zobrazí po uložení aplikácie, pomôcok, metodických dokumentov a licencií. Odkazy na originálne publikácie vydavateľov potrebujú sieť.')
  ), h('p', {}, offlineStatus?.ready ? phrase('Povinná offline sada je pripravená v tejto inštalácii.') :
    phrase('Príprava offline sady zatiaľ nie je potvrdená. Neodpájajte sa, kým sa nezobrazí pripravené.')), button(
    phrase('Overiť offline pripravenosť'), guarded(async () => {
      await refreshOfflineStatus();
      render();
    })), offlineStatus?.update ? button(phrase('Použiť pripravenú aktualizáciu'), guarded(saveAndUpdate), 'primary') : null, h('h2', {}, phrase('Nainštalovať aplikáciu')), h('p', {},
    phrase('Inštalácia závisí od prehliadača. V podporovanom prehliadači použite jeho ponuku Nainštalovať aplikáciu alebo Pridať na plochu. Na iPhone/iPade sa zvyčajne používa Zdieľať → Pridať na plochu. Ak prehliadač ponúka vlastnú inštalačnú výzvu, zobrazí sa aj tlačidlo v päte stránky.')
  ), h('p', {},
    phrase('Na verejnom hostingu je potrebné HTTPS. Na lokálny test použite server na localhost; samotné otvorenie index.html zo súboru neaktivuje PWA.')
  ), h('h2', {}, phrase('Kapacita a uchovanie')));
  const estimate = h('p', {
    class: 'hint'
  }, phrase('Kapacitu určuje prehliadač.'));
  view.append(estimate);
  navigator.storage?.estimate?.().then(e => {
    estimate.textContent = phrase('Aktuálne využitie celého originu približne ') + ((e.usage || 0) / 1024 / 1024).toFixed(1) +
      phrase(' MiB z odhadovanej kvóty ') + ((e.quota || 0) / 1024 / 1024).toFixed(0) +
      phrase(' MiB. Tento údaj sa týka aj iných aplikácií rovnakého originu.');
  });
  if (navigator.storage?.persist) view.append(button(phrase('Požiadať prehliadač o trvalejšie uloženie'), guarded(async () => {
    const ok = await navigator.storage.persist();
    notice(ok ? phrase('Prehliadač udelil trvalejšie uloženie. Stále pravidelne exportujte JSON.') :
      phrase('Prehliadač trvalejšie uloženie neudelil. Používajte pravidelné JSON zálohy.'));
  })));
  view.append(h('p', {
    class: 'source-foot'
  }, phrase('Podporu inštalácie a dostupnú kapacitu úložiska určuje váš prehliadač.')), h('a', {
    href: language.ui === 'en' ? './README.en.md' : './README.md',
    target: '_blank',
    rel: 'noopener noreferrer',
    referrerpolicy: 'no-referrer',
    class: 'link-button'
  }, phrase('Návod a nasadenie GitHub Pages')));
  return view;
}

function context() {
  return {
    p: active,
    s: assessmentView(active,schema),
    changed,
    render,
    sourceRoute,
    chooseLanguage,
    notice,
    guarded,
    flush,
    backup: backupOne,
    backupAll
  };
}

function render() {
  const version = ++renderVersion;
  if (active && !active.screenOnly && !reviewWatches.has(active))
    reviewWatches.set(active, combineWatchers(watchRiskReview(active),watchAdaptive(active),watchDecision(active)));
  // Never pick a project based on the URL alone.
  if (!active && location.hash && !['projects','example','settings','library','ai'].includes(route().split('/')[0]))
    history.replaceState(null, '', '#projects');
  savedState();
  const [name, id, sub, extra, revision] = route().split('/');
  if (name!=='simple' || !active || active.screenOnly) navigation();
  const ctx = context();
  let view;
  if (name === 'projects') view = projectsView();
  else if (name === 'ai') view = interview.view(schema, saveInterview);
  else if (name === 'ai-ready' && active && !active.screenOnly) view = interview.created(active,ctx.s);
  else if (name === 'example') view = exampleView();
  else if (name === 'library') {
    let path = '',
      anchor = '';
    try {
      path = decodeURIComponent(id || '');
      anchor = decodeURIComponent(sub || '')
    } catch {}
    view = libraryView(path, anchor, version, ['sk','en'].includes(extra) ? extra : language.ui, revision);
  } else if (name === 'settings') view = settingsView();
  else if (!active) view = projectsView();
  else if (active.screenOnly || name==='screening') view = screenView(ctx, name==='screening' ? id : active.screenStep);
  else if (name === 'simple') {
    if (id === 'review') {
      const guide = attachGuide(active);
      if (guide.simpleStep !== 17) { guide.simpleStep = 17; changed(); }
      view = simpleReview(ctx);
    } else view = simpleView(ctx, id, sub);
  }
  else if (name === 'guide' && order.includes(id || active.guide?.last) && !questions[id || active.guide?.last]) view = recordsView(ctx,
    id || active.guide.last);
  else if (name === 'guide' || name === 'overview') view = guideView(ctx, id, sub, extra);
  else if (name === 'topics' || name === 'expert') view = topicIndex(ctx, name === 'expert');
  else if (name === 'fields') {
    view = fieldsView(id);
    view.prepend(div('actions', jump(phrase('Odborný prehľad'), 'expert', 'textlink', 'back'), jump(phrase('Vrátiť sa do sprievodcu'), 'guide')));
    if (sub) requestAnimationFrame(() => document.getElementById('field-' + sub)?.scrollIntoView());
  } else if (name === 'worksheets') {
    view = worksheetsView(id);
    view.prepend(div('actions', jump(phrase('Späť k otázkam'), Object.hasOwn(questions, sub) ? 'guide/' + sub : 'topics', 'textlink', 'back'), jump(
      phrase('Odborný prehľad'), 'expert')));
    view.append(div('actions', jump(phrase('Vrátiť sa k otázkam'), Object.hasOwn(questions, sub) ? 'guide/' + sub : 'topics',
      'link-button primary')));
  } else if (name==='risks' && id==='first-pass') {
    view = recordsView(ctx,'risks');
    view.prepend(firstPassSummary(active));
  }
  else if (['risks', 'controls', 'evidence', 'gates'].includes(name)) view = recordsView(ctx, name, id, sub);
  else if (name === 'review' || name === 'todo') view = tasksView(ctx, sub);
  else if (name === 'document' || name === 'export') view = documentView(ctx, id, sub);
  else view = topicIndex(ctx);
  const back = active && !active.screenOnly &&
    ['guide','overview','fields','worksheets','risks','controls','evidence','gates','expert','topics','todo','review','screening','library','settings','document','export'].includes(name);
  if (name==='simple' && active && !active.screenOnly) navigation();
  keepPosition(active,route());
  backupReminder();
  if (back) content.replaceChildren(returnLink(active), view);
  else content.replaceChildren(view);
  if(active && !['projects','settings','library','example','ai'].includes(name)) content.prepend(scopeBar(ctx));
  document.title = name === 'ai' ? appLabel + ' · Bring Your Own AI' :
    active ? phrase('AgentDPIA — posúdenie').replace('AgentDPIA',appLabel) : appLabel;
}
window.addEventListener('hashchange', async event => {
  if(pendingDraft()){
    if(!await resolveDraft()){
      if(location.href===event.newURL)history.replaceState(null,'',event.oldURL);
      return;
    }
  }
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
  if (dirty > saved || interview.pending() || pendingDraft()) {
    event.preventDefault();
    event.returnValue = '';
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flush().catch(() => {});
  else { refreshStamps(projects); backupReminder(); }
});
window.addEventListener('storage', () => {
  refreshStamps(projects);
  backupReminder();
});
document.querySelector('#install-button').addEventListener('click', () => installApp().catch(error => notice(error.message)));
let updating = false;
async function saveAndUpdate() {
  if (updating || (pendingDraft() && !await resolveDraft())) return;
  const pendingInterview = () => {
    if (!interview.pending()) return false;
    notice(say('Najprv dokončite alebo zrušte rozpracovaný import rozhovoru.','Finish or discard the pending interview import first.'));
    return true;
  };
  if (pendingInterview()) return;
  updating = true;
  try {
    await flush();
    if (!await activateUpdate()) {
      await refreshOfflineStatus();
      return;
    }
    // A user could have kept typing, opened a dialog or started a new
    // interview while activation was pending. Never reload those changes.
    await flush();
    if (pendingDraft() || pendingInterview() || document.querySelector('dialog[open]') || saveProblem || dirty>saved) return;
    location.reload();
  } finally { updating = false; }
}
function showStatus(status) {
  offlineStatus = status;
  updateBar.hidden = !status.update;
  if (status.update) updateBar.replaceChildren(div('',
    h('strong',{},say('Je dostupná nová verzia. ','A new version is available. ')),
    say('Uložíme zmeny v tejto karte a obnovíme stránku.','Your changes in this tab will be saved before the page reloads.')),
    button(say('Uložiť a aktualizovať','Save and update'),guarded(saveAndUpdate),'primary'));
  const el = document.querySelector('#offline-state');
  el.classList.toggle('ready', !!status.ready);
  el.textContent = status.unsupported ? phrase('Offline režim tento prehliadač nepodporuje') : status.ready ? phrase('Pripravené offline') + (status
    .update ? phrase(' · dostupná aktualizácia') : '') : status.error ? phrase('Offline príprava sa nepodarila') : phrase('Pripravujem offline podklady…');
}
onOfflineStatus(showStatus);
async function start() {
  try {
    installPrintLinks();
    readLanguages();
    localiseShell();
    const editions = await Promise.all(['./data/schema.json','./data/schema.en.json'].map(async url => {
      const response = await fetch(url);
      if (!response.ok) throw Error(phrase('Chýba formulárová schéma.'));
      return response.json();
    }));
    schema = registerEditions(...editions)[language.ui];
    configureSources(schema.materials);
    try {
      store = await openStore(undefined, schema);
      await refreshProjects();
      active = reloadProject(projects,route());
    } catch (error) {
      store = null;
      notice(phrase('Lokálne úložisko nie je dostupné: ') + error.message + phrase(' Novú DPIA môžete rozpracovať v pamäti a exportovať návrh.'));
    }
    render();
    initializePWA();
  } catch (error) {
    content.replaceChildren(sectionHeading(phrase('Aplikáciu sa nepodarilo načítať')), h('p', {}, error.message), h('p', {},
      phrase('Spustite lokálny server alebo skontrolujte nahratie všetkých súborov na hostingu. Dáta prehliadača nemažte bez zálohy.')));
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
