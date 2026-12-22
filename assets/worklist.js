import {adaptiveItems} from './adaptive.js';
import {taskFields} from './adaptive-state.js';
import {progressCode} from './answer-progress.js';
import {checks} from './guide.js';
import {groups, stepInfo} from './simple-plan.js';
import {knownTitle} from './known.js';
import {planFor} from './reuse.js';

// Presentation only. Each field belongs to one topic, regardless of which
// step it appears in. Identical topics never merge purposes, controls,
// owners or conclusions. A single link takes the reader to the source.
import {topics,stepOrder} from './topics.js';
const order=stepOrder.flatMap(n=>groups[n-1]);
const byTopic=new Map(topics.flatMap(topic=>topic.steps.flatMap(n=>groups[n-1].map(id=>[id,topic.title]))));
const assessment = new Set('F09 F15 F18 F24 F25 F26 F27 F30 F33 F34 F35 F36 F37 F40 F41 F42 F43 F44 F45 F46 F48 F50 F52 F53 F54 F55 F56 F57'.split(' '));
const words = {
  info:['Oblasti na doplnenie','Areas needing information'],
  tasks:['Úlohy pre kolegov','Open team tasks'],
  review:['Oblasti na posúdenie','Areas needing review'],
  tests:['Opatrenia na overenie','Safeguards to verify']
};

function displayTitle(row) {
  if (row.kind==='verify' || row.kind==='waiting') {
    const cue=row.cues.find(c=>c.answer==='unsure') || row.cues.find(c=>!c.answer);
    if (cue) return cue.question;
  }
  return row.kind==='exclude' || row.kind==='review' && row.base==='exclude' ? row.basis : row.prompt;
}
function reviewType(row){
  if (['review','exclude','confirm'].includes(row.kind)) return true;
  if (row.kind==='verify' || row.kind==='waiting') return false;
  return row.mode ? row.mode!=='detail' : assessment.has(row.id);
}

// Keep failed attempts and unresolved inconsistencies visible, even if a
// separate entry claims success. Count a control once across its tests.
function openControls(p,lang) {
  if (!p.controls.length) return [];
  const statusById=new Map();
  for(const flag of checks(p)){
    const id=flag.controlId || /^controls\.([^.]+)\.conflict$/.exec(flag.path)?.[1];
    if(!id) continue;
    const previous=statusById.get(id);
    // A specific test finding takes precedence over a generic inconsistency.
    if(!previous || flag.kind==='failed' || !previous.kind && flag.kind) statusById.set(id,flag);
  }
  const items=[];
  p.controls.forEach((c,i)=>{
    const status=statusById.get(c.id);
    if (!status && c.validation==='pass' && c.state==='implemented') return;
    const critical=c.critical==='yes';
    items.push({
      title: knownTitle(c,lang,p) || c.title.trim() || (lang==='en'?'Safeguard ':'Opatrenie ')+(i+1),
      controlId:c.id, ids:['F47','F49'], critical,
      route:status?.route || 'controls/'+i+'/validation',
      kind:status?.kind || (status?'conflict':'pending'), verifier:c.verifier, due:planFor(p,c).due
    });
  });
  const rank=x=>(x.kind==='failed'?2:0)+(x.critical?1:0);
  return items.sort((a,b)=>rank(b)-rank(a));
}

// Read-only work queues shared by the review and the exported plan.
// Deferred questions remain in the full index. An unanswered item awaiting
// a named task returns to its topic only after the task has been resolved.
export function worklist(p,lang='sk',details=adaptiveItems(p,lang)) {
  const locale=lang==='en'?1:0;
  const byId=new Map(details.map(row=>[row.id,row]));
  const assigned=new Set();
  const tasks=[];
  for(const task of p.guide?.tasks || []) {
    if(task.done) continue;
    const ids=taskFields(p,task).filter(id=>id!==task.field).sort((a,b)=>order.indexOf(a)-order.indexOf(b));
    if(task.field) ids.unshift(task.field);
    for (const id of ids) assigned.add(id);
    tasks.push({
      title:task.question, ids, taskId:task.id, owner:task.owner, due:task.due, route:'todo/task/'+task.id
    });
  }

  const buckets={info:new Map(),review:new Map()};
  function add(review,id,step,title,state,main) {
    const bucket=review?buckets.review:buckets.info;
    const topic=byTopic.get(id);
    if (!bucket.has(topic)) bucket.set(topic,[]);
    const route='simple/'+step+(main?'':'/'+id);
    bucket.get(topic).push({id,step,title,state,route,main});
  }
  stepOrder.forEach(step=>{
    const [main,...ids]=groups[step-1];
    const state=progressCode(p,main);
    if (!assigned.has(main) && !['assessed','na'].includes(state)) {
      const review=state==='ready' || assessment.has(main) && state!=='waiting';
      add(review,main,step,stepInfo(step,lang).question,state,true);
    }
    for (const id of ids) {
      const row=byId.get(id);
      if (!row || assigned.has(id) || ['done','na','later'].includes(row.kind)) continue;
      add(reviewType(row),id,step,displayTitle(row),row.kind,false);
    }
  });
  function collect(bucket){
    return [...bucket.entries()].map(([topic,links])=>{
      links.sort((a,b)=>Number(b.state==='review')-Number(a.state==='review'));
      return {title:topic[locale],ids:links.map(link=>link.id),route:links[0].route,links};
    }).sort((a,b)=>Number(b.links[0].state==='review')-Number(a.links[0].state==='review'));
  }
  const lists={info:collect(buckets.info),tasks,review:collect(buckets.review),tests:openControls(p,lang)};
  return Object.entries(lists).map(([kind,items])=>({kind,label:words[kind][locale],items}));
}
