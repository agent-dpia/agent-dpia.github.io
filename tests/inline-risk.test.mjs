import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,createRisk,serializeBackup,validateBackup} from '../assets/model.js';
import {recordGap} from '../assets/record-gap.js';
import {attachGuide,matchedControls} from '../assets/guide.js';
import {estimate} from '../assets/assessment.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
function sample() {
  const p=createProject(schema,'Delivery');
  const g=attachGuide(p);
  const r=createRisk('R13'),c=createControl('C08');
  Object.assign(r,{title:'Mismatched parcel',cause:'Lookup uses a supplied order number.',harm:'Location exposure',
    inherentSeverity:'Z3',inherentLikelihood:'P2',inherentLevel:'high',inherentReason:'A user could mistype the order number.'});
  Object.assign(c,{title:'Check ownership',description:'Deny non-owned orders.',owner:'IT',deadline:'Before pilot',
    method:'Try two users.',criterion:'No other orders returned.',critical:'yes',state:'planned',validation:'notdone'});
  p.risks.push(r);
  p.controls.push(c);
  g.links.push({from:r.id,to:c.id});
  return {p,g,r,c};
}

test('Risk and safeguard drafts have localized gaps even with narrative text',()=>{
  const p=createProject(schema,'Draft');
  for(const key of ['F43','F47']) {
    p.fields[key].text='We discussed potential harm and plan to test account isolation.';
    const sk=recordGap(p,key,'sk'),en=recordGap(p,key,'en');
    assert.ok(sk && en && sk!==en);
  }
  assert.equal(recordGap(p,'F14','sk'),'');
});
test('Native draft records share links, preserve the assessment scale and do not imply a passing test',()=>{
  const {p,r,c}=sample();
  const before=structuredClone(p);
  assert.ok(matchedControls(schema.risks.find(i=>i.id==='R13')).includes('C08'));
  assert.equal(estimate(r,'inherent').expected,'high');
  for(const key of ['F43','F47']) assert.equal(recordGap(p,key,'en'),'');
  assert.equal(c.validation,'notdone');
  assert.equal(r.residualLevel,'');
  assert.equal(r.legalHigh,'');
  assert.equal(p.decision.state,'');
  assert.deepEqual(p,before);
  assert.doesNotThrow(()=>validateBackup(serializeBackup([p],schema),schema));
});
test('One safeguard can protect several risks, while unrelated evidence links cannot silently cover one',()=>{
  const {p,c,g}=sample();
  const second=createRisk();
  p.risks.push(second);
  g.links.push({from:'F43',to:second.id});
  assert.match(recordGap(p,'F47','en'),/Risk 2/);
  g.links.push({from:second.id,to:c.id});
  assert.equal(recordGap(p,'F47','en'),'');
  assert.match(recordGap(p,'F43','en'),/Risk 2/);
  g.links=[];
  assert.match(recordGap(p,'F47','en'),/Link/);
});
test('Capture incomplete estimates and failed tests without claiming effectiveness',()=>{
  const {p,r,c}=sample();
  r.inherentReason=' ';
  assert.match(recordGap(p,'F43','en'),/estimate/);
  r.inherentReason='No evidence yet.';
  r.inherentLevel='';
  assert.match(recordGap(p,'F43','en'),/severity/);
  r.inherentLevel='unknown';
  r.inherentLikelihood='unknown';
  assert.equal(recordGap(p,'F43','en'),'');
  c.validation='fail';
  assert.match(recordGap(p,'F47','en'),/failed/);
  c.results='One record leaked.';
  assert.equal(recordGap(p,'F47','en'),'');
  c.validation='pass';
  assert.match(recordGap(p,'F47','en'),/implementation/);
});
