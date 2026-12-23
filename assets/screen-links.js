// WP248 rev.01 III.B.a and GDPR Art. 35(3). A missing necessary fact
// can rule out a specific example. It cannot rule out Art. 35(1).
import {conflictingField} from './screen-profile.js';
const cases = {a:['scoring'], b:['sensitive','scale'], c:['monitoring','scale']};
const names = {
  scoring:['bez hodnotenia ľudí','no evaluation of people'],
  sensitive:['bez citlivých alebo veľmi osobných údajov','no sensitive or highly personal data'],
  scale:['bez veľkého rozsahu','no large-scale processing'],
  monitoring:['bez systematického sledovania','no systematic monitoring']
};
const number={scoring:1,monitoring:3,sensitive:4,scale:5};

function applicable(s,key,source) {
  if (!Object.hasOwn(cases,key) || !cases[key].includes(source)) return false;
  const fact=s.criteria[source];
  return fact.answer==='no' && !!fact.reason.trim() && !fact.reviewReason
    && !Object.values(s.legal[key]).some(v=>v.trim())
    && !(key==='a' && s.criteria.decision.answer==='yes');
}
// A historical link is still valid backup data. Suspend its use if the
// answer it depends on conflicts with the full assessment.
export function disputedLink(p,key,source) {
  return !!p && !!(conflictingField(p,source) || key==='a' && conflictingField(p,'decision'));
}
export function offerCases(s,p) {
  const available={};
  for (const [key,inputs] of Object.entries(cases)) {
    if (s.shared?.[key]) continue;
    const source=inputs.find(k=>applicable(s,key,k) && !disputedLink(p,key,k));
    if (source) available[key]=source;
  }
  return available;
}

export function confirmCases(s,visible=Object.keys(cases),p) {
  const additions=offerCases(s,p);
  for (const k of Object.keys(additions)) if (!visible.includes(k)) delete additions[k];
  if (Object.keys(additions).length) s.shared={...s.shared,...additions};
}

export function unlinkCase(s,key) {
  if (!s.shared) return;
  delete s.shared[key];
  if (!Object.keys(s.shared).length) delete s.shared;
}

export function forgetSource(s,source) {
  for (const [key,from] of Object.entries(s.shared||{}))
    if (from===source || (key==='a' && source==='decision' && s.criteria.decision.answer==='yes'))
      unlinkCase(s,key);
}

export function caseBasis(source,locale) {
  const name=names[source][locale==='en'?1:0];
  return name[0].toLocaleUpperCase(locale)+name.slice(1)+' · WP248 ('+number[source]+')';
}

// Keep source wording and evidence in a single place. An imported link cannot
// erase a manual answer or supply an affirmative legal finding.
export function effectiveScreening(s,locale='sk',p) {
  if (!s?.shared) return s;
  const legal={...s.legal};
  for (const [key,source] of Object.entries(s.shared)) {
    if (!applicable(s,key,source) || disputedLink(p,key,source)) continue;
    const reason=(locale==='en'?'Confirmed using the earlier answer':'Potvrdené podľa skoršej odpovede')+' · '+caseBasis(source,locale)+'.';
    legal[key]={answer:'no',reason,source:''};
  }
  return {...s,legal};
}
export function validateLinks(s,{keys,invalid}) {
  if (Object.hasOwn(s,'recheck') && (s.recheck!==true || !s.outcome || s.outcome==='open')) invalid('screening.recheck');
  if (!Object.hasOwn(s,'shared')) return;
  const ids=Object.keys(cases).filter(k=>Object.hasOwn(s.shared||{},k));
  keys(s.shared,ids,'screening.shared');
  if (!ids.length || ids.some(k=>!applicable(s,k,s.shared[k]))) invalid('screening.shared');
}
