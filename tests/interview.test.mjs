import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLanguages} from '../assets/i18n.js';
import {registerEditions} from '../assets/editions.js';
import {complete} from '../assets/guide.js';
import {screenIssues} from '../assets/screening.js';
import {validateBackup, serializeBackup, checkProject, exportMarkdown} from '../assets/model.js';
import {parseInterview,createInterviewProject,MAX_INTERVIEW_BYTES} from '../assets/interview.js';

const read = file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const schemas=registerEditions(JSON.parse(read('data/schema.json')),JSON.parse(read('data/schema.en.json')));
const item=(to=['F14'],extra={})=>({kind:'user',to,text:'Explain the bill',source:'Reply 1',...extra});
const interview=(...items)=>({format:'agentdpia-interview',version:1,lang:'en',name:'Request',items});
const parse=value=>parseInterview(JSON.stringify(value),schemas.en,'en');
const build=value=>createInterviewProject(value,schemas.en,'en');
const invalid=(...items)=>{
  assert.throws(()=>parse(interview(...items)));
  assert.throws(()=>build(interview(...items)));
};
test.afterEach(()=>setLanguages('sk'));

for (const lang of ['sk','en']) test('Interview sample '+lang+' survives a native round trip in both editions',()=>{
  setLanguages(lang);
  const schema=schemas[lang];
  const raw=read('ai/example-'+lang+'.json');
  const data=parseInterview(raw,schema,lang);
  const p=createInterviewProject(data,schema,lang);
  assert.deepEqual(data,JSON.parse(raw));
  assert.equal(p.name,data.name);
  assert.equal(p.fields.F01.text,p.screening.controller);
  assert.ok(p.screening.countries.length);
  assert.ok(p.fields.F14.text && p.fields.F19.text);
  assert.ok(p.fields.F09.refs.includes('S.controller'));
  assert.ok(p.guide.tasks.length && p.guide.tasks.every(t=>!t.done && !t.reply));
  assert.ok(p.risks.length && p.risks.every(r=>r.harm && r.refs && r.title && !r.legalHigh && !r.residualLevel));
  assert.ok(p.controls.length && p.controls.every(c=>c.description && c.refs && c.title && !c.validation && !c.state));
  assert.ok(p.guide.links.length);
  assert.equal(p.screenOnly,undefined);
  assert.equal(p.screening.outcome,'');
  assert.equal(p.screening.reason,'');
  assert.ok(screenIssues(p).length);
  assert.ok(Object.values(p.fields).every(a=>a.status==='' || a.status==='working'));
  assert.ok(Object.keys(p.fields).every(id=>!complete(p,id)));
  assert.ok(Object.values(p.gates).every(g=>!g.result));
  assert.ok(Object.values(p.decision).every(v=>!v));
  assert.deepEqual(p.evidence,[]);
  const backup=serializeBackup([p],schema);
  for (const other of Object.values(schemas)) {
    assert.deepEqual(validateBackup(backup,other).projects[0],p);
    assert.ok(checkProject(p,other).length);
    assert.ok(exportMarkdown(p,other,'dpia').includes('Kniha 42'));
  }
  assert.throws(()=>parseInterview(backup,schema,lang));
  assert.throws(()=>validateBackup(raw,schema));
});

test('User notes, proposals, source documents and questions retain different meanings',()=>{
  const input=interview(
    item(['F14','F19','S.operation'],{text:'  First answer  '}),
    item(['F19','S.scale'],{kind:'document',text:'Forecast 300 cases',source:'Design note §2'}),
    item(['F19','S.scale'],{kind:'proposal',text:'Set a limit',source:'Limit exposure'}),
    item(['F09'],{text:'Need to check local rules'}),
    item(['F25'],{kind:'assumption',text:'Contract?',source:'A guess'}),
    item(['F23'],{kind:'question',text:'Does memory persist?',owner:' IT '}),
    item(['F57'],{kind:'proposal',text:'Pending legal review'}),
    item(['S.country'],{text:'Sweden'}),
    item(['S.country'],{text:'France'})
  );
  const original=structuredClone(input);
  const p=build(input);
  assert.deepEqual(input,original);
  assert.equal(p.fields.F14.text,'First answer');
  assert.equal(p.fields.F19.text,'First answer\n\nForecast 300 cases\n\nAI proposal · Set a limit');
  assert.equal(p.fields.F09.text,'Need to check local rules');
  assert.match(p.fields.F19.refs,/Document reference · Design note §2/);
  assert.equal(p.screening.criteria.scale.answer,'open');
  assert.match(p.screening.criteria.scale.reason,/Forecast 300 cases[\s\S]*AI proposal/);
  assert.match(p.screening.criteria.scale.source,/Design note §2[\s\S]*Limit exposure/);
  assert.deepEqual(p.screening.countries.map(c=>c.country),['Sweden','France']);
  assert.ok(p.screening.countries.every(c=>!c.required && !c.excluded && !c.date && !c.source));
  assert.equal(p.fields.F25.text,'');
  assert.equal(p.fields.F23.text,'');
  assert.equal(p.guide.tasks[1].owner,'IT');
  assert.equal(p.guide.tasks[1].field,'F23');
  assert.match(p.guide.tasks[0].question,/assumption[\s\S]*Contract\?[\s\S]*A guess/);
  assert.equal(p.fields.F57.status,'working');
  assert.equal(p.decision.state,'');
});

test('Review changes are locally attributed without altering the source anchor or the interview',()=>{
  const data=interview(item(['F14']),item(['F19','S.scale'],{source:'Z'.repeat(240)}),
    item(['F49'],{kind:'question'}),item(['R13'],{kind:'proposal'}),item(['C08'],{kind:'proposal'}));
  const copy=structuredClone(data);
  const edited=new Set([1,2,3,4]);
  const p=createInterviewProject(data,schemas.en,'sk',edited);
  assert.deepEqual(data,copy);
  assert.match(p.fields.F14.refs,/Reported by user/);
  assert.doesNotMatch(p.fields.F14.refs,/edited during review/);
  assert.ok(p.fields.F19.refs.includes(data.items[1].source));
  for(const field of [p.fields.F19.refs,p.screening.criteria.scale.source,p.guide.tasks[0].question,
    p.risks[0].refs,p.controls[0].refs]) assert.match(field,/ · edited during review$/);
  data.lang='sk';
  const sk=createInterviewProject(data,schemas.sk,'en',edited);
  assert.match(sk.guide.tasks[0].question,/ · upravené pri kontrole$/);
});

test('Controls can precede risk proposals. Re-import creates unrelated local IDs',()=>{
  const propose=(id,extra)=>item([id],{kind:'proposal',...extra});
  const data=interview(propose('C08',{risks:['R13','R12']}),propose('R12'),propose('R13'));
  const p=build(parse(data)), q=build(data);
  assert.notEqual(q.id,p.id);
  assert.notEqual(q.risks[0].id,p.risks[0].id);
  assert.notEqual(q.controls[0].id,p.controls[0].id);
  assert.deepEqual(p.guide.links,[1,0].map(i=>({from:p.risks[i].id,to:p.controls[0].id})));
  assert.equal(p.dispositions.R13.status,'');
  const draft=parse(data);
  draft.items.pop();
  assert.throws(()=>build(draft),/R13/);
  draft.items[0].risks=['R12'];
  assert.equal(build(draft).guide.links.length,1);
  draft.items[1].source='  ';
  assert.throws(()=>build(draft),/source/);
});

test('Only the interview contract can enter review or the native model',()=>{
  const valid=interview(item());
  for(const override of [{lang:'de'},{format:'agentdpia-app'},{version:'1'},{version:2},{id:'p_override'},
    {items:[]},{items:[null]},{items:new Array(201).fill(item())},{decision:{}},{name:'N'.repeat(141)}]) {
    assert.throws(()=>parse({...valid,...override}));
    assert.throws(()=>build({...valid,...override}));
  }
  for(const to of [[],['F00'],['F58'],['R25'],['C27'],['F14','F14'],['S.outcome'],['S.__proto__'],['constructor'],
    ['F01','F02','F03','F04','F05','F06'],['F01',3],['S.controller','S.country']]) invalid(item(to));
  for (const extra of [{kind:'approved'},{owner:'IT'},{kind:'assumption',owner:'IT'},{kind:'question',owner:' '},
    {source:''},{source:'a'.repeat(241)},{text:'b'.repeat(1501)},{status:'answered'},{verified:true},
    {risks:['R13']},{kind:'proposal',validation:'pass'}]) invalid(item(['F01'],extra));
  invalid(item(['R12']));
  invalid(item(['C02']));
  invalid(item(['S.sector'],{kind:'proposal'}));
  invalid(item(['S.scale'],{kind:'question'}));
  invalid(item(['F01','F02'],{kind:'assumption'}));
  invalid(item(['R13','F11'],{kind:'proposal'}));
  invalid(item(['C08'],{kind:'proposal',risks:[]}));
  invalid(item(['C08'],{kind:'proposal',risks:['R12','R12']}),item(['R12'],{kind:'proposal'}));
  for (const id of ['S.country','S.operation','S.controller','S.sector','R12','C02']) {
    const row=item([id],{kind:id.startsWith('S.')?'user':'proposal'});
    invalid(row,row);
  }
  invalid(item(['S.country'],{text:'Slovensko'}),item(['S.country'],{text:' SLOVENSKO '}));
  invalid(...Array.from({length:31},(_,i)=>item(['S.country'],{text:'Country '+i})));
});

test('Duplicate keys, malformed JSON, forbidden text and deep payloads fail without echoing private text',()=>{
  const raw=JSON.stringify(interview(item()));
  for (const text of [
    raw.replace('"version":1','"version":2,"version":1'),
    raw.replace('"kind"','"ki\\u006ed":"document","kind"'),
    raw.replace('"kind"','"__proto__":{},"kind"'),
    raw.replace('"name"','"constructor":{},"name"'),
    '['.repeat(5000)+']'.repeat(5000), 'null','',null
  ]) assert.throws(()=>parseInterview(text,schemas.sk));
  for(const char of ['\u0000','\u0085','\u200B','\u202E','\u2067','\uFEFF','\uD800','\u2029']) invalid(item(['F14'],{text:char+'note'}));
  for (const [locale,pattern] of [['sk',/Skontrolujte/],['en',/Check/]]) {
    assert.throws(()=>parseInterview('{"private identifier"',schemas[locale],locale),
      e=>pattern.test(e.message) && !e.message.includes('private identifier'));
  }
  const odd='Escapes { [ ] }, "\\\\", "kind":false, <b>name</b>\nsecond line';
  const p=build(parse(interview(item(['F14'],{text:odd}))));
  assert.equal(p.fields.F14.text,odd);
  assert.ok(!exportMarkdown(p,schemas.en,'dpia').includes('<b>name</b>'));
});

test('UTF-8 byte limit and native per-field aggregate bounds apply before any import',()=>{
  const raw=JSON.stringify(interview(item()));
  assert.doesNotThrow(()=>parseInterview(raw.padEnd(MAX_INTERVIEW_BYTES),schemas.en));
  assert.throws(()=>parseInterview(raw.padEnd(MAX_INTERVIEW_BYTES+1),schemas.en));
  const oversized=interview(...Array.from({length:200},(_,i)=>item(['F'+String(i%56+1).padStart(2,'0')],{text:'€'.repeat(900)})));
  assert.ok(JSON.stringify(oversized).length < MAX_INTERVIEW_BYTES);
  assert.throws(()=>parse(oversized),/512 KiB/);
  assert.throws(()=>build(oversized),/512 KiB/);
  for(const to of [['F14'],['S.scale']]) invalid(...new Array(20).fill(item(to,{text:'x'.repeat(1500)})));
  assert.doesNotThrow(()=>build(interview(...new Array(200).fill(item(['F14'],{kind:'question'})))));
});
test('Interview length checks allow astral characters within the native name limit',()=>{
  const draft=interview(item(['F14']));
  draft.name='a'.repeat(139)+'🧾';
  assert.equal(parseInterview(JSON.stringify(draft),schemas.en).name,draft.name);
  draft.name='🧾'.repeat(101);
  assert.throws(()=>parseInterview(JSON.stringify(draft),schemas.en));
});
