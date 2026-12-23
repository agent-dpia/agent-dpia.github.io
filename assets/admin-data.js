// Suggestions are read-only. The document revision, software version and
// methodology edition are separate. A local calendar day is not a UTC stamp.
export const adminIds = ['F04','F05','F06','F08','F12'];

export function assessmentSuggestions(p,lang='sk',day=new Date()) {
  const [,edition,asOf]=JSON.parse(p.binding?.semanticSnapshot||'[]');
  const first=p.fields.F06;
  const revision=p.guide?.reuse?.values?.revision;
  const date=[day.getFullYear(),day.getMonth()+1,day.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const method=edition ? (lang==='en'?'AgentDPIA methodology ':'Metodika AgentDPIA ')+edition+(asOf ?
    (lang==='en'?' · Legal sources as of ':' · Stav právnych zdrojov k ')+asOf:''):'';
  return {
    revision:first.status!=='na' && !revision?.trim() && !first.text.trim() &&
      !first.choices.some(k=>k!=='F06-01') ? '1.0':'',
    date:first.status!=='na' && !first.refs.trim()?date:'',
    method:p.fields.F08.status!=='na' && !p.fields.F08.refs.trim()?method:''
  };
}

// A scope can be shared only by explicit selection of another entry. Never
// combine a partial destination with another phase or copy its conclusions.
export const scopeKeys=['scope','phase','configuration'];
export function reusableScopes(gates,target) {
  const destination=gates[target];
  if (!destination || scopeKeys.some(k=>destination[k].trim())) return [];
  return Object.entries(gates).filter(([id,g])=>id!==target && scopeKeys.every(k=>g[k].trim()))
    .map(([id,g])=>({id,values:Object.fromEntries(scopeKeys.map(k=>[k,g[k]]))}));
}
export function copyGateScope(gates,target,source) {
  const now=reusableScopes(gates,target).find(item=>item.id===source?.id);
  if (!now || scopeKeys.some(k=>now.values[k]!==source.values?.[k])) return false;
  Object.assign(gates[target],now.values);
  return true;
}
export function conditionCounts(gates) {
  const entries=Object.values(gates);
  return {
    count:entries.length,
    recorded:entries.filter(g=>g.result && g.reason.trim()).length,
    attention:entries.filter(g=>g.result==='blocked' || g.result==='unproven' || g.applicability==='uncertain').length
  };
}
