import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  createScreening, continueToDpia, createProject, validateBackup, prepareImport,
  serializeBackup, checkProject, exportMarkdown, reviewProject
} from '../assets/model.js';
import {complete, newGuide} from '../assets/guide.js';
import {setLanguages} from '../assets/i18n.js';
import {projectedSheet} from '../assets/projections.js';
import {renderMarkdown, configureSources} from '../assets/markdown.js';
import {
  freshScreening, freshCountry, criteriaLabels, legalLabels, screenIssues, screenText, screenPrompts
} from '../assets/screening.js';

const schema = JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url),'utf8'));
const country = name => Object.assign(freshCountry(),{
  country:name, authority:'Fiktívny úrad '+name, scope:'Podpora obyvateľov', required:'no', excluded:'absent',
  source:'Kontrola zoznamov '+name, date:'2026-03-15', reason:'Postup nespadá do zverejnených prípadov.'
});
function filled() {
  const p = createScreening(schema,'Triedenie podnetov');
  const s = p.screening;
  Object.assign(s,{
    controller:'Mesto A', operation:'Triedenie podnetov obyvateľov',sector:'Miestna správa',
    outcome:'voluntary',reason:'Overiť riziká pri skúšobnej prevádzke.',author:'Eva',date:'2026-03-16',
    dpo:'Odporúča posúdenie pri skúšobnej prevádzke.',owner:'Vedúci oddelenia',review:'Zmena príjemcov',
    countries:[country('Štát A')]
  });
  for (const [k,v] of Object.entries({...s.criteria,...s.legal})) {
    if (['prior','extra'].includes(k)) continue;
    Object.assign(v,{answer:'no',reason:'Odôvodnenie k bodu '+k,source:'Zápis z kontroly '+k});
  }
  return p;
}

test('Samostatný screening začína prázdny a počet kritérií neurčuje výsledok',()=>{
  const p = createScreening(schema,'Prvé posúdenie');
  const s = p.screening;
  assert.equal(Object.keys(criteriaLabels).length,9);
  assert.deepEqual(Object.keys(s.criteria),Object.keys(criteriaLabels));
  assert.deepEqual(Object.keys(s.legal),Object.keys(legalLabels));
  assert.equal(s.countries.length,0);
  assert.equal(s.outcome,'');
  for (const row of [...Object.values(s.criteria), ...Object.values(s.legal)])
    assert.deepEqual(row,{answer:'',reason:'',source:''});
  assert.deepEqual([...new Set(screenIssues(p).map(i=>i.step))],[1,2,3,4,5]);
  assert.ok(checkProject(p,schema).every(x=>x.route.startsWith('screening/')));
  for (const k of Object.keys(s.criteria)) {
    s.criteria[k].answer='yes';
    s.criteria[k].reason='Fiktívny dôvod';
    const result = reviewProject(p,schema);
    assert.equal(result.authorizesStart,false);
    assert.equal(result.certifiesCompliance,false);
    assert.equal(s.outcome,'');
  }
  assert.match(exportMarkdown(p,schema),/Rozpracované/);
  const completed = filled();
  assert.ok(screenIssues(completed).some(x=>x.step===5 && /deväť/.test(x.message)));
  completed.screening.zeroReviewed=true;
  assert.deepEqual(screenIssues(completed),[]);
  assert.equal(checkProject(completed,schema).length,0);
  delete completed.screening.zeroReviewed;
  completed.screening.criteria.scale.answer='open';
  assert.equal(screenIssues(completed)[0].step,2);
  assert.equal(completed.screening.outcome,'voluntary');
});

test('Neoverený zoznam druhého štátu zostane otvorený v oboch kartách, súhrne i samostatnom zázname',()=>{
  const p = filled();
  p.screening.countries.push({...country('Štát B'),required:'open'});
  p.screening.criteria.sensitive.answer='yes';
  assert.match(screenText(p),/citlivé alebo veľmi osobné údaje/);
  assert.match(screenText(p),/čl. 35 ods. 4 – Nie/);
  const before = structuredClone(p.screening);
  assert.equal(screenIssues(p).length,1);
  assert.equal(screenIssues(p)[0].step,4);
  assert.match(screenText(p),/Štát B · zoznamy ešte preverujeme/);
  assert.match(screenPrompts(p).v3,/Preverujeme/);
  const standAlone = exportMarkdown(p,schema);
  assert.match(standAlone,/Štát B · Preverte zoznam/);
  continueToDpia(p);
  assert.deepEqual(before,p.screening);
  assert.equal(p.screenOnly,undefined);
  assert.equal(complete(p,'F09'),false);
  assert.equal(projectedSheet(p,'k02').status,'working');
  assert.match(projectedSheet(p,'k02').prompts.v3,/Štát B/);
  assert.equal(exportMarkdown(p,schema,'screening'),standAlone);
  for (const mode of ['summary','full','audit']) {
    const doc = exportMarkdown(p,schema,mode);
    assert.match(doc,/Štát B/);
    assert.match(doc,/Preverte zoznam/);
  }
  p.screening.countries[1].required='no';
  assert.equal(complete(p,'F09'),true);
  assert.equal(projectedSheet(p,'k02').status,'answered');
  assert.doesNotMatch(exportMarkdown(p,schema,'screening'),/Preverte zoznam/);
  assert.equal(p.worksheets.k02.prompts.v3,'');
  p.screening.countries[1].excluded='yes';
  p.screening.countries[1].required='yes';
  assert.ok(screenIssues(p).some(x=>x.step===4 && x.message.includes('oboch zoznamoch')));
  assert.ok(screenIssues(p).some(x=>x.step===5 && x.message.includes('rozchádza')));
});

test('Výnimka podľa čl. 35 ods. 10 ostáva podmienená všetkými odpoveďami a podkladmi',()=>{
  const p = filled();
  const s = p.screening;
  s.zeroReviewed=true;
  s.outcome='exempt';
  const conflict = () => screenIssues(p).some(i=>i.step===5 && i.message.includes('výnimku'));
  assert.ok(conflict());
  s.legal.law.answer='yes';
  s.legal.prior={answer:'yes',reason:'Rovnaká operácia',source:'Dôvodová správa'};
  s.legal.extra={answer:'yes',reason:'Vyžaduje sa',source:'Predpis Z'};
  assert.ok(conflict());
  s.legal.extra={answer:'no',reason:'Nevyžaduje sa',source:''};
  assert.ok(screenIssues(p).some(i=>i.step===3 && i.message.includes('zdroj')));
  s.legal.extra.source='Stanovisko k predpisu';
  assert.deepEqual(screenIssues(p),[]);
  s.legal.law.answer='no';
  assert.ok(conflict());
  assert.ok(screenIssues(p).some(i=>i.step===3 && i.message.includes('ponechanú odpoveď')));
  assert.match(exportMarkdown(p,schema),/Stanovisko k predpisu/);
  assert.equal(s.outcome,'exempt');
});

test('Výslovný prípad podľa čl. 35 ods. 3 vyvolá kontrolu rozporného záveru aj bez výlučnej automatizácie',()=>{
  const p = filled();
  p.screening.outcome='unnecessary';
  p.screening.legal.a.answer='yes';
  assert.ok(screenIssues(p).some(i=>i.step===5 && i.message.includes('rozchádza')));
  assert.equal(p.screening.outcome,'unnecessary');
  p.screening.outcome='required';
  assert.ok(screenIssues(p).some(i=>i.step===3));
  p.screening.criteria.scoring.answer='yes';
  p.screening.legal.high.answer='yes';
  assert.deepEqual(screenIssues(p),[]);
  p.screening.legal.previous.answer='yes';
  p.screening.legal.previous.source='';
  assert.ok(screenIssues(p).some(i=>i.step===3));
});

test('Samostatný dokument zachová odborné doplnenia, zdroje a otvorené úlohy bez ostatných údajov DPIA',()=>{
  const p = filled();
  p.guide=newGuide();
  p.guide.tasks.push({field:'F09',id:'t_123456789012',question:'Overiť dátum listu',owner:'Tím',due:'',reply:'',done:false});
  p.fields.F09.status='na';
  p.fields.F09.reason='Pôvodný dôvod vylúčenia';
  p.worksheets.k02.prompts.v0='Starý ručný záznam';
  p.fields.F10.text='NEZDIEĽAŤ';
  p.screening.operation='[Klik](https://bad.invalid/) <img src=x> https://bad.invalid/ www.bad.invalid x@bad.invalid';
  const before=structuredClone(p);
  const md = exportMarkdown(p,schema);
  assert.match(md,/Starý ručný záznam/);
  assert.match(md,/Pôvodný dôvod vylúčenia/);
  assert.match(md,/Overiť dátum listu/);
  assert.match(md,/označená ako vylúčená/);
  assert.match(md,/WP248 rev.01/);
  assert.match(md,/DT014/);
  assert.match(md,/GDPR/);
  assert.doesNotMatch(md,/NEZDIEĽAŤ/);
  configureSources(schema.materials);
  const html = renderMarkdown(md);
  assert.match(html,/href="#library\/[^"]+\/f09"/);
  assert.match(html,/href="#library\/[^"]+\/k02"/);
  assert.doesNotMatch(html,/<img|href="[^"]*bad\.invalid/);
  assert.deepEqual(p,before);
});

test('Kontrola zálohy zachová screening a odmietne cudzie odpovede, neplatné dátumy a poškodené záznamy',()=>{
  const p = filled();
  const raw = serializeBackup([p],schema);
  const b = validateBackup(raw,schema);
  assert.equal(b.version,6);
  assert.deepEqual(b.projects[0],p);
  const [copy] = prepareImport(b.projects,schema);
  assert.deepEqual(copy.screening,p.screening);
  assert.notEqual(copy.id,p.id);
  for (const change of [
    q=>q.screening.criteria.scale.answer='yes!',
    q=>q.screening.legal.extra.answer='constructor',
    q=>q.screening.countries[0].date='2026-02-29',
    q=>q.screening.countries[0].source=12,
    q=>q.screening.outcome='mandatory',
    q=>q.screening.countries[0].excluded='undecided',
    q=>q.screening.countries=Array(31).fill(country('Štát')),
    q=>q.screening.criteria.extra={answer:'yes',reason:'',source:''},
    q=>delete q.screening.legal.law,
    q=>delete q.screening
  ]) {
    const invalid=JSON.parse(raw);
    change(invalid.projects[0]);
    assert.throws(()=>validateBackup(JSON.stringify(invalid),schema));
  }
  b.version=5;
  assert.throws(()=>validateBackup(JSON.stringify(b),schema));
  const other = createProject(schema,'Bez posúdenia');
  assert.deepEqual(screenIssues(other),[]);
  assert.equal(screenText(other),'');
  assert.deepEqual(createScreening(schema,'Ďalší').screening,freshScreening());
});

test('Ručná karta aj screening majú vždy jednotný stav bez starého prepínača',()=>{
  const manual = createProject(schema,'Odborné vyplnenie');
  manual.guide = newGuide();
  manual.fields.F09.status='answered';
  manual.fields.F09.text='Vlastné závery odborníka';
  const sheet=manual.worksheets.k02;
  sheet.status='answered';
  for(const key of Object.keys(sheet.prompts)) sheet.prompts[key]='Dôvod '+key;
  assert.equal(complete(manual,'F09'),true);
  assert(!checkProject(manual,schema).some(x=>x.path.startsWith('fields.F09') || x.path.startsWith('worksheets.k02')));
  sheet.prompts.v3='';
  assert.equal(complete(manual,'F09'),false);
  assert(checkProject(manual,schema).some(x=>x.path==='worksheets.k02.prompts.v3'));
  const paired=continueToDpia(filled());
  paired.screening.zeroReviewed=true;
  paired.fields.F09.status='working';
  paired.fields.F09.text='Doplnenie';
  assert.equal(complete(paired,'F09'),true);
  assert(!checkProject(paired,schema).some(x=>x.path.startsWith('fields.F09') || x.path.startsWith('worksheets.k02')));
  assert.match(exportMarkdown(paired,schema,'audit'),/F09 — [^\n]+Zaznamenané/);
  paired.worksheets.k02.status='na';
  assert(!complete(paired,'F09'));
});

test('Vlastné adresy sa v dokumentoch zobrazia ako text a zostanú v zálohe',()=>{
  const p=continueToDpia(filled());
  p.screening.operation='https://ukazka.invalid/test www.ukazka.invalid a@ukazka.invalid';
  configureSources(schema.materials);
  for(const mode of ['screening','all','summary','audit','full']) {
    const html=renderMarkdown(exportMarkdown(p,schema,mode));
    assert.match(html,/ukazka\.invalid/);
    assert.doesNotMatch(html,/href="[^"]*ukazka\.invalid/);
  }
  assert.equal(validateBackup(serializeBackup([p],schema),schema).projects[0].screening.operation,p.screening.operation);
});

test('HireFast refuses a clean negative with placeholders and flags the description without inventing answers',()=>{
  const p=filled(),s=p.screening;
  s.outcome='unnecessary';
  s.operation='AI dáva životopisom skóre od 0 do 100 a automaticky zamietne uchádzačov pod 40 bodov.';
  s.countries[0].source='internet';
  for(const row of Object.values(s.criteria)) row.reason='Netýka sa nás.';
  const before=structuredClone(s);
  const issues=screenIssues(p);
  assert.equal(issues.filter(x=>x.step===2).length,9);
  assert.ok(issues.some(x=>x.step===4 && x.message.includes('internet')));
  assert.ok(issues.some(x=>x.step===5 && x.message.includes('deväť')));
  try {
    for (const lang of ['sk','en']) {
      setLanguages('sk',lang);
      const doc=exportMarkdown(p,schema,'screening');
      assert.match(doc,lang==='sk'?/Rozpracované/:/In progress/);
      assert.match(doc,lang==='sk'?/slovnú pomôcku/:/keyword hint/);
      assert.match(doc,lang==='sk'?/neporovnala/:/has not checked/);
      assert.match(doc,lang==='sk'?/zraniteľnom postavení/:/vulnerable position/);
      assert.doesNotMatch(doc,/Nezistili sme dôvod|No ground for a mandatory DPIA identified/);
    }
  } finally {setLanguages('sk');}
  assert.deepEqual(s,before);
});

test('Legacy records reopen zero-indicator review, the check and stale reasons survive JSON restore',()=>{
  const p=filled(),s=p.screening;
  const roundtrip=()=>validateBackup(serializeBackup([p],schema),schema).projects[0];
  assert.ok(screenIssues(roundtrip()).some(x=>/deväť/.test(x.message)));
  s.zeroReviewed=true;
  assert.deepEqual(screenIssues(roundtrip()),[]);
  s.criteria.scale.reviewReason='yes';
  assert.equal(screenIssues(roundtrip())[0].step,2);
  assert.match(exportMarkdown(p,schema),/Dôvod zo skoršej odpovede/);
  assert.match(screenPrompts(p).v5,/Dôvod zo skoršej odpovede/);
  for(const patch of [x=>x.zeroReviewed=false,x=>x.zeroReviewed=1,x=>x.criteria.scoring.answer='yes',
    x=>x.criteria.scale.reviewReason='maybe',x=>x.criteria.scale.reason='']){
    const invalid=JSON.parse(serializeBackup([p],schema));
    patch(invalid.projects[0].screening);
    assert.throws(()=>validateBackup(JSON.stringify(invalid),schema));
  }
});
