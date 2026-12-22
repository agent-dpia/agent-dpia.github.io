import {groups} from './simple-plan.js';
import {progressCode} from './answer-progress.js';
import {activeKinds} from './adaptive.js';

// Only presentation order changes. Existing routes, field IDs, evidence and
// report order stay stable, including when a 2.9 backup is restored.
export const topics = [
  {steps:[1,2], title:['Účel a fungovanie','Purpose and operation'],
    question:['Čo chcete dosiahnuť a ako to funguje?','What do you want to achieve and how does it work?']},
  {steps:[3,4,6], title:['Ľudia a údaje','People and data'],
    question:['Koho a akých údajov sa to týka?','Whose data will you use and how?']},
  {steps:[5,7,8,9], title:['Zákonnosť a práva','Lawfulness and rights'],
    question:['Môžete údaje takto používať?','Can you use the data this way?']},
  {steps:[10,11,12], title:['Riziká a ochrana','Risks and safeguards'],
    question:['Čo sa môže pokaziť a ako tomu zabránite?','What could go wrong and how will you prevent it?']},
  {steps:[13], title:['Konzultácie','Consultations'],
    question:['S kým ste to konzultovali?','Whom have you consulted?']},
  {steps:[14,15,16], title:['Rozhodnutie a revízia','Decision and review'],
    question:['Môžeme systém spustiť?','Can the system go live?']}
];
export const stepOrder = topics.flatMap(t=>t.steps);
export const topicFor = n=>topics.find(t=>t.steps.includes(n));
export const topicLabel = (t,lang)=>t.title[lang==='en'?1:0];
export const mainFor = n=>groups[n-1][0];
const resolved=state=>state==='assessed'||state==='na';
export const available=state=>!resolved(state)&&state!=='waiting';
export function topicStatus(p,topic,details) {
  const states=topic.steps.map(n=>progressCode(p,mainFor(n)));
  const items=details.filter(item=>topic.steps.includes(item.step));
  const assessed=states.filter(resolved).length;
  const waiting=states.filter(x=>x==='waiting').length+items.filter(x=>x.kind==='waiting').length;
  const outstanding=items.filter(x=>!['done','na'].includes(x.kind)).length;
  const active=items.filter(x=>activeKinds.includes(x.kind));
  const i=states.findIndex(available);
  const first=active.find(x=>x.kind==='review')||active[0];
  const target=i>=0 ? 'simple/'+topic.steps[i] : first ? 'simple/'+first.step+'/'+first.id : 'simple/'+(topic.steps[states.indexOf('waiting')]||topic.steps[0]);
  return {assessed,waiting,outstanding,target,finished:assessed===states.length&&!outstanding};
}

// A first pass moves through main questions. The review links separately to
// follow-ups. A skipped or waiting item is always reachable via the topic map.
export function nextMain(p,n) {
  return stepOrder.slice(stepOrder.indexOf(n)+1).find(x=>available(progressCode(p,mainFor(x))))||17;
}

// A focused review stays in the same topic, visits every other available
// item at most once per scan, then returns to the review. No status is changed.
export function nextRelated(p,n,id,details) {
  const byId=new Map(details.map(d=>[d.id,d]));
  const rows=topicFor(n).steps.flatMap(step=>groups[step-1].map((key,i)=>({key,step,main:i===0})));
  const at=rows.findIndex(x=>x.key===id);
  const next=rows.slice(at+1).concat(rows.slice(0,at)).find(row=>row.main?
    available(progressCode(p,row.key)):activeKinds.includes(byId.get(row.key)?.kind));
  return next?'simple/'+next.step+(next.main?'':'/'+next.key):'simple/review';
}

export function divideWork(items) {
  const split=waiting=>items.flatMap(topic=>{
    const links=topic.links.filter(l=>(l.state==='waiting')===waiting);
    return links.length?[{...topic,links,ids:links.map(l=>l.id),route:links[0].route}]:[];
  });
  const now=split(false), later=split(true);
  return {now,later,readyCount:now.flatMap(t=>t.links).length,waitingCount:later.flatMap(t=>t.links).length};
}
