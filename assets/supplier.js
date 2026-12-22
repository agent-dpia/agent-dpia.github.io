// An optional card describes ONE supplier, service and processing scope.
// Each answer has its own source. A reply is stored once on the task.
// No field status, cue, legal basis or role is inferred from this data.
export const supplierFacts = {
  region: ['Kde spracúva údaje?', 'Where does processing take place?'],
  retention: ['Uchováva vstupy alebo výstupy po skončení úlohy?', 'Are inputs or outputs retained after the task?'],
  backups: ['Zostávajú údaje v zálohách?', 'Do backups retain the data?'],
  training: ['Používa údaje na tréning?', 'Is the data used for training?'],
  support: ['Má k osobným údajom prístup podpora?', 'Can support staff access personal data?'],
  onward: ['Zapája ďalšie firmy do spracúvania?', 'Are other organisations involved in processing?']
};
const labels = {
  region:['Miesto spracúvania','Processing location'],
  retention:['Uchovanie vstupov alebo výstupov','Input or output retention'],
  backups:['Zálohy','Backups'],
  training:['Tréning','Training'],
  support:['Prístup podpory','Support access'],
  onward:['Ďalší dodávatelia','Further suppliers']
};
export const supplierLabels=(key,lang)=>labels[key][lang==='en'?1:0];
export const supplierKeys=Object.keys(supplierFacts);
export const supplierLimit=100;
export const detailLimit=1500;
export function answers(key,lang) {
  const en=lang==='en';
  return {'':en?'Choose…':'Vybrať…',
    ...(key==='region' ?
      {eea:en?'EEA only':'Iba EHP',outside:en?'Outside the EEA':'Mimo EHP',both:en?'Within and outside the EEA':'V EHP aj mimo EHP'} :
      {yes:en?'Yes':'Áno',no:en?'No':'Nie'}),
    unsure:en?'I don’t know yet':'Zatiaľ neviem',other:en?'Other – specify':'Iné – spresnite'};
}
export function emptySupplier(id) {
  return {id,name:'',scope:'',source:'',facts:Object.fromEntries(supplierKeys.map(k=>
    [k,{answer:'',detail:'',task:'',at:'',changed:false}]))};
}
export function hasSupplier(s) {
  return !!(s.name.trim() || s.scope.trim() || s.source.trim() || supplierKeys.some(key=>{
    const f=s.facts[key];
    return f.answer || f.detail.trim() || f.task;
  }));
}
const topics={
  F02:supplierKeys,
  F15:['training'],
  F20:['region','retention','backups','support','onward'],
  F23:['retention','backups'],
  F25:['training'],
  F28:['retention','backups'],
  F34:supplierKeys,
  F35:['region','support','onward','backups'],
  F38:['support','backups']
};
export const supplierFields=Object.keys(topics);
export const isLinked=(p,t)=>p.guide?.suppliers?.some(s=>supplierKeys.some(k=>s.facts[k].task===t.id));
export function supplierInput(p,id) {
  if (!topics[id] || !p.guide?.suppliers?.length) return '';
  const rows=[];
  for(const s of p.guide.suppliers) {
    if(!hasSupplier(s)) continue;
    const values=topics[id].map(k=>s.facts[k]);
    if (id!=='F02' && id!=='F34' && !values.some(v=>v.answer || v.detail.trim() || v.task)) continue;
    rows.push([s.id,s.name,s.scope,s.source,values]);
  }
  return rows.length?JSON.stringify(rows):'';
}
export function supplierIssue(p,id,lang) {
  if (!topics[id] || !p.guide?.suppliers?.length) return '';
  const en=lang==='en';
  for (const s of p.guide.suppliers) {
    if(!hasSupplier(s)) continue;
    if(id==='F02' && (!s.name.trim() || !s.scope.trim()))
      return en?'Identify the supplier and the scope of each service.':'Pri každej službe uveďte dodávateľa a rozsah.';
    for(const key of topics[id]) {
      const field=s.facts[key];
      const prefix=[s.name,s.scope,supplierLabels(key,lang)].filter(Boolean).join(' · ')+' · ';
      if(field.changed) return prefix+(en?'Review the changed reply or its scope, or unlink the source.':'Preverte zmenenú odpoveď a jej rozsah alebo odpojte zdroj.');
      if(field.answer==='other' && !field.detail.trim())
        return prefix+(en?'Describe your answer.':'Spresnite odpoveď.');
      if(field.answer==='unsure') return prefix+(en?'Check this with the supplier.':'Overte u dodávateľa.');
    }
  }
  return '';
}
export function supplierText(p,id,lang='sk') {
  if (!topics[id] || !p.guide?.suppliers?.length) return '';
  const en=lang==='en', sections=[];
  const tasks=new Map(p.guide.tasks.map((t,i)=>[t.id,i+1]));
  for(const s of p.guide.suppliers) {
    if(!hasSupplier(s)) continue;
    const info=[];
    for(const key of topics[id]) {
      const f=s.facts[key];
      if(!f.answer && !f.detail.trim() && !f.task) continue;
      const source=f.task && [(en?'Task ':'Úloha ')+tasks.get(f.task),f.at.slice(0,10),
        f.changed && (en?'Reply or scope changed, review required':'Odpoveď alebo rozsah sa zmenili, preverte ich')].filter(Boolean).join(' · ');
      info.push([supplierLabels(key,lang),f.answer && answers(key,lang)[f.answer],f.detail.trim(),source].filter(Boolean).join(' · '));
    }
    if(!info.length && id!=='F02' && id!=='F34') continue;
    const label=[en?'Supplier':'Dodávateľ',s.name.trim() || (en?'Name missing':'Chýba názov'),
      s.scope.trim() || (en?'Scope missing':'Chýba rozsah')].join(' · ');
    const source=s.source.trim() && [(en?'Source':'Zdroj'),s.source.trim()].join(' · ');
    sections.push([label,...info,source].filter(Boolean).join('\n'));
  }
  return sections.join('\n\n');
}

// Keep the assignment per fact. One reply can provide multiple separate
// answers, but a second task never silently replaces another task's link.
export function assignReply(s,task,selected,at=new Date().toISOString()) {
  const fields=Object.entries(selected);
  if(!task.reply.trim() || !s.name.trim() || !s.scope.trim() || !fields.length) return false;
  for(const [k,v] of fields) {
    if(!supplierKeys.includes(k) || !v.answer || !Object.hasOwn(answers(k),v.answer) ||
       (v.answer==='other' && !v.detail.trim()) || v.detail.length>detailLimit ||
       (s.facts[k].task && s.facts[k].task!==task.id)) return false;
  }
  for(const [k,v] of fields)
    Object.assign(s.facts[k],{answer:v.answer,detail:v.detail,task:task.id,at,changed:false});
  return true;
}
export function unlinkFact(fact) {
  Object.assign(fact,{task:'',at:'',changed:false});
}

// A commitment can have only one linked open task, irrespective of how
// the receiving colleague or wording changes after the user creates it.
export function commitments(p,lang='sk') {
  const en=lang==='en', list=[];
  function add(record,key,title,question,owner='',due='') {
    if(!question?.trim()) return;
    const match=p.guide?.tasks.find(t=>t.origin?.record===record && t.origin.key===key);
    list.push({record,key,title,question,owner,due,match});
  }
  p.controls.forEach((c,i)=>{
    const label=c.title.trim() || (en?'Safeguard ':'Opatrenie ')+(i+1);
    add(c.id,'remediation',label+(en?' · Remedy':' · Náprava'),c.remediation,c.owner);
    add(c.id,'retest',label+(en?' · Retest':' · Opakovaná skúška'),c.retest,c.verifier,p.guide?.reuse?.plans?.[c.id]?.due);
  });
  add('decision','conditions',en?'Conditions in the decision':'Podmienky rozhodnutia',p.decision.conditions);
  return list;
}
export function duplicateTask(p,question) {
  const normalise=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
  return p.guide?.tasks.find(t=>!t.done && normalise(t.question)===normalise(question));
}
