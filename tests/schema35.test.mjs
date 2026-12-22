import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scopedFields} from '../assets/universal-fields.js';

const schema=lang=>JSON.parse(readFileSync(new URL('../data/schema'+(lang==='en'?'.en':'')+'.json',import.meta.url)));
const profile=(ai,capabilities=[])=>({profile:{types:['camera'],ai,capabilities}});
const field=(s,id)=>s.fields.find(item=>item.id===id);
const option=(s,id)=>field(s,id.slice(0,3)).options.find(item=>item.id===id);
const relevant=v=>[v.preamble,...v.fields.flatMap(f=>[f.title,f.question,f.markdown,...f.refs,...f.options.map(o=>o.label)]),
  ...v.worksheets.flatMap(w=>[w.title,w.markdown,...w.prompts.map(p=>p.label),...w.tables.flatMap(t=>t.headers)]),
  ...v.sections09.map(w=>w.markdown)].join('\n');
const oldMark=/(?:\bAI\b|\bagent(?:s|ov|ická|om|i|a)?\b|\bsub-?agent|\borchestrat|\borchestrát|\bCAISI|\bLLM|\bRAG\b|\bembedding|\bchatbot|\bmodel(?:ov| weights)|\bprompt|\bmemories|\bmemory|\bpamä|\btraining|\btrén|\bR24-[AB]|\bSPE-LLM|\bEDPS-GAI)/iu;
const mapping=s=>[s.nodes,s.fields.map(f=>[f.id,f.dt,f.nodeId,f.source]),
  s.worksheets.map(w=>[w.id,w.source,w.prompts.map(p=>p.id),w.tables.map(t=>[t.id,t.headers.length])]),
  s.sections09.map(w=>[w.id,w.source]),s.gates];

for(const lang of ['sk','en']){
  const original=schema(lang);
  test('Neutral and uncertain scope keep the crosswalk, expert tables and legal conditions · '+lang,()=>{
    const initial=JSON.stringify(original);
    for(const choice of ['no','unknown']){
      const view=scopedFields(profile(choice),original,lang);
      assert.deepEqual(mapping(view),mapping(original));
      const body=relevant(view);
      assert.equal(body.match(oldMark)?.[0],undefined);
      assert.equal(view.fields.length,57);
      for(const f of view.fields){
        const src=field(original,f.id);
        assert.equal(f.universal,true);
        assert.ok(f.markdown.includes(f.question),f.id);
        assert.ok(f.refs.some(r=>r.includes('[EDPB-T]')),f.id);
        for(const ref of f.refs)assert.ok(f.markdown.includes(ref),f.id);
        assert.equal(f.markdown.split('\n').filter(line=>line.startsWith('|')).length,
          src.markdown.split('\n').filter(line=>line.startsWith('|')).length,f.id);
        for(const o of f.options){
          assert.ok(o.universal && o.label && option(original,o.id),o.id);
        }
      }
      for(const w of view.worksheets){
        assert.equal(w.markdown,view.sections09.find(s=>s.id===w.id).markdown,w.id);
        for(const t of w.tables)for(const h of t.headers)assert.ok(w.markdown.includes(h),w.id);
        for(const p of w.prompts)if(p.id.startsWith('p0-'))assert.ok(w.markdown.includes(p.label),w.id);
      }
      assert.match(field(view,'F22').question,lang==='en'?/access/u:/prístup/u);
      assert.match(field(view,'F23').question,lang==='en'?/backups/u:/zálohy/u);
      assert.match(field(view,'F33').markdown,/22\(4\)/u);
      assert.ok(field(view,'F33').markdown.includes('GDPR-CORR-2018'));
      assert.ok(field(view,'F35').markdown.includes('GDPR-CORR-2021'));
      assert.match(field(view,'F39').markdown,/72/u);
      for(const id of ['F14-04','F19-02','F20-02','F21-01','F23-03'])assert.equal(option(view,id),undefined,id);
    }
    assert.equal(JSON.stringify(original),initial);
  });
  test('Separate agent, model and earlier scope options with no shared case state · '+lang,()=>{
    assert.equal(scopedFields({},original,lang),original);
    assert.equal(scopedFields(profile('yes',['read']),original,lang),original);
    const ai=scopedFields(profile('yes',['score']),original,lang);
    assert.ok(option(ai,'F14-04'));
    assert.equal(option(ai,'F19-02'),undefined);
    assert.doesNotMatch(relevant(ai),/\bagent\b|\bagenta\b|\bsub-?agent|\borchestrat|\borchestrát/iu);
    const revised=profile('no');
    revised.fields={F14:{choices:['F14-04']}};
    const before=JSON.stringify(revised);
    const view=scopedFields(revised,original,lang);
    const historical=option(view,'F14-04');
    assert.ok(historical.label.endsWith(option(original,'F14-04').label));
    assert.match(historical.label,lang==='en'?/Earlier scope/u:/Skorší rozsah/u);
    assert.equal(JSON.stringify(revised),before);
    assert.equal(option(scopedFields(profile('no'),original,lang),'F14-04'),undefined);
  });
}
