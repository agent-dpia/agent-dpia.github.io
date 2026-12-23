import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {createProject,createRisk,createControl,serializeBackup,validateBackup,exportMarkdown} from '../assets/model.js';
import {newGuide,fieldGap,complete} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {freshActionDetails} from '../assets/action-details.js';
import {getDecisionReview,watchDecision,recordReview,ensureReview} from '../assets/decision-review.js';

const schema=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(schema('schema'),schema('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function pilot() {
  const p=Object.assign(createProject(sk,'Pilot'),{guide:newGuide()});
  const r=createRisk('R04'), c=createControl('C08');
  Object.assign(r,{title:'Disclosure',harm:'Exposure of private data',residualLevel:'medium',residualBasis:'validated',
    evidence:'Report 1',residualScope:'Pilot',legalHigh:'no'});
  Object.assign(c,{critical:'yes',state:'implemented',validation:'pass',criterion:'Denied',results:'Denied',evidence:'Report 1'});
  p.risks.push(r);
  p.controls.push(c);
  p.guide.links.push({from:r.id,to:c.id});
  for (const g of Object.values(p.gates)) Object.assign(g,{result:'clear',reason:'Pilot only'});
  p.decision.state='phase';
  Object.assign(p.fields.F56,{status:'answered',text:'Original conclusion'});
  return p;
}
test('a change in permissions or supplier keeps earlier findings but questions their current applicability',()=>{
  for(const [id,key] of [['F19','scope'],['F02','supplier']]) {
    const p=pilot(),watch=watchDecision(p);
    const previous=structuredClone(p.gates);
    const state=()=>getDecisionReview(p,'en');
    p.fields.F51.text='New note';
    watch();
    assert.deepEqual(state().gateNotes,{});
    p.fields[id].text='New service';
    watch();
    assert.deepEqual(state().flags,[key]);
    assert.equal(Object.keys(state().gateNotes).length,6);
    assert.ok(state().riskIds.has(p.risks[0].id));
    assert.ok(state().controlIds.has(p.controls[0].id));
    assert.deepEqual(p.gates,previous);
    for(const lang of ['sk','en']) {
      setLanguages(lang);
      const brief=exportMarkdown(p,sk,'brief');
      assert.ok(brief.includes(lang==='en'?'Earlier findings to review · 6 of 6':'Skoršie závery na preverenie · 6 zo 6'));
      assert.ok(brief.includes(lang==='en'?'Critical safeguards with unconfirmed effectiveness · 1 of 1':'Kritické opatrenia bez preukázanej účinnosti · 1 z 1'));
      for(const mode of ['brief','plan','summary','dpia','audit','all']) assert.ok(exportMarkdown(p,sk,mode).includes(
        lang==='en'?'Check applicability to the current scope':'Platnosť pre aktuálny rozsah'),mode);
    }
    assert.equal(recordReview(p,' '),false);
    assert.equal(recordReview(p,'Verification QA-2027'),true);
    watch();
    assert.deepEqual(state().gateNotes,{});
    const copy=validateBackup(serializeBackup([p],sk),sk).projects[0];
    assert.match(exportMarkdown(copy,sk,'audit'),/Verification QA-2027/);
    const changed=copy.guide.decisionReview;
    changed.flags.push('bad');
    assert.throws(()=>serializeBackup([copy],sk));
    changed.flags=[];
    changed.route='go';
    assert.throws(()=>serializeBackup([copy],sk));
  }
});
test('changing only a tool permission requires evidence for the new configuration',()=>{
  const p=pilot();
  const details=Object.assign(freshActionDetails(),{permission:'read'});
  p.system={kind:'agent',actions:[{type:'read',authority:'automatic',description:'Lookup',details}]};
  const watch=watchDecision(p);
  details.permission='write';
  watch();
  const review=getDecisionReview(p);
  assert.ok(review.controlIds.has(p.controls[0].id));
  assert.ok(review.riskIds.has(p.risks[0].id));
  assert.ok(review.gateNotes.G06);
});
test('a failed critical test remains visible after a repeated launch finding',()=>{
  const p=pilot(), watch=watchDecision(p);
  p.controls[0].validation='fail';
  watch();
  p.gates.G03.reason='Confirmed again';
  watch();
  assert.equal(recordReview(p,'Confirmed'),false);
  const review=getDecisionReview(p,'en');
  assert.deepEqual(Object.keys(review.gateNotes),['G03','G04']);
  assert.match(review.gateNotes.G03,/Critical protection/);
  assert.match(review.gateNotes.G04,/Critical protection/);
  assert.equal(p.gates.G03.result,'clear');
});
test('high legal risk needs a recorded action, and a redesign is never a release',()=>{
  const p=pilot();
  const r=p.risks[0];
  Object.assign(r,{residualBasis:'projected',legalHigh:'yes'});
  assert.equal(complete(p,'F56'),false);
  assert.ok(fieldGap(p,'F56'));
  p.fields.F56.status='na';
  p.fields.F56.reason='Not planning to consult';
  assert.ok(fieldGap(p,'F56'));
  p.fields.F56.status='answered';
  ensureReview(p).route='redesign';
  p.fields.F56.text='We will remove the risky operation and reassess';
  for(const lang of ['sk','en']) {
    setLanguages(lang);
    for(const mode of ['brief','dpia','audit']) {
      const out=exportMarkdown(p,sk,mode);
      assert.ok(out.includes(lang==='en'?'Do not start this version':'V tejto podobe spracúvanie nezačínajte'),mode);
      assert.ok(out.includes(lang==='en'?'revise the design':'Zmeníme návrh'),mode);
    }
  }
  r.legalHigh='no';
  assert.ok(fieldGap(p,'F56'));
  p.guide.decisionReview.route='';
  assert.equal(fieldGap(p,'F56'),'');
  p.risks=[];
  assert.ok(fieldGap(p,'F56'));
});
test('the opening brief includes gaps in lawfulness, significant decisions and launch checks',()=>{
  const p=pilot();
  p.guide.cues={...p.guide.cues,effect:'yes',automated:'yes'};
  p.gates.G01.result='';
  p.risks.push(Object.assign(createRisk('R13'),{inherentLevel:'critical',legalHigh:'yes'}));
  p.risks[0].legalHigh='yes';
  for(const lang of ['sk','en']){
    setLanguages(lang);
    const brief=exportMarkdown(p,sk,'brief');
    const opening=brief.split(lang==='en'?'Controller’s launch decision':'Rozhodnutie prevádzkovateľa o spustení')[0];
    assert.ok(opening.includes(lang==='en'?'Legal basis':'Právny základ'));
    assert.ok(opening.includes(lang==='en'?'Article 22':'čl. 22'));
    assert.ok(opening.includes(lang==='en'?'without a finding · 1 of 6':'bez výsledku · 1 zo 6'));
    assert.ok(brief.includes('4.2.b'));
    assert.ok(brief.includes(lang==='en'?'Recorded remaining high risks · 2':'Zaznamenané pretrvávajúce vysoké riziká · 2'));
  }
});
