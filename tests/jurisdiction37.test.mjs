import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,exportMarkdown} from '../assets/model.js';
import {fieldGap,newGuide} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {registerEditions} from '../assets/editions.js';
import {freshCountry,freshScreening} from '../assets/screening.js';
import {sensitiveGap,specialDataNote,workplaceCheck,isSlovakia} from '../assets/jurisdiction.js';
import {profileGap} from '../assets/profile.js';
import {scopeText,reportNotes} from '../assets/scope.js';
import {independenceHint} from '../assets/rating-tools.js';
import {actionDate} from '../assets/report-actions.js';

const read = name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(read('schema'),read('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function example(...types){
  const p=Object.assign(createProject(sk,'Pilot'),{guide:newGuide(),screening:freshScreening(),
    profile:{ai:'no',types,capabilities:[]}});
  p.screening.countries.push({...freshCountry(),country:'Ireland'});
  return p;
}

test('Jurisdiction follows one or more countries, not the report or UI language',()=>{
  for (const id of ['Slovakia','SK','Slovensko',' Slovenská  republika ','Slovak Republic'])assert.ok(isSlovakia(id));
  for (const id of ['SI','Slovenia','SK branch','Ireland',''])assert.ok(!isSlovakia(id));
  for (const lang of ['en','sk']) {
    setLanguages(lang==='en'?'sk':'en',lang);
    const p=example('gps');
    assert.equal(workplaceCheck(p),false);
    assert.doesNotMatch(exportMarkdown(p,sk,'dpia'),/339\/2026/);
    p.screening.countries.push({...freshCountry(),country:'SK'});
    assert.equal(workplaceCheck(p),true);
    const result=exportMarkdown(p,sk,'dpia');
    assert.match(result,lang==='en'?/1 January 2027/:/1\. januára 2027/);
    assert.match(result,/339\/2026/);
    p.profile.types=['marketing'];
    assert.equal(workplaceCheck(p),false);
  }
});
test('Excluding sensitive data needs a documented, current check in step 3',()=>{
  for (const type of ['health','biometric']) {
    const p=example(type);
    p.guide.signals={F13:'no'};
    assert.match(fieldGap(p,'F13'),/citlivých údajoch/i);
    assert.match(specialDataNote(p,'en'),/Article 9/);
    const a=p.fields.F27;
    Object.assign(a,{status:'answered',text:'Checked the input list and excluded the category.'});
    assert.ok(sensitiveGap(p,'en'));
    p.guide.facts={...p.guide.facts,sensitive:'reviewed'};
    assert.equal(sensitiveGap(p,'en'),'');
    p.guide.cues={special:'yes'};
    assert.match(sensitiveGap(p,'en'),/conflicts/);
    p.guide.cues={special:'no'};
    a.choices=['F27-01'];
    assert.ok(sensitiveGap(p));
    a.choices=[];
    p.guide.routing={F27:{stale:true}};
    assert.ok(sensitiveGap(p));
    p.guide.routing={};
    p.guide.tasks=[{field:'F27',done:false}];
    assert.ok(sensitiveGap(p));
    p.guide.tasks[0].done=true;
    assert.equal(sensitiveGap(p),'');
  }
});
test('An unknown AI setting prompts verification without implying a prior launch decision',()=>{
  const p=example('camera');
  for(const lang of ['sk','en']){
    setLanguages(lang);
    p.profile.ai='no';
    assert.doesNotMatch(scopeText(lang,p),/2024\/1689/);
    p.profile.ai='unknown';
    assert.ok(profileGap(p,lang));
    assert.match(reportNotes(p,'brief',lang),/2024\/1689/);
    const result=exportMarkdown(p,sk,'brief');
    assert.doesNotMatch(result,/pôvodné rozhodnutie|previous decision|earlier decision/i);
  }
});
test('The independence hint handles shared roles, not substrings',()=>{
  assert.match(independenceHint('Správca IT','Správca IT spolu s vedúcim skladu'),/nestrannosť/);
  assert.match(independenceHint('IT lead','Operations and IT lead','en'),/impartiality/);
  assert.equal(independenceHint('IT','IT director','en'),'');
  assert.equal(independenceHint('IT','','sk'),'');
});
test('Decision dates use the report locale and never guess a free-form or invalid day',()=>{
  setLanguages('en','sk');
  assert.equal(actionDate('2027-01-08'),'8. januára 2027');
  assert.equal(actionDate('8. 1. 2027'),actionDate('2027-01-08'));
  setLanguages('sk','en');
  assert.equal(actionDate('08.01.2027'),'8 January 2027');
  for(const val of ['31. 2. 2027','2027-02-29','01/02/2027','Q3',undefined])assert.equal(actionDate(val),val);
});
