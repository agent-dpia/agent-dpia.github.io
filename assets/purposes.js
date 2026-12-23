import {phrase, bindLabels, t, tr} from './i18n.js';
// Display projections of F14, F25, F26 and K03 share one set of values.
// The stable row id (not a translated label or array position) is used by actions.

export const purposeLimit = 100;
export const interestKeys = ['interest', 'necessity', 'balance'];
const descriptionKeys = ['name', 'data', 'why'];
const legalKeys = ['phase', 'role', 'owner', 'basis', 'reason', 'conditions', 'source', 'result'];
const keys = [...descriptionKeys, 'people', ...legalKeys, ...interestKeys];
let basisNames;
bindLabels(() => {
  basisNames = {
    '': phrase('Vyberte právny základ'),
    a: phrase('Súhlas'),
    b: phrase('Zmluva alebo kroky pred jej uzavretím'),
    c: phrase('Právna povinnosť'),
    d: phrase('Životne dôležité záujmy'),
    e: phrase('Úloha vo verejnom záujme alebo výkon verejnej moci'),
    f: phrase('Oprávnený záujem'),
    other: phrase('Vlastný opis na overenie'),
    unknown: phrase('Ešte preverujeme')
  };
});
let names;
bindLabels(() => {
  names = {
    name: phrase('Konkrétny účel'),
    people: phrase('Pre koho je výsledok určený'),
    data: phrase('Použité údaje'),
    why: phrase('Prečo sú potrebné'),
    phase: phrase('Operácia a fáza'),
    role: phrase('Prevádzkovateľ a rola organizácie'),
    owner: phrase('Zodpovedá'),
    basis: phrase('Právny základ'),
    reason: phrase('Odôvodnenie'),
    conditions: phrase('Ďalšie podmienky'),
    source: phrase('Podklad'),
    result: phrase('Záver alebo otvorená otázka'),
    interest: phrase('Konkrétny záujem'),
    necessity: phrase('Nevyhnutnosť a alternatívy'),
    balance: phrase('Vyváženie s právami ľudí a záruky')
  };
});
export const basisChoices = (translate=t) => Object.fromEntries(
  Object.entries(basisNames).map(([k,v])=>[k,translate('purposes.basis.'+(k || 'empty'),v)]));
// Display the choice as made. The source labels include instructions to
// supply evidence or run a balancing test, never evidence of completion.
export function basisOption(id, translate=t) {
  const letter='abcdef'[Number(id.slice(-2))-1];
  return basisChoices(translate)[letter]+' 6(1)('+letter+')';
}
export const basisCaption = (lang=t.locale) => lang==='en'?'Legal bases under consideration':'Zvažované právne základy';
const label = (key, translate) => translate('purposes.label.'+key,names[key]);
function purposeLabel(row,key,translate) {
  if (row.basis==='c' || row.basis==='e') {
    if (key==='source') return translate.locale==='en'?'Law and specific provision':'Predpis a konkrétne ustanovenie';
    if (key==='reason') return translate.locale==='en'?'Connection to the purpose':'Súvislosť s účelom';
  }
  return label(key,translate);
}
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
const number = (index,translate) => translate('purposes.number',phrase('Účel {n}'),{n:index+1});
// The editor and written checks use the same fields, grouped by stable purpose ID.
export function purposeGapGroups(p, fieldId, translate=t) {
  const groups=[];
  for (const [i,row] of (p.purposes || []).entries()) {
    const open=missingKeys(row,fieldId);
    if (open.length) groups.push({id:row.id,item:number(i,translate),
      fields:open.map(key=>({key,label:purposeLabel(row,key,translate)}))});
  }
  return groups;
}
export function purposeGaps(p, fieldId, translate=t) {
  return purposeGapGroups(p,fieldId,translate).map(({item,fields})=>
    translate('purposes.missing',phrase('{item} · doplňte alebo overte nasledujúce položky. {fields}'),{
      item,fields:fields.map(x=>x.label).join(' · ')
    }));
}

// A pending or custom description never creates an extra legal basis.
function basisText(row,translate) {
  if (!row.basis) return '';
  const choice=basisChoices(translate)[row.basis];
  return unresolvedBasis(row) ? choice : translate('purposes.citation',phrase('{choice} podľa čl. 6 ods. 1 písm. {letter}) GDPR'),{
    choice,letter:row.basis
  });
}
function line(row,key,translate) {
  const value = key === 'basis' ? basisText(row,translate) : row[key].trim();
  return value && purposeLabel(row,key,translate)+' · '+value;
}
function lines(row,fields,translate) {
  return fields.map(key=>line(row,key,translate)).filter(Boolean).join('\n');
}
function heading(row,index,translate) {
  return number(index,translate)+' · '+(row.name.trim() || translate('purposes.unnamed',phrase('Doplňte názov účelu')));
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
      open.length && translate('purposes.pending',phrase('Na overenie · {fields}'),{
        fields:open.map(k=>purposeLabel(row,k,translate)).join(' · ')
      })
    ].filter(Boolean).join('\n'));
  }
  return output.join('\n\n');
}

// Preserve the order and meaning of the five columns in the original K03.
// These rows are derived at display/export time and never stored in the worksheet.
export function purposeRows(p,translate=t) {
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
