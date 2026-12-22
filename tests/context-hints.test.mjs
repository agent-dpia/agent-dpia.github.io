import test from 'node:test';
import assert from 'node:assert/strict';
import {nextPrompts} from '../assets/context-hints.js';
import {groups} from '../assets/simple-plan.js';
import {profileKeys} from '../assets/context-state.js';

const fields=groups.slice(2).map(([id])=>id).filter(id=>!['F09','F43','F47','F57'].includes(id));
const parcel='F14-07',directory='F14-06';

test('All ten narrative steps offer short bilingual questions and selectable whole sentences',()=>{
  assert.equal(fields.length,10);
  for(const field of fields) {
    const questions=new Set();
    for(const key of profileKeys) {
      const sk=nextPrompts(field,key), en=nextPrompts(field,key,'en');
      questions.add(sk.question);
      assert.notEqual(sk.question,en.question);
      assert.deepEqual(sk.choices.map(c=>c.id),en.choices.map(c=>c.id));
      for(const row of [sk,en]) {
        assert.match(row.question,/^\p{Lu}[^;:\n]+\?$/u);
        assert.ok(row.choices.length>=2 && row.choices.length<=4);
        for(const k of ['id','label','text']) assert.equal(new Set(row.choices.map(c=>c[k])).size,row.choices.length);
        for(const item of row.choices) {
          assert.deepEqual(Object.keys(item).sort(),['id','label','text']);
          assert.match(item.id,/^[a-z]+$/);
          assert.match(item.label,/^\p{Lu}[^;:\n.!?]+$/u);
          assert.match(item.text,/^\p{Lu}[^;:\n.!?]+\.$/u);
          assert.ok(item.text.length<=135 && item.label.length<=48,item.text);
          assert.doesNotMatch(item.text,/\d|undefined|\[object|GDPR|WP248|article |článok /iu);
        }
      }
      sk.choices.forEach((v,i)=>assert.notEqual(v.text,en.choices[i].text));
    }
    assert.equal(questions.size,profileKeys.length,field);
  }
});

test('Directory and support prompts separate a stated scope from a test result or legal decision',()=>{
  const text=(field,profile,lang)=>nextPrompts(field,profile,lang).choices.map(c=>c.text).join(' ');
  assert.match(text('F13',parcel),/iná osoba ako zákazník/);
  assert.match(text('F13',directory,'en'),/outside the intended scope/);
  assert.match(text('F20',parcel),/Lehotu výmazu u dodávateľa ešte preverujeme/);
  assert.match(text('F20',directory,'en'),/search index/);
  assert.match(text('F38',parcel),/Treba preveriť/);
  assert.match(text('F38',directory,'en'),/HR/);
  for (const field of fields) {
    assert.doesNotMatch(text(field,parcel,'en'),/directory|employee|colleague/i);
    assert.doesNotMatch(text(field,directory,'en'),/delivery|customer|parcel/i);
  }
  for(const field of ['F25','F51','F56']) for(const profile of profileKeys) {
    assert.doesNotMatch(text(field,profile,'en'),/approved|authorised|passed|compliant|must|not required|advised|recommended/i);
    assert.doesNotMatch(text(field,profile),/schvál|splnen|súlad|odporučil|povinn|netreba|nemusí|vyhovel/i);
  }
});

test('No choices for structured records or unknown fields. Unknown uses get general prompts only',()=>{
  for(const field of ['F14','F19','F09','F43','F47','F57','invalid','__proto__','constructor',['F13']])
    assert.deepEqual(nextPrompts(field,parcel),{question:'',choices:[]});
  for(const key of ['constructor','__proto__','F14-02','help desk','F14-07 ',null,undefined,['F14-07']])
    assert.deepEqual(nextPrompts('F13',key),nextPrompts('F13','other'));
  const mock=nextPrompts('F13',parcel);
  mock.choices[0].text='Modified';
  mock.choices.pop();
  assert.equal(nextPrompts('F13',parcel).choices.length,4);
  assert.notEqual(nextPrompts('F13',parcel).choices[0].text,'Modified');
});
