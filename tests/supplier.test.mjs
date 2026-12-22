import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,exportMarkdown,uid,serializeBackup,validateBackup,prepareImport,validateProject} from '../assets/model.js';
import {newGuide,fieldGap} from '../assets/guide.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {stale, watchAdaptive} from '../assets/adaptive-state.js';
import {ruleFor} from '../assets/adaptive-rules.js';
import {assignReply,emptySupplier,hasSupplier,unlinkFact,supplierText,supplierKeys,supplierIssue,
  duplicateTask,commitments,isLinked} from '../assets/supplier.js';

const read=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk}=registerEditions(read('schema.json'), read('schema.en.json'));
const make=()=>Object.assign(createProject(sk,'Courier'),{guide:newGuide()});
const source=()=>({id:uid('t'),question:'Where? How long?',reply:'One EEA region. Purge in 22 days. Phone follow-up.',field:'F20',owner:'Procurement',due:'',done:false});
const card=()=>Object.assign(emptySupplier(uid('s')),{name:'Host',scope:'Lookup'});
const values={region:{answer:'eea',detail:'France'},retention:{answer:'yes',detail:'22 days'}};
test.afterEach(()=>setLanguages('sk'));
test('One explicit assignment covers several facts in one service and leaves other fields and decisions open',()=>{
  const p=make(), t=source(), another=source(), a=card(), b=card();
  another.reply='Separate task';
  p.guide.tasks=[t,another];
  b.scope='Separate pilot';
  p.guide.suppliers=[a,b];
  assert.ok(!hasSupplier(emptySupplier(uid('s'))));
  assert.ok(!assignReply(a,t,{}));
  assert.ok(!assignReply(a,t,{...values,backups:{answer:'',detail:''}}));
  assert.equal(a.facts.region.answer,'');
  assert.ok(assignReply(a,t,values));
  assert.equal(a.facts.region.task,t.id);
  assert.ok(isLinked(p,t));
  assert.equal(a.facts.training.answer,'');
  assert.ok(!assignReply(a,another,values));
  assert.equal(a.facts.retention.task,t.id);
  assert.equal(b.facts.region.task,'');
  assert.equal(t.done,false);
  assert.equal(p.fields.F35.status,'');
  assert.equal(p.decision.state,'');
  assert.equal(supplierText(p,'F15','sk'),'');
  assert.doesNotMatch(supplierText(p,'F23','en'),/France|Phone follow-up/);
  assert.match(supplierText(p,'F23','en'),/22 days/);
  assert.doesNotMatch(supplierText(p,'F35','en'),/22 days/);
  assert.match(supplierText(p,'F35','en'),/France/);
  const text=serializeBackup([p],sk);
  assert.equal(text.match(/Phone follow-up/g).length,1);
  const [restored]=prepareImport(validateBackup(text,sk).projects,sk);
  assert.deepEqual(restored.guide.suppliers,p.guide.suppliers);
  for(const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    for(const mode of ['audit','dpia']) {
      const report=exportMarkdown(restored,sk,mode);
      assert.match(report,/Host · Lookup/);
      assert.match(report,lang==='en'?/Processing location · EEA only · France · Task 1/:/Miesto spracúvania · Iba EHP · France · Úloha 1/);
    }
  }
});
test('Changes prompt targeted review, scoped reply edits and unlinking preserve the original answer',()=>{
  const p=make(), s=card(), t=source();
  p.guide.suppliers=[s];
  p.guide.tasks=[t];
  const before=structuredClone(p.fields.F17);
  for(const id of ['F35','F23','F34','F15','F25','F20','F38']) Object.assign(p.fields[id],{status:'answered',text:'Manual record'});
  const check=watchAdaptive(p);
  assignReply(s,t,values);
  check();
  assert.ok(stale(p,'F35') && stale(p,'F23') && stale(p,'F34'));
  assert.ok(!stale(p,'F15'));
  assert.equal(p.fields.F25.status,'answered');
  assert.equal(p.fields.F38.status,'answered');
  assert.equal(p.fields.F20.status,'working');
  assert.deepEqual(p.fields.F17,before);
  assert.equal(p.fields.F35.text,'Manual record');
  t.reply='France only. Retention unknown.';
  check();
  assert.ok(s.facts.retention.changed);
  assert.ok(fieldGap(p,'F23'));
  assert.match(supplierIssue(p,'F23','en'),/changed reply/);
  assert.ok(assignReply(s,t,{region:values.region}));
  check();
  assert.ok(!s.facts.region.changed && s.facts.retention.changed);
  unlinkFact(s.facts.retention);
  assert.equal(s.facts.retention.detail,'22 days');
  assert.ok(!supplierIssue(p,'F23','en'));
  assert.ok(isLinked(p,t));
  unlinkFact(s.facts.region);
  assert.ok(!isLinked(p,t));
  validateProject(p,sk);
});
test('Use, storage and transfer conflicts never resolve themselves or silently support an exclusion',()=>{
  const p=make(), s=card();
  p.guide.suppliers=[s];
  p.guide.cues={outside:'no',memory:'no',secondary:'no',hosting:'no'};
  p.guide.signals={F20:'no',F01:'no'};
  s.facts.region.answer='outside';
  s.facts.training.answer='yes';
  s.facts.retention.answer='yes';
  for(const id of ['F35','F23','F02','F15']) {
    assert.equal(ruleFor(p,id,'sk').conflict,true);
    assert.ok(fieldGap(p,id));
  }
  s.facts.region.answer='unsure';
  assert.ok(supplierIssue(p,'F35','sk'));
  assert.notEqual(ruleFor(p,'F35','en').kind,'exclude');
  s.facts.region.answer='other';
  assert.match(supplierIssue(p,'F35','en'),/Describe/);
  assert.equal(p.fields.F35.status,'');
});
test('Reject unsafe supplier links, malformed cards and invalid commitments in backups',()=>{
  const p=make(), t=source(), a=card();
  p.guide.tasks=[t];
  p.guide.suppliers=[a];
  assignReply(a,t,values);
  const raw=serializeBackup([p],sk);
  for(const mutate of [
    (s,g)=>g.suppliers.push(s), s=>s.id=t.id, s=>s.facts.extra={}, s=>delete s.facts.training,
    s=>s.facts.region.answer='no', s=>s.facts.retention.answer='outside',s=>s.source='x'.repeat(1501),
    s=>s.facts.training.answer='__proto__', s=>s.facts.region.task=uid('t'), s=>s.facts.region.at='yesterday',
    s=>s.facts.onward.changed='yes', s=>s.facts.support.changed=true,
    (s,g)=>g.tasks[0].origin={record:'decision',key:'remediation'},
    (s,g)=>g.tasks[0].origin={record:uid('c'),key:'retest'}
  ]) {
    const b=JSON.parse(raw),g=b.projects[0].guide;
    mutate(g.suppliers[0],g);
    assert.throws(()=>validateBackup(JSON.stringify(b),sk));
  }
  assert.equal(Object.keys(a.facts).length,supplierKeys.length);
});
test('Commitments are explicit, avoid duplicate task links and keep tasks when a control is removed',()=>{
  const p=make(), t=source();
  const c=Object.assign(createControl('C08'),{title:'Filter',retest:'Repeat on v2.',remediation:'Fix fields.'});
  p.controls.push(c);
  p.decision.conditions='Pilot blocked.';
  p.guide.tasks=[t];
  assert.equal(commitments(p,'en').length,3);
  assert.ok(duplicateTask(p,'  where?   HOW LONG? '));
  t.origin={record:c.id,key:'retest'};
  const watch=watchAdaptive(p);
  assert.equal(commitments(p,'en')[1].match,t);
  validateProject(p,sk);
  p.guide.tasks.push({...source(),origin:{...t.origin}});
  assert.throws(()=>validateProject(p,sk));
  p.guide.tasks.pop();
  p.controls=[];
  watch();
  assert.equal(t.origin,undefined);
  assert.equal(t.reply,source().reply);
  validateProject(p,sk);
});
