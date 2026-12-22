import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {groups} from '../assets/simple-plan.js';
import {adaptiveItems} from '../assets/adaptive.js';
import {worklist} from '../assets/worklist.js';
import {topics,topicFor,topicStatus,stepOrder,nextMain,nextRelated,divideWork} from '../assets/topics.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>({...createProject(schema,'Demo'),guide:newGuide()});
test('Six topics cover the original 16 steps and every source field exactly once in both languages',()=>{
  assert.equal(topics.length,6);
  assert.deepEqual(stepOrder,[1,2,3,4,6,5,7,8,9,10,11,12,13,14,15,16]);
  assert.deepEqual(stepOrder.flatMap(n=>groups[n-1]).sort(),schema.fields.map(f=>f.id).sort());
  for(const field of ['title','question'])for(const topic of topics) {
    assert.equal(new Set(topic[field]).size,2);
    assert.ok(topic[field].every(label=>label.trim()));
  }
  for(const lang of ['sk','en']) {
    const p=fresh(),snapshot=structuredClone(p);
    for(const q of worklist(p,lang).filter(q=>q.kind==='review'||q.kind==='info'))
      for(const row of q.items) for(const entry of row.links)
        assert.equal(row.title,topicFor(entry.step).title[lang==='sk'?0:1]);
    assert.deepEqual(p,snapshot);
  }
});
test('Forward navigation skips waiting and addressed entries without concealing them in the map',()=>{
  const p=fresh();
  assert.equal(nextMain(p,4),6);
  p.fields.F20.status='waiting';
  assert.equal(nextMain(p,4),5);
  Object.assign(p.fields.F13,{status:'answered',text:'Account holders and their addresses.'});
  const section=topicStatus(p,topicFor(3),adaptiveItems(p));
  assert.equal(section.target,'simple/4');
  assert.equal(section.assessed,1);
  assert.ok(section.waiting);
  assert.equal(section.finished,false);
  assert.equal(nextMain(p,16),17);
});
test('Topic review cannot drift across topics or promote waiting and deferred items',()=>{
  const p=fresh();
  p.fields.F51.status='waiting';
  const details=adaptiveItems(p).map(item=>({...item,kind:'later'}));
  const open=id=>details.find(x=>x.id===id).kind='ask';
  open('F04');
  assert.equal(nextRelated(p,13,'F52',details),'simple/review');
  open('F53');
  assert.equal(nextRelated(p,13,'F52',details),'simple/13/F53');
});
test('Separating waiting information never drops questions or changes work queues',()=>{
  const p=fresh();
  p.fields.F13.status='waiting';
  p.fields.F20.status='waiting';
  const rows=worklist(p).find(q=>q.kind==='info').items;
  const snapshot=structuredClone(rows);
  const {now,later,readyCount,waitingCount}=divideWork(rows);
  assert.ok(now.every(t=>t.links.every(link=>link.state!=='waiting')));
  assert.ok(waitingCount>=2);
  assert.equal(waitingCount+readyCount,rows.flatMap(t=>t.links).length);
  assert.deepEqual([...later,...now].flatMap(t=>t.ids).sort(),rows.flatMap(t=>t.ids).sort());
  assert.deepEqual(rows,snapshot);
});
