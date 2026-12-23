import {projectReuse} from './reuse.js';
import {complete, fieldGap, nameOf} from './guide.js';
import {hasEntry} from './answer-progress.js';
import {ruleFor,cueQuestion} from './adaptive-rules.js';
import {signalAnswers} from './follow-ups.js';
import {groups,stepInfo} from './simple-plan.js';
import {steps, dependencies, tasksFor, stale, uncertainCue} from './adaptive-state.js';
export {RULE_VERSION} from './adaptive-state.js';

const labels={
  ask:['Doplniť','To answer'],supplement:['Doplniť k podkladom','Build on existing details'],verify:['Overiť, či sa nás týka','Check relevance'],
  confirm:['Skontrolovať záznam','Check existing record'],exclude:['Navrhované vylúčenie','Suggested exclusion'],
  waiting:['Čakáme na informáciu','Waiting for information'],later:['Po ďalšom kroku','Pending a prior step'],
  done:['Posúdené','Assessed'],na:['Odôvodnene vylúčené','Excluded with reasons'],
  review:['Znovu posúdiť','Reassess']
};
export const kindLabel=(kind,lang='sk')=>labels[kind]?.[lang==='en'?1:0]||'';
export const activeKinds=['review','ask','verify','confirm','supplement','exclude'];
export const openKinds=[...activeKinds,'waiting','later'];
const sourceStep=new Map(groups.flatMap((ids,index)=>ids.map(id=>[id,index+1])));

// Show each source step once, and only the events since the last decision
// on this answer. The full history is retained in the audit export.
function sourceSteps(item,action) {
  const found=new Set();
  for(let i=item.history.length-1;i>=0;i--) {
    const event=item.history[i];
    if(['assess','exclude','reopen'].includes(event.action)) break;
    if(event.cue || event.action!==action) continue;
    for (const id of event.sources) if(id!==item.id && sourceStep.has(id)) found.add(sourceStep.get(id));
  }
  return [...found].sort((a,b)=>a-b);
}
export function reviewGroups(items,action) {
  const bySource=new Map();
  for(const item of items) {
    if(action==='context' ? !['done','na'].includes(item.kind) : item.kind!=='review') continue;
    for(const n of sourceSteps(item,action)) {
      if(!bySource.has(n)) bySource.set(n,[]);
      bySource.get(n).push(item);
    }
  }
  return new Map([...bySource].sort(([a],[b])=>a-b));
}
function historyFor(p,id,lang) {
  const en=lang==='en';
  return (p.guide?.routing?.[id]?.history||[]).map(event=>{
    let reason=event.reason;
    if(event.cue) {
      const answer=signalAnswers[event.value]?.[en?1:0] || (en?'Choice cleared':'Výber zrušený');
      reason=cueQuestion(event.cue,lang,p)+' – '+answer;
    }
    const refs=event.sources.join(', ');
    return {...event,reason:[reason,refs].filter(Boolean).join(' · ')};
  });
}
export function adaptiveItem(p,id,lang='sk') {
  const {step,main}=steps.get(id), a=p.fields[id];
  const say=(sk,en)=>lang==='en'?en:sk;
  const rule=ruleFor(p,id,lang);
  const tasks=tasksFor(p,id);
  const open=tasks.filter(x=>!x.done);
  const history=historyFor(p,id,lang);
  const sources=dependencies[id];
  const facts=hasEntry(p,id);
  const started=hasEntry(p,main) || !!p.guide?.signals?.[main] || p.fields[main].status==='waiting';
  const trigger=rule.cues.some(x=>x.answer);
  const reuse=projectReuse(p,id,lang);
  const tailored=rule.kind==='ask' && !rule.conflict && reuse.tailored;
  const item={...rule,...reuse,id,main,step,tasks,history,sources,base:rule.kind,basis:rule.reason,
    prompt:tailored||rule.prompt||nameOf(id)};
  if(tailored) item.evidence=reuse.facts.map(f=>f.label+' · '+f.value).join('\n');
  if (complete(p,id)) {
    if (a.status==='na') return {...item,kind:'na',reason:a.reason};
    return {...item,kind:'done'};
  }
  if(open.length || a.status==='waiting') {
    return {...item,kind:'waiting',reason:open.length ?
      say('Vyriešte súvisiacu úlohu a potom skontrolujte odpoveď.','Resolve the linked task, then review the answer.') : rule.reason};
  }
  if(item.linked.some(r=>!r.valid)) return {...item,kind:'review',reason:fieldGap(p,id)||rule.reason};
  if(rule.conflict) return {...item,kind:'review'};
  if(uncertainCue(p,id)) return {...item,kind:'waiting'};
  if(stale(p,id)) {
    const changed=sourceSteps(item,'change').map(n=>say('Krok ','Step ')+n+' · '+stepInfo(n,lang).title);
    const reason=changed.length ? changed.join(', ')+' — '+say(
      'podklady sa zmenili. Overte, či pôvodná odpoveď stále platí.',
      'the details changed. Check whether the original answer still applies.') :
      say('Podklad sa zmenil. Skontrolujte skorší záver.','The supporting information changed. Recheck the earlier conclusion.');
    return {...item,kind:'review',reason};
  }
  if(a.status==='na' || a.status==='answered') return {...item,kind:'review',reason:fieldGap(p,id)||rule.reason};
  if(!started && !trigger && !facts && !tasks.length) {
    return {...item,kind:'later',deferred:true,reason:say('Najprv opíšte prípad v kroku ','First describe the case in step ')+step+'.'};
  }
  if(facts && rule.kind==='verify' && (a.text.trim() || a.choices.length))
    return {...item,kind:'ask'};
  if(rule.kind==='confirm' && fieldGap(p,id))
    return {...item,kind:'ask',prompt:fieldGap(p,id)};
  if(item.kind==='ask' && reuse.ready && !fieldGap(p,id) && !a.text.trim())
    return {...item,kind:'confirm',prompt:id==='F49'?
      say('Je plán overenia pri každom opatrení správny? Výsledky skúšok sa posudzujú osobitne.','Is the verification plan correct for every safeguard? Test results are assessed separately.'):
      say('Pokrývajú záznamy aj túto otázku? Skontrolujte rozsah a prípadné výnimky.','Do the records cover this question? Check their scope and any exceptions.')};
  if(item.kind==='ask' && reuse.facts.length) item.kind='supplement';
  return item;
}

export function adaptiveItems(p,lang='sk') {
  return [...steps.keys()].map(id=>adaptiveItem(p,id,lang));
}
