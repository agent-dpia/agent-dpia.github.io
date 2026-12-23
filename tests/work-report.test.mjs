import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createRisk,createControl,exportMarkdown,uid,serializeBackup,validateBackup} from '../assets/model.js';
import {newGuide,complete} from '../assets/guide.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages,calendarDate,tr} from '../assets/i18n.js';
import {renderMarkdown} from '../assets/markdown.js';
import {initReuse} from '../assets/reuse.js';
import {freshScreening} from '../assets/screening.js';
import {adaptiveItem} from '../assets/adaptive.js';
import {worklist} from '../assets/worklist.js';
import {cite,linkTask,watchAdaptive} from '../assets/adaptive-state.js';

const read=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk,en}=registerEditions(read('schema.json'), read('schema.en.json'));
const fixture=()=>Object.assign(createProject(sk,'Courier'),{guide:newGuide()});
const report=(p,mode)=>exportMarkdown(p,sk,mode);
const languages=['sk','en'];
const use=lang=>setLanguages(lang==='sk'?'en':'sk',lang);
const copy=p=>validateBackup(serializeBackup([p],sk),sk).projects[0];
const occurrences=(text,part)=>text.split(part).length-1;
test.afterEach(()=>setLanguages('sk'));

test('Brief and plan match the review, with one cross-cutting request in every output',()=>{
  const p=fixture();
  const task={id:uid('t'),field:'F20',question:'Confirm regional support and backup retention.',owner:'IT',due:'',reply:'',done:false};
  p.guide.tasks.push(task);
  for (const id of ['F28','F35']) linkTask(p,id,task);
  for (const title of ['Account check','Archive check'])
    p.controls.push(Object.assign(createControl('C08'),{title,validation:'notdone',state:'planned'}));
  const before=structuredClone(p);
  for (const lang of languages) {
    use(lang);
    const groups=worklist(p,lang);
    for (const mode of ['brief','summary','plan','dpia','audit','full','all']) {
      const doc=report(p,mode);
      assert.equal(occurrences(doc,task.question),1,mode);
      if (mode==='plan'||mode==='brief') for (const group of groups)
        assert.ok(doc.includes(group.label+' · '+group.items.length),mode+group.kind);
      if (mode==='plan') {
        assert.ok(doc.includes('1.2, 2.2.a, 2.3.c'));
        for(const group of groups.filter(g=>g.kind==='review'||g.kind==='info'))
          for(const row of group.items) assert.ok(doc.includes(row.title),row.title);
      }
    }
  }
  assert.deepEqual(p,before);
});

test('A cross-reference retains history and scope after a source edit without reporting the old excerpt as current',()=>{
  const p=fixture(),changed=watchAdaptive(p);
  const text='The support adviser sends all replies.';
  p.fields.F19.text=text;
  changed();
  const {key,source,value}=adaptiveItem(p,'F16','en').facts.find(f=>f.source==='F19');
  const ref={key,source,value,start:0,covers:[],whole:true,lang:'en',scope:'Pilot 42 [open](https://bad.invalid) <img>',at:'2027-01-19T13:00:00.000Z',changed:false};
  cite(p,'F16',ref);
  changed();
  assert.equal(complete(p,'F16'),false);
  for (const lang of languages) {
    use(lang);
    const doc=report(p,'dpia');
    assert.equal(occurrences(doc,text),1);
    assert.ok(doc.includes(lang==='en'?'Linked detail':'Prepojený údaj'));
    assert.ok(doc.includes('Pilot 42'));
    assert.doesNotMatch(renderMarkdown(doc),/<img|href="https:\/\/bad\.invalid/);
  }
  p.fields.F19.text='The system sends replies directly.';
  changed();
  const restored=copy(p);
  for (const lang of languages) {
    use(lang);
    const doc=report(restored,'dpia'), audit=report(restored,'audit');
    assert.ok(doc.includes(lang==='en'?'Link awaiting reassessment':'Prepojenie na nové posúdenie'));
    assert.ok(!doc.includes(text));
    for (const entry of [text,'Pilot 42',ref.at,lang==='en'?'Detail linked':'Prepojenie údaja'])
      assert.ok(audit.includes(entry),entry);
    assert.doesNotMatch(renderMarkdown(audit),/<img|href="https:\/\/bad\.invalid/);
  }
});

test('Verification plans stay separate from implementation, observed results and evidence for each control',()=>{
  const p=fixture();
  const risk=Object.assign(createRisk('R13'),{owner:'Risk lead'});
  const c=Object.assign(createControl('C08'),{title:'Account check',owner:'Engineer A',deadline:'2027-02-13',
    state:'planned',validation:'notdone',verifier:'Reviewer B',criterion:'Reject wrong accounts'});
  const other=Object.assign(createControl('C08'),{title:'Support isolation',owner:'Lead C',
    deadline:'2027-05-01',verifier:'Reviewer D',criterion:'Approved access only',validation:'notdone',state:'planned'});
  p.risks.push(risk);
  p.controls.push(c,other);
  p.decision.actor='Executive E';
  const reuse=initReuse(p);
  reuse.values={analyst:'Coordinator F',revision:'Assessment 07'};
  reuse.plans[c.id]={due:'2027-02-20',proof:'Expected PDF from staging'};
  assert.equal(adaptiveItem(p,'F49').ready,false);
  reuse.plans[other.id]={due:'2027-05-14',proof:'Expected access log'};
  assert.equal(adaptiveItem(p,'F49').ready,true);
  assert.equal(complete(p,'F49'),false);
  p.fields.F07.status='answered';
  assert.ok(complete(p,'F07'));
  const restored=copy(p);
  const before=structuredClone(restored);
  for(const lang of languages) {
    use(lang);
    const schema=lang==='en'?en:sk;
    const dpia=report(restored,'dpia');
    assert.deepEqual(dpia.match(/^#{2,4} .+$/gm),schema.nodes.map(n=>'#'.repeat(n.level)+' '+n.title));
    const roles=dpia.split('## 1.')[0];
    for(const name of ['Risk lead','Coordinator F','Engineer A','Reviewer B','Lead C','Reviewer D','Executive E'])
      assert.ok(roles.includes(name),name);
    for(const mode of ['dpia','plan','audit']) {
      const doc=report(restored,mode);
      for (const plan of Object.values(reuse.plans)) {
        assert.equal(occurrences(doc,plan.proof),1,mode);
        assert.ok(doc.includes(mode==='plan'?calendarDate(plan.due,tr):plan.due));
      }
      assert.doesNotMatch(doc,/Observed result · Expected|Výsledok · Expected/);
    }
    const plan=report(restored,'plan');
    const first=plan.split('## Engineer A')[1].split('## ')[0];
    assert.ok(first.includes(calendarDate(c.deadline,tr)) && first.includes(c.verifier) && first.includes(reuse.plans[c.id].proof));
    assert.ok(!first.includes(other.verifier) && !first.includes(reuse.plans[other.id].proof));
  }
  assert.deepEqual(restored,before);
  assert.equal(restored.controls[0].validation,'notdone');
});

test('Coverage checked by the reviewer follows the selected excerpt, excluded details stay in the audit',()=>{
  const p=fixture();
  p.screening=freshScreening();
  const value='45 people based on the January register';
  Object.assign(p.screening.criteria.scale,{answer:'no',reason:'At most '+value+'.'});
  const fact=adaptiveItem(p,'F17','en').facts.find(f=>f.key==='screening:scale');
  const scope='Trial group Alfa';
  cite(p,'F17',{key:fact.key,source:fact.source,value,start:fact.value.indexOf(value),
    covers:['people'],whole:false,lang:'en',scope,at:'2027-01-19T13:00:00.000Z',changed:false});
  const values=p.guide.reuse.values;
  values.duration='Seven-week pilot';
  assert.equal(adaptiveItem(p,'F17').ready,false);
  values.limits='Two concurrent sessions';
  const restored=copy(p);
  assert.equal(adaptiveItem(restored,'F17').ready,true);
  assert.equal(complete(restored,'F17'),false);
  for(const lang of languages) {
    use(lang);
    for (const mode of ['audit','dpia']) {
      const doc=report(restored,mode);
      for (const item of [value,scope,values.duration,values.limits,
        lang==='en'?'Estimated number of distinct people and source':'Odhad počtu rôznych ľudí a zdroj'])
        assert.ok(doc.includes(item),mode+item);
    }
  }
  Object.assign(restored.fields.F17,{status:'na',reason:'Removed this cohort.'});
  for(const lang of languages) {
    use(lang);
    const audit=report(restored,'audit');
    const dpia=report(restored,'dpia');
    assert.ok(audit.includes(lang==='en'?'Link retained with the exclusion':'Prepojenie pri vylúčenej položke'));
    for(const text of [scope,values.duration,values.limits]) {
      assert.ok(audit.includes(text));
      assert.ok(!dpia.includes(text));
    }
  }
});
