import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {setLanguages,t} from '../assets/i18n.js';
import {createProject,createRisk,createControl,checkProject,exportMarkdown,serializeBackup,validateBackup} from '../assets/model.js';
import {catalogName,recordTitle} from '../assets/catalog-names.js';
import {scenariosFor,safeguardsFor,rememberProposal} from '../assets/context-risks.js';
import {scopedCatalog,scopedTrial,catalogIncludes} from '../assets/universal-risks.js';
import {matchedControls,newGuide,suggested} from '../assets/guide.js';
import {riskStory} from '../assets/risk-story.js';
import {overviewFacts} from '../assets/overview.js';

const schema=registerEditions(...['','.en'].map(code=>JSON.parse(readFileSync(new URL('../data/schema'+code+'.json',import.meta.url)))));
const sample=(types=[],ai='no',capabilities=[])=>Object.assign(createProject(schema.sk,'Site'),
  {guide:newGuide(),profile:{types,ai,capabilities}});
const technology=/\bAI\b|\bagent\w*|\bmodel\w*|memory|pamä[ťt]|trén|training|chatbot|injection|sub-agent|LLM/i;
const inspect=row=>assert.doesNotMatch(JSON.stringify(row),technology);
const ids=items=>items.map(x=>x.id);
const controls=(p,s,r,lang)=>safeguardsFor(p,r,matchedControls(s.risks.find(x=>x.id===r.sourceId)),lang);

test('Neutral claims, links, tests and scenario counts follow the scope in both editions',()=>{
  try{
    for(const lang of ['sk','en'])for(const ai of ['no','unknown']) {
      setLanguages(lang);
      const p=sample(['camera','staff'],ai);
      p.guide.signals={F01:'yes',F19:'yes',F20:'yes'};
      p.fields.F13.choices=['F13-01','F13-02'];
      const before=structuredClone(p);
      const s=scopedCatalog(p,schema[lang],lang);
      assert.equal(s.risks.length,19);
      assert.equal(s.controls.length,19);
      assert.equal(schema[lang].risks.length,24);
      assert.equal(schema[lang].controls.length,26);
      for(const row of [...s.risks,...s.controls]) {
        assert.ok(row.universal);
        assert.equal(catalogName(row.id,t,p),row.title);
        inspect([row.title,row.markdown,row.refs]);
        assert.match(row.refs[0],/GDPR/);
        if(row.testId){
          assert.match(row.markdown,new RegExp(row.testId));
          assert.ok(row.criterion);
          assert.equal(scopedTrial(p,row.id,lang),row.method);
        } else {
          const linked=matchedControls(row);
          assert.ok(linked.length);
          const source=schema[lang].risks.find(x=>x.id===row.id);
          for(const id of linked){
            assert.ok(s.controls.some(c=>c.id===id));
            assert.ok(matchedControls(source).includes(id));
          }
        }
      }
      const open=checkProject(p,schema[lang]).filter(x=>x.path.startsWith('dispositions.'));
      assert.deepEqual(open.map(item=>item.path.split('.')[1]),ids(s.risks));
      assert.deepEqual(riskStory(p).scenarios,ids(s.risks));
      assert.deepEqual(overviewFacts(p).unresolved.map(([id])=>id),ids(s.risks));
      inspect([...suggested(p)]);
      inspect(scenariosFor(p,lang));
      assert.ok(scenariosFor(p,lang).some(x=>x.id==='R08'));
      assert.deepEqual(p,before);
      for(const row of s.risks) {
        const r=createRisk(row.id);
        p.risks.push(r);
        const suggestions=controls(p,s,r,lang);
        assert.ok(suggestions.length,row.id);
        inspect(suggestions);
      }
    }
  }finally{setLanguages('sk');}
});

test('CCTV examples cover framing, deletion, viewing and purpose, preserve evidence gaps and survive a backup',()=>{
  try{
    for(const lang of ['sk','en']){
      setLanguages(lang);
      const p=sample(['camera']);
      const s=scopedCatalog(p,schema[lang],lang);
      const offers=scenariosFor(p,lang).slice(0,4);
      assert.deepEqual(ids(offers),['R10','R02','R19','R06']);
      for(const [index,offer] of offers.entries()){
        assert.ok(rememberProposal(p,offer,lang));
        const r=Object.assign(createRisk(offer.id),offer.fields);
        p.risks.push(r);
        const suggestion=controls(p,s,r,lang)[0];
        assert.equal(suggestion.id,['C01','C02','C08','C15'][index]);
        assert.ok(rememberProposal(p,suggestion,lang));
        const c=Object.assign(createControl(suggestion.id),suggestion.fields);
        p.controls.push(c);
        p.guide.links.push({from:r.id,to:c.id});
        assert.ok(c.method&&c.criterion);
        assert.equal(r.inherentLevel+r.residualLevel+c.owner+c.evidence+c.validation+c.results,'');
        assert.equal(p.dispositions[offer.id].status,'');
        for(const row of [r,c]) assert.equal(recordTitle(row),row.title);
      }
      const md=exportMarkdown(p,schema[lang],'audit');
      assert.match(md,/EDPB 3\/2019/);
      assert.match(md,/120–121/);
      assert.match(md,/129, 131/);
      assert.match(md,/131, 135/);
      assert.doesNotMatch(md,/hint:camera:R(11|14|15|20|24)/);
      for(const row of p.guide.context.history)assert.match(row.key,/^hint:camera:[RC]\d\d$/);
      const restored=validateBackup(serializeBackup([p],schema[lang]),schema[lang]).projects[0];
      assert.deepEqual(restored.risks,p.risks);
      assert.deepEqual(restored.controls,p.controls);
      assert.deepEqual(restored.profile,p.profile);
      assert.deepEqual(restored.guide.context,p.guide.context);
    }
  }finally{setLanguages('sk');}
});

test('Decision systems keep oversight without AI and restore specialist scenarios when capabilities change',()=>{
  const p=sample(['decision']);
  assert.deepEqual(ids(scenariosFor(p)).slice(0,2),['R04','R05']);
  inspect(scenariosFor(p));
  assert.equal(catalogIncludes(p,'R11'),false);
  assert.equal(catalogIncludes(p,'R24'),false);
  p.profile={ai:'yes',types:['hiring'],capabilities:['score','classify']};
  assert.equal(catalogIncludes(p,'R20'),false);
  assert.equal(catalogIncludes(p,'R24'),true);
  assert.equal(catalogIncludes(p,'R11'),false);
  assert.match(scenariosFor(p,'en')[0].fields.title,/Rejection/);
  const draft=createRisk('R04');
  p.risks.push(draft);
  for(const lang of ['sk','en']){
    const s=scopedCatalog(p,schema[lang],lang);
    const plan=controls(p,s,draft,lang)[0];
    assert.equal(plan.id,'C05');
    assert.match(plan.fields.method,/skóre|score/);
    assert.ok(s.risks.every(r=>matchedControls(r).every(id=>catalogIncludes(p,id))));
  }
  p.profile={ai:'yes',types:['it'],capabilities:['read']};
  p.fields.F14.choices=['F14-06'];
  assert.equal(scenariosFor(p,'en')[0].id,'R24');
  assert.equal(catalogIncludes(p,'C08'),true);
  p.profile={ai:'yes',types:['support'],capabilities:['read','generate']};
  p.fields.F14.choices=['F14-07'];
  assert.equal(scenariosFor(p,'en')[0].id,'R13');
  assert.equal(catalogIncludes(p,'R11'),true);
  assert.equal(catalogIncludes(p,'C11'),true);
  assert.equal(catalogIncludes(p,'C25'),true);
  p.profile.capabilities.push('act');
  assert.deepEqual(scopedCatalog(p,schema.en,'en'),{risks:schema.en.risks,controls:schema.en.controls});
  assert.equal(p.risks[0],draft);
});
