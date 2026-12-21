import { t } from './i18n.js';
import {screeningGap} from './projections.js';
import {screenIssues, screenText} from './screening.js';
import {purposeText, purposeGaps} from './purposes.js';
import { actionGap, systemDescription, actionIssues } from './system.js';
import { significantAutomation, criticalAction } from './project.js';
import { catalogName } from './catalog-names.js';
import { skQuestions, friendly } from './locales/sk-guide.js';
// The guide is a presentation layer. The source schema fixes the original order,
// definitions and option identifiers used in storage, backups and the audit annex.
import {
  estimate,
  factsText,
  factsGap
} from './assessment.js';
const groups = [
  ['Úloha a účel systému', '14 19 10 01 03 04 05 06 07 08 09 11 12'],
  ['Ľudia, údaje a prístupy', '13 16 17 18 20 21 22 23 02 15 24'],
  ['Právny základ a práva ľudí', '25 26 27 36 33 28 29 30 31 32 34 35 37 38 39'],
  ['Nevyhnutnosť a primeranosť', '40 41 42'],
  ['Riziká pre ľudí', '43 44 45 risks 46'],
  ['Ochrana a jej overenie', '47 controls evidence 48 49 50'],
  ['Konzultácie a rozhodnutie', '51 52 53 54 55 56 57 gates']
];
export const topics = groups.map(([name, ids], i) => ({
  name: t('topics.' + (i+1), name),
  ids: ids.split(' ').map(id => id.length === 2 ? 'F' + id : id)
}));
export const order = topics.flatMap(t => t.ids);
export const topicFor = id => topics.find(t => t.ids.includes(id));
export const specials = {
  risks: 'Vybrať a posúdiť riziká',
  controls: 'Navrhnúť ochranu a skúšky',
  evidence: 'Doložiť výsledky',
  gates: 'Skontrolovať podmienky a zapísať rozhodnutie'
};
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
export const questions = Object.fromEntries(Object.entries(skQuestions).map(([id,[question,help]]) =>
  [id, [t('guide.' + id + '.question', question), t('guide.' + id + '.help', help)]]));
export const nameOf = id => questions[id]?.[0] || specials[id] || 'Ďalšia otázka';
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
export const sendLabels = {
  person: 'Správu skontroluje a odošle pracovník.',
  agent: 'Agent môže odoslať správu bez predchádzajúcej kontroly človekom.',
  none: 'Posielanie správ nie je súčasťou úlohy.',
  unknown: 'Zatiaľ neviem.'
};
export const checkLabels = {
  edit: 'Pracovník môže návrh upraviť.',
  stop: 'Pracovník môže odoslanie zastaviť.',
  only: 'Pracovník môže iba potvrdiť odoslanie.'
};
export const recipients = {
  account: 'Adresa pochádza z overeného účtu priradeného k prípadu.',
  message: 'Agent preberá adresu z prijatej správy.',
  other: 'Iný spôsob výberu príjemcu'
};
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
      trim(result) && translate('purpose.result', 'Úlohou systému je {result}.', {result:trim(result)}),
      trim(people) && translate('purpose.people', 'Služba je určená pre {people}.',
        {people:sk ? trim(people).replace(/^pre\s+/iu,'') : trim(people)}),
      trim(data) && translate('purpose.data', 'Na tento účel systém používa {data}.', {data:trim(data)}),
      trim(why) && (sk && /^aby /i.test(why.trim()) ? 'Tieto údaje potrebuje, aby ' + trim(why).slice(4) + '.' :
        translate('purpose.reason','{why}.',{why:trim(why)}))
    ].filter(Boolean).join(' ');
    if (p.purposes?.some(row=>row.name===result && row.people===people && row.data===data && row.why===why)) return statement;
    return [narrative,statement].filter(Boolean).join('\n\n');
  }
  if (id !== 'F19') return '';
  const system = systemDescription(p.system, translate, p);
  if (!g.send || g.send === 'unknown') return system;
  const sender = [translate('sending.'+g.send, sendLabels[g.send]),
    ...(g.send === 'person' ? g.checks.map(k => translate('worker.'+k, checkLabels[k])) : []),
    g.send === 'agent' && g.recipient && g.recipient !== 'other' ?
      translate('recipient.'+g.recipient, recipients[g.recipient]) : '', g.detail.trim()
  ].filter(Boolean).join(' ');
  return [sender, system].filter(Boolean).join('\n\n');
}
// Explanations in the guide are keyed to the immutable option IDs.
// The audit annex always uses the source wording.
export const plainOption = (o, translate = t) => translate('options.'+o.id,
  friendly[o.id] || o.label.replace(/^Príklad na konkretizovanie: /, ''));
export const plainTitle = (f, translate = t) => translate('fields.'+f.id, ({
  F06: 'Verzia posúdenia',
  F09: 'Potreba posúdenia',
  F13: 'Ľudia a ich údaje',
  F14: 'Účel spracúvania',
  F19: 'Čo robí systém a čo človek',
  F21: 'Súčasti systému',
  F23: 'Čo si systém pamätá',
  F33: 'Automatizované rozhodovanie',
  F44: 'Spôsob hodnotenia rizík',
  F45: 'Východisková ochrana',
  F46: 'Riziká pred ďalšími opatreniami',
  F48: 'Zostávajúce riziká a neistoty',
  F51: 'Rada zodpovednej osoby'
})[f.id] || f.title);
export function selection(f, a, translate = t) {
  return f.options.filter(o => a.choices.includes(o.id)).map(o=>plainOption(o,translate));
}
export function fieldText(p, f, translate = t) {
  const a = p.fields[f.id];
  if (a.status==='na' && (purposeApplies(p,f.id) || (f.id==='F09' && p.screening))) return [
    'Preverte vylúčenie otázky pri súčasnom zázname.',a.reason.trim(),extraText(p,f.id,translate)
  ].filter(Boolean).join('\n\n');
  if (a.status === 'na') return a.reason.trim() ? 'Netýka sa tohto prípadu. ' + a.reason.trim() : '';
  return [extraText(p, f.id, translate), a.text.trim(), a.reason.trim() && 'Odôvodnenie\n' + a.reason.trim()].filter(Boolean).join('\n\n');
}
export function purposeApplies(p,id) {
  return !!p.purposes?.length && (id==='F14' || id==='F25' || (id==='F26' && p.purposes.some(row=>row.basis==='f')));
}
export function fieldGap(p, id) {
  const a = p.fields[id],
    g = p.guide;
  if (id === 'F09' && p.screening) return screeningGap(p);
  if (a.status === 'na' && purposeApplies(p,id)) return 'Pri tejto otázke sú vyplnené konkrétne účely. Preverte dôvod vylúčenia.';
  if (a.status === 'na') return a.reason.trim() ? '' : 'Vysvetlite, prečo sa otázka na tento prípad nevzťahuje.';
  if (id === 'F09') {
    const gap = screeningGap(p);
    return gap;
  }
  if (purposeApplies(p,id)) {
    const missing = purposeGaps(p,id)[0];
    if (missing) return missing;
    if (id === 'F25') return factsGap(p,id);
    if (id === 'F26' || !g || !Object.values(g.purpose).some(v=>v.trim())) return '';
  }
  if (id === 'F14') {
    if (g && Object.values(g.purpose).some(v => v.trim())) {
      for (const [k, msg] of Object.entries({
          result: 'Aký konkrétny výsledok má systém dosiahnuť?',
          people: 'Pre koho má systém úlohu vykonať?',
          data: 'Ktoré údaje bude potrebovať?',
          why: 'Prečo potrebuje práve tieto údaje?'
        }))
        if (!trim(g.purpose[k])) return msg;
      if (generic(g.purpose.result)) return 'Oblasť činnosti nestačí. Čo presne má systém urobiť?';
      return '';
    } else if (!a.text.trim() || generic(a.text)) return 'Doplňte konkrétny výsledok, pre koho je určený a prečo naň potrebujete údaje.';
  }
  if (id === 'F19' && p.system) {
    const gap = actionGap(p.system);
    if (gap) return gap;
    if (p.system.actions.length && (!g?.send || g.send === 'none')) return '';
  }
  if (id === 'F19' && g?.send) {
    if (g.send === 'unknown') return 'Zistite, kto má povolené odosielať správy.';
    if (g.send === 'person' && !g.checks.length && !g.detail.trim()) return 'Čo môže pracovník s návrhom naozaj urobiť?';
    if (g.send === 'agent' && (!g.recipient || (g.recipient === 'other' && !g.detail.trim()))) return 'Ako agent určuje príjemcu správy?';
    if (g.send !== 'none') return '';
  }
  if (id === 'F03' && !a.refs.trim() && a.text.trim() && !/\d|https?:|evidenc|záznam/iu.test(a.text))
    return 'Doplňte označenie alebo odkaz na záznam v evidencii.';
  if (id === 'F06' && a.text.trim() && !/\d{4}/.test(a.refs + ' ' + a.text))
    return 'Uveďte dátum posúdenia aj s rokom.';
  const gap = factsGap(p, id);
  if (gap) return gap;
  if (id === 'F20' && g?.facts?.flows.length) return '';
  if (id === 'F16' && a.choices.length) return '';
  if (id === 'F13' && !a.text.trim() && a.choices.length) {
    const groups = a.choices.filter(k => Number(k.slice(-2)) >= 12);
    const data = a.choices.filter(k => Number(k.slice(-2)) < 12);
    if (!groups.length) return 'Doplňte aj skupinu ľudí, ktorej sa údaje týkajú.';
    if (!data.length) return 'Vyberte aj údaje, ktoré sa o týchto ľuďoch používajú.';
    if (groups.length > 1) return 'Priraďte údaje ku každej skupine ľudí. Ktoré údaje spracúvate o kom?';
    if (data.every(k => Number(k.slice(-2)) >= 7)) return '';
    return 'Spresnite obsah údajov pre vybranú skupinu ľudí.';
  }
  if (!a.text.trim()) return a.choices.length ? 'Doplňte, ako vybrané možnosti platia vo vašom prípade.' : nameOf(id);
  return '';
}

function generic(s) {
  return /^(zákaznícka podpora|použitie ai|interné vyhľadávanie|triedenie požiadaviek|príprava dokumentov|plánovanie pracovných úloh|zlepšenie služby|ai|podpora)$/iu
    .test(trim(s))
}
export function complete(p, id) {
  const a = p.fields[id];
  return (a.status === 'answered' || a.status === 'na' || (id === 'F09' && !!p.screening)) && !fieldGap(p, id) && !p.guide?.tasks.some(t => t.field === id && !t.done);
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
      flag('screening.'+step+'.conflict','Potreba DPIA · '+issues[0].message +
        (issues.length>1 ? ' (ďalšie otvorené body v kroku: '+(issues.length-1)+')' : ''), 'screening/'+step);
    }
  } else if (p.fields.F09.status==='answered' && screeningGap(p)) {
    flag('fields.F09.conflict',screeningGap(p),'guide/F09');
  }
  if (p.purposes?.length) {
    for(const id of ['F14','F25','F26']) {
      if (!purposeApplies(p,id)) continue;
      const gap=purposeGaps(p,id)[0];
      if(gap) flag('purposes.'+id+'.conflict',gap,'guide/'+id);
    }
    if(p.worksheets.k03.status==='na') flag('worksheets.k03.conflict','Pri zaznamenaných účeloch zostala vylúčená karta zákonnosti. Preverte jej stav.', 'worksheets/k03');
    if(p.fields.F36.status==='na' && p.purposes.some(row=>row.basis==='a')) flag('fields.F36.conflict','Pri niektorom účele ste uviedli súhlas. Preverte jeho podmienky.', 'guide/F36');
  }
  if(p.system?.actions.length) actionIssues(p).forEach((message,i)=>flag('actions.'+i+'.conflict',message,'guide/F19'));
  if (g?.facts && (g.facts.law || g.facts.link) && !picked('F25', 3)) flag('fields.F25.conflict',
    'Pri právnom základe zostal predpis bez voľby právnej povinnosti. Skontrolujte dôvod a uložený text.', 'guide/F25');
  if (significantAutomation(p.system)) {
    if (!complete(p, 'F33'))
      flag('fields.F33.conflict','Systém vykonáva samostatný úkon. Overte jeho účinok na človeka a možnosť zasiahnuť ešte pred rozhodnutím.', 'guide/F33');
    if (!complete(p, 'F22'))
      flag('fields.F22.conflict','Preverte oprávnenia na samostatný úkon a kde sa vynucujú.', 'guide/F22');
  }
  if (g) {
    if (['none', 'person'].includes(g.send) && picked('F22', 9)) flag('fields.F22.conflict',
      'Pri postupe agent správu sám neodosiela, ale medzi oprávneniami má odosielanie správ. Preverte rozdiel.', 'guide/F22');
    if (g.send === 'agent' && p.fields.F22.status === 'na') flag('fields.F22.conflict',
      'Agent môže odosielať správy. Preverte, prečo sa naň oprávnenia nevzťahujú.', 'guide/F22');
    g.tasks.filter(t => !t.done).forEach(t => flag('tasks.' + t.id, t.question || 'Otvorená otázka na overenie.', 'todo'));
    g.changes.filter(x => !x.resolution.trim()).forEach(x => flag('changes.' + x.id, x.message, 'todo'));
  }
  for (const [a, i, b, txt] of [
      ['F25', 6, 'F26', 'Vybrali ste oprávnený záujem. Skontrolujte dôvod vynechania jeho posúdenia.'],
      ['F25', 1, 'F36', 'Zvolili ste súhlas. Skontrolujte dôvod vynechania podmienok súhlasu.'],
      ['F13', 6, 'F27', 'Citlivé údaje sú vo výbere, no ich podmienky ste vylúčili.'],
      ['F20', 3, 'F23', 'Uvádzate pamäť alebo záznamy. Vysvetlite ich vynechanie.'],
      ['F02', 5, 'F34', 'Uvádzate ďalších sprostredkovateľov. Preverte zmluvy.']
    ])
    if (picked(a, i) && p.fields[b].status === 'na') flag('fields.' + b + '.conflict', txt, 'guide/' + b);
  for (const [id, a] of Object.entries(p.fields))
    if (a.status === 'na' && (a.choices.length || a.text.trim() || extraText(p, id))) flag('fields.' + id + '.conflict',
      'Pri vylúčenej otázke zostala aj vecná odpoveď. Skontrolujte ju.', 'guide/' + id);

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
        (r.title.trim() || catalogName(r.sourceId) || 'Riziko ' + (i + 1)) + ' · ' + e.name +
        (level ? ' zatiaľ nemožno vyhodnotiť. Doplňte chýbajúce podklady.' : ' nemá určený stupeň.'),
        'risks/' + i + '/' + stage + 'Level');
      if (e.pending) flag('risks.' + r.id + '.' + stage + '.conflict',
        (r.title || 'Riziko ' + (i + 1)) + ' · ' + e.name + '. ' + e.message, 'risks/' + i + '/' + stage + 'Level');
    }
    if (r.legalHigh === 'uncertain') flag('risks.' + r.id + '.high',
      (r.title || 'Riziko ' + (i + 1)) + ' · Či zostáva vysoké riziko pre ľudí, ešte nevieme. Uveďte, čo treba zistiť.', 'risks/' + i +
      '/legalHigh');
    if (r.sourceId && p.dispositions[r.sourceId]?.status === 'no') flag('risks.' + r.id + '.excluded',
      'Vylúčená situácia má zároveň pridané riziko. Skontrolujte dôvod vylúčenia.', 'risks/catalog/' + r.sourceId);
    if (r.residualBasis === 'validated' && linked(p, r.id).some(c => c.validation !== undefined && (c.state !== 'implemented' || c
        .validation !== 'pass'))) flag('risks.' + r.id + '.protection',
      'Odhad označený ako overený odkazuje na opatrenie bez doloženého zavedenia alebo úspešnej skúšky. Overte rozsah odhadu.', 'risks/' +
      p.risks.indexOf(r));
    if (r.legalHigh === 'yes') flag('risks.' + r.id + '.high', 'Zostáva vysoké riziko. Preverte postup podľa článku 36 pred spracúvaním.',
      'guide/F56');
    if (r.residualBasis === 'validated' && (!r.validation.trim() && !r.residualScope.trim() || unverified(r))) flag('risks.' + r.id +
      '.conflict', 'Pri overenom odhade treba doložiť rozsah skúšky aj overený podklad.', 'risks/' + p.risks.indexOf(r));
  }
  const riskIds = new Set(p.risks.map(r=>r.id));
  const assigned = new Set((g?.links || []).filter(edge=>riskIds.has(edge.from)).map(edge=>edge.to));
  for (const [i,c] of p.controls.entries()) {
    if (!assigned.has(c.id)) flag('controls.'+c.id+'.unlinked',
      (c.title.trim() || catalogName(c.sourceId) || 'Opatrenie ' + (i+1)) + ' · opatrenie nie je priradené k riziku. Preverte, čo chráni.', 'controls/'+i);
    if (c.validation === 'pass' && (c.state !== 'implemented' || !c.results.trim() || !c.criterion.trim() || unverified(c))) flag(
      'controls.' + c.id + '.conflict', 'Deklarovaný úspech vyžaduje zavedenie, kritérium, výsledky a overený podklad.', 'controls/' + p
      .controls.indexOf(c));
  }
  if (p.decision.state === 'phase' && (list.length || Object.values(p.gates).some(x => x.result !== 'clear' || !x.reason.trim() || !['yes',
      'no'
    ].includes(x.applicability)) || p.controls.some(c => c.critical === 'yes' && c.validation !== 'pass') || !complete(p, 'F56'))) flag(
    'decision.conflict',
    'V rozhodnutí je povolenie fázy, no podklady obsahujú otvorené otázky alebo prekážky. Tento rozpor musí vyriešiť prevádzkovateľ.',
    'gates');
  return list;
}
const pickedAny = (p, id, keys) => p.fields[id].status !== 'na' && keys.some(k => p.fields[id].choices.includes(k));
export function suggested(p) {
  const focused = new Map();

  function add(ids, why) {
    for (const id of ids.split(' '))
      if (!focused.has(id)) focused.set(id, why)
  }
  if (significantAutomation(p.system))
    add('R04 R05 R23', 'Systém koná samostatne. Preverte vplyv na človeka a účinnosť dohľadu.');
  if (p.system?.actions.some(a => criticalAction(a) && ['approval','automatic','unknown'].includes(a.authority)))
    add('R12 R13 R20', 'Systém môže meniť záväzky alebo vymazať údaje. Skontrolujte schválenie, zámenu osoby aj následky po zastavení.');
  if (p.system?.kind === 'classifier' || p.system?.actions.some(a=>a.type==='classify'))
    add('R01 R05', 'Pri triedení alebo hodnotení môže byť výsledok pre niektoré skupiny nespravodlivý.');
  if (pickedAny(p,'F13',['F13-01','F13-02','F13-10']) || p.guide?.recipient === 'message')
    add('R11', 'Preverte, či správa, príloha alebo iný vstup môže zmeniť pokyny pre systém.');
  if (pickedAny(p,'F13',['F13-12']))
    add('R06', 'Overte, či záznamy o používaní systému neumožnia sledovanie zamestnancov.');
  if (p.guide?.send === 'agent' || pickedAny(p,'F22',['F22-09'])) add('R12 R13 R16', 'Agent môže odosielať správy.');
  if (p.fields.F14.choices.includes('F14-07') || p.fields.F13.choices.includes('F13-13') || p.guide?.send === 'person') add('R13 R15',
    'Pri zákazníckych prípadoch môže dôjsť k zámene alebo chybe v odpovedi.');
  if (p.fields.F23.choices.length || p.fields.F20.choices.includes('F20-03')) add('R02 R14 R17 R24',
    'V opise je pamäť alebo uchovávanie údajov.');
  if (p.fields.F02.choices.length) add('R08 R09 R16', 'Do postupu sú zapojení dodávatelia.');
  if (pickedAny(p, 'F13', ['F13-15', 'F13-06'])) add('R10 R16', 'Preverte aj správy o ďalších ľuďoch a citlivé prílohy.');
  if (pickedAny(p, 'F33', ['F33-01', 'F33-02', 'F33-04'])) add('R04 R05 R07', 'Posudzujete rozhodovanie o ľuďoch.');
  if (pickedAny(p,'F22',['F22-02','F22-03','F22-04','F22-08','F22-10'])) add('R12 R20', 'Systém môže meniť údaje alebo spustiť ďalší úkon.');
  if (p.fields.F22.status !== 'na' && p.fields.F22.choices.length) add('R11 R19', 'Systém má prístup k nástrojom.');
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
