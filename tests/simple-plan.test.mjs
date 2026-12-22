import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreening} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {groups, stepInfo, focusFor} from '../assets/simple-plan.js';

const schema = JSON.parse(readFileSync(new URL('../data/schema.json', import.meta.url), 'utf8'));
const fresh = () => ({...createScreening(schema, 'Orders'), guide: newGuide()});
const fields = schema.fields.map(f => f.id);
function select(p, option) {
  const id = option.split('-')[0];
  assert.ok(schema.fields.find(f => f.id === id).options.some(o => o.id === option), option);
  p.fields[id].choices = [option];
}
function promoted(p, ...ids) {
  for (const id of ids) {
    const sk = focusFor(p, id, 'sk');
    const en = focusFor(p, id, 'en');
    assert.ok(sk && en && sk !== en, id);
  }
}
function normal(p, ...ids) {
  for (const id of ids) for (const lang of ['sk', 'en']) assert.equal(focusFor(p, id, lang), '', id);
}

test('16 steps cover exactly the source fields with the intended primary questions', () => {
  assert.deepEqual(groups.map(g => g[0]), [
    'F14', 'F19', 'F13', 'F01', 'F09', 'F20', 'F25', 'F41',
    'F32', 'F38', 'F43', 'F47', 'F51', 'F03', 'F56', 'F57'
  ]);
  assert.equal(fields.length, 57);
  assert.deepEqual(groups.flat().sort(), [...fields].sort());
  for (let n = 1; n <= groups.length; n++) {
    const sk = stepInfo(n, 'sk');
    const en = stepInfo(n, 'en');
    for (const key of ['title', 'question', 'hint', 'example']) {
      assert.ok(sk[key].trim() && en[key].trim());
      assert.notEqual(sk[key], en[key]);
      assert.doesNotMatch(sk[key] + ' ' + en[key], /\b(DPO|GDPR|DPIA|SYN|RAG|API|F\d\d)\b/);
    }
    assert.match(sk.question, /\?$/);
    assert.match(en.question, /\?$/);
  }
});

test('blank projects and words alone cannot suggest follow-ups, decisions or exclusions', () => {
  const p = fresh();
  normal(p, ...fields);
  for (const answer of Object.values(p.fields)) {
    answer.text = 'consent article 9 DPO health automatic interest F25-06 oprávnený záujem';
    answer.status = 'answered';
  }
  const before = structuredClone(p);
  normal(p, ...fields);
  assert.deepEqual(p, before);
});

test('legal bases use explicit selections and purpose rows, including a change or withdrawal', () => {
  const p = fresh();
  select(p, 'F25-06');
  promoted(p, 'F26');
  normal(p, 'F36');
  select(p, 'F25-01');
  promoted(p, 'F36');
  normal(p, 'F26');
  p.fields.F25.status = 'na';
  normal(p, 'F36');
  p.purposes = [{basis:'f'}, {basis:'a'}];
  promoted(p, 'F26', 'F36', 'F10');
  p.purposes = [{basis:'b'}];
  normal(p, 'F26', 'F36', 'F10');
});

test('screening can raise questions even when answers are open, without deciding them', () => {
  const p = fresh();
  const {criteria, legal} = p.screening;
  criteria.sensitive.answer = 'open';
  criteria.vulnerable.answer = 'yes';
  legal.a.answer = 'yes';
  const before = structuredClone(p);
  promoted(p, 'F27', 'F18', 'F40', 'F53', 'F33');
  assert.deepEqual(p, before);
  criteria.sensitive.answer = criteria.vulnerable.answer = legal.a.answer = 'no';
  normal(p, 'F27', 'F18', 'F40', 'F53', 'F33');
  legal.b.answer = 'yes';
  promoted(p, 'F27', 'F17');
  legal.b.answer = 'no';
  select(p, 'F13-06');
  promoted(p, 'F27');
  p.fields.F13.status = 'na';
  normal(p, 'F27');
});

test('system actions and selected operations target permissions and effects', () => {
  const p = fresh();
  p.system = {kind:'agent', actions:[{type:'write', authority:'automatic'}]};
  promoted(p, 'F16', 'F22', 'F33', 'F37');
  p.system = {kind:'assistant', actions:[{type:'read', authority:'proposal'}]};
  normal(p, 'F16', 'F22', 'F33', 'F37');
  p.guide.send = 'agent';
  promoted(p, 'F22');
  p.guide.send = 'none';
  normal(p, 'F22');
  select(p, 'F22-04');
  promoted(p, 'F33');
});

test('memory, suppliers, transfers, incidents and consultation responses are distinguishable', () => {
  const p = fresh();
  select(p, 'F20-03');
  promoted(p, 'F23', 'F37');
  normal(p, 'F35', 'F34');
  select(p, 'F02-05');
  promoted(p, 'F34', 'F35');
  p.fields.F02.choices = [];
  p.screening.countries = [{country:'France'}, {country:'Ireland'}];
  normal(p, 'F35', 'F34');
  select(p, 'F35-06');
  select(p, 'F38-04');
  select(p, 'F51-02');
  select(p, 'F53-01');
  promoted(p, 'F35', 'F39', 'F52', 'F54');
  select(p, 'F51-04');
  select(p, 'F53-04');
  p.fields.F51.status = p.fields.F53.status = 'answered';
  normal(p, 'F52', 'F54');
});

test('risk and control checks only prioritise existing questions and preserve all user data', () => {
  const p = fresh();
  p.risks = [{residualLevel:'high', legalHigh:'no'}];
  p.controls = [{state:'implemented', validation:'fail'}];
  const before = structuredClone(p);
  promoted(p, 'F39', 'F46', 'F48', 'F49', 'F55', 'F50');
  assert.deepEqual(p, before);
  p.controls[0].validation = 'pass';
  p.risks[0].residualLevel = 'low';
  normal(p, 'F39', 'F49', 'F55', 'F50');
  p.risks[0].legalHigh = 'uncertain';
  promoted(p, 'F55', 'F50');
  p.guide.tasks.push({field:'F04', done:false});
  p.guide.changes.push({field:'F05', resolution:''});
  promoted(p, 'F04', 'F05');
  p.guide.tasks[0].done = true;
  p.guide.changes[0].resolution = 'Reviewed';
  normal(p, 'F04', 'F05');
});

test('only valid steps or the final review may be restored with a backup', async () => {
  const {createProject, serializeBackup, validateBackup} = await import('../assets/model.js');
  const p = createProject(schema,'Parcel enquiries');
  p.guide = newGuide();
  p.guide.simpleStep = 17;
  const data = JSON.parse(serializeBackup([p],schema));
  for (const step of [1, 16, 17]) {
    data.projects[0].guide.simpleStep = step;
    assert.doesNotThrow(() => validateBackup(JSON.stringify(data),schema));
  }
  for (const step of [0, -1, 18, 1.5, 'review', null]) {
    data.projects[0].guide.simpleStep = step;
    assert.throws(() => validateBackup(JSON.stringify(data),schema));
  }
});
