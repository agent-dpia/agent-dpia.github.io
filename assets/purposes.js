// Display projections of F14, F25, F26 and K03 share one set of values.
// The stable row id (not a translated label or array position) is used by actions.
import {t, tr} from './i18n.js';

export const purposeLimit = 100;
export const interestKeys = ['interest', 'necessity', 'balance'];
const descriptionKeys = ['name', 'data', 'why'];
const legalKeys = ['phase', 'role', 'owner', 'basis', 'reason', 'conditions', 'source', 'result'];
const keys = [...descriptionKeys, 'people', ...legalKeys, ...interestKeys];
const basisNames = {
  '': 'Vyberte právny základ',
  a: 'Súhlas',
  b: 'Zmluva alebo kroky pred jej uzavretím',
  c: 'Právna povinnosť',
  d: 'Životne dôležité záujmy',
  e: 'Úloha vo verejnom záujme alebo výkon verejnej moci',
  f: 'Oprávnený záujem',
  other: 'Vlastný opis na overenie',
  unknown: 'Ešte preverujeme'
};
const names = {
  name: 'Konkrétny účel',
  people: 'Pre koho je výsledok určený',
  data: 'Použité údaje',
  why: 'Prečo sú potrebné',
  phase: 'Operácia a fáza',
  role: 'Prevádzkovateľ a rola organizácie',
  owner: 'Zodpovedá',
  basis: 'Právny základ',
  reason: 'Odôvodnenie',
  conditions: 'Ďalšie podmienky',
  source: 'Podklad',
  result: 'Záver alebo otvorená otázka',
  interest: 'Konkrétny záujem',
  necessity: 'Nevyhnutnosť a alternatívy',
  balance: 'Vyváženie s právami ľudí a záruky'
};
export const basisChoices = (translate=t) => Object.fromEntries(
  Object.entries(basisNames).map(([k,v])=>[k,translate('purposes.basis.'+(k || 'empty'),v)]));
const label = (key, translate) => translate('purposes.label.'+key,names[key]);
const unresolvedBasis = row => !row.basis || ['unknown','other'].includes(row.basis);
const missing = (row, key) => key === 'basis' ? unresolvedBasis(row) : !row[key].trim();

export function freshPurpose() {
  return {id:'u_' + crypto.randomUUID(), ...Object.fromEntries(keys.map(key=>[key,'']))};
}

export function validatePurposes(p, api) {
  if (!Object.hasOwn(p,'purposes')) return;
  const path='purposes';
  api.list(p.purposes,path,purposeLimit);
  for (const [i,row] of p.purposes.entries()) {
    const pin=path+'.'+i;
    api.keys(row,['id',...keys],pin);
    api.identity(row.id,pin+'.id');
    if (!row.id.startsWith('u_')) api.invalid(pin+'.id');
    for (const key of keys) api.str(row[key],pin+'.'+key);
    if (!Object.hasOwn(basisNames,row.basis)) api.invalid(pin+'.basis');
    if (row.basis !== 'f' && interestKeys.some(key=>row[key] !== '')) api.invalid(pin+'.interest');
  }
  api.unique(p.purposes.map(row=>row.id),path);
}

function missingKeys(row, fieldId) {
  const interest = row.basis === 'f' ? interestKeys : [];
  const relevant = fieldId === 'F14' ? descriptionKeys :
    fieldId === 'F26' ? interest :
    fieldId === 'F25' ? [...descriptionKeys,...legalKeys] :
    [...descriptionKeys,...legalKeys,...interest];
  return relevant.filter(key=>missing(row,key));
}
const number = (index,translate) => translate('purposes.number','Účel {n}',{n:index+1});
export function purposeGaps(p, fieldId, translate=t) {
  const gaps=[];
  for (const [i,row] of (p.purposes || []).entries()) {
    const open=missingKeys(row,fieldId);
    if (open.length) gaps.push(translate('purposes.missing','{item} · doplňte alebo overte nasledujúce položky. {fields}', {
      item:number(i,translate), fields:open.map(k=>label(k,translate)).join(' · ')
    }));
  }
  return gaps;
}

// A pending or custom description never creates an extra legal basis.
function basisText(row,translate) {
  if (!row.basis) return '';
  const choice=basisChoices(translate)[row.basis];
  return unresolvedBasis(row) ? choice : translate('purposes.citation','{choice} podľa čl. 6 ods. 1 písm. {letter}) GDPR',{
    choice,letter:row.basis
  });
}
function line(row,key,translate) {
  const value = key === 'basis' ? basisText(row,translate) : row[key].trim();
  return value && label(key,translate)+' · '+value;
}
function lines(row,fields,translate) {
  return fields.map(key=>line(row,key,translate)).filter(Boolean).join('\n');
}
function heading(row,index,translate) {
  return number(index,translate)+' · '+(row.name.trim() || translate('purposes.unnamed','Doplňte názov účelu'));
}
export function purposeText(p,fieldId,translate=t) {
  if (!['F14','F25','F26'].includes(fieldId)) return '';
  const output=[];
  for (const [i,row] of (p.purposes || []).entries()) {
    if (fieldId==='F26' && row.basis!=='f') continue;
    const fields = fieldId==='F14' ? ['people','data','why','phase','owner'] :
      fieldId==='F25' ? ['phase','role','basis','reason','conditions','source','result','owner'] :
      [...interestKeys,'source','result'];
    const open = missingKeys(row,fieldId);
    output.push([
      heading(row,i,translate),
      lines(row,fields,translate),
      open.length && translate('purposes.pending','Na overenie · {fields}',{
        fields:open.map(k=>label(k,translate)).join(' · ')
      })
    ].filter(Boolean).join('\n'));
  }
  return output.join('\n\n');
}

// Preserve the order and meaning of the five columns in the original K03.
// These rows are derived at display/export time and never stored in the worksheet.
export function purposeRows(p,translate=tr) {
  return (p.purposes || []).map((row,i)=>({
    id:row.id,
    values:[
      [heading(row,i,translate),lines(row,['phase','role','people','data','why'],translate)].filter(Boolean).join('\n'),
      lines(row,['basis','reason',...(row.basis==='f' ? interestKeys : [])],translate),
      row.conditions.trim(),
      row.source.trim(),
      lines(row,['result','owner'],translate)
    ]
  }));
}
