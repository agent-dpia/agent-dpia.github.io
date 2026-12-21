import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
let core = {},
  schema = {};
try {
  core = await import('../assets/model.js');
} catch (e) {
  if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e;
}
try {
  schema = JSON.parse(fs.readFileSync(new URL('../data/schema.json', import.meta.url)));
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}
const requireCore = () => assert.equal(typeof core.createProject, 'function', 'Modul údajov DPIA nie je dostupný.');
const make = () => {
  requireCore();
  return core.createProject(schema, 'Testovacia DPIA');
};
test('zdrojová schéma zachováva 45 sekcií, 57 F v pôvodnom poradí, 9 K, 24 R, 26 C/T a 6 G', () => {
  assert.equal(schema.nodes?.length, 45);
  assert.equal(schema.fields?.length, 57);
  assert.equal(new Set(schema.fields.map(f => f.id)).size, 57);
  assert.equal(schema.fields.findIndex(f => f.id === 'F36') + 1, schema.fields.findIndex(f => f.id === 'F34'));
  assert.equal(schema.worksheets.filter(w => /^k\d\d$/.test(w.id)).length, 9);
  assert.equal(schema.risks.length, 24);
  assert.equal(schema.controls.length, 26);
  assert.equal(schema.gates.length, 6);
  assert.ok(schema.fields.every(f => f.markdown.includes('**REF') && f.question && f.options.length >= 2));
  assert.deepEqual(schema.materials.filter(f => f.path.endsWith('.md')).map(f => f.path), ['00-sprievodca.md','01-dpia-sablona.md','02-katalog-rizik.md','03-katalog-opatreni-a-testov.md','04-register-zdrojov.md','05-crosswalk-a-zdrojova-stopa.md','06-metodicke-limity.md','07-inventar-originalu-edpb.md','09-firemny-postup-a-prilohy.md'].map(n => 'dpia-agenticka-ai/' + n));
  assert.equal(schema.worksheets.length, 14);
  assert.equal(schema.inventory.semantic_items.length, 92);
  assert.equal(schema.inventory.physical_cells.length, 303);
});
test('nový projekt nepredvyplní odpovede, právne závery, voľby, riziká ani opatrenia', () => {
  const p = make();
  assert.equal(p.name, 'Testovacia DPIA');
  assert.equal(p.risks.length, 0);
  assert.equal(p.controls.length, 0);
  assert.equal(p.evidence.length, 0);
  for (const a of Object.values(p.fields)) assert.deepEqual(a, {
    status: '',
    choices: [],
    text: '',
    reason: '',
    refs: ''
  });
  for (const a of Object.values(p.dispositions)) assert.deepEqual(a, {
    status: '',
    reason: ''
  });
  for (const a of Object.values(p.gates)) assert.ok(Object.values(a).every(v => v === ''));
  for (const a of Object.values(p.worksheets)) {
    assert.equal(a.text, '');
    assert.equal(a.status, '');
    assert.ok(Object.values(a.prompts).every(v => v === ''));
    assert.ok(Object.values(a.tables).every(v => v.length === 0));
  }
  assert.ok(Object.values(p.decision).every(v => v === ''));
});
test('JSON roundtrip zachová viac checkboxov, vlastný text, G a zdrojové väzby', () => {
  const p = make();
  p.fields.F01.choices = schema.fields[0].options.slice(0, 2).map(o => o.id);
  p.fields.F01.text = 'Vlastná odpoveď <script>alert(1)</script>';
  p.fields.F01.refs = 'EVID-01; K01';
  p.fields.F01.status = 'working';
  p.gates.G01.reason = 'Konkrétna podmienka';
  p.gates.G01.applicability = 'uncertain';
  const text = core.serializeBackup([p], schema);
  const restored = core.validateBackup(text, schema);
  assert.deepEqual(restored.projects, [p]);
  assert.equal({}.polluted, undefined);
});
test('import odmietne zlú verziu, enumy, ID, neznáme polia a prototype pollution ešte pred zápisom', () => {
  const p = make(),
    b = JSON.parse(core.serializeBackup([p], schema));
  for (const bad of [{
    ...b,
    version: 99
  }, {
    ...b,
    projects: [{
      ...p,
      revision: -1
    }]
  }, {
    ...b,
    projects: [{
      ...p,
      id: 'javascript:bad'
    }]
  }, {
    ...b,
    projects: [{
      ...p,
      extra: 'bad'
    }]
  }]) assert.throws(() => core.validateBackup(JSON.stringify(bad), schema));
  const bad = structuredClone(b);
  bad.projects[0].fields.F01.status = 'PASS';
  assert.throws(() => core.validateBackup(JSON.stringify(bad), schema));
  assert.throws(() => core.validateBackup('{"format":"dpia-pracovna","version":1,"__proto__":{"polluted":true},"projects":[]}', schema));
  const badChoice = structuredClone(b);
  badChoice.projects[0].fields.F01.choices = ['not-an-option'];
  assert.throws(() => core.validateBackup(JSON.stringify(badChoice), schema));
  assert.throws(() => core.validateBackup('x'.repeat(core.MAX_BACKUP_BYTES + 1), schema));
});
test('kolízie importu vytvoria nové ID bez zmeny pôvodných odpovedí', () => {
  const p = make();
  p.fields.F09.text = 'Dôvod';
  const copies = core.prepareImport([p], schema);
  assert.notEqual(copies[0].id, p.id);
  assert.equal(copies[0].revision, 0);
  assert.deepEqual(copies[0].fields, p.fields);
  assert.equal(p.name, 'Testovacia DPIA');
});
test('N/A potrebuje dôvod a žiadna kontrola podkladov nevydáva povolenie ani súlad', () => {
  const p = make();
  p.fields.F01.status = 'na';
  let issues = core.checkProject(p, schema);
  assert.ok(issues.some(i => i.path === 'fields.F01.reason'));
  p.fields.F01.reason = 'Konkrétny skutkový a právny dôvod';
  issues = core.checkProject(p, schema);
  assert.ok(!issues.some(i => i.path === 'fields.F01.reason'));
  assert.equal(core.reviewProject(p, schema).authorizesStart, false);
  assert.equal(core.reviewProject(p, schema).certifiesCompliance, false);
  for (const g of Object.values(p.gates)) Object.assign(g, {
    applicability: 'yes',
    result: 'clear',
    reason: 'Dôvod',
    scope: 'Operácia',
    phase: 'Pilot',
    configuration: 'v1',
    evidence: 'EVID-01',
    owner: 'Oprávnená osoba',
    verifier: 'Overovateľ',
    date: '2026-12-03',
    condition: 'Uzavreté'
  });
  assert.equal(core.reviewProject(p, schema).authorizesStart, false);
});
test('miestny scenár a opatrenie sú prázdne až do vlastného zápisu; validácia bez PASS', () => {
  const p = make();
  const r = core.createRisk('R01');
  assert.equal(r.sourceId, 'R01');
  assert.equal(r.title, '');
  assert.equal(r.type, '');
  assert.equal(r.inherentLevel, '');
  assert.equal(r.residualLevel, '');
  const c = core.createControl('C01');
  assert.equal(c.sourceId, 'C01');
  assert.equal(c.state, '');
  assert.equal(c.validation, '');
  assert.equal(c.criterion, '');
  p.risks.push(r);
  p.controls.push(c);
  p.evidence.push(core.createEvidence());
  core.validateBackup(core.serializeBackup([p], schema), schema);
});
test('Markdown export zachová hierarchiu, skutočné voľby/text a viditeľné nevyplnené časti', () => {
  const p = make();
  p.fields.F01.choices = [schema.fields[0].options[0].id];
  p.fields.F01.text = 'Presná vlastná veta';
  p.fields.F01.refs = 'EVID-01';
  const md = core.exportMarkdown(p, schema);
  assert.ok(md.includes('Posúdenie vplyvu na ochranu osobných údajov — vlastné záznamy používateľa.'));
  assert.ok(!md.includes('**Pracovná verzia —'));
  assert.ok(md.includes('Presná vlastná veta'));
  assert.ok(md.includes(schema.fields[0].options[0].label));
  assert.ok(md.includes('Nevyplnené'));
  assert.ok(md.includes('REF'));
  assert.ok(md.includes('EVID-01'));
  let last = -1;
  for (const node of schema.nodes) {
    const pos = md.indexOf(`${'#'.repeat(node.level)} ${node.title}`, last + 1);
    assert.ok(pos > last, node.title);
    last = pos;
  }
  assert.ok(md.indexOf('F36 —') < md.indexOf('F34 —'));
  assert.ok(md.includes('G06'));
  assert.ok(md.includes('K09'));
});
test('export má v hlavnej DPIA presne pôvodných 45 nadpisov; F nerozbije h4 hierarchiu', () => {
  const p = make();
  const markdown = core.exportMarkdown(p, schema);
  const start = markdown.indexOf('## 0 Prehľad spracúvania');
  const end = markdown.indexOf('## Auditná príloha');
  const body = markdown.slice(start, end);
  const headings = [...body.matchAll(/^(#{2,6}) (.+)$/gm)].map(m => ({
    level: m[1].length,
    title: m[2]
  }));
  assert.deepEqual(headings, schema.nodes.map(n => ({
    level: n.level,
    title: n.title
  })));
  assert.doesNotMatch(body, /\(SYN\)/);
  assert.match(markdown.slice(end), /\*\*F13 — Inventár údajov a osôb \(SYN\)\*\*/);
});
test('identita projektu zablokuje inú verziu, zmenu významu aj poradia možností bez reinterpretácie', () => {
  const p = make();
  p.fields.F01.choices = [schema.fields[0].options[0].id];
  const backup = core.serializeBackup([p], schema);
  for (const change of ['version', 'label', 'order', 'source']) {
    const other = structuredClone(schema);
    if (change === 'version') other.version++;
    if (change === 'label') other.fields[0].options[0].label = 'Zamenený význam voľby';
    if (change === 'order') other.fields[0].options.reverse();
    if (change === 'source') other.sourceId = 'iný-zdroj';
    assert.throws(() => core.validateBackup(backup, other), /podklad|schém|verzi/i);
    assert.throws(() => core.validateProject(p, other), /podklad|schém|verzi/i);
  }
  assert.ok(p.binding.semanticSnapshot.includes(schema.fields[0].options[0].label));
  assert.equal(core.validateBackup(backup, schema).projects[0].fields.F01.choices[0], schema.fields[0].options[0].id);
});
