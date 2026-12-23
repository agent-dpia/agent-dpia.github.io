import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject, createRisk, createControl, createEvidence, exportMarkdown, uid} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {freshScreening, freshCountry} from '../assets/screening.js';
import {registerEditions} from '../assets/editions.js';
import {renderMarkdown, configureSources} from '../assets/markdown.js';
import {setLanguages, t} from '../assets/i18n.js';
import {reportNames} from '../assets/report.js';
import {freshActionDetails, freshActionTest} from '../assets/action-details.js';
import {watchRiskReview} from '../assets/consistency.js';

const read = file => JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk,en} = registerEditions(read('schema.json'), read('schema.en.json'));
const qa = () => {
  const p = Object.assign(createProject(sk,'Harbour Books · synthetic cases'),{guide:newGuide(),screening:freshScreening()});
  Object.assign(p.screening, {controller:'Harbour Books', operation:'Draft return replies', countries:[
    Object.assign(freshCountry(), {country:'Ireland', source:'IE list A',date:'2026-12-19',required:'no',excluded:'open'}),
    Object.assign(freshCountry(), {country:'Portugal',source:'PT list B',date:'2026-12-20',required:'open',excluded:'open'})
  ]});
  Object.assign(p.screening.criteria.scoring,{answer:'no',reason:'The model only drafts text.',source:'RET-11'});
  Object.assign(p.worksheets.k01,{text:'Accountability schedule',refs:'K01-E'});
  p.worksheets.k02.prompts.v5='Original assessment notes';
  p.fields.F02.refs='Supplier conditions section 17';
  const risk=Object.assign(createRisk('R13'),{title:'Order mismatch',harm:'Private interests disclosed.',owner:'Support lead',
    residualLevel:'medium',residualBasis:'projected',residualReason:'Only after the fix.',
    legalHigh:'no',legalHighReason:'Conditional on a successful test.'});
  const control=Object.assign(createControl('C08'),{title:'Account isolation',state:'implemented',critical:'yes',validation:'fail',
    owner:'IT lead',deadline:'2027-01-08',remediation:'Block access until fixed.',retest:'Repeat on both accounts.',
    results:'QA-17 returned the wrong book.',method:'Synthetic trial protocol'});
  const evidence=Object.assign(createEvidence(),{code:'QA-17',content:'Synthetic test transcript',status:'verified'});
  p.risks.push(risk);
  p.controls.push(control);
  p.evidence.push(evidence);
  p.guide.links.push({from:risk.id,to:control.id},{from:control.id,to:evidence.id});
  p.guide.tasks.push(
    {id:uid('t'),field:'F20',question:'When are prompts erased?',owner:'Procurement',due:'2027-01-12',reply:'',done:false},
    {id:uid('t'),field:'F20',question:'Check support access',owner:'Procurement',due:'2027-01-09',reply:'',done:false},
    {id:uid('t'),field:'F19',question:'Completed task',owner:'Director',due:'2027-01-11',reply:'Confirmed',done:true}
  );
  Object.assign(p.gates.G03,{result:'blocked',reason:'No release of live orders.',condition:'Retest with QA approval.'});
  Object.assign(p.decision,{state:'rework',actor:'Director',scope:'Synthetic orders only.',review:'8 January 2027'});
  return p;
};
test.afterEach(()=>setLanguages('sk'));
test('an essential failed check and its effect are visible before reading the audit',()=>{
  setLanguages('en');
  const p=qa();
  for (const mode of ['brief','dpia','plan','audit','summary','full','all']) {
    const md=exportMarkdown(p,sk,mode);
    assert.match(md,/Critical safeguard/);
    assert.match(md,/Test failed/);
    assert.doesNotMatch(md,/found no remaining high risk|Needs attention · \d/);
    p.controls[0].critical='no';
    assert.notEqual(exportMarkdown(p,sk,mode),md);
    p.controls[0].critical='yes';
  }
  const brief=exportMarkdown(p,en,'brief');
  for(const entry of ['Decision brief','Revise or abandon','Director','Synthetic orders only.','QA-17','Projection','Medium',
    'IT lead','8 January 2027','Procurement','Open team tasks · 2']) assert.ok(brief.includes(entry),entry);
  assert.doesNotMatch(brief,/Synthetic test transcript|Completed task|2027-01-08/);
  assert.ok(brief.match(/8 January 2027/g).length>=2);
  assert.match(brief,/9 January 2027/);
  assert.match(exportMarkdown(p,en,'plan'),/12 January 2027/);
  assert.match(exportMarkdown(p,en,'dpia'),/19 December 2026/);
  setLanguages('en','sk');
  assert.match(exportMarkdown(p,sk,'brief'),/9\. januára 2027/);
  setLanguages('en');
  assert.equal(p.guide.tasks[1].due,'2027-01-09');
  const c=p.controls[0];
  c.validation='notdone';
  const before=exportMarkdown(p,en,'brief');
  assert.match(before,/pending/i);
  assert.doesNotMatch(before,/Test failed/);
  const changed=watchRiskReview(p);
  c.validation='fail';
  changed();
  const audit=exportMarkdown(p,en,'audit');
  assert.ok(audit.includes('Conditional on a successful test.'));
  assert.equal(p.risks[0].legalHigh,'no');
  assert.equal(p.guide.changes.length,1);
  assert.ok(!audit.includes('['+p.risks[0].id+']'));
});
test('substantive DPIA retains the 45 template headings, source references and supporting schedules',()=>{
  setLanguages('sk','en');
  configureSources(en.materials);
  const p=qa(), md=exportMarkdown(p,sk,'dpia');
  const headings=[...md.matchAll(/^(#{2,4}) (.+)$/gm)].map(m=>[m[1].length,m[2]]);
  assert.deepEqual(headings,en.nodes.map(n=>[n.level,n.title]));
  for (const part of ['The model only drafts text.','RET-11','IE list A','PT list B','Original assessment notes',
    'Accountability schedule','K01-E','Supplier conditions section 17','Synthetic trial protocol',
    'Synthetic test transcript','Retest with QA approval.','Block access until fixed.','Repeat on both accounts.',
    'C08','T08','R13','K02','WP248','](podklady-en/','04-register-zdrojov.md#wp248','01-dpia-sablona.md#f09']) assert.ok(md.includes(part),part);
  assert.ok(!md.includes('](podklady/'));
  assert.ok(!md.includes('Completed task'));
  assert.equal(md.split('The model only drafts text.').length,2);
  assert.equal( (renderMarkdown(md).match(/<h[234]>/g)||[]).length,45);
});
test('action plan groups by owner, orders due dates and includes remedial work without completed tasks',()=>{
  setLanguages('en');
  const p=qa(), md=exportMarkdown(p,en,'plan');
  for(const entry of ['## IT lead','## Procurement','## Support lead','8 January 2027','QA-17','Repeat on both accounts.',
    'Block access until fixed.','Retest with QA approval.','Check support access','When are prompts erased?'])
    assert.ok(md.includes(entry),entry);
  assert.equal(md.split('## Procurement').length,2);
  assert.ok(md.indexOf('Check support access')<md.indexOf('When are prompts erased?'));
  assert.doesNotMatch(md,/Completed task|Synthetic test transcript/);
});
test('new reports preserve case data, independent language selection and safe user text',()=>{
  const p=qa(), unsafe='[Open](javascript:alert) <img src=x> https://test.example';
  p.decision.scope=unsafe;
  p.guide.tasks[0].owner=unsafe;
  const state=JSON.stringify(p);
  for (const lang of ['en','sk']) {
    setLanguages(lang);
    for (const mode of ['brief','dpia','plan']) {
      const expected=exportMarkdown(p,sk,mode);
      setLanguages(lang==='en'?'sk':'en',lang);
      const actual=exportMarkdown(p,en,mode);
      assert.equal(actual,expected);
      assert.equal(t.locale,lang==='en'?'sk':'en');
      assert.doesNotMatch(renderMarkdown(actual),/<img\b|<script\b|href="javascript:|href="https:\/\/test.example/i);
      assert.doesNotMatch(actual,/undefined|\bnull\b/);
      if (lang==='en') assert.doesNotMatch(actual,/[čľňôťžšď]/i);
      setLanguages(lang);
      assert.ok(reportNames[mode]);
    }
  }
  assert.equal(JSON.stringify(p),state);
});
test('a failed action test is visible even if the linked safeguard has a separate successful test',()=>{
  setLanguages('en');
  const p=qa(), c=p.controls[0], e=p.evidence[0];
  Object.assign(c,{criterion:'Own order only',validation:'pass',results:'Separate basic test succeeded.'});
  e.scope='Two synthetic orders';
  const details=Object.assign(freshActionDetails(),{
    controlIds:[c.id], riskIds:[p.risks[0].id], evidenceIds:[e.id],
    tests:[Object.assign(freshActionTest(),{
      name:'Try unrelated order',expected:'Refuse query',actual:'Action returned another order.',
      status:'fail',controlId:c.id,evidenceId:e.id
    })]
  });
  p.system={kind:'agent',actions:[{type:'read',authority:'automatic',description:'Order retrieval',details}]};
  for (const mode of ['brief','dpia','plan','audit']) {
    const md=exportMarkdown(p,sk,mode);
    assert.ok(md.includes('Action returned another order.'),mode);
    assert.ok(md.includes('Test failed.'),mode);
  }
  assert.ok(!exportMarkdown(p,sk,'brief').includes(c.results));
});
