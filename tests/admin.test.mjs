import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,validateProject,serializeBackup,validateBackup} from '../assets/model.js';
import {newGuide,fieldGap,complete} from '../assets/guide.js';
import {watchAdaptive,stale} from '../assets/adaptive-state.js';
import {initReuse} from '../assets/reuse.js';
import {adminIds,assessmentSuggestions,conditionCounts,reusableScopes,copyGateScope} from '../assets/admin-data.js';
import {groups} from '../assets/simple-plan.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>Object.assign(createProject(schema,'Assessment details'),{guide:newGuide()});
const scoping={scope:'Delivery updates',phase:'Trial',configuration:'AI tool 4.7'};

test('The five assessment details remain distinct from service identity and the code of conduct',()=>{
  const p=fresh(),day=new Date(2027,0,3,23,30);
  p.fields.F03.text='Service 4.7, internal record 123';
  assert.deepEqual(groups[13],['F03',...adminIds,'F24']);
  const before=structuredClone(p);
  for(const lang of ['sk','en']){
    const offers=assessmentSuggestions(p,lang,day);
    assert.equal(offers.date,'2027-01-03');
    assert.equal(offers.revision,'1.0');
    assert.ok(offers.method.startsWith((lang==='en'?'AgentDPIA methodology ':'Metodika AgentDPIA ')+schema.methodology+' · '));
    assert.ok(offers.method.endsWith(schema.legalSourceStatus));
    assert.ok(offers.method.includes(lang==='sk'?'právnych zdrojov':'Legal sources'));
    assert.deepEqual(p,before);
  }
  for(const id of adminIds) assert.equal(complete(p,id),false);
  p.fields.F06.choices=['F06-02'];
  assert.equal(assessmentSuggestions(p).revision,'');
  p.fields.F06.refs='2026-03-10';
  p.fields.F08.refs='Local method';
  assert.deepEqual(assessmentSuggestions(p),{date:'',method:'',revision:''});
});

test('Accepted suggestions remain drafts, preserve date and document revision, and do not resolve methodology exceptions',()=>{
  const p=fresh(),change=watchAdaptive(p);
  const offers=assessmentSuggestions(p,'en',new Date(2027,8,7));
  initReuse(p).values.revision=offers.revision;
  p.fields.F06.refs=offers.date;
  p.fields.F08.refs=offers.method;
  change();
  assert.equal(fieldGap(p,'F06'),'');
  assert.ok(fieldGap(p,'F08'));
  assert.ok(!complete(p,'F06') && !complete(p,'F08'));
  p.fields.F06.status='answered';
  change();
  assert.ok(complete(p,'F06'));
  p.guide.reuse.values.revision='1.1';
  change();
  assert.ok(stale(p,'F06') && !complete(p,'F06'));
  validateProject(p,schema);
});

test('Scope reuse cannot transfer conclusions, merge phases or overwrite an existing partial record',()=>{
  const p=fresh(),g=p.gates;
  Object.assign(g.G01,scoping,{result:'clear',applicability:'yes',evidence:'Reference A',date:'2027-01-03',reason:'Verified separately'});
  g.G02.phase='Other trial';
  g.G03.result='blocked';
  g.G03.reason='Missing test';
  const before=structuredClone(g);
  assert.deepEqual(reusableScopes(g,'G02'),[]);
  const [offer]=reusableScopes(g,'G03');
  assert.deepEqual(offer,{id:'G01',values:scoping});
  assert.equal(copyGateScope(g,'G02',offer),false);
  assert.equal(copyGateScope(g,'G03',{id:'G01',values:{...scoping,phase:'Production'}}),false);
  assert.deepEqual(g,before);
  assert.equal(copyGateScope(g,'G03',offer),true);
  assert.deepEqual(g.G03,{...before.G03,...scoping});
  g.G01.configuration='Changed';
  assert.equal(copyGateScope(g,'G04',offer),false);
  assert.equal(g.G03.configuration,scoping.configuration);
  assert.equal(p.decision.state,'');
  validateProject(p,schema);
  validateBackup(serializeBackup([p],schema),schema);
});

test('Recording six reasons cannot authorise a phase or hide a failed check, and later changes reopen assessment',()=>{
  const p=fresh(),change=watchAdaptive(p);
  assert.deepEqual(conditionCounts(p.gates),{count:6,recorded:0,attention:0});
  for(const g of Object.values(p.gates)) Object.assign(g,{result:'clear',reason:'Scope review'});
  p.gates.G03.result='blocked';
  p.gates.G03.reason='Critical test failed';
  p.gates.G04.applicability='uncertain';
  change();
  assert.deepEqual(conditionCounts(p.gates),{count:6,recorded:6,attention:2});
  assert.equal(complete(p,'F55'),false);
  p.fields.F55.status='answered';
  change();
  assert.ok(complete(p,'F55'));
  p.gates.G03.reason=' ';
  change();
  assert.equal(conditionCounts(p.gates).recorded,5);
  assert.ok(stale(p,'F55') && !complete(p,'F55'));
  assert.equal(p.decision.state,'');
});
