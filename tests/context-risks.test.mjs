import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createRisk,createControl,serializeBackup,validateBackup} from '../assets/model.js';
import {newGuide,matchedControls,suggested} from '../assets/guide.js';
import {freshScreening} from '../assets/screening.js';
import {profileKeys,selectProfile,chooseDraftProfile,saveRow,activeProfile,flowCheck} from '../assets/context-state.js';
import {scenariosFor,safeguardsFor,rememberProposal} from '../assets/context-risks.js';

const schema=lang=>JSON.parse(readFileSync(new URL('../data/schema'+(lang==='en'?'.en':'')+'.json',import.meta.url)));
const sk=schema('sk');
function demo(profile) {
  const p=Object.assign(createProject(sk,'Demo'),{guide:newGuide()});
  if(profile==='hiring') chooseDraftProfile(p,'hiring',true);
  else if(profile && profile!=='other') p.fields.F14.choices=[profile];
  return p;
}
const matches=(s,r)=>matchedControls(s.risks.find(x=>x.id===r.sourceId));
const addRisk=(p,offer)=>{
  const risk=Object.assign(createRisk(offer.id),offer.fields);
  p.risks.push(risk);
  return risk;
};

test('Scenario previews are bilingual, grounded in existing catalogue links and never change records',()=>{
  const en=schema('en');
  for(const key of profileKeys){
    const p=demo(key);
    p.guide.signals={F01:'yes',F19:'yes',F20:'yes'};
    p.guide.cues={memory:'yes'};
    p.fields.F14.choices.push('F14-02','F14-03','F14-04','F14-05');
    p.fields.F13.choices=['F13-02','F13-05','F13-06','F13-13','F13-15'];
    p.fields.F33.choices=['F33-01'];
    const before=structuredClone(p);
    const first=scenariosFor(p), second=scenariosFor(p,'en');
    assert.deepEqual(p,before);
    assert.ok(first.length>=3);
    assert.equal(first.length,new Set(first.map(r=>r.id)).size);
    assert.deepEqual(first.map(r=>r.id),second.map(r=>r.id));
    first.forEach((row,index)=>{
      assert.ok(sk.risks.some(r=>r.id===row.id));
      for(const field of ['title','cause','harm']){
        assert.ok(row.fields[field]);
        assert.notEqual(row.fields[field],second[index].fields[field]);
      }
      assert.ok(row.reason && row.reason!==second[index].reason);
      const project=structuredClone(p);
      const risk=addRisk(project,row);
      const snapshot=structuredClone(project);
      const suggestions=safeguardsFor(project,risk,matches(sk,risk));
      const translated=safeguardsFor(project,risk,matches(en,risk),'en');
      assert.deepEqual(project,snapshot);
      assert.ok(suggestions.length,row.id);
      assert.deepEqual(suggestions.map(x=>x.id),translated.map(x=>x.id));
      for(const [i,c] of suggestions.entries()){
        assert.ok(matches(sk,risk).includes(c.id));
        assert.ok(sk.controls.some(t=>t.id===c.id && t.testId));
        assert.deepEqual(Object.keys(c.fields).sort(),['criterion','description','method','title']);
        for(const field of Object.keys(c.fields)) {
          assert.ok(c.fields[field]);
          assert.notEqual(c.fields[field],translated[i].fields[field]);
        }
      }
    });
  }
});
test('Parcel and staff directory keep editable drafts, applicability, ratings and test outcomes separate',()=>{
  for(const [profile,id,lang,term] of [['F14-07','R13','sk','objednávk'],['F14-06','R24','en','numbers']]) {
    const p=demo(profile);
    const scenario=scenariosFor(p,lang)[0];
    assert.equal(scenario.id,id);
    assert.ok(scenario.fields.title.includes(term));
    assert.deepEqual(Object.keys(scenario.fields).sort(),['cause','harm','title']);
    const risk=addRisk(p,scenario);
    assert.ok(rememberProposal(p,scenario,lang));
    assert.equal(p.dispositions[id].status,'');
    assert.equal(risk.inherentLevel,'');
    assert.equal(risk.residualLevel,'');
    assert.equal(risk.legalHigh,'');
    assert.equal(scenariosFor(p,lang).find(x=>x.id===id).added,true);
    const first=safeguardsFor(p,risk,matches(sk,risk),lang)[0];
    assert.equal(first.id,'C08');
    const control=Object.assign(createControl(first.id),first.fields);
    assert.ok(rememberProposal(p,first,lang));
    p.controls.push(control);
    p.guide.links.push({from:risk.id,to:control.id});
    for(const field of ['critical','state','validation','results','date','evidence','owner','verifier']) assert.equal(control[field],'');
    assert.equal(safeguardsFor(p,risk,matches(sk,risk),lang)[0].added,true);
    risk.cause='Changed after review';
    const history=p.guide.context.history;
    assert.deepEqual(history.map(e=>e.key),['hint:'+profile+':'+id,'hint:'+profile+':C08']);
    assert.deepEqual(history.map(e=>e.target),['F43','F47']);
    assert.ok(history.every(e=>e.action==='hint'&&e.lang===lang));
    assert.ok(history[0].value.includes(scenario.fields.cause));
    assert.ok(history[1].value.includes(first.fields.criterion));
    const restored=validateBackup(serializeBackup([p],sk),sk).projects[0];
    assert.deepEqual(restored.guide.context.history,history);
    assert.deepEqual(restored.risks,p.risks);
    assert.deepEqual(restored.controls,p.controls);
    assert.deepEqual(restored.guide.links,p.guide.links);
  }
});
test('Scenario matching uses explicit choices, honours exclusions and keeps controls attached only to their own risk',()=>{
  const p=demo();
  const first=scenariosFor(p);
  p.fields.F14.text='Customer support and internal search in Dublin';
  assert.deepEqual(scenariosFor(p),first);
  p.fields.F14.choices=['F14-07','F14-06'];
  selectProfile(p,'F14-06');
  assert.equal(scenariosFor(p)[0].id,'R24');
  p.dispositions.R24.status='no';
  assert.ok(!scenariosFor(p).some(x=>x.id==='R24'));
  p.fields.F14.status='na';
  assert.deepEqual(scenariosFor(p),first);
  p.guide.signals={F01:'yes'};
  assert.ok(scenariosFor(p).some(x=>x.id==='R08'));
  p.fields.F01.status='na';
  assert.ok(!scenariosFor(p).some(x=>x.id==='R08'));
  const r=addRisk(p,first[0]);
  assert.deepEqual(safeguardsFor(p,r,[]),[]);
  assert.deepEqual(safeguardsFor(p,createRisk('R13'),matches(sk,r)),[]);
});
test('All catalogue risk classes have a matching proposed safeguard with a check',()=>{
  for (const item of sk.risks) {
    const p=demo();
    const r=createRisk(item.id);
    p.risks.push(r);
    const controls=safeguardsFor(p,r,matchedControls(item));
    assert.ok(controls.length,item.id);
    assert.ok(controls.every(c=>matchedControls(item).includes(c.id)),item.id);
  }
});

test('HireFast prioritises human review and discrimination in both risk pickers, even without a profile',()=>{
  const p=demo();
  p.screening=freshScreening();
  p.guide.signals={F01:'yes',F19:'yes'};
  p.screening.operation='Automatically reject applicants with CV scores below 40.';
  const first=(lang,n=2)=>scenariosFor(p,lang).slice(0,n).map(x=>x.id);
  assert.deepEqual(first('en'),['R13','R15']);
  const s=p.screening;
  for (const [criterion,expected] of [
    [s.criteria.scoring,['R05','R04']],[s.criteria.decision,['R04']],
    [s.criteria.access,['R05']],[s.legal.a,['R04']]
  ]) {
    criterion.answer='yes';
    for (const lang of ['sk','en']) assert.deepEqual(first(lang,expected.length),expected);
    assert.deepEqual([...suggested(p).keys()].slice(0,expected.length),expected);
    criterion.answer='no';
  }
  s.criteria.scoring.answer=s.criteria.decision.answer=s.legal.a.answer='yes';
  assert.deepEqual(first('sk'),['R04','R05']);
  const rows=scenariosFor(p);
  assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
  assert.ok(rows.slice(0,2).every(x=>x.from==='F09'));
  s.recheck=true;
  assert.match(scenariosFor(p,'en')[0].reason,/changed screening/);
  p.dispositions.R04.status='no';
  assert.deepEqual(first('en',1),['R05']);
  assert.ok(!scenariosFor(p).some(x=>x.id==='R04'));
  p.fields.F09.status='na';
  assert.deepEqual(first('sk'),['R13','R15']);
  assert.equal(p.risks.length+p.controls.length,0);
});

test('Hiring stays out of F14 schema choices and saves bilingual, linked proposals without results',()=>{
  for(const lang of ['sk','en']) {
    const p=demo('hiring');
    assert.equal(activeProfile(p),'hiring');
    assert.deepEqual(p.fields.F14.choices,[]);
    assert.equal(p.fields.F14.text,'');
    saveRow(p,'hiring','review',{ids:['reject'],text:''});
    p.guide.signals={F19:'no'};
    assert.equal(flowCheck(p,'hiring').conflict,true);
    p.guide.signals.F19='yes';
    const rows=scenariosFor(p,lang).slice(0,2);
    assert.deepEqual(rows.map(o=>o.id),['R04','R05']);
    for(const row of rows) {
      const r=addRisk(p,row);
      assert.ok(rememberProposal(p,row,lang));
      const plan=safeguardsFor(p,r,matches(sk,r),lang)[0];
      assert.equal(plan.id,row.id==='R04'?'C05':'C04');
      assert.ok(plan.fields.method&&plan.fields.criterion);
      const control=Object.assign(createControl(plan.id),plan.fields);
      p.controls.push(control);
      assert.ok(rememberProposal(p,plan,lang));
      p.guide.links.push({from:r.id,to:control.id});
      assert.equal(control.validation,'');
      assert.equal(r.inherentLevel,'');
    }
    const saved=validateBackup(serializeBackup([p],sk),sk).projects[0];
    assert.deepEqual(saved.guide,p.guide);
    assert.deepEqual(saved.fields.F14.choices,[]);
    assert.equal(activeProfile(saved),'hiring');
    assert.equal(saved.guide.context.history.length,4);
    assert.ok(saved.guide.context.history.every(x=>x.key.startsWith('hint:hiring:')));
    chooseDraftProfile(p,'hiring',false);
    assert.equal(activeProfile(p),'other');
    const malformed=JSON.parse(serializeBackup([p],sk));
    malformed.projects[0].guide.drafting.hiring='yes';
    assert.throws(()=>validateBackup(JSON.stringify(malformed),sk));
  }
});
