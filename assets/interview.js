// An interview is a set of unverified notes. It never supplies native IDs,
// decisions, evidence, assessment scores, report settings or executable content.
import {createProject, createRisk, createControl, validateProject, LIMITS, uid} from './model.js';
import {newGuide} from './guide.js';
import {freshCountry, freshScreening} from './screening.js';
import {markOrigin} from './universal-risks.js';
import {catalogName} from './catalog-names.js';
import {createLocalizer} from './i18n.js';

export const MAX_INTERVIEW_BYTES = 512 * 1024;
const context = new Set(['S.controller','S.operation','S.sector','S.country']);
const kinds = ['user','document','proposal','assumption','question'];
const encoder = new TextEncoder();
const unsafe = /[\p{Default_Ignorable_Code_Point}\p{Cf}\p{Cs}\p{Zl}\p{Zp}\u0000-\u0009\u000b-\u001f\u007f-\u009f]/u;
const local = lang => (sk, en) => lang === 'en' ? en : sk;
const plain = obj => obj !== null && typeof obj === 'object' && Object.getPrototypeOf(obj) === Object.prototype;
const fields = (obj, required, optional=[]) => plain(obj) && required.every(key=>Object.hasOwn(obj,key)) &&
  Object.keys(obj).every(key=>required.includes(key) || optional.includes(key));
const tags = list => Array.isArray(list) && list.length > 0 && list.length <= 5 &&
  list.every(tag=>typeof tag === 'string') && new Set(list).size === list.length;

// JSON.parse validates syntax, but silently keeps only the last occurrence
// of a property. Walk the valid JSON tokens iteratively to catch aliases such
// as "kind" and "\u006bind" before using a single value from the object.
function checkMembers(raw, say) {
  const stack = [];
  for (let i=0; i<raw.length; i++) {
    const ch = raw[i];
    if (ch === '{' || ch === '[') {
      if (stack.length >= 4) throw Error(say('Príliš hlboké vnorenie údajov.', 'The file contains too many nested levels.'));
      stack.push(ch === '{' ? new Set() : null);
    } else if (ch === '}' || ch === ']') {
      stack.pop();
    } else if (ch === '"') {
      const start = i;
      while (raw[++i] !== '"') if (raw[i] === '\\') i++;
      const keys = stack[stack.length-1];
      if (!keys) continue;
      let next = i + 1;
      while (/\s/.test(raw[next])) next++;
      if (raw[next] !== ':') continue;
      const key = JSON.parse(raw.slice(start,i+1));
      if (keys.has(key)) throw Error(say('Ten istý kľúč sa v objekte opakuje.', 'A JSON object contains a duplicate key.'));
      keys.add(key);
    }
  }
}

function bound(raw, say) {
  if (typeof raw !== 'string') throw Error(say('Vložte rozhovor vo formáte JSON.', 'Provide the interview as JSON text.'));
  if (raw.length > MAX_INTERVIEW_BYTES || encoder.encode(raw).byteLength > MAX_INTERVIEW_BYTES)
    throw Error(say('Rozhovor presahuje limit 512 KiB.', 'The interview exceeds 512 KiB.'));
}

function readNotes(data, schema, say) {
  if (!fields(data,['format','version','lang','name','items']) ||
      data.format !== 'agentdpia-interview' || data.version !== 1)
    throw Error(say('Očakávame rozhovor agentdpia-interview verzie 1. Skontrolujte formát a položky súboru.',
      'Expected an agentdpia-interview file, version 1. Check the format and the file properties.'));
  if (!['sk','en'].includes(data.lang)) throw Error(say('Jazyk rozhovoru musí byť sk alebo en.', 'The interview language must be sk or en.'));
  if (!Array.isArray(data.items) || !data.items.length || data.items.length > 200)
    throw Error(say('Vyberte 1 až 200 položiek rozhovoru.', 'Select 1 to 200 interview items.'));

  let index = 0;
  function fail(sk, en) {
    throw Error((index ? say('Položka ','Item ') + index + ' · ' : '') + say(sk,en));
  }
  function text(value,key,max,multiline=false) {
    const s = typeof value === 'string' ? value.replace(/\r\n/g,'\n') : '';
    if (unsafe.test(s) || (!multiline && s.includes('\n')))
      fail(key+' obsahuje skryté znaky alebo nepovolený koniec riadka.',
        key+' contains hidden characters or an unexpected line break.');
    if (!s.trim() || Array.from(s).length > max || (key==='name' && s.length>200))
      fail(key+' musí obsahovať 1 až '+max+' znakov.', key+' must contain 1 to '+max+' characters.');
    return s.trim();
  }

  const name = text(data.name,'name',140);
  const known = rows => new Set(rows.map(r=>r.id));
  const form = known(schema.fields), risks = known(schema.risks), controls = known(schema.controls);
  const criteria = new Set(Object.keys(freshScreening().criteria).map(key=>'S.'+key));
  const once = new Set(), countries = new Set();
  const items = [];
  for (const row of data.items) {
    index++;
    if (!fields(row,['kind','to','text','source'],['owner','risks']))
      fail('Skontrolujte kľúče. Povinné sú kind, to, text a source.', 'Check the properties. Each item requires kind, to, text and source.');
    const {kind,to} = row;
    if (!kinds.includes(kind)) fail('Neznámy druh položky v kind.', 'Unknown item type in kind.');
    if (!tags(to)) fail('Pole to má obsahovať 1 až 5 rôznych cieľov.', 'The to array needs 1 to 5 distinct targets.');
    const task = kind === 'question' || kind === 'assumption';
    const special = to.some(id=>risks.has(id) || controls.has(id));
    const facts = to.filter(id=>context.has(id));
    if (task) {
      if (to.length !== 1 || !form.has(to[0]))
        fail('Otázka alebo predpoklad patrí k jednej položke F01 až F57.', 'A question or assumption needs one field from F01 to F57.');
    } else if (special) {
      if (kind !== 'proposal' || to.length !== 1)
        fail('Riziko alebo opatrenie zadajte samostatne ako návrh.', 'Each risk or control must be a separate proposal.');
    } else {
      if (!to.every(id=>form.has(id) || context.has(id) || criteria.has(id)))
        fail('Neznámy cieľ v poli to. Použite iba označenia z príručky.', 'Unknown target in to. Use only codes listed in the guide.');
      if (facts.length > 1 || (facts.length && kind === 'proposal'))
        fail('Uveďte len jeden základný údaj screeningu z odpovede alebo dokumentu.',
          'Provide only one screening context value from a user or document.');
    }
    const note = {kind,to:[...to],text:text(row.text,'text',1500,!facts.length || facts[0]==='S.operation'),
      source:text(row.source,'source',240)};
    if (Object.hasOwn(row,'owner')) {
      if (kind !== 'question') fail('Vlastníka možno zadať len pri otázke.', 'Only a question can have an owner.');
      note.owner = text(row.owner,'owner',100);
    }
    if (Object.hasOwn(row,'risks')) {
      if (!controls.has(to[0]) || !tags(row.risks) || !row.risks.every(id=>risks.has(id)))
        fail('Len opatrenie môže odkazovať na 1 až 5 rôznych rizík.', 'Only a control may link to 1 to 5 distinct risks.');
      note.risks = [...row.risks];
    }
    if (facts[0] === 'S.country') {
      const country = note.text.normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
      if (countries.has(country) || countries.size >= 30)
        fail('Uveďte najviac 30 rôznych štátov, každý samostatne.', 'Include up to 30 distinct countries, each in a separate item.');
      countries.add(country);
    } else if (special || facts.length) {
      const id = special ? to[0] : facts[0];
      if (once.has(id)) fail(id+' zadajte iba raz.', 'Include '+id+' only once.');
      once.add(id);
    }
    items.push(note);
  }
  for (const [i,note] of items.entries()) {
    index=i+1;
    for (const risk of note.risks || []) if (!once.has(risk))
      fail('Chýba samostatný návrh rizika '+risk+'.', 'Missing a separate proposal for risk '+risk+'.');
  }
  return {format:data.format, version:data.version, lang:data.lang, name, items};
}

// Project text stays in the language of the interview, irrespective of the
// reviewer's UI language. A note may contribute to several independent fields.
function materialise(notes, say, edited=new Set()) {
  const content = local(notes.lang);
  const labels = {
    user:content('Podľa používateľa','Reported by user'),
    document:content('Podľa dokumentu','Document reference'),
    proposal:content('Návrh AI','AI proposal'),
    assumption:content('Predpoklad AI na overenie','AI assumption to check'),
    question:content('Otázka z rozhovoru','Interview question')
  };
  const draftFields = {}, screening = freshScreening();
  const tasks = [], scenarios = [], measures = [];
  const field = id => draftFields[id] ??= {text:'',refs:'',status:'working'};
  function append(obj, key, value, target, separator='\n\n') {
    const next = obj[key] ? obj[key] + separator + value : value;
    if (next.length > LIMITS.text)
      throw Error(target + say(' · Skráťte súvisiace poznámky. Limit je 30 000 znakov.',
        ' · Shorten the combined notes. The limit is 30,000 characters.'));
    obj[key] = next;
  }
  for (const [i, note] of notes.items.entries()) {
    const {kind,to,text,source,owner} = note;
    const label = labels[kind];
    const change = edited.has(i) ? content(' · upravené pri kontrole',' · edited during review') : '';
    const ref = content('Rozhovor s AI','AI interview')+' '+(i+1)+' · '+label+' · '+source+change;
    const body = kind === 'proposal' ? label+' · '+text : text;
    if (kind === 'question' || kind === 'assumption') {
      tasks.push({field:to[0],question:label+' · '+text+'\n'+content('Podklad','Source')+' · '+source+change,
        owner:owner || '',due:'',reply:'',done:false});
    } else if (to[0].startsWith('R')) {
      scenarios.push({id:to[0],harm:body,refs:ref});
    } else if (to[0].startsWith('C')) {
      measures.push({id:to[0],description:body,refs:ref,risks:note.risks || []});
    } else {
      for (const id of to) {
        if (id.startsWith('F')) {
          append(field(id),'text',body,id);
          append(field(id),'refs',ref,id,'\n');
        } else if (context.has(id)) {
          const key=id.slice(2);
          // The source of a country name does not attest a national list check.
          if (key === 'country') screening.countries.push({...freshCountry(),country:text});
          else screening[key]=text;
          append(field('F09'),'refs',id+' · '+ref,'F09','\n');
        } else {
          const entry = screening.criteria[id.slice(2)];
          entry.answer='open';
          append(entry,'reason',body,id);
          append(entry,'source',ref,id,'\n');
          field('F09');
        }
      }
    }
  }
  return {draftFields, screening, tasks, scenarios, measures};
}

// Parsing and preview are independent of persistence, random IDs and live projects.
export function parseInterview(raw, schema, lang='sk') {
  const say = local(lang);
  bound(raw,say);
  let data;
  try { data = JSON.parse(raw); }
  catch { throw Error(say('Skontrolujte zápis JSON. Vložte iba obsah súboru s rozhovorom.',
    'Check the JSON syntax. Paste only the contents of the interview file.')); }
  checkMembers(raw,say);
  const notes = readNotes(data,schema,say);
  materialise(notes,say); // Fail early if combining valid notes would overflow an answer.
  return notes;
}

// The reviewer passes only accepted items. Recheck all edits and links, then
// construct fresh records using local factories, never a project supplied by AI.
export function createInterviewProject(draft, schema, lang='sk', edited=new Set(), profile=null) {
  const say = local(lang);
  const notes = readNotes(draft,schema,say);
  bound(JSON.stringify(notes),say);
  const {draftFields,screening,tasks,scenarios,measures} = materialise(notes,say,edited);
  const project = createProject(schema,notes.name);
  if(profile)project.profile=profile;
  project.screening=screening;
  project.guide=newGuide();
  for (const [id,answer] of Object.entries(draftFields)) Object.assign(project.fields[id],answer);
  project.guide.tasks=tasks.map(row=>({id:uid('t'),...row}));
  const translate = createLocalizer({ui:notes.lang}).t;
  const riskIds = new Map();
  for (const {id,harm,refs} of scenarios) {
    const risk = createRisk(id);
    riskIds.set(id,risk.id);
    Object.assign(risk,{title:catalogName(id,translate,project),type:schema.risks.find(r=>r.id===id).type,harm,refs});
    markOrigin(project,risk);
    project.risks.push(risk);
  }
  for (const {id,description,refs,risks} of measures) {
    const control = createControl(id);
    Object.assign(control,{title:catalogName(id,translate,project),description,refs});
    markOrigin(project,control);
    project.controls.push(control);
    for (const risk of risks) project.guide.links.push({from:riskIds.get(risk),to:control.id});
  }
  validateProject(project,schema);
  return project;
}
