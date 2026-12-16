import { compatibleBinding } from './compatibility.js';
import { answerStates, riskFields, riskEnums, controlFields, controlEnums, evidenceFields, evidenceEnums, evidenceClasses, gateFields, gateEnums, decisionFields, decisionEnums } from './definitions.js';
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
// Current validators bound the JSON representation of these five values below
// 2048 bytes, including escaped/unpaired UTF-16. Reserving them makes the budget
// invariant under import suffixes/UUIDs, renames, timestamps and saved revisions.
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
  const semanticSnapshot = JSON.stringify([schema.version, schema.methodology, schema.legalSourceStatus, schema.nodes.map(n => [n.id, n.level, n.title, n.fields]), schema.fields.map(f => [f.id, f.nodeId, f.title, f.question, f.source, f.options.map(o => [o.id, o.label])]), schema.worksheets.map(w => [w.id, w.title, w.source, w.prompts.map(p => [p.id, p.label]), w.tables.map(t => [t.id, t.label, t.headers])]), schema.risks.map(r => [r.id, r.title, r.type, r.source]), schema.controls.map(c => [c.id, c.testId, c.title, c.source]), schema.gates.map(g => [g.id, g.title])]);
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
    super('Táto DPIA patrí k inej verzii schémy, možností alebo zdrojových podkladov. Dáta sa nepreberú ani nepreinterpretujú. Použite pôvodnú verziu aplikácie alebo export pôvodných dát na riadenú obnovu.');
    this.name = 'SchemaMismatchError';
  }
}
export function createProject(schema, name) {
  if (typeof name !== 'string' || !name.trim() || name.length > 200) throw Error('Zadajte názov DPIA (najviac 200 znakov).');
  const now = new Date().toISOString();
  return {
    id: uid(),
    binding: sourceBinding(schema),
    name: name.trim(),
    createdAt: now,
    updatedAt: now,
    revision: 0,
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
function backupEnvelope(projects) {
  return JSON.stringify({
    format: 'dpia-pracovna',
    version: 2,
    methodology: '0.4',
    exportedAt: new Date().toISOString(),
    projects
  }, null, 2);
}
export function projectBudgetBytes(project) {
  const actualBytes = utf8Bytes(backupEnvelope([project]));
  const metadataBytes = MUTABLE_METADATA.reduce((sum, key) => sum + utf8Bytes(JSON.stringify(project[key])), 0);
  if (metadataBytes > PROJECT_METADATA_RESERVE_BYTES) throw Error('Metadata DPIA presahujú rezervu obnoviteľnej zálohy.');
  return actualBytes - metadataBytes + PROJECT_METADATA_RESERVE_BYTES;
}
export class ProjectBudgetError extends Error {
  constructor() {
    super('DPIA prekračuje rozpočet 20 MiB vrátane rezervy metadát. Obsah sa neodrezáva. Zmenšite rozsiahle texty alebo použite výslovný raw recovery export; taký súbor nie je štandardná obnoviteľná záloha.');
    this.name = 'ProjectBudgetError';
  }
}
export function serializeBackup(projects, schema) {
  if (!schema) throw Error('Štandardná obnoviteľná záloha vyžaduje zdrojovú schému.');
  // Validate both projects and the exact bytes/counts that will be downloaded.
  for (const p of projects) validateProject(p, schema);
  const text = backupEnvelope(projects);
  validateBackup(text, schema);
  return text;
}
export function serializeRecovery(projects, reason) {
  return JSON.stringify({
    format: 'dpia-pracovna-recovery',
    version: 1,
    exportedAt: new Date().toISOString(),
    reason,
    rawProjects: projects
  }, null, 2);
}
export function createBackupBatches(projects, schema) {
  list(projects, 'projekty', LIMITS.projects);
  unique(projects.map(p => p.id), 'projekty');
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
function invalid(path, detail = 'neplatná hodnota') {
  throw Error(`Neplatná záloha: ${path} — ${detail}. Nič sa neimportovalo.`);
}
function record(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) invalid(path, 'očakávaný objekt');
}
function keys(value, expected, path) {
  record(value, path);
  const actual = Object.keys(value);
  if (actual.length !== expected.length || actual.some(k => !expected.includes(k))) invalid(path, 'neznáme alebo chýbajúce polia');
}
function str(value, path, max = LIMITS.text) {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value)) invalid(path, 'neplatný text alebo prekročený limit');
}
function enumeration(value, values, path) {
  str(value, path, 100);
  if (!Object.hasOwn(values, value)) invalid(path, 'neznáma voľba');
}
function list(value, path, max = LIMITS.records) {
  if (!Array.isArray(value) || value.length > max) invalid(path, 'neplatný zoznam alebo prekročený limit');
}
function knownStrings(value, fields, enums, path, extra = []) {
  keys(value, [...extra, ...Object.keys(fields)], path);
  for (const k of Object.keys(fields)) enums[k] ? enumeration(value[k], enums[k], `${path}.${k}`) : str(value[k], `${path}.${k}`);
}
function unique(values, path) {
  if (new Set(values).size !== values.length) invalid(path, 'duplicitná identita alebo voľba');
}
function identity(v, path) {
  if (typeof v !== 'string' || !idPattern.test(v)) invalid(path, 'neplatné ID');
}
function timestamp(v, path) {
  str(v, path, 50);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v) || !Number.isFinite(Date.parse(v))) invalid(path, 'neplatný dátum');
}
export function validateProject(p, schema, path = 'projekt') {
  record(p, path);
  const expectedBinding = sourceBinding(schema);
  if (!p.binding || !bindingMatches(p.binding, expectedBinding)) throw new SchemaMismatchError();
  keys(p.binding, ['schemaVersion', 'sourceId', 'semanticSnapshot'], path + '.binding');
  keys(p, ['id', 'binding', 'name', 'createdAt', 'updatedAt', 'revision', 'fields', 'worksheets', 'dispositions', 'risks', 'controls', 'evidence', 'gates', 'decision'], path);
  identity(p.id, `${path}.id`);
  str(p.name, `${path}.name`, 200);
  if (!p.name.trim()) invalid(path + '.name', 'prázdny názov');
  timestamp(p.createdAt, path + '.createdAt');
  timestamp(p.updatedAt, path + '.updatedAt');
  if (!Number.isSafeInteger(p.revision) || p.revision < 0) invalid(path + '.revision');
  keys(p.fields, schema.fields.map(f => f.id), path + '.fields');
  for (const f of schema.fields) {
    const a = p.fields[f.id],
      pin = `${path}.${f.id}`;
    keys(a, ['status', 'choices', 'text', 'reason', 'refs'], pin);
    enumeration(a.status, answerStates, pin + '.status');
    list(a.choices, pin + '.choices', f.options.length);
    unique(a.choices, pin + '.choices');
    for (const c of a.choices) if (!f.options.some(o => o.id === c)) invalid(pin + '.choices');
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
      knownStrings(r, defs, enums, path + '.' + type, ['id', ...(sources ? ['sourceId'] : []), ...extra]);
      identity(r.id, path + '.' + type + '.id');
      if (sources && r.sourceId !== '' && !sources.some(s => s.id === r.sourceId)) invalid(path + '.' + type + '.sourceId');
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
  if (projectBudgetBytes(p) > MAX_BACKUP_BYTES) throw new ProjectBudgetError();
  return p;
}
export function validateBackup(text, schema) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).byteLength > MAX_BACKUP_BYTES) invalid('súbor', 'limit je 20 MiB');
  let b;
  try {
    b = JSON.parse(text, (key, value) => {
      if (['__proto__', 'prototype', 'constructor'].includes(key)) invalid(key, 'zakázaný kľúč');
      return value;
    });
  } catch (e) {
    if (e.message.startsWith('Neplatná záloha')) throw e;
    invalid('JSON', 'súbor nie je platný JSON');
  }
  keys(b, ['format', 'version', 'methodology', 'exportedAt', 'projects'], 'záloha');
  if (b.format !== 'dpia-pracovna' || b.version !== 2 || b.methodology !== '0.4') invalid('verzia', 'nepodporovaný formát/verzia');
  timestamp(b.exportedAt, 'exportedAt');
  list(b.projects, 'projects', LIMITS.projects);
  if (!b.projects.length) invalid('projects', 'prázdny import');
  unique(b.projects.map(p => p.id), 'projects');
  b.projects.forEach((p, i) => validateProject(p, schema, 'projects.' + i));
  return b;
}
export function prepareImport(projects, schema) {
  return projects.map(p => {
    validateProject(p, schema);
    const copy = structuredClone(p);
    copy.id = uid();
    copy.revision = 0;
    copy.name = (p.name + ' (importovaná kópia)').slice(0, 200);
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    validateProject(copy, schema);
    return copy;
  });
}
const filled = v => typeof v === 'string' && v.trim().length > 0;
export function checkProject(p, schema) {
  const issues = [];
  const add = (path, message, route) => issues.push({
    path,
    message,
    route
  });
  for (const f of schema.fields) {
    const a = p.fields[f.id],
      route = `fields/${f.nodeId}`;
    if (a.status === 'na') {
      if (!filled(a.reason)) add(`fields.${f.id}.reason`, `${f.id}: N/A nemá skutkové a právne odôvodnenie.`, route);
    } else {
      if (!a.choices.length && !filled(a.text)) add(`fields.${f.id}`, `${f.id}: chýba odpoveď.`, route);
      if (a.status !== 'answered') add(`fields.${f.id}.status`, `${f.id}: stav ešte nie je zaznamenané ani odôvodnené N/A.`, route);
    }
  }
  for (const w of schema.worksheets) {
    const a = p.worksheets[w.id],
      route = `worksheets/${w.id}`;
    if (a.status === 'na') {
      if (!filled(a.reason)) add(`worksheets.${w.id}.reason`, `${w.title}: N/A potrebuje odôvodnenie.`, route);
      continue;
    }
    if (a.status !== 'answered') add(`worksheets.${w.id}.status`, `${w.title}: uplatniteľnosť a obsah nie sú uzavreté.`, route);
    for (const prompt of w.prompts) if (!filled(a.prompts[prompt.id])) add(`worksheets.${w.id}.prompts.${prompt.id}`, `${w.title}: prázdny bod „${prompt.label.slice(0, 100)}“.`, route);
    for (const t of w.tables) {
      if (!a.tables[t.id].length) add(`worksheets.${w.id}.tables.${t.id}`, `${w.title}: prázdna opakovateľná tabuľka (${t.label}).`, route);
      for (const r of a.tables[t.id]) if (r.values.some(v => !filled(v))) add(`worksheets.${w.id}.tables.${t.id}.${r.id}`, `${w.title}: neúplný pridaný riadok.`, route);
    }
    if (!w.prompts.length && !w.tables.length && !filled(a.text)) add(`worksheets.${w.id}`, `${w.title}: chýba vlastný záznam.`, route);
  }
  for (const r of schema.risks) {
    const d = p.dispositions[r.id];
    if (!d.status || !filled(d.reason)) add(`dispositions.${r.id}`, `${r.id}: neposúdená relevantnosť alebo chýba dôvod.`, 'risks');
    if (d.status === 'yes' && !p.risks.some(x => x.sourceId === r.id)) add(`dispositions.${r.id}.local`, `${r.id}: relevantnosť nemá miestny scenár.`, 'risks');
  }
  for (const r of p.risks) for (const k of ['title', 'type', 'scope', 'cause', 'harm', 'method', 'horizon', 'baseline', 'initialControls', 'inherentSeverity', 'inherentLikelihood', 'inherentLevel', 'inherentReason', 'residualSeverity', 'residualLikelihood', 'residualLevel', 'residualBasis', 'residualReason', 'evidence', 'owner', 'legalHigh', 'legalHighReason', 'review']) if (!filled(r[k])) add(`risks.${r.id}.${k}`, `${r.code || r.title || 'Miestny scenár'}: chýba ${riskFields[k].toLowerCase()}.`, 'risks');
  for (const c of p.controls) {
    for (const k of ['title', 'reason', 'scope', 'critical', 'state', 'owner', 'verifier', 'criterion', 'method', 'cases', 'positive', 'negative', 'configuration', 'testData', 'date', 'results', 'limits', 'validation', 'evidence']) if (!filled(c[k])) add(`controls.${c.id}.${k}`, `${c.code || c.sourceId || 'Opatrenie'}: chýba ${controlFields[k].toLowerCase()}.`, 'controls');
    if (c.critical === 'yes' && c.validation !== 'pass') add(`controls.${c.id}.critical`, `${c.code || c.sourceId}: kritická skúška nemá doložený úspešný výsledok.`, 'controls');
  }
  for (const e of p.evidence) {
    for (const k of ['code', 'content', 'location', 'version', 'scope', 'configuration', 'owner', 'verifier', 'date', 'validUntil', 'status', 'limits', 'refs']) if (!filled(e[k])) add(`evidence.${e.id}.${k}`, `${e.code || 'EVID'}: chýba ${evidenceFields[k].toLowerCase()}.`, 'evidence');
    if (e.status === 'na' && !filled(e.reason)) add(`evidence.${e.id}.reason`, `${e.code || 'EVID'}: N/A nemá dôvod.`, 'evidence');
  }
  for (const g of schema.gates) {
    const a = p.gates[g.id];
    for (const k of Object.keys(gateFields)) if (!filled(a[k])) add(`gates.${g.id}.${k}`, `${g.id}: chýba ${gateFields[k].toLowerCase()}.`, 'gates');
    if (a.result === 'blocked' || a.result === 'unproven' || a.applicability === 'uncertain') add(`gates.${g.id}.open`, `${g.id}: prekážka, nepreukázané alebo neistá uplatniteľnosť.`, 'gates');
  }
  for (const k of Object.keys(decisionFields)) if (!filled(p.decision[k])) add(`decision.${k}`, `Rozhodnutie: chýba ${decisionFields[k].toLowerCase()}.`, 'gates');
  const evidCodes = new Set(p.evidence.map(e => e.code.trim()).filter(Boolean));
  for (const [type, rows] of [['risks', p.risks], ['controls', p.controls], ['gates', Object.values(p.gates)]]) for (const row of rows) for (const code of row.evidence?.match(/\bEVID-[\p{L}\p{N}_-]+/gu) || []) if (!evidCodes.has(code)) add(`${type}.reference.${code}`, `Odkaz ${code} nemá záznam v EVID registri.`, type);
  return issues;
}
export function reviewProject(p, schema) {
  return {
    issues: checkProject(p, schema),
    authorizesStart: false,
    certifiesCompliance: false
  };
}
// Escaping prevents Markdown syntax in personal text from becoming links/images/HTML.
export const escapeMarkdown = s => String(s).replace(/[&<>]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
})[c]).replace(/([\\`*_{}\[\]()#+!|>~])/g, '\\$1');
const value = v => filled(v) ? escapeMarkdown(v) : '**Nevyplnené**';
function sourcePin(path) {
  return `[Pôvodný podklad a REF](podklady/${path})`;
}
function linesFor(record, defs, enums = {}) {
  return Object.entries(defs).map(([k, label]) => `**${label}:** ${value(record[k] ? enums[k]?.[record[k]] || record[k] : '')}`).join('\n\n');
}
export function exportMarkdown(p, schema) {
  validateProject(p, schema);
  let out = `# DPIA: ${escapeMarkdown(p.name)}\n\n**Posúdenie vplyvu na ochranu osobných údajov — vlastné záznamy používateľa.** Zdrojový stav podkladov: 2.12.2026.\n\nID: ${p.id}; revízia uloženia: ${p.revision}; aktualizácia: ${p.updatedAt}.\n\nÚplnosť vyplnenia nie je mierou súladu. Vyplnenie formulára samo osebe nepreukazuje zákonnosť nasadenia. Rozhoduje oprávnený prevádzkovateľ; DPO radí a monitoruje.\n\n`;
  for (const node of schema.nodes) {
    out += `${'#'.repeat(node.level)} ${node.title}\n\n`;
    for (const fid of node.fields) {
      const f = schema.fields.find(f => f.id === fid),
        a = p.fields[fid];
      out += `**${fid} — ${f.title} (SYN)**\n\n${f.question}\n\n**Stav záznamu:** ${answerStates[a.status]}\n\n**Vybrané pomôcky SYN:** ${a.choices.length ? a.choices.map(id => escapeMarkdown(f.options.find(o => o.id === id).label)).join('; ') : 'Nevybrané'}\n\n**Vlastná odpoveď:** ${value(a.text)}\n\n**Odôvodnenie / N/A:** ${value(a.reason)}\n\n**Vlastné zdrojové väzby:** ${value(a.refs)}\n\n**Zdrojová stopa:** ${sourcePin(f.source)}; ${f.dt.join(', ')}.\n\n${f.refs.join('\n\n')}\n\n`;
    }
  }
  out += '## Karty a prílohy 09\n\n';
  for (const w of schema.worksheets) {
    const a = p.worksheets[w.id];
    out += `### ${w.title}\n\n${sourcePin(w.source)}\n\n**Stav:** ${answerStates[a.status]}\n\n**Odôvodnenie / N/A:** ${value(a.reason)}\n\n**Vlastný záznam:** ${value(a.text)}\n\n**Väzby a podklady:** ${value(a.refs)}\n\n`;
    for (const prompt of w.prompts) out += `**${escapeMarkdown(prompt.label)}**\n\n${value(a.prompts[prompt.id])}\n\n`;
    for (const t of w.tables) {
      out += `**${t.label}**\n\n`;
      if (!a.tables[t.id].length) out += 'Nevyplnené — žiadny riadok.\n\n';
      for (const r of a.tables[t.id]) out += t.headers.map((h, i) => `**${escapeMarkdown(h)}:** ${value(r.values[i])}`).join('\n\n') + '\n\n';
    }
  }
  out += '## Výber katalógových rizík R01–R24\n\n';
  for (const r of schema.risks) {
    const d = p.dispositions[r.id];
    out += `### ${r.id} ${r.title}\n\n**Relevantnosť:** ${{
      '': 'Neposúdené',
      yes: 'Relevantné',
      no: 'Nerelevantné',
      uncertain: 'Neisté'
    }[d.status]}\n\n**Dôvod:** ${value(d.reason)}\n\n${sourcePin(r.source)}\n\n${r.refs.join('\n\n')}\n\n`;
  }
  out += '## Jediný register miestnych scenárov\n\n';
  if (!p.risks.length) out += 'Nevyplnené — žiadne miestne scenáre neboli pridané.\n\n';
  for (const r of p.risks) {
    out += `### ${escapeMarkdown(r.code || r.id)}\n\n${linesFor(r, riskFields, riskEnums)}\n\n`;
    const source = schema.risks.find(x => x.id === r.sourceId);
    if (source) out += `${sourcePin(source.source)}\n\n${source.refs.join('\n\n')}\n\n`;
  }
  out += '## Opatrenia a opakovateľné protokoly skúšok\n\n';
  if (!p.controls.length) out += 'Nevyplnené — žiadne opatrenia neboli pridané.\n\n';
  for (const c of p.controls) {
    out += `### ${escapeMarkdown(c.code || c.sourceId || c.id)}\n\n${linesFor(c, controlFields, controlEnums)}\n\n`;
    const source = schema.controls.find(x => x.id === c.sourceId);
    if (source) out += `${sourcePin(source.source)}; ${source.testId}.\n\n${source.refs.join('\n\n')}\n\n`;
    out += sourcePin('dpia-agenticka-ai/09-firemny-postup-a-prilohy.md#test-protokol') + '\n\n';
  }
  out += '## EVID register — iba metadata a odkazy\n\nObsah dôkazov ani externé prílohy nie sú súčasťou tejto aplikácie alebo zálohy.\n\n';
  if (!p.evidence.length) out += 'Nevyplnené — register je prázdny.\n\n';
  for (const e of p.evidence) out += `### ${escapeMarkdown(e.code || e.id)}\n\n${linesFor(e, evidenceFields, evidenceEnums)}\n\n**Dôkazové triedy:** ${e.classes.map(c => evidenceClasses[c]).join('; ') || 'Nevybrané'}\n\n`;
  out += '## Rozhodovacie podmienky G01–G06\n\n';
  for (const g of schema.gates) out += `### ${g.id} ${g.title}\n\n${linesFor(p.gates[g.id], gateFields, gateEnums)}\n\n`;
  out += sourcePin('dpia-agenticka-ai/09-firemny-postup-a-prilohy.md#rozhodnutie') + '\n\n## Faktické rozhodnutie prevádzkovateľa\n\n' + linesFor(p.decision, decisionFields, decisionEnums) + '\n\n## Otvorené medzery pri kontrole podkladov\n\n';
  const issues = checkProject(p, schema);
  out += issues.length ? issues.map(i => `- ${escapeMarkdown(i.message)}`).join('\n') : 'Kontrola nenašla prázdne položky podľa nastavených pravidiel. To nepotvrdzuje vecnú správnosť, účinnosť opatrení, GDPR súlad ani povolenie štartu.';
  return out + '\n\n## Podklady a hranice\n\n' + sourcePin('dpia-agenticka-ai/04-register-zdrojov.md') + '; ' + sourcePin('dpia-agenticka-ai/05-crosswalk-a-zdrojova-stopa.md') + '; ' + sourcePin('dpia-agenticka-ai/07-inventar-originalu-edpb.md') + '.\n\nZdrojové väzby a metodické podklady sú súčasťou distribúcie aplikácie. Export Markdown neobsahuje súkromné dôkazové prílohy ani úplné originálne publikácie vydavateľov.\n';
}
