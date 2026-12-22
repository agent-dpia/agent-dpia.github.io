import test from 'node:test';
import assert from 'node:assert/strict';
import {groups} from '../assets/simple-plan.js';
import {contextCopy} from '../assets/context-copy.js';

const keys=['F14-06','F14-07','F14-08','F14-09','F14-10','hiring','other'];
const targets=groups.slice(1).map(([field])=>field).sort();
const prompts=['F13','F20','F41','F32','F38','F43','F47'].sort();

test('Editorial examples and questions cover each main step in the selected language',()=>{
  for (const key of keys) {
    const sk=contextCopy(key), en=contextCopy(key,'en');
    for (const item of [sk,en]) {
      assert.deepEqual(Object.keys(item.examples).sort(),targets);
      assert.deepEqual(Object.keys(item.prompts).sort(),prompts);
      for (const line of [item.title,item.purpose,...Object.values(item.examples),...Object.values(item.prompts)]) {
        assert.match(line,/^\p{Lu}/u,key);
        assert.doesNotMatch(line,/undefined|\[object|[;:]/);
      }
      for (const line of Object.values(item.prompts)) assert.match(line,/\?$/);
      assert.match(item.examples.F01,/\n/);
    }
    assert.notEqual(sk.title,en.title);
    assert.notEqual(sk.purpose,en.purpose);
    for(const field of targets) assert.notEqual(sk.examples[field],en.examples[field]);
    for(const field of prompts) assert.notEqual(sk.prompts[field],en.prompts[field]);
  }
});

test('Directory and parcel examples describe distinct risks and leave protective tests open',()=>{
  const directory=contextCopy('F14-06','en'), parcel=contextCopy('F14-07');
  assert.match(directory.purpose,/topic/i);
  assert.match(directory.purpose,/Dublin/);
  assert.match(directory.examples.F43,/private|personal/i);
  assert.doesNotMatch(JSON.stringify(directory),/parcel|order number|delivery/i);
  assert.match(parcel.purpose,/čísla objednávky/);
  assert.match(parcel.purpose,/skontroluje/);
  assert.match(parcel.examples.F43,/cudz|iného|inej/);
  assert.doesNotMatch(JSON.stringify(parcel),/Dublin|adresár/);
  for (const lang of ['sk','en']) {
    const copies=keys.map(key=>contextCopy(key,lang));
    assert.equal(new Set(copies.map(c=>c.purpose)).size,keys.length);
    for(const id of prompts) assert.equal(new Set(copies.map(c=>c.prompts[id])).size,keys.length);
  }
});

test('Only explicit profile identifiers select guidance, and no caller can mutate later suggestions',()=>{
  for (const value of ['constructor','__proto__','F14-05','customer support','F14-07 ',null,undefined,['F14-07']])
    assert.deepEqual(contextCopy(value,'en'),contextCopy('other','en'));
  const draft=contextCopy('F14-07');
  draft.examples.F19='User draft';
  draft.prompts.F13='User prompt';
  assert.doesNotMatch(JSON.stringify(contextCopy('F14-07')),/User/);
});
