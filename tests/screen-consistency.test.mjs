import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreening,continueToDpia,exportMarkdown,serializeBackup,validateBackup} from '../assets/model.js';
import {complete,newGuide} from '../assets/guide.js';
import {watchAdaptive} from '../assets/adaptive-state.js';
import {setLanguages} from '../assets/i18n.js';
import {confirmCases,effectiveScreening,offerCases} from '../assets/screen-links.js';
import {screenIssues,screenText,screenPrompts,guidanceFor} from '../assets/screening.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
test.afterEach(()=>setLanguages('sk'));
function demo() {
  const p=createScreening(schema,'Returns');
  p.profile={ai:'no',types:['support'],capabilities:[]};
  const s=p.screening;
  Object.assign(s,{controller:'Example',operation:'Refunds',sector:'Services',outcome:'unnecessary',
    author:'Reviewer',date:'2026-03-16',dpo:'Review',owner:'Manager',review:'Annual',reason:'Routine service',zeroReviewed:true});
  for(const [key,row] of Object.entries({...s.criteria,...s.legal})){
    if(!['prior','extra'].includes(key)) Object.assign(row,{answer:'no',reason:'Routine retail support only'});
  }
  s.countries.push({country:'Ireland',authority:'Test',scope:'Test service',required:'no',
    excluded:'absent',source:'Fictional list',date:'2026-03-16',reason:'Outside the scope'});
  continueToDpia(p);
  p.guide=newGuide();
  return p;
}

test('A first sensitive answer reopens the conclusion and warns in each document without changing legal choices',()=>{
  for(const lang of ['sk','en'])for(const scale of ['yes','no']){
    setLanguages(lang);
    const p=demo(),s=p.screening;
    if(scale==='yes'){
      delete s.zeroReviewed;
      s.criteria.scale.answer='yes';
    }
    const watch=watchAdaptive(p);
    assert.equal(complete(p,'F09'),true);
    p.guide.signals={F13:'yes'};
    watch();
    assert.equal(s.recheck,true);
    assert.equal(s.zeroReviewed,undefined);
    assert.equal(s.criteria.sensitive.answer,'no');
    assert.equal(s.legal.b.answer,'no');
    assert.equal(s.outcome,'unnecessary');
    assert.equal(complete(p,'F09'),false);
    assert.equal(guidanceFor(p).kind,'unclear');
    const message=screenIssues(p).find(x=>x.scopeKey==='sensitive').message;
    assert.match(message,lang==='en'?/step 3/i:/kroku 3/);
    for (const text of [screenText(p),screenPrompts(p).v7, ...['brief','screening','dpia','audit'].map(mode=>exportMarkdown(p,schema,mode))]) {
      assert.ok(text.includes(message),text.slice(0,320));
    }
    const brief=exportMarkdown(p,schema,'brief');
    assert.doesNotMatch(brief,/A DPIA is not needed|DPIA nie je potrebná/);
    s.criteria.sensitive.answer='yes';
    watch();
    assert.equal(screenIssues(p).some(x=>x.scopeKey),false);
    assert.equal(complete(p,'F09'),false);
    delete s.recheck;
    assert.equal(complete(p,'F09'),true);
  }
});

test('A backup is checked on read, including corroborated profile negatives, without changing its contents',()=>{
  const p=demo();
  p.profile.types=['biometric'];
  Object.assign(p.screening.criteria.sensitive,{source:'Document A',scopeReview:true});
  p.fields.F13.choices=['F13-06'];
  const copy=validateBackup(serializeBackup([p],schema),schema).projects[0];
  const before=structuredClone(copy);
  assert.equal(complete(copy,'F09'),false);
  assert.equal(guidanceFor(copy).kind,'unclear');
  assert.ok(screenIssues(copy).some(x=>x.guideField==='F13'));
  assert.doesNotMatch(exportMarkdown(copy,schema,'brief'),/DPIA nie je potrebná/);
  assert.deepEqual(copy,before);
});

test('Follow-ups do not need an existing main answer to trigger review',()=>{
  for (const [field,key,select] of [
    ['F13','sensitive',p=>p.fields.F13.choices=['F13-06']],
    ['F27','sensitive',p=>p.guide.cues={special:'yes'}],
    ['F27','sensitive',p=>p.guide.cues={criminal:'yes'}],
    ['F27','sensitive',p=>p.fields.F27.choices=['F27-03']],
    ['F18','vulnerable',p=>p.fields.F18.choices=['F18-04']],
    ['F33','decision',p=>p.guide.cues={automated:'yes',effect:'yes'}],
    ['F33','decision',p=>p.fields.F33.choices=['F33-01','F33-02']]
  ]) {
    const p=demo(),watch=watchAdaptive(p);
    select(p);
    watch();
    assert.equal(p.screening.recheck,true,field);
    assert.equal(screenIssues(p).find(x=>x.scopeKey===key).guideField,field);
    assert.equal(guidanceFor(p).kind,'unclear');
    p.screening.countries[0].required='yes';
    assert.equal(guidanceFor(p).kind,'required');
    assert.equal(complete(p,'F09'),false);
  }
});

test('A conflicting answer cannot silently exclude a linked Article 35 case',()=>{
  const p=demo(),s=p.screening;
  s.criteria.scale.answer='yes';
  delete s.zeroReviewed;
  Object.assign(s.legal.b,{answer:'',reason:''});
  confirmCases(s,['b'],p);
  assert.equal(s.shared.b,'sensitive');
  assert.equal(effectiveScreening(s,'sk',p).legal.b.answer,'no');
  p.guide.signals={F13:'yes'};
  const before=structuredClone(p);
  assert.equal(effectiveScreening(s,'sk',p).legal.b.answer,'');
  assert.ok(screenIssues(p).some(x=>x.step===3));
  assert.doesNotMatch(screenPrompts(p).v2,/Potvrdené podľa skoršej odpovede/);
  assert.deepEqual(p,before);
  delete s.shared;
  assert.equal(offerCases(s,p).b,undefined);
  confirmCases(s,['b'],p);
  assert.equal(s.shared,undefined);
});

test('No assumptions based on text, a single effect, the frequency of processing or an excluded field',()=>{
  const p=demo(),watch=watchAdaptive(p);
  p.fields.F13.text='Medical certificate mentioned in an example only';
  p.guide.signals={F13:'no'};
  p.fields.F17.choices=['F17-09'];
  p.fields.F27.choices=['F27-03'];
  p.fields.F27.status='na';
  p.guide.cues={effect:'yes',automated:'no'};
  watch();
  assert.equal(p.screening.recheck,undefined);
  assert.deepEqual(screenIssues(p),[]);
  assert.equal(guidanceFor(p).kind,'none');
});
