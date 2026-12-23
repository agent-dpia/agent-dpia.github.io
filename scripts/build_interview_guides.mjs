// Run from any directory with Node.js. The published Markdown is self-contained.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { appLabel } from '../assets/version.js';
import { setLanguages } from '../assets/i18n.js';
import { criteriaLabels } from '../assets/screening.js';
import { portableMarkdown, sourceRevision } from '../assets/portable.js';
import { registerEditions } from '../assets/editions.js';

const root = new URL('../', import.meta.url);
const file = path => new URL(path, root);
const read = path => readFileSync(file(path), 'utf8');
const schemas = registerEditions(JSON.parse(read('data/schema.json')), JSON.parse(read('data/schema.en.json')));
const check = process.argv.includes('--check');
if (!check) mkdirSync(file('ai/'), {recursive:true});

function emit(name, data) {
  const path = 'ai/' + name;
  if (check) {
    if (read(path) !== data) throw Error(path+' is stale. Run node scripts/build_interview_guides.mjs.');
  } else writeFileSync(file(path), data);
  console.log(path, Buffer.byteLength(data), 'bytes');
}

const context = ['S.controller','S.operation','S.sector','S.country'];
const identifiers = entries => entries.map(r => r.id);
const criterionIds = Object.keys(criteriaLabels).map(id => 'S.' + id);
const fields = identifiers(schemas.sk.fields);
const risks = identifiers(schemas.sk.risks);
const controls = identifiers(schemas.sk.controls);
assert.deepEqual([fields.length, risks.length, controls.length, criterionIds.length], [57,24,26,9]);

// A portable structural check for authors of interview files. The app additionally
// checks duplicate keys, cross-row links, aggregate limits and hidden characters.
const string = (maxLength, multiline=false) => ({
  type:'string',minLength:1,maxLength,pattern:multiline?
    '^(?![\\s\\S]*\\r(?!\\n))(?=[\\s\\S]*\\S)[^\\u0000-\\u0009\\u000b\\u000c\\u000e-\\u001f\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff]*$':
    '^(?=.*\\S)[^\\u0000-\\u001f\\u007f-\\u009f\\u00ad\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff]*$'
});
const array = (items,maxItems=5) => ({type:'array',minItems:1,maxItems,items,uniqueItems:true});
const ref = name => ({$ref:'#/$defs/'+name});
function variant(kinds,targets,count,additional={}) {
  return {
    type:'object',additionalProperties:false,required:['kind','to','text','source'],
    properties:{
      kind:{enum:kinds},
      to:array(targets,count),
      text:ref('content'),
      source:ref('source'),
      ...additional
    }
  };
}
const fact = variant(['user','document'],{anyOf:[ref('field'),ref('criterion'),ref('context')]},5);
Object.assign(fact.properties.to,{contains:ref('context'),minContains:0,maxContains:1});
fact.if={properties:{to:{contains:{enum:context.filter(id => id!=='S.operation')}}}};
fact.then={properties:{text:string(1500)}};
const schema = {
  $schema:'https://json-schema.org/draft/2020-12/schema',
  title:'AgentDPIA interview v1',
  description:'Portable structural checks. AgentDPIA also verifies file size, duplicate keys and targets, cross-references, distinct countries, combined text and Unicode safety.',
  type:'object',additionalProperties:false,required:['format','version','lang','name','items'],
  properties:{
    format:{const:'agentdpia-interview'},version:{const:1},lang:{enum:['sk','en']},name:string(140),
    items:{type:'array',minItems:1,maxItems:200,items:{oneOf:[
      fact,
      variant(['proposal'],{anyOf:[ref('field'),ref('criterion')]},5),
      variant(['proposal'],ref('risk'),1),
      variant(['proposal'],ref('control'),1,{risks:array(ref('risk'))}),
      variant(['assumption'],ref('field'),1),
      variant(['question'],ref('field'),1,{owner:string(100)})
    ]}}
  },
  $defs:{
    content:string(1500,true),source:string(240),
    field:{enum:fields},criterion:{enum:criterionIds},context:{enum:context},
    risk:{enum:risks},control:{enum:controls}
  }
};
emit('interview.schema.json', JSON.stringify(schema,null,2)+'\n');

function example(lang) {
  const say = (sk,en) => lang==='en'?en:sk;
  return {format:'agentdpia-interview', version:1,lang,
    name:say('Ukážka · Zákaznícka podpora','Example · Customer service'),
    items:[
      {kind:'user',to:['S.controller','F01'],text:'Example Co',source:say('Odpoveď 1, organizácia','Answer 1, organisation')},
      {kind:'user',to:['S.operation','F19'],text:say('AI navrhuje znenie odpovede na reklamáciu. Odpovedá pracovník.','AI drafts a response to a complaint. A staff member sends it.'),source:say('Odpoveď 2, postup','Answer 2, workflow')},
      {kind:'document',to:['F13','S.sensitive'],text:say('Súčasťou podkladov je výška dlhu.','The inputs include the amount owed.'),source:say('Modelový opis vstupov, časť 2','Fictional input inventory, section 2')},
      {kind:'assumption',to:['F35'],text:say('Podpora možno pracuje mimo EHP.','Support might operate outside the EEA.'),source:say('Umiestnenie podpory v opise chýba.','The inventory omits support locations.')},
      {kind:'question',to:['F23'],text:say('Ako dlho zostáva návrh v pamäti?','How long does the draft stay in memory?'),source:say('Odpoveď 3, lehota neznáma','Answer 3, retention unknown'),owner:'IT'},
      {kind:'proposal',to:['R15'],text:say('Zákazník by mohol uhradiť vymyslený dlh podľa nesprávnej odpovede.','An incorrect reply could cause a customer to pay a debt they do not owe.'),source:say('Odpoveď 2 a opis vstupov','Answer 2 and input inventory')},
      {kind:'proposal',to:['C04'],risks:['R15'],text:say('Porovnať sumu s faktúrou. Pri skúške s odlišnou sumou musí pracovník návrh vrátiť.','Compare the amount with the invoice. In a test with a mismatch, staff should return the draft.'),source:say('Návrh ochrany pre R15','Suggested safeguard for R15')}
    ]
  };
}

function buildMap(lang,s) {
  const folder = lang === 'sk' ? 'podklady/' : 'podklady-en/';
  const mapping = {
    methodology:s.methodology, sourceStatus:s.legalSourceStatus, sourceId:s.sourceId,
    sourceRevision, paths:{},
    S:Object.fromEntries([...context.map((key,i) => [key,(
      lang === 'sk' ? ['Prevádzkovateľ','Opis operácie','Odvetvie','Krajina'] :
        ['Controller','Operation description','Sector','Country'])[i]]),
      ...Object.entries(criteriaLabels).map(([id,label]) => ['S.'+id,label])])
  };
  for (const [prefix,records] of [['F',s.fields],['R',s.risks],['C',s.controls]]) {
    const path = records[0].source.split('#')[0];
    const raw = read(folder+path);
    mapping.paths[prefix] = folder + path + '#{id}';
    mapping[prefix] = Object.fromEntries(records.map(row=>{
      const anchor=row.id.toLowerCase();
      assert.equal(row.source, path+'#'+anchor);
      assert(row.refs.length && raw.includes('id="'+anchor+'"'), row.id+' needs a source');
      return [row.id, row.testId ? [row.title,row.testId] : row.title];
    }));
  }
  mapping.paths.S = folder+s.fields.find(r=>r.id==='F09').source;
  return mapping;
}

// Line-oriented compact JSON keeps the catalogue usable in short context windows.
function block(lines) { return '```json\n'+lines+'\n```'; }
function objectLines(object) {
  return Object.entries(object).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n');
}
for (const lang of ['sk','en']) {
  setLanguages(lang);
  const s = schemas[lang];
  const {S,F,R,C,...meta}=buildMap(lang,s);
  const mapText = '{\n'+objectLines(meta)+',\n'+
    Object.entries({S,F,R,C}).map(([k,v])=>JSON.stringify(k)+':{\n'+objectLines(v)+'\n}').join(',\n')+'\n}';
  assert.deepEqual(JSON.parse(mapText),{...meta,S,F,R,C});
  const sample = example(lang);
  const {items,...header} = sample;
  const sampleText = '{\n'+objectLines(header)+
    ',\n"items":[\n'+items.map(x=>JSON.stringify(x)).join(',\n')+'\n]}';
  assert.deepEqual(JSON.parse(sampleText),sample);
  const directory=lang==='en'?'podklady-en':'podklady';
  const reg='dpia-agenticka-ai/04-register-zdrojov.md';
  const registry=read(directory+'/'+reg);
  const links=[['GDPR','gdpr-cons'],['EDPB-T','edpb-t'],['EDPB-E','edpb-e'],['WP248 rev.01 · III.B.a','wp248'],['CAISI','caisi']].map(([label,anchor])=>{
    assert(registry.includes('id="'+anchor+'"'));
    return '['+label+']('+directory+'/'+reg+'#'+anchor+')';
  });
  const lead=lang==='en'?'AgentDPIA methodology '+s.methodology+' · source register dated '+s.legalSourceStatus+'. Optional links for reviewers include':'Metodika AgentDPIA '+s.methodology+' · zdroje k '+s.legalSourceStatus+'. Pri kontrole možno otvoriť podklady';
  const trail=portableMarkdown(appLabel+' · '+lead+' '+links.join(' · ')+'.',s.materials);
  assert.equal((trail.match(/#library\//g)||[]).length,links.length);
  const rendered = read('scripts/interview-'+lang+'.md')
    .replace('{{example}}',block(sampleText)).replace('{{map}}',block(mapText)).replace('{{references}}',trail);
  assert(!rendered.includes('{{'));
  emit('guide-'+lang+'.md',rendered);
}
