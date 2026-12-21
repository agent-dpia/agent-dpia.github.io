import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions, schemaFor} from '../assets/editions.js';
import {inReport, setLanguages, t, phrase} from '../assets/i18n.js';
import {catalogName, recordTitle} from '../assets/catalog-names.js';
import {dependencyNotes, changeMessage, sameRole} from '../assets/defaults.js';
import {createProject, createScreening, createRisk, createControl, exportMarkdown, sourceBinding,
  serializeBackup, validateBackup, reviewProject, uid} from '../assets/model.js';
import {questions, extraText, newGuide, plainOption, matchedControls} from '../assets/guide.js';
import {configureSources, safeLink} from '../assets/markdown.js';
import {freshPurpose} from '../assets/purposes.js';
import {freshScreening} from '../assets/screening.js';

const read = file => JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk,en} = registerEditions(read('schema.json'), read('schema.en.json'));
test.afterEach(()=>setLanguages('sk'));
const skLetters = /[äčďĺľňôŕšťž]/iu;
const newCase = () => Object.assign(createProject(sk,'Pilot case'),{guide:newGuide()});

test('both editions preserve every choice, crosswalk and risk link',()=>{
  setLanguages('en');
  assert.equal(schemaFor(sk,'en'),en);
  assert.equal(schemaFor(en,'sk'),sk);
  assert.deepEqual(sourceBinding(en),sourceBinding(sk));
  assert.equal(en.fields.flatMap(f=>f.options).length,305);
  for (const f of en.fields) {
    for (const option of f.options) assert.doesNotMatch(plainOption(option),skLetters);
    for (const text of questions[f.id]) assert.doesNotMatch(text,skLetters);
  }
  for(const [index,r] of en.risks.entries())
    assert.deepEqual(matchedControls(r),matchedControls(sk.risks[index]));
  const modified = structuredClone(en);
  modified.fields[0].options.reverse();
  assert.throws(()=>registerEditions(sk,modified));
  assert.throws(()=>registerEditions(sk,{...en,canonicalSourceId:'foreign'}));
});

test('report selection changes neither the saved case nor the findings',()=>{
  const p = newCase();
  p.screening = freshScreening();
  p.purposes=[Object.assign(freshPurpose(),{name:'Review case records',basis:'f'})];
  p.system={kind:'agent',actions:[{type:'finance',authority:'approval',description:'Prepare an instalment plan'}]};
  p.guide.send='person';
  p.guide.checks=['stop'];
  for(const f of sk.fields) p.fields[f.id].choices=f.options.map(o=>o.id);
  p.risks=sk.risks.map(r=>Object.assign(createRisk(r.id),{title:catalogName(r.id)}));
  p.controls=sk.controls.map(c=>Object.assign(createControl(c.id),{title:catalogName(c.id)}));
  p.guide.changes.push({id:uid('h'),field:'F14',message:dependencyNotes.F14,
    previous:'Previously recorded text',date:new Date().toISOString(),resolution:''});
  p.fields.F01.text = 'Zdroje · vlastný text example@example.org';
  const snapshot = JSON.stringify(p);
  const review = s => reviewProject(p,s).issues.map(i=>i.path);
  const paths = review(sk);
  for(const output of ['en','sk']) {
    setLanguages('sk',output);
    const reference=exportMarkdown(p,sk);
    const screening=exportMarkdown(p,sk,'screening');
    setLanguages('en',output);
    assert.deepEqual(review(en),paths);
    assert.equal(exportMarkdown(p,en),reference);
    assert.equal(exportMarkdown(p,en,'screening'),screening);
    assert.equal(t.locale,'en');
    assert.match(reference,/Zdroje · vlastný text/);
    if(output==='en') {
      assert.doesNotMatch(reference.replaceAll("Zdroje · vlastný text",""),skLetters);
      assert.doesNotMatch(screening,skLetters);
      assert.ok(reference.includes(catalogName('R13')));
      assert.ok(reference.includes(phrase(dependencyNotes.F14)));
      assert.ok(!reference.includes('](podklady/'));
    } else assert.ok(!reference.includes('](podklady-en/'));
  }
  assert.equal(JSON.stringify(p),snapshot);
  const backup=serializeBackup([p],en);
  assert.deepEqual(validateBackup(backup,sk).projects[0],p);
});

test('presentation restores labels on exceptions, and preserves custom wording',()=>{
  const p = newCase();
  p.guide.purpose.result='to check requests';
  p.guide.purpose.people='for applicants';
  const exact=catalogName('C08');
  setLanguages('en','sk');
  assert.throws(()=>inReport(()=>{assert.equal(t.locale,'sk');throw Error('interrupt');}));
  assert.equal(t.locale,'en');
  assert.equal(recordTitle({sourceId:'C08',title:exact}),catalogName('C08'));
  assert.equal(recordTitle({sourceId:'C09',title:exact}),exact);
  assert.equal(changeMessage({field:'F14',message:'Skutočný vlastný text'}),'Skutočný vlastný text');
  assert.ok(sameRole('Dodávateľ','Provider'));
  assert.ok(!sameRole('Dodávateľ A','Provider A'));
  assert.doesNotMatch(extraText(p,'F14'),/to to |for for /);
  assert.match(extraText(p,'F14'),/to check requests/);
  assert.equal(p.guide.purpose.people,'for applicants');
});

test('screening and audit links open the cited edition with either interface',()=>{
  configureSources(sk.materials);
  const p=createScreening(sk,'Pilot');
  for(const [ui,report] of [['sk','en'],['en','sk']]){
    setLanguages(ui,report);
    const doc=exportMarkdown(p,schemaFor(sk,ui));
    const links=[...doc.matchAll(/\]\((podklady[^)]+)\)/g)].map(m=>m[1]);
    assert.ok(links.length>=3);
    for(const link of links)assert.ok(safeLink(link).href.endsWith('/'+report));
    assert.equal(safeLink('podklady-en/dpia-agenticka-ai/other.md'),null);
    assert.equal(safeLink('podklady-en/../index.html'),null);
  }
});
