import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLanguages} from '../assets/i18n.js';
import {registerEditions} from '../assets/editions.js';
import {createProject,createRisk,createControl,serializeBackup,validateBackup} from '../assets/model.js';
import {matchedControls,newGuide} from '../assets/guide.js';
import {types} from '../assets/profile.js';
import {activeProfile,availableRows,draftFor,flowCheck,saveRow} from '../assets/context-state.js';
import {contextCopy} from '../assets/context-copy.js';
import {composeFlow} from '../assets/context-flow.js';
import {scenariosFor,safeguardsFor,rememberProposal,riskProposalSource} from '../assets/context-risks.js';
import {scopedCatalog,markOrigin} from '../assets/universal-risks.js';

const schema=registerEditions(...['','.en'].map(code=>JSON.parse(readFileSync(new URL('../data/schema'+code+'.json',import.meta.url)))));
const make=(types,ai='no',capabilities=[])=>Object.assign(createProject(schema.sk,'Site'),
  {guide:newGuide(),profile:{types,ai,capabilities}});
const neutral=/\bAI\b|\bagent\w*|\bmodel\w*|memory|pamä[ťt]|trén|training|chatbot|injection|LLM/i;
test.afterEach(()=>setLanguages('sk'));

test('All twelve scopes have distinct optional purpose and workflow examples in both languages',()=>{
  assert.equal(Object.keys(types).length,12);
  for(const lang of ['sk','en'])for(const ai of ['no','unknown','yes']){
    const purposes=new Set(),workflows=new Set();
    setLanguages(lang);
    for(const id of Object.keys(types)){
      const p=make([id],ai,ai==='yes'?['classify']:[]);
      const before=structuredClone(p);
      const key=activeProfile(p),copy=contextCopy(key,lang,p);
      const rows=availableRows(p,key,lang);
      assert.equal(rows.length,5);
      assert.deepEqual(p,before);
      assert.ok(copy.title && copy.purpose && copy.examples.F19);
      purposes.add(copy.purpose);
      workflows.add(copy.examples.F19);
      if(ai==='yes')continue;
      assert.doesNotMatch(JSON.stringify([copy,rows]),neutral);
      if(id==='camera') continue;
      for(const row of rows){
        const [item]=row.options;
        assert.equal(item.activity,id);
        assert.equal(row.options.filter(x=>x.activity).length,1);
        assert.ok(item.label&&item.sentence);
        saveRow(p,key,row.key,{ids:[item.id],text:''});
      }
      assert.equal(flowCheck(p,key).count,5);
      assert.equal(flowCheck(p,key).conflict,false);
      assert.equal(composeFlow(key,draftFor(p,key),lang),copy.examples.F19);
      assert.equal(p.fields.F14.text,'');
      assert.equal(p.fields.F19.text,'');
      const restored=validateBackup(serializeBackup([p],schema.sk),schema.sk).projects[0];
      assert.deepEqual(restored.guide.drafting,p.guide.drafting);
    }
    assert.equal(purposes.size,12);
    assert.equal(workflows.size,12);
  }
});

test('Combined attendance examples require both choices and older drafts retain their meaning after scope changes',()=>{
  const p=make(['staff','biometric']);
  const key=activeProfile(p);
  assert.match(contextCopy(key,'sk',p).purpose,/odtlačku/);
  assert.match(contextCopy(key,'en',p).examples.F19,/fingerprint/);
  const old=availableRows(p,key,'en');
  for(const row of old){
    assert.equal(row.options[0].id,'scopeattendance');
    saveRow(p,key,row.key,{ids:['scopeattendance'],text:''});
  }
  const en=composeFlow(key,draftFor(p,key),'en');
  p.profile.types=['staff'];
  assert.equal(activeProfile(p),key);
  assert.equal(flowCheck(p,key).scopeConflict,true);
  assert.ok(availableRows(p,key,'en').every(row=>row.options.some(item=>item.id==='scopeattendance')));
  assert.equal(composeFlow(key,draftFor(p,key),'en'),en);
  assert.doesNotMatch(contextCopy(key,'en',p).examples.F19,/fingerprint/);
  const data=serializeBackup([p],schema.sk);
  assert.deepEqual(validateBackup(data,schema.sk).projects[0].guide.drafting,p.guide.drafting);
  const bad=JSON.parse(data);
  bad.projects[0].guide.drafting.drafts.process.source.ids=['scopeinvalid'];
  assert.throws(()=>validateBackup(JSON.stringify(bad),schema.sk));
});

const pairs={
  biometric:['R18','C20',/šablón|template/],
  gps:['R03','C06',/súkromn|private/],
  health:['R22','C22',/alergi|allergy/],
  children:['R07','C26',/fotografi|photo/]
};
test('Sector-specific harms, controls and tests stay paired through languages, AI scopes and snapshots',()=>{
  for(const lang of ['sk','en'])for(const [ai,capabilities] of [['no',[]],['unknown',[]],['yes',['classify']],['yes',['read','act']]]){
    setLanguages(lang);
    for(const [type,[id,cid,marker]] of Object.entries(pairs)){
      const p=make([type],ai,capabilities),before=structuredClone(p);
      const scoped=scopedCatalog(p,schema[lang],lang);
      const offers=scenariosFor(p,lang);
      const offer=offers[0];
      assert.deepEqual(p,before);
      assert.equal(offer.id,id);
      assert.match(Object.values(offer.fields).join(' '),marker);
      assert.ok(offer.fields.cause && offer.fields.harm);
      const row=scoped.risks.find(r=>r.id===id);
      assert.equal(row.title,offer.fields.title);
      assert.ok(rememberProposal(p,offer,lang));
      const risk=Object.assign(createRisk(id),offer.fields);
      p.risks.push(risk);
      const controls=safeguardsFor(p,risk,matchedControls(row),lang);
      const plan=controls[0];
      assert.equal(plan.id,cid);
      assert.equal(plan.fields.title,scoped.controls.find(c=>c.id===cid).title);
      assert.ok(plan.fields.method&&plan.fields.criterion);
      assert.match(Object.values(plan.fields).join(' '),marker);
      assert.ok(rememberProposal(p,plan,lang));
      const control=Object.assign(createControl(cid),plan.fields);
      p.controls.push(control);
      p.guide.links.push({from:risk.id,to:control.id});
      assert.equal(p.dispositions[id].status,'');
      if(ai!=='yes')assert.doesNotMatch(JSON.stringify([offers,controls]),neutral);
      const restored=validateBackup(serializeBackup([p],schema.sk),schema.sk).projects[0];
      assert.deepEqual(restored.controls,p.controls);
      assert.deepEqual(restored.guide.context,p.guide.context);
    }
  }
});

test('A mixed scope does not route unrelated controls to a sector-specific test',()=>{
  const p=make(['camera','staff',...Object.keys(pairs)]);
  const scoped=scopedCatalog(p,schema.en,'en');
  const offers=scenariosFor(p,'en');
  for(const [id,cid] of Object.values(pairs)){
    assert.equal(offers.filter(x=>x.id===id).length,1);
    const matching=scoped.controls.find(c=>c.id===cid).title;
    for(const row of scoped.risks.filter(r=>matchedControls(r).includes(cid))){
      const risk=createRisk(row.id);
      p.risks.push(risk);
      const plan=safeguardsFor(p,risk,matchedControls(row),'en').find(x=>x.id===cid);
      assert.ok(plan);
      assert.equal(plan.fields.title===matching,row.id===id);
    }
  }
});

test('Old generic records do not suppress a new variant or offer reuse of the wrong safeguard',()=>{
  for(const [type,[id,cid]] of Object.entries({...pairs,camera:['R10','C01']})){
    const p=make(['other']);
    const before=scopedCatalog(p,schema.en,'en');
    const original=Object.assign(createRisk(id),{title:before.risks.find(r=>r.id===id).title});
    const control=Object.assign(createControl(cid),{title:before.controls.find(c=>c.id===cid).title});
    markOrigin(p,original);
    markOrigin(p,control);
    p.risks.push(original);
    p.controls.push(control);
    p.profile.types=[type];
    const scoped=scopedCatalog(p,schema.en,'en');
    const match=matchedControls(scoped.risks.find(r=>r.id===id));
    const scenario=scenariosFor(p,'en').find(item=>item.id===id);
    assert.equal(scenario.added,false);
    assert.equal(riskProposalSource(p,original),'custom');
    const old=safeguardsFor(p,original,match,'en').find(item=>item.id===cid);
    assert.equal(old.fields.title,control.title);
    assert.deepEqual(old.existing,[control]);
    const risk=Object.assign(createRisk(id),scenario.fields);
    markOrigin(p,risk,scenario.fields);
    p.risks.push(risk);
    const proposal=safeguardsFor(p,risk,match,'en')[0];
    assert.equal(proposal.id,cid);
    assert.notEqual(proposal.fields.title,control.title);
    assert.deepEqual(proposal.existing,[]);
    delete original.origin;
    delete control.origin;
    assert.equal(riskProposalSource(p,original),'custom');
    assert.deepEqual(safeguardsFor(p,risk,match,'en')[0].existing,[]);
  }
});
