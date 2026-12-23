import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreening,exportMarkdown,serializeBackup,validateBackup} from '../assets/model.js';
import {changeScope} from '../assets/profile-editor.js';
import {types} from '../assets/profile.js';
import {setLanguages} from '../assets/i18n.js';
import {screenIssues,screenText,screenPrompts,guidanceFor} from '../assets/screening.js';
import {scopeHint,skListGuidance,canConfirmScope} from '../assets/screen-profile.js';
import {descriptionHint} from '../assets/screen-advice.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
test.afterEach(()=>setLanguages('sk'));
function demo(...types) {
  const p=createScreening(schema,'Example');
  p.profile={ai:'no',types,capabilities:[]};
  const s=p.screening;
  Object.assign(s,{controller:'Example',operation:'Reception',sector:'Services',outcome:'unnecessary',
    author:'Reviewer',date:'2026-12-23',dpo:'Review',owner:'Manager',review:'Annual',reason:'One office',zeroReviewed:true});
  for(const [key,row] of Object.entries({...s.criteria,...s.legal})){
    if(!['prior','extra'].includes(key))Object.assign(row,{answer:'no',reason:'One office open on weekdays'});
  }
  s.countries.push({country:'Ireland',authority:'Test',scope:'Test service',required:'no',
    excluded:'absent',source:'Fictional list',date:'2026-12-23',reason:'Outside the scope'});
  return p;
}
const pending=p=>screenIssues(p).filter(x=>x.scopeKey).map(x=>x.scopeKey);
const restore=p=>validateBackup(serializeBackup([p],schema),schema).projects[0];

test('Scope prompts distinguish possible conflicts from broad categories for all twelve types',()=>{
  const checks={
    camera:['monitoring'],staff:['monitoring','vulnerable'],gps:['monitoring'],hiring:['vulnerable'],
    health:['sensitive','vulnerable'],biometric:['sensitive'],marketing:['scoring','decision'],
    decision:['scoring','decision'],children:['vulnerable'],support:[],it:[],other:[]
  };
  assert.deepEqual(Object.keys(checks).sort(),Object.keys(types).sort());
  for(const lang of ['sk','en']) {
    setLanguages(lang);
    for(const [type,keys] of Object.entries(checks)){
      const p=demo(type),before=structuredClone(p);
      const advice=guidanceFor(p);
      assert.deepEqual(pending(p),keys,type);
      assert.equal(advice.kind,keys.length?'unclear':'none',type);
      assert.equal(advice.checks.length,keys.length);
      if(!keys.length) assert.ok(Object.keys(p.screening.criteria).some(k=>scopeHint(p,k,lang)),type);
      if(lang==='en') assert.doesNotMatch(JSON.stringify(advice),/[äčďĺľňôŕšťž]/iu);
      assert.deepEqual(p,before);
    }
    const p=demo('marketing','decision');
    p.profile.ai='yes';
    p.profile.capabilities=['score','recommend'];
    assert.deepEqual(pending(p),['scoring','decision']);
    p.profile.types=[];
    assert.deepEqual(pending(p),['scoring','decision']);
    p.profile.capabilities=['read'];
    assert.deepEqual(pending(p),[]);
  }
});

test('Fingerprint attendance remains open in the short record and full projections despite nine confirmed negatives',()=>{
  for(const lang of ['sk','en']){
    setLanguages(lang);
    const p=demo('biometric','staff'),s=p.screening;
    s.operation=lang==='en'?'Fingerprint attendance for 140 employees.':'Dochádzka cez odtlačok prsta pre 140 zamestnancov.';
    s.criteria.sensitive.reason=lang==='en'?'A fingerprint is not health data.':'Odtlačok nie je údaj o zdraví.';
    s.countries[0].country='Slovensko';
    const before=structuredClone(p);
    assert.deepEqual(pending(p),['monitoring','sensitive','vulnerable']);
    const pattern=lang==='en'?/Article 9 covers/:/Článok 9 GDPR zahŕňa/;
    const a=guidanceFor(p);
    assert.equal(a.kind,'unclear');
    assert.match(a.warning,lang==='en'?/scope/:/rozsahom/);
    assert.equal(descriptionHint(s,lang,a.checks),'');
    assert.equal(a.checks[0].scopeKey,'sensitive');
    const record=exportMarkdown(p,schema,'screening');
    for(const text of [record,screenText(p),screenPrompts(p).v7,JSON.stringify(a.checks)])assert.match(text,pattern);
    assert.doesNotMatch(record,/Záznam je vyplnený|Record complete|Z označených odpovedí nevyplýva|Your selections do not indicate/);
    assert.deepEqual(p,before);
    s.countries[0].required='yes';
    assert.equal(guidanceFor(p).kind,'required');
    assert.ok(guidanceFor(p).warning);
    assert.equal(pending(p).length,3);
    assert.equal(s.outcome,'unnecessary');
    assert.equal(restore(p).screening.criteria.sensitive.answer,'no');
  }
});

test('A specific confirmed negative needs separate evidence and is reconsidered on scope change',()=>{
  const p=demo('camera'),row=p.screening.criteria.monitoring;
  row.reason='A technician briefly checks the position during setup only.';
  assert.equal(canConfirmScope(row),false);
  for(const value of ['N/A','Internet','Nie',row.reason]){
    row.source=value;
    assert.equal(canConfirmScope(row),false);
  }
  row.source='Installation diagram, page 4';
  assert.deepEqual(pending(p),['monitoring']);
  assert.ok(canConfirmScope(row));
  row.scopeReview=true;
  const copy=restore(p);
  assert.deepEqual(copy.screening,p.screening);
  assert.deepEqual(screenIssues(copy),[]);
  assert.equal(guidanceFor(copy).kind,'none');
  for(const lang of ['sk','en']){
    setLanguages(lang);
    const md=exportMarkdown(copy,schema,'screening');
    assert.match(md,/Installation diagram/);
    assert.match(md,lang==='en'?/confirmed the negative answer/:/potvrdil zápornú odpoveď/);
  }
  changeScope(copy,{...copy.profile,types:['camera','staff']},'en');
  assert.deepEqual(pending(restore(copy)),['monitoring','vulnerable']);
  assert.equal(copy.screening.criteria.monitoring.source,row.source);
  assert.equal(copy.screening.zeroReviewed,undefined);
});

test('Scope review cannot bypass strict schema or bind a positive, incomplete or inapplicable answer',()=>{
  for(const patch of [
    p=>p.screening.criteria.sensitive.scopeReview='true',
    p=>p.screening.legal.high.scopeReview=true,
    p=>p.screening.criteria.sensitive.scopeReview=false,
    p=>p.screening.criteria.sensitive.source='',
    p=>p.screening.criteria.sensitive.reason='',
    p=>p.screening.criteria.sensitive.reviewReason='yes',
    p=>{delete p.screening.zeroReviewed;p.screening.criteria.sensitive.answer='yes'},
    p=>p.profile.types=['other']
  ]){
    const p=demo('biometric');
    Object.assign(p.screening.criteria.sensitive,{source:'Document A',scopeReview:true});
    patch(p);
    assert.throws(()=>restore(p));
  }
});

test('Bilingual word hints do not infer criteria or determine outcomes',()=>{
  const p=demo('other'),s=p.screening;
  const scenarios=[
    ['Kamery pri vstupe','CCTV at the entrance','monitoring'],
    ['GPS vozidiel','GPS vehicle tracking','monitoring'],
    ['Odtlačok prsta','Fingerprints','sensitive'],
    ['Rozpoznávanie tváre','Face recognition','sensitive'],
    ['Genetické testy','Genetic testing','sensitive'],
    ['Záznamy žiakov','Pupil records','vulnerable']
  ];
  for(const [sk,en,key] of scenarios)for(const text of [sk,en]){
    s.operation=text;
    assert.ok(descriptionHint(s,'sk'));
    assert.ok(descriptionHint(s,'en'));
    assert.equal(s.criteria[key].answer,'no');
    assert.equal(guidanceFor(p).kind,'none');
  }
});

test('Slovak list hints identify relevant entries and conditions in either interface language',()=>{
  const p=demo('camera','staff','health','gps','biometric','decision');
  p.screening.criteria.innovation.answer='yes';
  for(const lang of ['sk','en']){
    const text=skListGuidance(p,lang).join('\n');
    for(const id of [1,2,3,5,8,9,11,12])assert.ok(text.includes(id+' ·')||text.includes(id+' '));
    assert.match(text,lang==='en'?/unique identification in combination with at least one WP248 criterion/:/individuálnu identifikáciu a je splnené aspoň jedno kritérium WP248/);
    assert.equal(skListGuidance(demo('staff'),lang).length,1);
    assert.equal(skListGuidance(demo('other'),lang).length,0);
  }
});
