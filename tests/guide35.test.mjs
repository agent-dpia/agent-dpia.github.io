import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,serializeBackup,validateBackup} from '../assets/model.js';
import {setLanguages} from '../assets/i18n.js';
import {registerEditions} from '../assets/editions.js';
import {assessmentView} from '../assets/scoped.js';
import {newGuide,questions,plainOption,plainTitle} from '../assets/guide.js';
import {adaptiveItems} from '../assets/adaptive.js';
import {ruleFor} from '../assets/adaptive-rules.js';
import {signalText} from '../assets/follow-ups.js';
import {groups,stepInfo} from '../assets/simple-plan.js';
import {activeProfile,saveRow,availableRows,draftFor,flowCheck} from '../assets/context-state.js';
import {contextCopy} from '../assets/context-copy.js';
import {composeFlow} from '../assets/context-flow.js';
import {nextPrompts} from '../assets/context-hints.js';
import {rememberUse} from '../assets/context-ledger.js';

const read=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk}=registerEditions(read('schema.json'), read('schema.en.json'));
const make=(ai,types=[],capabilities=[])=>Object.assign(createProject(sk,'Scope test'),{
  guide:newGuide(),profile:{types,ai,capabilities}
});
const artefacts=/\bAI\b|\bagent\w*|\bmemory\b|\btraining\b|\btréning|\bmodel(?:y|u|ov|s)?\b|\bpamä[ťt]/iu;
const checkNeutral=data=>assert.doesNotMatch(JSON.stringify(data),artefacts);
test.afterEach(()=>setLanguages('sk'));

test('No-technology and uncertain scopes retain all neutral prompts, even with no purpose choice',()=>{
  for(const lang of ['sk','en']) for(const ai of ['no','unknown']) for(const types of [['camera'],['gps','staff'],[]]) {
    const p=make(ai,types);
    setLanguages(lang);
    const profile=activeProfile(p);
    assert.equal(profile,types.includes('camera')?'camera':'process');
    const before=structuredClone(p);
    const guide=assessmentView(p,sk,lang);
    checkNeutral(questions);
    assert.equal(groups.length,16);
    for(const [i,[id]] of groups.entries()){
      checkNeutral(stepInfo(i+1,lang,p));
      checkNeutral(nextPrompts(id,profile,lang));
    }
    checkNeutral(contextCopy(profile,lang));
    checkNeutral(availableRows(p,profile,lang));
    for(const f of guide.fields){
      checkNeutral(plainTitle(f));
      checkNeutral(f.options.map(o=>plainOption(o)));
    }
    assert.deepEqual(p,before);
    p.guide.signals={F19:'no',F13:'no',F01:'yes'};
    p.guide.cues={memory:'no',secondary:'no'};
    p.fields.F19.text='Manual workflow';
    p.fields.F14.status='na';
    assert.equal(activeProfile(p),profile);
    checkNeutral(signalText(p,'F19',lang));
    const steps=adaptiveItems(p,lang);
    assert.equal(steps.length,41);
    for(const item of steps){
      checkNeutral([item.prompt,item.reason,item.evidence,item.cues.map(c=>c.question)]);
    }
    assert.equal(ruleFor(p,'F22',lang).kind,'ask');
    assert.equal(ruleFor(p,'F23',lang).kind,'ask');
  }
});

test('Common workflow and camera drafts remain separate and auditable through a language change and JSON restore',()=>{
  const p=make('no',['camera']);
  const ids=['always','gate','record','incident','pause'];
  const profile=activeProfile(p);
  for(const [i,row] of availableRows(p,profile,'sk').entries())saveRow(p,profile,row.key,{ids:[ids[i]],text:''});
  saveRow(p,profile,'review',{ids:['incident','export'],text:''});
  const skText=composeFlow(profile,draftFor(p,profile),'sk');
  assert.match(skText,/rekordéra.*incidentom.*schválení/);
  const enText=composeFlow(profile,draftFor(p,profile),'en');
  assert.match(enText,/recorder/);
  assert.equal(p.fields.F19.text,'');
  assert.equal(rememberUse(p,'F19',[{source:'F19',hint:true,key:'hint:camera:workflow',value:skText}],'sk'),true);
  p.fields.F19.text=skText;
  p.profile.types=['staff'];
  saveRow(p,activeProfile(p),'trigger',{ids:['regular'],text:''});
  const copy=validateBackup(serializeBackup([p],sk),sk).projects[0];
  assert.deepEqual(copy.guide.drafting,p.guide.drafting);
  assert.equal(copy.fields.F19.text,skText);
  assert.equal(copy.guide.context.history[0].value,skText);
  assert.equal(activeProfile(copy),'process');
  assert.ok(draftFor(copy,activeProfile(copy)).trigger.ids.includes('regular'));
  copy.profile.types=['camera','staff'];
  assert.equal(flowCheck(copy,activeProfile(copy)).count,5);
});

test('Article 22 checks follow the actual effect and automation even without an AI model',()=>{
  for (const p of [make('no',['decision']),make('yes',['hiring'],['score']),make('yes',[],['read'])]) {
    assert.equal(ruleFor(p,'F33').cues[0].key,'effect');
    p.guide.cues={effect:'yes'};
    assert.ok(ruleFor(p,'F33').cues.some(c=>c.key==='automated'));
    p.guide.cues.automated='yes';
    for(const lang of ['sk','en'])assert.match(ruleFor(p,'F33',lang).prompt,/22/);
  }
});

test('Scope narrows tool examples while preserving explicit decisions and existing drafts',()=>{
  const profile='F14-07';
  const p=make('yes',['support'],['read']);
  const options=key=>availableRows(p,key,'en').flatMap(row=>row.options.map(o=>o.id));
  assert.match(ruleFor(p,'F22','en').prompt,/only read/);
  assert.ok(!options(profile).includes('send'));
  p.profile.capabilities.push('act');
  assert.ok(options(profile).includes('send'));
  saveRow(p,profile,'review',{ids:['send'],text:''});
  assert.equal(flowCheck(p,profile).scopeConflict,false);
  p.profile.capabilities=['score'];
  assert.equal(flowCheck(p,profile).scopeConflict,true);
  assert.ok(options('hiring').includes('reject'));
  assert.doesNotMatch(ruleFor(p,'F22','en').prompt,/agent|tool/);
});
