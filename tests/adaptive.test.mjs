import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,prepareImport,serializeBackup,uid,validateBackup,validateProject} from '../assets/model.js';
import {newGuide,complete} from '../assets/guide.js';
import {progressCode} from '../assets/answer-progress.js';
import {adaptiveItem} from '../assets/adaptive.js';
import {RULE_VERSION,steps,dependencies,stale,pendingFor,tasksFor,taskFields,linkTask,
  watchAdaptive,acknowledge,returnToDraft} from '../assets/adaptive-state.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>({...createProject(schema,'Dispatch assistant'),guide:{...newGuide(),signals:{},cues:{}}});
const answer=(p,id,text)=>Object.assign(p.fields[id],{status:'answered',text});
const exclude=(p,id,reason)=>Object.assign(p.fields[id],{status:'na',reason});
const history=(p,id)=>p.guide.routing[id].history;
const actionNames=(p,id)=>history(p,id).map(event=>event.action);
const taskFor=(p,field='F20')=>{
  const task={id:uid('t'),field,question:'Who can see the support logs?',owner:'Procurement',due:'',reply:'',done:false};
  p.guide.tasks.push(task);
  return task;
};

test('Every supplemental question records its source fields, rule version and time without reacting to navigation',()=>{
  const p=fresh(), changed=watchAdaptive(p);
  assert.equal(steps.size,41);
  assert.deepEqual(new Set(Object.keys(dependencies)),new Set(steps.keys()));
  for(const [id,{main}] of steps) {
    assert.ok(dependencies[id].includes(main),id);
    assert.ok(dependencies[id].every(key=>p.fields[key] && key!==id),id);
    assert.equal(new Set(dependencies[id]).size,dependencies[id].length,id);
    answer(p,id,'Reviewed in the pilot.');
  }
  changed();
  const before=structuredClone(p.guide.routing);
  for(const id of steps.keys()){
    const [event]=history(p,id);
    assert.equal(event.version,RULE_VERSION);
    assert.equal(event.action,'assess');
    assert.deepEqual(event.sources,dependencies[id]);
    assert.equal(new Date(event.at).toISOString(),event.at);
  }
  p.guide.simpleStep=8;
  p.revision++;
  p.updatedAt=new Date().toISOString();
  changed();
  changed();
  assert.deepEqual(p.guide.routing,before);
  validateProject(p,schema);
});

test('Switching to an external provider reopens affected exclusions and answers without erasing their reasons',()=>{
  const p=fresh(), changed=watchAdaptive(p);
  p.guide.signals={F01:'no',F20:'no'};
  p.guide.cues={hosting:'no',outside:'no',tools:'yes'};
  changed();
  for (const id of ['F02','F34','F35']) {
    assert.equal(adaptiveItem(p,id).base,'exclude');
    exclude(p,id,'Internal only according to the deployment diagram.');
    changed();
  }
  for(const id of ['F22','F23','F28','F42']) answer(p,id,'Internal team confirmed scope and expiry.');
  changed();
  const affected=['F02','F34','F35','F22','F23','F28'];
  for(const id of affected) assert.ok(complete(p,id),id);
  p.guide.signals.F01='yes';
  changed();
  for(const id of affected) {
    assert.ok(stale(p,id),id);
    assert.equal(complete(p,id),false,id);
    assert.equal(adaptiveItem(p,id,'en').kind,'review',id);
    const last=history(p,id).at(-1);
    assert.equal(last.action,'change',id);
    assert.ok(last.sources.includes('F01'),id);
    if(p.fields[id].status==='na') assert.equal(last.reason,'Internal only according to the deployment diagram.');
    else {
      assert.equal(p.fields[id].status,'working');
      assert.equal(p.fields[id].text,'Internal team confirmed scope and expiry.');
    }
  }
  assert.ok(complete(p,'F42'));
  returnToDraft(p,'F02');
  changed();
  assert.equal(p.fields.F02.reason,'');
  assert.equal(actionNames(p,'F02').filter(name=>name==='reopen').length,1);
  assert.equal(history(p,'F02').at(-1).reason,'Internal only according to the deployment diagram.');
  answer(p,'F02','Hosted by the support provider.');
  changed();
  assert.equal(stale(p,'F02'),false);
  assert.equal(actionNames(p,'F02').at(-1),'assess');
  assert.ok(stale(p,'F34'));
  validateProject(p,schema);
});

test('Reopening the legal basis alone invalidates a legitimate-interest exclusion until it is expressly reviewed',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  p.guide.signals.F25='no';
  answer(p,'F25','Contract to deliver the ordered goods.');
  changed();
  assert.equal(adaptiveItem(p,'F26').kind,'exclude');
  exclude(p,'F26','Only the contract purpose is in scope.');
  changed();
  assert.equal(progressCode(p,'F26'),'na');
  p.fields.F25.status='working';
  changed();
  assert.equal(progressCode(p,'F26'),'ready');
  assert.deepEqual(history(p,'F26').at(-1).sources,['F25']);
  p.fields.F25.status='answered';
  changed();
  assert.equal(adaptiveItem(p,'F26').kind,'review');
  assert.equal(adaptiveItem(p,'F26').base,'exclude');
  acknowledge(p,'F26');
  changed();
  assert.equal(adaptiveItem(p,'F26').kind,'na');
  assert.deepEqual(actionNames(p,'F26'),['exclude','change','exclude']);
});

test('A supplier role change and an unsuccessful test trigger targeted reviews of existing records',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  const control=createControl('C08');
  Object.assign(control,{validation:'pass',results:'Separate accounts isolated.'});
  p.controls.push(control);
  answer(p,'F02','Hosting only.');
  changed();
  for(const id of ['F22','F28','F35','F48','F49','F50','F55']) answer(p,id,'Checked against the test report.');
  changed();
  p.fields.F02.text='Hosting and external support.';
  changed();
  for(const id of ['F22','F28','F35']) assert.ok(stale(p,id),id);
  for(const id of ['F48','F49','F50','F55']) assert.equal(stale(p,id),false,id);
  Object.assign(control,{validation:'fail',results:'Examples from another account appeared.'});
  changed();
  for(const id of ['F48','F49','F50','F55']) {
    assert.equal(adaptiveItem(p,id).kind,'review',id);
    assert.ok(history(p,id).at(-1).sources.includes('F47'),id);
  }
  validateProject(p,schema);
});

test('Shared tasks stay unique, can be unlinked independently and require fresh review after an answer arrives',()=>{
  const p=fresh(),changed=watchAdaptive(p),task=taskFor(p);
  for(const id of ['F28','F28','F35','F20','F19','F99']) linkTask(p,id,task);
  linkTask(p,'F22',{...task});
  changed();
  assert.deepEqual(taskFields(p,task),['F20','F28','F35']);
  assert.deepEqual(actionNames(p,'F28'),['link']);
  for(const id of taskFields(p,task)) {
    assert.deepEqual(tasksFor(p,id),[task]);
    assert.equal(pendingFor(p,id),task);
    assert.equal(progressCode(p,id),'waiting');
  }
  linkTask(p,'F28',task,false);
  linkTask(p,'F28',task,false);
  changed();
  assert.deepEqual(actionNames(p,'F28').filter(name=>name==='unlink'),['unlink']);
  assert.deepEqual(taskFields(p,task),['F20','F35']);
  assert.deepEqual(tasksFor(p,'F28'),[]);
  assert.equal(stale(p,'F35'),false);
  Object.assign(task,{done:true,reply:'Support staff in the EEA can see redacted logs.'});
  changed();
  assert.equal(pendingFor(p,'F35'),undefined);
  assert.equal(adaptiveItem(p,'F35').kind,'review');
  assert.equal(complete(p,'F35'),false);
  assert.equal(tasksFor(p,'F35')[0].reply,task.reply);
  answer(p,'F35','Remote access confirmed by the contractor.');
  changed();
  assert.equal(complete(p,'F35'),true);
  task.reply='An additional contractor still needs to confirm access.';
  changed();
  assert.equal(adaptiveItem(p,'F35').kind,'review');
  validateProject(p,schema);
});

test('Removing a task cleans up every linked question and preserves its history through a backup',()=>{
  const p=fresh(),changed=watchAdaptive(p),task=taskFor(p);
  linkTask(p,'F28',task);
  linkTask(p,'F35',task);
  changed();
  p.guide.tasks.splice(0,1);
  changed();
  changed();
  const saved=validateBackup(serializeBackup([p],schema),schema);
  const [copy]=prepareImport(saved.projects,schema);
  assert.notEqual(copy.id,p.id);
  for(const id of ['F28','F35']) {
    assert.deepEqual(copy.guide.routing[id].taskIds,[]);
    assert.deepEqual(history(copy,id),history(p,id));
    assert.deepEqual(actionNames(copy,id).filter(name=>name==='unlink'),['unlink']);
    assert.equal(adaptiveItem(copy,id).kind,'review');
  }
});


test('Changing or clearing a cue keeps the original history and does not infer a replacement answer',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  for(const key of ['yes','no','unsure','']) {
    if(key) p.guide.cues.tools=key;
    else delete p.guide.cues.tools;
    changed();
    changed();
    assert.equal(p.fields.F22.status,'');
    assert.equal(complete(p,'F22'),false);
  }
  const events=history(p,'F22');
  assert.deepEqual(events.map(event=>event.value),['yes','no','unsure','']);
  for(const event of events) {
    assert.equal(event.cue,'tools');
    assert.equal(event.version,RULE_VERSION);
    assert.deepEqual(event.sources,['F22']);
  }
  const [copy]=prepareImport(validateBackup(serializeBackup([p],schema),schema).projects,schema);
  assert.deepEqual(copy.guide.cues,{});
  assert.deepEqual(history(copy,'F22'),events);
  const sk=adaptiveItem(copy,'F22','sk'),en=adaptiveItem(copy,'F22','en');
  assert.equal(sk.kind,en.kind);
  assert.notEqual(sk.history.at(-1).reason,en.history.at(-1).reason);
});

test('A pending transfer or contradictory tool record cannot be closed with a manual exclusion',()=>{
  const p=fresh();
  p.guide.signals.F20='unsure';
  exclude(p,'F35','Only the hosting location was checked.');
  assert.equal(complete(p,'F35'),false);
  assert.equal(adaptiveItem(p,'F35').kind,'review');
  answer(p,'F35','Awaiting confirmation of remote access.');
  assert.equal(complete(p,'F35'),false);
  p.fields.F19.choices=['F19-03'];
  p.guide.cues.tools='no';
  exclude(p,'F22','Human approval before sending.');
  assert.equal(complete(p,'F22'),false);
  assert.equal(adaptiveItem(p,'F22').kind,'review');
  assert.equal(adaptiveItem(p,'F22').conflict,true);
});

test('A malformed task, routing entry, source or cue rejects the whole backup even after one valid project',()=>{
  const p=fresh(),changed=watchAdaptive(p),task=taskFor(p);
  p.guide.cues.tools='unsure';
  linkTask(p,'F22',task);
  changed();
  const valid=serializeBackup([fresh(),p],schema);
  const mutations={
    'missing task reference':g=>g.tasks.pop(),
    'self reference':g=>g.tasks[0].field='F22',
    'duplicate link':g=>g.routing.F22.taskIds.push(task.id),
    'wrong task origin':g=>g.tasks[0].field='F99',
    'unknown link':g=>g.routing.F22.taskIds[0]=uid('t'),
    'missing link array':g=>delete g.routing.F22.taskIds,
    'unknown routing field':g=>g.routing.F99=g.routing.F22,
    'main field as supplemental':g=>g.routing.F19=g.routing.F22,
    'wrong review flag':g=>g.routing.F22.stale='true',
    'unknown history value':g=>g.routing.F22.history[0].extra=true,
    'blank version':g=>g.routing.F22.history[0].version='',
    'missing version':g=>delete g.routing.F22.history[0].version,
    'invalid timestamp':g=>g.routing.F22.history[0].at='2026',
    'invalid action':g=>g.routing.F22.history[0].action='approve',
    'invalid source':g=>g.routing.F22.history[0].sources.push('F99'),
    'invalid cue type':g=>g.cues=[],
    'unknown cue name':g=>g.cues.unlisted='yes',
    'invalid cue value':g=>g.cues.tools='true',
    'cleared cue persisted as an answer':g=>g.cues.tools='',
    'mismatched history cue':g=>g.routing.F22.history.at(-1).cue='outside',
    'wrong event for cue':g=>g.routing.F22.history.at(-1).action='exclude',
    'missing cue event value':g=>delete g.routing.F22.history.at(-1).value,
    'invalid cue event value':g=>g.routing.F22.history.at(-1).value='maybe',
    'completed task without reply':g=>g.tasks[0].done=true
  };
  for (const [label,mutate] of Object.entries(mutations)){
    const backup=JSON.parse(valid);
    mutate(backup.projects[1].guide);
    assert.throws(()=>validateBackup(JSON.stringify(backup),schema),/projects\.1\.guide/,label);
  }
  const saved=validateBackup(valid,schema);
  assert.deepEqual(saved.projects[1],p);
});

test('The detailed form cannot bypass an affirmative cue or an outstanding verification',()=>{
  const p=fresh();
  for(const [id,key] of [['F22','tools'],['F34','processor'],['F27','special'],['F24','code']]){
    p.guide.cues[key]='yes';
    exclude(p,id,'No longer in the pilot.');
    assert.equal(complete(p,id),false,id);
    assert.equal(adaptiveItem(p,id,'en').kind,'review',id);
  }
  p.guide.signals.F20='unsure';
  answer(p,'F35','Still checking.');
  assert.equal(complete(p,'F35'),false);
});

