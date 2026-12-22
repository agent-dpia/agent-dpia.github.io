import {t, phrase, isDefaultText} from './i18n.js';
import {catalogName, recordTitle} from './catalog-names.js';
import {testGap} from './action-details.js';
import {riskEnums} from './definitions.js';
import {dependencyNotes} from './defaults.js';

// Presentation checks for F45–F50, F56, G03 and G04 (methodology, annex 09).
// Only structured links are used. A rating never decides the legal question.
// Rebuild on every read so language changes, imports and removals are reflected.
const say = (sk, en) => t.locale === 'en' ? en : sk;
const label = (p,r, fallback) => recordTitle(r)?.trim() || catalogName(r.sourceId,t,p) || r.code?.trim() || fallback;
const has = value => Boolean(value?.trim());
// F01 is free text. Compare its legal name line, without altering the answer.
// Retain the legal form, including forms written after a comma. Ambiguous
// differences are left for review rather than accepted on a partial match.
const namePart = text => text.replace(/[^\p{L}\p{N}]+/gu,' ').trim()
  .replace(/(^| )s ?r ?o$/u,'$1sro').replace(/(^| )a s$/u,'$1as');
const form = /^(?:sro|as|ltd|limited|plc|gmbh|ag|sa|sarl|bv|nv|oy|ab|sp z oo|sp z o o|srl|spa)$/u;
function controllerName(text) {
  const line = text.normalize('NFKC').trim().toLowerCase().split(/[\r\n]/u,1)[0]
    .replace(/^(?:prevádzkovateľ|controller)\s*:\s*/u,'');
  const [first,...rest] = line.split(/[,;|]/u);
  let name = namePart(first);
  if (rest.length && form.test(namePart(rest[0]))) name += ' ' + namePart(rest.shift());
  if (!rest.length) return name;
  const details = rest.join(' ');
  if (form.test(name.split(' ').at(-1)) || /[\d@]|\b(?:dpo|kontakt|contact|address|adresa|sídlo)\b/u.test(details)) return name;
  return namePart(line);
}
function differs(p) {
  const name = p.screening?.controller, answer = p.fields.F01.text;
  if (!has(name) || !has(answer)) return false;
  return controllerName(name) !== controllerName(answer);
}
const expired = (e, today) => {
  // Free-form validity conditions are for the reviewer. Only unambiguous ISO
  // dates are compared, and evidence stays valid through the specified day.
  const day = e.validUntil?.trim();
  return e.status === 'outdated' || (/^\d{4}-\d{2}-\d{2}$/.test(day) && day < today &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day));
};
function proofGap(row, items, today) {
  if (items.some(e => expired(e, today))) return 'outdated';
  if (items.some(e => e.status === 'failed')) return 'conflict';
  if (items.length ? items.some(e => e.status !== 'verified') : !has(row.evidence)) return 'unverified';
  return '';
}
function testStatus(c, proof) {
  if (c.validation === 'fail') return 'failed';
  if (c.validation === 'outdated') return 'outdated';
  if (!c.validation || c.validation === 'notdone') return 'pending';
  if (c.validation !== 'pass') return 'unverified';
  if (c.state !== 'implemented') return 'conflict';
  if (!has(c.results) || !has(c.criterion)) return 'unverified';
  if (c.critical === 'yes' && proof.some(e => e.status === 'verified' && (!has(e.content) || !has(e.scope))))
    return 'unverified';
  return '';
}
function explain(kind) {
  return {
    failed: say('Skúška zlyhala. Zaznamenajte nápravu a zopakujte skúšku.',
      'Test failed. Record the remedy and repeat the test.'),
    pending: say('Skúška ešte nemá výsledok. Doplňte ho po overení.',
      'Test result pending. Record the outcome after testing.'),
    unverified: say('Účinnosť nie je preukázaná. Skontrolujte kritérium, výsledok a podklady.',
      'Effectiveness is unverified. Check the criterion, result and evidence.'),
    outdated: say('Výsledok alebo podklad už nie je aktuálny. Overte platnosť a obnovte skúšku.',
      'The test result or evidence is out of date. Review validity and repeat the test.'),
    conflict: say('Údaje o zavedení, výsledku alebo podklade si odporujú. Porovnajte záznamy.',
      'Implementation, results or evidence disagree. Compare the records.')
  }[kind];
}

const historyKey = id => '[' + id + '] ';
export function displayPrevious(change) {
  return change.field === 'F48' && isDefaultText(change.message, dependencyNotes.F48) ?
    change.previous.replace(/^\[r_[a-z0-9-]+\] /,'') : change.previous;
}
export function consistencyIssues(p, today = new Date().toISOString().slice(0, 10)) {
  if (p.screenOnly) return [];
  const issues = [];
  const controls = new Map(p.controls.map(c=>[c.id,c]));
  const risks = new Map(p.risks.map(r=>[r.id,r]));
  const proof = new Map(p.evidence.map(e=>[e.id,e]));
  const attached = new Map(), exposed = new Map();
  const collect = (index,key,value) => {
    if (!index.has(key)) index.set(key,new Set());
    index.get(key).add(value);
  };
  for (const {from,to} of p.guide?.links || []) {
    if (risks.has(from) && controls.has(to)) collect(exposed,to,from);
    if (proof.has(to)) collect(attached,from,proof.get(to));
  }
  const actionRows = p.system?.actions || [];
  for (const {details:d} of actionRows) {
    if (!d) continue;
    // An action can be the sole recorded connection between a risk and its
    // safeguard. This signals a possible dependency without editing the links.
    for (const control of d.controlIds) for (const risk of d.riskIds) collect(exposed,control,risk);
  }
  const affected = new Set();
  function testIssue(info, c, kind, riskIds, name) {
    const critical = c?.critical === 'yes';
    const prefix = critical ? say('Kritické opatrenie', 'Critical safeguard') : say('Overenie', 'Verification');
    const disagreement = info.actionId && kind === 'failed' && c?.validation === 'pass' ?
      say('Pri opatrení je zaznamenaný úspech. Porovnajte rozsah oboch skúšok.',
        'The safeguard is marked as passed. Compare the scope of both tests.') : '';
    const impact = riskIds.length ? say('Preverte súvisiaci odhad a záver podľa článku 36.',
      'Revisit the related estimate and Article 36 assessment.') : '';
    issues.push({...info, source:info.actionId ? 'action' : 'control', controlId:c?.id, riskIds, critical, kind,
      severity:critical ? 'blocker' : 'review',
      message:[prefix + ' · ' + name + ' · ' + explain(kind), disagreement, impact].filter(Boolean).join(' ')});
    for (const id of riskIds) affected.add(id);
  }
  p.controls.forEach((c,i)=>{
    const files = [...(attached.get(c.id) || [])];
    const kind = testStatus(c, files) || proofGap(c, files, today);
    if (!kind) return;
    const ids = [...(exposed.get(c.id) || [])];
    if (kind === 'pending' && c.critical !== 'yes' && !ids.some(id => {
      const r = risks.get(id);
      return r?.legalHigh === 'no' || r?.residualBasis === 'validated';
    })) return;
    testIssue({path:'controls.'+c.id+'.consistency',route:'controls/'+i+'/validation'}, c, kind, ids,
      label(p,c,say('Opatrenie ', 'Safeguard ') + (i+1)));
  });
  actionRows.forEach(({details:d},i)=>{
    if (!d) return;
    d.tests.forEach((trial,j)=>{
      const c = controls.get(trial.controlId), file = proof.get(trial.evidenceId);
      const kind = trial.status === 'fail' ? 'failed' :
        !trial.status || trial.status === 'planned' ? 'pending' :
        file && expired(file,today) ? 'outdated' :
        trial.status === 'pass' && c?.validation === 'fail' ? 'conflict' :
        testGap(p,trial,t,d) ? 'unverified' : '';
      if (!kind) return;
      const ids = [...new Set([...d.riskIds,...(exposed.get(trial.controlId) || [])])];
      const name = [say('Úkon ','Action ')+(i+1), say('skúška ','test ')+(j+1), trial.name.trim(),
        c && label(p,c,c.sourceId)].filter(Boolean).join(' · ');
      testIssue({path:'actions.'+i+'.test.'+j+'.consistency',route:'guide/F19/tests/'+(i+1),actionId:d.id},
        c, kind, ids, name);
    });
  });
  const pending = new Set();
  for (const change of p.guide?.changes || []) {
    if (change.field !== 'F48' || has(change.resolution) || !isDefaultText(change.message,dependencyNotes.F48)) continue;
    const id = /^\[(r_[a-z0-9-]+)\] /.exec(change.previous)?.[1];
    if (id) pending.add(id);
  }
  p.risks.forEach((r,i)=>{
    if (affected.has(r.id)) return;
    const evidence = [...(attached.get(r.id) || [])];
    const gap = proofGap(r,evidence,today);
    let kind, reason;
    if (pending.has(r.id)) {
      kind = 'conflict';
      reason = say('Záznam sa zmenil. Uzavrite kontrolu skoršieho záveru v časti Na overenie.',
        'The record changed. Review the earlier conclusion in To verify.');
    } else if (r.legalHigh === 'no' && r.residualBasis === 'projected') {
      kind = 'projection';
      reason = say('Odhad je iba predpoklad. Potvrďte aktuálne riziko a postup podľa článku 36 nezávisle od predpokladu.',
        'This is a projection. Review current risk and Article 36 separately from the forecast.');
    } else if ((r.residualBasis === 'validated' && gap) ||
        (r.legalHigh === 'no' && (!r.residualLevel || r.residualLevel === 'unknown' || !r.residualBasis ||
          !has(r.legalHighReason) || gap))) {
      kind = gap || 'unverified';
      reason = kind === 'outdated' ? say('Podklad už nie je aktuálny. Preverte záver a postup podľa článku 36.',
        'The evidence is out of date. Review the conclusion and Article 36.') :
        say('Doplňte podklad a dôvody odhadu. Preverte posúdenie vysokého rizika a postup podľa článku 36.',
          'Check the evidence and reasons for the estimate. Review high risk and Article 36.');
    }
    if (!kind) return;
    issues.push({source:'risk',riskIds:[r.id],critical:false,kind,severity:'review',
      path:'risks.'+r.id+'.consistency',route:pending.has(r.id)?'todo':'risks/'+i+'/legalHigh',
      message:label(p,r,say('Riziko ', 'Risk ')+(i+1))+' · '+reason});
  });
  if (differs(p)) issues.push({
    source:'screening', riskIds:[], critical:false, kind:'controller', severity:'review',
    path:'fields.F01.consistency', route:'guide/F01',
    message:say('Označenie prevádzkovateľa sa líši od screeningu. Porovnajte obe odpovede a vysvetlite rozdiel.',
      'The controller details differ from screening. Compare the two entries and explain the difference.')
  });
  return issues;
}

// Snapshots live in the existing F48 change log and travel in prior-format
// backups. Reading a record, switching language and rendering reports are pure.
// Store meaningful transitions only, never a new entry for every keystroke.
function currentReview(p) {
  const snapshot = new Map();
  if (p.screenOnly || !p.guide || !p.risks.length) return snapshot;
  for (const [i,r] of p.risks.entries()) {
    if (!r.legalHigh && r.residualBasis !== 'validated') continue;
    snapshot.set(r.id, {
      title:label(p,r, say('Riziko ', 'Risk ')+(i+1)),
      level:r.residualLevel, basis:r.residualBasis, reason:r.residualReason,
      judgment:r.legalHigh, why:r.legalHighReason, findings:new Set()
    });
  }
  if (snapshot.size) for (const finding of consistencyIssues(p)) {
    if (finding.source !== 'action' && finding.source !== 'control') continue;
    for (const id of finding.riskIds) {
      snapshot.get(id)?.findings.add([finding.actionId || '',finding.controlId || '',
        finding.kind,finding.critical].join('/'));
    }
  }
  return snapshot;
}
function previousText(id,row) {
  return [
    historyKey(id) + row.title,
    row.level && (say('Odhad · ', 'Estimate · ') + riskEnums.residualLevel[row.level]),
    row.basis && riskEnums.residualBasis[row.basis],
    row.reason,
    row.judgment && (say('Zostáva vysoké riziko? ', 'Does high risk remain? ') + riskEnums.legalHigh[row.judgment]),
    row.why
  ].filter(Boolean).join('\n');
}
export function watchRiskReview(p) {
  let before = currentReview(p);
  return () => {
    const after = currentReview(p);
    for (const [id,old] of before) {
      const row = after.get(id);
      const revised = !row || ['judgment','basis','level'].some(key=>old[key] && row[key] !== old[key]);
      // Creating a draft safeguard should not immediately create a history item.
      // Failed tests, stale results and a downgrade from validated protection do.
      const adverse = row && [...row.findings].some(key => !old.findings.has(key) &&
        (old.basis==='validated' || /\/(failed|outdated|conflict)\//.test(key)));
      if (!revised && !adverse) continue;
      if (!p.guide || p.guide.changes.length >= 500) break;
      // Preserve the full answer at the first discrepancy. While it remains
      // unresolved, adding an owner or updating evidence must not duplicate it.
      const previous = previousText(id,old);
      if (p.guide.changes.some(x=>x.field==='F48' && !x.resolution.trim() && x.previous===previous)) continue;
      p.guide.changes.unshift({
        id:'h_'+crypto.randomUUID(), field:'F48', date:new Date().toISOString(),
        message:phrase(dependencyNotes.F48), previous, resolution:''
      });
    }
    before = after;
  };
}
