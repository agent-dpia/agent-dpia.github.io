import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {knownFor} from '../assets/known.js';
import {createProject,createControl,createRisk} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {dependencies} from '../assets/adaptive-state.js';
import {catalogName} from '../assets/catalog-names.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const ids='F10 F16 F17 F18 F02 F07 F34 F26 F42 F31 F33 F29 F53 F22 F37 F39 F45 F49 F30 F44 F06 F08 F04 F55 F11 F50'.split(' ');
const fresh=()=>({...createProject(schema,'Demo'),guide:{...newGuide(),signals:{},cues:{}}});
const facts=(p,id,lang='en')=>knownFor(p,id,lang)?.facts||[];
const record=(p,id,key,lang)=>facts(p,id,lang).find(f=>f.key===key);
const values=(p,id,lang)=>facts(p,id,lang).map(f=>f.value).join(' ');
function example() {
  const p=fresh();
  p.screening={
    operation:'Look up the delivery and suggest an answer.',
    author:'Operations',sector:'Online retailer',review:'Before the pilot or a model change',
    countries:[{country:'France',scope:'Customer support'}],
    criteria:{
      scale:{answer:'no',reason:'600 enquiries a month'},
      decision:{answer:'no',reason:'A worker can reject the draft.'},
      vulnerable:{answer:'open',reason:'Check whether children can make requests.'}
    }
  };
  for (const [id,text] of Object.entries({
    F01:'The shop decides how support works.',F03:'Agent release 3',
    F13:'The sender and the recipient of a gift.',F14:'Order status support.',
    F19:'The agent reads a tracking number. A person sends the reply.',
    F20:'Support service to hosted model.',F25:'Considering a legitimate interest in faster replies.',
    F32:'Use the order help form.',F38:'Staff sign in with two factors.',F41:'Staff could use a template.'
  })) Object.assign(p.fields[id],{status:id==='F25'?'waiting':'answered',text});
  Object.assign(p.decision,{state:'conditional',actor:'Director',scope:'Sample records only.',
    review:'When access changes',conditions:'No launch before successful testing.'});
  p.risks.push({...createRisk('R13'),title:'Wrong address',owner:'Support lead',method:'Scale A',horizon:'One month',
    cause:'Switched accounts',harm:'Disclosure of a home address'});
  p.controls.push({...createControl('C08'),title:'Account check',state:'planned',owner:'IT lead',
    validation:'notdone',deadline:'2026-11-20',criterion:'Zero cross-account disclosures'});
  return p;
}

test('All 26 details have traceable bilingual prompts, stable keys and no side effects',()=>{
  const p=example(),before=structuredClone(p);
  assert.deepEqual(Object.keys(p.fields).filter(id=>knownFor(p,id)).sort(),[...ids,'F28','F48'].sort());
  for(const id of ids) {
    const sk=knownFor(p,id),en=knownFor(p,id,'en');
    assert.ok(sk.facts.length && sk.prompt && en.prompt,id);
    assert.notEqual(sk.prompt,en.prompt,id);
    assert.ok(['detail','judgment','check'].includes(sk.mode),id);
    assert.equal(sk.mode,en.mode,id);
    assert.deepEqual(sk.facts.map(f=>[f.source,f.key]),en.facts.map(f=>[f.source,f.key]),id);
    assert.equal(sk.facts.length,new Set(sk.facts.map(f=>f.key)).size,id);
    for(const f of [...sk.facts,...en.facts]){
      assert.ok(f.key.length<=240 && f.value.length<=30000);
      assert.ok(f.label && f.value && !/undefined|\[object Object\]/.test(f.label+f.value),id);
      assert.ok(f.source===id || dependencies[id].includes(f.source),id+' ← '+f.source);
    }
  }
  assert.deepEqual(p,before);
});

test('A yes/no signal, an unknown answer or a title alone supplies no reusable context',()=>{
  const p=fresh();
  p.guide.signals={F01:'yes',F25:'yes'};
  p.guide.cues={tools:'yes',processor:'yes'};
  p.fields.F19.text='Yes';
  p.fields.F25.text='Áno.';
  p.fields.F01.text='Neviem';
  p.fields.F20.text='Pending';
  p.risks.push({...createRisk('R13'),title:'Incorrect account'});
  p.controls.push({...createControl('C08'),title:'Access restricted'});
  for(const id of ['F22','F26','F30','F34','F49','F07','F29','F55']) assert.equal(knownFor(p,id),null,id);
  assert.ok(!knownFor(p,'F06'),'Record creation is not the assessment version or date.');
});

test('No user text is interpreted as people counts, a dated DPIA or a legal conclusion',()=>{
  const p=example();
  assert.equal(record(p,'F17','screening:scale').value,'600 enquiries a month');
  assert.doesNotMatch(values(p,'F17'),/600 people|One month/);
  assert.match(record(p,'F18','screening:vulnerable').label,/open/);
  assert.equal(values(p,'F06'),'Agent release 3');
  assert.match(knownFor(p,'F06','en').prompt,/DPIA itself/);
  assert.equal(knownFor(p,'F26').mode,'judgment');
  assert.match(record(p,'F26','field:F25').label,/awaiting information/);
  assert.equal(knownFor(p,'F33').mode,'judgment');
  assert.equal(knownFor(p,'F42').mode,'judgment');
  assert.equal(knownFor(p,'F53').mode,'judgment');
  assert.equal(record(p,'F08','template:edition').value.includes(schema.legalSourceStatus),true);
  assert.equal(record(p,'F11','decision:review').value,record(p,'F50','decision:review').value);
  assert.notEqual(record(p,'F11','decision:review').value,record(p,'F11','screening:review').value);
});

test('Mixed grounds, duplicate purpose names and order changes keep the assessment tied to the right purpose',()=>{
  const p=example();
  p.purposes=[
    {id:'u_1',name:'Support',phase:'Testing',basis:'b',reason:'Performance of contract'},
    {id:'u_2',name:'Support',phase:'Pilot',basis:'f',interest:'Assist customers'},
    {id:'u_3',name:'Support',phase:'Production',basis:'f',interest:'Improve response time'},
    {id:'u_4',name:'Quality',basis:'unknown',reason:'Pending review'}
  ];
  const sample=record(p,'F26','purpose:u_2:interest');
  assert.match(sample.label,/Pilot/);
  assert.match(sample.value,/Assist customers/);
  assert.doesNotMatch(values(p,'F26'),/contract|Quality|Considering/);
  assert.match(knownFor(p,'F26','en').prompt,/other purposes/);
  p.purposes.reverse();
  assert.equal(record(p,'F26','purpose:u_2:interest').value,sample.value);
  p.purposes.find(v=>v.id==='u_2').basis='a';
  assert.equal(record(p,'F26','purpose:u_2:interest'),undefined);
  assert.equal(facts(p,'F26').length,1);
});

test('Implementation, planned test, failed result and verifier keep distinct meanings and scopes',()=>{
  const p=example(),first=p.controls[0],prefix='control:'+first.id+':';
  const second={...createControl(),title:first.title,scope:'Directory',validation:'fail',state:'implemented',
    date:'2026-11-12',evidence:'DIR-QA-1',results:'One private number was visible.',limits:'Synthetic records only.',
    verifier:'Independent tester'};
  p.controls.push(second);
  const key='control:'+second.id+':verifier';
  for(const id of ['F07','F49']){
    assert.equal(record(p,id,prefix+'verifier'),undefined);
    assert.equal(record(p,id,key).value,'Independent tester');
    assert.match(record(p,id,key).label,/Directory/);
    assert.match(record(p,id,prefix+'implementation').value,/IT lead.*Implementation due.*2026-11-20/);
  }
  assert.match(record(p,'F49',prefix+'test').value,/planned.*not tested/);
  assert.doesNotMatch(record(p,'F49',prefix+'test').value,/2026-11-20|DIR-QA-1/);
  for(const id of ['F49','F37','F55','F30','F50']){
    assert.match(values(p,id),/test failed.*2026-11-12.*private number.*DIR-QA-1.*Synthetic/);
    assert.match(values(p,id,'sk'),/skúška zlyhala/);
  }
  first.verifier='Another reviewer';
  p.controls.reverse();
  for(const id of ['F07','F49']) assert.equal(record(p,id,prefix+'verifier').value,'Another reviewer');
  assert.equal(knownFor(p,'F55').mode,'judgment');
  assert.match(knownFor(p,'F55','en').prompt,/6 of 6/);
  assert.doesNotMatch(values(p,'F45'),/Account check/);
});

test('A record dropped or excluded at the source stops supplying data',()=>{
  const p=example();
  p.fields.F19.status='na';
  assert.equal(knownFor(p,'F16'),null);
  p.fields.F09.status='na';
  assert.equal(record(p,'F17','screening:scale'),undefined);
  assert.equal(record(p,'F11','screening:review'),undefined);
  p.fields.F47.status='na';
  assert.equal(knownFor(p,'F49'),null);
  p.fields.F57.status='na';
  assert.equal(record(p,'F07','decision:actor'),undefined);
  p.fields.F47.status='working';
  p.controls.length=0;
  assert.equal(knownFor(p,'F49'),null);
  p.guide.routing={F13:{stale:true}};
  assert.match(record(p,'F53','field:F13').label,/recheck/);
});

test('Actions and flow collections preserve human intervention timing, context and caveats',()=>{
  const p=example();
  p.guide.facts={flows:[
    {source:'Support',data:'Request',recipient:'Hosted service',country:'Ireland'},
    {source:'Warehouse',system:'Ledger',recipient:'Audit team',country:'Finland'}
  ]};
  p.system={actions:[{authority:'automatic',description:'Route a ticket',details:{
    permission:'read',scope:'Assigned orders',enforcement:'Order API',timing:'after',operator:'Agent supervisor'
  }}]};
  assert.match(record(p,'F22','actions:list').value,/read only.*Assigned orders.*Order API/);
  assert.match(record(p,'F33','actions:list').value,/automatic action.*only afterwards.*Agent supervisor/);
  const original=record(p,'F30','flows:list');
  assert.match(original.value,/Hosted service.*Ireland\n.*Audit team.*Finland/);
  p.guide.facts.flows.reverse();
  assert.notEqual(record(p,'F30','flows:list').value,original.value);
  p.controls[0].title=catalogName('C08');
  assert.notEqual(record(p,'F49','control:'+p.controls[0].id+':test','sk').label,
    record(p,'F49','control:'+p.controls[0].id+':test','en').label);
});

test('Index deletion and a failed privacy test stay distinct for the internal directory',()=>{
  const p=example();
  p.fields.F23.text='The index is removed after three weeks.';
  Object.assign(p.controls[0],{validation:'fail',results:'A private number was visible.'});
  p.risks[0].residualReason='No evidence of improvement.';
  assert.match(values(p,'F28'),/three weeks/);
  assert.match(values(p,'F48'),/private number/);
  assert.match(values(p,'F48'),/No evidence of improvement/);
  for(const key of ['F28','F48']) for(const fact of facts(p,key)) assert.ok(dependencies[key].includes(fact.source));
});
