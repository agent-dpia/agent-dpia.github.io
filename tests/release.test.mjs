import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appLabel,appVersion} from '../assets/version.js';
import {createProject,exportMarkdown} from '../assets/model.js';
import {newGuide} from '../assets/guide.js';
import {freshScreening} from '../assets/screening.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';

const read = file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('Published release agrees across both languages, the PWA shell, guides and offline files',()=>{
  assert.equal(appVersion,JSON.parse(read('package.json')).version);
  for(const path of ['index.html','manifest.webmanifest','manifest.en.webmanifest',
      'README.md','README.en.md','ai/guide-sk.md','ai/guide-en.md','licencia.html','licence.html']) {
    assert.ok(read(path).includes(appLabel),path);
  }
  const offline=JSON.parse(read('data/offline.json'));
  assert.ok(offline.version.startsWith('v'+appVersion+'-'));
  assert.ok(read('sw.js').includes(offline.version));
});
test('Every report identifies the app release separately from the source edition',()=>{
  const {sk}=registerEditions(...['schema','schema.en'].map(name=>JSON.parse(read('data/'+name+'.json'))));
  const p=Object.assign(createProject(sk,'Release check'),{guide:newGuide(),screening:freshScreening()});
  try {
    for(const lang of ['sk','en']) {
      setLanguages(lang==='en'?'sk':'en',lang);
      for(const mode of ['screening','brief','plan','dpia','audit','all']) {
        const md=exportMarkdown(p,sk,mode);
        assert.equal(md.split(appLabel).length,2,lang+' '+mode);
        if(mode==='screening')assert.ok(md.includes(sk.methodology));
      }
    }
  } finally {setLanguages('sk');}
});
