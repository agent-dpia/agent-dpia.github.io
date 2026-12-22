import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject, validateProject} from '../assets/model.js';
import {decisionConflict, decisionGap, hasDecisionResponse, syncDecisionChoice} from '../assets/decision-gap.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const decision={
  state:'conditional', scope:'Only synthetic cases', actor:'Director', authority:'Pilot owner',
  date:'2026-11-12', conditions:'Wait for IT evidence', dpo:'The controller accepted the advice',
  review:'Before any live data is used'
};
function example() {
  const p=createProject(schema,'Decision example');
  Object.assign(p.decision,decision);
  return p;
}

test('A step 16 note and a former template choice do not authorise a phase',()=>{
  const p=createProject(schema,'No actual decision');
  p.fields.F57.text='An internal proposal';
  p.fields.F57.choices=['F57-03'];
  for (const lang of ['sk','en']) assert.ok(decisionGap(p,lang));
  assert.equal(p.decision.state,'');
  assert.equal(decisionConflict(p),false);
  assert.deepEqual(p.fields.F57.choices,['F57-03']);
});

test('The same decision record is checked in both languages',()=>{
  const p=example();
  for (const k of Object.keys(decision)) {
    p.decision[k]=' ';
    const sk=decisionGap(p,'sk'), en=decisionGap(p,'en');
    assert.ok(sk && en && sk!==en,k);
    p.decision[k]=decision[k];
  }
  for(const lang of ['sk','en']) assert.equal(decisionGap(p,lang),'');
  validateProject(p,schema);
});

test('Reconcile a conflicting previous selection only on explicit state change',()=>{
  const p=example();
  Object.assign(p.fields.F57,{choices:['F57-03'],status:'answered',text:'Note',refs:'File 42'});
  assert.ok(decisionConflict(p));
  assert.ok(decisionGap(p));
  syncDecisionChoice(p);
  assert.equal(decisionConflict(p),false);
  assert.equal(p.fields.F57.status,'working');
  assert.deepEqual(p.fields.F57.choices,[]);
  assert.equal(p.fields.F57.text,'Note');
  assert.equal(p.fields.F57.refs,'File 42');
  assert.deepEqual(p.decision,decision);
  validateProject(p,schema);
  p.fields.F57.status='waiting';
  syncDecisionChoice(p);
  assert.equal(p.fields.F57.status,'waiting');
  p.fields.F57.status='na';
  syncDecisionChoice(p);
  assert.equal(p.fields.F57.status,'na');
  assert.ok(decisionConflict(p));
});

test('Copying DPO advice alone is not a recorded response',()=>{
  const p=example();
  p.fields.F51.text='Wait for a test result.';
  for (const prefix of ['','Rada DPO · ','DPO advice · ']) {
    p.decision.dpo=prefix+p.fields.F51.text;
    assert.equal(hasDecisionResponse(p),false);
    assert.ok(decisionGap(p,'en'));
    p.decision.dpo+='\nController response · Pilot postponed.';
    assert.ok(hasDecisionResponse(p));
    assert.equal(decisionGap(p,'en'),'');
  }
});

