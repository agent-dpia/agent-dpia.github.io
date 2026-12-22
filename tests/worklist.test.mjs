import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,createRisk,uid} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {groups} from '../assets/simple-plan.js';
import {adaptiveItems} from '../assets/adaptive.js';
import {linkTask,watchAdaptive} from '../assets/adaptive-state.js';
import {initReuse} from '../assets/reuse.js';
import {freshActionDetails,freshActionTest} from '../assets/action-details.js';
import {catalogName} from '../assets/catalog-names.js';
import {createLocalizer} from '../assets/i18n.js';
import {worklist} from '../assets/worklist.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>({...createProject(schema,'Directory trial'),guide:newGuide()});
const items=(queues,kind)=>queues.find(q=>q.kind===kind).items;
const links=(queues,kind)=>items(queues,kind).flatMap(item=>item.links);
const points=queues=>['info','review'].flatMap(kind=>links(queues,kind));

test('The review draws one link for each actionable question within the original 16 steps',()=>{
  const p=fresh(), snapshot=structuredClone(p);
  assert.equal(groups.length,16);
  const empty=worklist(p,'en');
  assert.deepEqual(empty.map(row=>row.kind),['info','tasks','review','tests']);
  assert.deepEqual(points(empty).map(x=>x.id).sort(),groups.map(([id])=>id).sort());
  assert.equal(items(empty,'tasks').length,0);
  assert.equal(items(empty,'tests').length,0);
  // All fields actionable at once, to check both coverage and grouping.
  const every=adaptiveItems(p).map(row=>({...row,kind:'ask'}));
  const all=worklist(p,'sk',every);
  assert.deepEqual(points(all).map(row=>row.id).sort(),groups.flat().sort());
  for(const kind of ['info','review']){
    const topics=items(all,kind);
    assert.ok(topics.length<=7);
    assert.equal(new Set(topics.map(item=>item.title)).size,topics.length);
    for(const topic of topics) {
      assert.equal(topic.route,topic.links[0].route);
      assert.deepEqual(topic.ids,topic.links.map(x=>x.id));
      for(const {step,main,id,route} of topic.links) {
        assert.ok(groups[step-1].includes(id),id);
        assert.equal(route,'simple/'+step+(main?'':'/'+id));
      }
    }
  }
  assert.deepEqual(p,snapshot);
});

test('A shared task replaces linked prompts once, then its outcome returns for human review',()=>{
  const p=fresh(), changed=watchAdaptive(p);
  const task={id:uid('t'),field:'F20',question:'Where can support access backups?',owner:'Purchasing',due:'',reply:'',done:false};
  p.guide.tasks.push(task);
  linkTask(p,'F35',task);
  linkTask(p,'F28',task);
  changed();
  const open=worklist(p,'en');
  const tasks=items(open,'tasks');
  assert.equal(tasks.length,1);
  assert.equal(tasks[0].route,'todo/task/'+task.id);
  assert.deepEqual(tasks[0].ids,['F20','F28','F35']);
  assert.ok(!points(open).some(x=>tasks[0].ids.includes(x.id)));
  task.reply='Response received. Check contract D7.';
  task.done=true;
  changed();
  const after=worklist(p,'en');
  assert.equal(items(after,'tasks').length,0);
  for (const id of ['F28','F35']) {
    assert.equal(links(after,'review').find(x=>x.id===id).state,'review');
    assert.equal(p.fields[id].text,'');
    assert.notEqual(p.fields[id].status,'answered');
  }
  assert.ok(points(after).some(x=>x.id==='F20'));
});

test('Separate scopes and standalone tasks stay distinct even if their question and owner match',()=>{
  const p=fresh();
  for(const field of ['F01','F20','']) p.guide.tasks.push({
    id:uid('t'),field,question:'Verify roles',owner:'Legal',due:'',reply:'',done:false
  });
  const result=items(worklist(p),'tasks');
  assert.equal(result.length,3);
  assert.deepEqual(result.map(x=>x.ids),[['F01'],['F20'],[]]);
  assert.equal(new Set(result.map(x=>x.route)).size,3);
});

test('Two safeguards with the same title remain distinct, repeated failures within a safeguard count once',()=>{
  const p=fresh();
  const first=Object.assign(createControl('C08'),{
    title:'Access check',owner:'Ops',verifier:'QA',deadline:'2026-10-12',state:'planned',validation:'notdone'
  });
  const second=Object.assign(createControl('C08'),{
    title:first.title,owner:'Ops',critical:'yes',state:'implemented',validation:'pass',
    criterion:'Deny access',results:'Passed in standard mode',evidence:'Test A'
  });
  p.controls.push(first,second);
  initReuse(p).plans[first.id]={due:'2026-11-18',proof:'QA report'};
  const risk=createRisk('R13');
  p.risks.push(risk);
  p.guide.links.push(...p.controls.map(c=>({from:risk.id,to:c.id})));
  const d=Object.assign(freshActionDetails(),{
    riskIds:[risk.id],controlIds:[second.id],
    tests:['Trial 1','Trial 2'].map(name=>({...freshActionTest(),name,controlId:second.id,status:'fail'}))
  });
  p.system={kind:'agent',actions:[{type:'read',authority:'automatic',description:'Lookup',details:d}]};
  const snapshot=structuredClone(p);
  const tests=items(worklist(p,'en'),'tests');
  assert.equal(tests.length,2);
  assert.deepEqual(tests.map(x=>x.controlId),[second.id,first.id]);
  assert.equal(tests[0].kind,'failed');
  assert.equal(tests[0].route,'guide/F19/tests/1');
  assert.equal(tests[1].verifier,'QA');
  assert.equal(tests[1].due,'2026-11-18');
  assert.equal(tests[1].route,'controls/0/validation');
  assert.deepEqual(p,snapshot);
  d.tests=[];
  assert.deepEqual(items(worklist(p),'tests').map(x=>x.controlId),[first.id]);
  second.evidence='';
  const incomplete=items(worklist(p),'tests');
  assert.equal(incomplete.length,2);
  assert.equal(incomplete.find(c=>c.controlId===second.id).kind,'unverified');
});

test('Details, proposed exclusions, judgments and stale conclusions retain separate destinations',()=>{
  const p=fresh();
  const actions=[
    ['F17','supplement','detail'],['F42','supplement','judgment'],['F34','exclude','detail'],
    ['F22','review','detail'],['F49','confirm','detail'],['F26','waiting','judgment'],
    ['F07','done','detail'],['F24','na','detail'],['F54','later','detail']
  ];
  const byId=new Map(adaptiveItems(p,'en').map(row=>[row.id,row]));
  const queues=worklist(p,'en',actions.map(([id,kind,mode])=>({...byId.get(id),kind,mode})));
  for(const id of ['F17','F26']) assert.ok(links(queues,'info').some(x=>x.id===id));
  for(const id of ['F42','F34','F22','F49']) assert.ok(links(queues,'review').some(x=>x.id===id));
  assert.equal(links(queues,'review')[0].id,'F22');
  for(const id of ['F07','F24','F54']) assert.ok(!points(queues).some(x=>x.id===id));
});

test('Localised work queues use the same links, preserve user text and follow the requested language',()=>{
  const p=fresh();
  const translate=ui=>createLocalizer({ui}).t;
  const title=catalogName('C08',translate('sk'));
  p.controls.push(Object.assign(createControl('C08'),{title}));
  p.guide.tasks.push({id:uid('t'),field:'F03',question:'Ponechajte tento text.',owner:'IT',reply:'',done:false,due:''});
  const sk=worklist(p,'sk'), en=worklist(p,'en');
  const routes=queues=>queues.map(q=>q.items.map(i=>[i.ids,i.route]));
  assert.deepEqual(routes(en),routes(sk));
  for(let i=0;i<en.length;i++) assert.notEqual(sk[i].label,en[i].label);
  assert.equal(items(en,'tasks')[0].title,p.guide.tasks[0].question);
  assert.equal(items(sk,'tests')[0].title,title);
  assert.equal(items(en,'tests')[0].title,catalogName('C08',translate('en')));
});
