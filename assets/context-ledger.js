// Primary answers stay in the original fields. This trace only records deliberate
// insertions and review events. Neither edits nor updates rewrite a user's answer.
import {groups} from './simple-plan.js';
import {screeningMismatch} from './screen-profile.js';

export const mainFields=groups.map(([id])=>id);
export const stepNumber=id=>mainFields.indexOf(id)+1;
const tracked=new Set(mainFields.filter(id=>id!=='F09'));
const reviewedInputs={
  F14:['F19'], F51:['F14','F19','F13','F43','F47'],
  F13:['F19'], F20:['F19','F13'], F25:['F14'], F41:['F14','F13'],
  F32:['F13','F20'], F38:['F19','F20'], F43:['F14','F19','F13','F20','F38'],
  F47:['F14','F19','F20','F38'], F56:['F14','F19','F43','F47'],
  F57:['F14','F19','F13','F03','F43','F47','F51','F56']
};
const ensure=p=>p.guide.context??={history:[],review:{}};
export const reviewSources=(p,id)=>p.guide?.context?.review[id]||[];
export const traceFor=(p,id)=>(p.guide?.context?.history||[]).filter(row=>row.target===id);
export const eventLimit=6000;
const note=(p,target,action,source,key='',value='',lang='')=>{
  const ctx=ensure(p);
  if(ctx.history.length>=eventLimit) return;
  ctx.history.push({target,action,source,key,value,lang,at:new Date().toISOString()});
};
export function rememberUse(p,id,items,lang) {
  if(!tracked.has(id) || (p.guide?.context?.history.length||0)+items.length>eventLimit) return false;
  for(const item of items) note(p,id,item.hint?'hint':'use',item.source,item.key,item.value,lang);
  return true;
}
export function acknowledgeContext(p,id) {
  for(const source of reviewSources(p,id)) note(p,id,'review',source);
  if(p.guide?.context) delete p.guide.context.review[id];
}
export function contextGap(p,id,lang='sk') {
  if(reviewSources(p,id).length) return lang==='en'?
    'Review the changed sources in step '+stepNumber(id)+' before confirming.':
    'Pred potvrdením skontrolujte zmenené podklady v kroku '+stepNumber(id)+'.';
  if(!['F25','F41','F51','F56','F01','F03'].includes(id)) return '';
  const answer=p.fields[id];
  if(!answer?.text.trim() || answer.status==='na') return '';
  // Inserting a template or a fact does not constitute a professional opinion.
  const parts=traceFor(p,id).filter(e=>e.value&&answer.text.includes(e.value));
  if(!parts.length) return '';
  let rest=answer.text;
  for(const part of parts.sort((a,b)=>b.value.length-a.value.length)) rest=rest.replace(part.value,'');
  if(!/[\p{L}\p{N}]/u.test(rest)) return lang==='en'?
    'Add your own assessment or details for this case. If information is missing, leave the question open.':
    'Doplňte vlastné posúdenie alebo podrobnosti svojho prípadu. Ak chýbajú podklady, nechajte otázku otvorenú.';
  return '';
}

// Compare only substantive inputs, never the transient draft, interface language
// or changes to the current step. F09 supplies individual screening facts.
export function watchContext(p,before,after) {
  if(!p.guide) return;
  const present=p.guide.context;
  const changed=new Set(mainFields.filter(id=>before[id] && after[id] &&
    (before[id].fact!==after[id].fact || before[id].supplier!==after[id].supplier ||
      before[id].status==='answered' && after[id].status!=='answered')));
  const permissionsChanged=before.F22 && before.F22.fact!==after.F22.fact;
  const mismatch=screeningMismatch(p);
  if(!changed.size && !permissionsChanged && !mismatch) return;
  // First entries do not reopen screening unless a structured answer
  // contradicts it. Include replies in the follow-ups outside mainFields.
  const revision=src=>changed.has(src) && before[src].fact!==after[src].fact &&
    (before[src].recorded || ['answered','na'].includes(before[src].status));
  const scopeChanged=['F13','F14','F19'].some(revision) || permissionsChanged && (before.F22.recorded || !!p.decision.state);
  if((scopeChanged || mismatch) && p.screening?.outcome && p.screening.outcome!=='open') {
    p.screening.recheck=true;
    delete p.screening.zeroReviewed;
    if(p.fields.F09.status==='answered') after.F09.status=p.fields.F09.status='working';
  }
  for(const id of tracked) {
    const target=p.fields[id];
    if(!target) continue;
    const pending=reviewSources(p,id);
    const affected=new Set();
    if(present) for(const entry of traceFor(p,id)) {
      if(entry.action!=='use' || !changed.has(entry.source)) continue;
      const used=id==='F57'?[target.text,p.decision.scope,p.decision.dpo]:[target.text];
      if(!used.some(text=>text?.includes(entry.value))) continue;
      if(entry.source==='F09' && before.F09.screen?.[entry.key]===after.F09.screen?.[entry.key] && p.fields.F09.status!=='na') continue;
      affected.add(entry.source);
    }
    const native=id==='F43' && p.risks.length || id==='F47' && p.controls.length || id==='F57' && p.decision.state;
    const assessed=['answered','na'].includes(before[id].status);
    if(assessed || native) for(const source of reviewedInputs[id]||[]) {
      if(source==='F19' && permissionsChanged && (['F43','F47','F56','F57','F38'].includes(id) ||
         ['F14','F51'].includes(id) && (before.F22.recorded || !!p.decision.state))) affected.add(source);
      if(!changed.has(source) || before[source].fact===after[source].fact) continue;
      // Do not turn first-time work on a related record into a change alert.
      if(before[source].status==='answered' || before[source].status==='na' ||
        ['F14','F19','F13'].includes(source) && revision(source) && ['F14','F51','F57'].includes(id) ||
        ['F43','F47'].includes(source) && (['F51','F56'].includes(id) || id==='F57' && p.decision.state) ||
        ['F19','F14'].includes(source) && (native||id==='F56')) affected.add(source);
    }
    for(const source of affected) {
      if(pending.includes(source)) continue;
      (ensure(p).review[id]??=[]).push(source);
      note(p,id,'change',source);
      if(target.status==='answered') after[id].status=target.status='working';
    }
  }
}
export function screenValue(p,key) {
  return p.screening?.[({'screen:controller':'controller','screen:operation':'operation',
    'screen:advice':'dpo','screen:review':'review','screen:sector':'sector'})[key]]?.trim();
}
export function validateContext(g,path,{keys,invalid,record,list,str,unique,timestamp}) {
  if(!Object.hasOwn(g,'context')) return;
  const v=g.context;
  keys(v,['history','review'],path);
  record(v.review,path);
  for(const [id,sources] of Object.entries(v.review)) {
    if(!tracked.has(id)) invalid(path);
    list(sources,path,mainFields.length);
    unique(sources,path);
    if(sources.some(source=>!mainFields.includes(source)||source===id)) invalid(path);
  }
  list(v.history,path,eventLimit);
  for(const row of v.history) {
    keys(row,['target','action','source','key','value','lang','at'],path);
    timestamp(row.at,path);
    str(row.value,path);str(row.key,path,160);
    if(!tracked.has(row.target)||!mainFields.includes(row.source)) invalid(path);
    if(['change','review'].includes(row.action)) {
      if(row.key!=='' || row.value!=='' || row.lang!=='' || row.target===row.source) invalid(path);
      continue;
    }
    if(!['sk','en'].includes(row.lang)||!row.value.trim()) invalid(path);
    if(row.action==='hint') {
      if(row.target!==row.source || !/^hint:(camera|process|other|hiring|F14-(0[6-9]|10)):[a-z0-9_-]+$/i.test(row.key)) invalid(path);
    } else if(row.action==='use') {
      if(row.source===row.target || !(row.key==='field:'+row.source ||
        row.source==='F19' && /^flow:(trigger|source|action|review|fallback)$/.test(row.key) ||
        row.source==='F09' && /^screen:(controller|operation|advice|review|sector)$/.test(row.key))) invalid(path);
    } else invalid(path);
  }
}

export function contextHistory(p,id,lang) {
  const en=lang==='en';
  const actions=en?{hint:'Editorial example inserted',use:'Source text inserted',change:'Source changed',review:'Source reviewed'}:
    {hint:'Vložený príklad autorov',use:'Prevzatý text',change:'Zmena podkladu',review:'Kontrola podkladu'};
  return traceFor(p,id).map(row=>[row.at,actions[row.action],row.source,
    row.key,row.lang,row.value].filter(Boolean).join(' · ')).join('\n');
}
