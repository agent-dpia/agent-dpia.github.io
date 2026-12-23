import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,createRisk,exportMarkdown} from '../assets/model.js';
import {setLanguages,tr,calendarDate} from '../assets/i18n.js';
import {registerEditions} from '../assets/editions.js';
import {newGuide} from '../assets/guide.js';
import {initReuse} from '../assets/reuse.js';
import {referenceMethod} from '../assets/assessment.js';
import {freshScreening,guidanceFor} from '../assets/screening.js';

const read = name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk,en}=registerEditions(read('schema'),read('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function camera() {
  const p=Object.assign(createProject(sk,'North gate'),{
    profile:{ai:'no',types:['camera'],capabilities:[]},
    screening:freshScreening(),guide:newGuide()
  });
  p.screening.operation='Four cameras record the entrance.';
  p.screening.criteria.monitoring.answer='yes';
  p.screening.criteria.vulnerable.answer='yes';
  p.fields.F20.text='Local storage for seven days.';
  return p;
}

test('Every terminal heading contains evidence or a labelled gap. The screening description appears once.',()=>{
  const p=camera();
  for(const [lang,schema] of [['sk',sk],['en',en]]){
    setLanguages(lang==='sk'?'en':'sk',lang);
    for (const mode of ['full','dpia']) {
      const md=exportMarkdown(p,sk,mode);
      const headings=[...md.matchAll(/^#{2,4} .+$/gm)];
      assert.deepEqual(headings.map(m=>m[0]),schema.nodes.map(n=>'#'.repeat(n.level)+' '+n.title));
      for (const [i,node] of schema.nodes.entries()) {
        if(!node.fields.length)continue;
        const content=md.slice(headings[i].index+headings[i][0].length,headings[i+1]?.index).trim();
        assert.ok(content,node.id);
        if(node.id==='2.2.a')assert.ok(content.includes('1.2') && content.includes(lang==='sk'?'incident':'holiday'));
      }
      assert.equal(md.split(p.screening.operation).length,2);
      assert.ok(md.indexOf(p.screening.operation)<headings[0].index);
      assert.ok(md.includes(guidanceFor(p,tr).title));
      assert.doesNotMatch(md,/\bSYN-M1\b/);
    }
    assert.match(exportMarkdown(p,sk,'audit'),/SYN-M1/);
  }
});

test('All critical checks include an owner, schedule and expected evidence, separate from the launch and screening decisions.',()=>{
  const p=camera();
  const plans=initReuse(p).plans;
  for (let i=1;i<=5;i++) {
    const c=Object.assign(createControl(),{title:'Guard '+i,owner:'Team '+i,deadline:'2027-01-0'+i,
      state:'planned',critical:'yes',validation:i%2?'notdone':'fail'});
    p.controls.push(c);
    plans[c.id]={proof:'Record '+i,due:'2027-01-1'+i};
  }
  const snapshot=structuredClone(p);
  for(const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    const brief=exportMarkdown(p,sk,'brief');
    assert.ok(brief.includes(guidanceFor(p,tr).title));
    assert.ok(brief.includes(lang==='sk'?'Čaká na rozhodnutie':'Awaiting a decision'));
    assert.ok(brief.includes(lang==='sk'?'Rozhodnutie nie je zaznamenané':'No decision recorded'));
    for (const c of p.controls) {
      for(const field of [c.title,c.owner,calendarDate(c.deadline,tr),plans[c.id].proof,calendarDate(plans[c.id].due,tr)])
        assert.ok(brief.includes(field),field);
    }
  }
  assert.deepEqual(p,snapshot);
});

test('Local risk names lead the selection. The adapted example cites its own principles.',()=>{
  const p=camera();
  const risk=Object.assign(createRisk('R10'),{title:'Footpath by the gate',method:referenceMethod(sk),origin:'camera'});
  p.risks.push(risk);
  Object.assign(p.dispositions.R10,{status:'yes',reason:'The gate camera includes the public path.'});
  for(const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    const md=exportMarkdown(p,sk,'dpia');
    const part=md.slice(md.indexOf(lang==='sk'?'**Výber rizík**':'**Risk selection**'));
    assert.doesNotMatch(md,/SYN-M1/);
    assert.ok(md.includes(lang==='sk'?'Stupnica AgentDPIA':'AgentDPIA scale'));
    assert.ok(exportMarkdown(p,sk,'audit').includes(referenceMethod(sk)));
    assert.ok(part.includes('**'+risk.title+'**'));
    assert.ok(part.includes(lang==='sk'?'Autorská úprava':'Author adaptation'));
    assert.match(part,/EDPB 3\/2019.*#page=31\) (bod|para\.) 129/);
    assert.match(part,/04-register-zdrojov\.md#gdpr/);
    assert.doesNotMatch(part,/0[23]-katalog-/);
  }
});
