import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScreening,exportMarkdown} from '../assets/model.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {screenText,screenPrompts,screenIssues,guidanceFor} from '../assets/screening.js';
import {criminalHint,descriptionHint} from '../assets/screen-advice.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const {sk}=registerEditions(read('schema'),read('schema.en'));
test.afterEach(()=>setLanguages('sk'));
function example(type='other') {
  const p=createScreening(sk,'Pilot');
  p.profile={ai:'no',types:[type],capabilities:[]};
  p.screening.operation='Pilot';
  for(const row of Object.values(p.screening.criteria))Object.assign(row,{answer:'no',reason:'Checked the input list.'});
  return p;
}

test('Article 10 hints cover inflections and both input languages without inferring an answer',()=>{
  const p=example(),s=p.screening;
  for(const lang of ['sk','en']) {
    setLanguages(lang);
    const guidance=guidanceFor(p),issues=screenIssues(p);
    const pattern=lang==='sk'?/Článok 10 GDPR.*čl\. 9.*čl\. 6 ods\. 1.*primeranými zárukami/:/Article 10.*Article 9.*Article 6\(1\).*appropriate safeguards/;
    for (const text of [
      'Výpis z registra trestov','REGISTER TRESTOV','V registri trestov',
      'Trestný čin','Údaje o trestných činoch','trestnom konani','Trestná činnosť',
      'Údaje o odsúdeniach','Odsudenie','Preverenie bezúhonnosti',
      'Criminal records check','criminal-record checks','CRIMINAL OFFENCES','Criminal offenses',
      'Criminal convictions','Criminal history','Conviction data','Offence records'
    ]) {
      s.operation=text;
      const before=structuredClone(p);
      assert.match(descriptionHint(s,lang),pattern,text);
      assert.deepEqual(guidanceFor(p),guidance,text);
      assert.deepEqual(screenIssues(p),issues,text);
      assert.deepEqual(p,before,text);
    }
  }
});

test('Unrelated uses, an open question and a confirmed review do not raise a negative answer hint',()=>{
  const s=example().screening;
  for(const text of ['Register podaní','Trestný kop','Trestné body v súťaži','Záznam o pracovnom úraze',
    'Religious convictions','Criminal defence lawyer directory','Offensive language','Core records']) {
    s.operation=text;
    assert.equal(criminalHint(s),'',text);
    assert.equal(descriptionHint(s,'en'),'',text);
  }
  s.operation='Výpis z registra trestov';
  for(const answer of ['','open','yes']){
    s.criteria.sensitive.answer=answer;
    assert.ok(criminalHint(s,'en'));
    assert.equal(descriptionHint(s,'en'),'');
  }
  Object.assign(s.criteria.sensitive,{answer:'no',scopeReview:true});
  assert.equal(descriptionHint(s,'sk'),'');
});

test('A separate Article 10 cue survives an Article 9 scope warning and links to the fixed source in either report language',()=>{
  const p=example('biometric'),s=p.screening;
  s.operation='Criminal records check and fingerprint identification';
  for(const lang of ['sk','en']) {
    const link='https://eur-lex.europa.eu/legal-content/'+lang.toUpperCase()+'/TXT/PDF/?uri=CELEX%3A02016R0679-20160504#page=11';
    setLanguages(lang);
    const pattern=lang==='sk'?/Článok 10 GDPR/:/GDPR Article 10/;
    assert.ok(guidanceFor(p).checks.some(c=>c.scopeKey==='sensitive'));
    assert.match(screenText(p),pattern);
    assert.match(screenPrompts(p).v7,pattern);
    setLanguages(lang==='sk'?'en':'sk',lang);
    const doc=exportMarkdown(p,sk,'screening');
    assert.match(doc,pattern);
    assert.equal(doc.split(link).length,2);
    assert.ok(!exportMarkdown(example(),sk,'screening').includes(link));
  }
});
