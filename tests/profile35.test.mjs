import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {assessmentView} from '../assets/scoped.js';
import {profileGap,mode,types} from '../assets/profile.js';
import {changeScope} from '../assets/profile-editor.js';
import {createScreening,continueToDpia,validateProject,serializeBackup,validateBackup,exportMarkdown,checkProject} from '../assets/model.js';
import {RULE_VERSION} from '../assets/adaptive.js';
import {newGuide} from '../assets/guide.js';
import {overviewFacts} from '../assets/overview.js';
import {screenIssues} from '../assets/screening.js';

const schema=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(schema('schema'),schema('schema.en'));
test.afterEach(()=>setLanguages('sk'));
const camera=()=>({types:['camera','staff'],ai:'no',capabilities:[]});
const caseFor=(profile=camera())=>Object.assign(createScreening(sk,'North'),{profile});
const plain=md=>md.replace(/\]\([^)]+\)/g,']');

test('SK and EN: the assessed scope survives screening, governs all reports and leaves the original source template intact',()=>{
  const p=caseFor(),original=JSON.stringify(sk);
  for(const lang of ['sk','en']){
    setLanguages(lang==='sk'?'en':'sk',lang);
    const screen=exportMarkdown(p,sk);
    assert.doesNotMatch(plain(screen),/\bAI\b/iu);
    assert.match(screen,lang==='en'?/CCTV/:/Kamery/);
  }
  continueToDpia(p);p.guide=newGuide();
  const before=JSON.stringify(p);
  for(const lang of ['en','sk']){
    setLanguages(lang==='en'?'sk':'en',lang);
    const projected=assessmentView(p,sk,lang);
    assert.equal(projected.nodes.length,45);
    assert.equal(projected.fields.length,57);
    assert.deepEqual(overviewFacts(p).unresolved.map(([id])=>id),projected.risks.map(r=>r.id));
    assert.deepEqual(checkProject(p,sk).filter(x=>x.path.startsWith('dispositions.')).map(x=>x.path.split('.')[1]),projected.risks.map(r=>r.id));
    assert.ok(!projected.risks.find(r=>r.id==='R11'));
    for(const mode of ['brief','plan','screening','dpia','audit','summary','full','all']){
      const report=exportMarkdown(p,projected,mode);
      assert.doesNotMatch(plain(report),/\bAI\b|\b(agent|agenta|agentov|agents|agentic|LLM|CAISI|training|memory|chatbot)\b|tréning|pamä[ťt]/iu,lang+' '+mode);
      assert.match(report,lang==='en'?/CCTV/:/Kamery/);
      if(mode==='audit'){
        assert.match(report,/edpb_guidelines_201903_video/);
        assert.equal(new Set(report.split(RULE_VERSION+' / ').slice(1).map(text=>text.slice(0,3)).filter(id=>/^F\d\d$/.test(id))).size,41);
        assert.doesNotMatch(report,/\bR11\b/);
      }
    }
  }
  assert.equal(JSON.stringify(p),before);assert.equal(JSON.stringify(sk),original);
});

test('Selecting no AI does not disable automated decision checks, and unknown cannot become a negative answer',()=>{
  const p=caseFor({ai:'unknown',types:['decision'],capabilities:[]});
  assert.ok(screenIssues(p).some(x=>x.message===profileGap(p,'sk')));
  changeScope(p,{ai:'no',types:['decision'],capabilities:[]},'en');
  assert.equal(profileGap(p,'en'),'');
  assert.equal(mode(p),'none');
  p.screening.criteria.decision.answer='yes';
  continueToDpia(p);
  p.guide=newGuide();
  const s=assessmentView(p,sk);
  assert.ok(s.fields.find(x=>x.id==='F33'));
  assert.ok(s.risks.find(x=>x.id==='R04'));
  assert.ok(s.controls.find(x=>x.id==='C05'));
  assert.equal(p.decision.state,'');
});

test('A scope change preserves facts, reopens pending conclusions and never edits a decision',()=>{
  const p=caseFor();
  p.screening.outcome='required';
  continueToDpia(p);
  p.guide=newGuide();
  Object.assign(p.fields.F19,{status:'answered',text:'Original workflow'});
  Object.assign(p.fields.F57,{status:'answered',text:'Earlier reasons'});
  p.decision.state='conditional';
  assert.equal(changeScope(p,camera(),'sk'),false);
  assert.equal(changeScope(p,{types:['camera'],ai:'yes',capabilities:['read','plan']},'sk'),true);
  assert.equal(mode(p),'agent');
  assert.equal(p.fields.F19.text,'Original workflow');
  assert.equal(p.fields.F57.status,'working');
  assert.equal(p.screening.recheck,true);
  assert.equal(p.screening.outcome,'required');
  assert.equal(p.decision.state,'conditional');
  assert.equal(p.guide.changes.length,1);
  assert.match(exportMarkdown(p,sk,'brief'),/Podklady sa zmenili/);
  const backup=serializeBackup([p],assessmentView(p,sk));
  assert.deepEqual(validateBackup(backup,sk).projects,[p]);
});

test('Profiled backups require a known, consistent description in version 7',()=>{
  const p=caseFor();
  const b=JSON.parse(serializeBackup([p],sk));
  assert.equal(b.version,7);
  assert.throws(()=>validateBackup(JSON.stringify({...b,version:6}),sk));
  for(const patch of [{ai:null},{ai:'true'},{types:['bogus']},{types:['it','it']},{types:['toString']},{capabilities:['read']},
    {ai:'yes',capabilities:['nosuch']},{executable:true}]){
    assert.throws(()=>validateProject({...p,profile:{...p.profile,...patch}},sk));
  }
  for(const type of Object.keys(types))validateProject({...p,profile:{...p.profile,types:[type]}},sk);
  delete p.profile;
  assert.equal(mode(p),'legacy');assert.equal(JSON.parse(serializeBackup([p],sk)).version,6);
});
