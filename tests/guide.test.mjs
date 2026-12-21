import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readFileSync
} from 'node:fs';
import * as m from '../assets/model.js';
const s = JSON.parse(readFileSync(new URL('../data/schema.json', import.meta.url)));
const make = () => m.createProject(s, 'Skúška');
test('Výber príkladu neuzavrie účel', () => {
  const p = make();
  p.fields.F14.choices = ['F14-07'];
  p.fields.F14.status = 'answered';
  assert(m.checkProject(p, s).some(i => i.path === 'fields.F14'));
});
test('DPIA na čítanie zachová poradie aj chýbajúce témy bez prázdnych formulárov', () => {
  const p = make(),
    md = m.exportMarkdown(p, s, 'full');
  assert(!md.includes('Vlastná odpoveď:'));
  assert(md.includes('Doplniť'));
  assert(!md.includes('SYN'));
  assert(md.includes('## 6 Záver'));
  assert.equal((md.match(/^#{2,4} /gm) || []).length, 45);
});
test('Predpokladaná ochrana a zavedené opatrenie sú rôzne stavy', () => {
  const p = make();
  const c = m.createControl('C08');
  c.state = 'planned';
  c.validation = 'pass';
  p.controls.push(c);
  assert(m.checkProject(p, s).some(i => i.path.endsWith('.conflict')));
});
test('Bez podkladov sa nevydá automatický súhlas', () => {
  const p = make();
  p.decision.state = 'phase';
  const r = m.createRisk('R13');
  r.legalHigh = 'yes';
  p.risks.push(r);
  assert(m.checkProject(p, s).some(i => i.path === 'decision.conflict'));
  assert.equal(m.reviewProject(p, s).authorizesStart, false);
});
import {
  newGuide,
  fieldGap,
  complete,
  order,
  questions,
  matchedControls,
  extraText,
  checks
} from '../assets/guide.js';
import {
  recordGroups
} from '../assets/records.js';
test('Štruktúrovaný účel nevyžaduje prepis do voľného textu', () => {
  const p = make();
  p.guide = newGuide();
  const g = p.guide;
  Object.assign(g.purpose, {
    result: 'pripraviť návrh odpovede',
    people: 'pracovníka',
    data: 'číslo objednávky',
    why: 'Identifikuje prípad.'
  });
  assert.equal(fieldGap(p, 'F14'), '');
  p.fields.F14.status = 'answered';
  assert(complete(p, 'F14'));
  assert(m.exportMarkdown(p, s, 'full').includes('číslo objednávky'));
  g.purpose.why = '';
  assert(!complete(p, 'F14'));
  assert(fieldGap(p, 'F14').includes('Prečo'));
});
import {
  riskFields,
  controlFields,
  evidenceFields
} from '../assets/definitions.js';
import {
  plainOption
} from '../assets/guide.js';
test('Každá otázka má práve jeden krok a každá karta má všetky pôvodné polia', () => {
  const ids = s.fields.map(x => x.id).sort();
  assert.deepEqual(order.filter(x => x.startsWith('F')).sort(), ids);
  assert.deepEqual(Object.keys(questions).sort(), ids);
  for (const [kind, defs] of Object.entries({
      risks: riskFields,
      controls: controlFields,
      evidence: evidenceFields
    })) {
    const fields = recordGroups[kind].groups.flatMap(pair => pair[1].split(' '));
    assert.deepEqual(fields.sort(), Object.keys(defs).sort());
  }
  for (const f of s.fields)
    for (const o of f.options) {
      assert(plainOption(o).trim());
      assert.doesNotMatch(plainOption(o), /\b(?:SYN|EVID|RoPA|G0[1-6]|RAG|DPO)\b/, o.id);
    }
});
test('Návrhy ochrany pre všetky scenáre pochádzajú z katalógu', () => {
  assert.deepEqual(matchedControls(s.risks.find(x => x.id === 'R13')), ['C08', 'C18', 'C19', 'C20']);
  for (const r of s.risks) {
    const picks = matchedControls(r);
    assert(picks.length > 0);
    assert(picks.every(id => s.controls.some(c => c.id === id)));
  }
});
test('Výber činností stačí bez prepisu, právny základ potrebuje konkrétne zdôvodnenie', () => {
  const p = make();
  p.fields.F16.choices = ['F16-01', 'F16-05'];
  p.fields.F16.status = 'answered';
  p.fields.F25.choices = ['F25-06'];
  p.fields.F25.status = 'answered';
  assert(complete(p, 'F16'));
  assert(!complete(p, 'F25'));
  const md = m.exportMarkdown(p, s, 'full');
  assert(md.includes('Získavanie a zaznamenávanie'));
  assert(md.includes('Vymazávanie alebo ukončenie'));
  assert.equal((md.match(/^#{2,4} /gm) || []).length, 45);
});
test('Vylúčená situácia, neoverený podklad a neoverené zníženie rizika sa zobrazia pri kontrole', () => {
  const p = make(),
    r = m.createRisk('R13'),
    c = m.createControl('C08'),
    e = m.createEvidence();
  p.guide = newGuide();
  p.risks.push(r);
  p.controls.push(c);
  p.evidence.push(e);
  p.guide.links.push({
    from: r.id,
    to: c.id
  }, {
    from: c.id,
    to: e.id
  });
  p.dispositions.R13.status = 'no';
  Object.assign(c, {
    state: 'implemented',
    validation: 'pass',
    criterion: 'Cieľ',
    results: 'Výsledok'
  });
  e.status = 'available';
  r.residualBasis = 'validated';
  r.residualScope = 'Vymedzený rozsah';
  assert(checks(p).some(x => x.path.endsWith('.excluded')));
  for (const type of ['risks', 'controls']) assert(checks(p).some(x => x.path.startsWith(type) && x.path.endsWith('.conflict')));
  e.status = 'verified';
  p.dispositions.R13.status = 'yes';
  p.guide.links.push({
    from: r.id,
    to: e.id
  });
  assert.deepEqual(checks(p).map(x=>x.path), ['risks.'+r.id+'.inherent.unrated', 'risks.'+r.id+'.residual.unrated']);
  // Verified evidence alone does not determine either estimate.
  Object.assign(r, {method:'Pravidlo', horizon:'Mesiac'});
  for (const stage of ['inherent','residual']) Object.assign(r, {
    [stage+'Severity']:'Z1', [stage+'Likelihood']:'P1', [stage+'Level']:'low', [stage+'Reason']:'Test'
  });
  assert.equal(checks(p).length, 0);
  c.validation = '';
  assert(checks(p).some(x => x.path.endsWith('.protection')));
});
test('Nové údaje sprievodcu sa obnovia iba s platnými identifikátormi, väzbami a úlohami', () => {
  const p = make();
  p.guide = newGuide();
  const g = p.guide;
  g.tasks = [{
    id: m.uid('t'),
    field: 'F13',
    question: 'Komu?',
    owner: 'Správca',
    due: '2026-12-14',
    reply: '',
    done: false
  }];
  g.changes = [{
    id: m.uid('h'),
    field: 'F19',
    message: 'Zmena',
    previous: 'Predtým',
    date: new Date().toISOString(),
    resolution: ''
  }];
  g.send = 'person';
  g.checks = ['stop'];
  p.evidence.push(m.createEvidence());
  g.links = [{
    from: 'F19',
    to: p.evidence[0].id
  }];
  const raw = m.serializeBackup([p], s);
  assert.deepEqual(m.validateBackup(raw, s).projects[0], p);
  for (const bad of [x => x.last = 'toString', x => x.send = 'agent', x => x.checks.push('only'), x => x.checks.push('stop'), x => x
      .links.push(x.links[0]), x => x.links[0].to = 'F02', x => x.purpose.test = 2, x => x.tasks[0].done = true, x => x.tasks[0]
      .field = 'F58'
    ]) {
    const b = JSON.parse(raw);
    bad(b.projects[0].guide);
    assert.throws(() => m.validateBackup(JSON.stringify(b), s));
  }
  const legacy = JSON.parse(raw);
  legacy.version = 2;
  legacy.format = 'dpia-pracovna';
  assert.throws(() => m.validateBackup(JSON.stringify(legacy), s));
});
test('Rozlišuje neurčené odpovede, rozpor oprávnení, právny základ a úlohy', () => {
  const p = make();
  p.guide = newGuide();
  p.guide.send = 'person';
  p.guide.checks = ['stop'];
  p.fields.F22.choices = ['F22-09'];
  p.fields.F25.choices = ['F25-06'];
  p.fields.F26.status = 'na';
  assert.deepEqual(checks(p).map(x => x.route), ['guide/F22', 'guide/F26']);
  p.guide.send = 'unknown';
  p.guide.checks = [];
  assert(fieldGap(p, 'F19'));
  assert.equal(extraText(p, 'F19'), '');
});

test('Voľby pre jedinú skupinu ľudí a konkrétne údaje netreba prepisovať', () => {
  const p = make(),
    a = p.fields.F13;
  a.status = 'answered';
  a.choices = ['F13-13', 'F13-09', 'F13-11'];
  assert(complete(p, 'F13'));
  a.choices.push('F13-12');
  assert(!complete(p, 'F13'));
  a.text = 'Zákazníkov sa týkajú objednávky, zamestnancov identifikátor.';
  assert(complete(p, 'F13'));
});
test('Prepojenia z otázok, kariet a rozhodnutí sa exportujú s auditnou stopou', () => {
  const p = make();
  p.guide = newGuide();
  const r = m.createRisk('R13'),
    c = m.createControl('C08'),
    e = m.createEvidence();
  r.title = 'Riziko odhalenia';
  c.title = 'Oddelenie účtov';
  e.code = 'Správa zo skúšky';
  p.risks.push(r);
  p.controls.push(c);
  p.evidence.push(e);
  p.guide.links = [{
    from: 'F22',
    to: r.id
  }, {
    from: 'k01',
    to: e.id
  }, {
    from: 'G01',
    to: c.id
  }, {
    from: 'decision',
    to: e.id
  }];
  const md = m.exportMarkdown(p, s, 'all');
  for (const label of ['Riziko · Riziko odhalenia', 'Opatrenie · Oddelenie účtov', 'Podklad · Správa zo skúšky']) assert(md.includes(
    label));
  p.guide.links[0].from = 'G09';
  assert.throws(() => m.validateProject(p, s));
});
test('Kapitoly a citácie sa odkazujú na existujúce lokálne súbory a kotvy', () => {
  const p = make();
  p.risks = s.risks.map(r => m.createRisk(r.id));
  p.controls = s.controls.map(c => m.createControl(c.id));
  const links = [...m.exportMarkdown(p, s, 'all').matchAll(/\]\((podklady\/[^)]+)\)/g)].map(m => m[1]);
  assert(links.length > 300);
  const sources = new Map();
  for (const target of new Set(links)) {
    const [file, id] = target.split('#');
    if (!sources.has(file)) sources.set(file, readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
    if (id) assert(sources.get(file).includes('id="' + id + '"'), target);
  }
});
