import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,createRisk,validateProject} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {groups} from '../assets/simple-plan.js';
import {ruleFor,cueQuestion,cueFields,cueKeys} from '../assets/adaptive-rules.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const details=groups.flatMap(group=>group.slice(1));
function sample() {
  const p=createProject(schema,'Test');
  p.guide={...newGuide(),cues:{},signals:{}};
  return p;
}
function state(p,id,kind) {
  const sk=ruleFor(p,id),en=ruleFor(p,id,'en');
  for(const item of [sk,en]) {
    assert.equal(item.kind,kind,id);
    assert.ok(item.reason && item.prompt,id);
    assert.ok(!/undefined|\[object Object\]/.test(item.reason+item.prompt+item.evidence),id);
  }
  assert.notEqual(sk.reason,en.reason,id);
  assert.notEqual(sk.prompt,en.prompt,id);
  return en;
}

test('All 41 follow-ups have bilingual rules. Viewing them does not answer or change the case',()=>{
  const p=sample(),unchanged=structuredClone(p);
  assert.equal(new Set(details).size,41);
  const edition=state(p,'F08','ask').evidence;
  assert.ok(edition.includes(schema.methodology) && edition.includes(schema.legalSourceStatus));
  for(const id of details) state(p,id,ruleFor(p,id).kind);
  assert.deepEqual(p,unchanged);
  assert.equal(cueKeys.length,new Set(cueKeys).size);
  for(const key of cueKeys) {
    const id=cueFields[key];
    assert.ok(details.includes(id));
    for(const answer of ['yes','no','unsure','']) {
      if (answer) p.guide.cues[key]=answer;
      else delete p.guide.cues[key];
      const rule=state(p,id,ruleFor(p,id).kind);
      if (answer) {
        const cue=rule.cues.find(c=>c.key===key);
        assert.equal(cue.answer,answer);
        assert.equal(cue.question,cueQuestion(key,'en'));
        assert.notEqual(cue.question,cueQuestion(key,'sk'));
      }
      validateProject(p,schema);
    }
  }
  assert.deepEqual(p,unchanged);
});

test('Neither human sending nor a negative prompt hides a structured read or a tool safeguard',()=>{
  const p=sample();
  p.fields.F19.text='The person sends the message. Uses tools.';
  p.guide.signals.F19='no';
  state(p,'F22','verify');
  p.guide.cues.tools='unsure';
  state(p,'F22','waiting');
  p.guide.cues.tools='no';
  state(p,'F22','exclude');
  p.system={actions:[{type:'read',authority:'approval',description:'Read the order'}]};
  const read=state(p,'F22','ask');
  assert.match(read.evidence,/Read the order/);
  assert.equal(read.conflict,true);
  delete p.system;
  p.controls.push(createControl('C08'));
  state(p,'F22','ask');
  p.controls=[];
  p.guide.cues.tools='yes';
  state(p,'F22','ask');
});

test('Internal AI excludes neither suppliers nor processors until the whole chain is checked',()=>{
  const p=sample();
  const {signals,cues}=p.guide;
  signals.F01='no';
  state(p,'F02','verify');
  state(p,'F34','later');
  cues.hosting='unsure';
  state(p,'F02','waiting');
  cues.hosting='no';
  state(p,'F02','exclude');
  state(p,'F34','exclude');
  cues.processor='yes';
  state(p,'F02','ask');
  state(p,'F34','ask');
  delete cues.processor;
  p.fields.F02.choices=['F02-05'];
  state(p,'F02','ask');
  state(p,'F34','ask');
  signals.F01='yes';
  cues.processor='no';
  state(p,'F34','ask');
  p.fields.F02.choices=[];
  state(p,'F34','later');
  p.fields.F02.status='answered';
  p.fields.F02.text='Independent controller for the reported use.';
  state(p,'F34','exclude');
});

test('Transfer checks preserve unknown remote access even with a known external provider',()=>{
  const p=sample();
  p.guide.signals={F01:'yes',F20:'unsure'};
  p.fields.F20.text='EU data centre';
  const info=state(p,'F35','waiting').evidence;
  assert.match(info,/Yes/);
  assert.match(info,/Unsure/);
  p.guide.signals.F20='no';
  state(p,'F35','verify');
  p.guide.cues.outside='no';
  state(p,'F35','exclude');
  p.guide.facts={flows:[{recipient:'Remote support',country:''}]};
  state(p,'F35','waiting');
  p.guide.signals.F20='yes';
  assert.equal(state(p,'F35','ask').conflict,true);
  p.guide.cues.outside='yes';
  assert.ok(!state(p,'F35','ask').conflict);
  p.guide.signals.F20='no';
  // This can be an international organisation inside the EEA.
  assert.ok(!state(p,'F35','ask').conflict);
});

test('Legitimate interests apply per purpose, not by free-text inference or the first selected basis',()=>{
  const p=sample();
  p.fields.F25={...p.fields.F25,status:'answered',text:'Legitimate interests'};
  state(p,'F26','later');
  p.guide.signals.F25='no';
  p.purposes=[{name:'Dispatch',basis:'b'},{name:'Support',basis:'unknown'}];
  state(p,'F26','waiting');
  p.purposes[1].basis='a';
  state(p,'F26','exclude');
  p.purposes.push({basis:'f',name:'Service improvement'});
  const conflict=state(p,'F26','ask');
  assert.equal(conflict.conflict,true);
  assert.match(conflict.evidence,/Service improvement/);
  assert.doesNotMatch(conflict.evidence,/Dispatch/);
  p.guide.signals.F25='yes';
  state(p,'F26','ask');
  Object.assign(p.purposes[2],{interest:'Objective',necessity:'Alternatives',balance:'Impacts'});
  state(p,'F26','confirm');
});

test('Compound topics distinguish sensitive and criminal data, consent and local rules, memory and session data',()=>{
  const p=sample();
  p.guide.signals.F13='no';
  p.guide.cues.special='no';
  state(p,'F27','verify');
  p.guide.cues.criminal='yes';
  assert.match(state(p,'F27','ask').prompt,/criminal/);
  p.guide.cues.criminal='no';
  state(p,'F27','exclude');
  p.screening={criteria:{sensitive:{answer:'yes'}}};
  assert.ok(!state(p,'F27','ask').conflict);
  p.screening.legal={b:{answer:'yes'}};
  assert.equal(state(p,'F27','ask').conflict,true);
  p.guide.cues.consent='no';
  state(p,'F36','verify');
  p.guide.cues.sector='yes';
  const detail=state(p,'F36','ask').prompt;
  assert.match(detail,/sector/);
  assert.doesNotMatch(detail,/consent/);
  p.guide.cues.sector='no';
  state(p,'F36','ask');
  p.guide.cues.memory='no';
  assert.match(state(p,'F23','ask').prompt,/during the task/);
});

test('A decision and its effects need a short rationale even with a human in the loop',()=>{
  const p=sample();
  p.guide.signals.F19='no';
  state(p,'F33','verify');
  p.guide.cues.effect='no';
  assert.doesNotMatch(state(p,'F33','ask').prompt,/exception/);
  p.guide.cues.effect='yes';
  assert.ok(state(p,'F33','verify').cues.some(c=>c.key==='automated'));
  p.guide.cues.automated='yes';
  assert.match(state(p,'F33','ask').prompt,/exception/);
  p.guide.cues.automated='no';
  assert.doesNotMatch(state(p,'F33','ask').prompt,/exception/);
  p.screening={criteria:{decision:{answer:'yes'}}};
  delete p.guide.cues.effect;
  assert.doesNotMatch(state(p,'F33','ask').prompt,/exception/);
  p.guide.cues.automated='yes';
  assert.match(state(p,'F33','ask').prompt,/exception/);
  p.guide.cues.effect='no';
  assert.equal(state(p,'F33','ask').conflict,true);
});

test('A recorded baseline may be reviewed while a planned test remains pending. Failure triggers reassessment',()=>{
  const p=sample(),r=createRisk('R13'),c=createControl('C08');
  Object.assign(r,{title:'Mismatch',cause:'Lookup',harm:'Disclosure',inherentSeverity:'Z3',inherentLikelihood:'P2',
    inherentLevel:'high',inherentReason:'A third party could collect a parcel'});
  p.risks.push(r);
  Object.assign(c,{title:'Order scope',description:'Check each query',owner:'IT',deadline:'2026-11-20',
    method:'Two accounts',criterion:'Only own orders',critical:'yes',validation:'notdone',state:'planned'});
  p.controls.push(c);
  p.guide.links.push({from:r.id,to:c.id});
  state(p,'F46','confirm');
  state(p,'F48','waiting');
  assert.match(state(p,'F49','ask').evidence,/IT · 2026-11-20/);
  Object.assign(c,{validation:'fail',state:'implemented',results:'Wrong order'});
  assert.match(state(p,'F48','ask').reason,/failed/);
  c.validation='pass';
  c.results='No cross-account data';
  state(p,'F48','ask');
  Object.assign(r,{residualSeverity:'Z3',residualLikelihood:'P1',residualLevel:'medium',residualBasis:'validated',
    residualReason:'Scoped access',legalHigh:'no'});
  state(p,'F48','confirm');
  c.validation='outdated';
  state(p,'F48','waiting');
});

test('Advice and views remain distinct from the controller’s response',()=>{
  const p=sample();
  p.guide.signals.F51='yes';
  p.fields.F51.text=p.decision.dpo='Postpone';
  state(p,'F52','ask');
  p.decision.dpo='Controller accepted the recommendation.';
  state(p,'F52','confirm');
  state(p,'F54','later');
  p.fields.F53.choices=['F53-04'];
  state(p,'F54','later');
  Object.assign(p.fields.F53,{status:'answered',text:'Reasons for not consulting.'});
  state(p,'F54','exclude');
  p.guide.cues.views='yes';
  state(p,'F54','ask');
});
