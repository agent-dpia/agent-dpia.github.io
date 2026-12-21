import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject, createRisk, createControl, exportMarkdown, serializeBackup} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {freshScreening} from '../assets/screening.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {portableMarkdown, sourceRevision, archiveLink} from '../assets/portable.js';
import {configureSources, renderMarkdown} from '../assets/markdown.js';
import {freshPurpose} from '../assets/purposes.js';

const read = file => readFileSync(new URL('../'+file,import.meta.url), 'utf8');
const {sk,en} = registerEditions(JSON.parse(read('data/schema.json')),JSON.parse(read('data/schema.en.json')));
const entry = () => {
  const p = Object.assign(createProject(sk,'Synthetic'),{guide:newGuide(),screening:freshScreening()});
  Object.assign(p.screening,{controller:'Example',operation:'CUSTOM OPERATION 1234',sector:'Energy'});
  p.fields.F14.text=p.screening.operation;
  p.fields.F12.choices=['F12-05'];
  p.fields.F01.text='PRIVATE user@example.test [X](podklady/dpia-agenticka-ai/02-katalog-rizik.md#r04)';
  p.purposes=[Object.assign(freshPurpose(),{name:'Actual purpose'})];
  return p;
};
test.afterEach(()=>setLanguages('sk'));
test('One description in each report without suppressing a purpose, edited answer or manual evidence',()=>{
  const p=entry();
  p.worksheets.k02.prompts.v0='Independent context';
  const original=serializeBackup([p],sk);
  for (const lang of ['sk','en']) {
    setLanguages(lang==='sk'?'en':'sk',lang);
    for(const mode of ['screening','dpia','audit','summary','all','full']){
      const text=exportMarkdown(p,sk,mode);
      assert.equal(text.split(p.screening.operation).length,2,lang+' '+mode);
      if (mode!=='screening') assert.match(text,/Actual purpose/);
      if (['dpia','audit','all'].includes(mode)) assert.match(text,/Independent context/);
      if (['dpia','full'].includes(mode)) assert.equal((text.match(/^#{2,4} /gm)||[]).length,45);
    }
  }
  assert.deepEqual(JSON.parse(serializeBackup([p],sk)).projects,JSON.parse(original).projects);
  p.fields.F14.text='Different details for this purpose';
  const text=exportMarkdown(p,sk,'dpia');
  assert.match(text,/Different details for this purpose/);
  assert.match(text,/CUSTOM OPERATION 1234/);
});

test('Portable citations preserve every path, section, source edition and language without exposing input',()=>{
  const p=entry();
  p.risks=sk.risks.map(r=>createRisk(r.id));
  p.controls=sk.controls.map(c=>createControl(c.id));
  const sources=new Map();
  for(const [ui,lang,s] of [['sk','en',en],['en','sk',sk]]) {
    setLanguages(ui,lang);
    const root=lang==='en'?'podklady-en/':'podklady/';
    for(const mode of ['screening','dpia','audit','all','full','brief','plan','summary']){
      const preview=exportMarkdown(p,sk,mode);
      const doc=portableMarkdown(preview,s.materials);
      const local=[...preview.matchAll(/\]\((podklady[^)]+)\)/g)].map(m=>m[1]);
      const urls=[...doc.matchAll(/\]\((https:\/\/agent-dpia\.github\.io\/[^)]+)\)/g)].map(m=>m[1]);
      assert.doesNotMatch(doc,/\]\(podklady/);
      if (mode==='audit') assert.ok(urls.length>300);
      assert.equal(urls.length,local.length);
      for(const [i,href] of urls.entries()) {
        const url=new URL(href);
        assert.equal(url.search,'?lang='+lang);
        const [part,path,anchor,language,revision]=url.hash.split('/');
        assert.equal(part,'#library');
        assert.equal(language,lang);
        assert.equal(revision,sourceRevision);
        const file=root+decodeURIComponent(path);
        assert.equal(file+(anchor?'#'+anchor:''),local[i]);
        if(!sources.has(file)) sources.set(file,read(file));
        if(anchor) assert.ok(sources.get(file).includes('<a id="'+anchor+'"></a>'),local[i]);
        assert.doesNotMatch(href,/PRIVATE|user|example\.test/);
      }
      if(mode==='dpia') {
        assert.match(doc,/PRIVATE user&#64;example.test/);
        assert.match(doc,/Export bez automatickej redakcie|Export without automatic redaction/);
      }
    }
  }
  assert.equal(archiveLink('bad','f09','en',sourceRevision),'');
  assert.equal(archiveLink('dpia-agenticka-ai/01-dpia-sablona.md','f09','sk','bad'),'');
});

test('Every cited section renders at its own anchor, including tables, with HTML still escaped',()=>{
  configureSources(sk.materials);
  for(const [lang,edition,root] of [['sk',sk,'podklady/'],['en',en,'podklady-en/']]){
    setLanguages(lang);
    let count=0;
    for(const {path} of edition.materials.filter(m=>m.path.endsWith('.md'))){
      const input=read(root+path), html=renderMarkdown(input,path,lang);
      const ids=[...input.matchAll(/<a id="([^"]+)"><\/a>/g)].map(m=>m[1]);
      const rendered=[...html.matchAll(/id="source-([^"]+)"/g)].map(m=>m[1]);
      assert.deepEqual(rendered,ids,path);
      assert.equal(new Set(rendered).size,ids.length);
      count+=ids.length;
    }
    assert.equal(count,327);
  }
  assert.doesNotMatch(renderMarkdown('<a id="outside"></a>'),/id="source-/);
  const hostile='<a id="foo" href="javascript:alert(1)">bad</a>';
  assert.doesNotMatch(renderMarkdown(hostile,sk.materials[0].path),/<a [^>]+>/);
});
