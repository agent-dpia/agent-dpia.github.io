import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreening,exportMarkdown,serializeBackup,validateBackup} from '../assets/model.js';
import {setLanguages} from '../assets/i18n.js';
import {types} from '../assets/profile.js';
import {addFacts,screenExample,scaleQuestions,placeDecision,placeReasonHint} from '../assets/screen-context.js';
import {screenIssues,guidanceFor} from '../assets/screening.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const demo=(...types)=>({profile:{ai:'no',types,capabilities:[]}});
test.afterEach(()=>setLanguages('sk'));
test('Every scope has a localised example, with no imported answers or assumed country',()=>{
  for(const lang of ['sk','en']){
    setLanguages(lang);
    const cases=Object.keys(types).map(type=>screenExample(demo(type)));
    assert.equal(new Set(cases).size,Object.keys(types).length);
    const camera=demo('staff','camera');
    assert.match(screenExample(camera),lang==='en'?/warehouse/:/sklade/);
    const all=[...cases,screenExample({}),placeDecision(),placeReasonHint(),...scaleQuestions(camera).flat()].join(' ');
    assert.doesNotMatch(all,/\b(AI|agents?|Slovakia|Slovensko)\b|splátk|electricity/iu);
    if(lang==='en') assert.doesNotMatch(all,/[äčďĺľňôŕšťž]/iu);
    assert.deepEqual(camera,demo('staff','camera'));
  }
});
test('Scale notes preserve the prior reason and never decide the legal or risk questions',()=>{
  for (const lang of ['sk','en']){
    setLanguages(lang);
    const p=Object.assign(createScreening(schema,'Gate'),demo('camera'));
    const s=p.screening,questions=scaleQuestions(p);
    assert.equal(questions.length,4);
    assert.equal(addFacts('Original.',questions,['','  ']),'Original.');
    const notes=addFacts('Original.',questions,['18 + 12','4 x HD','24/7','Gate 14']);
    assert.ok(notes.startsWith('Original.\n'));
    assert.equal(notes.split('\n').length,5);
    s.criteria.scale.reason=notes;
    s.criteria.monitoring.answer='yes';
    s.criteria.monitoring.reason='24/7';
    s.legal.c.reason='Public pavement at the gate.';
    assert.ok(screenIssues(p).some(x=>x.step===2));
    assert.ok(screenIssues(p).some(x=>x.step===3));
    assert.equal(s.criteria.scale.answer,'');
    assert.equal(s.legal.c.answer,'');
    assert.equal(s.outcome,'');
    assert.notEqual(guidanceFor(p).kind,'required');
    const restore=validateBackup(serializeBackup([p],schema),schema).projects[0];
    assert.deepEqual(restore.screening,s);
    const report=exportMarkdown(restore,schema,'screening');
    assert.match(report,/Gate 14/);
    assert.match(report,/Public pavement/);
  }
});
