import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,validateBackup,serializeBackup,exportMarkdown,checkProject} from '../assets/model.js';
import {registerEditions} from '../assets/editions.js';
import {newGuide,fieldGap} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {interestLabels,interestGap,exceptionGap,legalWarnings,approvalMismatch} from '../assets/legal-review.js';
import {dpoConflict,dpoExcluded} from '../assets/dpo-status.js';

const schema=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(schema('schema'),schema('schema.en'));
const project=()=>Object.assign(createProject(sk,'North'),{guide:newGuide()});
test.afterEach(()=>setLanguages('sk'));
for(const lang of ['sk','en']) {
  test('Document a balancing exercise once, either in the answer or by a scoped reference · '+lang,()=>{
    setLanguages(lang);
    const p=project(), f=p.fields;
    Object.assign(f.F25,{choices:['F25-06'],status:'answered',text:'Stock protection'});
    Object.assign(f.F26,{status:'answered',text:'We want to protect our stock.'});
    assert.ok(interestGap(p,lang));
    assert.ok(fieldGap(p,'F26'));
    for(const start of [0,3]){
      const labels=interestLabels(lang).slice(start,start+3);
      f.F26.text=labels.slice(0,2).map(label=>label+' · Evidence').join('\n\n');
      assert.ok(interestGap(p,lang).includes(labels[2]));
      f.F26.text+='\n\n'+labels[2]+' · Outcome';
      assert.equal(interestGap(p,lang==='sk'?'en':'sk'),'');
      assert.ok(!legalWarnings(p,lang).some(item=>item.id==='F26'));
    }
    f.F26.status='na';
    assert.ok(interestGap(p,lang));
  });
  test('Significant decisions need a documented exception and safeguards, action approval is separate · '+lang,()=>{
    setLanguages(lang);
    const p=project();
    p.guide.signals={F19:'no'};
    p.guide.cues={effect:'yes',automated:'yes'};
    assert.ok(approvalMismatch(p));
    assert.ok(exceptionGap(p,lang));
    assert.equal(legalWarnings(p,lang).filter(w=>w.id==='F33').length,2);
    const a=p.guide.automation={basis:'none',conditions:'Record 414',distinction:'Human dispatch only'};
    assert.ok(exceptionGap(p,lang));
    a.basis='law';a.conditions='';
    assert.ok(fieldGap(p,'F33'));
    a.conditions='Protection record 414';
    assert.equal(exceptionGap(p,lang),'');
    assert.ok(!legalWarnings(p,lang).some(w=>w.id==='F33'));
    const copy=validateBackup(serializeBackup([p],sk),sk).projects[0];
    assert.deepEqual(copy.guide.automation,a);
    for(const mode of ['audit','dpia']){
      const output=exportMarkdown(copy,sk,mode);
      assert.match(output,/Protection record 414/);
      assert.match(output,/Human dispatch only/);
    }
    a.basis='invented';
    assert.throws(()=>serializeBackup([p],sk));
  });
  test('Consent, its conditions and a contract remain separate · '+lang,()=>{
    setLanguages(lang);
    const p=project();
    Object.assign(p.fields.F25,{text:'Contract',status:'answered',choices:['F25-02']});
    const needs=()=>legalWarnings(p,lang).some(x=>x.id==='F36');
    assert.equal(needs(),false);
    p.fields.F25.choices=['F25-01'];
    assert.equal(needs(),true);
    Object.assign(p.fields.F36,{status:'answered',refs:'Evidence 28'});
    assert.equal(needs(),false);
  });
}
test('Only two explicit, reasoned exclusions without contrary evidence close the DPO response',()=>{
  const p=project();
  const blocked=()=>checkProject(p,sk).some(i=>i.path==='decision.dpo');
  assert.equal(blocked(),true);
  Object.assign(p.fields.F51,{status:'na',reason:'Appointment reviewed'});
  assert.equal(blocked(),true);
  Object.assign(p.fields.F52,{status:'na',reason:'No advice to address'});
  assert.ok(dpoExcluded(p));
  assert.equal(blocked(),false);
  p.guide.signals={F51:'unsure'};
  assert.ok(dpoConflict(p));
  assert.equal(blocked(),true);
  p.fields.F51.text='DPO advice available';
  assert.ok(dpoConflict(p,true));
});
