// Read-only sources for the primary steps. Reuse exact parts of a reviewed
// workflow, never inferences from a profile, a checked draft or a keyword.
import {consistencyIssues} from './consistency.js';
import {activeProfile,draftFor} from './context-state.js';
import {flowRows} from './context-flow.js';
import {screenValue,stepNumber,reviewSources} from './context-ledger.js';
import {stepInfo} from './simple-plan.js';
import {substantiveText} from './known.js';

const sources={
  F13:['F19','F14'], F01:['F14','F19'], F09:['F14','F19','F13'],
  F20:['F19','F13','F01'], F25:['F14','F13','F01','F20'], F41:['F14','F13','F19','F25'],
  F32:['F13','F20','F01','F19'], F38:['F19','F20','F01','F13'],
  F43:['F13','F19','F20','F38'], F47:['F38','F19','F20'],
  F51:['F25','F41','F38'], F03:['F01','F14'], F56:['F51','F38','F41'],
  F57:['F03','F56','F51','F14']
};
const screens={
  F13:['operation'],F01:['controller','sector'],F25:['operation'],F51:['advice'],
  F03:['controller','operation'],F56:['advice'],F57:['review']
};
const workflow={
  F13:['trigger','source'], F20:['trigger','source','action','review'],
  F32:['review','fallback'],F38:['source','review'],F43:['review','fallback'],F47:['review']
};
const names={
  controller:['Prevádzkovateľ','Controller'],operation:['Opis spracúvania','Processing description'],
  sector:['Odvetvie','Sector'],advice:['Rada pri screeningu','Screening advice'],
  review:['Kedy znovu posúdiť potrebu DPIA','When to reassess the need for a DPIA']
};
const join=(...items)=>items.filter(Boolean).join(' · ');
export const titleFor=(id,lang)=>stepInfo(stepNumber(id),lang).title;
export function workflowFacts(p,id,lang) {
  const profile=activeProfile(p);
  const keys=profile==='camera'&&id==='F32'?[]:workflow[id];
  if(!profile || !keys || p.fields.F19.status!=='answered' || reviewSources(p,'F19').length) return [];
  const draft=draftFor(p,profile), answer=p.fields.F19.text;
  const facts=[];
  for(const key of keys) {
    const picked=draft[key]?.ids;
    if(!picked?.length) continue;
    const label=flowRows(profile,lang).find(r=>r.key===key).title;
    // Keep original language if the user later switches the interface.
    const options=[lang,lang==='en'?'sk':'en'].map(locale=>flowRows(profile,locale).find(r=>r.key===key).options);
    const matches=picked.map(id=>options.map(rows=>rows.find(o=>o.id===id)?.sentence)
      .find(s=>s && answer.includes(s))).filter(Boolean);
    if(!matches.length) continue;
    // One excerpt must be contiguous and in the author's order.
    matches.sort((a,b)=>answer.indexOf(a)-answer.indexOf(b));
    const value=matches.join(' ');
    if(answer.includes(value)) facts.push({source:'F19',key:'flow:'+key,label,value});
  }
  return facts;
}

export function evidenceSummary(p,id,lang) {
  const say=(sk,en)=>lang==='en'?en:sk;
  const rows=[];
  if(!['F47','F51','F56','F57'].includes(id)) return rows;
  const statuses={
    fail:say('Skúška zlyhala','Test failed'), pass:say('Úspech v skúšanom rozsahu','Passed within the tested scope'),
    unclear:say('Nejednoznačné','Inconclusive'), outdated:say('Neaktuálne','Outdated'),
    unobservable:say('Nemožno pozorovať','Unobservable'),notdone:say('Skúška neprebehla','Not tested')
  };
  const issues=consistencyIssues(p);
  if(id!=='F47' && p.fields.F47.status!=='na') for(const c of p.controls) {
    const flags=issues.filter(x=>x.controlId===c.id);
    const open=c.validation!=='pass'||flags.length>0 || reviewSources(p,'F47').length>0;
    const status=c.validation==='pass' && open?say('Úspech treba preveriť','Recheck recorded pass'):
      statuses[c.validation]||say('Výsledok neurčený','No outcome recorded');
    const limit=c.limits && say('Limity skúšky · ','Test limits · ')+c.limits;
    rows.push({source:'F47',label:join(c.title||say('Opatrenie','Safeguard'),status),open,priority:c.validation==='fail'?3:open?1:0,
      value:join(c.results||say('Chýba záznam o výsledku.','No result has been recorded.'),limit,c.remediation,c.retest,
        c.validation==='pass' && open && say('Overte zavedenie, skúšky a aktuálnosť dôkazov.','Check implementation, tests and the validity of the evidence.'))});
  }
  if(p.fields.F43.status!=='na') for(const r of p.risks) {
    const flagged=issues.some(x=>x.riskIds?.includes(r.id))||reviewSources(p,'F43').length>0;
    const high=r.legalHigh==='yes';
    const unresolved=r.legalHigh!=='no'||flagged;
    const judgment=high?say('Podľa záznamu zostáva vysoké riziko.','High risk remains according to the record.'):
      r.legalHigh==='no'?say('V zázname je vysoké riziko vylúčené.','The record rules out high risk.'):
      say('Otvorené posúdenie vysokého rizika.','High risk remains to be assessed.');
    const remaining=id==='F47'?r.additionalControls:join(judgment,r.residualReason,r.legalHighReason,
      flagged && say('Preverte podklady a záver.','Recheck the evidence and conclusion.'));
    rows.push({source:'F43',label:r.title||say('Riziko','Risk'),value:join(r.harm,remaining),
      open:unresolved&&id!=='F47',priority:high?2:unresolved?1:0});
  }
  return rows.sort((a,b)=>b.priority-a.priority);
}

export function caseFacts(p,id,lang,confirmed) {
  const facts=[],open=[],seen=new Set();
  const add=(fact,ready,recorded=false)=>{
    if(!substantiveText(fact.value) || seen.has(fact.value)) return;
    seen.add(fact.value);
    (ready?facts:open).push({...fact,recorded});
  };
  if(!sources[id]) return {facts,open};
  if(p.screening && p.fields.F09.status!=='na') for(const key of screens[id]||[]) {
    const code='screen:'+key;
    add({source:'F09',key:code,label:names[key][lang==='en'?1:0],value:screenValue(p,code)},true,true);
  }
  const ready=new Map(sources[id].map(key=>[key,p.fields[key].status==='answered' && confirmed(p,key)]));
  if(ready.get('F19')) for(const row of workflowFacts(p,id,lang)) add(row,true);
  for(const key of sources[id]){
    if(id==='F32' && key==='F19' && activeProfile(p)==='camera')continue;
    const f=p.fields[key];
    if(f.status==='na') continue;
    add({source:key,key:'field:'+key,label:titleFor(key,lang),value:f.text.trim()},ready.get(key));
  }
  return {facts,open};
}

export function combineFragments(parts,answer='',id='') {
  const accepted=[];
  const controller=item=>id==='F01'&&item.key==='screen:controller';
  for(const item of [...parts].sort((a,b)=>Number(controller(b))-Number(controller(a)))) {
    const v=item.value.trim();
    const used=controller(item)?answer.trim().split('\n')[0]===v:answer.includes(v);
    if(!v || used || accepted.some(x=>!controller(x) && x.value.includes(v))) continue;
    // A longer, selected passage already includes its shorter clauses.
    for(let i=accepted.length-1;i>=0;i--) if(!controller(accepted[i]) && v.includes(accepted[i].value)) accepted.splice(i,1);
    accepted.push({...item,value:v});
  }
  const text=accepted.map((item,i)=>item.value+(i===accepted.length-1?'':id==='F01' && item.key==='screen:controller'?'\n':' ')).join('');
  return {text,accepted};
}
