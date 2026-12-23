// The original question IDs and answers remain authoritative. No draft is
// approved, no answer inferred and no exclusion created by a routing rule.
import {watchContext,contextGap} from './context-ledger.js';
import {initReuse,reuseInput,reuseGap} from './reuse.js';
import {supplierInput,supplierIssue,supplierFields} from './supplier.js';
import {groups} from './simple-plan.js';
import {ruleFor,cueFields} from './adaptive-rules.js';

export const RULE_VERSION='3.1';
export const steps=new Map(groups.flatMap(([main,...ids],i)=>ids.map(id=>[id,{step:i+1,main}])));
const inputs={
  F10:'F09 F14 F19 F13 F01 F20 F04 F05 F57', F15:'F14 F02 F20 F23 F25 F09 F43',
  F16:'F19 F22 F09', F21:'F19 F01 F02 F03 F20', F22:'F19 F21 F38 F43 F47 F01 F02',
  F17:'F09 F13 F10 F20', F18:'F09 F13 F01 F14', F27:'F09 F13 F20 F33',
  F02:'F01 F19 F20 F21 F14 F34 F43 F47', F07:'F01 F43 F47 F51 F57 F09', F34:'F01 F02 F20 F21 F15 F14 F43 F47',
  F23:'F01 F19 F20 F21 F13 F43 F02 F47', F28:'F01 F20 F23 F13 F41 F02 F34 F14', F35:'F20 F02 F01 F21 F34 F16 F43',
  F26:'F25 F14 F41 F40 F42', F36:'F09 F25 F32 F14 F18', F42:'F41 F40 F14 F13 F17 F43 F47',
  F40:'F17 F41 F09 F13 F19 F14 F18', F31:'F14 F32 F25 F13 F15 F20 F28 F33 F02',
  F33:'F09 F32 F19 F16 F22 F14 F43', F29:'F32 F19 F43 F13 F09',
  F37:'F38 F22 F23 F28 F19 F20 F47', F39:'F38 F43 F47 F50',
  F44:'F43 F08', F45:'F43 F38 F37', F46:'F43 F44 F45 F40',
  F48:'F47 F43 F46 F38 F45 F19', F49:'F47 F43 F07', F30:'F47 F14 F20 F25 F28 F29 F31 F32 F37 F38',
  F52:'F51 F57 F01', F53:'F51 F13 F18 F09', F54:'F53 F51',
  F04:'F03 F09 F57 F10', F05:'F03 F20 F23 F28 F10', F06:'F03 F10', F08:'F03 F09 F43 F44', F12:'F03 F01 F38', F24:'F03 F01 F18 F09',
  F55:'F56 F43 F47 F48 F49 F51 F52 F57 F25 F19', F11:'F57 F56 F03 F07 F50 F09 F43', F50:'F57 F43 F47 F48 F19 F21 F22'
};
export const dependencies=Object.fromEntries(Object.entries(inputs).map(([id,names])=>[id,names.split(' ')]));
export const stale=(p,id)=>!!p.guide?.routing?.[id]?.stale;
export function taskFields(p,task){
  return [task.field,...Object.entries(p.guide?.routing||{}).filter(([,v])=>v.taskIds.includes(task.id)).map(([id])=>id)].filter(Boolean);
}
export function tasksFor(p,id) {
  const links=p.guide?.routing?.[id]?.taskIds;
  return (p.guide?.tasks||[]).filter(t=>t.field===id || links?.includes(t.id));
}
export const pendingFor=(p,id)=>tasksFor(p,id).find(task=>!task.done);
export const uncertainCue=(p,id)=>Object.entries(p.guide?.cues||{}).some(([k,v])=>v==='unsure' && cueFields[k]===id);

export function routingGap(p,id,lang='sk'){
  const supplier=supplierIssue(p,id,lang);
  if(supplier) return supplier;
  if(!steps.has(id)) return contextGap(p,id,lang);
  const invalid=reuseGap(p,id,lang);
  if(invalid) return invalid;
  const rule=ruleFor(p,id,lang);
  if(rule.conflict) return rule.reason;
  if(p.fields[id].status==='na' && rule.kind!=='exclude' && rule.cues.some(c=>c.answer==='yes'))
    return lang==='en'?'Check the exclusion against the positive answer in the guide.':
      'Preverte vylúčenie vzhľadom na kladnú odpoveď v sprievodcovi.';
  if(rule.kind==='waiting' && (['F35','F48','F26'].includes(id) ||
      id==='F52' && p.guide?.context?.review?.F51?.length)) return rule.prompt;
  return '';
}

function state(p,id){
  const map=p.guide.routing??={};
  return map[id]??={stale:false,taskIds:[],history:[]};
}
function remember(p,id,action,reason='',sources=[],extra={}){
  const row=state(p,id);
  row.history.push({at:new Date().toISOString(),version:RULE_VERSION,action,reason,sources,...extra});
}
export function cite(p,id,ref,remove=false) {
  if(!steps.has(id)||!dependencies[id].includes(ref.source)) return;
  const all=initReuse(p).refs;
  const list=all[id]||[];
  const previous=list.find(x=>x.key===ref.key);
  if(previous) remember(p,id,'uncite',[previous.scope,previous.value].filter(Boolean).join(' · ').slice(0,30000),[previous.source]);
  all[id]=list.filter(x=>x.key!==ref.key);
  if(!remove) {
    all[id].push(ref);
    remember(p,id,'cite',[ref.scope,ref.value].filter(Boolean).join(' · ').slice(0,30000),[ref.source]);
  }
  if(!all[id].length) delete all[id];
}
export function linkTask(p,id,t,linked=true) {
  if (!steps.has(id) || t.field===id || !p.guide.tasks.includes(t)) return;
  const row=state(p,id);
  if (row.taskIds.includes(t.id)===linked) return;
  row.taskIds=linked?[...row.taskIds,t.id]:row.taskIds.filter(key=>key!==t.id);
  remember(p,id,linked?'link':'unlink',t.question,t.field?[t.field]:[]);
}
export function acknowledge(p,id) {
  if (!steps.has(id)) return;
  const row=state(p,id);
  const a=p.fields[id];
  row.stale=false;
  remember(p,id,a.status==='na'?'exclude':'assess',a.reason,dependencies[id]);
}
export function returnToDraft(p,id) {
  const a=p.fields[id];
  if(a.status==='na') {
    remember(p,id,'reopen',a.reason,[id]);
    a.reason='';
  }
  a.status='working';
  state(p,id).stale=false;
}

// A field can get its first supporting facts through a structured record
// without a free-text answer. Empty containers are not evidence.
const entered=value=>typeof value==='string'?!!value.trim():
  value && typeof value==='object'?Object.values(value).some(entered):!!value;
const reviewed=state=>state.status==='answered' || (state.status==='na' && !!state.reason.trim());

// A residual estimate is normally filled in step 12, after the assessment of
// inherent risk. It must not invalidate unrelated descriptions of step 11.
function originalRisk(r) {
  return Object.fromEntries(Object.entries(r).filter(([k])=>!k.startsWith('residual') &&
    !['legalHigh','legalHighReason'].includes(k)));
}
const afterSafeguards=new Set(['F11','F48','F50','F55']);

// Compare the evidence used by each rule, independent of presentation,
// translated labels, the current step, and generated timestamps. Snapshots
// are transient. Only review events and the user's reasons are persisted.
function snapshot(p) {
  const g=p.guide||{};
  const native={
    F01:g.controller, F09:[p.screening,p.worksheets?.k02], F14:[p.purposes||[],g.purpose],
    F19:[p.system,g.send,g.recipient,g.detail,g.checks], F20:g.facts?.flows||[],
    F25:[p.purposes||[],g.facts?.law||'',g.facts?.link||''], F27:g.facts?.sensitive||'',
    F43:[p.risks,p.dispositions], F47:[p.controls.map(({verifier,...rest})=>rest),g.links,p.evidence], F55:p.gates, F57:p.decision
  };
  const cues={}, tasks={};
  for(const [key,value] of Object.entries(g.cues||{})) (cues[cueFields[key]]??=[]).push(key+'='+value);
  for(const task of g.tasks||[]) for(const id of taskFields(p,task))
    (tasks[id]??=[]).push([task.id,task.done,task.done?task.reply:'']);
  return Object.fromEntries(Object.entries(p.fields).map(([id,a])=>[id,{
    hasScope:!!(a.text.trim()||a.choices.length||g.signals?.[id]),
    entered:entered([a.text,a.choices,a.refs,a.reason,g.signals?.[id],cues[id],native[id],reuseInput(p,id)]),
    signal:g.signals?.[id],
    original:id==='F43'?JSON.stringify([a.text,a.choices,a.refs,a.reason,a.status==='na',g.signals?.[id],
      p.risks.map(originalRisk),p.dispositions]):undefined,
    status:a.status,reason:a.reason,choices:JSON.stringify(a.status==='na'?[]:a.choices),
    screen:id==='F09' && p.screening ? {
      'screen:controller':p.screening.controller,'screen:operation':p.screening.operation,'screen:advice':p.screening.dpo,
      'screen:review':p.screening.review,'screen:sector':p.screening.sector
    }:undefined,
    supplier:supplierInput(p,id),
    verification:id==='F47'?JSON.stringify(p.controls.map(c=>[c.id,c.verifier])):undefined,
    reuse:JSON.stringify(reuseInput(p,id)),
    fact:JSON.stringify([a.text,a.choices,a.refs,a.reason,a.status==='na',g.signals?.[id],native[id]]),
    cues:cues[id]?.sort().join(','), tasks:JSON.stringify(tasks[id])
  }]));
}

// One draft can involve dozens of key presses, choices and supporting
// records. Only earlier answers which pre-date that draft can benefit from
// first-entry treatment. A restored or already reviewed source is a baseline.
function initialEntries(before) {
  const settled=new Set(Object.keys(before).filter(id=>before[id].entered || reviewed(before[id])));
  const drafting=new Map();
  return {
    begin(previous,now,different,p) {
      for (const id of Object.keys(now)) {
        if (settled.has(id) || !different(id)) continue;
        const old=previous[id];
        const replaced=old.signal && old.signal!==now[id].signal ||
          old.cues?.split(',').some(pair=>!now[id].cues?.split(',').includes(pair));
        if (replaced || reviewed(old)) {
          drafting.delete(id);
          settled.add(id);
        } else if (!drafting.has(id) && now[id].entered) {
          drafting.set(id,new Set([...steps.keys()].filter(target=>reviewed(previous[target]) && !stale(p,target))));
        }
      }
    },
    initial(source,target) {
      return source!==target && drafting.get(source)?.has(target);
    },
    finish(now,p,stepChanged) {
      for (const [id,targets] of drafting) {
        if (stepChanged || reviewed(now[id]) || id==='F09' && p.screening?.outcome ||
            now[id].status==='waiting') {
          drafting.delete(id);
          settled.add(id);
        } else {
          for (const target of targets) if (!reviewed(now[target]) || stale(p,target)) targets.delete(target);
        }
      }
    }
  };
}

// A new fact may invalidate an earlier finding even on a first pass. Do not
// demote a conflict, an affected exclusion, a failed trial or a direct link.
function requiresReview(p,id,sources) {
  if (routingGap(p,id)) return true;
  if (p.fields[id].status==='na' && ruleFor(p,id).kind!=='exclude') return true;
  if (sources.includes('F19') && p.system?.actions?.some(row=>row.details?.tests?.some(t=>t.status==='fail'))) return true;
  if (sources.includes('F47') && p.controls.some(c=>['fail','unclear','unobservable','outdated'].includes(c.validation))) return true;
  if (sources.includes('F43') && afterSafeguards.has(id) &&
      p.risks.some(r=>r.legalHigh==='yes' || r.legalHigh==='uncertain')) return true;
  return false;
}

// Only the first appearance of each source needs an audit entry, regardless
// of how many keystrokes or choices made up the initial answer.
function noteContext(p,id,sources) {
  const row=state(p,id);
  const seen=new Set();
  for(let n=row.history.length-1;n>=0 && row.history[n].action==='context';n--)
    for (const source of row.history[n].sources) seen.add(source);
  const added=sources.filter(k=>!seen.has(k));
  if (added.length) remember(p,id,'context','',added);
}

export function watchAdaptive(p) {
  let previous=snapshot(p);
  const entries=initialEntries(previous);
  // A sentence assembled in several clicks is still the first answer.
  // Establish a baseline only on opening an existing case, leaving a step,
  // confirming it or recording a screening decision.
  const scopeKeys=['F13','F14','F19','F22'];
  let last=p.guide?.last;
  let step=p.guide?.simpleStep;
  let outcome=p.screening?.outcome;
  for(const id of scopeKeys) previous[id].recorded=previous[id].hasScope;
  const replies=()=>new Map((p.guide?.tasks||[]).map(t=>[t.id,[t.question,t.reply,t.owner]]));
  let priorReplies=replies();
  return ()=>{
    if (!p.guide) return;
    for (const t of p.guide.tasks)
      if (t.origin && t.origin.record!=='decision' && !p.controls.some(c=>c.id===t.origin.record)) delete t.origin;
    const updatedReplies=replies();
    for(const s of p.guide.suppliers||[]) for(const f of Object.values(s.facts)) {
      if (f.task && priorReplies.get(f.task)?.some((value,i)=>value!==updatedReplies.get(f.task)?.[i])) f.changed=true;
    }
    priorReplies=updatedReplies;
    const storage=p.guide.reuse;
    if(storage){
      for(const key of Object.keys(storage.plans)) if(!p.controls.some(c=>c.id===key)) delete storage.plans[key];
    }
    const now=snapshot(p);
    // Supplier evidence is scoped by subject. The legal basis is affected by
    // a change in training use, for example, but not a new backup schedule.
    for (const id of supplierFields) {
      if (steps.has(id) || previous[id].supplier===now[id].supplier) continue;
      if (['answered','na'].includes(p.fields[id].status)) now[id].status=p.fields[id].status='working';
    }
    for(const [id,row] of Object.entries(p.guide.routing||{})){
      for(const key of row.taskIds) if(!p.guide.tasks.some(task=>task.id===key)) remember(p,id,'unlink','',[id]);
      row.taskIds=row.taskIds.filter(key=>p.guide.tasks.some(task=>task.id===key));
    }
    const wasRecheck=p.screening?.recheck;
    watchContext(p,previous,now);
    if(p.screening?.recheck!==wasRecheck) now.F09=snapshot(p).F09;
    const different=k=>now[k].fact!==previous[k].fact || now[k].reuse!==previous[k].reuse || now[k].cues!==previous[k].cues;
    entries.begin(previous,now,different,p);
    for(const id of steps.keys()){
      const a=p.fields[id], before=previous[id];
      const refs=storage?.refs[id]||[];
      const related=dependencies[id].filter(k=>{
        // The assessment author does not own the safeguard's test schedule.
        if(id==='F49' && k==='F07') return now[k].fact!==previous[k].fact;
        if(k==='F47' && ['F49','F07','F55'].includes(id) && now[k].verification!==previous[k].verification) return true;
        if(id==='F02' && k==='F34') return now[k].cues!==previous[k].cues || now[k].choices!==previous[k].choices;
        if(k==='F43' && !afterSafeguards.has(id) && now[k].original===previous[k].original &&
          !refs.some(ref=>ref.source===k)) return false;
        return different(k) || ['F02','F53','F25'].includes(k) && previous[k].status==='answered' && now[k].status!=='answered';
      });
      for(const ref of refs) {
        if(!ref.changed && related.includes(ref.source) && ref.key==='field:'+ref.source && now[ref.source].fact!==previous[ref.source].fact)
          ref.changed=true;
      }
      if(refs.length) now[id].reuse=JSON.stringify(reuseInput(p,id));
      if((id==='F55' && different(id) && before.status===a.status) || now[id].reuse!==before.reuse) related.push(id);
      const cueChange=now[id].cues!==before.cues, taskChange=now[id].tasks!==before.tasks;
      if(cueChange || taskChange || now[id].supplier!==before.supplier) related.push(id);
      const wasAssessed=reviewed(before);
      const answered=a.status==='answered', excluded=a.status==='na';
      if(related.length && (wasAssessed || taskChange && before.tasks) && !stale(p,id)) {
        const sources=[...new Set(related)];
        const first=sources.every(k=>entries.initial(k,id) && !refs.some(ref=>ref.source===k));
        if (first && !requiresReview(p,id,sources)) {
          noteContext(p,id,sources);
        } else {
          state(p,id).stale=true;
          remember(p,id,'change',before.status==='na'?before.reason:'',sources);
          if(answered) a.status='working';
        }
      } else if (answered && before.status!=='answered') {
        acknowledge(p,id);
      } else if (excluded && a.reason.trim() && (before.status!=='na' || !before.reason.trim()) && !stale(p,id)) {
        acknowledge(p,id);
      } else if(excluded && before.status==='na' && before.reason!==a.reason && !stale(p,id)) {
        const last=p.guide.routing?.[id]?.history.at(-1);
        if(last?.action==='exclude') last.reason=a.reason;
      } else if (before.status==='na' && !excluded && p.guide.routing?.[id]?.history.at(-1)?.action!=='reopen') {
        remember(p,id,'reopen',before.reason,[id]);
      }
      if(cueChange) {
        const old=Object.fromEntries((before.cues||'').split(',').filter(Boolean).map(pair=>pair.split('=')));
        for(const [cue,field] of Object.entries(cueFields)) if(field===id && old[cue]!==p.guide.cues?.[cue])
          remember(p,id,'change','',[id],{cue,value:p.guide.cues?.[cue]||''});
      }
      now[id].status=a.status;
    }
    for(const id of scopeKeys) {
      now[id].recorded=previous[id].recorded || now[id].hasScope && (
        ['answered','na'].includes(now[id].status) || last===id && last!==p.guide.last ||
        p.screening?.outcome && outcome!==p.screening.outcome || !!p.decision.state);
    }
    // The final review has its own step number but retains the last field.
    entries.finish(now,p,last!==p.guide.last || step!==p.guide.simpleStep);
    last=p.guide.last;
    step=p.guide.simpleStep;
    outcome=p.screening?.outcome;
    previous=now;
  };
}
