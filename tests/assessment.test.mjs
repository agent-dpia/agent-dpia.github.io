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
  fieldGap,
  checks
} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {registerEditions} from '../assets/editions.js';
import {freshPurpose} from '../assets/purposes.js';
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
test('Both statutory bases need a provision and a purpose connection, including imported answers', () => {
  for (const id of ['F25-03','F25-05']) {
    const p=make();
    Object.assign(p.fields.F25,{text:'Local public service',status:'answered',choices:[id]});
    assert.equal(complete(p,'F25'),false);
    const d=p.guide.facts=openFacts();
    d.law='Section 3';
    d.link=' ';
    assert.match(fieldGap(p,'F25'),/predpis/);
    d.link='Check eligibility';
    assert.equal(complete(p,'F25'),true);
    assert.equal(checks(p).some(x=>x.path==='fields.F25.conflict'),false);
    d.law='';
    const restored=validateBackup(serializeBackup([p],schema),schema).projects[0];
    assert.equal(complete(restored,'F25'),false);
    p.fields.F25.choices=[];
    assert.ok(checks(p).some(x=>x.path==='fields.F25.conflict'));
  }
});
test('Each statutory purpose needs its own provision and reasoning', () => {
  const p=make();
  p.purposes=['c','e'].map(basis=>({...freshPurpose(),name:'Support',data:'Request',why:'Eligibility',
    role:'Controller',owner:'Manager',phase:'Triage',basis,conditions:'Local service',
    result:'Open',source:'Section 3',reason:'Assign a reviewer'}));
  assert.equal(fieldGap(p,'F25'),'');
  for(const row of p.purposes) for(const key of ['source','reason']) {
    const prior=row[key];
    row[key]=' ';
    assert.ok(fieldGap(p,'F25'));
    row[key]=prior;
  }
});
test('A selected legal basis is a proposal in SK and EN across profiles, reports and audit', () => {
  const sk=JSON.parse(source('data/schema.json'));
  registerEditions(sk,JSON.parse(source('data/schema.en.json')));
  const p=make();
  Object.assign(p.fields.F25,{text:'Check with the controller.',status:'answered',choices:['F25-03','F25-05','F25-06']});
  const original=JSON.stringify(sk);
  try {
    for (const lang of ['sk','en']) {
      setLanguages(lang==='sk'?'en':'sk',lang);
      for (const profile of [null,{types:['camera'],ai:'no',capabilities:[]},{types:['support'],ai:'yes',capabilities:['act']}]) {
        if (profile) p.profile=profile;
        const before=JSON.stringify(p);
        for (const mode of ['dpia','audit','summary','all']) {
          const output=exportMarkdown(p,sk,mode);
          assert.doesNotMatch(output,/s presným právom|s úplným testom|complete the full test/i);
          assert.match(output,lang==='sk'?/Zvažované právne základy/:/Legal bases under consideration/);
          assert.match(output,lang==='sk'?/konkrétny predpis/:/Specify the law/);
        }
        assert.equal(JSON.stringify(p),before);
      }
    }
    assert.equal(JSON.stringify(sk),original);
  } finally {setLanguages('sk');}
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
