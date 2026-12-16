import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as core from '../assets/model.js';
import { riskFields, riskEnums } from '../assets/definitions.js';
import { projectAtBudget, independentBudget, rawBackup, utf8Bytes, METADATA_RESERVE } from './budget-fixture.mjs';
const schema = JSON.parse(fs.readFileSync(new URL('../data/schema.json', import.meta.url)));
test('nadlimitný projekt sa nepovažuje za uložiteľný ani za obnoviteľný štandardný export', () => {
  const p = core.createProject(schema, 'Nadlimitný pôvodný záznam');
  for (let i = 0; i < 24; i++) {
    const r = core.createRisk();
    for (const key of Object.keys(riskFields).filter(k => !riskEnums[k])) r[key] = 'x'.repeat(30000);
    p.risks.push(r);
  }
  assert.ok(utf8Bytes(rawBackup([p])) > core.MAX_BACKUP_BYTES);
  assert.throws(() => core.validateProject(p, schema), /rozpočet|limit/i);
  assert.throws(() => core.serializeBackup([p], schema), /rozpočet|limit/i);
  assert.equal(p.risks.length, 24);
  assert.equal(p.risks[0].cause.length, 30000);
});
test('presný UTF-8 rozpočet akceptuje hranicu a odmietne +1 bajt pri ASCII aj viacbajtovom texte', () => {
  assert.equal(typeof core.projectBudgetBytes, 'function');
  assert.equal(core.PROJECT_METADATA_RESERVE_BYTES, METADATA_RESERVE);
  for (const char of ['x', 'ž']) for (const delta of [-1, 0, 1]) {
    const p = projectAtBudget(core, schema, core.MAX_BACKUP_BYTES + delta, {
      char
    });
    assert.equal(core.projectBudgetBytes(p), independentBudget(p));
    if (delta > 0) {
      assert.throws(() => core.validateProject(p, schema), /rozpočet|limit/i);
      assert.throws(() => core.serializeBackup([p], schema), /rozpočet|limit/i);
    } else {
      core.validateProject(p, schema);
      const backup = core.serializeBackup([p], schema);
      assert.ok(utf8Bytes(backup) <= core.MAX_BACKUP_BYTES);
      assert.deepEqual(core.validateBackup(backup, schema).projects, [p]);
    }
  }
});
test('meniace sa importné metadata majú stabilný rozpočet vrátane JSON escaping a krátkeho ID', () => {
  assert.equal(typeof core.projectBudgetBytes, 'function');
  const ordinary = projectAtBudget(core, schema, core.MAX_BACKUP_BYTES, {
    name: 'Hranica'
  });
  const ordinaryCopy = core.prepareImport([ordinary], schema)[0];
  assert.ok(utf8Bytes(rawBackup([ordinaryCopy])) > utf8Bytes(rawBackup([ordinary])));
  assert.equal(core.projectBudgetBytes(ordinaryCopy), core.MAX_BACKUP_BYTES);
  core.validateBackup(core.serializeBackup([ordinaryCopy], schema), schema);
  const p = projectAtBudget(core, schema, core.MAX_BACKUP_BYTES);
  const before = core.projectBudgetBytes(p);
  p.id = 'p_abcdefghijkl';
  p.name = '\ud800'.repeat(200);
  p.revision = Number.MAX_SAFE_INTEGER;
  assert.equal(core.projectBudgetBytes(p), before);
  core.validateProject(p, schema);
  const sourceText = core.serializeBackup([p], schema);
  const copies = core.prepareImport(core.validateBackup(sourceText, schema).projects, schema);
  assert.equal(copies.length, 1);
  assert.notEqual(copies[0].id, p.id);
  assert.equal(core.projectBudgetBytes(copies[0]), before);
  core.validateProject(copies[0], schema);
  core.validateBackup(core.serializeBackup(copies, schema), schema);
  assert.deepEqual(copies[0].fields, p.fields);
  assert.deepEqual(copies[0].risks, p.risks);
});
test('veľký spoločný export sa rozdelí na samostatne importovateľné dávky bez straty projektov', () => {
  assert.equal(typeof core.createBackupBatches, 'function');
  const projects = ['Prvá', 'Druhá', 'Tretia'].map(name => projectAtBudget(core, schema, 8 * 1024 * 1024, {
    name
  }));
  assert.ok(utf8Bytes(rawBackup(projects)) > core.MAX_BACKUP_BYTES);
  assert.throws(() => core.serializeBackup(projects, schema), /limit|MiB/i);
  const batches = core.createBackupBatches(projects, schema);
  assert.ok(batches.length > 1);
  assert.deepEqual(batches.flat(), projects);
  for (const batch of batches) {
    const text = core.serializeBackup(batch, schema);
    assert.ok(utf8Bytes(text) <= core.MAX_BACKUP_BYTES);
    assert.deepEqual(core.validateBackup(text, schema).projects, batch);
    const copies = core.prepareImport(core.validateBackup(text, schema).projects, schema);
    core.validateBackup(core.serializeBackup(copies, schema), schema);
  }
});
test('import meria presné UTF-8 bajty súboru na hranici 20 MiB a aj štandardný export kontroluje počty', () => {
  const p = core.createProject(schema, 'Hraničný súbor');
  const text = core.serializeBackup([p], schema);
  const padded = text + ' '.repeat(core.MAX_BACKUP_BYTES - utf8Bytes(text));
  assert.equal(utf8Bytes(padded), core.MAX_BACKUP_BYTES);
  core.validateBackup(padded, schema);
  assert.throws(() => core.validateBackup(padded + ' ', schema), /limit/i);
  assert.throws(() => core.serializeBackup(Array.from({
    length: 101
  }, () => core.createProject(schema, 'Kópia')), schema), /limit|zoznam/i);
});
test('raw recovery zachová nadlimitný obsah a nedeklaruje importovateľný štandard', () => {
  assert.equal(typeof core.serializeRecovery, 'function');
  const p = projectAtBudget(core, schema, core.MAX_BACKUP_BYTES + 1, {
    char: 'ž'
  });
  const text = core.serializeRecovery([p], 'Nadlimitný obsah');
  const raw = JSON.parse(text);
  assert.equal(raw.format, 'dpia-pracovna-recovery');
  assert.deepEqual(raw.rawProjects, [p]);
  assert.throws(() => core.validateBackup(text, schema));
});
test('dávka presne 20 MiB je obnoviteľná; jeden ďalší bajt vyžaduje dve platné časti', () => {
  const first = projectAtBudget(core, schema, 8 * 1024 * 1024);
  const initial = projectAtBudget(core, schema, 8 * 1024 * 1024);
  const delta = core.MAX_BACKUP_BYTES - utf8Bytes(rawBackup([first, initial]));
  const second = projectAtBudget(core, schema, 8 * 1024 * 1024 + delta);
  const exact = core.serializeBackup([first, second], schema);
  assert.equal(utf8Bytes(exact), core.MAX_BACKUP_BYTES);
  core.validateBackup(exact, schema);
  second.fields.F01.text = 'x';
  assert.throws(() => core.serializeBackup([first, second], schema), /limit/i);
  const batches = core.createBackupBatches([first, second], schema);
  assert.equal(batches.length, 2);
  for (const batch of batches) core.validateBackup(core.serializeBackup(batch, schema), schema);
});
