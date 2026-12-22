import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject, exportMarkdown, uid, serializeBackup, validateBackup} from '../assets/model.js';
import {newGuide, complete} from '../assets/guide.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {renderMarkdown} from '../assets/markdown.js';
import {adaptiveItems, kindLabel, RULE_VERSION, openKinds} from '../assets/adaptive.js';
import {watchAdaptive, linkTask} from '../assets/adaptive-state.js';
import {worklist} from '../assets/worklist.js';

const read=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
const {sk,en}=registerEditions(read('schema.json'), read('schema.en.json'));
const fixture=()=>Object.assign(createProject(sk,'Courier'),{guide:newGuide()});
const report=(p,mode)=>exportMarkdown(p,sk,mode);
const route=(p,id,lang)=>adaptiveItems(p,lang).find(row=>row.id===id);
const rule=(lang,id)=>(lang==='en'?'Rule':'Pravidlo')+' '+RULE_VERSION+' / '+id;
const languages=['sk','en'];
const use=lang=>setLanguages(lang==='sk'?'en':'sk',lang);
test.afterEach(()=>setLanguages('sk'));

test('A blank guide defers detail in both languages and keeps all 45 headings and 57 original sources',()=>{
  const p=fixture(), before=JSON.stringify(p);
  for (const lang of languages) {
    use(lang);
    const schema=lang==='en'?en:sk;
    const root=lang==='en'?'podklady-en/':'podklady/';
    const items=adaptiveItems(p,lang);
    assert.equal(items.length,41);
    assert.ok(items.every(item=>item.kind==='later'));
    const full=report(p,'full'), audit=report(p,'audit');
    const headings=schema.nodes.map(node=>'#'.repeat(node.level)+' '+node.title);
    assert.equal(headings.length,45);
    assert.deepEqual(full.match(/^#{2,4} .+$/gm),headings);
    assert.ok(full.includes('**'+kindLabel('later',lang)+' · 41**'));
    assert.equal(schema.fields.length,57);
    for(const field of schema.fields) assert.ok(audit.includes(']('+root+field.source+')'),field.id);
    for(const item of items) {
      assert.equal(audit.split(rule(lang,item.id)).length,2,item.id);
      assert.ok(!full.includes(rule(lang,item.id)));
      assert.ok(audit.includes(item.reason));
    }
    const detail=route(p,'F22',lang).prompt;
    for(const mode of ['brief','summary','plan','dpia','full']) assert.ok(!report(p,mode).includes(detail),mode);
  }
  assert.equal(JSON.stringify(p),before);
});

test('The same next action, pending exclusions and open counts reach the plan, DPIA, summary and brief',()=>{
  const p=fixture(), changed=watchAdaptive(p);
  Object.assign(p.fields.F19,{text:'Draft replies for support staff.',status:'answered'});
  changed();
  for(const [tools,kind] of [['','verify'],['yes','supplement'],['unsure','waiting'],['no','exclude']]) {
    p.guide.cues=tools?{tools}:{};
    changed();
    assert.equal(complete(p,'F22'),false);
    const before=JSON.stringify(p);
    for(const lang of languages) {
      use(lang);
      const item=route(p,'F22',lang);
      assert.equal(item.kind,kind);
      const output=Object.fromEntries(['plan','dpia','full','brief','summary','audit'].map(mode=>[mode,report(p,mode)]));
      for(const group of openKinds) {
        const count=adaptiveItems(p,lang).filter(row=>row.kind===group).length;
        if(!count) continue;
        const title=kindLabel(group,lang);
        for(const mode of ['plan','dpia','full']) assert.ok(output[mode].includes('**'+title+' · '+count+'**'),mode+' '+group);
        assert.ok(renderMarkdown(output.summary).includes(title+' ('+count+')'),'summary '+group);
      }
      for (const group of worklist(p,lang))
        assert.ok(output.brief.includes(group.label+' · '+group.items.length),group.kind);
      const next=kind==='verify'?item.cues[0].question:kind==='supplement'?item.prompt:item.reason;
      assert.ok(output.plan.includes(next),next);
      assert.ok(output.dpia.includes(next),next);
      if(kind==='verify') assert.ok(!output.plan.includes(item.prompt));
      if(tools) assert.ok(output.full.includes(item.cues[0].question));
      assert.ok(output.audit.includes(kindLabel(kind,lang)));
    }
    assert.equal(JSON.stringify(p),before);
  }
});

test('A partial file separates details to build on, records to confirm and actual prerequisites',()=>{
  const p=fixture();
  Object.assign(p.fields.F19,{text:'Draft replies.',status:'answered'});
  Object.assign(p.fields.F51,{text:'Inform customers.',status:'answered'});
  p.decision.dpo='Customer notice updated.';
  for(const lang of languages) {
    use(lang);
    const plan=report(p,'plan'), audit=report(p,'audit');
    assert.doesNotMatch(plan,/^(?:postup |dokazy |varianty |k01 K01 )/m);
    for(const [id,kind] of [['F16','supplement'],['F52','confirm'],['F54','later']]) {
      const row=route(p,id,lang);
      assert.equal(row.kind,kind);
      assert.ok(plan.includes(row.prompt),row.prompt);
      assert.ok(!complete(p,id));
      const entry=audit.split(rule(lang,id))[1].split('**REF')[0];
      assert.ok(entry.includes(kindLabel(kind,lang)));
      assert.ok(entry.includes(row.reason));
      assert.ok(entry.includes('['+row.main+'](') || entry.includes('[F53]('));
    }
  }
});

test('Reassessment retains a dated, translated and escaped audit after restoring the project',()=>{
  const p=fixture(), changed=watchAdaptive(p);
  p.guide.cues={tools:'no'};
  changed();
  Object.assign(p.fields.F22,{status:'na',reason:'Offline model. [Go](https://bad.invalid) <script>1</script>'});
  changed();
  assert.ok(complete(p,'F22'));
  for(const lang of languages) {
    use(lang);
    assert.ok(report(p,'audit').includes(rule(lang,'F22')+' · '+(lang==='en'?'Step':'Krok')+' 2 · '+kindLabel('na',lang)));
    assert.ok(report(p,'full').includes('Offline model.'));
  }
  p.guide.cues.tools='yes';
  changed();
  const restored=validateBackup(serializeBackup([p],sk),sk).projects[0];
  assert.ok(!complete(restored,'F22'));
  for(const lang of languages) {
    use(lang);
    const row=route(restored,'F22',lang);
    assert.equal(row.kind,'review');
    const audit=report(restored,'audit');
    const entry=audit.split(rule(lang,'F22'))[1].split('**REF')[0];
    assert.ok(entry.includes(kindLabel('review',lang)));
    assert.ok(entry.includes(row.reason));
    assert.ok(entry.includes('Offline model.'));
    assert.ok(entry.includes('[F19]('));
    assert.ok(entry.includes(row.cues[0].question));
    assert.ok(!entry.includes(route(restored,'F22',lang==='sk'?'en':'sk').cues[0].question));
    assert.ok(row.history.some(event=>event.action==='exclude'));
    for(const event of row.history) assert.ok(entry.includes(event.at));
    for(const mode of ['audit','dpia','full','plan']) {
      const md=report(restored,mode);
      assert.ok(md.includes(kindLabel('review',lang)),mode);
      assert.doesNotMatch(md,/<script>|\[Go\]\(https:/);
      assert.doesNotMatch(renderMarkdown(md),/<script>|<a[^>]*href="https:\/\/bad\.invalid/);
    }
  }
});

test('Shared tasks have one description, stable references and a separate history for completed and removed links',()=>{
  const p=fixture(), changed=watchAdaptive(p);
  const task={id:uid('t'),field:'F20',question:'Check copies',owner:'Ops',due:'2027-01-03',reply:'',done:false};
  p.guide.tasks.push({...task,id:uid('t'),question:'Unrelated task',reply:'Done',done:true},task);
  linkTask(p,'F28',task);
  changed();
  for(const lang of languages) {
    use(lang);
    const ref=lang==='en'?'Task 2':'Úloha 2';
    for(const mode of ['plan','dpia','full']) {
      const md=report(p,mode);
      assert.equal(md.split(task.question).length,2);
      assert.equal(md.split(ref).length,mode==='plan'?4:3);
      assert.ok(!md.includes('Unrelated task'));
    }
    const entry=report(p,'audit').split(rule(lang,'F28'))[1].split('**REF')[0];
    assert.ok(entry.includes(lang==='en'?'Open task 2 · F20':'Otvorená úloha 2 · F20'));
  }
  Object.assign(task,{done:true,reply:'Verified'});
  changed();
  for(const lang of languages) {
    use(lang);
    for(const mode of ['plan','dpia','full']) assert.ok(!report(p,mode).includes(task.question));
    assert.ok(report(p,'audit').includes(lang==='en'?'Completed task 2 · F20':'Vybavená úloha 2 · F20'));
  }
  linkTask(p,'F28',task,false);
  changed();
  for(const lang of languages) {
    use(lang);
    const entry=report(p,'audit').split(rule(lang,'F28'))[1].split('**REF')[0];
    assert.ok(entry.includes(lang==='en'?'Task unlinked':'Odpojenie úlohy'));
    assert.ok(!entry.includes(lang==='en'?'Completed task 2':'Vybavená úloha 2'));
  }
});
