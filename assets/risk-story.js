import {catalogIncludes} from './universal-risks.js';
import {checks} from './guide.js';
import {estimate, riskState} from './assessment.js';
import {planFor} from './reuse.js';

// This is a projection over native records. A shared AI action can raise a
// warning but cannot establish that a safeguard covers a particular risk.
export function riskStory(p,riskId) {
  const links=p.guide?.links || [];
  const risk=p.risks.find(r=>r.id===riskId);
  const related=new Map();
  const riskIds=new Set(p.risks.map(r=>r.id));
  const controlsById=new Set(p.controls.map(c=>c.id));
  const files=new Map(p.evidence.map(e=>[e.id,e]));
  const owners=new Map();
  const matched=new Set();
  for(const {from,to} of links){
    if (!related.has(from)) related.set(from,new Set());
    related.get(from).add(to);
    if(riskIds.has(from) && controlsById.has(to)){
      if(!owners.has(to)) owners.set(to,new Set());
      owners.get(to).add(from);
      matched.add(from);
    }
  }
  const proof=id=>[...(related.get(id)||[])].map(to=>files.get(to)).filter(Boolean);
  const unlinked=p.controls.filter(c=>!owners.has(c.id));
  const uncovered=p.risks.filter(r=>!matched.has(r.id));
  const registered=new Set(p.risks.map(r=>r.sourceId));
  const scenarios=Object.entries(p.dispositions).filter(([id,d])=>catalogIncludes(p,id) && (!d.status || d.status==='uncertain' ||
    !d.reason.trim() || d.status==='yes' && !registered.has(id))).map(([id])=>id);
  if(!risk) return {risk:null,controls:[],unlinked,uncovered,scenarios};
  const flags=checks(p);
  const controls=p.controls.filter(c=>owners.get(c.id)?.has(riskId)).map(control=>({
    control, shared:owners.get(control.id).size>1, plan:planFor(p,control), evidence:proof(control.id),
    warnings:flags.filter(f=>f.controlId===control.id || f.path==='controls.'+control.id+'.conflict')
  }));
  const inherent=estimate(risk,'inherent');
  const concerns=flags.filter(f=>f.riskIds?.includes(riskId) || f.path.startsWith('risks.'+riskId+'.'));
  const otherFailures=flags.filter(f=>f.kind==='failed' && !f.riskIds?.includes(riskId));
  return {risk,controls,unlinked,uncovered,scenarios,inherent,otherFailures,
    residual:riskState(risk,concerns),evidence:proof(riskId),concerns};
}
