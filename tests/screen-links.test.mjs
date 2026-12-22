import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreening, continueToDpia, validateBackup, serializeBackup, exportMarkdown} from '../assets/model.js';
import {screenIssues, screenPrompts, screenText, guidanceFor} from '../assets/screening.js';
import {setLanguages} from '../assets/i18n.js';
import {offerCases, confirmCases, forgetSource, unlinkCase, effectiveScreening} from '../assets/screen-links.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const demo=()=>{
  const p=createScreening(schema,'Customer support');
  for(const [key,row] of Object.entries(p.screening.criteria)) Object.assign(row,{answer:'no',reason:'Proof-'+key});
  return p;
};
test('Explicit reuse links only supported cases, keeping reasons and controller choice separate',()=>{
  const p=demo(),s=p.screening;
  assert.deepEqual(offerCases(s),{a:'scoring',b:'sensitive',c:'monitoring'});
  assert.equal(effectiveScreening(s).legal.a.answer,'');
  confirmCases(s);
  assert.equal(s.outcome,'');
  assert.equal(s.legal.a.answer,'');
  assert.equal(effectiveScreening(s).legal.a.answer,'no');
  assert.match(screenPrompts(p).v2,/WP248/);
  assert.doesNotMatch(screenPrompts(p).v2,/Proof/);
  assert.equal(screenIssues(p).filter(x=>x.step===3).length,3);
  assert.equal(guidanceFor(p).kind,'unclear');
  assert.equal(JSON.stringify(p).includes('screen-advice'),false);
  assert.deepEqual(validateBackup(serializeBackup([p],schema),schema).projects[0].screening,s);
  const old=structuredClone(s);
  try {
    setLanguages('sk','en');
    const english=exportMarkdown(p,schema,'screening');
    assert.match(english,/AgentDPIA .*guidance/i);
    assert.equal(english.split('Proof-scoring').length,2);
    assert.match(english,/WP248/);
    setLanguages('en','sk');
    assert.match(exportMarkdown(p,schema,'screening'),/Odporúčanie AgentDPIA/);
    continueToDpia(p);
    assert.match(screenText(p),/AgentDPIA/);
    assert.match(exportMarkdown(p,schema,'full'),/Odporúčanie AgentDPIA/);
    assert.deepEqual(s,old);
  } finally {setLanguages('sk');}
});
test('No duplicated answers or inference from a missing fact, no loss of manual input',()=>{
  const s=demo().screening;
  s.criteria.scoring.answer='open';
  s.criteria.sensitive.reason='';
  s.legal.c.reason='keep';
  assert.deepEqual(offerCases(s),{b:'scale'});
  confirmCases(s);
  s.criteria.scale.answer='yes';
  assert.equal(effectiveScreening(s).legal.b.answer,'');
  forgetSource(s,'scale');
  assert.equal(s.shared,undefined);
  assert.equal(s.legal.c.reason,'keep');
  s.criteria.sensitive.answer='yes';
  assert.deepEqual(offerCases(s),{});
  s.criteria.scoring.answer='no';
  s.criteria.decision.answer='yes';
  assert.equal(offerCases(s).a,undefined);
});
test('Changed source only reopens dependent cases, manual edits survive',()=>{
  const s=demo().screening;
  confirmCases(s);
  forgetSource(s,'monitoring');
  assert.deepEqual(s.shared,{a:'scoring',b:'sensitive'});
  unlinkCase(s,'a');
  assert.deepEqual(s.shared,{b:'sensitive'});
  assert.equal(effectiveScreening(s).legal.a.answer,'');
  s.legal.b.answer='yes';
  assert.equal(effectiveScreening(s).legal.b.answer,'yes');
});
test('Forged links and computed advice cannot pass backup validation',()=>{
  const p=demo();confirmCases(p.screening);
  const valid=JSON.parse(serializeBackup([p],schema));
  for (const patch of [s=>s.shared.c='innovation',s=>s.shared.a=7,s=>s.shared=null,s=>s.shared.high='scale',
    s=>s.recheck='yes',s=>s.advice='none',s=>s.criteria.scoring.answer='open',s=>s.legal.b.answer='yes']) {
    const bad=structuredClone(valid);
    patch(bad.projects[0].screening);
    assert.throws(()=>validateBackup(JSON.stringify(bad),schema));
  }
});
test('Review flag survives backup without overwriting original conclusion',()=>{
  const p=demo();p.screening.outcome='required';p.screening.recheck=true;
  const again=validateBackup(serializeBackup([p],schema),schema).projects[0];
  assert.equal(again.screening.outcome,'required');
  assert.ok(screenIssues(again).some(row=>row.step===5 && /zmenili/.test(row.message)));
});

test('Manual review takes precedence even when another offered case is confirmed',()=>{
  const s=demo().screening;
  confirmCases(s,['a','c']);
  assert.deepEqual(s.shared,{a:'scoring',c:'monitoring'});
  assert.equal(effectiveScreening(s).legal.b.answer,'');
  s.legal.b.reason='A manual assessment is in progress.';
  assert.deepEqual(offerCases(s),{});
  forgetSource(s,'decision');
  assert.equal(s.shared.a,'scoring');
  s.criteria.decision.answer='yes';
  forgetSource(s,'decision');
  assert.deepEqual(s.shared,{c:'monitoring'});
});
test('The proposed action identifies a separate basis for every marked signal',()=>{
  const p=demo();
  for (const k of ['innovation','sensitive']) p.screening.criteria[k].answer='yes';
  const g=guidanceFor(p);
  assert.equal(g.kind,'recommend');
  assert.equal(g.reasons.filter(r=>r.includes('WP248')).length,2);
  assert.equal(p.screening.outcome,'');
});
