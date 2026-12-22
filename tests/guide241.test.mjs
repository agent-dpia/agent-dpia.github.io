import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLanguages} from '../assets/i18n.js';
import {newGuide, fieldGap, checks, complete, canContinueScreening} from '../assets/guide.js';
import {freshPurpose, purposeGapGroups} from '../assets/purposes.js';
import {freshScreening} from '../assets/screening.js';
import {consistencyIssues} from '../assets/consistency.js';
import {createProject, serializeBackup, validateBackup} from '../assets/model.js';

const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const make=()=>Object.assign(createProject(schema,'EnerGo'),{guide:newGuide(),screening:freshScreening()});
test.afterEach(()=>setLanguages('sk'));

test('A required DPIA can proceed with open screening without closing issues or tasks',()=>{
  const p=make();
  p.guide.tasks.push({field:'F09',id:'t_123456789012',question:'Review',owner:'Team',due:'',reply:'',done:false});
  for (const outcome of ['', 'open', 'unnecessary', 'voluntary', 'exempt', 'required']) {
    p.screening.outcome=outcome;
    assert.equal(canContinueScreening(p),outcome==='required');
    assert.equal(complete(p,'F09'),false);
    assert.ok(checks(p).some(issue=>issue.route==='screening/2'));
  }
  const copy=validateBackup(serializeBackup([p],schema),schema).projects[0];
  assert.equal(canContinueScreening(copy),true);
  assert.deepEqual(copy.guide.tasks,p.guide.tasks);
  p.fields.F09.status='na';
  assert.equal(canContinueScreening(p),false);
});

test('F25 groups every open field by purpose and updates with the underlying answers',()=>{
  const p=make();
  const rows=p.purposes=['b','unknown','f'].map((basis,i)=>({...freshPurpose(),basis,name:'Use '+i}));
  for (const lang of ['sk','en']) {
    setLanguages(lang);
    const groups=purposeGapGroups(p,'F25');
    assert.deepEqual(groups.map(g=>g.id),rows.map(r=>r.id));
    for (const [i,group] of groups.entries()) {
      assert.equal(group.item,(lang==='sk'?'Účel ':'Purpose ')+(i+1));
      const keys=group.fields.map(f=>f.key);
      assert.equal(keys.includes('basis'),i===1);
      assert.ok(keys.includes('result') && keys.includes('source') && keys.includes('why'));
      assert.ok(fieldGap(p,'F25').includes(group.item));
    }
    assert.deepEqual(purposeGapGroups(p,'F26').map(g=>g.id),[rows[2].id]);
  }
  rows[1].basis='b';
  rows[1].data='Account number';
  rows.shift();
  const revised=purposeGapGroups(p,'F25');
  assert.equal(revised[0].id,rows[0].id);
  assert.ok(!revised[0].fields.some(f=>['basis','data'].includes(f.key)));
  p.fields.F25.choices.push('F25-03');
  assert.ok(fieldGap(p,'F25').split('\n').length===3);
});

test('The controller check keeps the legal name distinct from contact details and other companies',()=>{
  const p=make();
  const differs=(a,b)=>{
    p.screening.controller=a;
    p.fields.F01.text=b;
    const warning=consistencyIssues(p).find(x=>x.kind==='controller');
    assert.equal(p.fields.F01.text,b);
    assert.equal(p.screening.controller,a);
    if (warning) assert.equal(warning.severity,'review');
    return !!warning;
  };
  for(const [a,b] of [
    ['EnerGo s.r.o.', 'EnerGo s.r.o., Mlynské nivy 1, Bratislava, dpo@example.org'],
    ['EnerGo sro', 'EnerGo, s. r. o.\nDPO contact'],
    ['EnerGo', 'ENERGO\nContact us'],
    ['Harbour Books Ireland Ltd', 'Harbour Books Ireland Ltd, Dublin. Contact the DPO.']
  ]) {
    assert.equal(differs(a,b),false);
    assert.equal(differs(b,a),false);
  }
  for(const [a,b] of [
    ['EnerGo','EnerGo Services'],['EnerGo sro','EnerGo Services sro'],
    ['EnerGo, s.r.o.','EnerGo a.s.'],['Harbour Books','Harbour Books Ireland Ltd'],
    ['EnerGo','Iná firma\nEnerGo']
  ]) {
    assert.equal(differs(a,b),true);
    assert.equal(differs(b,a),true);
  }
});
