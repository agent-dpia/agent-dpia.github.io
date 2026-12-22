import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,validateProject} from '../assets/model.js';
import {complete,fieldGap,newGuide} from '../assets/guide.js';
import {focusFor} from '../assets/simple-plan.js';
import {progressCode,stateLabel} from '../assets/answer-progress.js';
import {signals,signalOpen} from '../assets/follow-ups.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>({...createProject(schema,'Parcel service'),guide:newGuide()});

test('Five distinct answer states, with a reason required for an exclusion',()=>{
  const p=fresh(), a=p.fields.F41, current=()=>progressCode(p,'F41');
  assert.equal(current(),'empty');
  a.text='We can check delivery without the order history.';
  assert.equal(current(),'ready');
  a.status='waiting';
  assert.equal(current(),'waiting');
  assert.equal(complete(p,'F41'),false);
  validateProject(structuredClone(p),schema);
  a.status='answered';
  assert.equal(current(),'assessed');
  p.guide.tasks.push({field:'F41',done:false});
  assert.equal(current(),'waiting');
  p.guide.tasks[0].done=true;
  assert.equal(current(),'assessed');
  a.status='na';
  a.text='';
  assert.notEqual(current(),'na');
  a.reason='This phase has been withdrawn.';
  assert.equal(current(),'na');
  for(const lang of ['sk','en'])
    assert.equal(new Set(['empty','waiting','ready','assessed','na'].map(code=>stateLabel(code,lang))).size,5);
});

test('Only explicit prompts highlight related fields and never close them',()=>{
  for (const [id,[,,targets]] of Object.entries(signals)) {
    const p=fresh();
    p.fields[id].text='AI, supplier, sensitive health data, transfer, legitimate interest';
    assert.equal(signalOpen(p,id),false);
    p.guide.signals={[id]:'yes'};
    validateProject(structuredClone(p),schema);
    for(const target of targets) {
      for (const lang of ['sk','en']) assert.ok(focusFor(p,target,lang),id+target);
      assert.equal(complete(p,target),false);
    }
    p.guide.signals[id]='unsure';
    p.fields[id].status='answered';
    assert.equal(progressCode(p,id),'waiting');
    assert.equal(complete(p,id),false);
    p.guide.signals[id]='no';
    assert.equal(signalOpen(p,id),['F51','F56'].includes(id));
  }
});

test('Backup validation rejects unknown signals and keeps worksheets independent',()=>{
  const p=fresh();
  for (const bad of [{F19:'maybe'},{F43:'yes'},['yes'],null]) {
    p.guide.signals=bad;
    assert.throws(()=>validateProject(p,schema));
  }
  delete p.guide.signals;
  validateProject(p,schema);
  Object.values(p.worksheets)[0].status='waiting';
  assert.throws(()=>validateProject(p,schema));
});

test('A narrative, copied advice and a proposed template option cannot close native records',()=>{
  const p=fresh();
  p.fields.F57.choices=['F57-02'];
  for(const id of ['F43','F47','F57']) {
    Object.assign(p.fields[id],{status:'answered',text:'Recorded in the minutes.'});
    assert.ok(fieldGap(p,id));
    assert.equal(progressCode(p,id),'ready');
  }
  p.fields.F51.text=p.fields.F52.text=p.decision.dpo='Wait for a two-account test.';
  p.fields.F52.status='answered';
  assert.equal(complete(p,'F52'),false);
  p.fields.F52.text='';
  p.decision.dpo+=' The controller agreed and postponed the pilot.';
  assert.equal(complete(p,'F52'),true);
  assert.equal(p.decision.state,'');
});
