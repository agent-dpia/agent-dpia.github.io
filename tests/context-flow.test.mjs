import test from 'node:test';
import assert from 'node:assert/strict';
import {flowKeys, flowRows, composeFlow} from '../assets/context-flow.js';

const profiles=['F14-06','F14-07','F14-08','F14-09','F14-10','hiring','other'];
const fromFirst=profile=>Object.fromEntries(flowRows(profile).map(row=>[row.key,{ids:[row.options[0].id]}]));

test('Each task asks the same five questions with stable bilingual choices',()=>{
  assert.deepEqual(flowKeys,['trigger','source','action','review','fallback']);
  for(const profile of profiles) {
    const sk=flowRows(profile),en=flowRows(profile,'en');
    assert.deepEqual(sk.map(r=>r.key),flowKeys);
    assert.deepEqual(en.map(r=>r.key),flowKeys);
    for(const [i,row] of sk.entries()) {
      assert.match(row.title,/\?$/);
      assert.match(en[i].title,/\?$/);
      assert.notEqual(row.title,en[i].title);
      assert.ok(row.options.length>=3);
      assert.equal(new Set(row.options.map(o=>o.id)).size,row.options.length);
      for(const [j,item] of row.options.entries()) {
        const translated=en[i].options[j];
        assert.match(item.id,/^[a-z]+$/);
        assert.equal(item.id,translated.id);
        assert.equal(item.authority,translated.authority);
        assert.ok([undefined,'human','auto'].includes(item.authority));
        for(const opt of [item,translated]){
          assert.match(opt.label,/^\p{Lu}/u);
          assert.match(opt.sentence,/^\p{Lu}.*\.$/u);
        }
        assert.notEqual(item.sentence,translated.sentence);
      }
    }
    const selected=fromFirst(profile);
    for(const lang of ['sk','en']) {
      const expected=flowRows(profile,lang).map(r=>r.options[0].sentence).join(' ');
      assert.equal(composeFlow(profile,selected,lang),expected);
    }
  }
});

test('A parcel draft distinguishes staff review from sending without review',()=>{
  const answers=fromFirst('F14-07');
  assert.deepEqual(Object.values(answers).flatMap(a=>a.ids),['email','orders','draft','staff','handoff']);
  const sk=composeFlow('F14-07',answers);
  assert.match(sk,/zásielk/);
  assert.match(sk,/objednáv/);
  assert.match(sk,/návrh odpovede/);
  assert.match(sk,/skontroluje a odošle/);
  const review=flowRows('F14-07','en')[3].options;
  assert.equal(review[0].authority,'human');
  assert.equal(review.find(x=>x.id==='send').authority,'auto');
  answers.review.ids=['send'];
  const en=composeFlow('F14-07',answers,'en');
  assert.match(en,/without human/);
  assert.ok(!en.includes(review[0].sentence));
});

test('An internal lookup displays a contact without implying sending or permission to write',()=>{
  const answers=fromFirst('F14-06');
  assert.deepEqual(Object.values(answers).flatMap(a=>a.ids),['topic','directory','contact','display','mailbox']);
  const text=composeFlow('F14-06',answers,'en');
  assert.match(text,/topic.*directory.*approved work contact.*team mailbox/);
  assert.doesNotMatch(text,/sends|updates|customer|parcel/);
  assert.equal(flowRows('F14-06')[3].options[0].authority,undefined);
  assert.match(composeFlow('F14-06',{fallback:{ids:['switchboard']}},'en'),/switchboard/);
});

test('Only selected clauses appear in fixed workflow order, preserving original words',()=>{
  const answers={review:{ids:['unknown']},action:{ids:['draft','draft']},
    trigger:{ids:['chat','email'],text:'  Vlastný riadok.  '},source:{text:'Podklad A.\nPodklad B.'}};
  const before=structuredClone(answers);
  for(const lang of ['sk','en']){
    const [trigger,,action]=flowRows('F14-07',lang);
    const email=trigger.options.find(x=>x.id==='email').sentence;
    const chat=trigger.options.find(x=>x.id==='chat').sentence;
    const draft=action.options.find(x=>x.id==='draft').sentence;
    assert.equal(composeFlow('F14-07',answers,lang),
      [email,chat,'Vlastný riadok.','Podklad A.\nPodklad B.',draft].join(' '));
  }
  assert.deepEqual(answers,before);
});

test('Empty, unrecognised or ambiguous choices cannot add new facts',()=>{
  for(const key of [...profiles,undefined,null,'__proto__','constructor']){
    assert.equal(composeFlow(key),'');
    assert.equal(composeFlow(key,null),'');
    assert.equal(composeFlow(key,{source:{ids:['constructor'],text:42},review:{ids:'send'}}),'');
    assert.equal(composeFlow(key,{action:{text:'Only these words'}}),'Only these words');
    for(const row of flowRows(key).slice(3)){
      const ids=row.options.map(o=>o.id);
      assert.equal(composeFlow(key,{[row.key]:{ids}}),'');
    }
  }
  assert.deepEqual(flowRows('constructor'),flowRows('other'));
  assert.equal(composeFlow('F14-06',{trigger:{ids:['email']},source:{ids:['orders']}}),'');
});
