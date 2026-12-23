import {dpoExcluded} from './dpo-status.js';
import {validateDecisionReview} from './decision-review.js';
import {validOrigin} from './universal-risks.js';
import {appVersion,validAppVersion,isNewerApp} from './version.js';
import {assessmentView} from './scoped.js';
import {profileGap,validateProfile} from './profile.js';
import {originalSchema} from './editions.js';
import {t} from './i18n.js';
import {cueFields} from './adaptive-rules.js';
import {supplierKeys, answers as supplierAnswers, supplierLimit, detailLimit} from './supplier.js';
import {prompts as sharedPrompts} from './reuse.js';
import {steps, dependencies, stale, pendingFor} from './adaptive-state.js';
import {signals,signalAnswers} from './follow-ups.js';
import {canonicalSchema, schemaFor} from './editions.js';
import {phrase, inReport, language} from './i18n.js';
import {freshScreening, validateScreening, screenIssues, screenReport} from './screening.js';
import {validatePurposes} from './purposes.js';
import {validateActionDetails} from './system.js';
import {reportNotes} from './scope.js';
import {validateContext,reviewSources,stepNumber} from './context-ledger.js';
import {validateDrafting} from './context-state.js';
import {projectedSheet, usesNewFormat} from './projections.js';
import { createDeployment, assessmentRegistry, systemKinds, actionTypes, authorities, actionLimit } from './project.js';
import { catalogName, recordTitle, localisedRecords } from './catalog-names.js';
import {
  referenceLevel,
  flowKeys,
  openFacts
} from './assessment.js';
import {
  order,
  sendLabels,
  checkLabels,
  recipients,
  fieldGap,
  checks,
  linked
} from './guide.js';
import {
  generateReport
} from './report.js';
import {
  compatibleBinding
} from './compatibility.js';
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
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
// The five mutable project values and the release stamp fit in the reserved
// 2048 bytes, including escaped/unpaired UTF-16. An app update must not make
// an existing project at the 20 MiB boundary impossible to restore or save.
export const PROJECT_METADATA_RESERVE_BYTES = 2048;
const MUTABLE_METADATA = ['id', 'name', 'createdAt', 'updatedAt', 'revision'];
const utf8Bytes = value => new TextEncoder().encode(value).byteLength;
export const LIMITS = {
  projects: 100,
  records: 500,
  rows: 200,
  text: 30000
};
const idPattern = /^[a-z]_[a-z0-9-]{12,64}$/;
export const uid = (prefix = 'p') => `${prefix}_${crypto.randomUUID()}`;
const empty = fields => Object.fromEntries(Object.keys(fields).map(k => [k, '']));
export const answer = () => ({
  status: '',
  choices: [],
  text: '',
  reason: '',
  refs: ''
});
// A full deterministic semantic snapshot avoids relying on option IDs alone.
// This is provenance metadata, never a set of prefilled user answers.
export function sourceBinding(schema) {
  schema = canonicalSchema(schema);
  const semanticSnapshot = JSON.stringify([schema.version, schema.methodology, schema.legalSourceStatus, schema.nodes.map(n => [n.id, n
      .level, n.title, n.fields
    ]), schema.fields.map(f => [f.id, f.nodeId, f.title, f.question, f.source, f.options.map(o => [o.id, o.label])]), schema.worksheets
    .map(w => [w.id, w.title, w.source, w.prompts.map(p => [p.id, p.label]), w.tables.map(t => [t.id, t.label, t.headers])]), schema
    .risks.map(r => [r.id, r.title, r.type, r.source]), schema.controls.map(c => [c.id, c.testId, c.title, c.source]), schema.gates.map(
      g => [g.id, g.title])
  ]);
  return {
    schemaVersion: schema.version,
    sourceId: schema.sourceId,
    semanticSnapshot
  };
}

function bindingMatches(binding, expected) {
  if (binding.schemaVersion !== expected.schemaVersion) return false;
  if (binding.sourceId === expected.sourceId && binding.semanticSnapshot === expected.semanticSnapshot) return true;
  const c = compatibleBinding;
  if (expected.sourceId !== c.targetSourceId || binding.schemaVersion !== c.schemaVersion) return false;
  if (c.equivalentSourceIds.includes(binding.sourceId)) return binding.semanticSnapshot === expected.semanticSnapshot;
  if (binding.sourceId !== c.sourceId) return false;
  try {
    // Build the sole allowed stored snapshot from trusted current definitions.
    // The stored binding and user answers are never rewritten.
    const snapshot = JSON.parse(expected.semanticSnapshot);
    const field = snapshot[4][c.fieldIndex];
    const option = field[5][c.optionIndex];
    if (field[0] !== c.fieldId || option[0] !== c.optionId || option[1] !== c.targetLabel) return false;
    option[1] = c.sourceLabel;
    return binding.semanticSnapshot === JSON.stringify(snapshot);
  } catch {
    return false;
  }
}
export class SchemaMismatchError extends Error {
  constructor() {
    super(
      phrase('Táto DPIA patrí k inej verzii schémy, možností alebo zdrojových podkladov. Dáta sa nepreberú ani nepreinterpretujú. Použite pôvodnú verziu aplikácie alebo export pôvodných dát na riadenú obnovu.')
    );
    this.name = 'SchemaMismatchError';
  }
}
export function createProject(schema, name) {
  if (typeof name !== 'string' || !name.trim() || name.length > 200) throw Error(phrase('Zadajte názov DPIA (najviac 200 znakov).'));
  const shared = createDeployment(name);
  const project = modulesFor(schema).create(shared, ['dpia']);
  return flattenDpia(project.shared, project.assessments.dpia);
}

export function createScreening(schema, name) {
  return {...createProject(schema, name), screenOnly:true, screenStep:1, screening:freshScreening()};
}

export function continueToDpia(p) {
  if (!p.screening || p.screenOnly !== true) throw Error(phrase('Chýba samostatný screening.'));
  delete p.screenOnly;
  delete p.screenStep;
  p.fields.F09.status = screenIssues(p).length ? 'working' : 'answered';
  return p;
}

function blankDpia(schema) {
  return {
    binding: sourceBinding(schema),
    fields: Object.fromEntries(schema.fields.map(f => [f.id, answer()])),
    worksheets: Object.fromEntries(schema.worksheets.map(w => [w.id, {
      status: '',
      reason: '',
      text: '',
      refs: '',
      prompts: Object.fromEntries(w.prompts.map(p => [p.id, ''])),
      tables: Object.fromEntries(w.tables.map(t => [t.id, []]))
    }])),
    dispositions: Object.fromEntries(schema.risks.map(r => [r.id, {
      status: '',
      reason: ''
    }])),
    risks: [],
    controls: [],
    evidence: [],
    gates: Object.fromEntries(schema.gates.map(g => [g.id, empty(gateFields)])),
    decision: empty(decisionFields)
  };
}
export function createRisk(sourceId = '') {
  return {
    id: uid('r'),
    sourceId,
    ...empty(riskFields)
  };
}
export function createControl(sourceId = '') {
  return {
    id: uid('c'),
    sourceId,
    ...empty(controlFields)
  };
}
export function createEvidence() {
  return {
    id: uid('e'),
    ...empty(evidenceFields),
    classes: []
  };
}

function backupEnvelope(projects, stamp = {appVersion}) {
  return JSON.stringify({
    format: 'agentdpia-app',
    version: projects.some(p=>p.profile) ? 7 : projects.some(usesNewFormat) ? 6 : projects.some(p => p.system) ? 5 : projects.some(p => p.guide?.facts || p.guide?.firstPass) ? 4 : 3,
    ...stamp,
    methodology: '0.4',
    exportedAt: new Date().toISOString(),
    projects
  }, null, 2);
}
const stampBytes = utf8Bytes(backupEnvelope([])) - utf8Bytes(backupEnvelope([], {}));
export function projectBudgetBytes(project) {
  const actualBytes = utf8Bytes(backupEnvelope([project]));
  const metadataBytes = MUTABLE_METADATA.reduce((sum, key) => sum + utf8Bytes(JSON.stringify(project[key])), stampBytes);
  if (metadataBytes > PROJECT_METADATA_RESERVE_BYTES) throw Error(phrase('Metadata DPIA presahujú rezervu obnoviteľnej zálohy.'));
  return actualBytes - metadataBytes + PROJECT_METADATA_RESERVE_BYTES;
}
export class ProjectBudgetError extends Error {
  constructor() {
    super(
      phrase('DPIA prekračuje rozpočet 20 MiB vrátane rezervy metadát. Obsah sa neodrezáva. Zmenšite rozsiahle texty alebo použite výslovný raw recovery export; taký súbor nie je štandardná obnoviteľná záloha.')
    );
    this.name = 'ProjectBudgetError';
  }
}
export function serializeBackup(projects, schema) {
  if (!schema) throw Error(phrase('Štandardná obnoviteľná záloha vyžaduje zdrojovú schému.'));
  // Validate both projects and the exact bytes/counts that will be downloaded.
  for (const p of projects) validateProject(p, schema);
  const text = backupEnvelope(projects);
  validateBackup(text, schema);
  return text;
}
export function serializeRecovery(projects, reason) {
  return JSON.stringify({
    format: 'agentdpia-recovery',
    version: 1,
    appVersion,
    exportedAt: new Date().toISOString(),
    reason,
    rawProjects: projects
  }, null, 2);
}
export function createBackupBatches(projects, schema) {
  list(projects, phrase('projekty'), LIMITS.projects);
  unique(projects.map(p => p.id), phrase('projekty'));
  if (!projects.length) return [];
  const wrapperBytes = utf8Bytes(backupEnvelope([{}])) - 6; // four spaces + {}.
  const batches = [];
  let current = [],
    currentBytes = wrapperBytes;
  for (const project of projects) {
    validateProject(project, schema);
    const contribution = utf8Bytes(backupEnvelope([project])) - wrapperBytes;
    if (current.length && (current.length >= LIMITS.projects || currentBytes + 2 + contribution > MAX_BACKUP_BYTES)) {
      batches.push(current);
      current = [];
      currentBytes = wrapperBytes;
    }
    currentBytes += (current.length ? 2 : 0) + contribution;
    current.push(project);
  }
  if (current.length) batches.push(current);
  // Do not retain all JSON strings in RAM; each explicit download serializes
  // again. Still prove every offered part through the same importer now.
  for (const batch of batches) serializeBackup(batch, schema);
  return batches;
}

class AdditionalFieldsError extends Error {}

function invalid(path, detail = phrase('neplatná hodnota'), Type = Error) {
  throw new Type(`${phrase("Neplatná záloha: ")}${path} — ${detail}${phrase(". Nič sa neimportovalo.")}`);
}

function record(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) invalid(path,
    phrase('očakávaný objekt'));
}

function keys(value, expected, path) {
  record(value, path);
  const actual = Object.keys(value);
  if (actual.length !== expected.length || actual.some(k => !expected.includes(k))) {
    const onlyExtra = actual.length > expected.length && expected.every(k => Object.hasOwn(value,k));
    invalid(path, phrase('neznáme alebo chýbajúce polia'), onlyExtra ? AdditionalFieldsError : Error);
  }
}

function str(value, path, max = LIMITS.text) {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value)) invalid(path,
    phrase('neplatný text alebo prekročený limit'));
}

function enumeration(value, values, path) {
  str(value, path, 100);
  if (!Object.hasOwn(values, value)) invalid(path, phrase('neznáma voľba'));
}

function list(value, path, max = LIMITS.records) {
  if (!Array.isArray(value) || value.length > max) invalid(path, phrase('neplatný zoznam alebo prekročený limit'));
}

function knownStrings(value, fields, enums, path, extra = []) {
  keys(value, [...extra, ...Object.keys(fields)], path);
  for (const k of Object.keys(fields)) enums[k] ? enumeration(value[k], enums[k], `${path}.${k}`) : str(value[k], `${path}.${k}`);
}

function unique(values, path) {
  if (new Set(values).size !== values.length) invalid(path, phrase('duplicitná identita alebo voľba'));
}

function identity(v, path) {
  if (typeof v !== 'string' || !idPattern.test(v)) invalid(path, phrase('neplatné ID'));
}

function timestamp(v, path) {
  str(v, path, 50);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v) || !Number.isFinite(Date.parse(v))) invalid(path, phrase('neplatný dátum'));
}

function validateGuide(p, schema, path) {
  const g = p.guide;
  keys(g, ['version', 'last', 'purpose', 'send', 'checks', 'recipient', 'detail', 'tasks', 'links', 'changes', ...(Object.hasOwn(g,
    'facts') ? ['facts'] : []), ...(Object.hasOwn(g, 'firstPass') ? ['firstPass'] : []), ...(Object.hasOwn(g, 'simpleStep') ? ['simpleStep'] : []),
    ...['signals','cues','routing','reuse','suppliers','drafting','context','decisionReview','automation'].filter(k=>Object.hasOwn(g,k))], path);
  validateContext(g,path+'.context',{keys,invalid,record,list,str,unique,timestamp});
  validateDecisionReview(p,path+'.decisionReview',{keys,record,str,list,timestamp,invalid});
  if(Object.hasOwn(g,'automation')){
    const pin=path+'.automation';
    keys(g.automation,['basis','conditions','distinction'],pin);
    enumeration(g.automation.basis,{'':1,uncertain:1,none:1,contract:1,law:1,explicit:1},pin);
    str(g.automation.conditions,pin);
    str(g.automation.distinction,pin);
  }
  validateDrafting(g,path+'.drafting',{keys,invalid,record,list,str,unique});
  if (Object.hasOwn(g,'reuse')) {
    const {reuse}=g;
    keys(reuse,['values','plans','refs'],path);
    for(const obj of Object.values(reuse)) record(obj,path);
    for(const [key,value] of Object.entries(reuse.values)){
      if(!Object.hasOwn(sharedPrompts,key)) invalid(path);
      str(value,path);
    }
    const ids=new Set(p.controls.map(c=>c.id));
    for(const [key,plan] of Object.entries(reuse.plans)){
      if(!ids.has(key)) invalid(path);
      keys(plan,['due','proof'],path);
      str(plan.due,path);str(plan.proof,path);
    }
    for(const [id,refs] of Object.entries(reuse.refs)){
      if(!steps.has(id)) invalid(path);
      list(refs,path,500);
      for(const ref of refs){
        keys(ref,['key','source','value','start','whole','lang','scope','at','changed','covers'],path);
        list(ref.covers,path,3);
        unique(ref.covers,path);
        if(ref.covers.some(k=>id!=='F17'||ref.source!=='F09'||!['people','duration','limits'].includes(k))) invalid(path);
        str(ref.key,path,240);str(ref.value,path);str(ref.scope,path,1200);
        if(!ref.key.trim() || !ref.value.trim() || !ref.scope.trim() || !dependencies[id].includes(ref.source) || ref.start+ref.value.length>30000 ||
          !Number.isSafeInteger(ref.start) || ref.start<0 || typeof ref.whole!=='boolean' ||
          ref.whole && ref.start!==0 || typeof ref.changed!=='boolean' || !['sk','en'].includes(ref.lang)) invalid(path);
        timestamp(ref.at,path);
      }
      unique(refs.map(r=>r.key),path);
    }
  }
  if (Object.hasOwn(g,'cues')) {
    record(g.cues,path);
    for(const [key,value] of Object.entries(g.cues)) {
      if(!Object.hasOwn(cueFields,key)) invalid(path);
      enumeration(value,signalAnswers,path+'.cues.'+key);
    }
  }
  if (Object.hasOwn(g, 'signals')) {
    if (!g.signals || typeof g.signals !== 'object' || Array.isArray(g.signals)) invalid(path);
    for (const [id,value] of Object.entries(g.signals)) {
      if (!Object.hasOwn(signals,id)) invalid(path);
      enumeration(value,signalAnswers,path+'.signals.'+id);
    }
  }
  if (Object.hasOwn(g, 'simpleStep') && (!Number.isInteger(g.simpleStep) || g.simpleStep < 1 || g.simpleStep > 17)) invalid(path);
  if (Object.hasOwn(g, 'firstPass') && g.firstPass !== true) invalid(path);
  if (Object.hasOwn(g, 'facts')) {
    const d = g.facts;
    keys(d, Object.keys(openFacts()), path);
    str(d.law, path);
    str(d.link, path);
    for (const k of ['need', 'sensitive']) enumeration(d[k], {
      '': '',
      open: '',
      reviewed: ''
    }, path);
    list(d.flows, path, LIMITS.rows);
    for (const row of d.flows) {
      keys(row, Object.keys(flowKeys), path);
      for (const value of Object.values(row)) str(value, path, 1000);
    }
  }
  if (g.version !== 1 || !order.includes(g.last)) invalid(path, phrase('verzia alebo krok sprievodcu'));
  keys(g.purpose, ['result', 'people', 'data', 'why'], path);
  for (const val of Object.values(g.purpose)) str(val, path);
  enumeration(g.send, {
    '': '',
    ...sendLabels
  }, path);
  list(g.checks, path, 3);
  unique(g.checks, path);
  for (const k of g.checks) enumeration(k, checkLabels, path);
  enumeration(g.recipient, {
    '': '',
    ...recipients
  }, path);
  if ((g.checks.includes('only') && g.checks.length > 1) || (g.send !== 'person' && g.checks.length) || (g.send !== 'agent' && g.recipient))
    invalid(path, phrase('neplatná kombinácia oprávnení'));
  str(g.detail, path);
  const ids = new Set(schema.fields.map(f => f.id));
  list(g.tasks, path);
  list(g.changes, path);
  const taskOrigins=[];
  for (const t of g.tasks) {
    keys(t, ['id', 'field', 'question', 'owner', 'due', 'reply', 'done', ...(Object.hasOwn(t,'origin')?['origin']:[])], path);
    if(Object.hasOwn(t,'origin')) {
      keys(t.origin,['key','record'],path);
      const {record:from,key}=t.origin;
      if(from==='decision' ? key!=='conditions' :
        !p.controls.some(c=>c.id===from) || !['remediation','retest'].includes(key)) invalid(path);
      taskOrigins.push(from+'|'+key);
    }
    identity(t.id, path);
    if ((t.field !== '' && !ids.has(t.field)) || typeof t.done !== 'boolean' || (t.done && !t.reply?.trim?.())) invalid(path);
    for (const k of ['question', 'owner', 'due', 'reply']) str(t[k], path);
    if (t.due && !/^\d{4}-\d{2}-\d{2}$/.test(t.due)) invalid(path);
  }
  unique(taskOrigins,path);
  if(Object.hasOwn(g,'suppliers')) {
    const pin=path+'.suppliers';
    list(g.suppliers,pin,supplierLimit);
    const tasks=new Map(g.tasks.map(t=>[t.id,t]));
    for (const card of g.suppliers) {
      keys(card,['id','name','scope','source','facts'],pin);
      identity(card.id,pin);
      for (const k of ['name','scope','source']) str(card[k],pin,detailLimit);
      keys(card.facts,supplierKeys,pin);
      for (const k of supplierKeys) {
        const fact=card.facts[k];
        keys(fact,['answer','detail','task','at','changed'],pin);
        enumeration(fact.answer,supplierAnswers(k),pin);
        str(fact.detail,pin,detailLimit);
        str(fact.task,pin,100);
        if(typeof fact.changed!=='boolean') invalid(pin);
        if(fact.task) {
          timestamp(fact.at,pin);
          if(!tasks.has(fact.task) || (!fact.changed && !tasks.get(fact.task).reply.trim())) invalid(pin);
        } else if(fact.changed || fact.at!=='') invalid(pin);
      }
    }
  }
  if (Object.hasOwn(g,'routing')) {
    record(g.routing,path);
    const tasks=new Map(g.tasks.map(t=>[t.id,t.field]));
    for(const [id,row] of Object.entries(g.routing)){
      if(!steps.has(id)) invalid(path);
      keys(row,['taskIds','history','stale'],path);
      if(typeof row.stale!=='boolean') invalid(path);
      list(row.taskIds,path);
      unique(row.taskIds,path);
      for(const key of row.taskIds) if(!tasks.has(key)||tasks.get(key)===id) invalid(path);
      list(row.history,path,20000);
      for (const event of row.history) {
        record(event,path);
        const cue=Object.hasOwn(event,'cue');
        keys(event,['action','at','version','reason','sources',...(cue?['cue','value']:[])],path);
        timestamp(event.at,path);
        str(event.version,path,32);
        if(!/^\d+\.\d+(?:\.\d+)?$/.test(event.version)) invalid(path);
        str(event.reason,path);
        enumeration(event.action,{assess:1,exclude:1,context:1,change:1,reopen:1,link:1,unlink:1,cite:1,uncite:1},path);
        list(event.sources,path,57);
        if(event.sources.some(x=>!ids.has(x))) invalid(path);
        if(cue){
          str(event.cue,path,50);
          if(cueFields[event.cue]!==id || event.action!=='change') invalid(path);
          enumeration(event.value,{'':'',...signalAnswers},path);
        }
      }
    }
  }
  for (const change of g.changes) {
    keys(change, ['id', 'field', 'message', 'previous', 'date', 'resolution'], path);
    identity(change.id, path);
    timestamp(change.date, path);
    if (!ids.has(change.field)) invalid(path);
    str(change.message, path);
    str(change.previous, path, 1800000);
    str(change.resolution, path);
  }
  list(g.links, path, 5000);
  const risks = new Set(p.risks.map(x => x.id)),
    controls = new Set(p.controls.map(x => x.id)),
    evidence = new Set(p.evidence.map(x => x.id));
  unique([...risks, ...controls, ...evidence, ...g.tasks.map(t => t.id), ...g.changes.map(t => t.id),
    ...(g.suppliers||[]).map(s=>s.id)], path);
  const fromSections = new Set([...ids, ...schema.worksheets.map(w => w.id), ...schema.gates.map(x => x.id), 'decision']);
  const pairs = [];
  for (const l of g.links) {
    keys(l, ['from', 'to'], path);
    const relatesToRecord = fromSections.has(l.from) && (risks.has(l.to) || controls.has(l.to) || evidence.has(l.to));
    const protects = risks.has(l.from) && controls.has(l.to);
    const documents = (risks.has(l.from) || controls.has(l.from)) && evidence.has(l.to);
    if (!relatesToRecord && !protects && !documents) invalid(path, phrase('neplatné prepojenie'));
    pairs.push(l.from + '|' + l.to);
  }
  unique(pairs, path);
}


export function validateProject(p, schema, path = phrase('projekt')) {
  schema=originalSchema(schema);
  record(p, path);
  const expectedBinding = sourceBinding(schema);
  if (!p.binding || !bindingMatches(p.binding, expectedBinding)) throw new SchemaMismatchError();
  keys(p.binding, ['schemaVersion', 'sourceId', 'semanticSnapshot'], path + '.binding');
  keys(p, ['id', 'binding', 'name', 'createdAt', 'updatedAt', 'revision', 'fields', 'worksheets', 'dispositions', 'risks', 'controls',
    'evidence', 'gates', 'decision', ...['profile','system','guide','screenOnly','screenStep','screening','purposes'].filter(k => Object.hasOwn(p,k))
  ], path);
  const api = {keys, str, list, unique, identity, invalid};
  if(Object.hasOwn(p,'profile'))validateProfile(p.profile,api);
  if (Object.hasOwn(p, 'screenOnly') && (p.screenOnly !== true || !p.screening)) invalid(path + '.screenOnly');
  if (Object.hasOwn(p, 'screenStep') && (!p.screenOnly || !Number.isInteger(p.screenStep) || p.screenStep < 1 || p.screenStep > 6))
    invalid(path + '.screenStep');
  if (Object.hasOwn(p, 'screening')) validateScreening(p, api);
  if (Object.hasOwn(p, 'purposes')) validatePurposes(p, api);
  if (Object.hasOwn(p, 'system')) {
    const key = path + '.system';
    const {system} = p;
    keys(system, ['kind', 'actions'], key);
    if (!['', ...systemKinds].includes(system.kind)) invalid(key);
    list(system.actions, key, actionLimit);
    for (const row of system.actions) {
      keys(row, ['type', 'authority', 'description', ...(row && Object.hasOwn(row,'details') ? ['details'] : [])], key);
      if (!['', ...actionTypes].includes(row.type) || !['', ...authorities].includes(row.authority)) invalid(key);
      str(row.description, key);
    }
  }
  identity(p.id, `${path}.id`);
  str(p.name, `${path}.name`, 200);
  if (!p.name.trim()) invalid(path + '.name', phrase('prázdny názov'));
  timestamp(p.createdAt, path + '.createdAt');
  timestamp(p.updatedAt, path + '.updatedAt');
  if (!Number.isSafeInteger(p.revision) || p.revision < 0) invalid(path + '.revision');
  keys(p.fields, schema.fields.map(f => f.id), path + '.fields');
  for (const f of schema.fields) {
    const a = p.fields[f.id],
      pin = `${path}.${f.id}`;
    keys(a, ['status', 'choices', 'text', 'reason', 'refs'], pin);
    enumeration(a.status, {...answerStates, waiting:''}, pin + '.status');
    list(a.choices, pin + '.choices', f.options.length);
    unique(a.choices, pin + '.choices');
    for (const c of a.choices)
      if (!f.options.some(o => o.id === c)) invalid(pin + '.choices');
    for (const key of ['text', 'reason', 'refs']) str(a[key], pin + '.' + key);
  }
  keys(p.worksheets, schema.worksheets.map(w => w.id), path + '.worksheets');
  for (const w of schema.worksheets) {
    const a = p.worksheets[w.id],
      pin = `${path}.${w.id}`;
    keys(a, ['status', 'reason', 'text', 'refs', 'prompts', 'tables'], pin);
    enumeration(a.status, answerStates, pin + '.status');
    for (const key of ['reason', 'text', 'refs']) str(a[key], pin + '.' + key);
    keys(a.prompts, w.prompts.map(p => p.id), pin + '.prompts');
    for (const prompt of w.prompts) str(a.prompts[prompt.id], pin + '.' + prompt.id);
    keys(a.tables, w.tables.map(t => t.id), pin + '.tables');
    for (const t of w.tables) {
      list(a.tables[t.id], pin + '.tables', LIMITS.rows);
      unique(a.tables[t.id].map(r => r.id), pin + '.tables');
      for (const r of a.tables[t.id]) {
        keys(r, ['id', 'values'], pin + '.row');
        identity(r.id, pin + '.row.id');
        list(r.values, pin + '.row.values', t.headers.length);
        if (r.values.length !== t.headers.length) invalid(pin + '.row.values');
        r.values.forEach((v, i) => str(v, pin + '.row.' + i));
      }
    }
  }
  keys(p.dispositions, schema.risks.map(r => r.id), path + '.dispositions');
  for (const [id, d] of Object.entries(p.dispositions)) {
    keys(d, ['status', 'reason'], id);
    enumeration(d.status, {
      '': '',
      yes: '',
      no: '',
      uncertain: ''
    }, id);
    str(d.reason, id);
  }
  const checkRecords = (records, defs, enums, type, sources, extra = []) => {
    list(records, path + '.' + type);
    unique(records.map(r => r.id), path + '.' + type);
    for (const r of records) {
      const origin=sources && Object.hasOwn(r,'origin');
      knownStrings(r, defs, enums, path + '.' + type, ['id', ...(sources ? ['sourceId'] : []), ...(origin?['origin']:[]), ...extra]);
      identity(r.id, path + '.' + type + '.id');
      if (sources && r.sourceId !== '' && !sources.some(s => s.id === r.sourceId)) invalid(path + '.' + type + '.sourceId');
      if(origin && !validOrigin(r.sourceId,r.origin)) invalid(path + '.' + type + '.origin');
    }
  };
  checkRecords(p.risks, riskFields, riskEnums, 'risks', schema.risks);
  checkRecords(p.controls, controlFields, controlEnums, 'controls', schema.controls);
  checkRecords(p.evidence, evidenceFields, evidenceEnums, 'evidence', null, ['classes']);
  for (const e of p.evidence) {
    list(e.classes, 'evidence.classes', 6);
    unique(e.classes, 'evidence.classes');
    e.classes.forEach(c => enumeration(c, evidenceClasses, 'evidence.classes'));
  }
  keys(p.gates, schema.gates.map(g => g.id), path + '.gates');
  for (const g of schema.gates) knownStrings(p.gates[g.id], gateFields, gateEnums, g.id);
  knownStrings(p.decision, decisionFields, decisionEnums, path + '.decision');
  if (Object.hasOwn(p, 'guide')) validateGuide(p, schema, path + '.guide');
  const actionsWithDetails = (p.system?.actions || []).filter(r => Object.hasOwn(r, 'details'));
  for (const row of actionsWithDetails) validateActionDetails(p, row, api);
  unique(actionsWithDetails.map(r=>r.details.id), path + '.system.actions');
  if (projectBudgetBytes(p) > MAX_BACKUP_BYTES) throw new ProjectBudgetError();
  return p;
}
function updateRequired() {
  throw Error(t.locale === 'en'
    ? 'This backup uses a newer version of AgentDPIA or its backup format. Connect to the internet, update AgentDPIA and try the import again. Nothing was imported.'
    : 'Záloha je z novšej verzie AgentDPIA alebo používa novší formát. Pripojte sa na internet, aktualizujte AgentDPIA a skúste import zopakovať. Nič sa neimportovalo.');
}

export function validateBackup(text, schema) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).byteLength > MAX_BACKUP_BYTES) invalid(phrase('súbor'), phrase('limit je 20 MiB'));
  let b;
  try {
    b = JSON.parse(text, (key, value) => {
      if (['__proto__', 'prototype', 'constructor'].includes(key)) invalid(key, phrase('zakázaný kľúč'));
      return value;
    });
  } catch (e) {
    if (e.message.startsWith(phrase('Neplatná záloha'))) throw e;
    invalid('JSON', phrase('súbor nie je platný JSON'));
  }
  record(b, phrase('záloha'));
  const modern = b.format === 'agentdpia-app';
  const legacy = b.format === 'dpia-pracovna' && b.version === 2;
  const stamped = Object.hasOwn(b,'appVersion');
  if (!legacy && !(modern && Number.isSafeInteger(b.version) && b.version >= 3))
    invalid(phrase('verzia'), phrase('nepodporovaný formát/verzia'));
  if (stamped && (!modern || !validAppVersion(b.appVersion))) invalid('appVersion');
  timestamp(b.exportedAt, 'exportedAt');
  list(b.projects, 'projects', LIMITS.projects);
  if (!b.projects.length) invalid('projects', phrase('prázdny import'));
  b.projects.forEach((p,i) => record(p,'projects.' + i));
  if (modern && b.version > 7) updateRequired();
  if (b.methodology !== '0.4') invalid(phrase('verzia'), phrase('nepodporovaný formát/verzia'));
  // A later writer may still use the same schema. Validate all records first,
  // keeping bad data and unsupported field extensions distinct. Never strip fields.
  try {
    keys(b, ['format','version','methodology','exportedAt','projects', ...(stamped ? ['appVersion'] : [])], phrase('záloha'));
    validateBackupProjects(b, schema);
  } catch (error) {
    if (error instanceof AdditionalFieldsError && isNewerApp(b.appVersion)) updateRequired();
    throw error;
  }
  return b;
}

function validateBackupProjects(b, schema) {
  if (b.version < 7 && b.projects.some(p=>p && Object.hasOwn(p,'profile'))) invalid(phrase('verzia'));
  if (b.version < 6 && b.projects.some(p=>p && usesNewFormat(p))) invalid(phrase('verzia'));
  if (b.version < 5 && b.projects.some(p => p?.system)) invalid(phrase('verzia'));
  if (b.version < 4 && b.projects.some(p => p?.guide?.facts || p?.guide?.firstPass)) invalid(phrase('verzia'));
  if (b.version === 2 && b.projects.some(p => p && Object.hasOwn(p, 'guide'))) invalid(phrase('verzia'));
  unique(b.projects.map(p => p.id), 'projects');
  b.projects.forEach((p, i) => validateProject(p, schema, 'projects.' + i));
}
export function prepareImport(projects, schema) {
  return projects.map(p => {
    validateProject(p, schema);
    const copy = structuredClone(p);
    copy.id = uid();
    copy.revision = 0;
    // A restore always creates a fresh ID. Keep the title legible on repeat restores.
    const suffix=phrase(' (importovaná kópia)');
    copy.name = (p.name.endsWith(suffix) ? p.name : p.name + suffix).slice(0,200);
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    validateProject(copy, schema);
    return copy;
  });
}
const filled = v => typeof v === 'string' && v.trim().length > 0;
export function checkProject(p, schema) {
  schema=assessmentView(p,schema);
  if (p.screenOnly) return screenIssues(p).map(({step,message},i)=>({
    path:'screening.'+i, message, route:'screening/'+step
  }));
  const issues = [];
  const add = (path, message, route) => issues.push({
    path,
    message,
    route
  });
  if(profileGap(p,t.locale))add('profile',profileGap(p,t.locale),'simple/list');
  for (const f of schema.fields) {
    const a = p.fields[f.id],
      gap = fieldGap(p, f.id),
      route = reviewSources(p,f.id).length?'simple/'+stepNumber(f.id):steps.has(f.id)?'simple/'+steps.get(f.id).step+'/'+f.id:'guide/'+f.id;
    if(stale(p,f.id)) add('fields.'+f.id+'.status',language.ui==='en'?'Review changed information.':'Preverte zmenené podklady.',route);
    else if (pendingFor(p,f.id) && steps.has(f.id)) add('fields.'+f.id+'.status',language.ui==='en'?'Open task.':'Otvorená úloha.',route);
    else if (gap) add('fields.' + f.id + (a.status === 'na' ? '.reason' : ''), gap, route);
    else if (a.status==='waiting') add('fields.'+f.id+'.status', language.ui==='en'?'Waiting for information.':'Čakáme na informáciu.',route);
    else if (!(f.id==='F09' && p.screening) && !['answered', 'na'].includes(a.status)) add('fields.' + f.id + '.status', phrase('Potvrďte odpoveď alebo ju nechajte otvorenú.'),
      route);
  }
  for (const w of schema.worksheets) {
    const a = projectedSheet(p,w.id),
      route = `worksheets/${w.id}`;
    if (a.status === 'na') {
      if (!filled(a.reason)) add(`worksheets.${w.id}.reason`, `${w.title}${phrase(": N/A potrebuje odôvodnenie.")}`, route);
      continue;
    }
    if (a.status !== 'answered') add(`worksheets.${w.id}.status`, `${w.title}${phrase(": uplatniteľnosť a obsah nie sú uzavreté.")}`, route);
    for (const prompt of w.prompts)
      if (!filled(a.prompts[prompt.id])) add(`worksheets.${w.id}.prompts.${prompt.id}`,
        `${w.title}${phrase(": prázdny bod „")}${prompt.label}${phrase("“.")}`, route);
    for (const t of w.tables) {
      if (!a.tables[t.id].length) add(`worksheets.${w.id}.tables.${t.id}`, `${w.title}${phrase(": prázdna opakovateľná tabuľka (")}${t.label}).`, route);
      for (const r of p.worksheets[w.id].tables[t.id])
        if (r.values.some(v => !filled(v))) add(`worksheets.${w.id}.tables.${t.id}.${r.id}`, `${w.title}${phrase(": neúplný pridaný riadok.")}`, route);
    }
    if (!w.prompts.length && !w.tables.length && !filled(a.text)) add(`worksheets.${w.id}`, `${w.title}${phrase(": chýba vlastný záznam.")}`, route);
  }
  for (const r of schema.risks) {
    const d = p.dispositions[r.id];
    if (!d.status || d.status === 'uncertain' || !filled(d.reason)) add(`dispositions.${r.id}`,
      `${catalogName(r.id,t,p)}${phrase(" · treba posúdiť, či sa vás situácia týka, a uviesť dôvod.")}`, 'risks');
    if (d.status === 'yes' && !p.risks.some(x => x.sourceId === r.id)) add(`dispositions.${r.id}.local`,
      `${catalogName(r.id,t,p)}${phrase(" · pridajte konkrétne riziko.")}`, 'risks');
  }
  for (const r of p.risks)
    for (const k of ['title', 'type', 'scope', 'cause', 'harm', 'method', 'horizon', 'baseline', 'initialControls', 'inherentSeverity',
        'inherentLikelihood', 'inherentLevel', 'inherentReason', 'residualSeverity', 'residualLikelihood', 'residualLevel',
        'residualBasis', 'residualReason', 'evidence', 'owner', 'legalHigh', 'legalHighReason', 'review'
      ])
      if (!filled(r[k]) && !(k === 'evidence' && linked(p, r.id).some(x => x.classes))) add(`risks.${r.id}.${k}`,
        `${recordTitle(r) || catalogName(r.sourceId,t,p) || r.code || phrase('Riziko')}${phrase(" · doplňte „")}${riskFields[k]}${phrase("“.")}`, 'risks');
  for (const c of p.controls) {
    for (const k of ['title', 'reason', 'scope', 'critical', 'state', 'owner', 'verifier', 'criterion', 'method', 'cases', 'positive',
        'negative', 'configuration', 'testData', 'date', 'results', 'limits', 'validation', 'evidence'
      ])
      if (!filled(c[k]) && !(k === 'evidence' && linked(p, c.id).some(x => x.classes))) add(`controls.${c.id}.${k}`,
        `${recordTitle(c) || catalogName(c.sourceId,t,p) || c.code || phrase('Opatrenie')}${phrase(" · doplňte „")}${controlFields[k]}${phrase("“.")}`, 'controls');
    // checks(p) reports critical results with their linked risks and test state.
  }
  for (const e of p.evidence) {
    for (const k of ['code', 'content', 'location', 'version', 'scope', 'configuration', 'owner', 'verifier', 'date', 'validUntil',
        'status', 'limits', 'refs'
      ])
      if (!filled(e[k])) add(`evidence.${e.id}.${k}`, `${e.code || 'EVID'}${phrase(" · doplňte „")}${evidenceFields[k]}${phrase("“.")}`, 'evidence');
    if (e.status === 'na' && !filled(e.reason)) add(`evidence.${e.id}.reason`, `${e.code || 'EVID'}${phrase(": N/A nemá dôvod.")}`, 'evidence');
  }
  for (const g of schema.gates) {
    const a = p.gates[g.id];
    for (const k of Object.keys(gateFields))
      if (!filled(a[k]) && !(k === 'evidence' && linked(p, g.id).some(x => x.classes))) add(`gates.${g.id}.${k}`,
        `${g.id}${phrase(" · doplňte „")}${gateFields[k]}${phrase("“.")}`, 'gates');
    if (a.result === 'blocked' || a.result === 'unproven' || a.applicability === 'uncertain') add(`gates.${g.id}.open`,
      `${g.id}${phrase(": prekážka, nepreukázané alebo neistá uplatniteľnosť.")}`, 'gates');
  }
  for (const k of Object.keys(decisionFields))
    if (!filled(p.decision[k]) && !(k==='dpo' && dpoExcluded(p))) add(`decision.${k}`, `${phrase("Rozhodnutie · doplňte „")}${decisionFields[k]}${phrase("“.")}`, 'gates');
  const evidCodes = new Set(p.evidence.map(e => e.code.trim()).filter(Boolean));
  for (const [type, rows] of [
      ['risks', p.risks],
      ['controls', p.controls],
      ['gates', Object.values(p.gates)]
    ])
    for (const row of rows)
      for (const code of row.evidence?.match(/\bEVID-[\p{L}\p{N}_-]+/gu) || [])
        if (!evidCodes.has(code)) add(`${type}.reference.${code}`, `${phrase("Odkaz ")}${code}${phrase(" nemá záznam v EVID registri.")}`, type);
  for (const issue of issues) {
    const [type, id, key] = issue.path.split('.');
    if (['risks', 'controls', 'evidence'].includes(type)) {
      const index = p[type].findIndex(x => x.id === id);
      if (index >= 0) issue.route = type + '/' + index + '/' + key;
    }
    if (type === 'dispositions') issue.route = 'risks/catalog/' + id;
  }
  const flags = checks(p);
  if (p.decision.state === 'phase' && issues.length && !flags.some(x => x.path === 'decision.conflict')) {
    add('decision.conflict', phrase('Pri zaznamenanom povolení fázy zostávajú v posúdení otvorené body. Preverte ich význam pre rozhodnutie.'),
      'gates');
  }
  issues.push(...flags);
  return issues;
}
// The local DPIA file is flat. Shared data is projected without duplicating
// decisions or storing a dependency on another assessment in the same project.
export function asCase(p) {
  const {id, name, createdAt, updatedAt, revision, system, ...dpia} = p;
  const shared = {id, name, createdAt, updatedAt, revision};
  if (system) shared.system = system;
  return {shared, assessments: {dpia}};
}
const flattenDpia = (shared, dpia) => ({...dpia, ...shared});
function renderDpia(p, edition, mode) {
  return generateReport(p, edition, mode, checkProject(p, edition), escapeMarkdown);
}
export function dpiaModule(schema) {
  return {
    id: 'dpia',
    scale: referenceLevel,
    create: () => blankDpia(schema),
    review: (shared, answers) => ({
      issues: checkProject(flattenDpia(shared, answers), schema),
      authorizesStart: false,
      certifiesCompliance: false
    }),
    report(shared, answers, mode = 'all') {
      const p = flattenDpia(shared, answers);
      validateProject(p, schema);
      if ((mode === 'screening' || p.screenOnly) && !p.screening)
        throw Error(phrase('Najprv vyplňte posúdenie potreby DPIA.'));
      const edition = assessmentView(p,schema,language.report);
      return inReport(() => (mode === 'screening' || p.screenOnly
        ? screenReport(p, edition, escapeMarkdown)
        : renderDpia(localisedRecords(p), edition, mode)).trimEnd()+'\n\n'+reportNotes(p,mode,language.report)+'\n');
    }
  };
}
const modulesFor = schema => assessmentRegistry([dpiaModule(schema)]);
export function reviewProject(p, schema) {
  return modulesFor(schema).review(asCase(p), 'dpia');
}
// Escaping prevents Markdown syntax in personal text from becoming links/images/HTML.
export const escapeMarkdown = s => String(s).replace(/[&<>]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
})[c]).replace(/([\\`*_{}\[\]()#+!|>~])/g, '\\$1')
  .replace(/(https?|ftp):\/\//gi, '$1&#58;//')
  .replace(/www\./gi, v=>v.slice(0,3)+'&#46;')
  .replaceAll('@','&#64;');
export function exportMarkdown(p, schema, mode = 'all') {
  return modulesFor(schema).report(asCase(p), 'dpia', mode);
}
