import {phrase, bindLabels, t} from './i18n.js';
// Display helpers for F19, F22, F33 and F47–F48. Existing risk, control and
// evidence records keep their own evaluations. An action stores references.
import { catalogName, recordTitle } from './catalog-names.js';
import { controlEnums, evidenceEnums } from './definitions.js';

export const linkLimit = 30;
export const testLimit = 20;
export const textLimit = 1500;
export let links;
bindLabels(() => {
  links = {
    purposeIds: ['purposes', phrase('Účel')], riskIds: ['risks', phrase('Riziko')],
    controlIds: ['controls', phrase('Opatrenie')], evidenceIds: ['evidence', phrase('Podklad')]
  };
});
let labels;
bindLabels(() => {
  labels = {
    people:phrase('Dotknutí ľudia'), tool:phrase('Nástroj alebo systém'), permission:phrase('Oprávnenie'),
    scope:phrase('Rozsah a obmedzenia'), enforcement:phrase('Kde sa obmedzenie vynucuje'),
    timing:phrase('Možnosť zasiahnuť'), operator:phrase('Kto a ako môže zasiahnuť'),
    reversal:phrase('Vratnosť úkonu'), remedy:phrase('Náprava a zostávajúce účinky'),
    rationale:phrase('Vysvetlenie nepriradených položiek')
  };
});
let options;
bindLabels(() => {
  options = {
    permission: {
      read:phrase('Len čítanie'), draft:phrase('Príprava návrhu'), classify:phrase('Triedenie alebo bodovanie'),
      write:phrase('Zápis alebo zmena'), send:phrase('Odosielanie'), delete:phrase('Vymazanie'),
      other:phrase('Iné alebo kombinácia oprávnení'), none:phrase('Bez prístupu k ďalšiemu nástroju')
    },
    timing: {
      before:phrase('Pred účinkom úkonu'), after:phrase('Až po vykonaní'), both:phrase('Pred vykonaním aj po ňom'),
      none:phrase('Zásah nie je možný')
    },
    reversal: {
      yes:phrase('Úkon sa dá vrátiť späť'), partial:phrase('Dá sa napraviť iba časť následkov'),
      no:phrase('Úkon je nevratný'), na:phrase('Úkon nemení stav')
    },
    status: {
      planned:phrase('Zatiaľ iba plán'), pass:phrase('Skúška dopadla podľa očakávania'),
      fail:phrase('Skúška odhalila problém'), unclear:phrase('Výsledok je nejednoznačný')
    }
  };
});
export function choicesFor(key, tr = t) {
  const values = key === 'status' ? options.status : {...options[key],unknown:phrase('Ešte preverujeme')};
  return Object.fromEntries([['',tr('action.select',phrase('Vyberte možnosť'))],
    ...Object.entries(values).map(([v,label])=>[v,tr('action.' + key + '.' + v,label)])]);
}
export function freshActionDetails() {
  return {
    id:'a_' + crypto.randomUUID(),
    ...Object.fromEntries(Object.keys(labels).map(k => [k,''])),
    ...Object.fromEntries(Object.keys(links).map(k => [k,[]])),
    tests:[]
  };
}
export const freshActionTest = () => ({
  name:'',expected:'',actual:'',status:'',controlId:'',evidenceId:''
});

export function validateActionDetails(p, row, {keys,str,list,unique,identity,invalid}) {
  if (!Object.hasOwn(row,'details')) return;
  const d = row.details, path='system.actions.details';
  keys(d,['id',...Object.keys(labels),...Object.keys(links),'tests'],path);
  identity(d.id,path);
  if (!d.id.startsWith('a_')) invalid(path,phrase('neplatná identita úkonu'));
  for (const key of Object.keys(labels)) {
    str(d[key],path,textLimit);
    if (options[key] && !Object.hasOwn(choicesFor(key),d[key])) invalid(path);
  }
  for (const [k,[collection]] of Object.entries(links)) {
    list(d[k],path,linkLimit);
    unique(d[k],path);
    for (const id of d[k]) {
      identity(id,path);
      if (!Array.isArray(p[collection]) || !p[collection].some(item=>item?.id===id))
        invalid(path,phrase('neplatné prepojenie úkonu'));
    }
  }
  list(d.tests,path,testLimit);
  for (const trial of d.tests) {
    keys(trial,Object.keys(freshActionTest()),path);
    for (const value of Object.values(trial)) str(value,path,textLimit);
    if (!Object.hasOwn(choicesFor('status'),trial.status) ||
        trial.controlId && !d.controlIds.includes(trial.controlId) ||
        trial.evidenceId && !d.evidenceIds.includes(trial.evidenceId))
      invalid(path,phrase('neplatný výsledok alebo väzba skúšky'));
  }
}

// Numbering distinguishes two actions with identically named linked records.
// Full linked records, including long titles and evidence, stay in the register.
export function linkedName(p,key,id,tr=t) {
  const [collection,noun] = links[key], records = p?.[collection] || [];
  const index = records.findIndex(r=>r.id===id), record = records[index];
  if (!record) return tr('action.missingLink',phrase('Chýba pripojený záznam'));
  const label = record.name?.trim() || recordTitle(record)?.trim() || catalogName(record.sourceId,tr) ||
    record.code?.trim() || record.content?.trim() || '';
  const caption = label.length > 100 ? label.slice(0,100).replace(/[\uD800-\uDBFF]$/,'') + '…' : label;
  const state = key === 'controlIds' ?
    [tr('control.state.'+record.state,controlEnums.state[record.state]),
      tr('control.validation.'+record.validation,controlEnums.validation[record.validation])] :
    key === 'evidenceIds' ? [tr('evidence.status.'+record.status,evidenceEnums.status[record.status])] : [];
  return [tr('action.link.'+key,noun)+' '+(index+1),caption,...state].filter(Boolean).join(' · ');
}

export function testGap(p,trial,tr=t,d) {
  if (trial.status==='fail') return tr('action.failed',phrase('Treba vyriešiť zistený problém a naplánovať opakovanie skúšky.'));
  if (trial.status==='unclear') return tr('action.unclear',phrase('Výsledok treba objasniť.'));
  if (!trial.name.trim() || !trial.expected.trim()) return tr('action.testPlan',phrase('Doplňte skúšaný prípad a očakávaný účinok.'));
  if (!trial.status || trial.status==='planned') return tr('action.testPending',phrase('Výsledok ešte nie je potvrdený.'));
  if (!trial.actual.trim()) return tr('action.testActual',phrase('Chýba opis skutočného výsledku.'));
  if (d?.controlIds.length && !trial.controlId)
    return tr('action.matchControl',phrase('Vyberte, ktoré opatrenie táto skúška overuje.'));
  if (trial.controlId) {
    const control = p?.controls?.find(c=>c.id===trial.controlId);
    if (control?.state !== 'implemented' || control.validation !== 'pass' ||
        !control.results.trim() || !control.criterion.trim())
      return tr('action.controlGap',phrase('Preverte zavedenie, kritériá a výsledky pripojeného opatrenia.'));
  }
  const proof = p?.evidence?.find(e=>e.id===trial.evidenceId);
  if (proof?.status !== 'verified' || !proof.content.trim() || !proof.scope.trim())
    return tr('action.proofGap',phrase('Chýba overený podklad s obsahom a rozsahom tejto skúšky.'));
  return '';
}

// Only direct links belong to an action. Related safeguards are choices, not
// assertions about what was applied or tested. Numbers match linkedName().
export function safeguardsByRisk(p,d) {
  const selected=new Set(d.riskIds);
  const numbers=new Map();
  (p.risks || []).forEach((risk,i)=>{
    if (selected.has(risk.id)) numbers.set(risk.id,i+1);
  });
  const controls=new Set((p.controls || []).map(c=>c.id)), result=new Map();
  for (const {from,to} of p.guide?.links || []) {
    if (!numbers.has(from) || !controls.has(to)) continue;
    if (!result.has(to)) result.set(to,[]);
    result.get(to).push(numbers.get(from));
  }
  for (const list of result.values()) list.sort((a,b)=>a-b);
  return result;
}

function missingLinks(d,tr) {
  if (d.rationale.trim()) return '';
  const en=(tr.locale || t.locale)==='en';
  const items=[];
  if (!d.riskIds.length) items.push(en ? 'a risk' : 'riziko');
  if (!d.controlIds.length) items.push(en ? 'a safeguard' : 'opatrenie');
  if (!d.tests.length) items.push(en ? 'a test' : 'skúšku');
  if (!items.length) return '';
  const list=new Intl.ListFormat(en ? 'en-IE' : 'sk').format(items);
  return en ? 'Add '+list+' to this action. Explain any item that does not apply.' :
    'K úkonu doplňte '+list+'. Ak sa niektorá položka úkonu netýka, vysvetlite prečo.';
}

function actionReview(p,row,tr) {
  if (!row.details) return {panel:'access',gaps:[tr('action.more',phrase('Doplňte oprávnenia, zásah človeka a overenie úkonu.'))]};
  const d=row.details, gaps=[];
  const missing = keys => keys.some(k=>!d[k].trim() || (options[k] && d[k]==='unknown'));
  if (p.purposes?.length && !d.purposeIds.length)
    gaps.push(tr('action.linkPurpose',phrase('Priraďte účel úkonu.')));
  if (missing(['people','tool','permission','scope']) || d.permission!=='none' && missing(['enforcement']))
    gaps.push(tr('action.missingAccess',phrase('Spresnite dotknutých ľudí, nástroj a obmedzenia prístupu.')));
  const accessGap=gaps.length>0;
  if (missing(['timing','operator','reversal']) || d.reversal!=='na' && missing(['remedy']))
    gaps.push(tr('action.missingHelp',phrase('Doplňte možnosť zásahu človeka a nápravy.')));
  if (row.authority==='approval' && ['after','none'].includes(d.timing))
    gaps.push(tr('action.approvalMismatch',phrase('Úkon vyžaduje schválenie, ale pred účinkom nemožno zasiahnuť. Preverte rozpor.')));
  const panel=accessGap ? 'access' : gaps.length ? 'oversight' : 'tests';
  const required=missingLinks(d,tr);
  if (required) gaps.push(required);
  const open = d.tests.map((trial,i)=>testGap(p,trial,tr,d) ? i+1 : null).filter(Boolean);
  if (open.length) gaps.push(tr('action.openTests',phrase('Otvorené skúšky · {list}.'),{list:open.join(', ')}));
  return {panel,gaps};
}
export function detailGaps(p,row,tr=t) {
  return actionReview(p,row,tr).gaps;
}
export function actionIssues(p,onIssue) {
  return (p.system?.actions || []).flatMap((row,i)=>{
    const {panel,gaps}=actionReview(p,row,t);
    if (!gaps.length) return [];
    const message=t('system.step',phrase('Úkon {n}'),{n:i+1})+' · '+gaps.join(' ');
    onIssue?.(message,i,'guide/F19/'+panel+'/'+(i+1));
    return [message];
  });
}

export function describeAction(p,row,tr=t) {
  const d = row.details;
  if (!d) return '';
  const lines = [];
  const include = (key,label,value) => {
    if (value) lines.push(tr('action.detail.' + key,label) + ' · ' + value);
  };
  const names = key => d[key].map(id=>linkedName(p,key,id,tr));
  lines.push(...names('purposeIds'));
  for (const [key,label] of Object.entries(labels))
    if (d[key].trim()) include(key,label,options[key] ? choicesFor(key,tr)[d[key]] : d[key].trim());
  for (const key of ['riskIds','controlIds','evidenceIds']) lines.push(...names(key));
  d.tests.forEach((trial,i)=>{
    const status = trial.status==='pass' && testGap(p,trial,tr,d) ? tr('action.unconfirmed',phrase('Uvádzaný úspech treba overiť')) :
      trial.status ? choicesFor('status',tr)[trial.status] : tr('action.noResult',phrase('Bez výsledku'));
    const label = tr('action.test',phrase('Skúška {n}'),{n:i+1});
    lines.push([label,trial.name.trim(),status].filter(Boolean).join(' · '));
    include('expected',phrase('Očakávanie'),trial.expected.trim());
    include('actual',phrase('Zaznamenaný výsledok'),trial.actual.trim());
    if (trial.controlId) lines.push(linkedName(p,'controlIds',trial.controlId,tr));
    if (trial.evidenceId) lines.push(linkedName(p,'evidenceIds',trial.evidenceId,tr));
    include('gap',phrase('Na overenie'),testGap(p,trial,tr,d));
  });
  return lines.join('\n');
}
