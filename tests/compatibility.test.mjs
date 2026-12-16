import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,validateProject,serializeBackup,validateBackup} from '../assets/model.js';
const schema=JSON.parse(readFileSync(new URL('../data/schema.json',import.meta.url)));
const binding=JSON.parse(readFileSync(new URL('./fixtures/compatible-binding.json',import.meta.url)));
function compatibleProject(){const p=createProject(schema,'Kompatibilná DPIA');p.binding=structuredClone(binding);p.fields.F08.choices=['F08-01'];p.fields.F08.text='Vlastné posúdenie';return p;}
test('podporovaný uložený binding zachová F08-01 a všetky vlastné údaje',()=>{
 const p=compatibleProject(),before=structuredClone(p);assert.doesNotThrow(()=>validateProject(p,schema));
 const backup=serializeBackup([p],schema);const parsed=validateBackup(backup,schema);assert.deepEqual(parsed.projects[0],before);
});
test('kompatibilita odmietne iný cieľ, inú voľbu, poradie a snapshot',()=>{
 const p=compatibleProject();assert.throws(()=>validateProject(p,{...schema,sourceId:'f'.repeat(64)}));
 for(const edit of [s=>s[4][7][5][0][1]+=' navyše',s=>s[4][7][5].reverse(),s=>s[4][0][3]+=' iná otázka',s=>s[5][0][3][0][1]+=' iná pomôcka']){
  const q=structuredClone(p),snap=JSON.parse(q.binding.semanticSnapshot);edit(snap);q.binding.semanticSnapshot=JSON.stringify(snap);assert.throws(()=>validateProject(q,schema));
 }
 const unknown=structuredClone(p);unknown.binding.sourceId='0'.repeat(64);assert.throws(()=>validateProject(unknown,schema));
});
const sameContractSource='b15916e7eb4865b59cbf82084ca09d2f19376e9c5f11bbc27467b6bf5eaa4ebd';
test('uložený binding s rovnakým obsahovým kontraktom zachová údaje bez mutácie',()=>{
 const p=createProject(schema,'Uložená DPIA');p.binding.sourceId=sameContractSource;p.fields.F13.choices=[schema.fields.find(f=>f.id==='F13').options[0].id];p.fields.F13.text='Vlastné údaje používateľa';
 const before=structuredClone(p);assert.doesNotThrow(()=>validateProject(p,schema));
 assert.deepEqual(validateBackup(serializeBackup([p],schema),schema).projects[0],before);
});
test('zhodný podporovaný kontrakt neumožní iný cieľ ani zmenený význam',()=>{
 const p=createProject(schema,'Uložená DPIA');p.binding.sourceId=sameContractSource;
 assert.throws(()=>validateProject(p,{...schema,sourceId:'f'.repeat(64)}));
 const changed=structuredClone(p),snap=JSON.parse(changed.binding.semanticSnapshot);snap[4][0][5][0][1]+=' iný význam';changed.binding.semanticSnapshot=JSON.stringify(snap);assert.throws(()=>validateProject(changed,schema));
 const unknown=structuredClone(p);unknown.binding.sourceId='0'.repeat(64);assert.throws(()=>validateProject(unknown,schema));
});
