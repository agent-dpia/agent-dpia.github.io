import {hasType} from './profile.js';
import {reviewSources,stepNumber} from './context-ledger.js';
import {stepOrder,divideWork} from './topics.js';
import {worklist} from './worklist.js';
import {progressCode,stateLabel} from './answer-progress.js';
import {t,calendarDate} from './i18n.js';
import {h} from './ui.js';
import {div, head, icon, jump, para} from './components.js';
import {decisionEnums} from './definitions.js';
import {nameOf} from './guide.js';
import {checkProject} from './model.js';
import {overviewFacts} from './overview.js';
import {groups, stepInfo} from './simple-plan.js';
import {adaptiveItems, kindLabel, activeKinds, openKinds, reviewGroups} from './adaptive.js';

const say = (sk, en) => t.locale === 'en' ? en : sk;
const stepLabel = n => say('Krok ', 'Step ') + n + ' · ' + stepInfo(n,t.locale).title;
const detailRoute = item => 'simple/' + item.step + '/' + item.id;
const deferred = openKinds.filter(kind=>!activeKinds.includes(kind));
const resolved = ['done','na'];
const glyph = {
  review:'alert', verify:'search', ask:'edit', supplement:'folder', confirm:'file', exclude:'eye',
  waiting:'clock', later:'list', done:'checked', na:'guide'
};

function question(item) {
  if (item.kind==='verify') {
    const cue=item.cues.find(c=>!c.answer || c.answer==='unsure');
    if (cue) return cue.question;
  }
  if (['ask','supplement','confirm'].includes(item.kind)) return item.prompt || nameOf(item.id);
  return nameOf(item.id);
}

function reviewItem(item) {
  const {id,step,reason,tasks} = item;
  const title = question(item);
  const includeReason = ['waiting','later','review','exclude','na'].includes(item.kind);
  const note = includeReason && reason !== title ? reason : '';
  const owners = [...new Set((tasks || []).filter(task=>!task.done).map(task=>
    [task.owner?.trim() || say('Zatiaľ nepriradené','Unassigned'),
      calendarDate(task.due) || say('Termín neurčený','No due date')].join(' · ')))];
  const link = jump([div('',
    h('small',{},stepLabel(step)), h('strong',{},title),
    note && para(note,'hint'), owners.map(text=>para(text,'review-assignment'))),
    icon('chevron')],detailRoute(item),'review-field review-item');
  link.dataset.field = id;
  return link;
}

// Limit long lists to one topic on request. The filter is local to this
// disclosure and cannot change assessment data, group totals or exclusions.
function showItems(rows) {
  const links=rows.map(reviewItem);
  const steps=[...new Set(rows.map(item=>item.step))];
  const list=div('review-items',links);
  if (rows.length>6 && steps.length>1) {
    const filter=h('select',{},
      h('option',{value:''},say('Všetky kroky','All steps')),
      steps.map(n=>h('option',{value:n},stepLabel(n))));
    filter.addEventListener('change',()=>{
      links.forEach((link,i)=>{link.hidden=!!filter.value && rows[i].step!==Number(filter.value);});
    });
    list.prepend(h('label',{class:'review-filter'},say('Filtrovať podľa kroku','Filter by step'),filter));
  }
  return list;
}

// Each field has one current action. A suggested exclusion stays in "now"
// until it has a recorded, reviewed justification.
function reviewDetails(items) {
  const grouped = new Map();
  for (const item of items) {
    if (!grouped.has(item.kind)) grouped.set(item.kind,[]);
    grouped.get(item.kind).push(item);
  }
  const panel = div('review-adaptive',
    para(say('Rozbaľte skupinu a vyberte otázku. Otvorí sa priamo v príslušnom kroku.',
      'Expand a group and choose a question to open it in the guide.'),'hint'));
  panel.dataset.total = items.length;
  const section = (key,title,kinds)=>{
    const active = kinds.filter(kind=>grouped.has(kind));
    const size = active.reduce((count,kind)=>count+grouped.get(kind).length,0);
    panel.dataset[key] = size;
    if (!size) return;
    panel.append(h('section',{class:'review-set','data-set':key},
      h('h3',{},title,' · ',size),
      active.map(kind=>{
        const rows=grouped.get(kind);
        return h('details',{class:'review-group','data-kind':kind},
          h('summary',{},icon(glyph[kind]),h('span',{},kindLabel(kind,t.locale)),
            h('span',{class:'review-count'},rows.length),icon('down')),
          showItems(rows));
      })));
  };
  section('now',say('Môžete riešiť teraz','Ready to work on'),activeKinds);
  section('deferred',say('Po doplnení podkladov','Awaiting input'),deferred);
  section('resolved',say('Uzavreté','Addressed'),resolved);
  panel.append(jump(say('Všetky otázky','All questions'),'topics','textlink','list'));
  return panel;
}

function topicLinks(item) {
  return h('details',{class:'work-topic'},
    h('summary',{},h('span',{},item.title),icon('down')),
    item.links.map(link=>{
      const state=link.main?stateLabel(link.state,t.locale):kindLabel(link.state,t.locale);
      return jump([div('',h('small',{},stepLabel(link.step),' · ',state),
        h('strong',{},link.title)),icon('chevron')],link.route,'review-field work-link');
    }));
}

function taskLink(item) {
  const who=item.owner?.trim() || say('Zatiaľ nepriradené','Unassigned');
  const due=calendarDate(item.due) || say('Termín neurčený','No due date');
  const count=item.ids.length;
  return jump([div('',h('small',{},who,' · ',due),
    h('strong',{},item.title || say('Skontrolujte zadanie úlohy','Review the task')),
    count>1 && para(say('Súvisiace otázky · ','Related questions · ')+count,'hint')),
    icon('chevron')],item.route,'review-field work-link');
}

function controlLink(item) {
  const label={
    failed:say('Skúška zlyhala','Test failed'), conflict:say('Rozpor v záznamoch','Conflicting records'),
    pending:say('Chýba výsledok','Awaiting results'), outdated:say('Overte aktuálnosť','Check validity'),
    unverified:say('Overte dôkazy','Check evidence')
  }[item.kind];
  return jump([div('',h('small',{},[item.critical && say('Kritické opatrenie','Critical safeguard'),label]
    .filter(Boolean).join(' · ')),
    h('strong',{},item.title),
    para([item.verifier?.trim()?say('Overí · ','Verifier · ')+item.verifier:
      say('Určte, kto overí výsledok.','Assign a verifier.'),
      item.due && say('Plán overenia · ','Verification planned · ')+calendarDate(item.due)].filter(Boolean).join(' · '),'hint')),
    icon('chevron')],item.route,'review-field work-link'+(item.kind==='failed'?' work-failure':''));
}

// The work list is a set of shortcuts. Opening a topic never applies its
// answers to a different purpose, person or record.
function actionPanel(queues) {
  const icons={info:'edit', tasks:'person', review:'search', tests:'shield'};
  const help={
    info:say('Vyberte oblasť a doplňte len chýbajúce údaje. Otázky priradené k úlohám nájdete pri úlohách.',
      'Choose a topic and fill only the gaps. Questions linked to an open task are listed under team tasks.'),
    tasks:say('Každú úlohu vidíte raz aj vtedy, keď pomôže s viacerými otázkami. Po jej uzavretí skontrolujte odpovede.',
      'Each task appears once, even if it helps answer several questions. Review the answers when the task closes.'),
    review:say('Skontrolujte podklady a posúďte každú otázku osobitne. Skoršie závery na nové posúdenie sú na začiatku.',
      'Check the supporting information and assess each question individually. Earlier conclusions to revisit come first.'),
    tests:say('Každé opatrenie je v zozname raz. Overte aj to, na ktoré riziká a nastavenia sa výsledok vzťahuje.',
      'Each safeguard appears once. Check which risks and configurations the results cover.')
  };
  const views=div('work-queues');
  const panel=h('section',{class:'work-detail',hidden:true,id:'work-detail'});
  const buttons=[];
  const describe=q=>q.kind==='tasks'?taskLink:q.kind==='tests'?controlLink:topicLinks;
  for (const q of queues) {
    const button=h('button',{type:'button',class:'work-switch','data-work':q.kind,
      id:'work-'+q.kind,'aria-expanded':'false','aria-controls':panel.id,disabled:!q.items.length},
      h('strong',{},q.items.length),icon(icons[q.kind]),h('span',{},q.label),icon('down'));
    buttons.push(button);
    views.append(button);
    button.addEventListener('click',()=>{
      const open=button.getAttribute('aria-expanded')!=='true';
      for(const entry of buttons) entry.setAttribute('aria-expanded',String(open && entry===button));
      panel.hidden=!open;
      if (!open) {
        panel.replaceChildren();
        panel.removeAttribute('aria-labelledby');
        return;
      }
      panel.setAttribute('aria-labelledby',button.id);
      panel.replaceChildren(para(help[q.kind],'hint'));
      if(q.kind==='info'||q.kind==='review'){
        const {now,later,readyCount,waitingCount}=divideWork(q.items);
        panel.append(h('h3',{class:'topic-queue-title'},say('Môžem riešiť teraz','Ready to work on')+' · '+readyCount),...now.map(topicLinks));
        if(waitingCount) panel.append(h('details',{class:'topic-waiting'},
          h('summary',{},icon('clock'),say('Čaká na informáciu','Waiting for information')+' · '+waitingCount,icon('down')),
          para(say('Otvorte otázku a doplňte podklad alebo vytvorte úlohu pre kolegu.',
            'Open an item to add information or assign it to a colleague.'),'hint'),later.map(topicLinks)));
      }else panel.append(...q.items.map(describe(q)));
    });
  }
  return div('review-panel work-panel',
    h('h2',{},say('Vyberte, čomu sa chcete venovať','Choose what to work on')),
    para(say('Najprv uvidíte, čo môžete riešiť teraz. V jednej téme môžu chýbať údaje aj posúdenie.',
      'Items you can work on now come first. A topic can need both more information and a review.'),'hint'),
    views,panel);
}

function nextActions(p,queues,facts,left,gates) {
  const byKind=kind=>queues.find(q=>q.kind===kind).items;
  const waiting=byKind('tasks'), tests=byKind('tests');
  const all=[...byKind('info'),...byKind('review')].flatMap(t=>t.links);
  const known=new Map(all.map(row=>[row.id,row]));
  const lines=[];
  function suggest(id,sk,en) {
    const row=known.get(id);
    if(!row||row.state==='waiting'||lines.some(x=>x.id===id))return;
    lines.push({...row,title:sk?say(sk,en):row.title});
  }
  for(const row of all)if(row.state==='review'||row.main&&reviewSources(p,row.id).length)suggest(row.id);
  for(const row of all)if(row.main&&row.state==='empty')suggest(row.id);
  if(hasType(p,'camera')){
    suggest('F28','Zdôvodnite lehotu výmazu záznamov aj kópií.','Justify how long recordings and copies are retained.');
    suggest('F42','Posúďte primeranosť záberu a vplyv na ľudí.','Assess proportionality and the effects of camera coverage on people.');
  }
  if(p.guide?.signals?.F25==='yes'||p.fields.F25.choices.includes('F25-06')||p.purposes?.some(x=>x.basis==='f'))
    suggest('F26','Odôvodnite záujem, nevyhnutnosť a vyváženie práv.','Explain the interest, necessity and balance of rights.');
  suggest('F09','Dokončite screening vrátane kontroly národných zoznamov.','Finish screening, including the national list checks.');
  for(const row of all)if(!['F56','F57','F48','F55'].includes(row.id))suggest(row.id);
  const taskOrder=[...waiting].sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));
  const now=lines.slice(0,4).map(row=>jump([h('span',{},row.title),icon('chevron')],row.route,'review-action-link'));
  const later=[];
  if(facts.risks.length||known.has('F48'))later.push(jump(say('Posúdiť riziká po overení opatrení','Assess remaining risks after verification'),'simple/12','review-action-link','chevron'));
  if(left.includes('F56')||facts.risks.length)later.push(jump(say('Posúdiť konzultáciu s úradom','Assess prior consultation'),'simple/15','review-action-link','chevron'));
  if(gates.length)later.push(jump(say('Skontrolovať podmienky spustenia','Check launch conditions'),'gates','review-action-link','chevron'));
  if(left.includes('F57')||!p.decision.state)later.push(jump(say('Zaznamenať rozhodnutie prevádzkovateľa','Record the controller’s decision'),'simple/16','review-action-link','chevron'));
  const group=(title,rows)=>rows.length?h('section',{class:'next-group'},h('h2',{},title),...rows):null;
  const urgentTests=tests.filter(x=>x.critical||x.kind==='failed');
  const awaiting=[...urgentTests.map(controlLink),...taskOrder.map(taskLink),
    ...tests.filter(x=>!x.critical&&x.kind!=='failed').map(controlLink)];
  for(const row of all.filter(x=>x.state==='waiting'))awaiting.push(jump([h('span',{},row.title),icon('chevron')],row.route,'review-action-link'));
  const limit=Math.max(2,urgentTests.length+Math.min(2,taskOrder.length));
  const front=awaiting.slice(0,limit);
  if(awaiting.length>limit)front.push(h('details',{},h('summary',{},say('Ďalšie overenia','More checks')+' · '+(awaiting.length-limit)),awaiting.slice(limit)));
  return div('next-groups',
    group(say('Čo môžem riešiť teraz','What I can do now'),now),
    group(say('Na čo čakám','What I’m waiting for'),front),
    group(say('Čo bude nasledovať','What comes next'),later));
}
function changedItems(p,recheck,details) {
  const map=reviewGroups(details,'change');
  for(const id of recheck)for(const source of reviewSources(p,id)){
    const n=stepNumber(source);
    if(!map.has(n))map.set(n,[]);
    map.get(n).push({id,step:stepNumber(id),primary:true});
  }
  const count=new Set([...map.values()].flat().map(x=>x.id)).size;
  return !count?null:div('assist-alert',h('strong',{},say('Znovu skontrolovať','Review again')+' · '+count),
    para(say('Odpovede zostali uložené. Pri každej zmene overte, či súvisiace závery stále platia.',
      'Your answers are saved. For each change, check whether the related conclusions still apply.')),
    [...map].map(([n,targets])=>h('details',{class:'change-source work-topic',open:map.size===1},
      h('summary',{},h('strong',{},say('Zmena v kroku ','Change in step ')+n+' · '+stepInfo(n,t.locale).title),icon('down')),
      div('assist-links',targets.map(item=>item.primary ?
        jump(stepLabel(item.step),'simple/'+item.step,'textlink','chevron'):
        jump(say('Krok ','Step ')+item.step+' · '+nameOf(item.id),detailRoute(item),'textlink','chevron'))))));
}

function laterDetails(details) {
  const map=reviewGroups(details,'context');
  if(!map.size) return null;
  return div('review-panel',
    h('details',{class:'work-topic','data-initial-context':map.size},
      h('summary',{},h('strong',{},say('Čo ste doplnili neskôr','Details added later')),icon('down')),
      para(say('Tieto údaje ste zadali prvýkrát po potvrdení súvisiacich odpovedí. Pri čítaní dokumentu skontrolujte, či spolu súhlasia. Opätovné potvrdenie sa nevyžaduje.',
        'You first entered these details after confirming related answers. Check their consistency when reading the document. No repeat confirmation is required.'),'hint'),
      [...map].map(([n,targets])=>div('change-source',
        h('strong',{},stepLabel(n)),
        div('assist-links',say('Súvisiace kroky','Related steps'),
          [...new Set(targets.map(row=>row.step))].map(step=>jump(stepLabel(step),'simple/'+step,'textlink','chevron')))))));
}
// The summary projects existing checks. A completed interview never closes a
// separate record, accepts an exclusion or changes a controller's decision.
export function simpleReview({p, s}) {
  const facts = overviewFacts(p);
  const issues = checkProject(p, s);
  const open = new Set(facts.open);
  const waiting = new Set([...open].filter(id=>progressCode(p,id)==='waiting'));
  const main = groups.map(([id]) => id);
  const left = stepOrder.map(n=>main[n-1]).filter(id => open.has(id));
  const next = left.find(id => progressCode(p,id)==='empty') || left.find(id => !waiting.has(id)) || left[0];
  const n = main.indexOf(next) + 1;
  const details = adaptiveItems(p,t.locale);
  const byType = type => issues.filter(x => x.path.startsWith(type + '.'));
  const sheets = byType('worksheets');
  const scenarios = byType('dispositions');
  const gates = byType('gates');
  const decision = byType('decision');
  const changes = byType('changes');
  const unmatched = issues.filter(x=>x.source==='action' && x.kind && !x.controlId);
  const pendingEvidence = p.evidence.filter(e => !['verified', 'na'].includes(e.status));
  const firstTask = facts.pending[0];
  const taskRoute = firstTask ? 'todo/task/' + firstTask.id : 'todo';
  const noteOnly=say('Iba poznámka', 'Note only');
  const noted=id=>p.fields[id].text.trim() || p.fields[id].choices.length;
  const recorded = p.decision.state ? decisionEnums.state[p.decision.state] :
    noted('F57') ? noteOnly : say('Bez rozhodnutia', 'No decision recorded');

  const critical = issues.filter(x => x.severity === 'blocker' || x.path === 'decision.conflict');
  const high = issues.find(x => x.path.endsWith('.high') && x.route === 'guide/F56');
  const urgent = critical.find(x => x.kind === 'failed') || high || critical[0] ||
    (facts.stop ? {message:say('Preverte zaznamenané prekážky a podmienky ich odstránenia.',
      'Check the recorded obstacles and what it takes to resolve them.'), route:'gates'} : null) ||
    issues.find(x => x.kind === 'failed' || x.path.endsWith('.high'));
  const priorityDetail = activeKinds.map(kind=>details.find(item=>item.kind===kind)).find(Boolean);
  const suggestDetail = item => ({
    message:[stepLabel(item.step),kindLabel(item.kind,t.locale),question(item)].join(' · '),
    route:detailRoute(item)
  });
  function suggestion() {
    if (urgent) return urgent;
    if (priorityDetail?.kind==='review') return suggestDetail(priorityDetail);
    if (!p.risks.length && noted('F43')) return {
      message:say('Riziko je zatiaľ len v poznámke. V kroku 11 ho pridajte do registra.',
        'The risk is only in a note. Add a risk record in step 11.'),route:'simple/11'};
    if (!p.controls.length && noted('F47') && p.risks.length) return {
      message:say('Opatrenie je zatiaľ len v poznámke. V kroku 12 ho prepojte s rizikom.',
        'The safeguard is only in a note. Link it to a risk in step 12.'),route:'simple/12'};
    if (next && !waiting.has(next)) return {message:stepLabel(n), route:'simple/' + n};
    if (priorityDetail) return suggestDetail(priorityDetail);
    if (firstTask) return {message:firstTask.question || say('Prejdite otvorené úlohy.', 'Review open tasks.'), route:taskRoute};
    const flag = issues.find(x => x.severity === 'review' || /\.(conflict|protection|excluded)$/.test(x.path));
    if (flag) return flag;
    if (scenarios.length) return {message:say('Prejdite situácie v katalógu a zvážte, komu môže vzniknúť ujma.',
      'Review the scenarios and consider who might be harmed.'), route:scenarios[0].route};
    const postponed=details.find(item=>deferred.includes(item.kind));
    if (postponed) return {message:postponed.reason || nameOf(postponed.id), route:detailRoute(postponed)};
    return issues[0] || {message:say('Pred zdieľaním skontrolujte celý dokument.', 'Review the full document before sharing.'), route:'document'};
  }
  const action = suggestion();

  const row = (label, value, route, alert = false, extraClass = '') => jump([
    h('span', {}, label), h('strong', {}, String(value)), icon('chevron')
  ], route, 'review-row' + (alert ? ' needs-attention' : '') + extraClass);
  // Count each risk or safeguard only once, even when several checks failed.
  function records(type, label, flagged) {
    const entries = byType(type);
    const ids = new Set([...entries.map(x => x.path.split('.')[1]), ...flagged.map(x => x.id)]);
    const count = p[type].filter(x => ids.has(x.id)).length;
    const mainId=type==='risks'?'F43':type==='controls'?'F47':null;
    const value = !p[type].length ? (mainId && noted(mainId) ? noteOnly : say('Bez záznamu', 'None recorded')) :
      count ? say('Na kontrolu · ', 'To review · ') + count :
      entries.length ? say('Overte odkazy', 'Check references') : say('Záznamy · ', 'Records · ') + p[type].length;
    return row(label, value, mainId && !p[type].length ? 'simple/'+(main.indexOf(mainId)+1) : entries[0]?.route || type);
  }
  function showSteps(code) {
    const ids=left.filter(id=>progressCode(p,id)===code);
    return ids.length ? h('details',{'data-progress':code},
      h('summary',{},stateLabel(code,t.locale)+' · '+ids.length),
      ids.map(id=>{
        const i=main.indexOf(id)+1;
        return jump([h('strong',{},i+' · '+stepInfo(i,t.locale).title),icon('chevron')],'simple/'+i,'review-field');
      })) : null;
  }
  const addressed = say('Hlavné kroky','Main steps');
  const done = main.length - left.length;
  const recheck=main.filter(id=>reviewSources(p,id).length);

  const queues=worklist(p,t.locale,details);
  const unfinished=left.length||details.some(x=>!['done','na'].includes(x.kind))||facts.tests.length||facts.pending.length||facts.risks.length||gates.length||critical.length||facts.stop;
  return div('simple-review',
    div('review-heading',
      head(say('Čo ešte treba overiť?', 'What still needs checking?'),
        unfinished?say('Posúdenie má otvorené body. O spustení rozhoduje prevádzkovateľ.',
          'Open issues remain. The controller decides whether processing can start.'):
          say('Skontrolujte dokument a rozhodnutie prevádzkovateľa.','Review the document and the controller’s decision.')),
      div('actions',
        jump(say('Podrobná kontrola', 'Full review'), 'todo', 'link-button', 'checked'),
        jump(say('Náhľad dokumentu', 'Document preview'), 'document', 'link-button', 'doc'))),
    div('review-start' + (urgent ? ' needs-attention' : ''),
      div('review-score', para(addressed, 'kicker'), h('strong', {}, done + ' / ' + main.length),
        h('progress', {value:done, max:main.length, 'aria-label':addressed}),
        para(say('Posúdené alebo odôvodnene vylúčené', 'Assessed or excluded with reasons'),'hint'),
        jump(say('Všetky témy', 'All topics'), 'simple/list', 'textlink', 'list')),
      div('review-next', para(urgent ? say('Prednostne overte', 'Check this first') : say('Ďalší krok', 'Next step'), 'kicker'),
        h('strong', {}, action.message),
        jump([say('Pokračovať', 'Continue'), icon('arrow')], action.route, 'link-button primary'))),
    changedItems(p,recheck,details),
    nextActions(p,queues,facts,left,gates),
    laterDetails(details),
    h('details',{class:'review-details'},
      h('summary',{},icon('list'),say('Všetky otázky, úlohy a odborné kontroly','All questions, tasks and detailed checks'),icon('down')),
      para(say('Počty sa prekrývajú. Jedna odpoveď môže pomôcť pri viacerých kontrolách.',
        'Counts overlap. One answer can support several checks.'),'hint'),
      actionPanel(queues),
    div('review-grid review-records',
        div('review-panel',
          h('h2', {}, say('Odpovede a podklady', 'Answers and records')),
          row(say('Otvorené hlavné otázky', 'Open key questions'), left.length, next ? 'simple/' + n : 'simple/list'),
          showSteps('empty'),showSteps('waiting'),showSteps('ready'),
          changes.length ? row(say('Zmeny na kontrolu', 'Changes to review'), changes.length, 'todo') : null,
          row(say('Neuzavreté odborné karty', 'Open worksheets'), new Set(sheets.map(x => x.route)).size,
            sheets[0]?.route || 'worksheets'),
          records('evidence', say('Dôkazy', 'Evidence'), pendingEvidence),
          h('details',{class:'review-index'},
            h('summary',{},icon('list'),h('span',{},say('Doplňujúce otázky podľa stavu','Follow-up questions by status')),icon('down')),
            reviewDetails(details))),
        div('review-panel',
          h('h2', {}, say('Riziká a rozhodnutie', 'Risks and decision')),
          critical.length ? row(say('Kritické upozornenia', 'Critical alerts'), critical.length, 'todo', true) : null,
          facts.stop ? row(say('Zaznamenané prekážky', 'Recorded obstacles'), facts.stop, 'gates', true) : null,
          high && row(say('Zostáva vysoké riziko', 'High risk remains'), say('Článok 36', 'Article 36'), high.route, true),
          row(say('Situácie na posúdenie', 'Scenarios to assess'), facts.unresolved.length, scenarios[0]?.route || 'risks'),
          records('risks', say('Riziká pre ľudí', 'Risks to people'), facts.risks),
          records('controls', say('Opatrenia a skúšky', 'Safeguards and tests'), facts.tests),
          unmatched.length ? row(say('Otvorené skúšky bez priradeného opatrenia','Open tests without a linked safeguard'),
            unmatched.length,unmatched[0].route,true) : null,
          row(say('Neuzavreté podmienky', 'Open decision checks'), new Set(gates.map(x => x.path.split('.')[1]).filter(id => p.gates[id])).size, 'gates'),
          row(say('Rozhodnutie', 'Decision'), recorded, 'simple/16', !!decision.length, ' review-decision'),
          decision.length ? para(say('Doplňte alebo overte záznam rozhodnutia.', 'Complete or review the decision record.'), 'hint') : null))));
}
