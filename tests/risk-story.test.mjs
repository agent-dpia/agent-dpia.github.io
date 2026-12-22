import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createRisk,createControl,createEvidence,validateBackup,serializeBackup} from '../assets/model.js';
import {riskStory} from '../assets/risk-story.js';
import {newGuide} from '../assets/guide.js';
import {freshActionDetails,freshActionTest} from '../assets/action-details.js';
import {initReuse} from '../assets/reuse.js';
import {setLanguages} from '../assets/i18n.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const fresh=()=>({...createProject(schema,'Delivery pilot'),guide:newGuide()});
function cases(){
  const p=fresh();
  const r=Object.assign(createRisk('R13'),{title:'One account sees another parcel',
    harm:'Someone sees a home address.',inherentLevel:'high',residualLevel:'unknown',
    residualBasis:'projected',legalHigh:'uncertain'});
  const c=Object.assign(createControl('C08'),{title:'Check user',critical:'yes',owner:'Ops',verifier:'Independent reviewer',
    validation:'notdone',state:'planned'});
  p.risks.push(r);
  p.controls.push(c);
  p.guide.links.push({from:r.id,to:c.id});
  initReuse(p).plans[c.id]={due:'2026-10-12',proof:'Results from both accounts'};
  return {p,c,r};
}

test('Risk story joins just the linked safeguard and separates a test plan from evidence',()=>{
  const {p,r,c}=cases();
  p.controls.push(Object.assign(createControl('C08'),{title:c.title,validation:'fail'}));
  const file=Object.assign(createEvidence(),{code:'A',content:'Evidence for risk, not test'});
  p.evidence.push(file);
  p.guide.links.push({from:r.id,to:file.id});
  const snapshot=structuredClone(p);
  const a=riskStory(p,r.id);
  assert.deepEqual(a.evidence,[file]);
  assert.deepEqual(a.unlinked,[p.controls[1]]);
  assert.equal(a.controls.length,1);
  assert.equal(a.controls[0].control,c);
  assert.equal(a.controls[0].plan.proof,'Results from both accounts');
  assert.equal(a.controls[0].evidence.length,0);
  assert.equal(a.controls[0].warnings[0].kind,'pending');
  assert.equal(a.otherFailures[0].controlId,p.controls[1].id);
  assert.equal(a.inherent.value,'Vysoké');
  assert.match(a.residual,/predpoklad/);
  assert.deepEqual(p,snapshot);
  assert.doesNotThrow(()=>validateBackup(serializeBackup([p],schema),schema));
});

test('Failed trials stay visible for every linked risk even with verified evidence and a retest date',()=>{
  const {p,r,c}=cases();
  const r2=createRisk(),unmatched=createRisk();
  p.risks.push(r2,unmatched);
  Object.assign(c,{validation:'fail',state:'implemented',results:'One personal number shown',remediation:'Update field list',retest:'Retry in build 10'});
  const file=Object.assign(createEvidence(),{status:'verified',content:'Failed trial',scope:'20 cards'});
  p.evidence.push(file);
  p.guide.links.push({from:r2.id,to:c.id},{from:c.id,to:file.id});
  const snapshot=structuredClone(p);
  setLanguages('en');
  try {
    for(const risk of [r,r2]){
      const a=riskStory(p,risk.id);
      assert.equal(a.controls[0].shared,true);
      assert.deepEqual(a.controls[0].evidence,[file]);
      assert.equal(a.controls[0].warnings[0].kind,'failed');
      assert.deepEqual(a.uncovered,[unmatched]);
    }
    assert.match(riskStory(p,r.id).residual,/Projection/);
    assert.deepEqual(riskStory(p,unmatched.id).controls,[]);
    assert.deepEqual(p,snapshot);
  } finally {setLanguages('sk');}
  p.guide.links=p.guide.links.filter(l=>l.from!==r2.id);
  assert.equal(riskStory(p,r.id).controls[0].shared,false);
  assert.equal(riskStory(p,r2.id).controls.length,0);
});

test('An associated action can flag a failed test, without silently attaching a safeguard',()=>{
  const {p,c,r}=cases();
  p.guide.links=[];
  const details=Object.assign(freshActionDetails(),{
    controlIds:[c.id],riskIds:[r.id],tests:[Object.assign(freshActionTest(),{controlId:c.id,status:'fail'})]
  });
  p.system={kind:'agent',actions:[{type:'read',authority:'automatic',description:'Lookup',details}]};
  const data=riskStory(p,r.id);
  assert.ok(data.concerns.some(f=>f.source==='action' && f.kind==='failed'));
  assert.equal(data.controls.length,0);
  assert.deepEqual(data.unlinked,[c]);
  assert.deepEqual(data.uncovered,[r]);
  assert.equal(p.guide.links.length,0);
});

test('Catalogue omissions are kept apart from risk records and from an empty project',()=>{
  const p=fresh();
  assert.equal(riskStory(p).risk,null);
  assert.equal(riskStory(p).scenarios.length,schema.risks.length);
  p.dispositions.R13={status:'yes',reason:'A supplied parcel number could be wrong.'};
  assert.ok(riskStory(p).scenarios.includes('R13'));
  p.risks.push(createRisk('R13'));
  assert.equal(riskStory(p,p.risks[0].id).scenarios.length,schema.risks.length-1);
  assert.equal(riskStory(p,'missing-id').risk,null);
});

