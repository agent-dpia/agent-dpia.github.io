import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {createProject, createRisk, createControl, exportMarkdown} from '../assets/model.js';
import {freshScreening} from '../assets/screening.js';
import {freshActionDetails, freshActionTest} from '../assets/action-details.js';
import {newGuide} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {renderMarkdown} from '../assets/markdown.js';

const schema = name => JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk} = registerEditions(schema('schema'),schema('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function fixture() {
  const p = Object.assign(createProject(sk,'Pilot 300'),{guide:newGuide(),screening:freshScreening()});
  Object.assign(p.screening,{outcome:'required',dpo:'SCREEN-ADVICE'});
  p.risks = ['R04','R13','R23','R02','R18'].map(code=>createRisk(code));
  Object.assign(p.risks[0],{title:'Unexpected charge',method:'Pilot 1',horizon:'One month',
    inherentSeverity:'Z3',inherentLikelihood:'P3',inherentLevel:'high',inherentReason:'Wrong lookup',
    residualSeverity:'Z3',residualLikelihood:'P1',residualLevel:'medium',residualBasis:'projected',
    residualReason:'If isolated',legalHigh:'no',legalHighReason:'Subject to retest',residualScope:'Pilot 1'});
  p.risks[1].inherentLevel='unknown';
  p.controls=['C08','C02','C09','C03'].map(code=>createControl(code));
  const c=p.controls[0];
  Object.assign(c,{critical:'yes',owner:'Ops',deadline:'2027-01-19',state:'implemented',validation:'pass',
    criterion:'Own account only',results:'Own account'});
  p.guide.links.push({from:p.risks[0].id,to:c.id});
  p.decision.state='phase';
  return p;
}

test('management counts four incomplete risks once each and reports projections separately in both languages',()=>{
  const p=fixture();
  const original=structuredClone(p);
  for (const [ui,report] of [['sk','en'],['en','sk']]) {
    setLanguages(ui,report);
    const brief=exportMarkdown(p,sk,'brief');
    const required=report==='en' ? [
      'A DPIA is required','Screening has open items','Risks without a complete rating · 4 of 5',
      'Safeguards without a linked risk · 3 of 4','Critical safeguards with unconfirmed effectiveness · 1 of 1',
      'Projections only · 1','Post-test estimates · 0','Projection after changes only · Medium',
      'The decision authorises a phase','No Article 36 conclusion recorded.'
    ] : [
      'DPIA je povinná','Screening má otvorené body','Riziká s chýbajúcim hodnotením · 4 z 5',
      'Opatrenia bez priradeného rizika · 3 zo 4','Kritické opatrenia bez preukázanej účinnosti · 1 z 1',
      'Iba predpoklad po zmene · 1','Odhady po skúške · 0','Iba predpoklad po zmene · Stredné',
      'V rozhodnutí je povolenie fázy','Záver k čl. 36 chýba.'
    ];
    for (const item of required.concat('SCREEN-ADVICE','Ops',report==='en'?'19 January 2027':'19. januára 2027')) assert.ok(brief.includes(item),item);
    assert.doesNotMatch(brief,/undefined|\bnull\b/);
  }
  assert.deepEqual(p,original);
});

test('one essential safeguard with multiple issues counts once and a post-test estimate can require review',()=>{
  const p=fixture(), c=p.controls[0], r=p.risks[0];
  setLanguages('en');
  Object.assign(r,{residualBasis:'validated',evidence:'QA-9'});
  const details=Object.assign(freshActionDetails(),{
    controlIds:[c.id], riskIds:[r.id],
    tests:['wrong account','wrong amount'].map(name=>Object.assign(freshActionTest(),{
      name,expected:'deny',actual:'accepted',status:'fail',controlId:c.id
    }))
  });
  p.system={kind:'agent',actions:[{type:'read',authority:'automatic',description:'Lookup',details}]};
  const get=()=>exportMarkdown(p,sk,'brief');
  const brief=get();
  assert.match(brief,/Critical safeguards with unconfirmed effectiveness · 1 of 1/);
  assert.match(brief,/Post-test estimates · 1 · Of these, to review · 1/);
  assert.match(brief,/Failed test records · 2/);
  c.evidence='QA-10';
  assert.match(get(),/Critical safeguards with unconfirmed effectiveness · 1 of 1/);
  details.tests=[];
  assert.match(get(),/Critical safeguards with unconfirmed effectiveness · 0 of 1/);
  assert.match(get(),/Post-test estimates · 1 · Of these, to review · 0/);
});

test('advice, response, conditions and Article 36 survive a conflicting decision with all qualifications intact',()=>{
  const p=fixture();
  const long='Conditions for the pilot '.repeat(16);
  Object.assign(p.fields.F51,{status:'answered',text:long+'DO NOT PROCEED.'});
  Object.assign(p.fields.F52,{status:'answered',text:long+'WE DISAGREE.'});
  Object.assign(p.fields.F56,{status:'working',text:long+'CONSULTATION UNRESOLVED.'});
  Object.assign(p.gates.G04,{result:'blocked',reason:'WAIT FOR AUTHORITY',owner:'Legal',condition:'REVIEW RESPONSE'});
  Object.assign(p.decision,{dpo:'FINAL NOTE <img src=x>',conditions:long+'NO REAL DATA.'});
  for (const lang of ['sk','en']) {
    setLanguages(lang);
    const brief=exportMarkdown(p,sk,'brief');
    for (const text of ['DO NOT PROCEED.', 'WE DISAGREE.', 'FINAL NOTE', 'NO REAL DATA.', 'CONSULTATION UNRESOLVED.',
      'WAIT FOR AUTHORITY','REVIEW RESPONSE','Legal']) assert.ok(brief.includes(text), text);
    assert.doesNotMatch(brief,/…/);
    assert.doesNotMatch(renderMarkdown(brief),/<img/);
  }
});

test('a worksheet conclusion and a reasoned exclusion remain visible without a separate screening',()=>{
  setLanguages('en');
  const p=createProject(sk,'Manual screening');
  p.worksheets.k02.prompts.v7='Worksheet outcome';
  Object.assign(p.fields.F51,{status:'na',reason:'Appointment reviewed separately.'});
  const brief=exportMarkdown(p,sk,'brief');
  assert.match(brief,/Worksheet outcome/);
  assert.match(brief,/Not applicable · Appointment reviewed separately\./);
  assert.match(brief,/No risk scenarios/);
  assert.doesNotMatch(brief,/0 of 0|undefined/);
});
