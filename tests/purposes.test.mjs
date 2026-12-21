import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freshPurpose, purposeGaps, purposeRows, purposeText, purposeLimit, basisChoices} from '../assets/purposes.js';
import {createProject, validateProject, serializeBackup, validateBackup, prepareImport, exportMarkdown} from '../assets/model.js';
import {projectedSheet} from '../assets/projections.js';
import {checks, fieldGap, fieldText, newGuide} from '../assets/guide.js';
import {createLocalizer} from '../assets/i18n.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json', import.meta.url)));
const make=()=>Object.assign(createProject(schema,'Tri samostatné účely'),{guide:newGuide()});
function purpose(name,basis) {
  return {...freshPurpose(),name,basis,people:'Pracovník podpory',data:'Číslo objednávky',why:'Spojenie so správnym prípadom',
    phase:'Posúdenie žiadosti',role:'Prevádzkovateľ EnerGo',owner:'Vedúca podpory',
    reason:'Odôvodnenie pre '+name,conditions:'Doplňujúce podmienky '+name,
    source:'Podklad '+name,result:'Záver pre '+name};
}

test('Pridanie účelu ponechá všetky vecné odpovede prázdne',()=>{
  const p=make(), row=freshPurpose();
  assert.ok(row.id.startsWith('u_'));
  for(const [k,v] of Object.entries(row)) if(k!=='id') assert.equal(v,'');
  assert.equal(purposeRows(p).length,0);
  assert.equal(purposeText(p,'F14'),'');
  assert.deepEqual(purposeGaps(p),[]);
  p.purposes=[row];
  assert.ok(fieldGap(p,'F14'));
  assert.ok(fieldGap(p,'F25'));
  assert.ok(checks(p).some(x=>x.route==='guide/F25'));
  Object.assign(row,{name:'Vybaviť reklamáciu',data:'Číslo objednávky',why:'Nájdenie výrobku'});
  assert.equal(fieldGap(p,'F14'),'');
  assert.ok(fieldGap(p,'F25'));
  assert.deepEqual(purposeGaps(p,'F26'),[]);
  assert.equal(purposeText(p,'F26'),'');
});

test('Tri účely s vlastnými základmi, odkazy a test záujmu majú jeden zdroj',()=>{
  const p=make();
  const claims=purpose('Reklamácie','b'), schedule=purpose('Splátky','c'), monitoring=purpose('Hodnotenie pracovníkov','f');
  p.purposes=[claims,schedule,monitoring];
  const before=structuredClone(p.purposes.slice(0,2));
  assert.equal(fieldGap(p,'F25'),'');
  assert.ok(fieldGap(p,'F26').includes('Účel 3'));
  assert.ok(checks(p).some(x=>x.route==='guide/F26'));
  assert.equal(projectedSheet(p,'k03').status,'working');
  monitoring.interest='Záujem tretej osoby';
  monitoring.necessity='Skúška šetrnejších možností';
  assert.ok(fieldGap(p,'F26').includes('Vyváženie'));
  monitoring.balance='Práva a očakávania pracovníkov';
  assert.equal(fieldGap(p,'F26'),'');
  assert.deepEqual(purposeGaps(p),[]);
  const table=projectedSheet(p,'k03');
  assert.equal(table.status,'answered');
  assert.deepEqual(table.tables.t0,purposeRows(p));
  assert.equal(table.tables.t0.length,3);
  assert.deepEqual(p.worksheets.k03.tables.t0,[]);
  for (const [i,row] of table.tables.t0.entries()) {
    assert.equal(row.id,p.purposes[i].id);
    assert.equal(row.values.length,5);
    assert.ok(row.values[0].includes(p.purposes[i].name));
    assert.ok(row.values[1].includes(p.purposes[i].reason));
    assert.equal(row.values[2],p.purposes[i].conditions);
    assert.equal(row.values[3],p.purposes[i].source);
    assert.ok(row.values[4].includes(p.purposes[i].owner));
  }
  for(const field of ['F14','F25','F26']) {
    const text=fieldText(p,schema.fields.find(f=>f.id===field));
    assert.equal(text,purposeText(p,field));
  }
  assert.ok(!purposeText(p,'F26').includes(claims.name));
  monitoring.balance='Upravené vyváženie';
  assert.ok(purposeText(p,'F26').includes(monitoring.balance));
  assert.ok(projectedSheet(p,'k03').tables.t0[2].values[1].includes(monitoring.balance));
  assert.deepEqual(p.purposes.slice(0,2),before);
  for(const mode of ['summary','full','audit','all']) {
    const document=exportMarkdown(p,schema,mode);
    for(const answer of [claims.name,schedule.name,monitoring.name,monitoring.balance]) assert.ok(document.includes(answer),mode+' '+answer);
  }
  p.fields.F26.status='na';
  assert.ok(fieldGap(p,'F26'));
});

test('Zaradenie podľa článku 6 ostáva otvorené pri vlastnom opise alebo neistote',()=>{
  const p=make(), row=purpose('Zoradenie podnetov','unknown');
  p.purposes=[row];
  for(const key of ['', 'other','unknown']) {
    row.basis=key;
    assert.ok(purposeGaps(p,'F25').length);
    assert.ok(!purposeText(p,'F25').includes('písm.'));
  }
  for (const key of ['a','b','c','d','e','f']) {
    row.basis=key;
    assert.ok(purposeText(p,'F25').includes('písm. '+key+')'));
    assert.equal(purposeGaps(p,'F25').length,0);
  }
  const en=createLocalizer({ui:'sk',report:'en',packs:{en:{'purposes.basis.f':'Verified translation fixture'}}});
  assert.equal(basisChoices(en.tr).f,'Verified translation fixture');
  assert.ok(purposeRows(p,en.tr)[0].values[1].includes('Verified translation fixture'));
  assert.equal(row.name,'Zoradenie podnetov');
});

test('Záloha zachová väzby, oddelí ručné riadky a odmietne skryté či poškodené údaje účelu',()=>{
  const p=make();
  p.purposes=[purpose('Reklamácie','b')];
  p.worksheets.k03.tables.t0.push({id:'m_123456789012', values:['Ručný riadok','A','B','C','D']});
  const restored=validateBackup(serializeBackup([p],schema),schema);
  const copy=prepareImport(restored.projects,schema)[0];
  assert.deepEqual(copy.purposes,p.purposes);
  assert.deepEqual(copy.worksheets.k03,p.worksheets.k03);
  assert.equal(projectedSheet(copy,'k03').tables.t0.length,2);
  for (const change of [
    x=>x.purposes=null, x=>x.purposes.push(x.purposes[0]), x=>x.purposes[0].basis='constructor',
    x=>x.purposes[0].id='r_123456789012', x=>x.purposes[0].interest='Skryté údaje', x=>x.purposes[0].data={},
    x=>x.purposes[0].extra='navyše', x=>x.purposes[0].name='x'.repeat(30001),
    x=>x.purposes=Array.from({length:purposeLimit+1},freshPurpose)
  ]) {
    const trial=structuredClone(p);
    change(trial);
    assert.throws(()=>validateProject(trial,schema));
  }
});
