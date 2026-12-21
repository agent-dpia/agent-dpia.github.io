import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createProject, createRisk, createControl, createEvidence, exportMarkdown, uid } from '../assets/model.js';
import { newGuide } from '../assets/guide.js';
import { renderMarkdown } from '../assets/markdown.js';
import { catalogName } from '../assets/catalog-names.js';

const schema = JSON.parse(readFileSync(new URL('../data/schema.json', import.meta.url), 'utf8'));
const project = () => Object.assign(createProject(schema, 'Reklamácie a splátky'), {guide: newGuide()});

test('V zhrnutí aj plnom texte zostane rozhodujúca posledná veta a každá otvorená úloha', () => {
  const p = project();
  const conclusion = 'Rozsah skúšky preberieme na stretnutí. '.repeat(16) + 'Splátky zatiaľ nesmieme spustiť.';
  p.fields.F57.text = conclusion;
  p.guide.tasks = Array.from({length: 8}, (_, i) => ({
    id: uid('t'), field: 'F19', question: 'Overenie číslo ' + (i + 1), owner: 'IT', due: '2027-01-03',
    reply: i === 6 ? 'Zapracované' : '', done: i === 6
  }));
  Object.assign(p.gates.G03, {result: 'blocked', reason: 'Chýba skúška zmeny práv.'});
  for (const mode of ['summary', 'full']) {
    const md = exportMarkdown(p, schema, mode);
    assert.ok(md.includes(conclusion));
    assert.ok(md.includes('Chýba skúška zmeny práv.'));
    assert.ok(md.includes('Úlohy na overenie · 7'));
    for (const task of p.guide.tasks) assert.equal(md.includes(task.question), !task.done);
  }
  assert.match(exportMarkdown(p, schema, 'audit'), /Zapracované/);
});

test('Riziko, účinok ochrany, podklady a neistoty sa dajú porovnať pred opatrením aj po ňom', () => {
  const p = project();
  const r = Object.assign(createRisk('R12'), {
    title: 'Nežiadaná zmena splátok', owner: 'Vedúca účtovníctva',
    harm: 'Náklady na vymáhanie', inherentLevel: 'high', inherentSeverity: 'Z3', inherentLikelihood: 'P3',
    method: 'Podniková stupnica', horizon: 'Rok', inherentReason: 'Časté omyly',
    residualLevel: 'low', residualBasis: 'projected', residualSeverity: 'Z1', residualLikelihood: 'P1',
    residualReason: 'Bez pilotu odhad skontrolujeme znova.', legalHigh: 'uncertain'
  });
  const control = Object.assign(createControl('C12'), {state: 'planned'});
  const evidence = Object.assign(createEvidence(), {code: 'Protokol kontroly', status: 'requested'});
  p.risks.push(r, createRisk('R05'));
  p.controls.push(control, createControl('C11'));
  p.evidence.push(evidence);
  p.guide.links.push({from: r.id, to: control.id}, {from: control.id, to: evidence.id});
  for (const mode of ['summary', 'full']) {
    const md = exportMarkdown(p, schema, mode);
    for (const phrase of ['Východiskové riziko · Vysoké', 'Závažnosť · Vážna', 'Iba predpoklad po plánovaných zmenách · Nízke',
        r.owner, r.harm, r.residualReason, 'ešte nevieme', catalogName('C12'), 'Plánované', 'výsledok skúšky chýba',
        'Protokol kontroly · Vyžiadané', 'Opatrenie nie je priradené k riziku', catalogName('R05'), 'Východiskové riziko · treba doplniť',
        'Zostávajúce riziko zatiaľ nebolo určené']) assert.ok(md.includes(phrase), phrase);
    assert.doesNotMatch(md, /undefined|\bnull\b/);
  }
});

test('Voľba redakcie upozorní na neskrátený výstup a text nevytvára aktívny obsah', () => {
  const p = project();
  p.fields.F12.choices = ['F12-05'];
  const sample = 'Zostáva tu text. <img src=x> [údaj](javascript:void) | časť';
  p.fields.F19.text = sample;
  p.risks.push(Object.assign(createRisk(), {title: sample, harm: sample, evidence: sample}));
  for (const mode of ['summary', 'full', 'audit', 'all']) {
    const md = exportMarkdown(p, schema, mode);
    assert.match(md, /Export bez automatickej redakcie/);
    assert.match(md, /Zostáva tu text/);
    const html = renderMarkdown(md);
    assert.doesNotMatch(html, /<img\b|<script\b|<iframe\b|href="javascript:/i);
    if (mode === 'full') assert.equal((html.match(/<h[234]>/g) || []).length, 45);
  }
});
