import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerEditions} from '../assets/editions.js';
import {createProject,exportMarkdown,serializeBackup,validateBackup} from '../assets/model.js';
import {setLanguages} from '../assets/i18n.js';
import {freshCountry,freshScreening,screenIssues,guidanceFor,screenText} from '../assets/screening.js';
import {skListGuidance} from '../assets/screen-profile.js';
import {slovakCheck,slovakLaw} from '../assets/jurisdiction.js';
import {platformRelevant} from '../assets/platform-work.js';
import {offenceCue,criminalHint} from '../assets/screen-advice.js';
import {ruleFor} from '../assets/adaptive-rules.js';
import {scopedFields} from '../assets/universal-fields.js';
import {employmentConsent,consentNote,legalLinks,reportNotes} from '../assets/scope.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(read('schema'),read('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function demo(...types){
  const p=createProject(sk,'Pilot');
  p.profile={ai:'no',types,capabilities:[]};
  p.screening=freshScreening();
  p.screening.countries.push({...freshCountry(),country:'Ireland'});
  return p;
}

test('Article 10 cues are bilingual, ask about nature and penalty, and never decide the legal classification',()=>{
  const p=demo('other');
  Object.assign(p.fields.F27,{status:'na',reason:'Záznam ukazuje priebeh udalosti, nie odsúdenie.'});
  assert.equal(offenceCue(p),false);
  p.fields.F13.text='Opis priestupku a výška pokuty';
  Object.assign(p.fields.F27,{status:'na',reason:'Iba priestupky.'});
  const before=JSON.stringify(p);
  const fields=scopedFields(p,sk,'sk').fields;
  assert.match(fields.find(f=>f.id==='F27').question,/priestupky/);
  for(const key of ['F13-06','F27-03'])assert.match(fields.flatMap(f=>f.options).find(o=>o.id===key).label,/priestup/);
  for(const lang of ['sk','en']){
    setLanguages(lang);
    for(const text of ['Register priestupkov','priestupkové konania','Evidence of administrative offences','Register of traffic offenses']){
      const hint=criminalHint({operation:text},lang);
      assert.match(hint,/C-439\/19/);
      assert.match(hint,lang==='en'?/nature of the offence.*penalty.*35\(3\)\(b\)/:/povahu skutku.*sankcie.*35 ods\. 3/);
    }
    assert.ok(offenceCue(p));
    assert.match(ruleFor(p,'F27',lang).reason,/C-439\/19/);
    assert.match(reportNotes(p,'dpia',lang),/C-439\/19/);
  }
  assert.equal(JSON.stringify(p),before);
});

test('A platform keyword is a prompt. Only an explicit confirmation establishes the sector ground and duties.',()=>{
  const p=demo('gps','staff'),s=p.screening;
  s.operation='GPS on in-house delivery vans';
  assert.equal(platformRelevant(p),false);
  assert.notEqual(guidanceFor(p).kind,'required');
  s.operation='Digitálna platforma prideľuje kuriérom objednávky';
  assert.equal(platformRelevant(p),true);
  assert.ok(guidanceFor(p).checks.some(c=>c.step===4 && c.text.includes('2024/2831')));
  assert.notEqual(guidanceFor(p).kind,'required');
  s.platform='no';
  assert.equal(platformRelevant(p),false);
  assert.notEqual(guidanceFor(p).kind,'required');
  s.platform='open';
  assert.ok(screenIssues(p).some(c=>c.step===4 && c.message.includes('2024/2831')));
  s.platform='yes';
  for(const lang of ['sk','en']){
    setLanguages(lang);
    s.countries[0].country='Ireland';
    assert.equal(guidanceFor(p).kind,'required');
    assert.match(screenText(p),/2024\/2831/);
    assert.doesNotMatch(screenText(p),/262\/2026/);
    assert.match(screenText(p),lang==='en'?/representatives.*Only a human/:/zástupcov.*iba človek/);
    assert.match(ruleFor(p,'F53',lang).prompt,lang==='en'?/representatives/:/zástupcov/);
    Object.assign(p.fields.F53,{status:'answered',choices:['F53-04'],text:'No responses.'});
    assert.equal(ruleFor(p,'F53',lang).conflict,true);
    assert.equal(ruleFor(p,'F54',lang).kind,'ask');
    Object.assign(p.fields.F53,{status:'',choices:[],text:''});
    s.countries[0].country='Slovensko';
    const doc=exportMarkdown(p,sk,'screening');
    assert.match(doc,/262\/2026/);
    assert.match(doc,/2026\/262\/20261202/);
    assert.match(doc.replaceAll('\\',''),lang==='en'?/9\(5\)/:/9 ods\. 5/);
    assert.match(exportMarkdown(p,sk,'dpia'),/2024\/2831/);
  }
  assert.equal(validateBackup(serializeBackup([p],sk),sk).projects[0].screening.platform,'yes');
  s.platform='inferred';
  assert.throws(()=>serializeBackup([p],sk));
});

test('The Slovak list covers 13 entries and preserves the additional criteria and alternatives',()=>{
  const p=demo('decision');
  for(const lang of ['sk','en']){
    const all=skListGuidance(p,lang,true),shown=skListGuidance(p,lang);
    assert.equal(all.length,13);
    [1,2,3,4,10,11].forEach(n=>assert.match(all[n-1],/WP248/));
    [6,7].forEach(n=>{
      assert.ok(shown.includes(all[n-1]));
      assert.match(all[n-1],lang==='en'?/systematic or large-scale/:/systematickým.*alebo.*veľkom rozsahu/);
    });
    assert.match(all[3],/14.*5.*b\).*c\).*d\)/);
    assert.match(all[12],lang==='en'?/private security/:/bezpečnostné služby/);
  }
});

test('Slovak transitional and municipal prompts depend on jurisdiction and topic, not language',()=>{
  const p=demo('camera');
  for(const lang of ['sk','en']){
    p.screening.countries[0].country='Ireland';
    assert.equal(slovakCheck('F20',p,lang),'');
    p.screening.countries[0].country='SK';
    p.screening.controller='Sklad Breza';
    assert.doesNotMatch(reportNotes(p,'dpia',lang),/15 (days|dní)/);
    p.screening.controller='Obec Lipová';
    assert.match(reportNotes(p,'dpia',lang),/15 (days|dní).*72/);
    assert.match(slovakCheck('F25',p,lang),/§+ 4/);
    assert.match(slovakCheck('F13',p,lang),/4.*3/);
    assert.match(slovakCheck('F51',p,lang),/55.*6/);
    assert.match(slovakCheck('F24',p,lang),/55.*8/);
    assert.match(slovakCheck('F38',p,lang),/55.*7/);
    assert.match(slovakLaw(lang),/18\/2018.*2.*5.*339\/2026/);
    const links=Object.fromEntries(legalLinks(lang).map(x=>[x.id,x.url]));
    assert.ok(links.SK13.includes('20261202'));
    for(const id of ['ART9','ART10'])assert.ok(links[id].includes('/'+lang.toUpperCase()+'/TXT/PDF/?uri=CELEX%3A02016R0679-20160504'));
    assert.ok(links.VIDEO_LAW.endsWith('#page=9'));
    assert.ok(links.VIDEO_RIGHTS.endsWith('#page=22'));
    assert.ok(links.VIDEO_INFO.endsWith('#page=26'));
    assert.ok(links.VIDEO.endsWith('#page=28'));
  }
});

test('Workplace consent warning follows the selected basis for the relevant purpose',()=>{
  const p=demo('hiring');
  p.fields.F25.choices=['F25-06'];
  p.fields.F25.text='Súhlas nepoužívame. We do not rely on consent for applicants.';
  assert.equal(employmentConsent(p),false);
  for(const lang of ['sk','en'])assert.ok(!reportNotes(p,'dpia',lang).includes(consentNote(lang)));
  p.fields.F25.choices.push('F25-01');
  assert.equal(employmentConsent(p),true);
  p.purposes=[{name:'Applicant evaluation',basis:'f'},{name:'Customer newsletter',people:'Employees',basis:'a'}];
  assert.equal(employmentConsent(p),false);
  p.purposes[0].basis='a';
  assert.equal(employmentConsent(p),true);
  assert.equal(employmentConsent(p,p.purposes[0]),true);
  assert.equal(employmentConsent(p,p.purposes[1]),false);
});
