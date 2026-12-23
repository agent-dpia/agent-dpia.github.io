import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLanguages} from '../assets/i18n.js';
import {freshCountry,freshScreening} from '../assets/screening.js';
import {types} from '../assets/profile.js';
import {newGuide,matchedControls} from '../assets/guide.js';
import {registerEditions} from '../assets/editions.js';
import {assessmentView} from '../assets/scoped.js';
import {scenariosFor,safeguardsFor,rememberProposal} from '../assets/context-risks.js';
import {markOrigin,recordSource,previewSource} from '../assets/universal-risks.js';
import {portableMarkdown} from '../assets/portable.js';
import {createProject,createControl,createRisk,exportMarkdown,serializeBackup,
  validateBackup,validateProject} from '../assets/model.js';

const schema=registerEditions(...['schema','schema.en'].map(name=>
  JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)))));
const project=(types,ai='no',capabilities=[])=>Object.assign(createProject(schema.sk,'Site'),
  {profile:{types,ai,capabilities},guide:newGuide()});
const originalLink=/0[23]-katalog-/;
const labels=['sk','en'];
const make=(p,offer)=>{
  const risk=offer.id.startsWith('R');
  const row=Object.assign((risk?createRisk:createControl)(offer.id),offer.fields);
  markOrigin(p,row,offer.fields);
  (risk?p.risks:p.controls).push(row);
  return row;
};
test.afterEach(()=>setLanguages('sk'));
test('In all 12 non-AI scopes, adapted examples and unassessed rows point to principles in both editions',()=>{
  assert.equal(Object.keys(types).length,12);
  for(const type of Object.keys(types)) {
    const p=project([type]);
    for(const lang of labels) {
      setLanguages(lang==='sk'?'en':'sk',lang);
      const view=assessmentView(p,schema.sk,lang);
      for(const row of view.risks.concat(view.controls)) {
        assert.doesNotMatch(row.markdown,originalLink,row.id);
        assert.match(row.markdown,/04-register-zdrojov\.md#gdpr/);
        const src=previewSource(p,view,row,lang);
        assert.equal(src.title,row.title);
        assert.equal(src.principle,row.principle);
      }
      const dpia=exportMarkdown(p,schema.sk,'dpia');
      const portable=portableMarkdown(dpia,schema.sk.materials);
      assert.match(portable,new RegExp('04-register-zdrojov.md/gdpr/'+lang+'/'));
      assert.doesNotMatch(portable,originalLink);
      for(const risk of view.risks) {
        const line=dpia.split('\n').find(l=>l.startsWith('- '+risk.title+' · '));
        assert.ok(line?.includes('04-register-zdrojov.md#gdpr'),risk.id+' '+type);
      }
    }
  }
});

test('A selected variant survives renaming, scope changes, language changes and backup restore',()=>{
  const p=project(['camera']);
  const source=assessmentView(p,schema.sk,'sk');
  const risk=make(p,scenariosFor(p).find(o=>o.id==='R10'));
  const [mask]=safeguardsFor(p,risk,matchedControls(source.risks.find(r=>r.id==='R10')));
  const control=make(p,mask);
  const generic=make(p,scenariosFor(p).find(o=>o.id==='R13'));
  const other=previewSource(p,source,source.controls.find(c=>c.id==='C01'),'en',null,generic.sourceId);
  assert.match(other.title,/recipients/);
  const supplier=createControl('C01');
  markOrigin(p,supplier,null,generic.sourceId);
  p.controls.push(supplier);
  assert.equal(control.origin,'camera');
  assert.equal(supplier.origin,'general');
  assert.equal(risk.origin,'camera');
  for(const [i,row] of [risk,control,supplier].entries()) {
    row.title='Edited '+i;
    for(const field of ['cause','description','harm','criterion','method'])if(field in row)row[field]='Updated';
  }
  p.profile.types=['staff'];
  const restored=validateBackup(serializeBackup([p],schema.sk),schema.sk).projects[0];
  assert.deepEqual(restored.controls,p.controls);
  for(const lang of labels){
    setLanguages(lang);
    const s=assessmentView(restored,schema.sk,lang);
    const camera=recordSource(restored,s,restored.controls[0],lang);
    const generic=recordSource(restored,s,restored.controls[1],lang);
    assert.match(camera.principle,/129, 131/);
    assert.match(camera.method,/zoom|priblíženia/);
    assert.doesNotMatch(generic.principle,/EDPB 3\/2019/);
    assert.match(generic.method,/external services|externých služieb/);
    for(const mode of ['audit','dpia','all']){
      const md=exportMarkdown(restored,schema.sk,mode);
      assert.match(md,/Edited 0/);
      assert.match(md,/3\/2019\].*page=31\) (?:bod|para\.) 129/);
      assert.match(md,/129, 131/);
      assert.doesNotMatch(md,originalLink);
      if(mode==='audit')assert.match(md,/C01 \/ T01/);
    }
  }
  for(const bad of ['sector','technology','__proto__',null,{},'javascript:alert(0)']) {
    restored.controls[0].origin=bad;
    assert.throws(()=>validateProject(restored,schema.sk));
  }
});

test('Exact historical proposal restores old, edited CCTV provenance. Ambiguous legacy variants are labelled for review.',()=>{
  const p=project(['camera']);
  const offer=scenariosFor(p).find(x=>x.id==='R10');
  assert.ok(rememberProposal(p,offer,'sk'));
  const old=Object.assign(createRisk('R10'),{title:'Walkway',cause:'Gate',harm:'Movement exposed'});
  p.risks.push(old);
  const result=recordSource(p,schema.sk,old,'en');
  assert.match(result.principle,/EDPB 3\/2019.*129/);
  p.risks.push(Object.assign(createRisk('R10'),{title:'Another use'}));
  const unknown=recordSource(p,schema.sk,old,'en');
  assert.equal(unknown.review,true);
  assert.doesNotMatch(unknown.markdown,/EDPB 3\/2019|02-katalog/);
  assert.ok(!Object.hasOwn(old,'origin'));
  validateProject(p,schema.sk);
});

test('Mixed deployments keep actual specialist sources while tracing adapted camera and sector proposals separately',()=>{
  const p=project(['camera','biometric','gps','health','children'],'yes',['read','act','generate']);
  const view=assessmentView(p,schema.sk,'sk');
  for(const [riskId,controlId] of [['R10','C01'],['R18','C20'],['R03','C06'],['R22','C22'],['R07','C26']]){
    const r=make(p,scenariosFor(p).find(o=>o.id===riskId));
    const draft=safeguardsFor(p,r,matchedControls(view.risks.find(row=>row.id===riskId)))[0];
    assert.equal(draft.id,controlId);
    const c=make(p,draft);
    for(const record of [r,c]){
      assert.equal(record.origin,riskId==='R10'?'camera':'sector');
      assert.doesNotMatch(recordSource(p,view,record,'sk').markdown,originalLink);
    }
  }
  const specialist=createControl('C07');
  markOrigin(p,specialist);
  p.controls.push(specialist);
  assert.equal(specialist.origin,'catalogue');
  for(const lang of labels) {
    setLanguages(lang);
    const md=exportMarkdown(p,schema.sk,'audit');
    assert.match(md,/03-katalog-opatreni-a-testov.md#c07/);
    assert.match(md,/03-katalog-opatreni-a-testov.md#t07/);
    assert.doesNotMatch(md,/0[23]-katalog-[^)]+#(?:r10|c01|t01|r18|c20|t20|r03|c06|t06|r22|c22|t22|r07|c26|t26)\)/);
    assert.match(md,/4\(14\), 5\(1\)\(c\), \(f\), 9\(1\)/);
  }
});

test('An open F53 question keeps GDPR consultation separate from the Slovak workplace check',()=>{
  const p=project(['camera']);
  p.screening=freshScreening();
  p.screening.countries=[{...freshCountry(),country:'Slovensko'}];
  p.fields.F53.status='waiting';
  p.guide.tasks.push({id:'t_'+crypto.randomUUID(),field:'F53',owner:'HR',question:'Test?',reply:'',due:'',done:false});
  validateProject(p,schema.sk);
  for(const lang of labels) {
    setLanguages(lang);
    const views=exportMarkdown(p,schema.sk,'dpia').split('### 5.2')[1].split('## 6')[0];
    for(const cue of [lang==='sk'?'35 ods. 9':'35(9)',lang==='sk'?'Ako ste získali':'How were the views',
      lang==='sk'?'Zavádza zamestnávateľ':'Is the employer introducing'])assert.equal(views.split(cue).length,2);
  }
});

test('AI workflow examples retain the original catalogue bibliography as distinct audit context',()=>{
  const p=project(['other'],'yes',['read','act']);
  p.fields.F14.choices=['F14-07'];
  const r=make(p,scenariosFor(p).find(x=>x.id==='R13'));
  const c=make(p,safeguardsFor(p,r,['C08'])[0]);
  for(const item of [r,c])assert.equal(item.origin,'context');
  for(const lang of labels) {
    setLanguages(lang);
    const audit=exportMarkdown(p,schema.sk,'audit');
    const heading=lang==='sk'?'Podklady pôvodnej položky katalógu':'References for the original catalogue entry';
    assert.equal(audit.split(heading).length,3);
    assert.ok(audit.split(heading).slice(1).every(block=>block.includes('04-register-zdrojov.md#caisi')));
    assert.equal(exportMarkdown(p,schema.sk,'dpia').includes(heading),false);
  }
});
