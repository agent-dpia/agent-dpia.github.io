import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject, createRisk, createControl} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {freshScreening} from '../assets/screening.js';
import {freshPurpose} from '../assets/purposes.js';
import {freshActionDetails} from '../assets/action-details.js';
import {openFacts} from '../assets/assessment.js';
import {suggestions} from '../assets/simple-reuse.js';

const schema = JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const make = () => Object.assign(createProject(schema,'Demo'), {
  guide:{...newGuide(),facts:openFacts()}, screening:freshScreening()
});
const text = (p,id,lang) => suggestions(p,id,lang).map(v=>v.text).join('\n');

test('No prefilling from defaults, titles, options, open checks or legal outcomes',()=>{
  const p = make();
  p.fields.F19.choices.push('F19_O01');
  p.screening.outcome = 'required';
  p.screening.criteria.scale = {answer:'open',reason:'Ask the supplier',source:''};
  p.risks.push({...createRisk(),title:'Sensitive case',type:'U',legalHigh:'yes',decision:'Internal decision'});
  p.controls.push({...createControl(),title:'Unassessed measure',validation:'passed'});
  p.decision.state = 'phase';
  p.decision.conditions = 'Release approved';
  for (const lang of ['sk','en']) for (const id of Object.keys(p.fields))
    assert.deepEqual(suggestions(p,id,lang),[],id);
});

test('Screening excerpts preserve user language and retain their narrower context',()=>{
  const p = make();
  Object.assign(p.screening,{controller:'Pekáreň s.r.o.',operation:'Doručenie balíkov',dpo:'Kontrola podkladov',sector:'Logistika'});
  Object.assign(p.screening.criteria.scale,{answer:'no',reason:'850 orders a month'});
  const before = structuredClone(p);
  assert.deepEqual(suggestions(p,'F14','sk'),[{from:'screening',label:'Opis operácie zo screeningu',text:'Doručenie balíkov'}]);
  assert.deepEqual(suggestions(p,'F01','en'),[{from:'screening',label:'Controller from screening',text:'Pekáreň s.r.o.'}]);
  assert.equal(text(p,'F17','sk'),'850 orders a month');
  assert.equal(text(p,'F51','en'),'At screening – Kontrola podkladov');
  assert.equal(text(p,'F51','sk'),'Pri screeningu – Kontrola podkladov');
  assert.deepEqual(p,before);
  p.guide.purpose.result = p.screening.operation;
  assert.equal(text(p,'F14'),'');
  p.fields.F09.status = 'na';
  assert.equal(text(p,'F01'),'');
});

test('Prior answers are whole, opt-in and deduplicated against the target',()=>{
  const p = make();
  p.fields.F19.text = 'Vyhľadá stav podľa čísla zásielky.';
  p.system = {actions:[{description:p.fields.F19.text}]};
  assert.deepEqual(suggestions(p,'F16','en'),[{from:'F19',label:'How the system works',text:p.fields.F19.text}]);
  assert.equal(text(p,'F20'),p.fields.F19.text);
  p.fields.F16.text = 'Krok 1. VYHĽADÁ stav podľa\nčísla zásielky. Iba na čítanie.';
  assert.equal(text(p,'F16'),'');
  p.fields.F19.status='na';
  assert.equal(text(p,'F20'),'');
  p.fields.F16.text='';
  assert.equal(text(p,'F16'),'');
  for (const placeholder of ['N/A','—','TBD','GO','schválené','Not applicable.','Na overenie','a'.repeat(1201)]) {
    p.fields.F32.text = placeholder;
    assert.equal(text(p,'F31'),'');
  }
  p.fields.F32.text = 'Contact helpdesk';
  p.fields.F31.status = 'na';
  assert.equal(text(p,'F31'),'');
});

test('Keep beneficiaries distinct from data subjects and flow countries distinct from transfer findings',()=>{
  const p = make();
  p.purposes = [{...freshPurpose(),name:'Support',data:'Tracking ID',people:'Support team',why:'Find a parcel'}];
  p.system = {actions:[{description:'Lookup',details:{...freshActionDetails(),people:'Kupujúci',tool:'CRM',scope:'Customer record only'}}]};
  p.guide.facts.flows = [{source:'Form',data:'Email',system:'CRM',retention:'30 days',recipient:'Supplier',country:'Ireland'}];
  const items = suggestions(p,'F13','en');
  assert.deepEqual(items.map(v=>v.from),['actions','purposes','flows']);
  assert.match(text(p,'F13'),/Kupujúci/);
  assert.doesNotMatch(text(p,'F13'),/Support team/);
  assert.equal(text(p,'F21'),'CRM');
  assert.equal(text(p,'F22'),'CRM · Customer record only');
  assert.match(text(p,'F28'),/30 days/);
  assert.match(text(p,'F41'),/Find a parcel/);
  assert.equal(text(p,'F35'),'CRM · Supplier · Ireland');
  p.fields.F20.status = 'na';
  assert.equal(text(p,'F35'),'');
});

test('Separate intended operation, adverse events, baseline protection and additional safeguards',()=>{
  const p = make();
  p.risks = [
    {...createRisk(),type:'N',harm:'Pressure to disclose'},
    {...createRisk(),type:'U',harm:'Disclosure to a stranger',initialControls:'Account login',
      additionalControls:'Check recipient',residualReason:'Small sample',inherentReason:'Frequent errors'}
  ];
  p.controls = [{...createControl(),description:'Verify address',owner:'Helpdesk',deadline:'September'}];
  assert.equal(text(p,'F40'),'Pressure to disclose');
  assert.equal(text(p,'F43'),'Disclosure to a stranger');
  assert.equal(text(p,'F45'),'Account login');
  assert.equal(text(p,'F46'),'Frequent errors');
  assert.equal(text(p,'F47'),'Check recipient\nVerify address');
  assert.equal(text(p,'F48'),'Small sample');
  assert.equal(text(p,'F49','en'),'Owner – Helpdesk · Due – September');
  assert.equal(text(p,'F49','sk'),'Zodpovedá – Helpdesk · Termín – September');
});

test('Never truncate test limitations, infer a pass or turn reviews into a decision',()=>{
  const p = make();
  p.controls = [{...createControl(),results:'98 of 100',limits:'No mobile test',review:'After each update'}];
  p.system = {actions:[{details:{tests:[{name:'Try sending',expected:'Sent',actual:'Timeout',status:'fail'}]}}]};
  p.decision.review = 'Next quarter';
  p.decision.dpo = 'Requested evidence sent to the DPO';
  assert.equal(text(p,'F48','en'),'Results – 98 of 100 · Limits – No mobile test\nTry sending · Actual result – Timeout');
  p.controls[0].limits = 'x'.repeat(1200);
  assert.doesNotMatch(text(p,'F48','sk'),/98 of 100/);
  assert.equal(text(p,'F50'),'After each update');
  assert.equal(text(p,'F11'),'Next quarter');
  assert.equal(text(p,'F52'),p.decision.dpo);
  for (const id of ['F55','F56','F57']) assert.equal(text(p,id),'');
});
