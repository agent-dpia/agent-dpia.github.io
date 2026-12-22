import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createRisk,createControl,serializeBackup,validateBackup,exportMarkdown,createScreening} from '../assets/model.js';
import {newGuide,fieldGap,complete} from '../assets/guide.js';
import {watchAdaptive} from '../assets/adaptive-state.js';
import {saveRow,draftFor} from '../assets/context-state.js';
import {composeFlow} from '../assets/context-flow.js';
import {caseFacts,workflowFacts,combineFragments,evidenceSummary} from '../assets/context-facts.js';
import {rememberUse,reviewSources,acknowledgeContext,contextGap,traceFor} from '../assets/context-ledger.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const demo=()=>Object.assign(createProject(schema,'Demo'),{guide:newGuide()});
const key='F14-07';
const mark=(p,id,text)=>Object.assign(p.fields[id],{status:'answered',text});
const record=(p,target,key,source,value)=>rememberUse(p,target,[{source,key,value}],'en');

test('Only reviewed clauses still present in the answer can be reused, even after a language switch',()=>{
  const p=demo();
  p.fields.F14.choices=[key];
  saveRow(p,key,'source',{ids:['orders'],text:'PRIVATE NOTE'});
  saveRow(p,key,'trigger',{ids:['email'],text:''});
  const draft=composeFlow(key,draftFor(p,key),'sk');
  p.fields.F19.text=draft;
  p.fields.F19.status='working';
  assert.equal(caseFacts(p,'F13','en',complete).facts.length,0);
  assert.equal(workflowFacts(p,'F13','en').length,0);
  p.fields.F19.status='answered';
  const lines=workflowFacts(p,'F13','en');
  assert.equal(lines.length,2);
  assert.ok(lines.every(row=>draft.includes(row.value)&&!row.value.includes('PRIVATE NOTE')));
  p.fields.F19.text=lines[0].value;
  assert.equal(workflowFacts(p,'F20','en').length,1);
  p.fields.F19.status='na';
  assert.deepEqual(caseFacts(p,'F20','en',complete).facts,[]);
});
test('Selection order cannot misidentify the controller, or duplicate an excerpt',()=>{
  const controller={key:'screen:controller',value:'Acme'};
  const role={key:'hint:other:role',value:'Acme decides the purpose.'};
  assert.equal(combineFragments([role,controller],'','F01').text,'Acme\nAcme decides the purpose.');
  assert.equal(combineFragments([controller],'Acme France','F01').text,'Acme');
  assert.equal(combineFragments([controller],'Acme\ncontact','F01').text,'');
  assert.equal(combineFragments([{value:'short'},{value:'a short passage'}]).text,'a short passage');
});
test('A renamed controller triggers review. A change to another screening answer does not.',()=>{
  const p=demo();
  p.screening=createScreening(schema,'Screening').screening;
  p.screening.controller='Acme';
  mark(p,'F01','Acme\nCompany details.');
  record(p,'F01','screen:controller','F09','Acme');
  const watch=watchAdaptive(p);
  p.screening.review='Recheck next month';watch();
  assert.deepEqual(reviewSources(p,'F01'),[]);
  p.screening.controller='Acme France';watch();
  assert.deepEqual(reviewSources(p,'F01'),['F09']);
  assert.ok(contextGap(p,'F01','en'));
  assert.equal(p.fields.F01.text,'Acme\nCompany details.');
  acknowledgeContext(p,'F01');
  assert.equal(p.fields.F01.status,'working');
  assert.equal(contextGap(p,'F01','en'),'');
  assert.deepEqual(traceFor(p,'F01').map(e=>e.action),['use','change','review']);
});
test('Permission changes reopen linked answers and existing risk, safeguard, consultation and decision reviews without rewriting them',()=>{
  const p=demo();
  mark(p,'F19','Confirmed lookup');
  mark(p,'F20','Confirmed lookup. Local copy.');
  record(p,'F20','field:F19','F19','Confirmed lookup');
  p.guide.signals={F19:'no'};
  p.risks.push(createRisk());
  p.controls.push(createControl());
  p.decision.state='conditional';
  mark(p,'F56','Waiting on verification.');
  const watch=watchAdaptive(p);
  saveRow(p,key,'review',{ids:['send'],text:''});watch();
  assert.deepEqual(reviewSources(p,'F20'),[]);
  p.guide.signals.F19='yes';watch();watch();
  for(const id of ['F20','F43','F47','F56','F57']) assert.deepEqual(reviewSources(p,id),['F19']);
  assert.equal(p.decision.state,'conditional');
  assert.equal(p.fields.F20.text,'Confirmed lookup. Local copy.');
  acknowledgeContext(p,'F47');
  p.fields.F22.text='Write access to the profile';watch();
  assert.deepEqual(reviewSources(p,'F47'),['F19']);
});
test('An open safeguard can invalidate an earlier consultation assessment. An unproven pass never looks verified.',()=>{
  const p=demo();
  p.controls.push(Object.assign(createControl(),{title:'Role filter',validation:'notdone'}));
  p.risks.push(Object.assign(createRisk(),{title:'Confidentiality',legalHigh:'yes'}));
  p.fields.F47.status='working';
  mark(p,'F56','Assessment recorded');
  const watch=watchAdaptive(p);
  Object.assign(p.controls[0],{validation:'fail',results:'Private number found'});watch();
  assert.deepEqual(reviewSources(p,'F56'),['F47']);
  const rows=evidenceSummary(p,'F56','en');
  assert.match(rows[0].label,/failed/i);
  assert.match(rows[0].value,/Private number/);
  assert.match(rows[1].value,/high risk remains/i);
  Object.assign(p.controls[0],{validation:'pass',evidence:'notes'});
  const unverified=evidenceSummary(p,'F56','en').find(x=>x.source==='F47');
  assert.ok(unverified.open);
  assert.match(unverified.label,/recheck/i);
});
test('An example alone cannot be confirmed as professional judgment. The audit keeps its provenance, never an unused preview.',()=>{
  const p=demo();
  for(const id of ['F25','F41','F51','F56']) {
    const value='A possibility to check.';
    p.fields[id].text=value;
    rememberUse(p,id,[{source:id,key:'hint:other:review',hint:true,value}],'en');
    assert.ok(fieldGap(p,id));
    p.fields[id].text+=' Specific findings supplied by the reviewer.';
    assert.equal(contextGap(p,id,'en'),'');
  }
  assert.match(exportMarkdown(p,schema,'audit'),/hint:other:review/);
  assert.doesNotMatch(exportMarkdown(p,schema,'dpia'),/hint:other:review/);
  const back=validateBackup(serializeBackup([p],schema),schema).projects[0];
  assert.deepEqual(back.guide.context,p.guide.context);
});
test('Malformed provenance, unknown targets, timestamps or oversized strings fail backup validation',()=>{
  const p=demo();
  record(p,'F20','field:F19','F19','An excerpt.');
  const blob=JSON.parse(serializeBackup([p],schema));
  for (const edit of [v=>v.history[0].source='F00',v=>v.history[0].at='oops',v=>v.history[0].value='x'.repeat(30001),
    v=>v.history[0].key='field:F57',v=>v.review.F01=['F01'],v=>v.review.bad=[],v=>v.history[0].target='__proto__']) {
    const copy=structuredClone(blob);
    edit(copy.projects[0].guide.context);
    assert.throws(()=>validateBackup(JSON.stringify(copy),schema));
  }
});
