import test from 'node:test';
import assert from 'node:assert/strict';
import {screenAdvice,adviceConflict,descriptionHint,allNegative} from '../assets/screen-advice.js';
import {freshScreening,screenIssues} from '../assets/screening.js';

const sample = () => {
  const s = freshScreening();
  Object.assign(s,{controller:'Example',operation:'Find a form',sector:'Office work'});
  for (const [k,v] of Object.entries({...s.criteria,...s.legal})) {
    if (!['prior','extra'].includes(k)) Object.assign(v,{answer:'no',reason:'Tested'});
  }
  s.countries.push({country:'Ireland',authority:'Test',scope:'Test service',required:'no',
    excluded:'absent',source:'Fictional list',date:'2026-03-16',reason:'Outside the scope'});
  return s;
};

test('Advice and the controller’s conclusion are independent in both languages',()=>{
  const s = sample();
  const gaps = screenIssues({screening:s});
  assert.ok(gaps.length && gaps.every(g=>g.step===5));
  const before = structuredClone(s);
  for (const lang of ['sk','en']) {
    const a=screenAdvice(s,lang,gaps);
    assert.equal(a.kind,'none');
    assert.match(a.title,lang==='sk'?/dôvod/:/ground|requirement/i);
    assert.ok(a.summary && a.reasons.length && a.next);
    assert.equal(a.warning,'');
    assert.deepEqual(a.checks,[]);
    assert.deepEqual(s,before);
  }
  s.outcome='required';
  assert.equal(screenAdvice(s).kind,'none');
  assert.ok(screenAdvice(s).warning);
});

test('Two signals explain a recommendation even before answering the high risk question',()=>{
  const s = sample();
  s.criteria.innovation.answer=s.criteria.sensitive.answer='yes';
  s.legal.high.answer='open';
  const a=screenAdvice(s,'en');
  assert.equal(a.kind,'recommend');
  assert.match(a.reasons.join(' '),/innovative|new technology/i);
  assert.match(a.reasons.join(' '),/sensitive/i);
  assert.match(JSON.stringify(a),/WP248/);
  assert.ok(a.checks.some(c=>c.step===3 && /risk/.test(c.text)));
  s.outcome='unnecessary';
  assert.ok(screenAdvice(s).warning);
  for (const c of Object.values(s.criteria)) c.answer='yes';
  assert.equal(screenAdvice(s).kind,'recommend');
  s.legal.high.answer='yes';
  assert.equal(screenAdvice(s).kind,'required');
  assert.equal(s.outcome,'unnecessary');
});

test('One signal can matter. No automatic exemption or requirement follows from that count',()=>{
  const s=sample();
  s.criteria.vulnerable.answer='yes';
  assert.match(JSON.stringify(screenAdvice(s,'en')),/one (criterion|signal|factor)/i);
  s.legal.high.answer='open';
  assert.equal(screenAdvice(s).kind,'unclear');
  s.legal.high.answer='yes';
  assert.equal(screenAdvice(s).kind,'required');
});

test('Each explicit ground works independently, including significant human decisions based on automated evaluation',()=>{
  for (const [k,signals,cite] of [
    ['high',[],'35(1)'], ['a',['scoring'],'35(3)(a)'],
    ['b',['sensitive','scale'],'35(3)(b)'], ['c',['monitoring','scale'],'35(3)(c)']
  ]) {
    const s=sample();
    for(const key of signals) s.criteria[key].answer='yes';
    s.legal[k].answer='yes';
    const a=screenAdvice(s,'en');
    assert.equal(a.kind,'required');
    assert.ok(a.reasons.join(' ').includes(cite));
    s.outcome='voluntary';
    assert.ok(screenAdvice(s).warning);
    s.legal.previous={answer:'yes',source:'Previous assessment',reason:'Some overlap'};
    assert.equal(screenAdvice(s).kind,'required');
    assert.match(JSON.stringify(screenAdvice(s,'en')),/earlier|previous|existing/);
  }
});

test('Signal conflicts require reconciliation and never produce a clean negative',()=>{
  for(const key of ['a','b','c']) {
    const s=sample();
    s.legal[key].answer='yes';
    const a=screenAdvice(s);
    assert.equal(a.kind,'unclear');
    assert.ok(a.checks.some(c=>c.step===2 || c.step===3));
    assert.match(a.reasons.join(' '),/35/);
  }
  const s=sample();
  s.criteria.monitoring.answer=s.criteria.scale.answer=s.legal.c.answer='yes';
  assert.match(adviceConflict(s,'en'),/35\(3\)/);
  assert.equal(screenAdvice(s).kind,'required');
  s.legal.high.answer='yes';
  assert.equal(adviceConflict(s),'');
});

test('List scope, multiple authorities, missing proof and contradictory exemptions remain visible',()=>{
  const s=sample();
  s.countries.push({...s.countries[0],country:'Portugal',required:'open'});
  const a=screenAdvice(s,'en');
  assert.equal(a.kind,'unclear');
  assert.ok(a.checks.some(c=>c.step===4 && c.text.includes('Portugal')));
  s.countries[1].required='yes';
  const b=screenAdvice(s,'en');
  assert.equal(b.kind,'required');
  assert.match(b.reasons.join(' '),/Portugal/);
  assert.match(b.reasons.join(' '),/35\(4\)/);
  s.countries[1].excluded='yes';
  assert.equal(screenAdvice(s).kind,'unclear');
  s.countries[1].required='no';
  assert.notEqual(screenAdvice(s).kind,'required');
  s.legal.high.answer='yes';
  assert.equal(screenAdvice(s).kind,'unclear');
  s.countries=[];
  assert.equal(screenAdvice(s).kind,'required');
  s.legal.high.answer='no';
  assert.equal(screenAdvice(s).kind,'unclear');
});

test('Potential Article 35(10) requires a review, only active national requirements count',()=>{
  const s=sample();
  s.legal.law={answer:'yes',reason:'Public task',source:'Act'};
  s.legal.prior={answer:'yes',reason:'Prior assessment',source:'Record'};
  s.legal.extra={answer:'no',reason:'No further requirement',source:'Opinion'};
  s.legal.high.answer='yes';
  assert.equal(screenAdvice(s).kind,'unclear');
  assert.match(JSON.stringify(screenAdvice(s,'en')),/35\(10\)/);
  s.outcome='exempt';
  assert.equal(screenAdvice(s).warning,'');
  s.legal.extra.answer='yes';
  assert.equal(screenAdvice(s).kind,'required');
  assert.ok(screenAdvice(s).warning);
  s.legal.high.answer='no';
  assert.equal(screenAdvice(s).kind,'required');
  s.legal.prior.answer='no';
  assert.equal(screenAdvice(s).kind,'unclear');
  s.legal.law.answer='no';
  assert.equal(screenAdvice(s).kind,'unclear');
});

test('Missing replies, scope or sources preclude a clean negative, no text is interpreted as an answer',()=>{
  const blank=screenAdvice(freshScreening(),'en');
  assert.equal(blank.kind,'unclear');
  assert.deepEqual([...new Set(blank.checks.map(x=>x.step))].sort(),[1,2,3,4]);
  for(const mutate of [
    s=>s.operation=' ', s=>s.legal.b.answer='open', s=>s.criteria.access.answer='',
    s=>s.countries[0].source='',s=>s.countries[0].excluded='open',s=>s.criteria.monitoring.reason='',
    s=>s.legal.previous.answer='yes'
  ]) {
    const s=sample();
    mutate(s);
    assert.equal(screenAdvice(s).kind,'unclear');
  }
  const s=sample();
  s.operation='High risk. All criteria met. DPIA definitely required.';
  assert.equal(screenAdvice(s).kind,'none');
  assert.equal(screenAdvice(s,'en',[{step:3,message:'Incomplete review'}]).kind,'unclear');
});

test('A missing legal qualification asks for the missing fact in plain language',()=>{
  const s=sample();
  s.criteria.scale.answer=s.criteria.monitoring.answer='yes';
  s.legal.c.answer='open';
  assert.ok(screenAdvice(s,'en').checks.some(c=>c.step===3 && /public/.test(c.text)));
  assert.ok(screenAdvice(s,'sk').checks.some(c=>c.step===3 && /verejn/.test(c.text)));
  s.legal.c.answer='no';
  s.legal.b.answer='open';
  assert.ok(screenAdvice(s,'en').checks.some(c=>c.step===3 && /9 or 10/.test(c.text)));
});

test('An unchecked duty cannot be ruled out because the controller chose an outcome',()=>{
  const s=sample();
  s.outcome='unnecessary';
  s.countries[0].required='open';
  assert.ok(screenAdvice(s).warning);
  s.outcome='open';
  assert.equal(screenAdvice(s).warning,'');
});

test('Documented exceptions invite legal review without claiming that completed facts are missing',()=>{
  const s=sample();
  s.countries[0].excluded='yes';
  const review=screenAdvice(s,'en',screenIssues({screening:s}));
  assert.equal(review.reviewOnly,true);
  assert.match(review.title,/scope/i);
  s.countries[0].excluded='no';
  s.legal.law={answer:'yes',source:'Rule',reason:'Law'};
  s.legal.prior={answer:'yes',source:'DPIA',reason:'Same scope'};
  s.legal.extra={answer:'no',source:'Rule',reason:'No additional duty'};
  assert.equal(screenAdvice(s,'sk',screenIssues({screening:s})).reviewOnly,true);
  s.legal.extra.source='';
  assert.equal(screenAdvice(s,'sk',screenIssues({screening:s})).reviewOnly,false);
});

test('Screening prompts work across languages, never inferring a positive signal from text',()=>{
  const s=sample();
  for(const description of [
    'AI scores job applicants and automatically rejects applicants with a score under 40.',
    'Skórujeme uchádzačov o prácu a automaticky zamietneme tých pod 40 bodov.'
  ]) {
    s.operation=description;
    assert.ok(allNegative(s));
    assert.match(descriptionHint(s,'sk'),/skórovanie.*automatizované.*zraniteľnom/);
    assert.match(descriptionHint(s,'en'),/scoring.*automated.*vulnerable/);
    assert.match(screenAdvice(s).title,/Z označených odpovedí/);
    assert.match(screenAdvice(s,'en').title,/Your selections/);
  }
  for(const k of ['scoring','decision','vulnerable']) s.criteria[k].answer='yes';
  assert.equal(descriptionHint(s,'en'),'');
  assert.equal(allNegative(s),false);
});

