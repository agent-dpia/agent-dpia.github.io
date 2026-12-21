import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readFileSync
} from 'node:fs';
import {
  openFacts,
  referenceLevel,
  estimate,
  flowKeys
} from '../assets/assessment.js';
import {
  newGuide,
  complete,
  checks
} from '../assets/guide.js';
import {
  trial
} from '../assets/prompts.js';
import {
  createProject,
  createRisk,
  createControl,
  exportMarkdown,
  validateBackup,
  serializeBackup,
  checkProject
} from '../assets/model.js';
const source = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const schema = JSON.parse(source('data/schema.json'));
const make = () => Object.assign(createProject(schema, 'Test'), {
  guide: newGuide()
});
test('Stupnica súhlasí so všetkými bunkami pôvodnej prílohy', () => {
  const text = source('podklady/dpia-agenticka-ai/09-firemny-postup-a-prilohy.md');
  const map = {
    'nízke': 'low',
    'stredné': 'medium',
    'vysoké': 'high',
    'kritické': 'critical'
  };
  const rows = text.split('\n').filter(l => /^\| Z[1-4] \|/.test(l));
  assert.equal(rows.length, 4);
  for (const row of rows) {
    const [z, ...cells] = row.split('|').map(v => v.trim()).filter(Boolean);
    assert.equal(cells.length, 4);
    cells.forEach((value, i) => assert.equal(referenceLevel(z, 'P' + (i + 1)), map[value]));
  }
  assert.equal(referenceLevel('unknown', 'P1'), 'unknown');
  assert.equal(referenceLevel('', 'P4'), '');
  for (const item of schema.controls) assert.ok(trial(item.id));
});
test('Odchýlka je viditeľná pred aj po opatreniach a nemení právny záver', () => {
  const p = make(),
    r = createRisk('R13');
  p.risks.push(r);
  for (const prefix of ['inherent', 'residual']) {
    r[prefix + 'Severity'] = 'Z4';
    r[prefix + 'Likelihood'] = 'P4';
    r[prefix + 'Level'] = 'low';
    assert.ok(estimate(r, prefix).pending);
    assert.ok(checks(p).some(x => x.route === 'risks/0/' + prefix + 'Level' && x.message.includes('Kritické')));
  }
  assert.equal(r.legalHigh, '');
  for (const mode of ['summary', 'full', 'audit', 'all']) assert.match(exportMarkdown(p, schema, mode), /Kritické/);
  Object.assign(r, {
    method: 'Vlastné pravidlo 1',
    horizon: 'Mesiac',
    inherentReason: 'Dôvod',
    owner: 'Tím',
    authority: 'Vedenie',
    evidence: 'Protokol'
  });
  assert.equal(estimate(r, 'inherent').pending, false);
  assert.match(estimate(r, 'inherent').message, /Kritické/);
  assert.equal(r.inherentLevel, 'low');
});
test('Zhrnutie rozlišuje plán, nedoloženú skúšku a neistý právny záver aj pri piatom scenári', () => {
  const p = make(),
    r = createRisk('R13'),
    c = createControl('C08');
  Object.assign(r, {
    title: 'Zámena',
    residualLevel: 'low',
    residualBasis: 'projected',
    legalHigh: 'uncertain'
  });
  c.state = 'planned';
  p.controls.push(c);
  p.risks.push(...Array.from({
    length: 4
  }, () => createRisk()), r);
  p.guide.links.push({
    from: r.id,
    to: c.id
  });
  const summary = exportMarkdown(p, schema, 'summary');
  for (const label of ['Zámena', 'Plánované', 'výsledok skúšky chýba', 'Iba predpoklad', 'ešte nevieme']) assert.ok(summary.includes(
    label));
  p.decision.state = 'phase';
  assert.ok(checkProject(p, schema).some(x => x.path === 'decision.conflict'));
});
test('Staršie odpovede zostávajú v súbore, nedoložené závery ostávajú otvorené', () => {
  const p = make();
  for (const key of ['F09', 'F25', 'F27']) Object.assign(p.fields[key], {
    text: 'Ešte preveríme.',
    status: 'answered'
  });
  p.fields.F25.choices.push('F25-03');
  const before = serializeBackup([p], schema);
  assert.equal(validateBackup(before, schema).version, 3);
  for (const key of ['F09', 'F25', 'F27']) assert.equal(complete(p, key), false);
  const d = p.guide.facts = openFacts();
  Object.assign(d, {
    law: 'Predpis a ustanovenie',
    link: 'Väzba',
    sensitive: 'open',
    need: 'reviewed'
  });
  assert.ok(complete(p, 'F25') && !complete(p, 'F09') && !complete(p, 'F27'),
    'Samotná staršia voľba Posúdené neuzavrie nevyplnenú kartu potreby DPIA.');
  const row = Object.fromEntries(Object.keys(flowKeys).map(k => [k, 'Text']));
  d.flows.push(row);
  p.fields.F20.status = 'answered';
  assert.ok(complete(p, 'F20'));
  row.country = '';
  assert.ok(!complete(p, 'F20'));
  const after = validateBackup(serializeBackup([p], schema), schema);
  assert.equal(after.version, 4);
  assert.deepEqual(after.projects[0], p);
  assert.match(exportMarkdown(p, schema, 'audit'), /Predpis a ustanovenie/);
  for (const edit of [v => v.sensitive = 'yes', v => v.flows[0].country = 4, v => v.unknown = '', v => v.flows[0].extra = '']) {
    const copy = structuredClone(after);
    edit(copy.projects[0].guide.facts);
    assert.throws(() => validateBackup(JSON.stringify(copy), schema));
  }
});
