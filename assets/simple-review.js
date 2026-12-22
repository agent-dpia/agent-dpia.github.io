import {progressCode,stateLabel} from './answer-progress.js';
import {t} from './i18n.js';
import {h} from './ui.js';
import {div, head, icon, jump, para} from './components.js';
import {decisionEnums} from './definitions.js';
import {nameOf} from './guide.js';
import {checkProject} from './model.js';
import {overviewFacts} from './overview.js';
import {groups, stepInfo, focusFor} from './simple-plan.js';

const say = (sk, en) => t.locale === 'en' ? en : sk;
const fieldRoute = id => 'guide/' + id + '/all';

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
  const details = groups.flatMap(group => group.slice(1)).filter(id => open.has(id));
  const focused = details.filter(id => focusFor(p, id, t.locale));
  const other = details.filter(id => !focused.includes(id));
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
  const priorityDetail = focused.find(id => !waiting.has(id));
  function suggestion() {
    if (urgent) return urgent;
    if (!p.risks.length && noted('F43')) return {
      message:say('Riziko je zatiaľ len v poznámke. V kroku 11 ho pridajte do registra.',
        'The risk is only in a note. Add a risk record in step 11.'),route:'simple/11'};
    if (!p.controls.length && noted('F47') && p.risks.length) return {
      message:say('Opatrenie je zatiaľ len v poznámke. V kroku 12 ho prepojte s rizikom.',
        'The safeguard is only in a note. Link it to a risk in step 12.'),route:'simple/12'};
    if (next && !waiting.has(next)) return {
      message:say('Krok ', 'Step ') + n + ' · ' + stepInfo(n, t.locale).title, route:'simple/' + n};
    if (priorityDetail) return {message:nameOf(priorityDetail), route:fieldRoute(priorityDetail)};
    if (firstTask) return {message:firstTask.question || say('Prejdite otvorené úlohy.', 'Review open tasks.'), route:taskRoute};
    const flag = issues.find(x => x.severity === 'review' || /\.(conflict|protection|excluded)$/.test(x.path));
    if (flag) return flag;
    if (scenarios.length) return {message:say('Prejdite situácie v katalógu a zvážte, komu môže vzniknúť ujma.',
      'Review the scenarios and consider who might be harmed.'), route:scenarios[0].route};
    if (details.length) return {message:nameOf(details[0]), route:fieldRoute(details[0])};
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
  const questions = (ids, label, reasons = false) => ids.length ? h('details', {},
    h('summary', {}, label + ' · ' + ids.length),
    ids.map(id => jump([div('', h('strong', {}, nameOf(id)),
      reasons && para(focusFor(p, id, t.locale), 'hint')), icon('chevron')], fieldRoute(id), 'review-field'))) : null;
  function showSteps(code) {
    const ids=left.filter(id=>progressCode(p,id)===code);
    return ids.length ? h('details',{'data-progress':code},
      h('summary',{},stateLabel(code,t.locale)+' · '+ids.length),
      ids.map(id=>{
        const i=main.indexOf(id)+1;
        return jump([h('strong',{},i+' · '+stepInfo(i,t.locale).title),icon('chevron')],'simple/'+i,'review-field');
      })) : null;
  }
  const addressed = say('Posúdené alebo odôvodnene vylúčené', 'Assessed or excluded with reasons');
  const done = main.length - left.length;

  return div('simple-review',
    head(say('Čo ešte treba overiť?', 'What still needs checking?'),
      say('Sprievodca zachytáva základné odpovede. O spustení rozhoduje prevádzkovateľ po posúdení rizík a podkladov.',
        'The guide captures key answers. The controller decides whether to proceed after reviewing risks and evidence.')),
    div('review-start' + (urgent ? ' needs-attention' : ''),
      div('review-score', para(addressed, 'kicker'), h('strong', {}, done + ' / ' + main.length),
        h('progress', {value:done, max:main.length, 'aria-label':addressed}),
        jump(say('Všetky kroky', 'All steps'), 'simple/list', 'textlink', 'list')),
      div('review-next', para(urgent ? say('Prednostne overte', 'Check this first') : say('Ďalší krok', 'Next step'), 'kicker'),
        h('strong', {}, action.message),
        jump([say('Pokračovať', 'Continue'), icon('arrow')], action.route, 'link-button primary'))),
    div('review-grid',
      div('review-panel',
        h('h2', {}, say('Odpovede a podklady', 'Answers and records')),
        row(say('Otvorené hlavné otázky', 'Open key questions'), left.length, next ? 'simple/' + n : 'simple/list'),
        showSteps('empty'),showSteps('waiting'),showSteps('ready'),
        row(say('Úlohy pre kolegov', 'Open team tasks'), facts.pending.length, taskRoute),
        changes.length ? row(say('Zmeny na kontrolu', 'Changes to review'), changes.length, 'todo') : null,
        row(say('Neuzavreté odborné karty', 'Open worksheets'), new Set(sheets.map(x => x.route)).size,
          sheets[0]?.route || 'worksheets'),
        records('evidence', say('Dôkazy', 'Evidence'), pendingEvidence),
        questions(focused, say('Prednostne overte', 'Priority follow-ups'), true),
        questions(other, say('Ďalšie otvorené otázky', 'Other open questions')),
        para(say('Odôvodnené vylúčenia sa rátajú medzi uzavreté otázky. Pri otvorených posúďte, či sa vás týkajú.',
          'Justified exclusions count as addressed. Review which open questions apply to you.'), 'hint')),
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
        decision.length ? para(say('Doplňte alebo overte záznam rozhodnutia.', 'Complete or review the decision record.'), 'hint') : null)),
    div('actions',
      jump(say('Podrobná kontrola', 'Full review'), 'todo', 'link-button', 'checked'),
      jump(say('Náhľad dokumentu', 'Document preview'), 'document', 'link-button', 'doc')));
}
