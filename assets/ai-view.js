import {askScope} from './profile-editor.js';
import {catalogIncludes} from './universal-risks.js';
import {h, button, confirmAction} from './ui.js';
import {action, jump, div, head, para, icon} from './components.js';
import {language} from './i18n.js';
import {criteriaLabels} from './screening.js';
import {parseInterview,createInterviewProject,MAX_INTERVIEW_BYTES} from './interview.js';

const tr=(sk,en)=>language.ui==='en'?en:sk;
const label=()=>tr('Pripraviť DPIA s vlastnou AI','Prepare a DPIA with your own AI');
const home=()=>jump(tr('Moje DPIA','My DPIAs'),'projects','textlink','back');
const cmd=lang=>{
  // Public material only. Never copy the location of a private deployment or a user value.
  const link='https://agent-dpia.github.io/ai/guide-'+lang+'.md';
  return lang==='en'
    ? 'Help me prepare a DPIA through a conversation in English. Use the attached AgentDPIA guide or read '+link+' first. If you cannot read it, ask me to attach the file. First establish what the processing involves and whether it uses AI. Ask one question at a time. Confirm any context you already have with me. Record gaps as questions for the team. Never invent evidence, scores or approvals. Let me check your summary, then give me a downloadable agentdpia-interview v1 JSON file for review in AgentDPIA.'
    : 'Pomôž mi pripraviť DPIA rozhovorom po slovensky. Najprv si prečítaj priložené pokyny AgentDPIA alebo ich načítaj z '+link+' Ak ich nevieš otvoriť, vypýtaj si súbor. Zisti, čo posudzujeme a či sa pri tom používa AI. Pýtaj sa postupne po jednej otázke. Čo už o nás vieš, over si so mnou. Neznáme veci zapíš ako otázky pre kolegov. Nevymýšľaj dôkazy, hodnotenia ani schválenia. Daj mi skontrolovať zhrnutie a potom priprav na stiahnutie súbor JSON vo formáte agentdpia-interview v1 na kontrolu v AgentDPIA.';
};
// A copied chat response may be a single Markdown code block. Never extract
// objects from quoted conversations, surrounding prose or multiple blocks.
function unwrapText(raw) {
  if(raw.length>MAX_INTERVIEW_BYTES)return raw;
  const lines=raw.trim().split(/\r?\n/);
  if(lines.length>=3&&/^```(json)?\s*$/i.test(lines[0])&&lines.at(-1)==='```')
    return lines.slice(1,-1).join('\n');
  return raw;
}
async function loadDemo(lang) {
  const url = new URL('./ai/example-'+lang+'.json',document.baseURI);
  // Some browser engines block even same-origin fetch before reaching
  // the service worker when offline. Use the same public asset in that case.
  let response;
  try { response=await fetch(url) } catch { /* try installed copy */ }
  if(!response?.ok && 'caches' in window) {
    try { response=await caches.match(url.href) } catch { /* storage disabled */ }
  }
  if(!response?.ok)throw Error(tr('Ukážku sa nepodarilo načítať. Otvorte aplikáciu online a skúste znova.','Could not load the example. Open the app online and retry.'));
  return response.text();
}
function clipboardBox(lang){
  const instruction=cmd(lang);
  const text=h('textarea',{readonly:true,rows:6,value:instruction,spellcheck:'false','aria-label':tr('Zadanie pre AI','Prompt for your AI')});
  const preview=h('details',{class:'ai-prompt'},h('summary',{},tr('Zobraziť zadanie','View prompt')),text);
  const note=h('div',{role:'status',class:'ai-feedback'});
  const copy=action(tr('Kopírovať zadanie','Copy prompt'),async()=>{
    try {
      await navigator.clipboard.writeText(instruction);
      note.textContent=tr('Skopírované. Vložte zadanie do chatu so svojou AI.','Copied. Paste the prompt in your AI chat.');
    } catch {
      preview.open=true;
      text.focus();text.select();
      note.textContent=tr('Označené zadanie skopírujte ručne.','Copy the selected prompt manually.');
    }
  },'primary','copy');
  const getFile=h('a',{class:'link-button',href:'./ai/guide-'+lang+'.md',download:'AgentDPIA-'+lang+'.md'},icon('download'),tr('Stiahnuť pokyny','Download guide'));
  return div('ai-instructions',div('actions',copy,getFile),note,preview);
}

function entry(resume=false){
  return h('a',{href:'#ai',class:'ai-entry'},div('ai-mark',icon('chat')),
    div('ai-entry-copy',h('strong',{},resume?tr('Pokračovať v kontrole návrhu z AI','Resume your AI draft'):label()),h('span',{},resume?tr('Návrh zostane otvorený len v tejto karte.','This draft is open only in this tab.'):tr('Odpovedzte v chate a pred uložením si návrh skontrolujte.','Answer in your chat and review the draft before saving.'))),
    div('ai-entry-next',resume?tr('Pokračovať','Resume'):tr('Začať rozhovor','Start interview'),icon('arrow')));
}
function created(p,schema){
  const imported=schema.fields.filter(f=>p.fields[f.id].status==='working');
  const count=imported.length;
  return div('ai-created',div('ai-flag',icon('checked'),tr('Nová DPIA je uložená v tomto prehliadači','New DPIA saved in this browser')),
    head(p.name,tr('Prevzaté odpovede sú rozpracované. Najprv si overte, či DPIA potrebujete.','Imported answers are drafts. First review whether you need a DPIA.')),
    div('ai-summary',
      jump(tr('Otvoriť screening','Review screening'),'screening/1','link-button primary','list'),
      jump(tr('Prejsť šesť tém','Walk through six topics'),'simple/1','link-button','arrow'),
      jump(tr('Prejsť odpovede','Review answers')+' · '+count,'topics','link-button','guide'),
      jump(tr('Úlohy pre kolegov','Team tasks')+' · '+p.guide.tasks.length,'todo','link-button','clock')),
    count?h('details',{class:'ai-links',open:count<10},
      h('summary',{},tr('Otvoriť konkrétnu odpoveď','Go to an imported answer')),
      div('ai-links-list',imported.map(f=>jump(f.title,'guide/'+f.id,'textlink','chevron')))):null,
    div('ai-follow',h('h2',{},tr('Čo ešte skontrolovať','What to check next')),
      para(tr('Porovnajte údaje s podkladmi. Pri účeloch doplňte právny základ a pri úkonoch rozsah oprávnení. Pri rizikách zvážte ujmu ľudí aj účinnosť opatrení.','Compare the information with your sources. Complete the legal basis for each purpose and the permissions for each action. Consider harm to people and whether safeguards work.')),
      div('actions',jump(tr('Účely','Purposes'),'guide/F14'),jump(tr('Priebeh spracúvania','Processing steps'),'guide/F19'),jump(tr('Riziká','Risks')+' · '+p.risks.length,'risks'),jump(tr('Opatrenia','Safeguards')+' · '+p.controls.length,'controls'))),
    para(tr('Záver screeningu, výsledky skúšok, stanoviská a rozhodnutie zostali otvorené.','The screening conclusion, test results, opinions and decision remain open.'),'hint'),home());
}

export function createInterviewUI(){
  // Nothing from an interview is persisted until the user expressly creates a new DPIA.
  let review=null, paste='', busy=false;
  const pending=()=>!!review || !!paste.trim();
  function open(raw,schema) {
    if(review) throw Error(tr('Najprv dokončite alebo zavrite otvorený návrh v časti pre vlastnú AI.','Finish or discard the current draft under your own AI first.'));
    const draft=parseInterview(raw,schema,language.ui);
    review={draft,chosen:new Set(),edited:new Set(),filter:'all',edit:null};
    paste='';
  }
  function view(schema,save){
    const lang=language.ui;
    const root=div('ai-view');
    function show(focus=false){
      root.replaceChildren(review?reviewPage(review,schema,submit,discard):start());
      if(focus){
        const heading=root.querySelector('h1');
        heading.tabIndex=-1;
        heading.focus({preventScroll:true});
        window.scrollTo(0,0);
      }
    }
    async function discard(){
      if(busy || !await confirmAction(tr('Zahodiť návrh rozhovoru?','Discard interview draft?'),
        tr('Stratia sa aj úpravy v tomto náhľade. Uložené DPIA zostanú zachované.','Your edits in this preview will be lost. Saved DPIAs will stay unchanged.'),tr('Zahodiť návrh','Discard draft')))return;
      review=null;paste='';show(true);
    }
    async function submit(draft,changed){
      if(busy || !review)throw Error(tr('Prebieha zápis.','A save is in progress.'));
      busy=true;
      try{
        const result=await askScope({profile:null});
        if(!result)throw Error(tr('Návrh zostal otvorený.','Draft kept open.'));
        const profile=result.profile;
        const outside=draft.items.flatMap(row=>row.to).filter(id=>/^[RC]\d\d$/.test(id)&&!catalogIncludes({profile},id));
        if(outside.length)throw Error(tr('Mimo vybraného rozsahu. Upravte výber položiek alebo rozsah. ','Outside your scope. Review the selected items or scope. ')+outside.join(', '));
        const project=createInterviewProject(draft,schema,lang,changed,profile);
        await save(project);
        review=null;
        if(root.isConnected)root.replaceChildren(para(tr('Uložené.','Saved.')));
      }finally{busy=false}
    }
    function start(){
      const error=h('p',{id:'ai-error',role:'alert',hidden:true,tabindex:-1});
      let reading=false;
      const read=async source=>{
        if(reading||busy)return;
        reading=true;error.hidden=true;
        try{
          const raw=await source();
          if(!root.isConnected)return;
          if(/"format"\s*:\s*"agentdpia-app"/.test(raw))
            throw Error(tr('Toto je záloha. Na úvodnej stránke vyberte Obnoviť zo zálohy.','This is a backup. Choose Restore from backup on the home page.'));
          open(raw,schema);
          show(true);
        }catch(e){
          error.hidden=false;error.textContent=e.message;error.focus();
        }finally{reading=false}
      };
      function loadFile(files){
        if(!files?.length)return;
        const file=files[0],count=files.length;
        read(async()=>{
          if(count!==1||file.size>MAX_INTERVIEW_BYTES)
            throw Error(tr('Vyberte jeden súbor JSON do 512 KiB.','Choose one JSON file up to 512 KiB.'));
          const bytes=await file.arrayBuffer();
          try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
          catch{throw Error(tr('Súbor musí byť v kódovaní UTF-8.','The file must use UTF-8 encoding.'))}
        });
      }
      const file=h('input',{id:'ai-file',type:'file',accept:'.json,application/json',onchange:()=>{loadFile(file.files);file.value=''}});
      const drop=h('label',{class:'ai-drop',for:'ai-file',
        ondragover:e=>{e.preventDefault();drop.classList.add('over')},
        ondragleave:()=>drop.classList.remove('over'),
        ondrop:e=>{e.preventDefault();drop.classList.remove('over');loadFile(e.dataTransfer.files)}},
        icon('upload'),h('strong',{},tr('Vybrať alebo presunúť súbor','Choose or drop a file')),h('span',{},'JSON · max. 512 KiB'),file);
      const raw=h('textarea',{id:'ai-paste',rows:5,value:paste,spellcheck:'false',autocomplete:'off',
        'aria-label':tr('JSON z rozhovoru','Interview JSON'),oninput:()=>{paste=raw.value}});
      const preview=action(tr('Skontrolovať JSON','Review JSON'),()=>read(()=>unwrapText(raw.value)),'primary','eye');
      preview.id='ai-preview';
      const demo=action(tr('Vyskúšať ukážku bez chatu','Try an example without a chat'),()=>read(()=>loadDemo(lang)),'textlink','eye');
      demo.id='ai-demo';
      const pasteBox=h('details',{class:'ai-paste-box',open:!!paste},h('summary',{},tr('Alebo vložiť text JSON','Or paste JSON text')),raw,preview);
      return div('ai-start',home(),div('ai-intro',
        head(label(),tr('Rozhovor prebehne v nástroji, ktorý si vyberiete. Sem sa vrátite s návrhom na kontrolu.','Use an assistant of your choice for the interview. Bring the draft back here for review.'))),
        div('ai-panes',
          h('section',{class:'ai-pane ai-guide'},
            div('ai-number',tr('01  /  Váš AI asistent','01  /  Your AI assistant'),icon('chat')),
            h('h2',{},tr('Začnite rozhovor','Start the conversation')),
            para(tr('Skopírujte zadanie do nového chatu. Asistent sa bude pýtať na vaše nasadenie a na záver pripraví súbor JSON.','Paste the prompt into a new chat. Your assistant will ask about your deployment and prepare a JSON file at the end.')),
            clipboardBox(lang),
            para(tr('Ak asistent nevie otvoriť odkaz v zadaní, stiahnite pokyny a priložte ich do chatu.','If the assistant cannot open the link in the prompt, download the guide and attach it in the chat.'),'ai-fine')),
          h('section',{class:'ai-pane'},
            div('ai-number',tr('02  /  AgentDPIA','02  /  AgentDPIA'),icon('doc')),
            h('h2',{},tr('Skontrolujte návrh','Review your draft')),
            para(tr('Načítajte výstup z chatu. Sami vyberiete, čo sa prenesie do novej DPIA.','Load your chat output. You choose which items to include in a new DPIA.')),
            drop,pasteBox,error,demo)),
        div('ai-trust',icon('lock'),div('',h('strong',{},tr('Čo vidí váš asistent?','What can your assistant see?')),
         para(tr('Zadanie obsahuje iba verejné pokyny. AgentDPIA neposiela vaše odpovede do chatu. To, čo doň vložíte sami, spracuje poskytovateľ podľa svojich pravidiel. Používajte schválený nástroj a vynechajte osobné údaje, tajomstvá aj zálohy.','The prompt includes only public instructions. AgentDPIA does not send your answers to the chat. The provider handles what you share under its own terms. Use an approved tool and omit personal data, secrets and backups.')))));
    }
    show();
    return root;
  }
  return {open,view,created,pending,entry:()=>entry(pending())};
}


function reviewPage(state,schema,submit,discard){
  const {draft,chosen,edited}=state;
  const items=draft.items;
  const kinds={user:tr('Podľa používateľa','Reported by user'),document:tr('Podľa dokumentu','Document reference'),
    proposal:tr('Návrh AI','AI proposal'),question:tr('Otázka pre tím','Team question'),assumption:tr('Predpoklad','Assumption')};
  const screens={controller:tr('Prevádzkovateľ','Controller'),operation:tr('Opis činnosti','Operation'),
    sector:tr('Odvetvie','Sector'),country:tr('Krajina','Country'),...criteriaLabels};
  const labels=new Map([...schema.fields,...schema.risks,...schema.controls].map(o=>[o.id,o.title]));
  const destination=id=>id.startsWith('S.')?tr('Screening · ','Screening · ')+screens[id.slice(2)]:labels.get(id);
  const isTask=row=>['assumption','question'].includes(row.kind);
  const error=h('p',{class:'ai-warning',role:'alert',tabindex:-1,hidden:true});
  const name=h('input',{id:'ai-name',type:'text',value:draft.name,maxlength:200,autocomplete:'off',
    oninput:()=>{draft.name=name.value;update()}});
  const fieldset=h('fieldset',{class:'ai-items'});
  const notice=h('p',{class:'ai-warning',role:'status',hidden:true});
  const tally=h('strong',{'aria-live':'polite'}), detail=h('span');
  const select=button('',()=>{
    const set=visible(), remove=set.every(i=>chosen.has(i));
    for(const i of set)remove?chosen.delete(i):chosen.add(i);
    update();
  },'textlink');
  select.id='ai-all';
  const keep=action(tr('Vytvoriť novú DPIA','Create new DPIA'),async()=>{
    if(!chosen.size||state.edit||keep.disabled)return;
    const {accepted,changed}=selection();
    keep.disabled=true;fieldset.disabled=true;drop.disabled=true;
    name.disabled=true;filter.disabled=true;select.disabled=true;
    error.hidden=true;
    try{await submit({...draft,items:accepted},changed)}
    catch(e){
      fieldset.disabled=false;drop.disabled=false;name.disabled=false;filter.disabled=false;
      update();
      error.hidden=false;error.textContent=e.message;error.focus();
    }
  },'primary','arrow');
  keep.id='ai-save';
  const drop=button(tr('Zahodiť návrh','Discard draft'),discard,'textlink');
  drop.id='ai-discard';
  const filter=h('select',{id:'ai-filter','aria-label':tr('Filter podľa pôvodu','Filter by origin'),
    onchange:()=>{state.filter=filter.value;update()}},
    Object.entries({all:tr('Všetky položky','All items'),...kinds}).map(([id,title])=>{
      const count=items.filter(o=>id==='all'||o.kind===id).length;
      return count?h('option',{value:id},title+' ('+count+')'):null;
    }));
  filter.value=state.filter;
  function visible(){return items.flatMap((o,i)=>state.filter==='all'||o.kind===state.filter?[i]:[])}
  function selection(){
    const indexes=items.flatMap((_,i)=>chosen.has(i)?[i]:[]);
    const riskSet=new Set(indexes.map(i=>items[i].to[0]));
    let lost=0;
    const changed=new Set();
    const accepted=indexes.map((i,j)=>{
      const copy={...items[i]};
      if(edited.has(i))changed.add(j);
      if(copy.risks){
        const links=copy.risks.filter(r=>riskSet.has(r));
        lost+=copy.risks.length-links.length;
        if(links.length)copy.risks=links;
        else delete copy.risks;
      }
      return copy;
    });
    return {accepted,lost,changed};
  }
  function update(){
    const current=visible(),all=current.every(i=>chosen.has(i));
    const {accepted,lost}=selection();
    tally.textContent=tr('Vybrané ','Selected ')+chosen.size+tr(' z ',' of ')+items.length;
    detail.textContent=tr('Otvorené úlohy','Open tasks')+' · '+accepted.filter(isTask).length;
    select.textContent=all?tr('Zrušiť výber zobrazených','Deselect shown'):tr('Vybrať zobrazené','Select shown');
    select.disabled=filter.disabled=!!state.edit;
    keep.disabled=!!state.edit||!chosen.size||!name.value.trim();
    notice.hidden=!lost;
    notice.textContent=lost?tr('Vynechané väzby na nevybrané riziká','Links to excluded risks omitted')+' · '+lost+'. '+tr('Vybrané opatrenia zostanú v návrhu.','Selected safeguards stay in the draft.'):'';
    cards.forEach(({box,check,edit},i)=>{
      box.hidden=state.filter!=='all'&&state.filter!==items[i].kind;
      check.checked=chosen.has(i);
      edit.disabled=!!state.edit;
      box.classList.toggle('picked',check.checked);
    });
  }
  function card(row,i){
    const owner=row.owner?' · '+row.owner:'';
    const extra=isTask(row)?tr('Vytvorí otvorenú úlohu','Creates an open task')+owner:row.risks?.length?
      tr('Prepojiť s rizikom','Link to risk')+' · '+row.risks.map(destination).join(', '):'';
    const check=h('input',{type:'checkbox',id:'ai-pick-'+i,checked:chosen.has(i),onchange:()=>{check.checked?chosen.add(i):chosen.delete(i);update()}});
    const body=div('ai-item-body');
    const edit=action(tr('Upraviť','Edit'),()=>{
      state.edit={i,text:row.text,source:row.source,owner:row.owner||''};
      fill();update();body.querySelector('textarea').focus();
    },'textlink ai-edit','edit');
    const title=h('label',{for:check.id,class:'ai-item-title'},check,h('span',{class:'ai-badge '+row.kind},kinds[row.kind]),
      h('span',{class:'ai-target'},row.to.map(destination).join(' · ')));
    const box=h('article',{class:'ai-item','data-to':row.to[0],'data-kind':row.kind},
      div('ai-item-top',title,edit),body);
    function fill(){
      const entry=state.edit;
      if(entry?.i!==i){
        body.replaceChildren(para(row.text,'ai-answer'),div('ai-source',icon('pin'),h('span',{},row.source,
          edited.has(i)?tr(' · upravené pri kontrole',' · edited during review'):'')));
        if(extra||row.owner)body.append(para(isTask(row)?tr('Vytvorí otvorenú úlohu','Creates an open task')+(row.owner?' · '+row.owner:''):extra,'ai-task'));
        return;
      }
      const problem=h('p',{role:'alert',class:'ai-warning',hidden:true});
      const editor=(title,k,tag,limit)=>h('label',{},title,h(tag,{value:entry[k],maxlength:limit*2,autocomplete:'off',spellcheck:'false',
        oninput:e=>entry[k]=e.target.value,rows:tag==='textarea'?4:null}));
      function close(){state.edit=null;fill();update();edit.focus()}
      const apply=action(tr('Použiť úpravu','Apply edit'),()=>{
        const patched={...row,text:entry.text,source:entry.source};
        if(entry.owner.trim())patched.owner=entry.owner;
        else delete patched.owner;
        try{
          const next=parseInterview(JSON.stringify({...draft,items:items.map((o,j)=>j===i?patched:o)}),schema,language.ui);
          const n=next.items[i];
          if(n.text!==row.text||n.source!==row.source||n.owner!==row.owner)edited.add(i);
          delete row.owner;Object.assign(row,n);
          close();
        }catch(e){problem.hidden=false;problem.textContent=e.message}
      },'primary ai-apply','check');
      body.replaceChildren(editor(tr('Obsah','Text'),'text','textarea',1500),editor(tr('Zdroj alebo dôvod','Source or reason'),'source','input',240));
      if(row.kind==='question')body.append(editor(tr('Zodpovedná rola','Responsible role'),'owner','input',100));
      body.append(problem,div('actions',apply,button(tr('Zrušiť','Cancel'),close)));
    }
    fill();
    return {box,check,edit};
  }
  const cards=items.map(card);
  fieldset.append(...cards.map(c=>c.box));
  const top=div('ai-review-top',home(),drop);
  const panel=div('ai-review',top,head(tr('Čo prevezmete do DPIA?','What goes into your DPIA?'),
    tr('Porovnajte tvrdenia s podkladmi. Zdroj uviedol asistent a môže sa mýliť. Vybrané predpoklady a otázky dostane tím ako otvorené úlohy.','Check claims against the originals. The assistant may have misattributed sources. Selected assumptions and questions become open tasks.')),
    h('label',{class:'ai-name',for:'ai-name'},tr('Názov novej DPIA','Name of new DPIA'),name),
    div('ai-filter-row',filter,select),fieldset,error,
    div('ai-bottom',notice,div('ai-choice-row',div('ai-count',tally,detail),keep)),
    para(tr('Zostanú len vybrané položky. Do vytvorenia DPIA je návrh len v tejto karte. Obnovením stránky sa stratí.','Only selected items will be kept. Until you create the DPIA, this draft is in this tab only. Reloading discards it.'),'hint'));
  update();
  return panel;
}
