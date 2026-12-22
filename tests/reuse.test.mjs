import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,createRisk,validateProject,validateBackup,serializeBackup,prepareImport} from '../assets/model.js';
import {complete,newGuide,fieldGap} from '../assets/guide.js';
import {cite,watchAdaptive,stale} from '../assets/adaptive-state.js';
import {adaptiveItem} from '../assets/adaptive.js';
import {initReuse,linkedFor,readyRecord,sharedFor} from '../assets/reuse.js';
const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>Object.assign(createProject(schema,'Shared facts'),{guide:newGuide()});
function cited(){
  const p=fresh();
  p.fields.F19.text='The adviser approves replies. No write permission.';
  const f=adaptiveItem(p,'F16','en').facts.find(f=>f.key==='field:F19');
  const ref={source:f.source,key:f.key,lang:'en',scope:'Order updates only',start:4,whole:false,
    value:'adviser approves replies',at:new Date().toISOString(),covers:[],changed:false};
  cite(p,'F16',ref);
  return p;
}
test('An excerpt is evidence only and must be reconfirmed after edits to the source',()=>{
  const p=cited(), change=watchAdaptive(p);
  assert.equal(complete(p,'F16'),false);
  assert.ok(fieldGap(p,'F16'));
  for(const lang of ['sk','en']) assert.equal(linkedFor(p,'F16',lang)[0].value,'adviser approves replies');
  Object.assign(p.fields.F16,{text:'The adviser can edit or discard. No delegation.',status:'answered'});
  change();
  assert.ok(complete(p,'F16'));
  p.fields.F19.text+=' The service now has additional tools.';
  change();
  assert.equal(complete(p,'F16'),false);
  assert.equal(linkedFor(p,'F16')[0].valid,false);
  assert.ok(fieldGap(p,'F16'));
  cite(p,'F16',linkedFor(p,'F16')[0],true);
  change();
  assert.ok(stale(p,'F16'));
  assert.equal(p.guide.routing.F16.history.at(-1).action,'uncite');
  assert.match(p.guide.routing.F16.history.at(-1).reason,/adviser approves/);
  validateProject(p,schema);
});
test('Blank scopes, bogus coverage, duplicate keys, invalid ranges, orphaned plans and unknown values are rejected',()=>{
  const p=cited(), b=serializeBackup([p],schema);
  for(const alter of [
    (x,r)=>r.scope=' ',(x,r)=>r.key='',(x,r)=>r.lang='x',(x,r)=>r.source='F01',
    (x,r)=>r.covers=['duration'],(x,r)=>r.start=-1,(x,r)=>r.start=29999,
    (x,r)=>r.changed='yes',(x,r)=>r.whole=true,(x,r)=>r.at='x',
    (x,r)=>x.refs.F16.push(r),x=>x.plans.orphan={due:'',proof:''},x=>x.values.unlisted='ignored'
  ]){
    const altered=JSON.parse(b),x=altered.projects[0].guide.reuse;
    alter(x,x.refs.F16[0]);
    assert.throws(()=>validateBackup(JSON.stringify(altered),schema));
  }
  const recovered=prepareImport(validateBackup(b,schema).projects,schema)[0];
  assert.ok(linkedFor(recovered,'F16')[0].valid);
  assert.deepEqual(recovered.guide.reuse,p.guide.reuse);
});
test('Placeholders never support confirmation of roles or test plans',()=>{
  const p=fresh(), s=initReuse(p);
  const c=Object.assign(createControl('C08'),{owner:'IT',deadline:'2026-03-10',verifier:'Unknown',criterion:'Reject wrong account'});
  p.risks.push(Object.assign(createRisk('R13'),{owner:'Support'}));
  p.controls.push(c);
  s.plans[c.id]={due:'TBD',proof:'Neviem'};
  s.values.analyst='Privacy team';
  p.decision.actor='Director';
  for(const id of ['F07','F49']) assert.ok(!readyRecord(p,id));
  c.verifier='QA';
  assert.ok(readyRecord(p,'F07'));
  assert.ok(!readyRecord(p,'F49'));
  Object.assign(s.plans[c.id],{due:'2026-04-04',proof:'Signed test record'});
  assert.ok(readyRecord(p,'F49'));
  assert.ok(!complete(p,'F49'));
  assert.equal(c.evidence,'');
  assert.equal(c.results,'');
  assert.notEqual(c.validation,'pass');
  assert.equal(readyRecord(p,'F48'),false);
  p.controls.push(createControl('C08'));
  assert.ok(!readyRecord(p,'F49'));
  assert.ok(!readyRecord(p,'F07'));
});
test('Editing the author leaves the verification plan alone. A new verifier affects roles and test plan, not permissions',()=>{
  const p=fresh(),s=initReuse(p);
  const c=Object.assign(createControl('C08'),{verifier:'Operations'});
  p.controls.push(c);
  const changed=watchAdaptive(p);
  for(const id of ['F07','F22','F49']) Object.assign(p.fields[id],{text:'Existing review of '+id,status:'answered'});
  changed();
  s.values.analyst='Author of assessment';
  changed();
  assert.ok(stale(p,'F07'));
  assert.ok(complete(p,'F49'));
  p.fields.F07.status='answered';
  changed();
  c.verifier='QA lead';
  changed();
  for(const id of ['F07','F49']) assert.ok(stale(p,id));
  assert.ok(complete(p,'F22'));
  assert.equal(sharedFor(p,'F07').some(f=>f.value==='QA lead'),true);
  s.plans[c.id]={due:'Next June',proof:'Test sheet'};
  changed();
  p.controls=[];
  changed();
  assert.deepEqual(s.plans,{});
});
test('No professional judgment can be made from related entries alone',()=>{
  const p=fresh();
  p.guide.signals={F25:'yes'};
  p.fields.F25.text='We are considering legitimate interests.';
  p.fields.F41.text='A static template can also work.';
  p.fields.F19.text='The agent can prepare a draft.';
  for (const id of ['F26','F42','F33','F53','F55']){
    const row=adaptiveItem(p,id);
    if(row.facts[0]){
      const {key,source,value}=row.facts[0];
      cite(p,id,{key,source,value,start:0,scope:'Pilot',at:new Date().toISOString(),lang:'sk',covers:[],whole:true,changed:false});
    }
    assert.ok(!readyRecord(p,id));
    assert.ok(!complete(p,id));
    assert.ok(fieldGap(p,id));
  }
});
