// Safeguard results and controller decisions are historical records. A review
// attaches a separate applicability finding and never rewrites those records.
import {consistencyIssues} from './consistency.js';

const domains = {
  scope:['rozsah alebo oprávnenia', 'scope or permissions'],
  supplier:['dodávateľ alebo použitie údajov','provider or data use'],
  test:['skúšky a dôkazy','tests and evidence'],
  risk:['hodnotenie rizík','risk assessment'],
  law:['zákonnosť spracúvania','lawfulness of processing']
};
const actions = {
  '':['Vyberte postup','Choose an action'],
  consult:['Pred spracúvaním požiadame úrad o konzultáciu','We will consult the authority before processing'],
  redesign:['Zmeníme návrh a riziko znovu posúdime','We will revise the design and reassess the risk'],
  stop:['Od spracúvania upúšťame','We are abandoning this processing'],
  consulted:['Konzultácia prebehla, doložíme výsledok a ďalší postup','Consultation completed, record the outcome and next steps']
};
export const consultationChoices=lang=>Object.fromEntries(Object.entries(actions).map(([k,v])=>[k,v[lang==='en'?1:0]]));
export const subjectList=(flags,lang)=>flags.map(key=>domains[key][lang==='en'?1:0]).join(', ');
const hasFinding=p=>Object.values(p.gates).some(g=>g.result) || !!p.decision.state;
const hasTest=p=>p.controls.some(c=>c.validation==='pass') || p.risks.some(r=>r.residualBasis==='validated');

// Older records have no per-condition timestamps. Infer a need for review
// only from an unresolved, relevant change, never from a field's blank date.
function previousFlags(p) {
  if(!hasFinding(p) && !hasTest(p)) return [];
  const sources=new Set((p.guide?.changes||[]).filter(row=>!row.resolution.trim()).map(row=>row.field));
  for (const id of ['F43','F47','F56','F57'])
    for(const src of p.guide?.context?.review[id] || []) sources.add(src);
  const flags=[];
  if (sources.has('F19') || sources.has('F22')) flags.push('scope');
  if (sources.has('F02') || p.guide?.routing?.F02?.stale ||
    p.guide?.suppliers?.some(s=>Object.values(s.facts).some(f=>f.changed))) flags.push('supplier');
  if ((sources.has('F48') || sources.has('F47')) && hasFinding(p)) flags.push('test');
  if (sources.has('F25') && p.gates.G01.result) flags.push('law');
  return flags;
}
const currentFlags=p=>p.guide?.decisionReview?.flags || previousFlags(p);
export function ensureReview(p) {
  return p.guide.decisionReview??={flags:previousFlags(p),route:'',draft:'',history:[]};
}

export function validateDecisionReview(p,path,{keys,str,list,timestamp,invalid}) {
  if(!Object.hasOwn(p.guide,'decisionReview')) return;
  const r=p.guide.decisionReview;
  keys(r,['flags','route','history','draft'],path);
  str(r.draft,path);
  const flags=values=>{
    list(values,path,Object.keys(domains).length);
    if(new Set(values).size!==values.length || values.some(k=>typeof k!=='string' || !Object.hasOwn(domains,k))) invalid(path);
  };
  flags(r.flags);
  if(typeof r.route!=='string' || !Object.hasOwn(actions,r.route)) invalid(path);
  list(r.history,path,500);
  for(const entry of r.history) {
    keys(entry,['at','flags','note'],path);
    timestamp(entry.at,path);
    flags(entry.flags);
    str(entry.note,path);
    if(!entry.note.trim() || !entry.flags.length) invalid(path);
  }
}

// Compare saved facts, not navigation, language, status changes or timestamps.
// Supplying incidental details while drafting must not invalidate prior facts.
function snapshot(p) {
  const g=p.guide, f=p.fields;
  const inputs=ids=>ids.map(id=>[f[id].text.trim(),f[id].choices,f[id].status==='na']);
  const configuration=records=>records.filter(r=>r.scope || r.configuration || r.phase).map(r=>[r.id,r.scope,r.configuration,r.phase]);
  return {
    active:hasFinding(p), tested:hasTest(p),
    scope:JSON.stringify([p.profile,inputs(['F10','F19','F22']),g?.signals?.F19||'',g?.send||'',
      configuration(p.controls),configuration(p.risks),
      p.system?.kind,p.system?.actions?.map(a=>[a.type,a.authority,a.description,a.details?.operator,a.details?.timing,
        a.details?.tool,a.details?.permission,a.details?.scope,a.details?.enforcement])]),
    supplier:JSON.stringify([inputs(['F02']),(g?.suppliers||[]).map(s=>[s.id,s.name,s.scope,
      Object.values(s.facts).map(x=>[x.answer,x.detail])])]),
    law:JSON.stringify([inputs(['F25','F26','F27','F33','F35']),g?.facts?.law,g?.facts?.link,g?.cues?.effect,g?.cues?.automated,g?.automation,p.purposes]),
    test:JSON.stringify([p.controls.map(c=>[c.id,c.state,c.validation,c.critical,c.method,c.criterion,c.results,c.date,c.evidence]),
      p.system?.actions?.map(a=>a.details?.tests),p.evidence.map(e=>[e.id,e.status,e.date,e.validUntil,e.scope])]),
    risk:JSON.stringify(p.risks.map(r=>[r.id,r.legalHigh,r.legalHighReason,r.residualBasis,r.residualLevel,r.residualReason,r.residualScope]))
  };
}
export function watchDecision(p) {
  if(p.screenOnly) return ()=>{};
  let before=snapshot(p);
  return ()=>{
    if(!p.guide) return;
    const after=snapshot(p);
    for(const key of Object.keys(domains)) {
      if(after[key]===before[key]) continue;
      if(!before.active && !(before.tested && ['scope','supplier'].includes(key))) continue;
      const review=ensureReview(p);
      if(!review.flags.includes(key)) review.flags.push(key);
    }
    before=after;
  };
}

export function consultationGap(p,lang='sk') {
  const en=lang==='en';
  if(!p.risks.length) return en?
    'Record the risk assessment first. Without it the Article 36 conclusion is unsupported.':
    'Najprv zaznamenajte hodnotenie rizík. Bez neho záver podľa čl. 36 nie je podložený.';
  if(p.risks.some(r=>r.legalHigh==='yes') &&
      (!p.guide?.decisionReview?.route || !p.fields.F56.text.trim() || p.fields.F56.status==='na')) return en?
    'High risk remains. Choose the next action in step 15 and explain it in your answer. A planned change does not resolve the risk.':
    'Zostáva vysoké riziko. V kroku 15 vyberte ďalší postup a v odpovedi ho odôvodnite. Plánovaná zmena riziko nerieši.';
  if(p.risks.some(r=>!r.legalHigh || r.legalHigh==='uncertain')) return en?
    'The remaining risk is uncertain. Keep consultation open until you assess it.':
    'Zostávajúce riziko je neisté. Kým ho neposúdite, ponechajte otázku konzultácie otvorenú.';
  if(!p.risks.some(r=>r.legalHigh==='yes') && p.guide?.decisionReview?.route) return en?
    'Review your earlier Article 36 action against the latest risk assessment in step 15.':
    'V kroku 15 porovnajte skoršie rozhodnutie o postupe podľa čl. 36 s aktuálnym hodnotením rizík.';
  return '';
}

export function consultationNote(p,lang='sk') {
  const en=lang==='en', route=p.guide?.decisionReview?.route;
  const gap=consultationGap(p,lang);
  const high=p.risks.some(r=>r.legalHigh==='yes');
  const explanation=high && (route==='consulted' ?
    (en?'Review the authority’s response, any conditions and the updated assessment before proceeding.':
      'Pred pokračovaním preverte stanovisko úradu, podmienky a aktualizované posúdenie.') :
    (en?'Do not start this version of the processing. If high residual risk persists and you intend to proceed, prior consultation is required under Article 36(1).':
      'V tejto podobe spracúvanie nezačínajte. Ak vysoké zostatkové riziko pretrváva a plánujete pokračovať, je potrebná predchádzajúca konzultácia podľa čl. 36 ods. 1.'));
  return [route && consultationChoices(lang)[route],gap,explanation].filter(Boolean).join(' · ');
}

// The structured statuses carry the findings. Never try to infer a legal
// conclusion from arbitrary text or the numeric rating alone.
export function getDecisionReview(p,lang='sk',issues=consistencyIssues(p)) {
  const say=(sk,en)=>lang==='en'?en:sk;
  const flags=currentFlags(p);
  const scope=flags.some(k=>k==='scope'||k==='supplier');
  const blockers=issues.filter(x=>x.severity==='blocker' && ['action','control'].includes(x.source));
  const high=p.risks.some(r=>r.legalHigh==='yes');
  const riskIds=new Set(), controlIds=new Set();
  if (scope) {
    for(const r of p.risks) if(r.residualBasis==='validated') riskIds.add(r.id);
    for(const c of p.controls) if(c.validation==='pass') controlIds.add(c.id);
  }
  for(const x of blockers){
    if(x.controlId)controlIds.add(x.controlId);
    for(const id of x.riskIds||[])riskIds.add(id);
  }
  const reason=flags.length ? say('Platnosť pre aktuálny rozsah nebola overená. Zmenené podklady','Check applicability to the current scope. Changed inputs')+
    ' · '+subjectList(flags,lang)+'.' : '';
  const critical=blockers.length?say('Účinnosť kritickej ochrany nie je preukázaná.','Critical protection is unconfirmed.'):'';
  const consultation=consultationNote(p,lang);
  const gateNotes={};
  for(const [id,g] of Object.entries(p.gates)) {
    if(!g.result) continue;
    const during=scope || (flags.includes('test') || flags.includes('risk')) && ['G03','G04'].includes(id) ||
      flags.includes('law') && id==='G01';
    const note=[during && reason,['G03','G04'].includes(id) && critical,
      id==='G04' && (high || !p.risks.length || consultationGap(p,lang)) &&
      say('Preverte záver podľa čl. 36.','Review the Article 36 conclusion.')].filter(Boolean).join(' ');
    if(note) gateNotes[id]=say('Zaznamenaný výsledok na preverenie. ','Recorded finding for review. ')+note;
  }
  return {reason,gateNotes,flags,critical,controlIds,riskIds,consultation};
}

// An explicit rationale clears only the scope warning. A failed trial, missing
// evidence, a high-risk indication or a pending task is always evaluated anew.
export function recordReview(p,note) {
  if(!note.trim() || !currentFlags(p).length || getDecisionReview(p).critical) return false;
  const review=ensureReview(p);
  if(review.history.length>=500) return false;
  review.history.push({at:new Date().toISOString(),flags:review.flags,note:note.trim()});
  review.flags=[];
  review.draft='';
  return true;
}
