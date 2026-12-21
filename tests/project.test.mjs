import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createLocalizer, exportName, releasedLocales } from '../assets/i18n.js';
import { createDeployment, assessmentRegistry, freshSystem, actionTypes, authorities, systemKinds } from '../assets/project.js';
import { actionLabels, authorityLabels, kindLabels, systemDescription } from '../assets/system.js';
import { asCase, dpiaModule, createProject, createRisk, createControl, exportMarkdown, serializeBackup, validateBackup, prepareImport } from '../assets/model.js';
import { checks, complete, newGuide, suggested, fieldText } from '../assets/guide.js';
const schema = JSON.parse(readFileSync(new URL('../data/schema.json', import.meta.url)));
const make = () => Object.assign(createProject(schema, 'Klasifikácia'), {guide: newGuide()});
const finance = () => ({kind:'agent',actions:[{type:'finance',authority:'automatic',description:'Dlh do 300 €'}]});

test('Rozhranie, správa a znenie zdroja majú samostatné nastavenia', () => {
  const { t,tr,formatDate } = createLocalizer({ui:'sk-SK', report:'en-IE'});
  assert.equal(t('nav.home','Moje DPIA'),'Moje DPIA');
  assert.equal(tr('nav.home','Moje DPIA'),'My DPIAs');
  assert.equal(tr('overview.unnamed','Riziko {n}',{n:'$1'}),'Risk $1');
  assert.equal(tr('missing','Zdroj'),'Zdroj');
  assert.equal(formatDate('2026-03-04','report'),new Intl.DateTimeFormat('en-IE').format(new Date('2026-03-04')));
  assert.deepEqual(releasedLocales.report,['sk','en']);
  const p = make();
  p.system = finance();
  const original = JSON.stringify(p);
  assert.match(fieldText(p,schema.fields.find(f=>f.id==='F19'),tr),/Financial action.*Dlh do 300 €/);
  assert.equal(JSON.stringify(p), original);
  assert.equal(exportName('all','md',new Date(2026,1,1)),'dpia-all-2026-02-01.md');
  const custom = createLocalizer({ui:'pl',report:'de',packs:{
    pl:{n:{one:'{count} rekord', few:'{count} rekordy', many:'{count} rekordów',other:'{count}'}},
    de:{n:'{count} Einträge'}}});
  assert.equal(custom.t('n','',{count:2}),'2 rekordy');
  assert.equal(custom.t('n','',{count:5}),'5 rekordów');
  assert.equal(custom.tr('n','',{count:2}),'2 Einträge');
  assert.equal(custom.t('constructor','bezpečné'),'bezpečné');
});

test('Samostatný modul môže vzniknúť bez DPIA a bez prebratia stupnice či rozhodnutia',()=>{
  // Synthetic module tests isolation only. No draft legal questionnaire is offered.
  const independent = {id:'sample', scale: ()=>'independent',
    create:()=>({outcome:''}), review:(shared,item)=>item.outcome,
    report:(shared,item)=>shared.name+' '+item.outcome};
  const shared = createDeployment('Klasifikácia');
  shared.system = finance();
  const only = assessmentRegistry([independent]);
  const single = only.create(shared, ['sample']);
  assert.deepEqual(Object.keys(single.assessments), ['sample']);
  assert.throws(()=>only.create(shared,['dpia']));
  const all = assessmentRegistry([dpiaModule(schema),independent]);
  assert.throws(()=>all.report(single, 'dpia'));
  assert.throws(()=>all.create(shared, ['sample','sample']));
  const combined = all.create(shared,['sample','dpia']);
  combined.assessments.sample.outcome='výsledok';
  assert.equal(all.review(combined,'sample'),'výsledok');
  assert.equal(all.report(combined,'sample'),'Klasifikácia výsledok');
  assert.equal(all.review(combined,'dpia').authorizesStart,false);
  assert.equal(all.scale('dpia')('Z4','P4'),'critical');
  assert.equal(all.scale('sample')(),'independent');
  const summary=all.report(combined,'dpia','summary');
  assert.match(summary,/Dlh do 300 €/);
  assert.doesNotMatch(summary,/Klasifikácia výsledok/);
  const p = createProject(schema,'Profil');
  p.system = shared.system;
  assert.equal(p.guide, undefined);
  const restored = validateBackup(serializeBackup([p],schema),schema).projects[0];
  assert.deepEqual(asCase(restored).shared.system, shared.system);
  assert.ok(!Object.hasOwn(asCase(restored).assessments.dpia,'system'));
  assert.throws(()=>all.report(combined,'fria'));
});

test('Záloha systému povoľuje len známe polia a údaje bez ohľadu na jazyk',()=>{
  for (const [ids,labels] of [[systemKinds,kindLabels],[actionTypes,actionLabels],[authorities,authorityLabels]])
    assert.deepEqual(Object.keys(labels),['',...ids]);
  const p = make();
  p.system = finance();
  p.system.actions[0].description += ' · αίτημα / заявление';
  const raw = serializeBackup([p],schema);
  const restored = validateBackup(raw,schema);
  assert.equal(restored.version,5);
  const [copy] = prepareImport(restored.projects,schema);
  assert.notEqual(copy.id,p.id);
  assert.deepEqual(copy.system,p.system);
  for (const mutate of [s=>s.kind='custom',s=>s.actions[0].authority='always',s=>s.actions[0].type='exec',
    s=>s.actions[0].description=123,s=>s.actions[0].extra='x',s=>s.actions=Array(101).fill(s.actions[0])]){
    const b = JSON.parse(raw);
    mutate(b.projects[0].system);
    assert.throws(()=>validateBackup(JSON.stringify(b),schema));
  }
  restored.version=4;
  assert.throws(()=>validateBackup(JSON.stringify(restored),schema));
});

test('Schválenie e-mailu nepokrýva samostatné splátky ani iné právne účinky',()=>{
  const p=make();
  p.system=finance();
  p.guide.send='person';
  p.guide.checks=['edit'];
  p.fields.F19.status='answered';
  assert(complete(p,'F19'));
  for(const id of ['F22','F33']) assert(checks(p).some(x=>x.route==='guide/'+id));
  for(const id of ['R04','R12']) assert(suggested(p).has(id));
  assert.equal(p.dispositions.R04.status,'');
  for(const mode of ['summary','full','audit','all']) assert.match(exportMarkdown(p,schema,mode),/Dlh do 300 €/);
  p.system.actions[0].authority='unknown';
  assert(!complete(p,'F19'));
  p.system={...freshSystem(),kind:'classifier'};
  assert(!suggested(p).has('R12'));
  assert(suggested(p).has('R05'));
  assert.doesNotMatch(systemDescription(p.system), /agent/);
  assert.equal(p.decision.state,'');
});

test('Štyri riziká bez stupňov a jedno opatrenie bez väzby sú v hlavných upozorneniach',()=>{
  const p=make();
  p.risks=['R04','R05','R12','R23'].map(createRisk);
  p.controls.push(createControl('C12'));
  let flags=checks(p);
  assert.equal(flags.filter(x=>x.path.endsWith('.unrated')).length,8);
  assert.equal(flags.filter(x=>x.path.endsWith('.unlinked')).length,1);
  p.guide.links.push({from:p.risks[0].id,to:p.controls[0].id});
  p.risks[0].inherentLevel='unknown';
  flags=checks(p);
  assert.equal(flags.filter(x=>x.path.endsWith('.unrated')).length,8);
  assert(!flags.some(x=>x.path.endsWith('.unlinked')));
  assert.equal(p.risks[0].legalHigh,'');
});

test('Dátumy, čísla a množné čísla možno formátovať pre 24 jazykov bez zmeny údajov', () => {
  const tags = 'bg cs da de el en es et fi fr ga hr hu it lt lv mt nl pl pt ro sk sl sv'.split(' ');
  const p = make();
  p.guide.send = 'person';
  p.guide.checks = ['edit'];
  p.system = {kind:'classifier', actions:[{type:'classify',authority:'proposal',description:'Žiadosť Δύο šťastné čísla'}]};
  const field=schema.fields.find(f=>f.id==='F19');
  const original=JSON.stringify(p);
  assert.equal(new Set(tags).size,24);
  for (const tag of tags) {
    const rules = new Intl.PluralRules(tag);
    const variants = Object.fromEntries(rules.resolvedOptions().pluralCategories.map(key=>[key,key+' {count}']));
    const locale = createLocalizer({ui:'sk', report:tag, packs:{[tag]:{quantity:variants}}});
    const day = new Date(2026,1,18);
    assert.equal(locale.formatDate(day,'report'), new Intl.DateTimeFormat(tag==='en'?'en-IE':tag).format(day));
    assert.equal(locale.formatNumber(1234.5,'report'), new Intl.NumberFormat(tag).format(1234.5));
    for (const count of [0,1,2,3,5,11,101]) {
      assert.equal(locale.tr('quantity','',{count}), rules.select(count)+' '+count);
    }
    assert.ok(fieldText(p,field,locale.tr).includes(p.system.actions[0].description));
  }
  const en = createLocalizer({ui:'sk',report:'en-IE'});
  assert.match(fieldText(p,field,en.tr),/A staff member can edit the draft\./);
  assert.equal(JSON.stringify(p), original);
  assert.deepEqual(releasedLocales.ui,['sk','en']);
});

test('Návrhy pri prílohách a zamestnancoch nepredstavujú záver o riziku',()=>{
  const p=make();
  p.fields.F13.choices=['F13-02','F13-12'];
  for(const id of ['R06','R11']) {
    assert(suggested(p).has(id));
    assert.equal(p.dispositions[id].status,'');
  }
  assert.equal(p.risks.length,0);
  p.fields.F13.choices=[];
  assert(!suggested(p).has('R06') && !suggested(p).has('R11'));
});
