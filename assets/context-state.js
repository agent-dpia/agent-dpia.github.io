// An optional writing aid. Canonical F14/F19 answers and evidence remain the
// only report inputs. Changing the preview or display language cannot confirm them.
import {mode,hasType,hasCapability} from './profile.js';
import {applies} from './context-activities.js';
import {flowRows,flowKeys,singleChoice} from './context-flow.js';

export const profileKeys=Object.freeze(['F14-07','F14-06','hiring','F14-08','F14-09','F14-10','other']);
const allDraftKeys=['camera','process',...profileKeys];
export const plainProfile=p=>['none','unknown'].includes(mode(p));
export const draftOnly=key=>key==='hiring'||key==='other';
export const secondaryUses=Object.freeze(['F14-04','F14-03','F14-02','F14-05']);
export {singleChoice};
export const draftLimit=2000;
const ensure=p=>p.guide.drafting??={active:'',other:false,drafts:{}};
export function profiles(p) {
  const purpose=p.fields.F14;
  if(plainProfile(p)) return [hasType(p,'camera')?'camera':'process'];
  if (purpose.status==='na') return [];
  return profileKeys.filter(id=>draftOnly(id)?p.guide?.drafting?.[id]:purpose.choices.includes(id));
}
export function activeProfile(p) {
  const available=profiles(p);
  if (!available.length) return 'other';
  const key=p.guide?.drafting?.active;
  return available.length===1 ? available[0] : available.includes(key)?key:'';
}
export function selectProfile(p,key) {
  if (key && !profiles(p).includes(key)) return;
  if (key || p.guide.drafting) ensure(p).active=key;
}
export function chooseDraftProfile(p,key,on) {
  if(!draftOnly(key)) return;
  const d=ensure(p);
  if(key==='hiring' && !on) delete d.hiring;
  else d[key]=on;
  selectProfile(p,'');
}

export function draftFor(p,key) {
  return p.guide?.drafting?.drafts[key]||{};
}
export function saveRow(p,profile,key,{ids,text}) {
  if (!allDraftKeys.includes(profile) || !flowKeys.includes(key)) return;
  const draft=ensure(p).drafts[profile]??={};
  if (ids.length||text) draft[key]={ids:[...ids],text};
  else delete draft[key];
  if (!Object.keys(draft).length) clearDraft(p,profile);
}
export function clearDraft(p,key) {
  if(p.guide.drafting) delete p.guide.drafting.drafts[key];
}
// A non-writing model can still feed a separate rule-based decision (e.g.
// an application rejected below a score), which belongs in the human review.
function outsideScope(p,item) {
  if(item.activity) return !applies(p,item.activity);
  return p?.profile && !hasCapability(p,'act') &&
    (item.id==='change' || item.authority==='auto' && item.id!=='reject');
}
export function availableRows(p,profile,lang) {
  const draft=draftFor(p,profile);
  return flowRows(profile,lang).map(row=>({...row,options:row.options.filter(item=>
    !outsideScope(p,item) || draft[row.key]?.ids.includes(item.id))}));
}
export function flowCheck(p,profile) {
  const draft=draftFor(p,profile);
  let count=0,automatic=false,scopeConflict=false;
  for (const {key,options} of flowRows(profile)) {
    const row=draft[key];
    if (!row) continue;
    if (row.text.trim() || row.ids.length) count++;
    if (options.some(x=>outsideScope(p,x) && row.ids.includes(x.id))) scopeConflict=true;
    if (options.some(x=>x.authority==='auto' && row.ids.includes(x.id))) automatic=true;
  }
  return {count,conflict:scopeConflict || automatic && p.guide?.signals?.F19==='no',scopeConflict,automatic};
}

// Validate every key against the selected scenario, also when a draft is
// currently inactive. Older backups do not have a drafting section.
export function validateDrafting(g,path,{keys,invalid,record,list,str,unique}) {
  if (!Object.hasOwn(g,'drafting')) return;
  const d=g.drafting;
  keys(d,['active','other','drafts',...(Object.hasOwn(d,'hiring')?['hiring']:[])],path);
  if (Object.hasOwn(d,'hiring') && typeof d.hiring!=='boolean') invalid(path);
  if (!(d.active===''||allDraftKeys.includes(d.active)) || typeof d.other!=='boolean') invalid(path);
  record(d.drafts,path);
  for (const [profile,draft] of Object.entries(d.drafts)) {
    if (!allDraftKeys.includes(profile)) invalid(path);
    record(draft,path);
    const rows=flowRows(profile);
    for(const [key,val] of Object.entries(draft)) {
      const row=rows.find(x=>x.key===key);
      if(!row) invalid(path);
      keys(val,['ids','text'],path);
      list(val.ids,path,singleChoice(key,profile)?1:row.options.length);
      unique(val.ids,path);
      if(val.ids.some(id=>!row.options.some(o=>o.id===id))) invalid(path);
      str(val.text,path,draftLimit);
    }
  }
}


// Check only explicit, unaltered sample clauses, even after changing language
// or removing a draft. Never derive permissions from a user's free text.
const autonomousClauses=[...new Set(allDraftKeys.flatMap(key=>['sk','en'].flatMap(lang=>
  flowRows(key,lang).flatMap(row=>row.options.filter(o=>o.authority==='auto').map(o=>o.sentence)))))];
export function conflictingAnswer(p) {
  return p.guide?.signals?.F19==='no' && autonomousClauses.some(sentence=>p.fields.F19.text.includes(sentence));
}
