// Display helpers for F19, F22, F33 and F47–F48. Existing risk, control and
// evidence records keep their own evaluations. An action stores references.
import { t } from './i18n.js';
import { catalogName } from './catalog-names.js';
import { controlEnums, evidenceEnums } from './definitions.js';

export const linkLimit = 30;
export const testLimit = 20;
export const textLimit = 1500;
export const links = {
  purposeIds: ['purposes', 'Účel'], riskIds: ['risks', 'Riziko'],
  controlIds: ['controls', 'Opatrenie'], evidenceIds: ['evidence', 'Podklad']
};
const labels = {
  people:'Dotknutí ľudia', tool:'Nástroj alebo systém', permission:'Oprávnenie',
  scope:'Rozsah a obmedzenia', enforcement:'Kde sa obmedzenie vynucuje',
  timing:'Možnosť zasiahnuť', operator:'Kto a ako môže zasiahnuť',
  reversal:'Vratnosť úkonu', remedy:'Náprava a zostávajúce účinky',
  rationale:'Vysvetlenie nepriradených položiek'
};
const options = {
  permission: {
    read:'Len čítanie', draft:'Príprava návrhu', classify:'Triedenie alebo bodovanie',
    write:'Zápis alebo zmena', send:'Odosielanie', delete:'Vymazanie',
    other:'Iné alebo kombinácia oprávnení', none:'Bez prístupu k ďalšiemu nástroju'
  },
  timing: {
    before:'Pred účinkom úkonu', after:'Až po vykonaní', both:'Pred vykonaním aj po ňom',
    none:'Zásah nie je možný'
  },
  reversal: {
    yes:'Úkon sa dá vrátiť späť', partial:'Dá sa napraviť iba časť následkov',
    no:'Úkon je nevratný', na:'Úkon nemení stav'
  },
  status: {
    planned:'Zatiaľ iba plán', pass:'Skúška dopadla podľa očakávania',
    fail:'Skúška odhalila problém', unclear:'Výsledok je nejednoznačný'
  }
};
export function choicesFor(key, tr = t) {
  const values = key === 'status' ? options.status : {...options[key],unknown:'Ešte preverujeme'};
  return Object.fromEntries([['',tr('action.select','Vyberte možnosť')],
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
  if (!d.id.startsWith('a_')) invalid(path,'neplatná identita úkonu');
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
        invalid(path,'neplatné prepojenie úkonu');
    }
  }
  list(d.tests,path,testLimit);
  for (const trial of d.tests) {
    keys(trial,Object.keys(freshActionTest()),path);
    for (const value of Object.values(trial)) str(value,path,textLimit);
    if (!Object.hasOwn(choicesFor('status'),trial.status) ||
        trial.controlId && !d.controlIds.includes(trial.controlId) ||
        trial.evidenceId && !d.evidenceIds.includes(trial.evidenceId))
      invalid(path,'neplatný výsledok alebo väzba skúšky');
  }
}

// Numbering distinguishes two actions with identically named linked records.
// Full linked records, including long titles and evidence, stay in the register.
export function linkedName(p,key,id,tr=t) {
  const [collection,noun] = links[key], records = p?.[collection] || [];
  const index = records.findIndex(r=>r.id===id), record = records[index];
  if (!record) return tr('action.missingLink','Chýba pripojený záznam');
  const label = record.name?.trim() || record.title?.trim() || catalogName(record.sourceId,tr) ||
    record.code?.trim() || record.content?.trim() || '';
  const caption = label.length > 100 ? label.slice(0,100).replace(/[\uD800-\uDBFF]$/,'') + '…' : label;
  const state = key === 'controlIds' ?
    [tr('control.state.'+record.state,controlEnums.state[record.state]),
      tr('control.validation.'+record.validation,controlEnums.validation[record.validation])] :
    key === 'evidenceIds' ? [tr('evidence.status.'+record.status,evidenceEnums.status[record.status])] : [];
  return [tr('action.link.'+key,noun)+' '+(index+1),caption,...state].filter(Boolean).join(' · ');
}

export function testGap(p,trial,tr=t,d) {
  if (trial.status==='fail') return tr('action.failed','Treba vyriešiť zistený problém a naplánovať opakovanie skúšky.');
  if (trial.status==='unclear') return tr('action.unclear','Výsledok treba objasniť.');
  if (!trial.name.trim() || !trial.expected.trim()) return tr('action.testPlan','Doplňte skúšaný prípad a očakávaný účinok.');
  if (!trial.status || trial.status==='planned') return tr('action.testPending','Výsledok ešte nie je potvrdený.');
  if (!trial.actual.trim()) return tr('action.testActual','Chýba opis skutočného výsledku.');
  if (d?.controlIds.length && !trial.controlId)
    return tr('action.matchControl','Vyberte, ktoré opatrenie táto skúška overuje.');
  if (trial.controlId) {
    const control = p?.controls?.find(c=>c.id===trial.controlId);
    if (control?.state !== 'implemented' || control.validation !== 'pass' ||
        !control.results.trim() || !control.criterion.trim())
      return tr('action.controlGap','Preverte zavedenie, kritériá a výsledky pripojeného opatrenia.');
  }
  const proof = p?.evidence?.find(e=>e.id===trial.evidenceId);
  if (proof?.status !== 'verified' || !proof.content.trim() || !proof.scope.trim())
    return tr('action.proofGap','Chýba overený podklad s obsahom a rozsahom tejto skúšky.');
  return '';
}

export function detailGaps(p,row,tr=t) {
  if (!row.details) return [tr('action.more','Doplňte oprávnenia, zásah človeka a overenie úkonu.')];
  const d=row.details, gaps=[];
  const missing = keys => keys.some(k=>!d[k].trim() || (options[k] && d[k]==='unknown'));
  if (p.purposes?.length && !d.purposeIds.length)
    gaps.push(tr('action.linkPurpose','Priraďte účel úkonu.'));
  if (missing(['people','tool','permission','scope']) || d.permission!=='none' && missing(['enforcement']))
    gaps.push(tr('action.missingAccess','Spresnite dotknutých ľudí, nástroj a obmedzenia prístupu.'));
  if (missing(['timing','operator','reversal']) || d.reversal!=='na' && missing(['remedy']))
    gaps.push(tr('action.missingHelp','Doplňte možnosť zásahu človeka a nápravy.'));
  if (row.authority==='approval' && ['after','none'].includes(d.timing))
    gaps.push(tr('action.approvalMismatch','Úkon vyžaduje schválenie, ale pred účinkom nemožno zasiahnuť. Preverte rozpor.'));
  if ((!d.riskIds.length || !d.controlIds.length || !d.tests.length) && !d.rationale.trim())
    gaps.push(tr('action.missingTest','Priraďte riziko, opatrenie a skúšku alebo vysvetlite, čo sa úkonu netýka.'));
  const open = d.tests.map((trial,i)=>testGap(p,trial,tr,d) ? i+1 : null).filter(Boolean);
  if (open.length) gaps.push(tr('action.openTests','Otvorené skúšky · {list}.',{list:open.join(', ')}));
  return gaps;
}
export function actionIssues(p) {
  return (p.system?.actions || []).flatMap((row,i)=>{
    const issues = detailGaps(p,row);
    return issues.length ? [t('system.step','Úkon {n}',{n:i+1})+' · '+issues.join(' ')] : [];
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
    const status = trial.status==='pass' && testGap(p,trial,tr,d) ? tr('action.unconfirmed','Uvádzaný úspech treba overiť') :
      trial.status ? choicesFor('status',tr)[trial.status] : tr('action.noResult','Bez výsledku');
    const label = tr('action.test','Skúška {n}',{n:i+1});
    lines.push([label,trial.name.trim(),status].filter(Boolean).join(' · '));
    include('expected','Očakávanie',trial.expected.trim());
    include('actual','Zaznamenaný výsledok',trial.actual.trim());
    if (trial.controlId) lines.push(linkedName(p,'controlIds',trial.controlId,tr));
    if (trial.evidenceId) lines.push(linkedName(p,'evidenceIds',trial.evidenceId,tr));
    include('gap','Na overenie',testGap(p,trial,tr,d));
  });
  return lines.join('\n');
}
