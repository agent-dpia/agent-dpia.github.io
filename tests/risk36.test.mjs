import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLanguages} from '../assets/i18n.js';
import {createProject,createRisk,serializeBackup,validateBackup} from '../assets/model.js';
import {estimate,referenceMethod,shareHorizon} from '../assets/assessment.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));

test('A selected reference identifies the source edition without approving any outcome',()=>{
  const p=createProject(schema,'Gate camera');
  const r=createRisk('R10');
  p.risks.push(r);
  const baseline=structuredClone(r);
  r.method=referenceMethod(schema);
  assert.ok(r.method.includes('SYN-M1') && r.method.includes(schema.methodology));
  assert.deepEqual(r,{...baseline,method:r.method});
  assert.equal(p.fields.F44.status,'');
  assert.equal(p.decision.state,'');
  assert.equal(validateBackup(serializeBackup([p],schema),schema).projects[0].risks[0].method,r.method);
});

test('Common period only fills existing, empty risk periods and leaves local methods alone',()=>{
  const rows=Array.from({length:4},()=>createRisk());
  rows[0].horizon='2027';
  rows[1].horizon='Pilot only';
  rows[2].method='Internal procedure 3';
  const original=structuredClone(rows);
  assert.equal(shareHorizon(rows,rows[2]),0);
  assert.equal(shareHorizon(rows,original[0]),0);
  assert.deepEqual(rows,original);
  assert.equal(shareHorizon(rows,rows[0]),2);
  assert.equal(shareHorizon(rows,rows[1]),0);
  assert.deepEqual(rows,original.map(r=>({...r,horizon:r.horizon||'2027'})));
});

test('Both rating stages identify only missing inputs and expose differing grades in both languages',()=>{
  try{
    for (const lang of ['sk','en']) for (const stage of ['inherent','residual']) {
      setLanguages(lang);
      const r=createRisk('R02');
      Object.assign(r,{[stage+'Severity']:'Z2',[stage+'Likelihood']:'P1',[stage+'Level']:'low',
        [stage+'Reason']:'Test',residualBasis:'projected',owner:'Ops',authority:'Director',evidence:'A1'});
      const method=lang==='en'?/method/i:/metódu/i;
      const period=lang==='en'?/period/i:/obdobie/i;
      const first=estimate(r,stage);
      assert.equal(first.expected,'medium');
      assert.ok(first.comparison && first.pending);
      assert.match(first.gaps,method);
      assert.match(first.gaps,period);
      r.horizon='One year';
      assert.match(estimate(r,stage).gaps,method);
      assert.doesNotMatch(estimate(r,stage).gaps,period);
      r.method='Company method 2';
      r.horizon='';
      assert.match(estimate(r,stage).gaps,period);
      assert.doesNotMatch(estimate(r,stage).gaps,method);
      r.horizon='Year 1';
      assert.equal(estimate(r,stage).gaps,'');
      assert.ok(estimate(r,stage).comparison);
      r[stage+'Level']='medium';
      assert.equal(estimate(r,stage).comparison,'');
      assert.equal(r.legalHigh,'');
      r[stage+'Level']='unknown';
      assert.equal(estimate(r,stage).comparison,'');
    }
  }finally{setLanguages('sk');}
});
