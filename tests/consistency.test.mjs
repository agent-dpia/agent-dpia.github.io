import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {newGuide, checks} from '../assets/guide.js';
import {riskState} from '../assets/assessment.js';
import {consistencyIssues, watchRiskReview, displayPrevious} from '../assets/consistency.js';
import {freshScreening} from '../assets/screening.js';
import {freshActionDetails, freshActionTest} from '../assets/action-details.js';
import {
  createProject, createScreening, createRisk, createControl, createEvidence,
  exportMarkdown, checkProject, serializeBackup, validateBackup
} from '../assets/model.js';

const schema = name => JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk, en} = registerEditions(schema('schema'),schema('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function fixture() {
  const p = Object.assign(createProject(sk,'Pilot QA-17'),{guide:newGuide()});
  const risk = Object.assign(createRisk('R13'),{
    title:'Account mix-up',method:'Pilot 1',horizon:'One month',
    inherentSeverity:'Z3',inherentLikelihood:'P3',inherentLevel:'high',inherentReason:'Wrong lookup',
    residualSeverity:'Z3',residualLikelihood:'P1',residualLevel:'medium',residualBasis:'projected',
    residualReason:'If isolated',legalHigh:'no',legalHighReason:'Subject to retest',residualScope:'Pilot 1'
  });
  const control = Object.assign(createControl('C08'),{
    title:'Account checks',critical:'yes',state:'implemented',validation:'fail',
    criterion:'Reject other accounts',results:'QA-17 returned the wrong book.'
  });
  const proof = Object.assign(createEvidence(),{
    code:'QA-17',content:control.results,scope:'Pilot 1',status:'verified'
  });
  p.risks.push(risk);
  p.controls.push(control);
  p.evidence.push(proof);
  p.guide.links.push({from:risk.id,to:control.id},{from:control.id,to:proof.id},{from:risk.id,to:proof.id});
  return {p,risk,control,proof};
}
test('A failed essential safeguard disputes the forecast in both languages and keeps the original answer',()=>{
  const {p,risk,control} = fixture();
  const saved = structuredClone(p);
  for (const [ui,report] of [['sk','en'],['en','sk']]) {
    setLanguages(ui,report);
    const flags=checkProject(p,ui==='sk'?sk:en);
    const failure = flags.find(x=>x.kind==='failed');
    assert.equal(failure.severity,'blocker');
    assert.equal(failure.controlId,control.id);
    assert.deepEqual(failure.riskIds,[risk.id]);
    assert.equal(failure.route,'controls/0/validation');
    const line=riskState(risk,flags);
    assert.match(line,ui==='sk'?/znovu posúďte/:/Reassess/);
    assert.match(line,ui==='sk'?/Iba predpoklad/:/Projection/);
    for(const mode of ['brief','dpia','plan','audit','all']) {
      const md=exportMarkdown(p,sk,mode);
      assert.match(md,report==='en'?/Test failed/:/Skúška zlyhala/,mode);
      assert.doesNotMatch(md,/found no remaining high risk|Podľa posúdenia vysoké riziko pre ľudí nezostáva/);
    }
  }
  assert.deepEqual(p,saved);
  control.critical='no';
  assert.equal(consistencyIssues(p).find(x=>x.kind==='failed').severity,'review');
  assert.equal(risk.legalHigh,'no');
});

test('Pending, expired, inconclusive and unsupported tests differ from observed failure',()=>{
  const {p,control,risk,proof}=fixture();
  const result=()=>consistencyIssues(p,'2027-01-08').find(x=>x.controlId===control.id)?.kind;
  for(const [validation,kind] of [['','pending'],['notdone','pending'],['unclear','unverified'],
      ['unobservable','unverified'],['outdated','outdated'],['fail','failed']]) {
    control.validation=validation;
    assert.equal(result(),kind);
  }
  control.validation='pass';
  control.state='planned';
  assert.equal(result(),'conflict');
  control.state='implemented';
  proof.status='available';
  assert.equal(result(),'unverified');
  proof.status='verified';
  proof.validUntil='2027-01-07';
  assert.equal(result(),'outdated');
  proof.validUntil='2027-01-08';
  assert.equal(result(),undefined);
  assert.equal(consistencyIssues(p,'2027-01-08')[0].kind,'projection');
  risk.residualBasis='validated';
  assert.deepEqual(consistencyIssues(p,'2027-01-08'),[]);
  proof.status='failed';
  assert.equal(result(),'conflict');
  assert.equal(risk.residualBasis,'validated');
});

test('An action test can contradict a passed control. No warning spills into unrelated risks',()=>{
  const {p,risk,control,proof}=fixture();
  risk.residualBasis='validated';
  control.validation='pass';
  p.risks.push(createRisk('R04'));
  const d=Object.assign(freshActionDetails(),{
    riskIds:[risk.id],controlIds:[control.id],evidenceIds:[proof.id],
    tests:[{...freshActionTest(),name:'Other customer',expected:'Denied',actual:'Returned',
      status:'fail',controlId:control.id,evidenceId:proof.id}]
  });
  p.system={kind:'agent',actions:[{type:'read',authority:'automatic',description:'Lookup',details:d}]};
  p.guide.links=p.guide.links.filter(x=>x.to!==control.id);
  const flag=checks(p).find(x=>x.source==='action');
  assert.equal(flag.kind,'failed');
  assert.equal(flag.severity,'blocker');
  assert.equal(flag.route,'guide/F19/tests/1');
  assert.deepEqual(flag.riskIds,[risk.id]);
  assert.match(riskState(risk,[flag]),/znovu posúďte/);
  d.tests[0].status='pass';
  d.tests[0].actual='Denied';
  assert.deepEqual(consistencyIssues(p),[]);
  proof.status='outdated';
  assert.equal(consistencyIssues(p).find(x=>x.source==='action').kind,'outdated');
  assert.equal(p.decision.state,'');
});

test('A failed retest preserves the prior judgment and keeps review open after a later pass',()=>{
  const {p,risk,control}=fixture();
  risk.residualBasis='validated';
  control.validation='pass';
  const save=watchRiskReview(p);
  save();
  assert.equal(p.guide.changes.length,0);
  control.validation='fail';
  save();
  control.owner='IT lead';
  save();
  assert.equal(p.guide.changes.length,1);
  const [change]=p.guide.changes;
  assert.equal(change.field,'F48');
  assert.match(displayPrevious(change),/Subject to retest/);
  assert.ok(!displayPrevious(change).includes(risk.id));
  control.validation='pass';
  save();
  assert.equal(consistencyIssues(p).find(x=>x.source==='risk').route,'todo');
  const copy=validateBackup(serializeBackup([p],sk),en).projects[0];
  assert.deepEqual(copy,p);
  assert.ok(consistencyIssues(copy).some(x=>x.route==='todo'));
  change.resolution='Reviewed the new evidence.';
  save();
  assert.deepEqual(consistencyIssues(p),[]);
  risk.legalHigh='yes';
  save();
  assert.equal(p.guide.changes.length,2);
  assert.ok(checks(p).some(x=>x.path.endsWith('.high')));
});

test('First entry, a screening alone and adding contact details do not trigger change warnings',()=>{
  const screen=createScreening(sk,'Pilot');
  watchRiskReview(screen)();
  assert.deepEqual(consistencyIssues(screen),[]);
  const p=Object.assign(createProject(sk,'Pilot'),{guide:newGuide(),screening:freshScreening()});
  const watch=watchRiskReview(p);
  p.screening.controller='Harbour Books Ireland Ltd';
  p.fields.F01.text='Harbour Books Ireland Ltd, Dublin. Contact the DPO.';
  const risk=createRisk('R13');
  p.risks.push(risk);
  for(const [key,value] of [['legalHigh','no'],['residualBasis','projected'],['residualLevel','medium']]) {
    risk[key]=value;
    watch();
  }
  assert.deepEqual(p.guide.changes,[]);
  assert.ok(!consistencyIssues(p).some(x=>x.kind==='controller'));
  p.fields.F01.text='A different store';
  assert.equal(consistencyIssues(p).find(x=>x.kind==='controller').route,'guide/F01');
});
