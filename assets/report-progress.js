// Read-only views shared by the report, brief and plan. A note or a selected
// hint can inform a decision. Only the controller's record states its outcome.
import {t, tr, calendarDate} from './i18n.js';
import {decisionEnums} from './definitions.js';
import {topics, questions, complete, selection} from './guide.js';
import {groups} from './simple-plan.js';
import {progressLabel, progressCode} from './answer-progress.js';

const label = (sk,en) => t.locale === 'en' ? en : sk;
const clean = value => value?.trim().replace(/\s+/gu,' ') || '';
const join = (...values) => values.filter(Boolean).join(' · ');
export const sameText = (a,b) => !!clean(a) && clean(a) === clean(b);
// Reusing advice from the guide must neither duplicate it nor silently lose
// new qualifications in the decision record. Only skip an exact copied block.
export function decisionAdvice(p) {
  const advice=p.fields.F51, reply=p.fields.F52, text=p.decision.dpo;
  const copies = (field,sk,en)=>field.status!=='na' && field.text.trim() ?
    [field.text, sk+' · '+field.text.trim(), en+' · '+field.text.trim()] : [];
  const sources=copies(advice,'Rada DPO','DPO advice');
  const responses=copies(reply,'Reakcia prevádzkovateľa','Controller response');
  if ([...sources,...responses].some(copy=>sameText(copy,text))) return '';
  if (sources.some(a=>responses.some(b=>sameText(a+'\n'+b,text)||sameText(b+'\n'+a,text)))) return '';
  return text;
}
export const hasNote = (p,id) => {
  const a = p.fields[id];
  return !!(a.text.trim() || a.reason.trim() || (a.status !== 'na' && a.choices.length));
};
export function decisionLabel(p) {
  if (p.decision.state) return decisionEnums.state[p.decision.state];
  if (hasNote(p,'F57') || Object.values(p.decision).some(value=>value.trim()))
    return label('Stav rozhodnutia v zázname prevádzkovateľa čaká na potvrdenie.',
      'The decision status in the controller’s record is unconfirmed.');
  return label('Rozhodnutie nie je zaznamenané.', 'No decision recorded.');
}

export const provisional = (p,id) => id==='F57' && hasNote(p,id) ?
  label('Poznámka k rozhodnutiu', 'Decision note') :
  id==='F43' && !p.risks.length ? label('Opis rizika bez samostatného hodnotenia','Risk description awaiting assessment') :
  id==='F47' && !p.controls.length ? label('Návrh opatrenia bez záznamu skúšky','Proposed safeguard without a test record') : '';

export function answerNote(p,s,id) {
  const a = p.fields[id];
  const picks = selection(s.fields.find(f=>f.id===id), a, tr);
  const text = join(a.status === 'na' && label('Nevzťahuje sa', 'Not applicable'), clean(a.text), clean(a.reason),
    a.status !== 'na' && picks.length && join(id==='F57' ? label('Voľba v sprievodcovi','Guide selection') :
      label('Vybrané možnosti','Selected options'), picks.join(' · ')));
  if (!text) return '';
  const review = !complete(p,id) || (a.status==='na' && clean(a.text));
  return join(provisional(p,id),review && (progressCode(p,id)==='waiting' ?
    progressLabel(p,id,tr.locale) : label('Na preverenie','To verify')), text);
}

export const taskText = task => join(task.question,
  task.owner.trim() || label('Zodpovednosť neurčená','Owner not assigned'),
  calendarDate(task.due,tr) || label('Termín neurčený','No due date set'));

const steps = new Map(groups.map(([id],index)=>[id,index+1]));
export const openFields = (p,s) => new Set(s.fields.filter(f=>!complete(p,f.id)).map(f=>f.id));
export function openCounts(missing) {
  const main=[...missing].filter(id=>steps.has(id)).length;
  return join(label('Otvorené hlavné kroky','Open main steps')+' · '+main+label(' z ',' of ')+steps.size,
    label('Otvorené doplňujúce otázky','Open additional questions')+' · '+(missing.size-main));
}

// Each unresolved answer has one place in the checklist. The section number
// points back to the original heading even if the answer was not started.
export function openQuestions({p,s,issues,tasks,add,esc}, {plan=false}={}) {
  const missing = openFields(p,s);
  const refs = new Map(s.nodes.flatMap(node=>node.fields.map(id=>[id,node.id])));
  const gaps = new Map();
  for (const issue of issues) {
    const [type,id,sub]=issue.path.split('.');
    if (type==='fields' && !gaps.has(id) && sub!=='status') gaps.set(id,issue.message);
  }
  const pending = new Map();
  for (const task of tasks) {
    if (!pending.has(task.field)) pending.set(task.field,[]);
    pending.get(task.field).push(task);
  }
  if (missing.size) {
    if (!plan) add('---');
    add('**'+(plan ? label('Otvorené body posúdenia','Open assessment items') :
      label('Doplniť pred uzavretím posúdenia','Open questions before completing the assessment'))+' · '+missing.size+'**');
    add(openCounts(missing));
    add(label('Čísla na začiatku riadkov odkazujú na časti posúdenia. Pri každej otázke overte, či sa vás týka. Prípadné vylúčenie odôvodnite.',
      'The first number in each row refers to a section of the assessment. Check which questions apply and explain any exclusions.'));
    add(label('Ak pri otázke nie je uvedená úloha, zodpovednosť ani termín k nej neboli priradené v zozname úloh.',
      'Where no task is shown, the task list assigns no owner or due date to that question.'));
    if (!plan && tasks.length) add('**'+label('Úlohy na overenie','Tasks to verify')+' · '+tasks.length+'**');
    for (const topic of topics) {
      const rows = [];
      for (const id of topic.ids.filter(id=>missing.has(id))) {
        const question=questions[id][0];
        const gap=gaps.get(id);
        const state=progressCode(p,id);
        const detail=gap && !sameText(gap,question) ? gap : '';
        const step=steps.has(id) && label('Krok ','Step ')+steps.get(id);
        const item=join(refs.get(id),step,state!=='empty' && progressLabel(p,id,tr.locale),question,detail);
        rows.push('- '+esc(item));
        for (const task of pending.get(id) || []) {
          const note = plan ? join(task.owner || label('Zodpovednosť neurčená','Owner not assigned'),calendarDate(task.due,tr) || label('Termín neurčený','No due date set')) : taskText(task);
          if (note) rows.push('  - '+esc(note));
        }
      }
      if (rows.length) add('**'+topic.name+'**\n\n'+rows.join('\n'));
    }
  }
  if (!plan) {
    const other=tasks.filter(task=>!missing.has(task.field));
    if (other.length) {
      add('**'+(missing.size ? label('Ďalšie úlohy','Other tasks') :
        label('Úlohy na overenie','Tasks to verify')+' · '+tasks.length)+'**');
      add(other.map(task=>'- '+esc(taskText(task))).join('\n'));
    }
  }
}
