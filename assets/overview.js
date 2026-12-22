import {catalogIncludes} from './universal-risks.js';
import {t} from './i18n.js';
import {questions, nameOf, complete, order, checks} from './guide.js';
import {h} from './ui.js';
import {div, para, jump, icon} from './components.js';
import {decisionEnums} from './definitions.js';

const say = (sk,en) => t.locale === 'en' ? en : sk;
export const firstPass = ['F14', 'F19', 'F10', 'F13', 'F20', 'F25', 'F43', 'F45'];

// Counts are separate views of the same case. They are never added together to
// infer completeness, permission to start, or a numerical compliance score.
export function overviewFacts(p) {
  const ids = order.filter(id => questions[id]);
  const open = ids.filter(id => !complete(p,id));
  const pending = p.guide?.tasks.filter(item=>!item.done) || [];
  const flags = checks(p);
  const blockers = flags.filter(issue=>issue.severity==='blocker' || issue.path==='decision.conflict');
  const stop = Object.values(p.gates).filter(g=>g.result==='blocked').length;
  const tests = p.controls.filter(c => !c.validation || c.validation!=='pass' || c.state!=='implemented' ||
    flags.some(item=>item.controlId===c.id || item.path==='controls.'+c.id+'.conflict'));
  const risks = p.risks.filter(r=>!r.inherentLevel || !r.residualLevel ||
    !r.legalHigh || r.legalHigh==='uncertain' || flags.some(x=>x.riskIds?.includes(r.id) || x.path.startsWith('risks.'+r.id+'.')));
  const unresolved = Object.entries(p.dispositions).filter(([id])=>catalogIncludes(p,id)).filter(([id,d]) => !d.status || d.status==='uncertain' ||
    !d.reason.trim() || d.status==='yes' && !p.risks.some(r=>r.sourceId===id));
  const unanswered = open.find(id=>!pending.some(task=>task.field===id));
  const priority = blockers.find(x=>x.kind==='failed') || blockers[0] ||
    (stop ? {message:say('Pozrite si zaznamenané prekážky a podmienky ich odstránenia.',
      'Review the recorded obstacles and what it takes to resolve them.'),route:'gates'} : null) ||
    flags.find(x=>x.severity==='review' || /\.(high|protection|conflict)$/.test(x.path)) ||
    (unanswered ? {message:nameOf(unanswered),route:'guide/'+unanswered+'/all'} : null) ||
    (pending.length ? {message:pending[0].question,route:'todo/task/'+pending[0].id} : null) ||
    (unresolved.length ? {message:say('Posúďte zostávajúce situácie v katalógu.','Review the remaining scenarios.'),route:'risks'} : null) ||
    {message:say('Skontrolujte podklady a rozhodnutie.','Check supporting records and the decision.'),route:'todo'};
  return {total:ids.length, open, pending, stop, blockers, tests, risks, unresolved, priority};
}

export function overview(p) {
  const {total,open,pending,stop,blockers,tests,risks,unresolved,priority} = overviewFacts(p);
  const count = total-open.length;
  const tile = (value,title,route,alert=false)=>jump([
    h('strong',{},String(value)), h('span',{},title), icon('chevron')], route, 'metric'+(alert?' attention':''));
  const lead = say('Odporúčaný ďalší krok','Suggested next step');
  const decision = p.decision.state ? decisionEnums.state[p.decision.state] : say('Zatiaľ bez rozhodnutia','No decision recorded');
  const answered = say('Uzavreté otázky sprievodcu','Guide questions addressed');
  return h('section',{class:'overview-board','aria-label':say('Prehľad posúdenia','Assessment overview')},
    div('overview-lead'+(blockers.length || stop ? ' attention':''),
      div('overview-count',para(answered,'kicker'),h('strong',{},count + ' / ' + total),
        h('progress',{value:count,max:total,'aria-label':answered}),para(decision)),
      div('overview-next',para(lead,'kicker'),jump([h('strong',{},priority.message),icon('arrow')],priority.route,'next-link'))),
    div('metrics',
      tile(open.length, open.length===1 ? say('Otvorená otázka','Open guide question') : say('Otvorené otázky','Open guide questions'),open.length?'guide/'+open[0]+'/all':'guide'),
      tile(pending.length, pending.length===1 ? say('Úloha pre kolegu','Open task') : say('Úlohy pre kolegov','Open tasks'),'todo'),
      tile(risks.length, risks.length===1 ? say('Riziko na kontrolu','Risk to review') : say('Riziká na kontrolu','Risks to review'),'risks'),
      tile(tests.length, tests.length===1 ? say('Opatrenie na kontrolu','Safeguard to review') : say('Opatrenia na kontrolu','Safeguards to review'),'controls'),
      tile(blockers.length, blockers.length===1 ? say('Kritické upozornenie','Critical alert') : say('Kritické upozornenia','Critical alerts'),'todo',!!blockers.length),
      tile(stop, stop===1 ? say('Zaznamenaná prekážka','Recorded obstacle') : say('Zaznamenané prekážky','Recorded obstacles'),'gates',!!stop)),
    div('overview-note',jump(say('Neposúdené situácie v katalógu','Scenarios still to assess')+' · '+unresolved.length,'risks'),
      para(say('Počty sa môžu prekrývať. Stav otázok zahŕňa aj odôvodnené vylúčenia. O spustení rozhoduje prevádzkovateľ.',
        'Counts may overlap. Questions with a justified exclusion count as addressed. The controller decides whether to proceed.'),'hint')));
}
export function firstPassSummary(p) {
  const facts = overviewFacts(p);
  const done=firstPass.filter(id=>complete(p,id)).length;
  const next=facts.open.find(id=>!firstPass.includes(id)) || facts.open[0];
  return div('first-pass-end', icon('checked'), div('',h('strong',{},
    say('Prvý prechod je za vami','You’ve reached the end of the first pass')),
    para(say('Základné otázky s odpoveďou','Key questions addressed')+' · '+done+' / '+firstPass.length+'. '+
      say('Teraz vyberte riziká pre ľudí. Pred rozhodnutím sa vráťte k ostatným otázkam.',
        'Choose risks to people below. Return to the other questions before deciding.')),
    div('actions',jump(say('Pozrieť otvorené časti','Review open sections'),'topics','textlink','list'),
      next ? jump(say('Ďalšia otvorená otázka','Next open question'),'guide/'+next+'/all','textlink','arrow'):null)));
}
