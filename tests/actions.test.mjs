import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  createProject,createRisk,createControl,createEvidence,exportMarkdown,serializeBackup,
  validateBackup,prepareImport
} from '../assets/model.js';
import {freshPurpose} from '../assets/purposes.js';
import {actionIssues,systemDescription} from '../assets/system.js';
import {freshActionDetails,freshActionTest,testGap,linkLimit,testLimit,textLimit} from '../assets/action-details.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
function example() {
  const p=createProject(schema,'Úkony');
  const purpose=Object.assign(freshPurpose(),{name:'Dohoda o splátkach'});
  const risk=Object.assign(createRisk('R12'),{title:'Duplicitná zmena'});
  const control=Object.assign(createControl('C12'),{title:'Obmedzenie sumy',state:'planned'});
  const proof=Object.assign(createEvidence(),{code:'Skúška limitu',status:'requested'});
  const d=Object.assign(freshActionDetails(),{
    tool:'Správa splátok',permission:'write',scope:'Do 300 € na jeden účet',enforcement:'Overí účtovná služba',
    people:'Zákazníci',timing:'after',operator:'Vedúci po zápise',reversal:'partial',remedy:'Oprava splátok',
    purposeIds:[purpose.id],riskIds:[risk.id],controlIds:[control.id],evidenceIds:[proof.id],
    tests:[Object.assign(freshActionTest(),{
      name:'Skúška prekročenia',status:'planned',expected:'301 € sa zamietne',controlId:control.id,evidenceId:proof.id
    })]
  });
  p.purposes=[purpose];
  p.risks.push(risk);
  p.controls.push(control);
  p.evidence.push(proof);
  p.system={kind:'agent',actions:[{type:'finance',authority:'automatic',description:'Zápis do účtu',details:d}]};
  return {p,d,control,proof};
}

test('Pri úkone zostáva plán, skutočný výsledok, stav opatrenia a rozsah dôkazu rozlíšený',()=>{
  const {p,d,control,proof}=example();
  const trial=d.tests[0];
  const description=()=>systemDescription(p.system,undefined,p);
  for (const word of ['Dohoda o splátkach','Duplicitná zmena','Obmedzenie sumy','Skúška limitu','Skúška prekročenia',
    'Zatiaľ iba plán','Overí účtovná služba','Vedúci po zápise','Oprava splátok']) assert(description().includes(word),word);
  assert.match(actionIssues(p)[0],/Otvorené skúšky/);
  trial.status='pass';
  assert.match(testGap(p,trial),/skutočného výsledku/);
  trial.actual='Potvrdenie o odmietnutí';
  assert.match(testGap(p,trial),/opatrenia/);
  Object.assign(control,{state:'implemented',validation:'pass',criterion:'Neprekročiť sumu',results:'Odmietnuté'});
  assert.match(testGap(p,trial),/overený podklad/);
  Object.assign(proof,{status:'verified',content:'Pokus 301 €',scope:'Skúšobný účet'});
  assert.deepEqual(actionIssues(p),[]);
  assert.equal(p.decision.state,'');
  proof.status='outdated';
  assert.match(actionIssues(p)[0],/Otvorené skúšky/);
  assert.match(description(),/Neaktuálne/);
  assert.equal(trial.status,'pass');
  assert.equal(control.validation,'pass');
});

test('Samostatné prípady skúšky a prepojenia sa zachovajú v zálohe, zhrnutí a audite',()=>{
  const {p,d}=example();
  d.tests.push({...freshActionTest(),name:'Zámena účtu',status:'fail',actual:'Stratil sa filter'});
  d.tests.push({...freshActionTest(),name:'Opakovaný zápis',status:'unclear'});
  const raw=serializeBackup([p],schema), restored=validateBackup(raw,schema);
  assert.equal(restored.version,6);
  const [copy]=prepareImport(restored.projects,schema);
  assert.deepEqual(copy.system,p.system);
  assert.notEqual(copy.id,p.id);
  copy.purposes.unshift({...freshPurpose(),name:'Vybavenie reklamácie'});
  copy.controls[0].title='Aktuálny názov';
  assert.match(systemDescription(copy.system,undefined,copy),/Účel 2 · Dohoda o splátkach/);
  for (const mode of ['summary','full','audit']) {
    const report=exportMarkdown(copy,schema,mode);
    for (const word of ['Do 300 €','Skúška prekročenia','Zámena účtu','Opakovaný zápis','Skúška odhalila problém',
      'Aktuálny názov','Dohoda o splátkach','Vyžiadané']) assert(report.includes(word),mode+' '+word);
  }
  assert.equal(p.controls[0].title,'Obmedzenie sumy');
});

test('Nezlučiteľné načasovanie zásahu sa ozve aj pri schválení, triedenie nepotrebuje zápis ani skúšku bez dôvodu',()=>{
  const {p,d}=example();
  p.system.actions[0].authority='approval';
  assert.match(actionIssues(p)[0],/rozpor/);
  p.system={kind:'classifier',actions:[{type:'classify',authority:'proposal',description:'Návrh triedy',
    details:{...freshActionDetails(),purposeIds:d.purposeIds,permission:'none',tool:'Triedič',people:'Klienti',
      scope:'Téma žiadosti',timing:'before',operator:'Referent opraví návrh',reversal:'na',
      rationale:'Rozsah predbežného návrhu posudzujeme oddelene v prílohe.'}}]};
  assert.deepEqual(actionIssues(p),[]);
  assert.doesNotMatch(systemDescription(p.system,undefined,p),/splátkový kalendár|odoslanie|Zápis/);
  assert.equal(p.system.actions[0].details.tests.length,0);
});

test('Neplatné prepojenia, nepriradené dôkazy, cudzie položky a prekročené limity blokujú import',()=>{
  const {p}=example();
  const raw=serializeBackup([p],schema);
  for (const mutate of [
    (d,item)=>item.system.actions.push(structuredClone(item.system.actions[0])),
    d=>d.id='bad', d=>d.permission='admin',d=>d.reversal='invalid',d=>d.extra=1,
    d=>d.tool='x'.repeat(textLimit+1),d=>d.tests[0].status='ok',d=>d.tests[0].name=null,
    d=>d.tests=Array(testLimit+1).fill(d.tests[0]),d=>d.purposeIds=[d.riskIds[0]],
    d=>d.riskIds=Array(linkLimit+1).fill(d.riskIds[0]),d=>d.evidenceIds=[],d=>d.controlIds=[],
    d=>d.tests[0].controlId=d.evidenceIds[0], d=>d.evidenceIds.push(d.evidenceIds[0]),
    (_,item)=>item.purposes=[], (_,item,b)=>b.version=5
  ]) {
    const b=JSON.parse(raw),item=b.projects[0];
    mutate(item.system.actions[0].details,item,b);
    assert.throws(()=>validateBackup(JSON.stringify(b),schema));
  }
});

test('Pri prepojených opatreniach sa úspech bez určenia skúšaného opatrenia musí preveriť',()=>{
  const {p,d,proof}=example();
  Object.assign(proof,{status:'verified',content:'Protokol',scope:'Testovacie nasadenie'});
  Object.assign(d.tests[0],{status:'pass',controlId:'',actual:'Pokus bol zamietnutý'});
  assert.match(actionIssues(p)[0],/Otvorené skúšky/);
  assert.match(exportMarkdown(p,schema,'summary'),/Vyberte, ktoré opatrenie/);
});
