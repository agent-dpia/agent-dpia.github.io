import {interestGap,exceptionGap,approvalMismatch,approvalQuestion} from './legal-review.js';
import {sensitiveGap} from './jurisdiction.js';
import {mode} from './profile.js';
import {conflictingAnswer} from './context-state.js';
import {selectionRisks} from './context-risks.js';
import {readyRecord} from './reuse.js';
import {pendingFor,stale,uncertainCue,routingGap} from './adaptive-state.js';
import {decisionGap,decisionConflict,hasDecisionResponse} from './decision-gap.js';
import {recordGap} from './record-gap.js';
import {signalOpen} from './follow-ups.js';
import {phrase, bindLabels, t} from './i18n.js';
import {changeMessage} from './defaults.js';
import {consistencyIssues} from './consistency.js';
import {consultationGap,getDecisionReview} from './decision-review.js';
import {screeningGap} from './projections.js';
import {screenIssues, screenText} from './screening.js';
import {purposeText, purposeGaps, basisOption} from './purposes.js';
import { actionGap, systemDescription, actionIssues } from './system.js';
import { significantAutomation, criticalAction } from './project.js';
import { catalogName, recordTitle } from './catalog-names.js';
import { skQuestions, friendly } from './locales/sk-guide.js';
// The guide is a presentation layer. The source schema fixes the original order,
// definitions and option identifiers used in storage, backups and the audit annex.
import {
  estimate,
  needsLaw,
  factsText,
  factsGap
} from './assessment.js';
let groups;
bindLabels(() => {
  groups = [
    [phrase('Úloha a účel systému'), '14 19 10 01 03 04 05 06 07 08 09 11 12'],
    [phrase('Ľudia, údaje a prístupy'), '13 16 17 18 20 21 22 23 02 15 24'],
    [phrase('Právny základ a práva ľudí'), '25 26 27 36 33 28 29 30 31 32 34 35 37 38 39'],
    [phrase('Nevyhnutnosť a primeranosť'), '40 41 42'],
    [phrase('Riziká pre ľudí'), '43 44 45 risks 46'],
    [phrase('Ochrana a jej overenie'), '47 controls evidence 48 49 50'],
    [phrase('Konzultácie a rozhodnutie'), '51 52 53 54 55 56 57 gates']
  ];
});
export let topics;
bindLabels(() => {
  topics = groups.map(([name, ids], i) => ({
    name: t('topics.' + (i+1), name),
    ids: ids.split(' ').map(id => id.length === 2 ? 'F' + id : id)
  }));
});
export const order = topics.flatMap(t => t.ids);
export const topicFor = id => topics.find(t => t.ids.includes(id));
export let specials;
bindLabels(() => {
  specials = {
    risks: phrase('Vybrať a posúdiť riziká'),
    controls: phrase('Navrhnúť ochranu a skúšky'),
    evidence: phrase('Doložiť výsledky'),
    gates: phrase('Skontrolovať podmienky a zapísať rozhodnutie')
  };
});
export const cards = {
  F01: 'k01',
  F02: 'k07',
  F08: 'postup',
  F09: 'k02',
  F10: 'varianty',
  F25: 'k03',
  F26: 'k03',
  F27: 'k03',
  F31: 'k04',
  F32: 'k05',
  F33: 'k06',
  F34: 'k07',
  F35: 'k08',
  F36: 'k03',
  F39: 'k09',
  F44: 'syn-m1',
  F48: 'dokazy',
  F55: 'postup'
};
export let questions;
bindLabels(() => {
  questions = Object.fromEntries(Object.entries(skQuestions).map(([id,[question,help]]) =>
    [id, [t('guide.' + id + '.question', phrase(question)), t('guide.' + id + '.help', phrase(help))]]));
  // These prompts also appear in task lists and in the document. Specific
  // technology questions are added only by the per-case adaptive guide.
  const neutral = {
    F14:['Na čo potrebujete osobné údaje?', 'What do you need personal data for?'],
    F15:[null,null,'Zvážte aj prepájanie údajov či ich ďalšie použitie dodávateľom. Posúďte každý účel osobitne.',
      'Include matching data or further use by a supplier. Assess each purpose separately.'],
    F21:[null,null,'Uveďte miesta spracúvania, zariadenia, služby a verzie. Kde sa dá k údajom dostať a kto to riadi?',
      'List the sites, devices, services and versions. Where can someone access data and who controls that access?'],
    F22:['Kto alebo čo môže údaje čítať, meniť alebo odosielať?', 'Who or what can read, change or send data?',
      'Uveďte konkrétne záznamy, kto povolil prístup, čo vyžaduje súhlas človeka a ako sa dá prístup odobrať.',
      'Identify the records, who authorised access, what needs human approval and how access can be revoked.'],
    F23:['Čo zostane uložené a kto to bude môcť použiť?', 'What stays on file and who can use it?',
      'Oddeľte dočasné údaje od uložených údajov, kópií a prevádzkových záznamov. Ako ich oddeľujete medzi ľuďmi a ako ich vymažete?',
      'Distinguish temporary data, stored records, copies and activity logs. How do you keep them separate for different people and erase them?'],
    F28:[null,null,'Pri každom druhu údajov vysvetlite potrebu, lehotu a spôsob vymazania. Zahrňte záznamy, zálohy a dodávateľov.',
      'For each type of data explain the need, retention period and erasure method. Include logs, backups and suppliers.'],
    F32:[null,null,'Prejdite si príklad žiadosti o prístup, opravu alebo výmaz. Ako dohľadáte údaje v úložiskách, u dodávateľa a v kópiách?',
      'Walk through an access, correction or erasure request. How will you find the data in storage, with your supplier and in copies?'],
    F50:[null,null,'Zvážte zmenu postupu, prístupov, dodávateľov alebo účelu. Určte vlastníka kontroly, interval a reakciu na zlyhanie.',
      'Consider changes to the process, permissions, suppliers or purpose. Who checks, how often and what happens if a check fails?']
  };
  const n=t.locale==='en'?1:0;
  for(const [id,pair] of Object.entries(neutral))
    questions[id]=[pair[n]||questions[id][0],pair[n+2]||questions[id][1]];
});
export const nameOf = id => questions[id]?.[0] || specials[id] || phrase('Ďalšia otázka');
export function newGuide() {
  return {
    version: 1,
    last: 'F14',
    purpose: {
      result: '',
      people: '',
      data: '',
      why: ''
    },
    send: '',
    checks: [],
    recipient: '',
    detail: '',
    tasks: [],
    links: [],
    changes: []
  };
}
export function attachGuide(p) {
  return p.guide ??= newGuide()
}
export let sendLabels;
bindLabels(() => {
  sendLabels = {
    person: phrase('Správu skontroluje a odošle pracovník.'),
    agent: t.locale==='en'?'The system can send a message without prior human review.':'Systém môže odoslať správu bez predchádzajúcej kontroly človekom.',
    none: phrase('Posielanie správ nie je súčasťou úlohy.'),
    unknown: phrase('Zatiaľ neviem.')
  };
});
export let checkLabels;
bindLabels(() => {
  checkLabels = {
    edit: phrase('Pracovník môže návrh upraviť.'),
    stop: phrase('Pracovník môže odoslanie zastaviť.'),
    only: phrase('Pracovník môže iba potvrdiť odoslanie.')
  };
});
export let recipients;
bindLabels(() => {
  recipients = {
    account: phrase('Adresa pochádza z overeného účtu priradeného k prípadu.'),
    message: t.locale==='en'?'The system takes the address from the incoming message.':'Systém preberá adresu z prijatej správy.',
    other: phrase('Iný spôsob výberu príjemcu')
  };
});
const trim = v => v.trim().replace(/[.!?]+$/u, '');
export function extraText(p, id, translate = t) {
  const g = p.guide;
  if (id === 'F09' && p.screening) return screenText(p,translate);
  if (id === 'F09' && !screeningGap(p)) return p.worksheets.k02.prompts.v7;
  const statement = p.purposes?.length && ['F14','F25','F26'].includes(id) ? purposeText(p,id,translate) : '';
  if (!g) return id === 'F19' ? systemDescription(p.system, translate, p) : statement;
  const facts = factsText(p, id);
  if (facts || id === 'F25' || id === 'F26') return [statement,facts].filter(Boolean).join('\n\n');
  if (id === 'F14') {
    const {
      result,
      people,
      data,
      why
    } = g.purpose;
    const sk = translate.locale === 'sk';
    const narrative = [
      trim(result) && translate('purpose.result', phrase('Úlohou systému je {result}.'), {result:translate.locale === 'en' ? trim(result).replace(/^to\s+/iu, '') : trim(result)}),
      trim(people) && translate('purpose.people', phrase('Služba je určená pre {people}.'),
        {people:sk ? trim(people).replace(/^pre\s+/iu,'') : translate.locale === 'en' ? trim(people).replace(/^for\s+/iu,'') : trim(people)}),
      trim(data) && translate('purpose.data', phrase('Na tento účel systém používa {data}.'), {data:trim(data)}),
      trim(why) && (sk && /^aby /i.test(why.trim()) ? phrase('Tieto údaje potrebuje, aby ') + trim(why).slice(4) + '.' :
        translate('purpose.reason','{why}.',{why:trim(why)}))
    ].filter(Boolean).join(' ');
    if (p.purposes?.some(row=>row.name===result && row.people===people && row.data===data && row.why===why)) return statement;
    return [narrative,statement].filter(Boolean).join('\n\n');
  }
  if (id !== 'F19') return '';
  const system = systemDescription(p.system, translate, p);
  if (!g.send || g.send === 'unknown') return system;
  const sender = [sendLabels[g.send],
    ...(g.send === 'person' ? g.checks.map(k => translate('worker.'+k, checkLabels[k])) : []),
    g.send === 'agent' && g.recipient && g.recipient !== 'other' ?
      recipients[g.recipient] : '', g.detail.trim()
  ].filter(Boolean).join(' ');
  return [sender, system].filter(Boolean).join('\n\n');
}
// Explanations in the guide are keyed to the immutable option IDs.
// The legal basis is displayed separately from any evidence of its assessment.
export function plainOption(o,translate=t) {
  const value=o.universal?o.label.trim():translate('options.'+o.id,
    phrase(friendly[o.id]) || o.label.replace(/^(?:Príklad na konkretizovanie: |Example to adapt – )/, '')).trim();
  return value.charAt(0).toLocaleUpperCase(translate.locale||t.locale)+value.slice(1);
}
export const plainTitle = (f, translate = t) => f.id==='F27' && translate.locale!=='en' ? 'Osobitné kategórie a údaje podľa čl. 10 vrátane priestupkov' : f.universal ? f.title : translate('fields.'+f.id, ({
  F06: phrase('Verzia posúdenia'),
  F09: phrase('Potreba posúdenia'),
  F13: phrase('Ľudia a ich údaje'),
  F14: phrase('Účel spracúvania'),
  F19: phrase('Čo robí systém a čo človek'),
  F21: phrase('Súčasti systému'),
  F23: phrase('Čo si systém pamätá'),
  F33: phrase('Automatizované rozhodovanie'),
  F44: phrase('Spôsob hodnotenia rizík'),
  F45: phrase('Východisková ochrana'),
  F46: phrase('Riziká pred ďalšími opatreniami'),
  F48: phrase('Zostávajúce riziká a neistoty'),
  F51: phrase('Rada zodpovednej osoby')
})[f.id] || f.title);
export function selection(f, a, translate = t) {
  return f.options.filter(o => a.choices.includes(o.id)).map(o=>
    f.id==='F25' ? basisOption(o.id,translate) : plainOption(o,translate));
}
export function fieldText(p, f, translate = t) {
  const a = p.fields[f.id];
  if (a.status==='na' && (stale(p,f.id) || uncertainCue(p,f.id) || routingGap(p,f.id,t.locale) || purposeApplies(p,f.id) || (f.id==='F09' && p.screening))) return [
    phrase('Preverte vylúčenie otázky pri súčasnom zázname.'),a.reason.trim(),extraText(p,f.id,translate)
  ].filter(Boolean).join('\n\n');
  if (a.status === 'na') return a.reason.trim() ? phrase('Netýka sa tohto prípadu. ') + a.reason.trim() : '';
  return [extraText(p, f.id, translate), a.text.trim(), a.reason.trim() && phrase('Odôvodnenie\n') + a.reason.trim()].filter(Boolean).join('\n\n');
}
export function purposeApplies(p,id) {
  return !!p.purposes?.length && (id==='F14' || id==='F25' || (id==='F26' && p.purposes.some(row=>row.basis==='f')));
}
// A recorded decision to carry out a required DPIA permits drafting the next
// section. Completion and the screening issues still use the full set of rules.
export function canContinueScreening(p) {
  return p.screening?.outcome === 'required' && p.fields.F09.status !== 'na' && !!screeningGap(p);
}
export function fieldGap(p, id) {
  const a = p.fields[id],
    g = p.guide;
  if (id === 'F09' && p.screening) return screeningGap(p);
  const en=t.locale==='en';
  if (id==='F13'){
    const gap=sensitiveGap(p,t.locale);
    if(gap)return gap;
  }
  if (uncertainCue(p,id)) return en?'Clarify the uncertain answer first.':'Najprv overte odpoveď označenú „Neviem“.';
  if(id==='F26'){
    const gap=interestGap(p,t.locale);
    if(gap)return gap;
  }
  if(id==='F33'){
    const gap=exceptionGap(p,t.locale);
    if(gap)return gap;
  }
  const blocked=routingGap(p,id,t.locale);
  if(blocked) return blocked;
  if (id==='F57' && decisionConflict(p)) return decisionGap(p,t.locale);
  if (id==='F53' && p.screening?.platform==='yes' && (a.status==='na' || a.choices.includes('F53-04')))
    return en?'For platform work, document the requests for views from people performing the work and their representatives. Record a lack of replies separately.':
      'Pri platformovej práci doložte vyžiadanie názorov pracujúcich aj ich zástupcov. Chýbajúcu odpoveď zaznamenajte osobitne.';
  if (id==='F56') {
    const gap=consultationGap(p,t.locale);
    if(gap) return gap;
  }
  if (a.status==='na' && (id==='F43' && p.risks.length || id==='F47' && p.controls.length))
    return en?'Review the exclusion against the linked records.':'Preverte vylúčenie vzhľadom na existujúce záznamy.';
  if (a.status === 'na' && purposeApplies(p,id)) return phrase('Pri tejto otázke sú vyplnené konkrétne účely. Preverte dôvod vylúčenia.');
  if (a.status === 'na') return a.reason.trim() ? '' : phrase('Vysvetlite, prečo sa otázka na tento prípad nevzťahuje.');
  if (id === 'F09') {
    const gap = screeningGap(p);
    return gap;
  }
  if (id==='F19' && conflictingAnswer(p)) return en?
    'The answer describes an action without human approval but permissions are set to “No”. Review the text or the choice.':
    'V odpovedi sa uvádza samostatný úkon systému, ale pri oprávneniach ste vybrali „Nie“. Opravte opis alebo voľbu.';
  if (signalOpen(p,id)) return en?'Resolve the open follow-up or leave this answer waiting for information.':
    'Overte otvorenú otázku alebo ponechajte stav čakania na informáciu.';
  if (id==='F43' || id==='F47') return recordGap(p,id,t.locale);
  if (id==='F57') return decisionGap(p,t.locale);
  if (id==='F46' && p.risks.length && !recordGap(p,'F43',t.locale) &&
    p.risks.every(r=>r.inherentLevel!=='unknown' && r.inherentSeverity!=='unknown' && r.inherentLikelihood!=='unknown')) return '';
  if (id==='F48' && p.risks.length && p.risks.every(r=>r.residualLevel && r.residualLevel!=='unknown' &&
      r.residualBasis==='validated' && r.residualReason.trim() && r.residualLikelihood && r.residualSeverity)) return '';
  if (id==='F52' && hasDecisionResponse(p)) return '';
  if (id==='F52' && a.text.trim() && a.text.trim()===p.fields.F51.text.trim())
    return en?'Describe the controller’s response to the advice.':'Uveďte, ako prevádzkovateľ reagoval na odporúčanie.';
  if (id==='F55' && Object.values(p.gates).every(gate=>gate.result && gate.reason.trim())) return '';
  if (purposeApplies(p,id)) {
    const missing = purposeGaps(p,id);
    if (id === 'F25') return [...missing, factsGap(p,id)].filter(Boolean).join('\n');
    if (missing.length) return missing[0];
    if (id === 'F26' || !g || !Object.values(g.purpose).some(v=>v.trim())) return '';
  }
  if (id === 'F14') {
    if (g && Object.values(g.purpose).some(v => v.trim())) {
      for (const [k, msg] of Object.entries({
          result: phrase('Aký konkrétny výsledok má systém dosiahnuť?'),
          people: phrase('Pre koho má systém úlohu vykonať?'),
          data: phrase('Ktoré údaje bude potrebovať?'),
          why: phrase('Prečo potrebuje práve tieto údaje?')
        }))
        if (!trim(g.purpose[k])) return msg;
      if (generic(g.purpose.result)) return phrase('Oblasť činnosti nestačí. Čo presne má systém urobiť?');
      return '';
    } else if (!a.text.trim() || generic(a.text)) return phrase('Doplňte konkrétny výsledok, pre koho je určený a prečo naň potrebujete údaje.');
  }
  if (id === 'F19' && p.system) {
    const gap = actionGap(p.system);
    if (gap) return gap;
    if (p.system.actions.length && (!g?.send || g.send === 'none')) return '';
  }
  if (id === 'F19' && g?.send) {
    if (g.send === 'unknown') return phrase('Zistite, kto má povolené odosielať správy.');
    if (g.send === 'person' && !g.checks.length && !g.detail.trim()) return phrase('Čo môže pracovník s návrhom naozaj urobiť?');
    if (g.send === 'agent' && (!g.recipient || (g.recipient === 'other' && !g.detail.trim()))) return en?'How is the recipient of the message selected?':'Ako sa určuje príjemca správy?';
    if (g.send !== 'none') return '';
  }
  if (id === 'F03' && !a.refs.trim() && a.text.trim() && !/\d|https?:|evidenc|záznam|record|ropa|register/iu.test(a.text))
    return phrase('Doplňte označenie alebo odkaz na záznam v evidencii.');
  if (id === 'F06' && a.text.trim() && !/\d{4}/.test(a.refs + ' ' + a.text))
    return phrase('Uveďte dátum posúdenia aj s rokom.');
  const gap = factsGap(p, id);
  if (gap) return gap;
  if (id === 'F20' && g?.facts?.flows.length) return '';
  if (id === 'F16' && a.choices.length) return '';
  if (id === 'F13' && !a.text.trim() && a.choices.length) {
    const groups = a.choices.filter(k => Number(k.slice(-2)) >= 12);
    const data = a.choices.filter(k => Number(k.slice(-2)) < 12);
    if (!groups.length) return phrase('Doplňte aj skupinu ľudí, ktorej sa údaje týkajú.');
    if (!data.length) return phrase('Vyberte aj údaje, ktoré sa o týchto ľuďoch používajú.');
    if (groups.length > 1) return phrase('Priraďte údaje ku každej skupine ľudí. Ktoré údaje spracúvate o kom?');
    if (data.every(k => Number(k.slice(-2)) >= 7)) return '';
    return phrase('Spresnite obsah údajov pre vybranú skupinu ľudí.');
  }
  if(!a.text.trim() && readyRecord(p,id)) return '';
  if (!a.text.trim()) return a.choices.length ? phrase('Doplňte, ako vybrané možnosti platia vo vašom prípade.') : nameOf(id);
  return '';
}

function generic(s) {
  return /^(zákaznícka podpora|použitie ai|interné vyhľadávanie|triedenie požiadaviek|príprava dokumentov|plánovanie pracovných úloh|zlepšenie služby|ai|podpora|support|customer support|use of ai|internal search|request triage|document preparation|task planning|service improvement)$/iu
    .test(trim(s))
}
export function complete(p, id) {
  const a = p.fields[id];
  return !stale(p,id) && a.status!=='waiting' && (a.status === 'answered' || a.status === 'na' || (id === 'F09' && !!p.screening)) && !fieldGap(p, id) && !pendingFor(p,id);
}
export function checks(p) {
  const list = [],
    g = p.guide;
  const flag = (path, message, route) => list.push({
    path,
    message,
    route
  });
  const picked = (id, n) => p.fields[id].choices.includes(id + '-' + String(n).padStart(2, '0')) && p.fields[id].status !== 'na';
  if (p.screening) {
    const gaps = screenIssues(p);
    for (const step of new Set(gaps.map(x=>x.step))) {
      const issues = gaps.filter(x=>x.step===step);
      flag('screening.'+step+'.conflict',phrase('Potreba DPIA · ')+issues[0].message +
        (issues.length>1 ? phrase(' (ďalšie otvorené body v kroku: ')+(issues.length-1)+')' : ''), 'screening/'+step);
    }
  } else if (p.fields.F09.status==='answered' && screeningGap(p)) {
    flag('fields.F09.conflict',screeningGap(p),'guide/F09');
  }
  if (p.purposes?.length) {
    for(const id of ['F14','F25','F26']) {
      if (!purposeApplies(p,id)) continue;
      const gaps=purposeGaps(p,id);
      if(gaps.length) flag('purposes.'+id+'.conflict',gaps.length===1 ? gaps[0] :
        (t.locale==='en'?'Purposes with missing information':'Účely s chýbajúcimi údajmi')+' · '+gaps.length,'guide/'+id);
    }
    if(p.worksheets.k03.status==='na') flag('worksheets.k03.conflict',phrase('Pri zaznamenaných účeloch zostala vylúčená karta zákonnosti. Preverte jej stav.'), 'worksheets/k03');
    if(p.fields.F36.status==='na' && p.purposes.some(row=>row.basis==='a')) flag('fields.F36.conflict',phrase('Pri niektorom účele ste uviedli súhlas. Preverte jeho podmienky.'), 'guide/F36');
  }
  if(p.system?.actions.length) actionIssues(p,(message,i,route)=>flag('actions.'+i+'.conflict',message,route));
  if (g?.facts && (g.facts.law || g.facts.link) &&
      (p.fields.F25.status==='na' || !needsLaw(p.fields.F25.choices))) flag('fields.F25.conflict',
    t.locale==='en'?'A provision is still recorded without a legal obligation or public task selected. Review the saved details.':
      'Predpis zostal uložený bez výberu právnej povinnosti alebo verejnej úlohy. Skontrolujte dôvod a uložený text.', 'guide/F25');
  if (significantAutomation(p.system)) {
    if (!complete(p, 'F33'))
      flag('fields.F33.conflict',phrase('Systém vykonáva samostatný úkon. Overte jeho účinok na človeka a možnosť zasiahnuť ešte pred rozhodnutím.'), 'guide/F33');
    if (!complete(p, 'F22'))
      flag('fields.F22.conflict',phrase('Preverte oprávnenia na samostatný úkon a kde sa vynucujú.'), 'guide/F22');
  }
  if (g) {
    if (['none', 'person'].includes(g.send) && picked('F22', 9)) flag('fields.F22.conflict',
      t.locale==='en'?'Your description rules out automatic sending, but the permissions allow it. Check the difference.':'Podľa opisu systém správu sám neodosiela, ale má na to oprávnenie. Preverte rozdiel.', 'guide/F22');
    if (g.send === 'agent' && p.fields.F22.status === 'na') flag('fields.F22.conflict',
      t.locale==='en'?'The system can send messages. Check why permissions were excluded.':'Systém môže odosielať správy. Preverte vylúčenie oprávnení.', 'guide/F22');
    g.tasks.filter(t => !t.done).forEach(t => flag('tasks.' + t.id, t.question || phrase('Otvorená otázka na overenie.'), 'todo'));
    g.changes.filter(x => !x.resolution.trim()).forEach(x => flag('changes.' + x.id, changeMessage(x), 'todo'));
  }
  for (const [a, i, b, txt] of [
      ['F25', 6, 'F26', phrase('Vybrali ste oprávnený záujem. Skontrolujte dôvod vynechania jeho posúdenia.')],
      ['F25', 1, 'F36', phrase('Zvolili ste súhlas. Skontrolujte dôvod vynechania podmienok súhlasu.')],
      ['F13', 6, 'F27', phrase('Citlivé údaje sú vo výbere, no ich podmienky ste vylúčili.')],
      ['F20', 3, 'F23', t.locale==='en'?'Your answers mention stored data or logs. Explain their exclusion.':'Uvádzate uložené údaje alebo záznamy. Vysvetlite ich vynechanie.'],
      ['F02', 5, 'F34', phrase('Uvádzate ďalších sprostredkovateľov. Preverte zmluvy.')]
    ])
    if (picked(a, i) && p.fields[b].status === 'na') flag('fields.' + b + '.conflict', txt, 'guide/' + b);
  for (const [id, a] of Object.entries(p.fields))
    if (a.status === 'na' && (a.choices.length || a.text.trim() || extraText(p, id))) flag('fields.' + id + '.conflict',
      phrase('Pri vylúčenej otázke zostala aj vecná odpoveď. Skontrolujte ju.'), 'guide/' + id);

  function unverified(record) {
    const files = linked(p, record.id).filter(x => x.classes);
    if (!files.length) return !record.evidence.trim();
    return files.some(e => e.status !== 'verified');
  }
  for (const [i, r] of p.risks.entries()) {
    for (const stage of ['inherent', 'residual']) {
      const e = estimate(r, stage);
      const level = r[stage + 'Level'];
      if (!level || level === 'unknown') flag('risks.' + r.id + '.' + stage + '.unrated',
        (recordTitle(r,p).trim() || catalogName(r.sourceId,t,p) || phrase('Riziko ') + (i + 1)) + ' · ' + e.name +
        (level ? phrase(' zatiaľ nemožno vyhodnotiť. Doplňte chýbajúce podklady.') : phrase(' nemá určený stupeň.')),
        'risks/' + i + '/' + stage + 'Level');
      if (e.pending) flag('risks.' + r.id + '.' + stage + '.conflict',
        (recordTitle(r,p) || phrase('Riziko ') + (i + 1)) + ' · ' + e.name + '. ' + e.message, 'risks/' + i + '/' + stage + 'Level');
    }
    if (r.legalHigh === 'uncertain') flag('risks.' + r.id + '.high',
      (recordTitle(r,p) || phrase('Riziko ') + (i + 1)) + phrase(' · Či zostáva vysoké riziko pre ľudí, ešte nevieme. Uveďte, čo treba zistiť.'), 'risks/' + i +
      '/legalHigh');
    if (r.sourceId && p.dispositions[r.sourceId]?.status === 'no') flag('risks.' + r.id + '.excluded',
      phrase('Vylúčená situácia má zároveň pridané riziko. Skontrolujte dôvod vylúčenia.'), 'risks/catalog/' + r.sourceId);
    if (r.residualBasis === 'validated' && linked(p, r.id).some(c => c.validation !== undefined && (c.state !== 'implemented' || c
        .validation !== 'pass'))) flag('risks.' + r.id + '.protection',
      phrase('Odhad označený ako overený odkazuje na opatrenie bez doloženého zavedenia alebo úspešnej skúšky. Overte rozsah odhadu.'), 'risks/' +
      p.risks.indexOf(r));
    if (r.legalHigh === 'yes') flag('risks.' + r.id + '.high', phrase('Zostáva vysoké riziko. Preverte postup podľa článku 36 pred spracúvaním.'),
      'guide/F56');
    if (r.residualBasis === 'validated' && (!r.validation.trim() && !r.residualScope.trim() || unverified(r))) flag('risks.' + r.id +
      '.conflict', phrase('Pri overenom odhade treba doložiť rozsah skúšky aj overený podklad.'), 'risks/' + p.risks.indexOf(r));
  }
  const riskIds = new Set(p.risks.map(r=>r.id));
  const assigned = new Set((g?.links || []).filter(edge=>riskIds.has(edge.from)).map(edge=>edge.to));
  for (const [i,c] of p.controls.entries()) {
    if (!assigned.has(c.id)) flag('controls.'+c.id+'.unlinked',
      (recordTitle(c,p).trim() || catalogName(c.sourceId,t,p) || phrase('Opatrenie ') + (i+1)) + phrase(' · opatrenie nie je priradené k riziku. Preverte, čo chráni.'), 'controls/'+i);
    if (c.validation === 'pass' && (c.state !== 'implemented' || !c.results.trim() || !c.criterion.trim() || unverified(c))) flag(
      'controls.' + c.id + '.conflict', phrase('Deklarovaný úspech vyžaduje zavedenie, kritérium, výsledky a overený podklad.'), 'controls/' + p
      .controls.indexOf(c));
  }
  const findings=consistencyIssues(p);
  list.push(...findings);
  const decisionReview=getDecisionReview(p,t.locale,findings);
  if(decisionReview.reason) flag('decision.inputs.conflict',decisionReview.reason,'gates');
  if(p.fields.F56.status==='answered' || p.fields.F56.status==='na'){
    const gap=consultationGap(p,t.locale);
    if(gap) flag('fields.F56.conflict',gap,'simple/15');
  }
  if (p.decision.state === 'phase' && (list.length || Object.values(p.gates).some(x => x.result !== 'clear' || !x.reason.trim() || !['yes',
      'no'
    ].includes(x.applicability)) || p.controls.some(c => c.critical === 'yes' && c.validation !== 'pass') || !complete(p, 'F56'))) flag(
    'decision.conflict',
    phrase('V rozhodnutí je povolenie fázy, no podklady obsahujú otvorené otázky alebo prekážky. Tento rozpor musí vyriešiť prevádzkovateľ.'),
    'gates');
  return list;
}
const pickedAny = (p, id, keys) => p.fields[id].status !== 'na' && keys.some(k => p.fields[id].choices.includes(k));
export function suggested(p) {
  const focused = new Map();
  for(const [id,{reason}] of selectionRisks(p,t.locale)) focused.set(id,reason);
  if (['none','unknown'].includes(mode(p))) return focused;

  function add(ids, why) {
    for (const id of ids.split(' '))
      if (!focused.has(id)) focused.set(id, why)
  }
  if (significantAutomation(p.system))
    add('R04 R05 R23', phrase('Systém koná samostatne. Preverte vplyv na človeka a účinnosť dohľadu.'));
  if (p.system?.actions.some(a => criticalAction(a) && ['approval','automatic','unknown'].includes(a.authority)))
    add('R12 R13 R20', phrase('Systém môže meniť záväzky alebo vymazať údaje. Skontrolujte schválenie, zámenu osoby aj následky po zastavení.'));
  if (p.system?.kind === 'classifier' || p.system?.actions.some(a=>a.type==='classify'))
    add('R01 R05', phrase('Pri triedení alebo hodnotení môže byť výsledok pre niektoré skupiny nespravodlivý.'));
  if (pickedAny(p,'F13',['F13-01','F13-02','F13-10']) || p.guide?.recipient === 'message')
    add('R11', phrase('Preverte, či správa, príloha alebo iný vstup môže zmeniť pokyny pre systém.'));
  if (pickedAny(p,'F13',['F13-12']))
    add('R06', phrase('Overte, či záznamy o používaní systému neumožnia sledovanie zamestnancov.'));
  if (p.guide?.send === 'agent' || pickedAny(p,'F22',['F22-09'])) add('R12 R13 R16', phrase('Agent môže odosielať správy.'));
  if (p.fields.F14.choices.includes('F14-07') || p.fields.F13.choices.includes('F13-13') || p.guide?.send === 'person') add('R13 R15',
    phrase('Pri zákazníckych prípadoch môže dôjsť k zámene alebo chybe v odpovedi.'));
  if (p.fields.F23.choices.length || p.fields.F20.choices.includes('F20-03')) add('R02 R14 R17 R24',
    phrase('V opise je pamäť alebo uchovávanie údajov.'));
  if (p.fields.F02.choices.length) add('R08 R09 R16', phrase('Do postupu sú zapojení dodávatelia.'));
  if (pickedAny(p, 'F13', ['F13-15', 'F13-06'])) add('R10 R16', phrase('Preverte aj správy o ďalších ľuďoch a citlivé prílohy.'));
  if (pickedAny(p, 'F33', ['F33-01', 'F33-02', 'F33-04'])) add('R04 R05 R07', phrase('Posudzujete rozhodovanie o ľuďoch.'));
  if (pickedAny(p,'F22',['F22-02','F22-03','F22-04','F22-08','F22-10'])) add('R12 R20', phrase('Systém môže meniť údaje alebo spustiť ďalší úkon.'));
  if (p.fields.F22.status !== 'na' && p.fields.F22.choices.length) add('R11 R19', phrase('Systém má prístup k nástrojom.'));
  return focused;
}
export function matchedControls(risk) {
  return [...new Set([...(risk?.markdown.split('|')[0] || '').matchAll(/\[(C\d\d)\]/g)].map(m => m[1]))];
}
export function linked(p, id) {
  const records = [...p.risks, ...p.controls, ...p.evidence];
  const edges = p.guide?.links || [];
  return records.filter(x => edges.some(l => l.from === id && l.to === x.id || l.to === id && l.from === x.id));
}
