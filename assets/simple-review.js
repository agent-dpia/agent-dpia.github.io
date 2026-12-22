import {progressCode,stateLabel} from './answer-progress.js';
import {t,calendarDate} from './i18n.js';
import {h} from './ui.js';
import {div, head, icon, jump, para} from './components.js';
import {decisionEnums} from './definitions.js';
import {nameOf} from './guide.js';
import {checkProject} from './model.js';
import {overviewFacts} from './overview.js';
import {groups, stepInfo} from './simple-plan.js';
import {adaptiveItems, kindLabel, activeKinds, openKinds} from './adaptive.js';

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
  const panel = div('review-panel review-adaptive',
    h('h2',{},say('Doplňujúce otázky','Follow-up questions')),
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

// The summary projects existing checks. A completed interview never closes a
// separate record, accepts an exclusion or changes a controller's decision.
export function simpleReview({p, s}) {
  const facts = overviewFacts(p);
  const issues = checkProject(p, s);
  const open = new Set(facts.open);
  const waiting = new Set([...open].filter(id=>progressCode(p,id)==='waiting'));
  const main = groups.map(([id]) => id);
  const left = main.filter(id => open.has(id));
  const next = left.find(id => progressCode(p,id)==='empty') || left.find(id => !waiting.has(id)) || left[0];
  const n = main.indexOf(next) + 1;
  const details = adaptiveItems(p,t.locale);
  const byType = type => issues.filter(x => x.path.startsWith(type + '.'));
  const sheets = byType('worksheets');
  const scenarios = byType('dispositions');
  const gates = byType('gates');
  const decision = byType('decision');
  const changes = byType('changes');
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

  return div('simple-review',
    div('review-heading',
      head(say('Čo ešte treba overiť?', 'What still needs checking?'),
        say('O spustení rozhoduje prevádzkovateľ po posúdení rizík a podkladov.',
          'The controller decides whether to proceed after reviewing risks and evidence.')),
      div('actions',
        jump(say('Podrobná kontrola', 'Full review'), 'todo', 'link-button', 'checked'),
        jump(say('Náhľad dokumentu', 'Document preview'), 'document', 'link-button', 'doc'))),
    div('review-start' + (urgent ? ' needs-attention' : ''),
      div('review-score', para(addressed, 'kicker'), h('strong', {}, done + ' / ' + main.length),
        h('progress', {value:done, max:main.length, 'aria-label':addressed}),
        para(say('Posúdené alebo odôvodnene vylúčené', 'Assessed or excluded with reasons'),'hint'),
        jump(say('Všetky kroky', 'All steps'), 'simple/list', 'textlink', 'list')),
      div('review-next', para(urgent ? say('Prednostne overte', 'Check this first') : say('Ďalší krok', 'Next step'), 'kicker'),
        h('strong', {}, action.message),
        jump([say('Pokračovať', 'Continue'), icon('arrow')], action.route, 'link-button primary'))),
    div('review-grid',
      reviewDetails(details),
      div('review-records',
        div('review-panel',
          h('h2', {}, say('Odpovede a podklady', 'Answers and records')),
          row(say('Otvorené hlavné otázky', 'Open key questions'), left.length, next ? 'simple/' + n : 'simple/list'),
          showSteps('empty'),showSteps('waiting'),showSteps('ready'),
          row(say('Úlohy pre kolegov', 'Open team tasks'), facts.pending.length, taskRoute),
          changes.length ? row(say('Zmeny na kontrolu', 'Changes to review'), changes.length, 'todo') : null,
          row(say('Neuzavreté odborné karty', 'Open worksheets'), new Set(sheets.map(x => x.route)).size,
            sheets[0]?.route || 'worksheets'),
          records('evidence', say('Dôkazy', 'Evidence'), pendingEvidence)),
        div('review-panel',
          h('h2', {}, say('Riziká a rozhodnutie', 'Risks and decision')),
          critical.length ? row(say('Kritické upozornenia', 'Critical alerts'), critical.length, 'todo', true) : null,
          facts.stop ? row(say('Zaznamenané prekážky', 'Recorded obstacles'), facts.stop, 'gates', true) : null,
          high && row(say('Zostáva vysoké riziko', 'High risk remains'), say('Článok 36', 'Article 36'), high.route, true),
          row(say('Situácie na posúdenie', 'Scenarios to assess'), facts.unresolved.length, scenarios[0]?.route || 'risks'),
          records('risks', say('Riziká pre ľudí', 'Risks to people'), facts.risks),
          records('controls', say('Opatrenia a skúšky', 'Safeguards and tests'), facts.tests),
          row(say('Neuzavreté podmienky', 'Open decision checks'), new Set(gates.map(x => x.path.split('.')[1]).filter(id => p.gates[id])).size, 'gates'),
          row(say('Rozhodnutie', 'Decision'), recorded, 'simple/16', !!decision.length, ' review-decision'),
          decision.length ? para(say('Doplňte alebo overte záznam rozhodnutia.', 'Complete or review the decision record.'), 'hint') : null))));
}
