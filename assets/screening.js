import {profileGap} from './profile.js';
import {scopeIssue,canConfirmScope,scopeCheck} from './screen-profile.js';
import {phrase, bindLabels, materialRoot, t, tr, calendarDate} from './i18n.js';
// Canonical screening answers for the short record, F09 and the K02 worksheet.
// These labels and consistency checks are editorial aids. They never decide for the controller.
import {answerStates} from './definitions.js';
import {effectiveScreening,validateLinks} from './screen-links.js';
import {screenAdvice,adviceConflict,allNegative,criminalHint,descriptionHint,screeningLimit,genericSource,genericReason} from './screen-advice.js';
import {legalLinks} from './scope.js';
import {platformCheck,platformCue,platformRecord,platformDuties} from './platform-work.js';
import {hasSlovakia} from './jurisdiction.js';

// WP248 rev.01, III.B.a, pp. 9–11. Keep order and keys stable across languages.
let criteria;
bindLabels(() => {
  criteria = {
    scoring: [phrase('Hodnotíte ľudí alebo im prideľujete skóre?'),
      phrase('Napríklad predpovedáte spoľahlivosť zákazníka alebo hodnotíte výkon pracovníka.')],
    decision: [phrase('Ovplyvní automatizované rozhodovanie významne život alebo práva človeka?'),
      phrase('Zvážte právne účinky a podobne závažné následky. Príkladom je zamietnutie prístupu k službe.')],
    monitoring: [phrase('Sledujete ľudí systematicky?'),
      phrase('Môže ísť o plánované pozorovanie na pracovisku, vo verejnom priestore alebo na internete.')],
    sensitive: [phrase('Používate citlivé alebo veľmi osobné údaje?'),
      phrase('Zvážte aj obsah súkromných správ, podrobné údaje o polohe či finančné údaje popri údajoch podľa článkov 9 a 10 GDPR.')],
    scale: [phrase('Spracúvate údaje vo veľkom rozsahu?'),
      phrase('Porovnajte počet a podiel ľudí, objem a šírku údajov, trvanie aj územný rozsah spracúvania.')],
    matching: [phrase('Spájate údaje zo samostatných zdrojov nad rámec očakávaní ľudí?'),
      phrase('Napríklad porovnávate údaje zo služieb s rôznym účelom alebo od rôznych prevádzkovateľov.')],
    vulnerable: [phrase('Týka sa spracúvanie ľudí v zraniteľnom postavení?'),
      phrase('Zvážte, kto má slabšiu možnosť brániť svoje práva. Môže ísť o deti, zamestnancov alebo pacientov.')],
    innovation: [phrase('Používate nové riešenie alebo známu technológiu novým spôsobom?'),
      phrase('Opíšte novú technológiu alebo zmenu organizácie práce a jej možné následky pre ľudí.')],
    access: [phrase('Môže spracúvanie brániť uplatneniu práva, využitiu služby alebo uzavretiu zmluvy?'),
      phrase('Napríklad výsledok kontroly rozhoduje o tom, či človek vôbec dostane ponuku.')]
  };
});

// GDPR Art. 35(1), (3)(a)–(c), (10) and the scope of any earlier DPIA under K02.
// The Art. 35(10) case is distinct from reusing a provider's or an earlier assessment.
let legal;
bindLabels(() => {
  legal = {
    high: [phrase('Hrozí ľuďom pravdepodobne vysoké riziko pre ich práva a slobody?'),
      phrase('Čl. 35 ods. 1. Zvážte povahu, rozsah, okolnosti a účely spracúvania. Zvážte aj nové technológie. Samotný odhad po plánovaných opatreniach nestačí.')],
    a: [phrase('Vychádzajú závažné rozhodnutia zo systematického a rozsiahleho hodnotenia ľudí pomocou automatizovaného spracúvania?'),
      phrase('Čl. 35 ods. 3 písm. a). Hodnotenie osobných aspektov stojí na automatizovanom spracúvaní vrátane možného profilovania. Rozhodnutia majú právny alebo podobne závažný účinok. Posúďte aj prípady, keď rozhoduje človek.')],
    b: [phrase('Spracúvate vo veľkom rozsahu údaje podľa článku 9 ods. 1 alebo článku 10 GDPR?'),
      phrase('Čl. 35 ods. 3 písm. b). Napríklad rozsiahle spracúvanie údajov o zdraví alebo údajov o uznaní viny za trestné činy a priestupky.')],
    c: [phrase('Sledujete verejne prístupné miesta systematicky a vo veľkom rozsahu?'),
      phrase('Čl. 35 ods. 3 písm. c). Posúďte prístupnosť miesta verejnosti, plánovitosť monitorovania a jeho rozsah.')],
    law: [phrase('Upravuje právny predpis konkrétne toto spracúvanie pri plnení právnej povinnosti alebo verejnej úlohy?'),
      phrase('Čl. 35 ods. 10. Uveďte, či ide o čl. 6 ods. 1 písm. c) alebo e) vrátane výkonu verejnej moci. Doložte aj ustanovenie práva EÚ alebo príslušného členského štátu upravujúce túto operáciu.')],
    prior: [phrase('Pokrýva toto nasadenie DPIA vykonaná pri prijatí daného právneho základu?'),
      phrase('Čl. 35 ods. 10. Doložte dokument a rozsah DPIA v rámci všeobecného posúdenia vplyvu pri prijatí právneho základu. Porovnajte konkrétne operácie.')],
    extra: [phrase('Vyžaduje príslušný štát aj tak vlastnú DPIA pred začatím spracúvania?'),
      phrase('Čl. 35 ods. 10. V každom relevantnom štáte overte prípadnú požiadavku. Ak ju vylučujete, uveďte aj zdroj.')],
    previous: [phrase('Použijete skoršiu, spoločnú alebo dodávateľskú DPIA?'),
      t.locale==='en'?'Article 35(1) and (11). Compare operations, high risks, storage and recipients. Explain what applies, what has changed and what needs re-assessment.':'Čl. 35 ods. 1 a 11. Porovnajte operácie, vysoké riziká, uchovávanie a príjemcov. Uveďte, čo platí, čo sa zmenilo a čo treba znovu posúdiť.']
  };
});

let answers;
bindLabels(() => {
  answers = {'': phrase('Vyberte odpoveď'), yes:phrase('Áno'), no:phrase('Nie'), open:phrase('Preverujeme')};
});
let lists;
bindLabels(() => {
  lists = {...answers, absent:phrase('Overili sme, že zoznam nie je zverejnený')};
});
let outcomes;
bindLabels(() => {
  outcomes = {
    '': phrase('Vyberte záver'),
    required:phrase('DPIA je povinná'),
    voluntary:phrase('DPIA vykonáme dobrovoľne'),
    unnecessary:phrase('DPIA nie je potrebná'),
    exempt:phrase('Uplatníme výnimku podľa čl. 35 ods. 10 GDPR'),
    open:phrase('Potrebu DPIA ešte preverujeme')
  };
});
function dictionary(group, data, index, translate = t) {
  return Object.freeze(Object.fromEntries(Object.entries(data).map(([key, text]) => [
    key, translate('screening.' + group + '.' + (key || 'empty'), index == null ? text : text[index])
  ])));
}
export let criteriaLabels;
bindLabels(() => {
  criteriaLabels = dictionary('criteria',criteria,0);
});
export let criteriaHints;
bindLabels(() => {
  criteriaHints = dictionary('criterionHint',criteria,1);
});
export let legalLabels;
bindLabels(() => {
  legalLabels = dictionary('legal',legal,0);
});
export let legalHints;
bindLabels(() => {
  legalHints = dictionary('legalHint',legal,1);
});
export let answerLabels;
bindLabels(() => {
  answerLabels = dictionary('answer',answers);
});
export let listLabels;
bindLabels(() => {
  listLabels = dictionary('list',lists);
});
export let outcomeLabels;
bindLabels(() => {
  outcomeLabels = dictionary('outcome',outcomes);
});

const blank = () => ({answer:'',reason:'',source:''});
const rows = data => Object.fromEntries(Object.keys(data).map(key=>[key,blank()]));
export const freshCountry = () => ({
  country:'',authority:'',scope:'',required:'',excluded:'',source:'',date:'',reason:''
});
export const freshScreening = () => ({
  controller:'',operation:'',sector:'',criteria:rows(criteria),legal:rows(legal),countries:[],
  outcome:'',reason:'',author:'',date:'',dpo:'',owner:'',review:''
});

const present = value => Boolean(value?.trim());
const validDate = date => {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === date;
};

export function validateScreening(p, api) {
  const {keys, str, list, invalid}=api;
  if (!Object.hasOwn(p,'screening')) return;
  const s = p.screening;
  const checkChoice = (value, labels, path) => {
    str(value, path, 32);
    if (!Object.hasOwn(labels,value)) invalid(path);
  };
  const date = (value,path) => {
    str(value,path,10);
    if (value && !validDate(value)) invalid(path);
  };
  const template = freshScreening();
  keys(s,[...Object.keys(template),...['shared','recheck','zeroReviewed','platform'].filter(k=>Object.hasOwn(s,k))],'screening');
  if(Object.hasOwn(s,'platform') && !['yes','no','open'].includes(s.platform)) invalid('screening.platform');
  for (const [k,v] of Object.entries(template))
    if (typeof v === 'string') str(s[k],'screening.'+k);
  checkChoice(s.outcome,outcomes,'screening.outcome');
  date(s.date,'screening.date');
  for (const group of ['criteria','legal']) {
    const path = 'screening.' + group;
    keys(s[group],Object.keys(template[group]),path);
    for (const [k,row] of Object.entries(s[group])) {
      const rowPath = path + '.' + k;
      const allowed=Object.keys(blank());
      if(Object.hasOwn(row,'reviewReason'))allowed.push('reviewReason');
      const reviewed=group==='criteria' && Object.hasOwn(row,'scopeReview');
      if(reviewed)allowed.push('scopeReview');
      keys(row,allowed,rowPath);
      checkChoice(row.answer,answers,rowPath+'.answer');
      str(row.reason,rowPath+'.reason');
      str(row.source,rowPath+'.source');
      if(reviewed && (row.scopeReview!==true || !scopeCheck(p,k,'en') || !canConfirmScope(row)))
        invalid(rowPath+'.scopeReview');
      if (Object.hasOwn(row,'reviewReason') &&
          (!['yes','no','open'].includes(row.reviewReason) || !row.answer || !present(row.reason)))
        invalid(rowPath+'.reviewReason');
    }
  }
  if (Object.hasOwn(s,'zeroReviewed') && (s.zeroReviewed!==true || !allNegative(s)))
    invalid('screening.zeroReviewed');
  validateLinks(s,api);
  list(s.countries,'screening.countries',30);
  for (const [i,c] of s.countries.entries()) {
    const path = 'screening.countries.' + i;
    keys(c,Object.keys(freshCountry()),path);
    for (const k of Object.keys(c)) str(c[k],path+'.'+k);
    checkChoice(c.required,lists,path+'.required');
    checkChoice(c.excluded,lists,path+'.excluded');
    date(c.date,path+'.date');
  }
}

const unresolved = answer => !answer || answer === 'open';
const exceptionFollowUp = key => key === 'prior' || key === 'extra';
const hasEntry = row => Object.values(row).some(present);
const hasExceptionBranch = s => s.legal.law.answer === 'yes';
const applies = (s,key) => !exceptionFollowUp(key) || hasExceptionBranch(s);
const selected = (s, key) => s.legal[key].answer === 'yes';
const legacyExclusion = p => p.fields?.F09?.status === 'na' || p.worksheets?.k02?.status === 'na';
const reviewTasks = p => (p.guide?.tasks || []).filter(task=>task.field==='F09' && !task.done);

// Placeholder checks protect completeness only. Free text never establishes
// that a condition applies or a country, authority or list was checked.
export function screenIssues(p, translate = t) {
  const s = effectiveScreening(p.screening,translate.locale,p);
  if (!s) return [];
  const issues = [];
  if(profileGap(p,translate.locale))issues.push({step:1,message:profileGap(p,translate.locale)});
  function flag(step, key, fallback, args) {
    issues.push({step, message:translate('screening.issue.' + key, fallback, args)});
  }
  if (!present(s.controller)) flag(1,'controller',phrase('Doplňte prevádzkovateľa.'));
  if (!present(s.operation)) flag(1,'operation',phrase('Opíšte operáciu, účel a ľudí, ktorých sa týka.'));
  if (!present(s.sector)) flag(1,'sector',phrase('Uveďte odvetvie a prípadné osobitné pravidlá.'));

  function checkRows(group, labels, step) {
    for (const [key,label] of Object.entries(labels)) {
      const row = s[group][key];
      if(group==='criteria') {
        const scope=scopeIssue(p,key,row,translate.locale);
        if(scope)issues.push(scope);
      }
      if (group === 'legal' && !applies(s,key)) {
        if (hasEntry(row)) flag(step,'inactive',phrase('Skontrolujte ponechanú odpoveď k výnimke. {label}'), {label});
        continue;
      }
      if (unresolved(row.answer)) {
        flag(step, 'unresolved', phrase('Treba preveriť odpoveď. {label}'), {label});
      } else if (!present(row.reason)) {
        flag(step,'explain',phrase('Doplňte dôvod odpovede. {label}'), {label});
      } else if (row.reviewReason) {
        issues.push({step,message:(translate.locale==='en'?'The answer changed. Review the earlier reason. ':
          'Odpoveď sa zmenila. Skontrolujte skorší dôvod. ')+label});
      } else if (genericReason(row.reason)) {
        issues.push({step,message:(translate.locale==='en'?'Explain why in this particular case. ':
          'Doplňte konkrétny dôvod pre tento prípad. ')+label});
      } else if (group==='legal' && !present(row.source) &&
          ((['law','prior','previous'].includes(key) && row.answer==='yes') || (key==='extra' && row.answer==='no'))) {
        flag(step,'source',phrase('Doplňte zdroj alebo označenie podkladu. {label}'), {label});
      }
    }
  }
  checkRows('criteria', translate === t ? criteriaLabels : dictionary('criteria',criteria,0,translate), 2);
  checkRows('legal', translate === t ? legalLabels : dictionary('legal',legal,0,translate), 3);
  const conflict=adviceConflict(s,translate.locale);
  if (conflict) issues.push({step:3,message:conflict});
  if(s.platform==='open') issues.push({step:4,message:platformCheck(translate.locale)});
  if(s.platform==='yes' && s.legal.high.answer==='no')issues.push({step:3,message:translate.locale==='en'?
    'Review the negative answer about high risk against the confirmed platform work under Article 8 of Directive (EU) 2024/2831.':
    'Preverte zápornú odpoveď o vysokom riziku vzhľadom na potvrdenú platformovú prácu podľa čl. 8 smernice (EÚ) 2024/2831.'});
  if (!s.countries.length) flag(4,'country',phrase('Pridajte príslušný štát a overte zoznamy dozorného orgánu.'));
  for (const [i,c] of s.countries.entries()) {
    const place = c.country.trim() || translate('screening.country',phrase('Štát č. {n}'),{n:i+1});
    if (unresolved(c.required)) flag(4,'required',phrase('{place} · Preverte zoznam povinných posúdení podľa čl. 35 ods. 4.'),{place});
    if (unresolved(c.excluded)) flag(4,'excluded',phrase('{place} · Preverte aj prípadný zoznam podľa čl. 35 ods. 5.'),{place});
    if (![c.country,c.authority,c.scope].every(present))
      flag(4,'scope',phrase('{place} · Uveďte štát, príslušný orgán a rozsah spracúvania.'),{place});
    if (!present(c.source) || !validDate(c.date))
      flag(4,'countrySource',phrase('{place} · Doplňte zdroj a dátum kontroly zoznamov.'),{place});
    else if (genericSource(c.source)) issues.push({step:4,message:place+' · '+(translate.locale==='en'?
      'Identify the official list and relevant entry or where you checked for the list. “Internet” alone is too vague.':
      'Uveďte oficiálny zoznam a jeho konkrétny bod alebo kde ste dostupnosť zoznamu preverili. Samotné „internet“ nestačí.')});
    if (!present(c.reason)) flag(4,'listReason',phrase('{place} · Doplňte dôvody a konkrétne podmienky oboch zoznamov.'),{place});
    if (c.required === 'yes' && c.excluded === 'yes')
      flag(4,'listConflict',phrase('{place} · Operácia je označená na oboch zoznamoch. Porovnajte ich podmienky a odlíšte jednotlivé operácie.'),{place});
  }
  if (s.recheck) issues.push({step:5,message:translate.locale==='en'
    ?'The underlying answers changed. Review the recorded conclusion again.'
    :'Podklady sa zmenili. Znovu skontrolujte zaznamenaný záver.'});
  if (allNegative(s) && !s.zeroReviewed) issues.push({step:5,message:translate.locale==='en'?
    'Check the nine negative answers against the description and confirm your review.':
    'Porovnajte všetkých deväť záporných odpovedí s opisom a potvrďte kontrolu.'});
  if (unresolved(s.outcome)) flag(5,'outcome',phrase('Záver o potrebe DPIA zostáva otvorený.'));
  if (!present(s.reason)) flag(5,'reason',phrase('Odôvodnite záver vzhľadom na konkrétne spracúvanie.'));
  if (!present(s.author) || !validDate(s.date)) flag(5,'author',phrase('Uveďte autora a dátum posúdenia.'));
  if (!present(s.dpo)) flag(5,'dpo',phrase('Zaznamenajte radu zodpovednej osoby alebo vysvetlite, prečo nie je k dispozícii.'));
  if (!present(s.owner)) flag(5,'owner',phrase('Kto zodpovedá za rozhodnutie?'));
  if (!present(s.review)) flag(5,'review',phrase('Uveďte, kedy záver opäť preveríte.'));
  if (legacyExclusion(p))
    flag(5,'excludedRecord',phrase('V odbornom prehľade zostala potreba DPIA označená ako vylúčená. Preverte aj dôvod vylúčenia.'));
  if (reviewTasks(p).length)
    flag(5,'task',phrase('K potrebe DPIA zostáva otvorená úloha v časti Na overenie.'));

  if (s.outcome === 'exempt' && !(hasExceptionBranch(s) && selected(s,'prior') && s.legal.extra.answer === 'no'))
    flag(5,'exception',phrase('Pre zvolenú výnimku podľa čl. 35 ods. 10 chýba potvrdenie všetkých súčasne požadovaných podmienok.'));
  if (['unnecessary','voluntary'].includes(s.outcome) &&
      (s.platform==='yes' || ['high','a','b','c'].some(key=>selected(s,key)) || s.countries.some(c=>c.required === 'yes') || ['law','prior','extra'].every(key=>selected(s,key))))
    flag(5,'conflict',phrase('Záver sa rozchádza s uvedeným vysokým rizikom alebo prípadom povinnej DPIA. Preverte rozsah a prípadnú výnimku.'));
  // Lead with the unresolved difference so the first edit link points to it.
  return issues.sort((a,b)=>Number(!!b.guideField)-Number(!!a.guideField));
}

let legalRefs;
bindLabels(() => {
  legalRefs = {
    high:phrase('35 ods. 1'), a:phrase('35 ods. 3 písm. a)'), b:phrase('35 ods. 3 písm. b)'), c:phrase('35 ods. 3 písm. c)'),
    law:phrase('35 ods. 10'), prior:phrase('35 ods. 10'), extra:phrase('35 ods. 10'), previous:phrase('35 ods. 1 a 11')
  };
});
const line = (label,value) => present(value) ? label + ' · ' + value.trim() : '';
const join = (...parts) => parts.filter(Boolean).join('\n');
const missing = translate => translate('screening.missing',phrase('na doplnenie'));
const valueOf = (choices,key,translate) => key ? choices[key] : missing(translate);
function context(s,translate) {
  return join(
    line(translate('screening.controller',phrase('Prevádzkovateľ')),s.controller),
    line(translate('screening.operation',phrase('Posudzovaná operácia')),s.operation),
    line(translate('screening.sector',phrase('Odvetvie a pravidlá')),s.sector),
    platformRecord(s,translate.locale),
    s.platform==='yes' && platformDuties(s,translate.locale)
  );
}
function conclusion(s, translate, issues) {
  const options = dictionary('outcome',outcomes,null,translate);
  const review=s.outcome && s.outcome!=='open' && (s.recheck || issues.some(item=>item.guideField));
  return join(
    line(review ? (translate.locale==='en'?'Review needed · previous controller conclusion':'Na preverenie · skorší záver prevádzkovateľa') :
      translate('screening.outcomeLabel',phrase('Záver prevádzkovateľa')),valueOf(options,s.outcome,translate)),
    line(translate('screening.reason',phrase('Odôvodnenie')),s.reason),
    line(translate('screening.dpo',phrase('Rada zodpovednej osoby alebo vysvetlenie')),s.dpo),
    line(translate('screening.author',phrase('Vypracoval')),s.author),
    line(translate('screening.date',phrase('Dátum posúdenia')),calendarDate(s.date,translate)),
    line(translate('screening.owner',phrase('Za rozhodnutie zodpovedá')),s.owner),
    line(translate('screening.review',phrase('Nové preverenie')),s.review)
  );
}
function decisionRows(s,group,translate) {
  const labels = group==='legal' ? dictionary('legal',legal,0,translate) : dictionary('criteria',criteria,0,translate);
  const options = dictionary('answer',answers,null,translate);
  const result = {};
  for (const [index,key] of Object.keys(labels).entries()) {
    const row = s[group][key];
    const inactive = group === 'legal' && !applies(s,key);
    if (inactive && !hasEntry(row)) continue;
    const cite = group === 'legal' ? phrase('Čl. ')+legalRefs[key] : String(index+1);
    result[key] = [
      cite, labels[key], valueOf(options,row.answer,translate), row.reason.trim(),
      row.reviewReason && (translate.locale==='en'?'Reason from an earlier answer. Review pending.':'Dôvod zo skoršej odpovede čaká na kontrolu.'),
      line(translate('screening.source',phrase('Zdroj')),row.source),
      row.scopeReview && (translate.locale==='en'?'Reviewer confirmed the negative answer against the scope and evidence.':
        'Používateľ potvrdil zápornú odpoveď po porovnaní s rozsahom a podkladmi.'),
      inactive && translate('screening.inactive',phrase('Odpoveď mimo aktuálneho postupu treba preveriť.'))
    ].filter(Boolean).join(' · ');
  }
  return result;
}
function countryRows(s,translate) {
  const labels = dictionary('list',lists,null,translate);
  return s.countries.map((c,i) => join(
    [c.country.trim() || translate('screening.country',phrase('Štát č. {n}'),{n:i+1}), c.authority.trim(), c.scope.trim()].filter(Boolean).join(' · '),
    line(translate('screening.must',phrase('Zoznam povinných posúdení podľa čl. 35 ods. 4')),valueOf(labels,c.required,translate)),
    line(translate('screening.excluded',phrase('Zoznam bez povinnosti podľa čl. 35 ods. 5')),valueOf(labels,c.excluded,translate)),
    line(translate('screening.effect',phrase('Podmienky a ich uplatnenie')),c.reason),
    line(translate('screening.source',phrase('Zdroj')),c.source),
    line(translate('screening.checked',phrase('Overené dňa')),calendarDate(c.date,translate))
  ));
}

// Derive K02 on read. Do not copy answers into, or overwrite, manually recorded evidence.
// The proposal is computed in the chosen language and never stored as an answer.
export function guidanceFor(p,translate=t,gaps=screenIssues(p,translate)) {
  return screenAdvice(effectiveScreening(p.screening,translate.locale,p),translate.locale,gaps);
}

function adviceText(p,translate,issues=screenIssues(p,translate),includeScope=false) {
  const advice=guidanceFor(p,translate,issues);
  return join((translate.locale==='en'?'AgentDPIA guidance':'Odporúčanie AgentDPIA')+' · '+advice.title,
    screeningLimit(translate.locale), descriptionHint(p.screening,translate.locale,advice.checks), zeroStatus(p.screening,translate.locale),
    ...(includeScope?issues.filter(issue=>issue.scopeKey).map(issue=>issue.message):[]));
}

function zeroStatus(s,locale) {
  if (!allNegative(s)) return '';
  if (!s.zeroReviewed) return locale==='en'?'Review of the nine negative answers is pending.':
    'Kontrola deviatich záporných odpovedí čaká na potvrdenie.';
  return locale==='en'?'The reviewer confirmed checking all nine negative answers against the description.':
    'Používateľ potvrdil kontrolu všetkých deviatich záporných odpovedí podľa opisu.';
}

export function screenPrompts(p, translate = t) {
  const s = effectiveScreening(p.screening,translate.locale,p);
  if (!s) return {v0:'',v1:'',v2:'',v3:'',v4:'',v5:'',v6:'',v7:''};
  const law = decisionRows(s,'legal',translate);
  const issues=screenIssues(p,translate);
  return {
    v0:join(context(s,translate), ...s.countries.map(c=>[c.country,c.authority,c.source,calendarDate(c.date,translate)].filter(present).join(' · '))),
    v1:law.high,
    v2:join(law.a,law.b,law.c),
    v3:countryRows(s,translate).join('\n\n'),
    v4:join(law.law,law.prior,law.extra),
    v5:join(...Object.values(decisionRows(s,'criteria',translate))),
    v6:law.previous,
    v7:join(conclusion(s,translate,issues),adviceText(p,translate,issues,true))
  };
}

let criterionNames;
bindLabels(() => {
  criterionNames = {
    scoring:phrase('hodnotenie ľudí'), decision:phrase('významné automatizované rozhodovanie'),
    monitoring:phrase('systematické sledovanie'), sensitive:phrase('citlivé alebo veľmi osobné údaje'),
    scale:phrase('veľký rozsah'), matching:phrase('spájanie údajov'), vulnerable:phrase('zraniteľné osoby'),
    innovation:phrase('inovatívne použitie'), access:phrase('prekážka pri výkone práva, službe alebo zmluve')
  };
});

export function screenText(p, translate = t) {
  const s = p.screening;
  if (!s) return '';
  const issues = screenIssues(p,translate);
  const names = dictionary('criterionName',criterionNames,null,translate);
  const noted = Object.keys(criteria).filter(k=>s.criteria[k].answer==='yes').map(k=>names[k]);
  const articles = ['high','a','b','c'].filter(k=>selected(s,k)).map(k=>legalRefs[k]);
  const choices = dictionary('list',lists,null,translate);
  const states = s.countries.map((c,i) => {
    const label = c.country.trim() || translate('screening.country',phrase('Štát č. {n}'),{n:i+1});
    return [label,
      (unresolved(c.required) || unresolved(c.excluded)) && translate('screening.countryOpen',phrase('zoznamy ešte preverujeme')),
      c.authority.trim(), phrase('čl. 35 ods. 4 – ')+valueOf(choices,c.required,translate),
      phrase('čl. 35 ods. 5 – ')+valueOf(choices,c.excluded,translate),calendarDate(c.date,translate)
    ].filter(Boolean).join(' · ');
  });
  return join(context(s,translate),conclusion(s,translate,issues),adviceText(p,translate,issues),
    line(translate('screening.positive',phrase('Označené kritériá WP248')),noted.join(', ')),
    line(translate('screening.articles',phrase('Kladné odpovede podľa článku 35 ods. 1 a 3')),articles.join(', ')),
    ...states,
    issues.length && translate('screening.incomplete',phrase('Rozpracované. Otvorené body · {count}'),{count:issues.length}),
    ...issues.map(issue=>issue.message));
}

// A short, separate export. No other purposes, risk records or internal evidence are
// implicitly copied. The only active links are fixed references from the source register.
export function screenReport(p,schema,esc) {
  const s = p.screening;
  if (!s) throw new Error(phrase('Najprv otvorte posúdenie potreby DPIA.'));
  const issues = screenIssues(p,tr);
  const blocks = [];
  const heading = (key,title) => blocks.push('## ' + tr('screening.report.'+key,title));
  const plain = value => {
    if (!present(value)) return;
    blocks.push(esc(value.trim())
      .replace(/(https?|ftp):\/\//gi, '$1&#58;//')
      .replace(/www\./gi, v=>v.slice(0,3)+'&#46;')
      .replaceAll('@','&#64;')
      .replaceAll('\n','  \n'));
  };
  blocks.push('# '+tr('screening.report.title',phrase('Posúdenie potreby DPIA')));
  plain(p.name);
  blocks.push('**' + (issues.length ?
    tr('screening.report.open',phrase('Rozpracované. Otvorené body · {count}'),{count:issues.length}) :
    tr('screening.report.filled',phrase('Záznam je vyplnený. Záver podlieha odbornej kontrole.'))) + '**');
  if(s.recheck) blocks.push(tr.locale==='en'?'**Sources have changed. Reassess the recorded conclusion against the current operation before relying on it.**':
    '**Podklady sa zmenili. Pred použitím záveru znovu posúďte, či zodpovedá aktuálnemu postupu.**');
  plain(tr('screening.report.limit',phrase('Tento záznam zachytáva odôvodnenie potreby DPIA. Nenahrádza úplnú DPIA ani rozhodnutie o spustení spracúvania.')));
  plain(context(s,tr));
  if(issues.some(issue=>issue.scopeKey))plain(tr.locale==='en'?
    'Review pending · Negative answers conflict with the selected scope or lack a supporting explanation. Do not rely on the recorded conclusion yet.':
    'Treba preveriť · Záporné odpovede sa rozchádzajú s rozsahom alebo chýba ich doložené vysvetlenie. Na zaznamenaný záver sa zatiaľ nespoliehajte.');
  const advice=guidanceFor(p,tr,issues);
  const en=tr.locale==='en';
  blocks.push('## '+(en?'AgentDPIA guidance':'Odporúčanie AgentDPIA'));
  plain(advice.title);
  plain(screeningLimit(tr.locale));
  plain(descriptionHint(s,tr.locale,advice.checks));
  plain(zeroStatus(s,tr.locale));
  plain(advice.summary);
  if(advice.reasons.length) plain(advice.reasons.map(r=>'• '+r).join('\n'));
  if(advice.checks.length) {
    plain(en?'Check before deciding':'Čo ešte preveriť');
    plain(advice.checks.map(r=>'• '+r.text).join('\n'));
  }
  plain(advice.next);
  plain(advice.warning);
  plain(en?'Based on your selections under GDPR Article 35 and WP248 rev.01, III.B.a. The controller records a separate conclusion.'
    :'Vychádza z vašich volieb podľa čl. 35 GDPR a WP248 rev.01, časť III.B.a. Prevádzkovateľ zaznamená vlastný záver samostatne.');
  heading('conclusion',phrase('Záver a zodpovednosť'));
  plain(conclusion(s,tr,issues));
  if (issues.length) {
    heading('gaps',phrase('Čo zostáva otvorené'));
    for (const step of new Set(issues.map(i=>i.step))) {
      plain(join(...issues.filter(i=>i.step===step).map(i=>'• '+i.message)));
    }
    for (const task of reviewTasks(p)) plain([task.question,task.owner,calendarDate(task.due,tr)].filter(present).join(' · '));
  }
  heading('criteria',phrase('Deväť kritérií podľa WP248 rev.01'));
  plain(tr('screening.report.noThreshold',phrase('Hodnotí sa súvislosť kritérií s konkrétnou operáciou. Samotný počet neurčuje výsledok.')));
  for (const row of Object.values(decisionRows(s,'criteria',tr))) plain(row);
  heading('legal',phrase('Článok 35 GDPR a využitie skorších posúdení'));
  for (const row of Object.values(decisionRows(effectiveScreening(s,tr.locale,p),'legal',tr))) plain(row);
  heading('countries',phrase('Zoznamy príslušných dozorných orgánov'));
  if (!s.countries.length) plain(tr('screening.report.noCountry',phrase('Príslušný štát zatiaľ chýba.')));
  for (const country of countryRows(s,tr)) plain(country);

  const f = schema.fields.find(item=>item.id==='F09');
  const w = schema.worksheets.find(sheet=>sheet.id==='k02');
  const legacy = [];
  for (const [item,record] of [[f,p.fields?.F09],[w,p.worksheets?.k02]]) {
    if (!record) continue;
    const rows = [
      ...(record.choices || []).map(k=>item.options.find(option=>option.id===k)?.label),
      ...Object.entries(record.prompts || {}).map(([k,value])=>line(item.prompts.find(prompt=>prompt.id===k)?.label,value)),
      line(tr('screening.report.addition',phrase('Doplnenie')),record.text),
      line(tr('screening.report.reason',phrase('Dôvod')),record.reason),
      line(tr('screening.report.evidence',phrase('Podklady')),record.refs)
    ].filter(Boolean);
    if (rows.length || record.status==='na')
      legacy.push(join(item.id.toUpperCase()+' · '+answerStates[record.status],...rows));
  }
  if (legacy.length) {
    heading('legacy',phrase('Samostatné doplnenia z odborného prehľadu'));
    for (const record of legacy) plain(record);
  }
  heading('sources',phrase('Metodika a zdroje'));
  plain(tr('screening.report.sourceVersion',phrase('Metodika AgentDPIA {version} · stav podkladov {date}'),{
    version:schema.methodology,date:schema.legalSourceStatus
  }));
  blocks.push(phrase('Otázky, príklady a kontroly sú autorskou adaptáciou. ') +
    '[F09](' + materialRoot()+f.source+') · [K02](' + materialRoot()+w.source+') · ' +
    phrase('[Register zdrojov](podklady/dpia-agenticka-ai/04-register-zdrojov.md)'));
  blocks.push(phrase('[GDPR](https://eur-lex.europa.eu/eli/reg/2016/679) · čl. 35 ods. 1 až 6, 10 a 11. ')+
    phrase('Pri výnimke tiež čl. 6 ods. 1 písm. c) a e).'));
  if(criminalHint(s,tr.locale,true)){
    for (const source of legalLinks(tr.locale).filter(x=>['ART10','OFFENCES'].includes(x.id)))
      blocks.push('['+source.label+']('+source.url+')');
  }
  if(s.platform ? s.platform!=='no' : platformCue(s)){
    for (const source of legalLinks(tr.locale).filter(x=>x.id==='PLATFORM'||(x.id==='SK262'&&hasSlovakia(p))))
      blocks.push('['+source.label+']('+source.url+')');
  }
  if(issues.some(issue=>issue.scopeKey) || Object.values(s.criteria).some(row=>row.scopeReview))
    plain(en?'Scope checks are editorial prompts based on WP248 rev.01, III.B.a and GDPR Arts. 4(14), 9 and 35. A selected type alone does not determine the need for a DPIA.':
      'Kontroly rozsahu sú autorské pomôcky podľa WP248 rev.01, III.B.a a čl. 4 bodu 14, čl. 9 a 35 GDPR. Samotný výber typu neurčuje povinnosť vykonať DPIA.');
  blocks.push(phrase('[WP248 rev.01](https://ec.europa.eu/newsroom/article29/items/611236/en/) · III.A až III.C, s. 7–14. ')+
    phrase('Kritériá sú v časti III.B.a na s. 9–11 anglickej verzie.'));
  blocks.push(phrase('[Šablóna a vysvetľujúci dokument EDPB](https://www.edpb.europa.eu/public-consultations/template-for-data-protection-impact-assessment_en) ')+
    phrase('· konzultačná verzia 1.0, položka DT014 v tabuľke 6, riadok 4, bunky 1–2. Vysvetlenia v odsekoch 8 a 37.'));
  return blocks.join('\n\n')+'\n';
}
