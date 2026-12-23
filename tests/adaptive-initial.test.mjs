import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProject,createControl,createRisk,exportMarkdown,prepareImport,serializeBackup,validateBackup} from '../assets/model.js';
import {newGuide,complete} from '../assets/guide.js';
import {adaptiveItems,adaptiveItem,reviewGroups} from '../assets/adaptive.js';
import {steps,watchAdaptive,stale} from '../assets/adaptive-state.js';
import {groups} from '../assets/simple-plan.js';
import {stepOrder} from '../assets/topics.js';
import {registerEditions} from '../assets/editions.js';
import {setLanguages} from '../assets/i18n.js';
import {dpoConflict,dpoExcluded} from '../assets/dpo-status.js';
import {openFacts} from '../assets/assessment.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)));
const {sk}=registerEditions(read('schema.json'),read('schema.en.json'));
const fresh=()=>({...createProject(sk,'Training case'),guide:{...newGuide(),signals:{},cues:{}}});
const answer=(p,id,text)=>Object.assign(p.fields[id],{status:'answered',text});
const reasons=(p,id)=>p.guide.routing[id].history.map(e=>e.action);
const restore=p=>prepareImport(validateBackup(serializeBackup([p],sk),sk).projects,sk)[0];
test.afterEach(()=>setLanguages('sk'));

for(const lang of ['sk','en']) test('First details are grouped, edits are reviewed and both survive export · '+lang,()=>{
  setLanguages(lang);
  const p=fresh(),changed=watchAdaptive(p);
  answer(p,'F10','Only the two main entrances.');
  answer(p,'F17','Visitors on site.');
  changed();
  p.guide.last='F19';
  changed();
  p.fields.F19.status='working';
  for(const key of 'Staff view the recording.'){
    p.fields.F19.text+=key;
    changed();
  }
  p.fields.F19.status='answered';
  changed();
  assert.deepEqual(reasons(p,'F10'),['assess','context']);
  assert.ok(complete(p,'F10'));
  p.guide.last='F13';
  changed();
  answer(p,'F13','Images.');
  changed();
  const copy=restore(p), update=watchAdaptive(copy);
  assert.deepEqual(copy.guide.routing,p.guide.routing);
  const initial=reviewGroups(adaptiveItems(copy,lang),'context');
  assert.deepEqual([...initial.keys()],[2,3]);
  assert.deepEqual(initial.get(3).map(row=>row.id),['F10','F17']);
  assert.ok(exportMarkdown(copy,sk,'audit').includes(lang==='en'?'First supporting entry after confirmation':'Prvé doplnenie podkladu po potvrdení'));
  copy.fields.F19.text='Outsourced staff view recordings remotely.';
  update();
  assert.equal(complete(copy,'F10'),false);
  assert.equal(copy.fields.F10.text,p.fields.F10.text);
  const item=adaptiveItem(copy,'F10',lang);
  assert.equal(item.kind,'review');
  assert.ok(item.reason.includes(lang==='en'?'Step 2':'Krok 2'));
  assert.ok(stale(restore(copy),'F10'));
  assert.deepEqual([...reviewGroups(adaptiveItems(copy,lang),'change').keys()],[2]);
  assert.deepEqual(reviewGroups(adaptiveItems(copy,lang),'context').get(3).map(row=>row.id),['F17']);
  copy.fields.F10.status='answered';
  update();
  assert.equal(reviewGroups(adaptiveItems(copy,lang),'change').size,0);
  assert.deepEqual(reasons(copy,'F10'),['assess','context','context','change','assess']);
});

test('A first indication of special categories reopens an earlier exclusion immediately',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  p.guide.cues={special:'no',criminal:'no'};
  changed();
  Object.assign(p.fields.F27,{status:'na',reason:'No special categories or criminal records.'});
  changed();
  assert.equal(complete(p,'F27'),true);
  p.fields.F13.choices.push('F13-06');
  changed();
  assert.ok(stale(p,'F27'));
  assert.equal(p.fields.F27.reason,'No special categories or criminal records.');
  for(const lang of ['sk','en']) {
    const item=adaptiveItem(p,'F27',lang);
    assert.equal(item.kind,'review');
    assert.ok(item.conflict);
    assert.equal(reviewGroups([item],'context').size,0);
  }
});

test('An unsuccessful first test immediately invalidates the dependent conclusion',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  answer(p,'F39','No further access risk identified.');
  changed();
  const c=createControl('C08');
  p.controls.push(c);
  changed();
  assert.equal(stale(p,'F39'),false);
  c.validation='fail';
  changed();
  assert.ok(stale(p,'F39'));
  assert.deepEqual(p.guide.routing.F39.history.at(-1).sources,['F47']);
});

test('Leaving an unconfirmed draft for the final review establishes its baseline',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  answer(p,'F10','Only the gate.');
  changed();
  p.guide.last='F19';
  p.guide.simpleStep=2;
  changed();
  p.fields.F19.text='On-site review.';
  changed();
  assert.equal(stale(p,'F10'),false);
  p.guide.simpleStep=17;
  changed();
  p.guide.simpleStep=2;
  changed();
  p.fields.F19.text='Remote review.';
  changed();
  assert.ok(stale(p,'F10'));
});

test('Opening an empty evidence form is neither a change nor supporting information',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  answer(p,'F10','Only the gate.');
  answer(p,'F15','One purpose.');
  changed();
  p.guide.facts=openFacts();
  p.purposes=[];
  changed();
  for (const id of ['F10','F15']) assert.deepEqual(reasons(p,id),['assess']);
});

test('Recording the residual estimate leaves the original estimate intact, edits to the scenario still matter',()=>{
  const p=fresh(),changed=watchAdaptive(p),r=createRisk('R01');
  p.risks.push(r);
  changed();
  answer(p,'F43','Initial risk recorded.');
  answer(p,'F45','Assessed for staff and visitors.');
  changed();
  r.residualLevel='medium';
  changed();
  assert.equal(stale(p,'F45'),false);
  r.owner='Facilities manager';
  changed();
  assert.ok(stale(p,'F45'));
});

test('An ordinary first walk through 16 steps does not create a queue of repeat confirmations',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  for(const n of stepOrder){
    const [main,...extra]=groups[n-1];
    p.guide.last=main;
    changed();
    for (const id of [main,...extra]) {
      p.fields[id].status='working';
      p.fields[id].text='Reviewed';
      changed();
      answer(p,id,'Reviewed with the data owner.');
      changed();
    }
  }
  const reopened=[...steps.keys()].filter(id=>stale(p,id));
  assert.deepEqual(reopened,[]);
  assert.equal([...steps.keys()].length,41);
  assert.ok(reviewGroups(adaptiveItems(p),'context').size>0);
});

test('A reasoned absence of a DPO offers a separate review, never a silent answer',()=>{
  const p=fresh(),changed=watchAdaptive(p);
  p.guide.signals.F51='no';
  changed();
  assert.equal(adaptiveItem(p,'F52').kind,'waiting');
  delete p.guide.signals.F51;
  Object.assign(p.fields.F51,{status:'na',reason:'Appointment reviewed against relevant requirements.'});
  changed();
  assert.ok(!dpoConflict(p));
  assert.equal(dpoExcluded(p),false);
  for(const lang of ['sk','en']) {
    const item=adaptiveItem(p,'F52',lang);
    assert.equal(item.kind,'exclude');
    assert.ok(item.evidence.includes(p.fields.F51.reason));
    assert.equal(complete(p,'F52'),false);
  }
  Object.assign(p.fields.F52,{status:'na',reason:'No DPO recommendation to respond to.'});
  changed();
  assert.ok(dpoExcluded(p));
  assert.ok(complete(p,'F52'));
  const pending=structuredClone(p);
  pending.guide.context={history:[],review:{F51:['F13']}};
  assert.equal(complete(pending,'F52'),false);
  assert.equal(dpoExcluded(pending),false);
  for(const modify of [
    copy=>copy.fields.F51.text='DPO advice is attached.',
    copy=>copy.guide.signals.F51='yes',
    copy=>copy.fields.F52.choices.push('F52-01'),
    copy=>copy.risks.push({...createRisk('R01'),dpo:'Response to DPO advice.'}),
    copy=>copy.decision.dpo='Advice accepted by controller.'
  ]) {
    const copy=structuredClone(p);
    modify(copy);
    assert.ok(dpoConflict(copy));
    assert.equal(dpoExcluded(copy),false);
    assert.equal(complete(copy,'F52'),false);
    for (const lang of ['sk','en']) assert.equal(adaptiveItem(copy,'F52',lang).kind,'review');
  }
});
