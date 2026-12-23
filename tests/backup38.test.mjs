import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appVersion} from '../assets/version.js';
import {createProject,createRisk,createBackupBatches,serializeBackup,serializeRecovery,
  validateBackup,prepareImport} from '../assets/model.js';
import {setLanguages} from '../assets/i18n.js';

const read = file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url)));
const schema = read('data/schema.json');
const sample = () => {
  const p=createProject(schema,'Gate');
  p.profile={ai:'no',types:['camera'],capabilities:[]};
  p.risks.push({...createRisk('R10'),origin:'camera'});
  return p;
};
const envelope = () => JSON.parse(serializeBackup([sample()],schema));
const restore = b => validateBackup(JSON.stringify(b),schema);
const update = /aktualizujte AgentDPIA|update AgentDPIA/i;
test.afterEach(()=>setLanguages('sk'));

test('A release stamp is independent of the backup format for one, all and recovery exports',()=>{
  assert.equal(appVersion,read('package.json').version);
  const p=sample(), q=createProject(schema,'Office');
  for (const projects of [[p],[q],...createBackupBatches([p,q],schema)]){
    const b=validateBackup(serializeBackup(projects,schema),schema);
    assert.equal(b.appVersion,appVersion);
    assert.equal(b.version,projects.includes(p)?7:3);
    assert.deepEqual(b.projects,projects);
  }
  const raw=serializeRecovery([q],'test');
  assert.equal(JSON.parse(raw).appVersion,appVersion);
  assert.throws(()=>validateBackup(raw,schema));
});

test('Earlier backups without an app version remain importable, including camera provenance',()=>{
  for(let version=2;version<=7;version++){
    const p=version===7?sample():createProject(schema,'Office');
    const b=JSON.parse(serializeBackup([p],schema));
    delete b.appVersion;
    b.version=version;
    if(version===2)b.format='dpia-pracovna';
    const original=restore(b);
    assert.deepEqual(original.projects,[p]);
    const [copy]=prepareImport(original.projects,schema);
    assert.deepEqual(copy.risks,p.risks);
    assert.notEqual(copy.id,p.id);
  }
});

test('Later compatible writers are accepted. Unknown fields or a newer format prompt an update in the UI language.',()=>{
  for(const lang of ['sk','en']){
    setLanguages(lang,lang==='en'?'sk':'en');
    const message=lang==='en'?/newer version.*update AgentDPIA.*Nothing was imported/:/novšej verzie.*aktualizujte AgentDPIA.*Nič sa neimportovalo/;
    const b={...envelope(),appVersion:'3.10.0'};
    assert.deepEqual(restore(b).projects,b.projects);
    assert.throws(()=>restore({...b,next:true}),message);
    const next=envelope();
    delete next.appVersion;
    assert.throws(()=>restore({...next,version:8}),message);
    b.projects[0].risks[0].moreDetail='Example';
    assert.throws(()=>restore(b),message);
    for (const version of [appVersion,'3.2.0','2.15.0']){
      assert.throws(()=>restore({...b,appVersion:version}),e=>!update.test(e.message));
    }
  }
});

test('An alleged newer app version cannot bypass content checks or disguise malformed or unsafe input',()=>{
  const b={...envelope(),appVersion:'9.0.0'};
  const ordinary=e=>!update.test(e.message) && /Neplatná záloha/.test(e.message);
  for(const appVersion of [null,23,{},'03.2.1','3.2','2.3.4.5','9.0.1\n','<script>','9'.repeat(100)]){
    assert.throws(()=>restore({...b,appVersion}),ordinary);
  }
  for(const overrides of [{version:'8'},{version:-1},{version:7.5},{format:'third-party',version:8},
    {projects:[null]},{projects:[]},{exportedAt:''}]){
    assert.throws(()=>restore({...b,...overrides}),ordinary);
  }
  assert.throws(()=>restore({...b,constructor:{}}),ordinary);
  assert.throws(()=>validateBackup('{"appVersion":"9.0.0"',schema),ordinary);
  b.projects[0].risks[0].origin='unknown';
  assert.throws(()=>restore(b),ordinary);
  delete b.projects[0].risks[0].id;
  assert.throws(()=>restore(b),ordinary);
});
