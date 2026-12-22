import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject, createRisk, createControl, exportMarkdown, uid} from '../assets/model.js';
import {newGuide, complete} from '../assets/guide.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {freshScreening} from '../assets/screening.js';

const read = file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk,en} = registerEditions(read('schema.json'), read('schema.en.json'));
const fixture = ()=>Object.assign(createProject(sk,'Courier'),{guide:newGuide()});
const original = p=>JSON.stringify(p);
test.afterEach(()=>setLanguages('sk'));

test('Guide notes survive the decision brief and plan without becoming assessed scenarios or a decision',()=>{
  const p = fixture();
  for (const [id,text] of Object.entries({F43:'Other account visible',F47:'Check two accounts',
    F49:'Review deletion',F57:'Keep pilot on hold'})) Object.assign(p.fields[id],{status:'working',text});
  p.fields.F57.choices=['F57-03'];
  const before=original(p);
  for (const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    for (const mode of ['brief','dpia','full','summary','plan']) {
      const md=exportMarkdown(p,sk,mode);
      for (const id of ['F43','F47','F49','F57']) assert.ok(md.includes(p.fields[id].text),lang+mode+id);
      assert.match(md,lang==='en'?/unconfirmed/:/čaká na potvrdenie/);
      assert.match(md,lang==='en'?/Guide selection/:/Voľba v sprievodcovi/);
      assert.doesNotMatch(md,/No risk scenarios|No safeguards recorded|No decision recorded|No specific tasks|Scenáre rizík zatiaľ chýbajú|Opatrenia zatiaľ chýbajú|Zatiaľ bez konkrétnych úloh|undefined/);
    }
  }
  assert.equal(original(p),before);
});

test('Main headings retain all edit targets. Questions follow the conclusion, grouped by topic with task details',()=>{
  const p=fixture();
  Object.assign(p.fields.F20,{status:'waiting',text:'Storage period pending'});
  Object.assign(p.fields.F01,{status:'working',text:'Store Ltd'});
  p.guide.signals={F20:'unsure',F01:'yes'};
  p.guide.tasks.push(
    {id:uid('t'),field:'F20',question:'Confirm storage',owner:'Procurement',due:'2027-01-03',reply:'',done:false},
    {id:uid('t'),field:'F19',question:'Check permissions',owner:'',due:'',reply:'',done:false},
    {id:uid('t'),field:'F19',question:'Closed 22',owner:'Legal',due:'',reply:'OK',done:true}
  );
  for (const [lang,schema] of [['en',en],['sk',sk]]) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    const english=lang==='en';
    const signal=english?'Could anyone outside the EEA access the data? – Unsure':'Môže k údajom pristupovať niekto mimo EHP? – Neviem';
    assert.ok(exportMarkdown(p,sk,'audit').includes(signal));
    for (const mode of ['dpia','full']) {
      const md=exportMarkdown(p,sk,mode);
      assert.ok(md.includes(signal));
      assert.deepEqual(md.match(/^#{2,4} .+$/gm),schema.nodes.map(n=>'#'.repeat(n.level)+' '+n.title));
      assert.equal(schema.nodes.flatMap(n=>n.fields).length,57);
      const header=(english?'Open questions before completing the assessment':'Doplniť pred uzavretím posúdenia')+
        ' · '+schema.fields.filter(f=>!complete(p,f.id)).length;
      assert.ok(md.indexOf(header)>md.indexOf(schema.nodes.at(-1).title));
      const checklist=md.slice(md.indexOf(header));
      assert.match(checklist,english?/Waiting for information/:/Čakáme na informáciu/);
      assert.match(checklist,english?/Ready for assessment/:/Pripravené na posúdenie/);
      assert.match(checklist,english?/Confirm storage · Procurement · 3 January 2027/:/Confirm storage · Procurement · 3\. januára 2027/);
      assert.match(checklist,english?/Check permissions · Owner not assigned · No due date set/:/Check permissions · Zodpovednosť neurčená · Termín neurčený/);
      assert.doesNotMatch(md,/Closed 22|\*\*Doplniť\*\*|undefined/);
    }
  }
});

test('Linked records carry the assessment, the advice and distinct qualifications without duplicating copies',()=>{
  setLanguages('en');
  const p=fixture();
  const risk=Object.assign(createRisk('R13'),{title:'Other account',cause:'Misrouted lookup',harm:'Address exposed',method:'Company scale',
    inherentReason:'Baseline review',residualReason:'Post test limits'});
  const control=Object.assign(createControl('C08'),{description:'Isolate accounts',owner:'Tech',deadline:'2027-02-13',method:'Trial protocol'});
  p.risks.push(risk);
  p.controls.push(control);
  p.guide.links.push({from:risk.id,to:control.id});
  p.fields.F51.text='DPO first advice';
  Object.assign(p.decision,{state:'conditional',scope:'Test only',dpo:'Agreed with advice'});
  p.fields.F57.text=p.decision.scope;
  p.fields.F43.text=risk.harm;
  p.fields.F47.text=control.description;
  for(const mode of ['brief','summary','dpia','full']) {
    const md=exportMarkdown(p,sk,mode);
    assert.ok(md.includes('Agreed with advice'));
    assert.doesNotMatch(md,/Controller response · Not recorded/);
    assert.equal(md.split('Test only').length,2);
  }
  p.fields.F52.text='Agreed with advice';
  p.decision.dpo='DPO advice · '+p.fields.F51.text+'\nController response · '+p.fields.F52.text;
  for(const mode of ['brief','summary','dpia','full']) {
    const md=exportMarkdown(p,sk,mode);
    for(const text of ['DPO first advice','Agreed with advice']) assert.equal(md.split(text).length,2,mode+text);
    if (mode!=='brief') for(const text of ['Baseline review','Post test limits','Address exposed','Isolate accounts'])
      assert.equal(md.split(text).length,2,mode+text);
  }
  p.decision.dpo+='\nOnly until June';
  assert.match(exportMarkdown(p,sk,'brief'),/Only until June/);
  assert.match(exportMarkdown(p,sk,'dpia'),/Trial protocol/);
});

test('Exact copies of the three screening paragraphs are printed once. Independent edits remain visible',()=>{
  const p=fixture();
  p.screening=freshScreening();
  const pieces=['Find parcel','Draft message','Account owner'];
  p.screening.operation=pieces.join('\n\n');
  ['F14','F19','F13'].forEach((id,index)=>p.fields[id].text=pieces[index]);
  for(const piece of pieces) assert.equal(exportMarkdown(p,sk,'dpia').split(piece).length,2);
  p.fields.F19.text='Send message';
  const md=exportMarkdown(p,sk,'dpia');
  assert.match(md,/Draft message/);
  assert.match(md,/Send message/);
});

test('Management sees topics and actions, while detailed outputs separate main steps from additional questions',()=>{
  const p=fixture();
  // Seven reasoned exclusions make the expected split independent of test records.
  for(const id of ['F01','F03','F13','F19','F32','F38','F41']) {
    Object.assign(p.fields[id],{status:'na',reason:'Excluded for this synthetic case'});
    assert.ok(complete(p,id),id);
  }
  for(const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    const brief=exportMarkdown(p,sk,'brief');
    assert.match(brief,lang==='en'?/Areas needing information · \d+/:/Oblasti na doplnenie · \d+/);
    assert.doesNotMatch(brief,/Open additional questions|Otvorené doplňujúce otázky/);
    for(const mode of ['dpia','full','plan']) {
      const md=exportMarkdown(p,sk,mode);
      assert.match(md,lang==='en'?/Open main steps · 9 of 16 · Open additional questions · 41/:
        /Otvorené hlavné kroky · 9 z 16 · Otvorené doplňujúce otázky · 41/);
      assert.doesNotMatch(md,/Open guide questions · 50|Otvorené otázky v sprievodcovi · 50/);
    }
  }
});

test('Run a planned trial before requesting a retest. Keep the method and criterion adjacent and unique',()=>{
  const p=fixture();
  const risk=Object.assign(createRisk('R13'),{title:'Other account'});
  const c=Object.assign(createControl('C08'),{title:'Isolation check',state:'planned',validation:'notdone',critical:'yes',
    owner:'IT',deadline:'2027-04-15',method:'Try two synthetic accounts',criterion:'Only own order is visible'});
  p.risks.push(risk);
  p.controls.push(c);
  p.guide.links.push({from:risk.id,to:c.id});
  for(const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    for(const mode of ['brief','plan']) {
      const md=exportMarkdown(p,sk,mode);
      assert.match(md,lang==='en'?/Run the planned test, record the result and attach evidence/:
        /Vykonajte plánovanú skúšku, zapíšte výsledok a priložte dôkaz/);
      assert.doesNotMatch(md,/Specify the next test|Doplňte ďalšiu skúšku/);
    }
    for(const mode of ['dpia','full','summary','plan']) {
      const md=exportMarkdown(p,sk,mode);
      for (const text of [c.method,c.criterion]) assert.equal(md.split(text).length,2,mode+text);
      assert.ok(md.indexOf(c.method)<md.indexOf(c.criterion));
    }
  }
  c.criterion=c.method;
  for(const mode of ['dpia','plan']) assert.equal(exportMarkdown(p,sk,mode).split(c.method).length,2);
  Object.assign(c,{validation:'fail',results:'Unexpected order exposed'});
  for(const mode of ['brief','plan']) {
    const md=exportMarkdown(p,sk,mode);
    assert.doesNotMatch(md,/Run the planned test/);
    assert.match(md,/Specify the retest method/);
  }
});
