import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,serializeBackup,validateBackup,exportMarkdown} from '../assets/model.js';
import {newGuide,plainOption,fieldGap} from '../assets/guide.js';
import {adaptiveItem} from '../assets/adaptive.js';
import {setLanguages} from '../assets/i18n.js';
import {profiles,activeProfile,saveRow,selectProfile,clearDraft,draftFor,flowCheck} from '../assets/context-state.js';
import {flowRows,composeFlow} from '../assets/context-flow.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const demo=()=>Object.assign(createProject(schema,'Demo'),{guide:newGuide()});
const key='F14-07';
test('Profiles require a choice and never guess from text, screening, or training',()=>{
  const p=demo();
  p.fields.F14.text='Helpdesk and internal search';
  p.fields.F14.choices=['F14-02','F14-05'];
  assert.deepEqual(profiles(p),[]);
  assert.equal(activeProfile(p),'other');
  p.fields.F14.choices.push(key);
  assert.equal(activeProfile(p),key);
  p.fields.F14.choices.push('F14-06');
  assert.equal(activeProfile(p),'');
  selectProfile(p,key);
  assert.equal(activeProfile(p),key);
  p.fields.F14.choices.splice(2,1);
  assert.equal(activeProfile(p),'F14-06');
  p.fields.F14.status='na';
  assert.equal(activeProfile(p),'other');
});
test('Common choices use sentence case while source text stays intact',()=>{
  const original=JSON.stringify(schema);
  try{
    for(const lang of ['sk','en']) {
      setLanguages(lang);
      for(const row of schema.fields) for(const opt of row.options) {
        const label=plainOption(opt);
        assert.equal(label.slice(0,1),label.slice(0,1).toLocaleUpperCase(lang),opt.id);
      }
    }
  }finally{setLanguages('sk');}
  assert.equal(JSON.stringify(schema),original);
});
test('Private selection drafts survive backup without transferring into an answer, audit or permissions',()=>{
  const p=demo();
  p.fields.F14.choices.push(key);
  const old=structuredClone(p);
  assert.deepEqual(draftFor(p,key),{});
  assert.deepEqual(p,old);
  saveRow(p,key,'action',{ids:['draft'],text:'PRIVATE-EXAMPLE-TEST'});
  assert.equal(serializeBackup([p],schema).includes('PRIVATE-EXAMPLE-TEST'),true);
  assert.equal(draftFor(p,'F14-06').action,undefined);
  assert.deepEqual(p.fields,old.fields);
  assert.ok(fieldGap(p,'F19'));
  assert.ok(fieldGap(p,'F14'));
  for(const mode of ['brief','plan','dpia','audit','full']) {
    assert.equal(exportMarkdown(p,schema,mode),exportMarkdown(old,schema,mode));
  }
  const saved=validateBackup(serializeBackup([p],schema),schema).projects[0];
  assert.deepEqual(saved.guide.drafting,p.guide.drafting);
  clearDraft(p,key);
  assert.deepEqual(draftFor(p,key),{});
});
test('Untrusted draft identifiers, missing rows, conflicting radio values and oversized text fail import',()=>{
  const p=demo();saveRow(p,key,'action',{ids:['draft'],text:''});
  const base=JSON.parse(serializeBackup([p],schema));
  for (const patch of [d=>d.active='constructor',d=>d.other='true',d=>d.drafts[key].action.ids=['draft','draft'],
    d=>d.drafts[key].bad={},d=>d.drafts[key].action.ids=['danger'],d=>d.drafts[key].action.text='a'.repeat(2001),
    d=>d.drafts[key].action.extra=true,d=>d.drafts[key].action=null,d=>d.drafts[key].review={ids:flowRows(key,'en')[3].options.slice(0,2).map(x=>x.id),text:''},
    d=>d.drafts['__other']={},d=>d.drafts=null]) {
    const bad=structuredClone(base);
    patch(bad.projects[0].guide.drafting);
    assert.throws(()=>validateBackup(JSON.stringify(bad),schema));
  }
});
test('An independent action cannot be inserted as consistent with a negative permission signal',()=>{
  const p=demo();
  const review=flowRows(key,'en').find(x=>x.key==='review');
  const auto=review.options.find(x=>x.authority==='auto');
  assert.ok(auto);
  saveRow(p,key,'review',{ids:[auto.id],text:''});
  p.guide.signals={F19:'no'};
  assert.equal(flowCheck(p,key).conflict,true);
  assert.equal(flowCheck(p,key).count,1);
  assert.equal(p.guide.signals.F19,'no');
  assert.ok(composeFlow(key,draftFor(p,key),'en'));
});
test('Secondary use still requires review and cannot silently exclude a contradictory fact',()=>{
  const p=demo();p.guide.cues={secondary:'no'};
  assert.equal(adaptiveItem(p,'F15','sk').kind,'exclude');
  assert.equal(p.fields.F15.status,'');
  for(const option of ['F14-02','F14-03','F14-04','F14-05']) {
    p.fields.F14.choices=[option];
    assert.equal(adaptiveItem(p,'F15','sk').kind,'review');
  }
  p.fields.F14.choices=[];
  p.guide.cues.secondary='unsure';
  assert.equal(adaptiveItem(p,'F15','en').kind,'waiting');
});

test('Intact autonomous clauses conflict with a negative answer across languages and editors',()=>{
  const p=demo();
  p.guide.signals={F19:'no'};
  for(const lang of ['sk','en']) {
    saveRow(p,key,'review',{ids:['send'],text:''});
    p.fields.F19.text=composeFlow(key,draftFor(p,key),lang);
    clearDraft(p,key);
    assert.ok(fieldGap(p,'F19'));
    p.guide.signals.F19='yes';
    assert.equal(fieldGap(p,'F19'),'');
    p.guide.signals.F19='no';
    p.fields.F19.text='The clerk sends the reply after review.';
    assert.equal(fieldGap(p,'F19'),'');
  }
});
