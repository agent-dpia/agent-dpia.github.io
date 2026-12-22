import {trackDraft} from './draft-check.js';
import {h} from './ui.js';
import {action,choice,div,fold,jump,para} from './components.js';
import {language} from './i18n.js';
import {LIMITS} from './model.js';
import {complete} from './guide.js';
import {contextCopy} from './context-copy.js';
import {activeProfile} from './context-state.js';
import {nextPrompts} from './context-hints.js';
import {caseFacts,combineFragments,evidenceSummary,titleFor} from './context-facts.js';
import {stepNumber,rememberUse,reviewSources,acknowledgeContext} from './context-ledger.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const tag=(el,k,v='')=>{el.dataset[k]=v;return el;};
const heading=(label,cls)=>h('strong',{class:'assist-label '+cls},label);
const sourceLink=id=>jump(say('Krok ','Step ')+stepNumber(id)+' · '+titleFor(id,language.ui),
  'simple/'+stepNumber(id),'textlink');
const panelFold=(label,...parts)=>{
  const panel=fold(label,...parts);
  panel.classList.add('assist-fold');
  return panel;
};
export function reviewAlert(ctx,id,refresh) {
  const sources=reviewSources(ctx.p,id);
  if(!sources.length) return null;
  const panel=tag(div('assist-alert'),'contextReview',id);
  panel.append(heading(say('Podklady sa zmenili','Sources have changed'),'audit'),
    para(say('Skontrolujte, či táto odpoveď ešte platí. Pôvodný text aj rozhodnutia zostali zachované.',
      'Check whether this answer still applies. Your original text and decisions have been kept.')),
    div('assist-links',sources.map(sourceLink)),
    action(say('Skontroloval som zmeny','I reviewed the changes'),()=>{
      acknowledgeContext(ctx.p,id);
      panel.remove();
      ctx.changed();
      refresh();
    },'soft','checked'));
  return panel;
}

export function evidenceBlock(p,id) {
  const rows=evidenceSummary(p,id,language.ui);
  if(!rows.length) return null;
  const render=row=>div('assist-evidence'+(row.open?' open':''),h('strong',{},row.label),
    para(row.value,'prose'),sourceLink(row.source));
  const title=say('Riziká a skúšky v záznamoch','Recorded risks and tests');
  if(id!=='F56') return panelFold(title+' · '+rows.length,rows.map(render));
  const block=div('assist-checks',heading(title,'audit'),rows.slice(0,2).map(render));
  if(rows.length>2) block.append(panelFold(say('Ďalšie záznamy','More records')+' · '+(rows.length-2),rows.slice(2).map(render)));
  return block;
}

function sourceDetail(fact,onSelect) {
  const label=joinLabel(fact);
  const title=fact.key.startsWith('screen:')?label:fact.label;
  const panel=panelFold(title);
  const body=panel.lastChild;
  if(!onSelect) {
    body.append(para(fact.value,'prose'),sourceLink(fact.source));
    return panel;
  }
  const area=h('textarea',{readonly:true,rows:Math.min(6,Math.ceil(fact.value.length/64)+1),
    'aria-label':title,'data-excerpt':fact.key,spellcheck:'false'});
  area.value=fact.value;
  const whole=choice(say('Použiť celý text','Use full text'),false,on=>onSelect(fact,on),'checkbox','',fact.key);
  const check=tag(whole.querySelector('input'),'pickFact',fact.key);
  const note=h('small',{role:'status'});
  const use=tag(action(say('Použiť označenú časť','Use selection'),()=>{
    const value=area.value.slice(area.selectionStart,area.selectionEnd).trim();
    if(!value) {
      note.textContent=say('Označte časť textu vyššie.','Select part of the text above.');
      area.focus();
      return;
    }
    check.checked=false;
    onSelect({...fact,value},true);
    note.textContent=say('Úryvok je v návrhu.','Excerpt added to draft.');
  },'textlink'),'pickExcerpt',fact.key);
  check.addEventListener('change',()=>{note.textContent='';});
  body.append(area,div('assist-links',whole,use),note,sourceLink(fact.source));
  return panel;
}
const joinLabel=f=>f.label+' · '+say('krok ','step ')+stepNumber(f.source);

function fragments(facts,open,select) {
  const nodes=[];
  const chosen=facts.filter(x=>x.key.startsWith('flow:')||x.key==='screen:controller');
  const more=facts.filter(x=>!chosen.includes(x));
  if(chosen.length) {
    const list=div('assist-known');
    for(const fact of chosen) {
      const row=choice([h('small',{},fact.recorded?say('Prevádzkovateľ zo screeningu','Controller from screening'):
        say('Potvrdený priebeh úlohy · krok 2','Confirmed workflow · step 2')),fact.value],
        false,on=>select(fact,on),'checkbox','',fact.key);
      tag(row.querySelector('input'),'pickFact',fact.key);
      list.append(row);
    }
    nodes.push(list);
  }
  if(more.length) {
    const all=panelFold(say('Použiť úryvok zo skoršej odpovede','Use an earlier passage')+' · '+more.length,
      para(say('Vyberte podklad a označte text aj s dôležitými výhradami.',
        'Open a source and select the relevant text, including any limitations.'),'hint'),
      more.map(item=>sourceDetail(item,select)));
    nodes.push(all);
  }
  if(open.length) nodes.push(panelFold(say('Ešte nepotvrdené podklady','Unconfirmed information')+' · '+open.length,
    para(say('Tieto údaje sa zatiaľ nedajú prevziať. Skontrolujte ich pri zdroji.',
      'Review these entries at their source before reusing them.'),'hint'),open.map(f=>sourceDetail(f))));
  return nodes;
}

// The editor holds the temporary selection. Only an explicit insertion writes
// canonical text and an audit event. No legal choices or permissions are set.
export function contextPanel(ctx,id,area,edit,warn) {
  const {p}=ctx, lang=language.ui, a=p.fields[id];
  const profile=activeProfile(p)||'other';
  const hints=nextPrompts(id,profile,lang);
  const {facts,open}=caseFacts(p,id,lang,complete);
  const panel=tag(div('assist'),'contextStep',id);
  const selected=new Map();
  const draft=div('assist-preview');
  const preview=tag(para('','prose'),'contextPreview');
  const insert=tag(action('',apply,'soft','add'),'insertContext');
  const info=h('small',{role:'status'});
  const reset=action(say('Zrušiť výber','Clear choices'),clear,'textlink');
  draft.append(heading(say('Návrh odpovede','Draft answer'),'known'),preview,
    div('assist-links',insert,reset),info);
  function select(item,on) {
    if(on) selected.set(item.key,item);
    else selected.delete(item.key);
    refresh();
  }
  function combined(text,accepted){
    return (id==='F01' && accepted[0]?.key==='screen:controller'?[text,a.text]:[a.text.trimEnd(),text]).filter(Boolean).join('\n\n');
  }
  function finalText(){
    const {text,accepted}=combineFragments([...selected.values()],a.text,id);
    return text?combined(text,accepted):'';
  }
  trackDraft(panel,{preview:finalText,apply,clear,focus:()=>insert.focus()});
  const result=para('','prose');
  const summaryText=panelFold(say('Ako bude vyzerať celá odpoveď?','Preview the full answer'),result);
  draft.append(summaryText);
  function refresh() {
    const {text,accepted}=combineFragments([...selected.values()],a.text,id);
    draft.hidden=!selected.size;
    preview.textContent=text;
    result.textContent=finalText();
    summaryText.hidden=!text||!a.text.trim();
    insert.textContent=a.text.trim()?(id==='F01' && accepted[0]?.key==='screen:controller'?
      say('Vložiť pred odpoveď','Insert before answer'):say('Pridať k odpovedi','Append to answer')):say('Vložiť do odpovede','Insert into answer');
    insert.disabled=!text;
    info.textContent=text?say('Výber je zatiaľ iba v návrhu. Po vložení môžete text upraviť.','Your selections are still a draft. You can edit the text after inserting it.'):
      say('Vybraný text už v odpovedi je.','The selected text is already in your answer.');
  }
  function clear(){
    selected.clear();
    for(const el of panel.querySelectorAll('input:checked')) el.checked=false;
    for(const note of panel.querySelectorAll('.assist-fold small[role=status]')) note.textContent='';
    refresh();
  }
  function apply() {
    const {text,accepted}=combineFragments([...selected.values()],a.text,id);
    if(!text) return;
    const current=caseFacts(p,id,lang,complete).facts;
    if(accepted.some(item=>!item.hint && !current.some(f=>f.key===item.key && f.value.includes(item.value)))) {
      warn(say('Zdroj sa zmenil. Znovu otvorte krok a skontrolujte výber.',
        'A source changed. Reopen this step and check the selection.'));
      return;
    }
    const next=combined(text,accepted);
    if(next.length>LIMITS.text) return warn(say('Návrh je príliš dlhý. Vyberte kratšiu časť.',
      'The draft is too long. Select a shorter passage.'));
    if(!rememberUse(p,id,accepted,lang)) return warn(say('V histórii už nie je miesto. Text môžete doplniť ručne.',
      'History is full. You can still type your answer.'));
    area.value=a.text=next;
    clear();edit();
    area.focus();area.scrollIntoView({block:'center'});
    return true;
  }
  const summary=evidenceBlock(p,id);
  if(summary) panel.append(summary);
  if(facts.length || open.length) panel.append(div('assist-past',heading(say('Z vašich odpovedí','From your answers'),'known'),
    fragments(facts,open,select)));
  const options=div('context-grid');
  for(const item of hints.choices) {
    const part={source:id,key:'hint:'+profile+':'+item.id,value:item.text,hint:true};
    const label=choice(item.label,false,on=>select(part,on),'checkbox','',item.id);
    tag(label.querySelector('input'),'pickHint',item.id);
    options.append(label);
  }
  panel.append(div('assist-more',heading(say('Čo ešte doplniť','What to add'),'audit'),tag(para(contextCopy(profile,lang).prompts[id]||hints.question,'assist-question'),'contextTip'),
    heading(id==='F25'?say('Ďalšie situácie na preverenie','Other circumstances to check'):say('Možné odpovede','Suggested wording'),'suggested'),
    para(say('Vyberte iba to, čo u vás platí, alebo odpovedzte vlastnými slovami.',
      'Choose only what applies or write your own answer.'),'hint'),options),draft);
  area.addEventListener('input',refresh);
  refresh();
  return {panel,refresh,keys:new Set([...facts,...open].map(f=>f.source))};
}

export function readOnlyContext(p,id) {
  const {facts,open}=caseFacts(p,id,language.ui,complete);
  const evidence=evidenceBlock(p,id);
  const block=tag(div('assist-existing'),'contextStep',id);
  if(evidence) block.append(evidence);
  const rows=[...facts,...open];
  if(rows.length) block.append(panelFold(say('Súvisiace odpovede','Related answers')+' · '+rows.length,
    rows.map(row=>div('assist-related',sourceLink(row.source),
      row.key.startsWith('screen:')?h('strong',{},row.label):null,
      open.includes(row)?h('small',{},say('Na kontrolu','Needs review')):null,para(row.value,'prose')))));
  return block;
}
