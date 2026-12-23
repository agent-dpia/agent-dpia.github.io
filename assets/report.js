import {phrase, bindLabels, materialRoot, t, tr} from './i18n.js';
import {decisionBrief, actionPlan, reportDate} from './report-actions.js';
import {progressLabel} from './answer-progress.js';
import {basisCaption,basisOption} from './purposes.js';
import {contextHistory} from './context-ledger.js';
import {kindLabel} from './adaptive.js';
import {signalText} from './follow-ups.js';
import {getDecisionReview,subjectList} from './decision-review.js';
import {legalStatement} from './legal-review.js';
import {supplierText} from './supplier.js';
import {followUps, auditIntro, auditRoute, recordedCues, reusedDetails} from './adaptive-report.js';
import {decisionLabel, hasNote, openQuestions, provisional, sameText, taskText, decisionAdvice} from './report-progress.js';
import {changeMessage} from './defaults.js';
import {displayPrevious} from './consistency.js';
import {projectedSheet} from './projections.js';
import {hasType} from './profile.js';
import {recordSource} from './universal-risks.js';
import {workplaceCheck, workplaceQuestion} from './jurisdiction.js';
import { recordTitle as localTitle, catalogName, severity, probability } from './catalog-names.js';
import {
  answerStates,
  riskFields,
  riskEnums,
  controlFields,
  controlEnums,
  evidenceFields,
  evidenceEnums,
  evidenceClasses,
  gateFields,
  gateEnums,
  decisionFields,
  decisionEnums
} from './definitions.js';
import {
  questions,
  topics,
  fieldText,
  complete,
  extraText,
  plainTitle,
  selection
} from './guide.js';

import {
  estimate,
  referenceMethod,
  controlState,
  riskState,
  factsGap
} from './assessment.js';

const label = (sk, en) => t.locale === 'en' ? en : sk;
export let reportNames;
bindLabels(() => {
  reportNames = {
    brief: label('Podklad pre vedenie', 'Decision brief'),
    dpia: label('DPIA s prílohami', 'DPIA with supporting schedules'),
    plan: label('Akčný plán', 'Action plan'),
    audit: t('report.tab.audit', phrase('Auditná príloha')),
    all: t('report.tab.all', phrase('Celý dokument')),
    summary: t('report.tab.summary', phrase('Zhrnutie')),
    full: t('report.tab.full', phrase('Úplné posúdenie'))
  };
});
export const recordName = (x, s, translate = t) => localTitle(x)?.trim() || (x.sourceId && ([...s.risks,...s.controls].find(row=>row.id===x.sourceId && row.universal)?.title || catalogName(x.sourceId, translate))) ||
  x.code?.trim() ||
  s.controls.find(c => c.id === x.sourceId)?.title || s.risks.find(r => r.id === x.sourceId)?.title ||
  x.content?.trim() || translate('report.unnamed', phrase('Záznam bez názvu'));
const pin = (path, label = phrase('Zdroj')) => '[' + label + '](' + materialRoot() + path + ')';
const base = 'dpia-agenticka-ai/';
const fullRef=value=>value.replaceAll('](04-register-zdrojov.md', '](' + materialRoot() + base + '04-register-zdrojov.md');
// Only an unadapted catalogue entry is a direct source for its original
// narrative and test. For a variant, cite the basis of its principles.
function originText(src, audit=false) {
  if(!src)return '';
  if(!src.universal) {
    const links=pin(src.source,src.id)+(src.testId?' · '+
      pin(src.source.split('#')[0]+'#'+src.testId.toLowerCase(),label('Skúška ','Test ')+src.testId):'');
    return audit?[links,...src.refs.map(fullRef)].join('\n\n'):label('Zdroj návrhu','Source of example')+' · '+links;
  }
  const ids=[src.id,src.testId].filter(Boolean).join(' / ');
  const trace=audit?label('Väzba na metodiku','Methodology mapping')+' · '+ids+' · '+src.title+'  \n':'';
  const source=trace+fullRef(src.refs[0]);
  if(!audit || !src.lineage)return source;
  const title=label('Podklady pôvodnej položky katalógu','References for the original catalogue entry');
  return [source,title+' · '+src.lineage.title,...src.lineage.refs.map(fullRef)].join('\n\n');
}
const line = (label, val) => val ? '**' + label + '**\n\n' + val + '\n\n' : '';

// Keep line breaks in structured answers when rendering Markdown to print.
const readable = value => value.replace(/([^\n])\n(?=[^\n])/g,'$1  \n');
const presentFields = (fields, keys) => Object.fromEntries(keys.map(k => [k, fields[k]]));
function show(record, defs, enums, esc) {
  return Object.entries(defs).filter(([k]) => record[k]?.trim()).map(([k, label]) => '**' + label + '** · ' + esc(enums[k]?.[record[k]] ||
    record[k])).join('\n\n');
}

// A single record can protect multiple risks. Look up both directions without
// copying the full test protocol or the entire evidence into every risk.
function reportLinks(records, edges) {
  const index = new Map(records.map(record => [record.id, record]));
  const adjacent = new Map();
  function add(id, other) {
    if (!index.has(other)) return;
    if (!adjacent.has(id)) adjacent.set(id, []);
    adjacent.get(id).push(index.get(other));
  }
  for (const {from, to} of edges) {
    add(from, to);
    add(to, from);
  }
  return id => adjacent.get(id) || [];
}

function initialText(r) {
  const {name, value, message, pending} = estimate(r, 'inherent');
  const level = r.inherentLevel ? (pending ? tr('report.unconfirmed', phrase('Nepotvrdený odhad')) + ' · ' : '') + value :
    tr('report.missingLevel', phrase('treba doplniť'));
  return name + ' · ' + level + (message ? '. ' + message : '');
}

function stageInputs(r, stage) {
  const z = r[stage + 'Severity'], p = r[stage + 'Likelihood'];
  return [z && detail(tr('report.severity', phrase('Závažnosť')), tr('severity.' + z, severity[z])),
    p && detail(tr('report.likelihood', phrase('Pravdepodobnosť')), tr('probability.' + p, probability[p]))].filter(Boolean).join(' / ');
}

const detail = (label, value) => value?.trim() ? label + ' · ' + value : '';
const hasRisk = item => item.harm !== undefined;
const hasControl = item => item.state !== undefined && item.validation !== undefined;
const hasEvidence = item => Array.isArray(item.classes);
const ownerText = item => detail(tr('report.owner', phrase('Zodpovedá')), item.owner);

// Missing information is neither evidence nor an exclusion. These short
// editorial prompts describe the gap without asserting facts from free text.
const viewsPrompt=['Ako ste získali a zohľadnili názory ľudí alebo ich zástupcov? Ak ste ich neoslovili, vysvetlite dôvod.','How were the views of people or their representatives sought and considered? If you did not ask them, explain why.'];
function missingSection(node,p,follow) {
  const pending=node.fields.map(id=>follow.byId.get(id)).filter(Boolean);
  if(node.fields.some(id=>p.fields[id].status==='na'))
    return label('Vylúčenie na preverenie. Doplňte alebo skontrolujte jeho dôvod.',
      'Exclusion to review. Supply or check the reason for excluding this item.');
  const state = pending.some(x=>x.kind==='waiting') ? label('Čakáme na informáciu','Waiting for information') :
    pending.some(x=>x.kind==='exclude') ? label('Vylúčenie čaká na potvrdenie','Exclusion awaiting confirmation') :
    pending.length && pending.every(x=>x.kind==='later') ? label('Po doplnení podkladov','Pending related information') :
    label('Otvorené','Open');
  const details = {
    '0.1':['Určte, kto rozhoduje o účele a spôsobe spracúvania.','Identify who determines the purposes and means of processing.'],
    '0.2':['Overte, kto spracúva údaje na pokyn prevádzkovateľa, vrátane externého servisu.','Check who processes data on the controller’s instructions, including external support.'],
    '0.3':['Prepojte názov činnosti s evidenciou organizácie.','Link the activity to the organisation’s records.'],
    '0.4':['Určte začiatok a koniec spracúvania a podmienky výmazu.','Specify when processing starts and ends and how data will be erased.'],
    '0.5':['Doplňte rozsah, verziu, zodpovednosti a dôvody posúdenia.','Document the scope, version, roles and reasons for the assessment.'],
    '1.1.a':['Ktorých ľudí a akých konkrétnych údajov sa spracúvanie týka?','Whose data is involved and which data is processed?'],
    '1.1.b':['Uveďte výsledok, ktorý má každý účel priniesť.','Explain the intended result of each purpose.'],
    '1.1.c':['Preverte možné ďalšie použitie a jeho zlučiteľnosť.','Check any further use and whether it is compatible.'],
    '1.1.d':['Opíšte rozsah, frekvenciu a okolnosti spracúvania.','Describe the scale, frequency and context of processing.'],
    '1.2':['Sledujte údaje od získania až po výmaz.','Trace the data from collection to erasure.'],
    '1.3':['Určte zariadenia, úložiská, prístupy a kópie údajov.','Identify devices, storage, access and copies.'],
    '1.4':['Preverte, či sa uplatňuje schválený kódex a ako sa dodržiava.','Check whether an approved code applies and how it is followed.'],
    '2.1.a':['Zdôvodnite právny základ pre každý účel.','Justify the lawful basis for each purpose.'],
    '2.1.b':['Preverte povahu údajov a prípadnú podmienku spracúvania podľa článku 9 alebo 10.','Check the nature of the data and any applicable condition under Article 9 or 10.'],
    '2.2.a':hasType(p,'camera') ?
      ['Zdôvodnite rozsah záberu a dobu uchovávania. Kedy zistíte incident aj cez voľné dni? Ako riešite kópie?','Justify the camera coverage and retention period. When would you detect an incident over a holiday? How are copies handled?'] :
      ['Zdôvodnite rozsah údajov a dobu uchovávania vrátane kópií.','Justify the data collected and retention periods, including copies.'],
    '2.2.b':['Ako zistíte a opravíte nesprávne alebo neaktuálne údaje?','How will you identify and correct inaccurate or outdated data?'],
    '2.3.a':['Priraďte opatrenia k príslušným zásadám spracúvania.','Link safeguards to the applicable data protection principles.'],
    '2.3.b':['Opíšte informovanie ľudí a vybavenie ich žiadostí.','Explain how individuals receive information and how requests are handled.'],
    '2.3.c':['Preverte uplatniteľné povinnosti pri zapojení dodávateľov, prenosoch a použití súhlasu.','Check applicable duties for suppliers, transfers and reliance on consent.'],
    '2.3.d':['Ktoré nastavenia obmedzia spracúvanie už od začiatku?','Which default settings limit processing from the outset?'],
    '2.3.e':['Doplňte ochranu údajov a overenie jej účinnosti.','Describe security measures and how their effectiveness is tested.'],
    '3.1':['Ako môže aj bežná prevádzka ovplyvniť práva a slobody ľudí?','How might normal operation affect people’s rights and freedoms?'],
    '3.2':['Porovnajte účinnosť spracúvania so šetrnejšími možnosťami.','Compare effectiveness with less intrusive alternatives.'],
    '3.3':['Porovnajte prínosy so zásahom do práv ľudí. Zdôvodnite primeranosť po zohľadnení záruk.','Weigh benefits against interference with people’s rights. Justify proportionality in light of the safeguards.'],
    '4.1.a':['Opíšte konkrétnu príčinu a možnú ujmu pre človeka.','Describe the cause of an incident and how it could harm someone.'],
    '4.1.b':['Uveďte použitú metódu, verziu a obdobie hodnotenia.','Specify the method, version and assessment period.'],
    '4.1.c':['Zhodnoťte závažnosť a pravdepodobnosť ujmy pred ďalšími opatreniami.','Assess the severity and likelihood of harm before further safeguards.'],
    '4.2.a':['Prepojte opatrenia s rizikami a určte, ako ich overíte.','Link safeguards to risks and explain how you will test them.'],
    '4.2.b':['Posúďte zostávajúce riziká a odlíšte predpoklady od výsledkov skúšok.','Assess residual risks, separating projections from test results.'],
    '4.2.c':['Určte zodpovednosti, termíny a podklady k overeniu.','Assign owners, deadlines and evidence for verification.'],
    '5.1':['Zaznamenajte radu zodpovednej osoby a reakciu prevádzkovateľa alebo vysvetlite absenciu rady.','Record DPO advice and the controller’s response or explain why advice is absent.'],
    '5.2':viewsPrompt
  };
  const prompt = label(...(details[node.id] || ['Doplňte posúdenie tejto časti.','Complete the assessment for this section.']));
  const refs=node.id==='2.2.a' ? [
    p.screening?.sector?.trim() && '0.5',
    p.fields.F20.status!=='na' && (p.fields.F20.text.trim() || p.guide?.facts?.flows.length) && '1.2',
    p.fields.F23.status!=='na' && p.fields.F23.text.trim() && '1.3'
  ].filter(Boolean) : [];
  return state+' · '+prompt+(refs.length?label(' Porovnajte s údajmi v časti ',' Compare with the information in section ')+refs.join(', ')+'.':'');
}

export function generateReport(p, s, mode, issues, esc) {
  const g = p.guide,
    parts = [];
  const substantive = mode === 'dpia';
  const f = id => s.fields.find(item => item.id === id);
  // Project repeated descriptions as citations. The screening, edits, historical
  // snapshots and status checks always use the original records.
  const operation = p.screening?.operation.trim();
  const bodyOnly = mode === 'full' || substantive;
  const cite = mode === 'audit'
    ? label('Pozri odpoveď F09 v tejto prílohe.', 'See answer F09 in this annex.')
    : mode === 'summary'
      ? label('Pozri časť o potrebe posúdenia.', 'See the screening section in this summary.')
      : bodyOnly ? label('Pozri opis spracúvania v úvode.', 'See the processing description in the introduction.') :
        label('Pozri časť 0.5, opis posudzovanej operácie.', 'See the processing description in section 0.5.');
  // Never run the guidance rules on a citation instead of the original
  // operation. Only substitute the exact presentation prefix after evaluation.
  const displayOperation = (raw,replacement=cite) => {
    if (!operation || !replacement) return raw;
    const controller = p.screening.controller.trim();
    const prefix = (controller ? tr('screening.controller',phrase('Prevádzkovateľ'))+' · '+controller+'\n' : '')+
      tr('screening.operation',phrase('Posudzovaná operácia'))+' · ';
    return raw.startsWith(prefix+operation) ? prefix+replacement+raw.slice(prefix.length+operation.length) : raw;
  };
  const purposeView = operation && p.fields.F14.text.trim() === operation ?
    {...p, fields:{...p.fields, F14:{...p.fields.F14, text:cite}}} : p;
  // Screening may hold the three guide paragraphs unchanged. Refer to
  // their own sections only for exact, complete copies in the main report.
  const sourceIds = ['F14','F19','F13'];
  const separate = sourceIds.map(id=>p.fields[id].text.trim());
  const bySection = operation && sourceIds.every((id,i)=>separate[i] && p.fields[id].status!=='na') &&
    operation === separate.join('\n\n') ? label(
      'Účel, postup a dotknuté osoby sú opísané v častiach 1.1.b, 1.2 a 1.1.a.',
      'See sections 1.1.b, 1.2 and 1.1.a for the purpose, process and people affected.') : '';
  const describeFirst = bodyOnly && operation && !bySection;
  const follow=followUps(p);
  const validity=getDecisionReview(p,tr.locale,issues);
  const checkText=id=>id==='F56'?validity.consultation : id==='F57'?validity.reason :
    ['F19','F25','F26','F33'].includes(id)?legalStatement(p,id,tr.locale):'';
  const sections=new Map(s.nodes.flatMap(node=>node.fields.map(id=>[id,node.id])));
  const status=id=>{
    const row=follow.byId.get(id);
    if (row?.kind==='review' || (recordedCues(row) && !complete(p,id))) return kindLabel(row.kind,tr.locale);
    return complete(p,id) && p.fields[id].status !== 'na' ? '' : progressLabel(p,id,tr.locale);
  };
  const text = (id, summary = false) => {
    const a = p.fields[id],
      item = f(id), row=follow.byId.get(id),
      response=fieldText(id==='F14' ? purposeView : p,item,tr),
      original=id==='F09' && (bodyOnly || (summary && mode==='all')) ?
        displayOperation(response,bodyOnly && bySection || cite) : response,
      answer = [original, signalText(p,id,tr.locale), checkText(id),
        !summary && recordedCues(row),
        !summary && supplierText(p,id,tr.locale),
        (!summary || mode==='summary') && reusedDetails(row,{p,sections,answer:original})].filter(Boolean).join('\n\n'),
      picks = selection(item, a, tr);
    if (!picks.length || a.status === 'na') {
      // If the user copied a guide answer verbatim into a record, print it once.
      const records = id === 'F57' ? [p.decision.scope,p.decision.conditions] :
        id === 'F43' ? p.risks.map(r=>r.harm) : id === 'F47' ? p.controls.map(c=>c.description) : [];
      if (records.some(value=>sameText(value,answer))) return '';
      return answer;
    }
    const caption = id === 'F25' ? basisCaption(tr.locale) :
      id === 'F57' ? label('Voľba v sprievodcovi na preverenie','Guide selection to verify') :
      id === 'F16' ? tr('report.activities', phrase('Činnosti')) :
      complete(p, id) ? tr('report.selected', phrase('Vybrané možnosti')) : tr('report.toVerify', phrase('Na preverenie'));
    return [answer, caption + ' · ' + picks.join(' · '), id==='F25' && !summary && factsGap(p,id)].filter(Boolean).join('\n\n');
  };
  const records = [...p.risks, ...p.controls, ...p.evidence];
  const related = reportLinks(records, g?.links || []);
  const tasks = g?.tasks.filter(t => !t.done) || [];
  const priority = x => x.path === 'decision.conflict' ? 0 : x.severity === 'blocker' ? 1 :
    x.severity === 'review' || x.path.endsWith('.high') ? 2 : 3;
  const warnings = issues.filter(x => x.severity || /\.(conflict|high|protection|excluded|unrated|unlinked)$/.test(x.path) ||
    x.path.startsWith('changes.')).sort((a,b)=>priority(a)-priority(b));
  const laterWarnings=[];
  const title = mode === 'plan' ? reportNames.plan : mode === 'audit' ? tr('report.audit', phrase('Auditná príloha')) : mode === 'summary' ?
    tr('report.summary', phrase('Zhrnutie posúdenia')) : tr('report.full', phrase('Posúdenie vplyvu na ochranu osobných údajov'));
  const evidenceLabel = tr('report.evidence', phrase('Podklad'));
  const riskLabel = tr('report.risk', phrase('Riziko'));
  const controlLabel = tr('report.control', phrase('Opatrenie'));
  const evidenceNames = new Map(p.evidence.map((e, i) => [e.id, e.code.trim() || tr('report.untitledEvidence',
    phrase('Podklad č. {number}'), {number: i + 1})]));
  const name = x => evidenceNames.get(x.id) || recordName(x, s, tr);
  const names = x => esc(name(x));
  const links = id => related(id).map(x => (hasEvidence(x) ? evidenceLabel : hasRisk(x) ? riskLabel : controlLabel) + ' · ' + names(x))
    .join(' / ');
  const add = value => {
    if (value?.trim()) parts.push(value.trim())
  };
  const finish = () => parts.join('\n\n') + '\n';
  const compact = {p, s, follow, issues, warnings, tasks, name, related, add, esc};
  const redaction = () => {
    if (p.fields.F12.choices.includes('F12-05')) add(line(tr('report.unredacted', phrase('Export bez automatickej redakcie')),
      tr('report.redactionWarning', phrase('Voľba redakcie zaznamenáva zámer. Citlivé údaje môžu v dokumente zostať. Pred odoslaním skontrolujte celý súbor.'))));
  };
  if (mode === 'brief') {
    decisionBrief(compact);
    redaction();
    return finish();
  }
  const head = (id, title = plainTitle(f(id),tr)) => {
    const a = text(id, true);
    const gap = factsGap(p, id);
    const caution = gap && p.fields[id].status !== 'na' ? gap : '';
    const st = status(id);
    if (a) add(line((provisional(p,id) || title) + (st ? ' · ' + st : ''),
      [readable(esc(a)), caution].filter(Boolean).join('\n\n')));
  };
  const recordTitle = record => names(record) +
    (record.code && name(record) !== record.code.trim() ? ' · ' + esc(record.code) : '');
  const lines = rows => rows.filter(Boolean).map(esc).join('  \n');
  const evidenceRows = record => {
    const evidence = related(record.id).filter(hasEvidence);
    if (!record.evidence.trim() && !evidence.length && hasControl(record) && record.validation==='notdone' && !record.results.trim())
      return [label('Po skúške zapíšte výsledok a priložte dôkaz.', 'After testing, record the result and attach evidence.')];
    if (!record.evidence.trim() && !evidence.length)
      return [hasRisk(record) ? tr('report.noRiskEvidence', phrase('K hodnoteniu rizika chýba podklad.')) :
        tr('report.noControlEvidence', phrase('K opatreniu chýba podklad.'))];
    return [detail(tr('report.statedEvidence', phrase('Uvedený podklad')), record.evidence),
      ...evidence.map(e => evidenceLabel + ' · ' + name(e) + ' · ' + evidenceEnums.status[e.status])];
  };
  const controlsFor = r => {
    const cs = related(r.id).filter(hasControl);
    return cs.length ? cs.map(c => [controlLabel,name(c),controlState(c),validity.controlIds.has(c.id) && validity.reason].filter(Boolean).join(' · ')) :
      [tr('report.noControl', phrase('Priradenie opatrení treba preveriť.'))];
  };
  const before = r => [
    detail(tr('report.harm', phrase('Možná ujma')), r.harm) || tr('report.noHarm', phrase('Chýba opis ujmy.')),
    initialText(r), stageInputs(r, 'inherent'),
    detail(tr('report.basisBefore', phrase('Dôvod východiskového odhadu')), r.inherentReason)
  ];
  const after = r => [
    detail(tr('report.after', phrase('Po opatreniach')), riskState(r, issues)), stageInputs(r, 'residual'),
    validity.riskIds.has(r.id) && validity.reason,
    estimate(r, 'residual').message,
    detail(tr('report.scopeAfter', phrase('Čo sa skutočne overilo')), r.residualScope),
    detail(tr('report.basisAfter', phrase('Dôvody a neistoty po opatreniach')), r.residualReason),
    detail(tr('report.next', phrase('Odôvodnenie a ďalší krok')), r.legalHighReason)
  ];
  const riskOwner = r => ownerText(r) || tr('report.noOwner', phrase('Treba určiť, kto za riziko zodpovedá.'));
  const controlDetails = c => {
    const risks = related(c.id).filter(hasRisk);
    return lines([
      detail(tr('report.controlStatus', phrase('Zavedenie a skúška')), controlState(c)),
      validity.controlIds.has(c.id) && validity.reason,
      risks.length ? detail(tr('report.associatedRisks', phrase('Prepojené riziká')), risks.map(name).join(' / ')) :
        tr('report.unlinked', phrase('Opatrenie nie je priradené k riziku. Preverte, čo chráni.')),
      c.description, c.reason, detail(controlFields.critical, controlEnums.critical[c.critical]),
      sameText(c.method,c.criterion) ? detail(label('Postup a kritérium skúšky','Test method and criterion'),c.method) :
        detail(label('Postup skúšky','Test method'), c.method),
      !sameText(c.method,c.criterion) && detail(tr('report.criterion', phrase('Kritérium skúšky')), c.criterion),
      detail(tr('report.results', phrase('Zistenia zo skúšky')), c.results),
      detail(tr('report.limits', phrase('Čo zostalo neisté')), c.limits),
      ...evidenceRows(c), ownerText(c), detail(label('Termín zavedenia','Implementation deadline'), c.deadline),
      detail(controlFields.verifier,c.verifier),
      detail(controlFields.remediation, c.remediation), detail(controlFields.retest, c.retest)
    ]);
  };
  const addTasks = () => {
    if (tasks.length) add(line(tr('report.tasks', phrase('Úlohy na overenie')) + ' · ' + tasks.length,
      tasks.map(t => '- ' + esc(taskText(t))).join('\n')));
  };
  add('# ' + esc(p.name));
  add('**' + title + '** · ' + reportDate(p.updatedAt) + ' · ' + (issues.length ?
    tr('report.open', phrase('Otvorené body na posúdenie')) : tr('report.review', phrase('Na odbornú kontrolu'))));
  redaction();
  if (mode === 'plan') {
    actionPlan(compact);
    return finish();
  }
  if (mode !== 'audit') {
    if (describeFirst) add(line(label('Opis spracúvania zo screeningu','Processing as described at screening'), readable(esc(operation))));
    add(tr('report.responsibility', phrase('Stav dokumentu vyjadruje úplnosť záznamov. Posúdenie aj rozhodnutie o konkrétnej fáze patria prevádzkovateľovi.')));
    const first=[];
    for (const w of warnings) {
      // The screening itself enumerates its gaps in 0.5. All remaining
      // checks have a place even if the opening overview fills up.
      if(bodyOnly && w.path.startsWith('screening.') && p.screening) continue;
      const important=w.severity==='blocker' || w.path==='decision.conflict' || w.path.endsWith('.high');
      (bodyOnly && !important ? laterWarnings : first).push(w.message);
    }
    if (bodyOnly && p.screening && !complete(p,'F09')) first.push(label(
      'Screening zostáva otvorený. Pozrite dôvody a neuzavreté otázky v časti 0.5.',
      'Screening remains open. See the reasons and unresolved items in section 0.5.'));
    if(laterWarnings.length) first.push(label('Ďalšie upozornenia sú v časti 6.','See section 6 for further checks.'));
    if (first.length) add(line(label('Upozornenia na preverenie', 'Checks requiring review'),
      [...new Set(first)].map(message => '- ' + esc(message)).join('\n')));
  }
  if (mode === 'summary' || mode === 'all') {
    if (mode === 'all') add('## ' + tr('report.decisionSummary', phrase('Zhrnutie pre rozhodnutie')));
    add(line(tr('report.decisionState', phrase('Stav rozhodnutia')), p.decision.state ?
      tr('report.recordedDecision', phrase('Záznam prevádzkovateľa')) + ' · ' + decisionEnums.state[p.decision.state] :
      decisionLabel(p)));
    if (p.decision.scope) add(line(tr('report.decisionScope', phrase('Rozsah rozhodnutia')), esc(p.decision.scope)));
    add(line(tr('report.decidedBy', phrase('Kto a kedy rozhodol')), esc([p.decision.actor, p.decision.authority, p.decision.date]
      .filter(Boolean).join(' · '))));
    add(links('decision'));
    for (const gate of s.gates) {
      const data = p.gates[gate.id];
      if (validity.gateNotes[gate.id] || data.result === 'blocked' || data.result === 'unproven' || data.applicability === 'uncertain')
        add(line(gate.title + ' · ' + gateEnums.result[data.result], lines([
          validity.gateNotes[gate.id],
          data.applicability === 'uncertain' && tr('report.gateUncertain', phrase('Treba preveriť, či sa podmienka uplatní.')),
          data.reason, data.condition, ownerText(data), data.evidence
        ]) || tr('report.gateMissing', phrase('Doplňte dôvod a ďalší krok.'))));
    }
    for (const id of ['F01','F03']) head(id);
    head('F10', tr('report.F10', phrase('Rozsah posúdenia')));
    head('F14', tr('report.F14', phrase('Účel spracúvania')));
    head('F19', label('Priebeh spracúvania a zásah človeka','Processing and human involvement'));
    head('F13', tr('report.F13', phrase('Dotknuté osoby a údaje')));
    head('F20');
    head('F09', tr('report.F09', phrase('Potreba posúdenia')));
    head('F25', tr('report.F25', phrase('Právny základ')));
    head('F26',tr('report.F26',phrase('Oprávnené záujmy')));
    head('F27', tr('report.F27', phrase('Citlivé údaje')));
    for (const id of ['F28','F32','F33','F35','F38']) head(id);
    head('F41', tr('report.F41', phrase('Posúdené alternatívy')));
    head('F42', tr('report.F42', phrase('Primeranosť')));
    head('F43');
    if (!p.risks.length && !hasNote(p,'F43')) add('**' + tr('overview.title', phrase('Riziká pre ľudí')) + '** · ' +
      tr('report.emptyRisks', phrase('Konkrétne scenáre ešte treba posúdiť.')));
    // A vertical register stays readable on narrow displays and printed pages.
    for (const [i, r] of p.risks.entries()) {
      add(line(riskLabel + ' ' + (i + 1) + ' · ' + recordTitle(r), lines([
        ...before(r), ...controlsFor(r), ...after(r), ...evidenceRows(r), riskOwner(r)
      ])));
    }
    head('F47');
    for (const [i, c] of p.controls.entries())
      add(line(controlLabel + ' ' + (i + 1) + ' · ' + recordTitle(c), controlDetails(c)));
    head('F48', tr('report.remaining', phrase('Zostávajúce riziká a neistoty')));
    for (const id of ['F49','F51','F52','F55']) head(id);
    head('F56', tr('report.consultation', phrase('Predchádzajúca konzultácia')));
    head('F57', tr('report.reasons', phrase('Dôvody rozhodnutia')));
    add(line(tr('report.advice', phrase('Rada zodpovednej osoby a reakcia prevádzkovateľa')), esc(decisionAdvice(p))));
    add(line(tr('report.conditions', phrase('Podmienky a termíny')), esc(p.decision.conditions)));
    add(line(tr('report.nextReview', phrase('Ďalšia kontrola')), esc(p.decision.review)));
    if (mode === 'summary') {
      addTasks();
      if (follow.counts) add(line(label('Otvorené doplnenia','Open follow-ups'),esc(follow.counts)));
    }
    const open = topics.filter(t => t.ids.some(id => questions[id] && !complete(p, id))).map(t => t.name);
    if (open.length) add('**' + tr('report.openTopics', phrase('Rozpracované témy')) + '** · ' + open.join(', ') + '.');
    if (issues.length) add(tr('report.reviewOpen',
      phrase('Pred rozhodnutím skontrolujte otvorené otázky, podklady a podmienky v úplnom posúdení a auditnej prílohe.')));
  }
  if (mode === 'full' || mode === 'all' || substantive) {
    // All 45 source headings retain their exact order and level. The new
    // assessment carries substantive evidence here, without the technical log.
    const extraRisk = presentFields(riskFields,['type','scope','phase','configuration','assumptions',
      'initialControls','critical','initialState','validation']);
    const extraResidual = presentFields(riskFields,['additionalControls','sideEffects','deadline','authority','decision','dpo','monitoring','refs']);
    const extraControl = presentFields(controlFields,['scope','criticalReason','testBranch','configuration',
      'prerequisites','observability','testData','cases','repetitions','positive','negative','metric','horizon','date','review','refs']);
    const reference = record => add(originText(recordSource(p,s,record,tr.locale)));
    if (s.fields.some(f=>!complete(p,f.id))) add(label(
      'Otvorené kroky a doplnenia podľa ďalšieho postupu nájdete za záverom v časti 6.',
      'Open steps and follow-ups grouped by next action appear after the conclusion in section 6.'));
    for (const node of s.nodes) {
      add('#'.repeat(node.level) + ' ' + node.title);
      const start = parts.length;
      for (const id of node.fields) {
        const val = text(id),
          st = status(id);
        if (val) add(line((provisional(p,id) || plainTitle(f(id), tr)) + (st ? ' · ' + st : ''), readable(esc(val))));
        if (substantive && id === 'F09' && p.screening)
          add(label('Kritériá, zoznamy a dôvody nájdete v prílohe k potrebe DPIA.', 'See the screening schedule for the criteria, lists and reasoning.'));
        if ((substantive || ['F03', 'F06'].includes(id)) && p.fields[id].refs.trim())
          add(line(id === 'F03' ? phrase('Evidencia') : id === 'F06' ? phrase('Dátum alebo podklad') : evidenceLabel,
            readable(esc(p.fields[id].refs))));
        add(links(id));
        if (id === 'F43' && p.risks.length)
          add(p.risks.map(r=>'- '+recordTitle(r)+(r.cause ? ' · '+esc(r.cause) : '')).join('\n'));
        if (id === 'F44') {
          for (const r of p.risks) {
            // Only translate the app's exact method identifier. The audit
            // retains the stored string. Never rewrite a custom method.
            const method = r.method===referenceMethod(s) ?
              label('Stupnica AgentDPIA (metodika ','AgentDPIA scale (methodology ')+s.methodology+
                label(') · závažnosť a pravdepodobnosť, po 4 stupne',') · severity and likelihood, four levels each') :
              r.method.trim() || label('Metóda a verzia chýbajú','Method and version missing');
            const horizon = r.horizon.trim() ? detail(label('Obdobie','Period'),r.horizon) :
              label('Obdobie chýba','Period missing');
            add(line(recordTitle(r),esc(method+' · '+horizon)));
          }
        }
        if (id === 'F49' && p.fields[id].status!=='na' && p.controls.length)
          add(p.controls.map((c,i)=>'- '+controlLabel+' '+(i+1)+' · '+recordTitle(c)+' · '+esc([
            ownerText(c) || label('Zodpovednosť neurčená','Owner not assigned'),
            detail(label('Termín zavedenia','Implementation deadline'),c.deadline) || label('Termín neurčený','No due date set'),
            detail(controlFields.verifier,c.verifier)
          ].filter(Boolean).join(' · '))).join('\n'));
        if (id === 'F53' && workplaceCheck(p) && (!complete(p,id) || tasks.some(task=>task.field===id))) {
          if (!complete(p,id)) add(line(label('Názory dotknutých osôb · čl. 35 ods. 9 GDPR',
            'Views of data subjects · GDPR Article 35(9)'),label(...viewsPrompt)));
          add(line(label('Na overenie · Zákonník práce SR § 12 ods. 2 a § 13 ods. 4',
            'Check required · Slovak Labour Code § 12(2) and § 13(4)'),workplaceQuestion(tr.locale)));
        }
        if (id === 'F52')
          add(line(label('K stanovisku DPO v zázname rozhodnutia','DPO advice in the decision record'),
            readable(esc(decisionAdvice(p)))));
        if (id === 'F46')
          for (const r of p.risks) {
            add(line(recordTitle(r), lines([detail(tr('report.baseline', phrase('Východisková ochrana')), r.baseline),
              ...before(r), ...evidenceRows(r), riskOwner(r)])));
            if (substantive) {
              add(show(r,extraRisk,riskEnums,esc));
              reference(r);
            }
          }
        if (id === 'F47')
          for (const c of p.controls) {
            add(line(recordTitle(c), controlDetails(c)));
            if (substantive) {
              add(show(c,extraControl,controlEnums,esc));
              reference(c);
            }
          }
        if (id === 'F48')
          for (const r of p.risks) {
            // The risk evidence and owner are common to both estimates. They
            // are already identified under the same record in section 4.1.c.
            add(line(recordTitle(r), lines([initialText(r), ...controlsFor(r), ...after(r), r.review,
              (r.evidence.trim() || related(r.id).some(hasEvidence)) &&
                label('Podklady k tomuto riziku sú v časti 4.1.c.', 'See section 4.1.c for the evidence linked to this risk.')
            ])));
            if (substantive) add(show(r,extraResidual,riskEnums,esc));
          }
        if (id === 'F57') {
          const pending = [];
          for (const gate of s.gates) {
            const data = p.gates[gate.id];
            if (!Object.values(data).some(value=>value.trim()) && !links(gate.id)) {
              pending.push(gate.title);
              continue;
            }
            if (substantive) add(line(gate.title, show(data, gateFields, gateEnums, esc) || phrase('Na posúdenie.')));
            else add('**' + gate.title + '** · ' + gateEnums.result[data.result] + (data.reason ? ' · ' + esc(data.reason) : ''));
            if(validity.gateNotes[gate.id]) add(esc(validity.gateNotes[gate.id]));
            add(links(gate.id))
          }
          if (pending.length) add(line(label('Neposúdené podmienky rozhodnutia','Decision conditions awaiting review'),
            pending.map(title=>'- '+title).join('\n')));
          const record = p.decision.dpo.trim() ? {...p.decision,dpo:label('Pozri časť 5.1.', 'See section 5.1.')} : p.decision;
          add(line(phrase('Rozhodnutie prevádzkovateľa'), [
            !record.state && decisionLabel(p),show(record, decisionFields, decisionEnums, esc)
          ].filter(Boolean).join('\n\n')));
          add(links('decision'));
        }
      }
      if (node.fields.length && start===parts.length) add(missingSection(node,p,follow));
    }
    if (laterWarnings.length) add(line(label('Ďalšie upozornenia na preverenie','Further checks'),
      [...new Set(laterWarnings)].map(message=>'- '+esc(message)).join('\n')));
    openQuestions(compact,{combined:mode==='all'});
  }
  if (mode === 'audit' || mode === 'all') {
    add('## ' + tr('report.audit', phrase('Auditná príloha')));
    add(phrase('Posúdenie vplyvu na ochranu osobných údajov — vlastné záznamy používateľa.'));
    add(phrase('Verzia metodiky ') + s.methodology + phrase(' · zdrojový stav ') + s.legalSourceStatus + phrase(' · záznam ') + esc(p.id) + phrase(' · revízia ') + p
      .revision + ' · ' + esc(p.updatedAt));
    add(
      phrase('SYN znamená autorskú adaptáciu alebo príklad, REF označuje zdroj. Otázky sprievodcu sú zjednodušené formulácie pôvodných položiek. Zvolené pomôcky samy osebe nepotvrdzujú skutkový ani právny záver.')
      );
    add(phrase('Podklady · ') + pin(base + '04-register-zdrojov.md', phrase('Register zdrojov')) + ' · ' + pin(base + '05-crosswalk-a-zdrojova-stopa.md',
      phrase('Mapa položiek')) + ' · ' + pin(base + '07-inventar-originalu-edpb.md', phrase('Inventár EDPB')));
    add(
      phrase('Porovnanie odhadov používa voliteľnú stupnicu SYN-M1 v [prílohe 09](podklady/dpia-agenticka-ai/09-firemny-postup-a-prilohy.md#syn-m1). Výsledok neurčuje právny záver.'));
    add(phrase('### Otvorené body'));
    if (issues.length) {
      add(phrase('Nevyplnené alebo neuzavreté položky sú zoskupené podľa témy. Vecnú správnosť a účinnosť opatrení musí preskúmať človek.'));
      for (const t of topics) {
        const pending = t.ids.filter(id => questions[id] && !complete(p, id));
        if (pending.length) add('**' + t.name + '** · ' + pending.join(', '));
      }
      const other = new Map();
      const warned = new Set(warnings.map(w => w.path));
      for (const issue of issues) {
        const [type, id] = issue.path.split('.');
        if (type === 'fields' || type === 'tasks' || warned.has(issue.path)) continue;
        const label = ({
          worksheets: phrase('Doplňujúce karty'),
          dispositions: phrase('Posúdenie scenárov'),
          risks: phrase('Riziká'),
          controls: phrase('Opatrenia a skúšky'),
          evidence: phrase('Podklady'),
          gates: phrase('Podmienky rozhodnutia'),
          decision: phrase('Rozhodnutie'),
          changes: phrase('Zmeny')
        })[type] || phrase('Skontrolovať');
        if (!other.has(label)) other.set(label, new Set());
        other.get(label).add(type === 'worksheets' || type === 'dispositions' || type === 'gates' ? id : issue.message);
      }
      for (const [key, items] of other) add(line(key, [...items].map(esc).join(' · ')));
      for (const warning of warnings)
        if (!['tasks', 'changes'].includes(warning.path.split('.')[0])) add(phrase('**Preveriť** · ') + esc(warning.message));
    } else add(phrase('Kontrola vyplnenia nenašla medzery. Výsledok nepotvrdzuje súlad ani povolenie začať.'));
    for (const [i,t] of (g?.tasks || []).entries()) add(line((t.done ? phrase('Vybavená úloha') : phrase('Otvorená úloha'))+' '+(i+1), esc([t.field, t.question, t.owner, t.due, t
      .reply
    ].filter(Boolean).join(' · '))));
    for (const x of g?.changes || []) add(line(phrase('Zmena · ') + x.field + ' · ' + x.date, esc([changeMessage(x), phrase('Pred zmenou'), displayPrevious(x), x
      .resolution ? phrase('Výsledok kontroly · ') + x.resolution : phrase('Na nové posúdenie')
    ].join('\n\n'))));
    for (const row of g?.decisionReview?.history||[]) add(line(
      label('Overenie po zmene','Review after a change')+' · '+row.at,esc(subjectList(row.flags,tr.locale)+' · '+row.note)));
    add(phrase('### Odpovede a zdroje'));
    add(auditIntro(follow));
    for (const item of s.fields) {
      const a = p.fields[item.id];
      const screeningStatus = item.id === 'F09' && p.screening && complete(p,item.id) ?
        label('Zaznamenané v screeningu','Recorded in screening') + ' · ' : '';
      add('**' + item.id + ' — ' + item.title + ' (SYN)** · ' + screeningStatus + progressLabel(p,item.id,tr.locale) + ' · ' +
        pin(item.source) + ' · ' + item.dt.join(
          ', '));
      add(questions[item.id][0]);
      add(esc(signalText(p,item.id,tr.locale)));
      const statement=checkText(item.id);
      if(statement) add(esc(statement));
      add(auditRoute(follow.byId.get(item.id),{p,esc,pin,f}));
      const used=contextHistory(p,item.id,tr.locale);
      if(used) add(line(label('Pôvod vloženého textu a kontroly','Inserted text and review history'),esc(used)));
      const supplier = supplierText(p,item.id,tr.locale);
      if (supplier) add(esc(supplier));
      if (item.id==='F25') {
        add(line(basisCaption(tr.locale),a.choices.map(id=>esc(id+' · '+basisOption(id,tr))).join(' · ')));
        if (a.status!=='na') add(factsGap(p,item.id));
      } else add(line(phrase('Vybrané pomôcky'), a.choices.map(id => esc(item.options.find(o => o.id === id).label)).join(' · ')));
      const extra=extraText(p,item.id,tr);
      add(line(phrase('Údaje zo sprievodcu'), esc(mode==='all' && item.id==='F09' ? displayOperation(extra) : extra)));
      if (item.id === 'F19' && g?.send === 'unknown') add(phrase('Oprávnenie na odoslanie · zatiaľ neznáme.'));
      add(line(phrase('Odpoveď'), esc(item.id === 'F14' ? purposeView.fields.F14.text : a.text)));
      add(line(phrase('Odôvodnenie'), esc(a.reason)));
      add(line(phrase('Podklady'), esc(a.refs)));
      add(links(item.id));
      add(item.refs.join('\n\n').replaceAll('](04-register-zdrojov.md', '](' + materialRoot() + base + '04-register-zdrojov.md'));
    }
  }
  if (substantive || mode === 'audit' || mode === 'all') {
    // Supporting schedules follow the template body. The separate audit view
    // retains canonical identifiers, the change log and the full source trace.
    const group = title => add(substantive ? '---\n\n**' + title + '**' : '## ' + title);
    const section = title => add(substantive ? '**' + title + '**' : '### ' + title);
    group(substantive ? label('Podklady k posúdeniu','Supporting schedules') : label('Karty a prílohy 09','Worksheets and annexes (09)'));
    if (substantive) {
      add(label('Stav metodiky', 'Methodology') + ' · ' + s.methodology + ' · ' + s.legalSourceStatus +
        ' · ' + pin(base+'04-register-zdrojov.md', phrase('Register zdrojov')));
      add(label('V auditnej prílohe nájdete podrobné odkazy, záznamy o zmenách a úplný zoznam kontrol.',
        'See the audit annex for detailed references, change records and the full list of checks.'));
    }
    for (const w of s.worksheets) {
      const a = projectedSheet(p,w.id);
      const title=w.title.replace(/^(K\d{2}|INFO-01|SYN-M1) /u,'');
      const sheetStatus = a.status==='na' && !a.reason.trim() ?
        label('Doplňte dôvod vylúčenia','Give the reason for exclusion') : answerStates[a.status];
      const untouched=!a.status && ![a.reason,a.text,a.refs,...Object.values(a.prompts)].some(v=>v.trim()) &&
        !Object.values(a.tables).some(rows=>rows.length) && !links(w.id);
      if(substantive && untouched && w.id!=='k02') {
        add(pin(w.source,title)+' · '+sheetStatus);
        continue;
      }
      section(substantive ? title : w.title);
      add(pin(w.source,substantive && w.id==='k02' ? phrase('Zdroj')+' · K02' : phrase('Zdroj')) + ' · ' + sheetStatus);
      if (substantive && w.id === 'k02') {
        const register = base + '04-register-zdrojov.md#';
        add([pin(f('F09').source,label('Posúdenie potreby DPIA', 'Screening methodology')),
          pin(register+'gdpr', label('Článok 35 GDPR', 'Article 35 GDPR')),
          pin(register+'wp248','WP248 rev.01'),pin(register+'edpb-t',label('Šablóna EDPB','EDPB template')),
          pin(register+'edpb-e',label('Vysvetlenia EDPB','EDPB explainer'))].join(' · '));
      }
      add(links(w.id));
      add(show(a, {
        reason: phrase('Odôvodnenie'),
        text: phrase('Záver'),
        refs: phrase('Podklady')
      }, {}, esc));
      for (const k of w.prompts) {
        const value = w.id==='k02' && k.id==='v0' ? displayOperation(a.prompts[k.id],bodyOnly && bySection || cite) : a.prompts[k.id];
        if (value.trim()) add(line(esc(k.label), readable(esc(value))));
      }
      for (const table of w.tables)
        for (const [i, row] of a.tables[table.id].entries()) {
          add('**' + esc(table.label) + ' · ' + (i + 1) + '**');
          row.values.forEach((v, j) => {
            if (v.trim()) add(line(esc(table.headers[j]), readable(esc(v))))
          });
        }
    }
    group(label('Výber rizík','Risk selection'));
    if(s.risks.some(r=>r.universal))add(label(
      'Pri autorských príkladoch zdroje vysvetľujú zásady. Konkrétnu situáciu, spôsob skúšky a výsledky doložte vlastnými podkladmi.',
      'For adapted examples the sources explain the principles. Provide your own evidence for the situation, test method and results.'));
    const unassessed = [];
    for (const r of s.risks) {
      const d = p.dispositions[r.id];
      const recordsForId=p.risks.filter(x=>x.sourceId===r.id);
      const local = [...new Set(recordsForId.map(names))];
      if (substantive && !d.status && !d.reason.trim() && !local.length) {
        unassessed.push(r.universal ? r.title+' · '+fullRef(r.principle) : pin(r.source,r.title));
        continue;
      }
      const title=local.length ? local.join(' / ') : r.title;
      const origins=recordsForId.length?recordsForId.map(x=>recordSource(p,s,x,tr.locale)):[r];
      const source=[...new Set(origins.map(src=>{
        if(src.universal)return (substantive?'':src.id+' · ')+fullRef(src.refs[0]);
        return title===src.title?pin(src.source,src.id) :
          pin(src.source,label('Príklad z katalógu ','Catalogue example ')+src.id+' · '+src.title);
      }))].join(' · ');
      add('**' + title + '** · ' + ({
        '': phrase('Otvorené'),
        yes: phrase('Relevantné'),
        no: phrase('Vylúčené'),
        uncertain: phrase('Neisté')
      })[d.status] + ' · ' + source + (d.reason ? '\n\n' + esc(d.reason) : ''));
    }
    if (unassessed.length) add(line(label('Neposúdené scenáre','Scenarios still to assess') + ' · ' + unassessed.length,
      unassessed.map(title=>'- '+title).join('\n')));
    for (const [label, arr, fields, enums] of [
        [phrase('Riziká pre ľudí'), p.risks, riskFields, riskEnums],
        [phrase('Opatrenia a skúšky'), p.controls, controlFields, controlEnums],
        [phrase('Register podkladov'), p.evidence, evidenceFields, evidenceEnums]
      ]) {
      // Risks, safeguards and decisions already appear in the main DPIA.
      if (substantive && arr !== p.evidence) continue;
      group(label);
      if (!arr.length) add(phrase('Bez pridaných záznamov.'));
      for (const r of arr) {
        section(recordTitle(r));
        if (!substantive) add(phrase('Označenie · ') + esc(r.id));
        add(originText(recordSource(p,s,r,tr.locale),true));
        add(show(r, fields, enums, esc));
        if(validity.reason && (validity.riskIds.has(r.id)||validity.controlIds.has(r.id))) add(esc(validity.reason));
        if (r.classes?.length) add(phrase('Druh podkladu · ') + r.classes.map(k => evidenceClasses[k]).join(' · '));
        for (const l of g?.links || [])
          if (l.from === r.id || l.to === r.id) {
            const id = l.from === r.id ? l.to : l.from,
              x = records.find(item => item.id === id);
            add(phrase('Prepojenie · ') + (substantive && x ? names(x) : (x ? names(x) + ' · ' : '') + esc(id)));
          }
      }
    }
    if (substantive) {
      add(label('Externé súbory s dôkazmi sú uložené osobitne. Zdrojové odkazy smerujú na sprievodné súbory aplikácie.',
        'External evidence files are kept separately. Relative source links point to the materials bundled with the app.'));
      return finish();
    }
    add(phrase('## Podmienky rozhodnutia'));
    add(pin(base + '09-firemny-postup-a-prilohy.md#rozhodnutie', phrase('Metodika rozhodovania')));
    for (const gate of s.gates) {
      add('### ' + gate.id + ' ' + gate.title);
      if(validity.gateNotes[gate.id]) add(esc(validity.gateNotes[gate.id]));
      add(show(p.gates[gate.id], gateFields, gateEnums, esc) || phrase('Na posúdenie.'));
      add(links(gate.id))
    }
    add(phrase('## Rozhodnutie prevádzkovateľa'));
    add(links('decision'));
    if (!p.decision.state) add(decisionLabel(p));
    add(show(p.decision, decisionFields, decisionEnums, esc));
    add(
      phrase('Odkazy na podklady sú relatívne k súborom aplikácie. Externé dôkazy uchovávajte osobitne. Tento dokument neslúži na obnovenie údajov v aplikácii.')
      );
  }
  return finish();
}
