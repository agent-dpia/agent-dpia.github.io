// Canonical screening answers for the short record, F09 and the K02 worksheet.
// These labels and consistency checks are editorial aids. They never decide for the controller.
import {t, tr} from './i18n.js';
import {answerStates} from './definitions.js';

// WP248 rev.01, III.B.a, pp. 9–11. Keep order and keys stable across languages.
const criteria = {
  scoring: ['Hodnotíte ľudí alebo im prideľujete skóre?',
    'Napríklad predpovedáte spoľahlivosť zákazníka alebo hodnotíte výkon pracovníka.'],
  decision: ['Ovplyvní automatizované rozhodovanie významne život alebo práva človeka?',
    'Zvážte právne účinky a podobne závažné následky. Príkladom je zamietnutie prístupu k službe.'],
  monitoring: ['Sledujete ľudí systematicky?',
    'Môže ísť o plánované pozorovanie na pracovisku, vo verejnom priestore alebo na internete.'],
  sensitive: ['Používate citlivé alebo veľmi osobné údaje?',
    'Zvážte aj obsah súkromných správ, podrobné údaje o polohe či finančné údaje popri údajoch podľa článkov 9 a 10 GDPR.'],
  scale: ['Spracúvate údaje vo veľkom rozsahu?',
    'Porovnajte počet a podiel ľudí, objem a šírku údajov, trvanie aj územný rozsah spracúvania.'],
  matching: ['Spájate údaje zo samostatných zdrojov nad rámec očakávaní ľudí?',
    'Napríklad porovnávate údaje zo služieb s rôznym účelom alebo od rôznych prevádzkovateľov.'],
  vulnerable: ['Týka sa spracúvanie ľudí v zraniteľnom postavení?',
    'Zvážte, kto má slabšiu možnosť brániť svoje práva. Môže ísť o deti, zamestnancov alebo pacientov.'],
  innovation: ['Používate nové riešenie alebo známu technológiu novým spôsobom?',
    'Opíšte novú technológiu alebo zmenu organizácie práce a jej možné následky pre ľudí.'],
  access: ['Môže spracúvanie brániť uplatneniu práva, využitiu služby alebo uzavretiu zmluvy?',
    'Napríklad výsledok kontroly rozhoduje o tom, či človek vôbec dostane ponuku.']
};

// GDPR Art. 35(1), (3)(a)–(c), (10) and the scope of any earlier DPIA under K02.
// The Art. 35(10) case is distinct from reusing a provider's or an earlier assessment.
const legal = {
  high: ['Hrozí ľuďom pravdepodobne vysoké riziko pre ich práva a slobody?',
    'Čl. 35 ods. 1. Zvážte povahu, rozsah, okolnosti a účely spracúvania. Zvážte aj nové technológie. Samotný odhad po plánovaných opatreniach nestačí.'],
  a: ['Vychádzajú závažné rozhodnutia zo systematického a rozsiahleho hodnotenia ľudí pomocou automatizovaného spracúvania?',
    'Čl. 35 ods. 3 písm. a). Hodnotenie osobných aspektov stojí na automatizovanom spracúvaní vrátane možného profilovania. Rozhodnutia majú právny alebo podobne závažný účinok. Posúďte aj prípady, keď rozhoduje človek.'],
  b: ['Spracúvate vo veľkom rozsahu údaje podľa článku 9 ods. 1 alebo článku 10 GDPR?',
    'Čl. 35 ods. 3 písm. b). Napríklad rozsiahle spracúvanie údajov o zdraví alebo údajov o odsúdeniach a trestných činoch.'],
  c: ['Sledujete verejne prístupné miesta systematicky a vo veľkom rozsahu?',
    'Čl. 35 ods. 3 písm. c). Posúďte prístupnosť miesta verejnosti, plánovitosť monitorovania a jeho rozsah.'],
  law: ['Upravuje právny predpis konkrétne toto spracúvanie pri plnení právnej povinnosti alebo verejnej úlohy?',
    'Čl. 35 ods. 10. Uveďte, či ide o čl. 6 ods. 1 písm. c) alebo e) vrátane výkonu verejnej moci. Doložte aj ustanovenie práva EÚ alebo príslušného členského štátu upravujúce túto operáciu.'],
  prior: ['Pokrýva toto nasadenie DPIA vykonaná pri prijatí daného právneho základu?',
    'Čl. 35 ods. 10. Doložte dokument a rozsah DPIA v rámci všeobecného posúdenia vplyvu pri prijatí právneho základu. Porovnajte konkrétne operácie.'],
  extra: ['Vyžaduje príslušný štát aj tak vlastnú DPIA pred začatím spracúvania?',
    'Čl. 35 ods. 10. V každom relevantnom štáte overte prípadnú požiadavku. Ak ju vylučujete, uveďte aj zdroj.'],
  previous: ['Použijete skoršiu, spoločnú alebo dodávateľskú DPIA?',
    'Čl. 35 ods. 1 a 11. Porovnajte operácie, vysoké riziká, nástroje, pamäť a príjemcov. Uveďte, čo je použiteľné, čo sa zmenilo a čo treba posúdiť nanovo.']
};

const answers = {'': 'Vyberte odpoveď', yes:'Áno', no:'Nie', open:'Preverujeme'};
const lists = {...answers, absent:'Overili sme, že zoznam nie je zverejnený'};
const outcomes = {
  '': 'Vyberte záver',
  required:'DPIA je povinná',
  voluntary:'DPIA vykonáme dobrovoľne',
  unnecessary:'DPIA nie je potrebná',
  exempt:'Uplatníme výnimku podľa čl. 35 ods. 10 GDPR',
  open:'Potrebu DPIA ešte preverujeme'
};
function dictionary(group, data, index, translate = t) {
  return Object.freeze(Object.fromEntries(Object.entries(data).map(([key, text]) => [
    key, translate('screening.' + group + '.' + (key || 'empty'), index == null ? text : text[index])
  ])));
}
export const criteriaLabels = dictionary('criteria',criteria,0);
export const criteriaHints = dictionary('criterionHint',criteria,1);
export const legalLabels = dictionary('legal',legal,0);
export const legalHints = dictionary('legalHint',legal,1);
export const answerLabels = dictionary('answer',answers);
export const listLabels = dictionary('list',lists);
export const outcomeLabels = dictionary('outcome',outcomes);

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

export function validateScreening(p, {keys, str, list, invalid}) {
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
  keys(s,Object.keys(template),'screening');
  for (const [k,v] of Object.entries(template))
    if (typeof v === 'string') str(s[k],'screening.'+k);
  checkChoice(s.outcome,outcomes,'screening.outcome');
  date(s.date,'screening.date');
  for (const group of ['criteria','legal']) {
    const path = 'screening.' + group;
    keys(s[group],Object.keys(template[group]),path);
    for (const [k,row] of Object.entries(s[group])) {
      const rowPath = path + '.' + k;
      keys(row,Object.keys(blank()),rowPath);
      checkChoice(row.answer,answers,rowPath+'.answer');
      str(row.reason,rowPath+'.reason');
      str(row.source,rowPath+'.source');
    }
  }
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

// Only compare explicit selections. A free-text explanation is never parsed as evidence
// that a condition applies, or that a country, supervisory authority or list was checked.
export function screenIssues(p, translate = t) {
  const s = p.screening;
  if (!s) return [];
  const issues = [];
  function flag(step, key, fallback, args) {
    issues.push({step, message:translate('screening.issue.' + key, fallback, args)});
  }
  if (!present(s.controller)) flag(1,'controller','Doplňte prevádzkovateľa.');
  if (!present(s.operation)) flag(1,'operation','Opíšte operáciu, účel a ľudí, ktorých sa týka.');
  if (!present(s.sector)) flag(1,'sector','Uveďte odvetvie a prípadné osobitné pravidlá.');

  function checkRows(group, labels, step) {
    for (const [key,label] of Object.entries(labels)) {
      const row = s[group][key];
      if (group === 'legal' && !applies(s,key)) {
        if (hasEntry(row)) flag(step,'inactive','Skontrolujte ponechanú odpoveď k výnimke. {label}', {label});
        continue;
      }
      if (unresolved(row.answer)) {
        flag(step, 'unresolved', 'Treba preveriť odpoveď. {label}', {label});
      } else if (!present(row.reason)) {
        flag(step,'explain','Doplňte dôvod odpovede. {label}', {label});
      } else if (group==='legal' && !present(row.source) &&
          ((['law','prior','previous'].includes(key) && row.answer==='yes') || (key==='extra' && row.answer==='no'))) {
        flag(step,'source','Doplňte zdroj alebo označenie podkladu. {label}', {label});
      }
    }
  }
  checkRows('criteria', translate === t ? criteriaLabels : dictionary('criteria',criteria,0,translate), 2);
  checkRows('legal', translate === t ? legalLabels : dictionary('legal',legal,0,translate), 3);
  if (!s.countries.length) flag(4,'country','Pridajte príslušný štát a overte zoznamy dozorného orgánu.');
  for (const [i,c] of s.countries.entries()) {
    const place = c.country.trim() || translate('screening.country','Štát č. {n}',{n:i+1});
    if (unresolved(c.required)) flag(4,'required','{place} · Preverte zoznam povinných posúdení podľa čl. 35 ods. 4.',{place});
    if (unresolved(c.excluded)) flag(4,'excluded','{place} · Preverte aj prípadný zoznam podľa čl. 35 ods. 5.',{place});
    if (![c.country,c.authority,c.scope].every(present))
      flag(4,'scope','{place} · Uveďte štát, príslušný orgán a rozsah spracúvania.',{place});
    if (!present(c.source) || !validDate(c.date))
      flag(4,'countrySource','{place} · Doplňte zdroj a dátum kontroly zoznamov.',{place});
    if (!present(c.reason)) flag(4,'listReason','{place} · Doplňte dôvody a konkrétne podmienky oboch zoznamov.',{place});
    if (c.required === 'yes' && c.excluded === 'yes')
      flag(4,'listConflict','{place} · Operácia je označená na oboch zoznamoch. Porovnajte ich podmienky a odlíšte jednotlivé operácie.',{place});
  }
  if (unresolved(s.outcome)) flag(5,'outcome','Záver o potrebe DPIA zostáva otvorený.');
  if (!present(s.reason)) flag(5,'reason','Odôvodnite záver vzhľadom na konkrétne spracúvanie.');
  if (!present(s.author) || !validDate(s.date)) flag(5,'author','Uveďte autora a dátum posúdenia.');
  if (!present(s.dpo)) flag(5,'dpo','Zaznamenajte radu zodpovednej osoby alebo vysvetlite, prečo nie je k dispozícii.');
  if (!present(s.owner)) flag(5,'owner','Kto zodpovedá za rozhodnutie?');
  if (!present(s.review)) flag(5,'review','Uveďte, kedy záver opäť preveríte.');
  if (legacyExclusion(p))
    flag(5,'excludedRecord','V odbornom prehľade zostala potreba DPIA označená ako vylúčená. Preverte aj dôvod vylúčenia.');
  if (reviewTasks(p).length)
    flag(5,'task','K potrebe DPIA zostáva otvorená úloha v časti Na overenie.');

  if (s.outcome === 'exempt' && !(hasExceptionBranch(s) && selected(s,'prior') && s.legal.extra.answer === 'no'))
    flag(5,'exception','Pre zvolenú výnimku podľa čl. 35 ods. 10 chýba potvrdenie všetkých súčasne požadovaných podmienok.');
  if (['unnecessary','voluntary'].includes(s.outcome) &&
      (['high','a','b','c'].some(key=>selected(s,key)) || s.countries.some(c=>c.required === 'yes')))
    flag(5,'conflict','Záver sa rozchádza s uvedeným vysokým rizikom alebo prípadom povinnej DPIA. Preverte rozsah a prípadnú výnimku.');
  return issues;
}

const legalRefs = {
  high:'35 ods. 1', a:'35 ods. 3 písm. a)', b:'35 ods. 3 písm. b)', c:'35 ods. 3 písm. c)',
  law:'35 ods. 10', prior:'35 ods. 10', extra:'35 ods. 10', previous:'35 ods. 1 a 11'
};
const line = (label,value) => present(value) ? label + ' · ' + value.trim() : '';
const join = (...parts) => parts.filter(Boolean).join('\n');
const missing = translate => translate('screening.missing','na doplnenie');
const valueOf = (choices,key,translate) => key ? choices[key] : missing(translate);
function context(s,translate) {
  return join(
    line(translate('screening.controller','Prevádzkovateľ'),s.controller),
    line(translate('screening.operation','Posudzovaná operácia'),s.operation),
    line(translate('screening.sector','Odvetvie a pravidlá'),s.sector)
  );
}
function conclusion(s, translate) {
  const options = dictionary('outcome',outcomes,null,translate);
  return join(
    line(translate('screening.outcomeLabel','Záver prevádzkovateľa'),valueOf(options,s.outcome,translate)),
    line(translate('screening.reason','Odôvodnenie'),s.reason),
    line(translate('screening.dpo','Rada zodpovednej osoby alebo vysvetlenie'),s.dpo),
    line(translate('screening.author','Vypracoval'),s.author),
    line(translate('screening.date','Dátum posúdenia'),s.date),
    line(translate('screening.owner','Za rozhodnutie zodpovedá'),s.owner),
    line(translate('screening.review','Nové preverenie'),s.review)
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
    const cite = group === 'legal' ? 'Čl. '+legalRefs[key] : String(index+1);
    result[key] = [
      cite, labels[key], valueOf(options,row.answer,translate), row.reason.trim(),
      line(translate('screening.source','Zdroj'),row.source),
      inactive && translate('screening.inactive','Odpoveď mimo aktuálneho postupu treba preveriť.')
    ].filter(Boolean).join(' · ');
  }
  return result;
}
function countryRows(s,translate) {
  const labels = dictionary('list',lists,null,translate);
  return s.countries.map((c,i) => join(
    [c.country.trim() || translate('screening.country','Štát č. {n}',{n:i+1}), c.authority.trim(), c.scope.trim()].filter(Boolean).join(' · '),
    line(translate('screening.must','Zoznam povinných posúdení podľa čl. 35 ods. 4'),valueOf(labels,c.required,translate)),
    line(translate('screening.excluded','Zoznam bez povinnosti podľa čl. 35 ods. 5'),valueOf(labels,c.excluded,translate)),
    line(translate('screening.effect','Podmienky a ich uplatnenie'),c.reason),
    line(translate('screening.source','Zdroj'),c.source),
    line(translate('screening.checked','Overené dňa'),c.date)
  ));
}

// Derive K02 on read. Do not copy answers into, or overwrite, manually recorded evidence.
export function screenPrompts(p, translate = tr) {
  const s = p.screening;
  if (!s) return {v0:'',v1:'',v2:'',v3:'',v4:'',v5:'',v6:'',v7:''};
  const law = decisionRows(s,'legal',translate);
  return {
    v0:join(context(s,translate), ...s.countries.map(c=>[c.country,c.authority,c.source,c.date].filter(present).join(' · '))),
    v1:law.high,
    v2:join(law.a,law.b,law.c),
    v3:countryRows(s,translate).join('\n\n'),
    v4:join(law.law,law.prior,law.extra),
    v5:join(...Object.values(decisionRows(s,'criteria',translate))),
    v6:law.previous,
    v7:conclusion(s,translate)
  };
}

const criterionNames = {
  scoring:'hodnotenie ľudí', decision:'významné automatizované rozhodovanie',
  monitoring:'systematické sledovanie', sensitive:'citlivé alebo veľmi osobné údaje',
  scale:'veľký rozsah', matching:'spájanie údajov', vulnerable:'zraniteľné osoby',
  innovation:'inovatívne použitie', access:'prekážka pri výkone práva, službe alebo zmluve'
};

export function screenText(p, translate = tr) {
  const s = p.screening;
  if (!s) return '';
  const issues = screenIssues(p,translate);
  const names = dictionary('criterionName',criterionNames,null,translate);
  const noted = Object.keys(criteria).filter(k=>s.criteria[k].answer==='yes').map(k=>names[k]);
  const articles = ['high','a','b','c'].filter(k=>selected(s,k)).map(k=>legalRefs[k]);
  const choices = dictionary('list',lists,null,translate);
  const states = s.countries.map((c,i) => {
    const label = c.country.trim() || translate('screening.country','Štát č. {n}',{n:i+1});
    return [label,
      (unresolved(c.required) || unresolved(c.excluded)) && translate('screening.countryOpen','zoznamy ešte preverujeme'),
      c.authority.trim(), 'čl. 35 ods. 4 – '+valueOf(choices,c.required,translate),
      'čl. 35 ods. 5 – '+valueOf(choices,c.excluded,translate),c.date
    ].filter(Boolean).join(' · ');
  });
  return join(context(s,translate),conclusion(s,translate),
    line(translate('screening.positive','Označené kritériá WP248'),noted.join(', ')),
    line(translate('screening.articles','Kladné odpovede podľa článku 35 ods. 1 a 3'),articles.join(', ')),
    ...states,
    issues.length && translate('screening.incomplete','Rozpracované. Otvorené body · {count}',{count:issues.length}),
    ...issues.map(issue=>issue.message));
}

// A short, separate export. No other purposes, risk records or internal evidence are
// implicitly copied. The only active links are fixed references from the source register.
export function screenReport(p,schema,esc) {
  const s = p.screening;
  if (!s) throw new Error('Najprv otvorte posúdenie potreby DPIA.');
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
  blocks.push('# '+tr('screening.report.title','Posúdenie potreby DPIA'));
  plain(p.name);
  blocks.push('**' + (issues.length ?
    tr('screening.report.open','Rozpracované. Otvorené body · {count}',{count:issues.length}) :
    tr('screening.report.filled','Záznam je vyplnený. Záver podlieha odbornej kontrole.')) + '**');
  plain(tr('screening.report.limit','Tento záznam zachytáva odôvodnenie potreby DPIA. Nenahrádza úplnú DPIA ani rozhodnutie o spustení spracúvania.'));
  plain(context(s,tr));
  heading('conclusion','Záver a zodpovednosť');
  plain(conclusion(s,tr));
  if (issues.length) {
    heading('gaps','Čo zostáva otvorené');
    for (const step of new Set(issues.map(i=>i.step))) {
      plain(join(...issues.filter(i=>i.step===step).map(i=>'• '+i.message)));
    }
    for (const task of reviewTasks(p)) plain([task.question,task.owner,task.due].filter(present).join(' · '));
  }
  heading('criteria','Deväť kritérií podľa WP248 rev.01');
  plain(tr('screening.report.noThreshold','Hodnotí sa súvislosť kritérií s konkrétnou operáciou. Samotný počet neurčuje výsledok.'));
  for (const row of Object.values(decisionRows(s,'criteria',tr))) plain(row);
  heading('legal','Článok 35 GDPR a využitie skorších posúdení');
  for (const row of Object.values(decisionRows(s,'legal',tr))) plain(row);
  heading('countries','Zoznamy príslušných dozorných orgánov');
  if (!s.countries.length) plain(tr('screening.report.noCountry','Príslušný štát zatiaľ chýba.'));
  for (const country of countryRows(s,tr)) plain(country);

  const f = schema.fields.find(item=>item.id==='F09');
  const w = schema.worksheets.find(sheet=>sheet.id==='k02');
  const legacy = [];
  for (const [item,record] of [[f,p.fields?.F09],[w,p.worksheets?.k02]]) {
    if (!record) continue;
    const rows = [
      ...(record.choices || []).map(k=>item.options.find(option=>option.id===k)?.label),
      ...Object.entries(record.prompts || {}).map(([k,value])=>line(item.prompts.find(prompt=>prompt.id===k)?.label,value)),
      line(tr('screening.report.addition','Doplnenie'),record.text),
      line(tr('screening.report.reason','Dôvod'),record.reason),
      line(tr('screening.report.evidence','Podklady'),record.refs)
    ].filter(Boolean);
    if (rows.length || record.status==='na')
      legacy.push(join(item.id.toUpperCase()+' · '+answerStates[record.status],...rows));
  }
  if (legacy.length) {
    heading('legacy','Samostatné doplnenia z odborného prehľadu');
    for (const record of legacy) plain(record);
  }
  heading('sources','Metodika a zdroje');
  plain(tr('screening.report.sourceVersion','Metodika AgentDPIA {version} · stav podkladov {date}',{
    version:schema.methodology,date:schema.legalSourceStatus
  }));
  blocks.push('Otázky, príklady a kontroly sú autorskou adaptáciou. ' +
    '[F09](podklady/'+f.source+') · [K02](podklady/'+w.source+') · ' +
    '[Register zdrojov](podklady/dpia-agenticka-ai/04-register-zdrojov.md)');
  blocks.push('[GDPR](https://eur-lex.europa.eu/eli/reg/2016/679) · čl. 35 ods. 1 až 6, 10 a 11. '+
    'Pri výnimke tiež čl. 6 ods. 1 písm. c) a e).');
  blocks.push('[WP248 rev.01](https://ec.europa.eu/newsroom/article29/items/611236/en/) · III.A až III.C, s. 7–14. '+
    'Kritériá sú v časti III.B.a na s. 9–11 anglickej verzie.');
  blocks.push('[Šablóna a vysvetľujúci dokument EDPB](https://www.edpb.europa.eu/public-consultations/template-for-data-protection-impact-assessment_en) '+
    '· konzultačná verzia 1.0, položka DT014 v tabuľke 6, riadok 4, bunky 1–2. Vysvetlenia v odsekoch 8 a 37.');
  return blocks.join('\n\n')+'\n';
}
