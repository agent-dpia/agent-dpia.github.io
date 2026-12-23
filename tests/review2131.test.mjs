import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {createProject,createControl,exportMarkdown,serializeBackup,validateBackup} from '../assets/model.js';
import {newGuide,complete} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {watchAdaptive} from '../assets/adaptive-state.js';
import {reviewSources,acknowledgeContext} from '../assets/context-ledger.js';
import {freshScreening} from '../assets/screening.js';
import {employmentConsent,legalLinks} from '../assets/scope.js';

const schema=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(schema('schema'),schema('schema.en'));
test.afterEach(()=>setLanguages('sk'));
const blank=()=>Object.assign(createProject(sk,'Pilot'),{guide:newGuide(),screening:freshScreening()});
const confirm=(p,id,text)=>Object.assign(p.fields[id],{status:'answered',text});
function demo() {
  const p=blank();
  p.screening.outcome='required';
  p.screening.operation='Draft only';
  p.guide.signals={F19:'no'};
  confirm(p,'F14','Help with deliveries');
  confirm(p,'F19','Staff check before sending');
  confirm(p,'F13','Customer and recipient');
  confirm(p,'F51','Keep human approval');
  confirm(p,'F09','Reviewed');
  p.decision.state='conditional';
  p.controls.push(Object.assign(createControl(),{title:'Other urgent issue',critical:'yes',validation:'fail'}));
  return p;
}
test('An agent starts sending replies. Reopen scope, screening, DPO and decision even with a failed test.',()=>{
  const p=demo();
  const watch=watchAdaptive(p);
  p.guide.signals.F19='yes';
  p.fields.F19.text='Sends autonomously';
  watch();watch();
  for(const id of ['F14','F51','F57']) assert.deepEqual(reviewSources(p,id),['F19']);
  for(const id of ['F14','F09','F51']) assert.equal(p.fields[id].status,'working');
  assert.equal(p.screening.recheck,true);
  assert.equal(p.screening.operation,'Draft only');
  assert.equal(p.decision.state,'conditional');
  assert.equal(p.fields.F51.text,'Keep human approval');
  assert.equal(complete(p,'F09'),false);
  const restored=validateBackup(serializeBackup([p],sk),sk).projects[0];
  for(const [ui,lang,warning,heading] of [['en','sk','Podklady sa zmenili','Stav posúdenia'],['sk','en','Sources have changed','Assessment status']]) {
    setLanguages(ui,lang);
    const brief=exportMarkdown(restored,sk,'brief');
    assert.ok(brief.indexOf(warning)>0 && brief.indexOf(warning)<brief.indexOf(heading));
    assert.ok(brief.includes('Other urgent issue'));
    assert.ok(exportMarkdown(restored,sk,'screening').includes(warning));
  }
});
test('Confirming a new workflow is distinct from revising one. The screening decision survives initial drafting.',()=>{
  const p=blank();
  p.screening.outcome='required';
  const watch=watchAdaptive(p);
  p.guide.last='F14';watch();
  confirm(p,'F14','Drafting');watch();
  p.guide.last='F19';watch();
  for(const text of ['Draft','Draft a reply','Draft a reply only']) {
    p.fields.F19.text=text;watch();
  }
  p.guide.signals={F19:'no'};watch();
  p.fields.F22.text='Read-only search';watch();
  p.fields.F22.status='answered';watch();
  p.fields.F19.status='answered';watch();
  assert.equal(p.screening.recheck,undefined);
  assert.equal(p.fields.F14.status,'answered');
  p.fields.F19.text='Send';watch();
  assert.equal(p.screening.recheck,true);
  acknowledgeContext(p,'F14');watch();
  assert.deepEqual(reviewSources(p,'F14'),[]);
});
test('Purpose and people changes reopen screening, revoke a negative review and keep the original outcome.',()=>{
  for(const id of ['F13','F14']) {
    const p=demo();
    p.screening.outcome='unnecessary';
    for(const answer of Object.values(p.screening.criteria)) answer.answer='no';
    p.screening.zeroReviewed=true;
    const watch=watchAdaptive(p);
    p.fields[id].text+=' and employees';watch();
    assert.equal(p.screening.recheck,true);
    assert.equal(p.screening.zeroReviewed,undefined);
    assert.equal(p.screening.outcome,'unnecessary');
    assert.deepEqual(reviewSources(p,'F51'),[id]);
  }
});
test('Article 36 without recorded risks, consent under pressure and independent scope appear in reports.',()=>{
  const p=demo();
  p.fields.F25.choices=['F25-01'];
  assert.equal(employmentConsent(p),false);
  p.fields.F13.choices=['F13-14'];
  assert.equal(employmentConsent(p),true);
  confirm(p,'F56','No consultation');
  for(const lang of ['sk','en']) {
    setLanguages(lang);
    const brief=exportMarkdown(p,sk,'brief');
    assert.ok(brief.includes(lang==='en'?'No risks recorded':'Chýbajú záznamy o rizikách'));
    assert.ok(brief.includes('05/2020'));
    for(const mode of ['screening','brief','plan','dpia','audit','all']) {
      const doc=exportMarkdown(p,sk,mode);
      assert.ok(doc.includes('2024/1689') && doc.includes(lang==='en'?'independent project':'nezávislý projekt'));
    }
    const audit=exportMarkdown(p,sk,'audit');
    for(const row of legalLinks(lang)) assert.equal(audit.includes(row.url),!row.id.startsWith('SK'),row.id);
  }
});
