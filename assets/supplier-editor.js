import {usesAI} from './profile.js';
import {language} from './i18n.js';
import {field, h, modal, confirmAction} from './ui.js';
import {action, choice, div, fold, jump, para} from './components.js';
import {uid, LIMITS} from './model.js';
import {answers, assignReply, commitments, duplicateTask, detailLimit, emptySupplier, supplierFacts, supplierFields,
  supplierKeys, supplierLabels, supplierLimit, supplierText, unlinkFact} from './supplier.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const question=key=>supplierFacts[key][language.ui==='en'?1:0];
const valueField=(title,row,key,edit,placeholder='')=>field(title,row,key,edit,{
  small:true,attrs:{'data-supplier-input':key,maxlength:detailLimit,placeholder}
});
const title=s=>[s.name.trim(),s.scope.trim()].filter(Boolean).join(' · ') || say('Nový dodávateľ','New supplier');
const hints={
  region:['Krajiny, úložiská a vzdialený prístup','Countries, hosting and remote access'],
  retention:['Lehota a spôsob overenia výmazu','Period and how erasure is checked'],
  backups:['Rotácia záloh a výmaz po obnove','Rotation and erasure after restoration'],
  training:['Účel a dotknuté údaje','Purpose and data involved'],
  support:['Kto, odkiaľ a s akým prístupom','Who, from where and with which permissions'],
  onward:['Názvy, úlohy a miesta spracúvania','Names, functions and processing locations']
};

function identity(s,edit) {
  return div('supplier-pair',
    valueField(say('Dodávateľ a služba','Supplier and service'),s,'name',edit),
    valueField(say('Na čo sa údaje vzťahujú?','What does this entry cover?'),s,'scope',edit,
      say('Účel, tok, fáza alebo verzia','Purpose, flow, phase or version')));
}
function answerFields(k,f,edit,short=false) {
  return div('supplier-pair',
    field(short?say('Odpoveď','Answer'):question(k),f,'answer',edit,{
      options:answers(k,language.ui),attrs:{'data-supplier-answer':k}
    }),valueField(say('Spresnenie','Details'),f,'detail',edit,say(...hints[k])));
}
function refreshHints() {
  document.querySelectorAll('[data-supplier-hint]').forEach(node=>node.dispatchEvent(new Event('supplierchange')));
}
export function supplierHint({p},id) {
  if(!supplierFields.includes(id)) return null;
  const panel=fold(say('Údaje od dodávateľov','Supplier information'));
  panel.dataset.supplierHint=id;
  const draw=()=>{
    const text=supplierText(p,id,language.ui);
    panel.hidden=!text;
    panel.querySelector('.fold-body').replaceChildren(para(text,'prose'),
      jump(say('Karty dodávateľov','Supplier cards'),'simple/4','textlink','edit'));
  };
  panel.addEventListener('supplierchange',draw);
  draw();
  return panel;
}
export function supplierCard(ctx,onUpdate) {
  const {p}=ctx, g=p.guide;
  const root=div('supplier-card');
  const list=div('supplier-list');
  const update=()=>{ctx.changed();onUpdate?.();refreshHints();};
  function show(s,open=false) {
    const name=h('strong',{},title(s));
    const box=div('supplier-body');
    const card=fold(name,box);
    card.dataset.supplier=s.id;
    card.open=open;
    const refresh=[];
    const touch=()=>{
      name.textContent=title(s);
      for (const f of Object.values(s.facts)) if(f.task) f.changed=true;
      refresh.forEach(fn=>fn());
      update();
    };
    box.append(identity(s,touch),
      valueField(say('Zdroj alebo odkaz na podklad','Source or evidence reference'),s,'source',update,
        say('Napríklad zmluva, verzia a dátum','For example, contract, version and date')));
    for (const k of supplierKeys) {
      if(k==='training' && !usesAI(p) && !s.facts[k].answer && !s.facts[k].detail && !s.facts[k].task)continue;
      const f=s.facts[k];
      const ref=div('supplier-source');
      const linked=()=>{
        ref.replaceChildren();
        const t=g.tasks.find(task=>task.id===f.task);
        if(!t) return;
        const note=f.changed?say('Odpoveď sa zmenila alebo má nový rozsah, preverte ju.','Reply changed or scope updated. Review it.'):
          say('Podklad z úlohy','Task source');
        ref.append(jump(note+' · '+(g.tasks.indexOf(t)+1),'todo/task/'+t.id,'textlink','file'),
          action(say('Odpojiť zdroj','Unlink source'),()=>{
            unlinkFact(f);
            update();
            linked();
          },'textlink'));
      };
      refresh.push(linked);
      linked();
      box.append(div('supplier-fact',answerFields(k,f,()=>{
        if(f.task) {f.changed=true;linked();}
        update();
      }),ref));
    }
    const remove=action(say('Odstrániť kartu','Remove card'),async()=>{
      if(!await confirmAction(say('Odstrániť kartu dodávateľa?','Remove supplier card?'),
        say('Údaje na tejto karte sa odstránia zo všetkých prepojených častí. Úlohy a ich odpovede zostanú.',
          'This removes the details from all linked sections. Tasks and replies will remain.'))) return;
      g.suppliers=g.suppliers.filter(item=>item!==s);
      if(!g.suppliers.length) delete g.suppliers;
      card.remove();
      update();
      add.focus();
    },'textlink danger');
    box.append(remove);
    list.append(card);
    if(open) box.querySelector('input').focus();
  }
  const add=action(say('Pridať dodávateľa','Add supplier'),()=>{
    if(g.suppliers?.length>=supplierLimit) return ctx.notice(say('Dosiahli ste limit kariet.','The supplier limit has been reached.'));
    const s=emptySupplier(uid('s'));
    (g.suppliers??=[]).push(s);
    show(s,true);
    update();
  },'soft','add');
  add.dataset.supplierAdd='';
  root.append(h('h3',{},say('Dodávatelia služieb','Service suppliers')),
    para(say('Ak dodávateľ spracúva údaje, pridajte kartu pre konkrétnu službu a rozsah. Jej údaje uvidíte pri súvisiacich otázkach.',
      'If a supplier processes data, add a card for that service and scope. Its details will appear with the relevant questions.'),'hint'),
    list,add);
  for (const s of g.suppliers||[]) show(s);
  return root;
}

// Changes stay in the dialog until the reviewer selects the relevant facts
// and confirms their scope. No reply is sent elsewhere or applied to a task
// status, existing legal conclusion or other supplier.
export function supplierReply(ctx,t) {
  const {p}=ctx, g=p.guide;
  const panel=div('supplier-reply');
  const status=div('supplier-status');
  const review=action(say('Spracovať odpoveď dodávateľa','Review supplier reply'),allocate,'soft','list');
  review.dataset.supplierReply=t.id;
  panel.append(status,review);
  function paint() {
    const rows=[];
    for(const s of g.suppliers||[]) {
      const selected=supplierKeys.filter(k=>s.facts[k].task===t.id);
      if(selected.length) rows.push(para([title(s),...selected.map(k=>supplierLabels(k,language.ui)),
        selected.some(k=>s.facts[k].changed) && say('Vyžaduje kontrolu','Review required')].filter(Boolean).join(' · '),'hint'));
    }
    status.replaceChildren(...rows);
    if(rows.length) status.append(jump(say('Karty dodávateľov','Supplier cards'),'simple/4','textlink','edit'));
    panel.hidden=!t.reply.trim() && !rows.length;
  }
  panel.addEventListener('supplierchange',paint);
  paint();
  async function allocate() {
    if(!t.reply.trim()) return ctx.notice(say('Najprv doplňte výsledok overenia.','Enter the reply first.'));
    const selection={id:''};
    const options={'':say('Vyberte službu…','Choose a service…')};
    for (const [i,s] of (g.suppliers||[]).entries()) options[s.id]=(i+1)+' · '+title(s);
    if((g.suppliers||[]).length<supplierLimit) options.new=say('Pridať novú službu','Add a new service');
    const fields=div('supplier-selection');
    const error=h('p',{class:'supplier-error',role:'alert'});
    const form=div('supplier-form',para(t.reply,'supplier-quote'),
      para(say('Vyberte službu a len tie údaje, ktoré odpoveď dokladá. Skontrolujte hodnoty pred uložením. Úlohu uzavriete osobitne.',
        'Choose one service and only the facts supported by this reply. Review the values before saving. Close the task separately.'),'hint'),
      field(say('Dodávateľ a rozsah','Supplier and scope'),selection,'id',paintFields,
        {options,attrs:{'data-supplier-target':''}}),fields,error);
    let s, draft, selected;
    function paintFields() {
      fields.replaceChildren();
      error.textContent='';
      s=selection.id==='new'?emptySupplier(uid('s')):g.suppliers?.find(x=>x.id===selection.id);
      if(!s) return;
      draft=structuredClone(s);
      selected={};
      if(selection.id==='new' || !s.name.trim() || !s.scope.trim()) fields.append(identity(draft,()=>{}));
      for(const k of supplierKeys) {
      if(k==='training' && !usesAI(p) && !s.facts[k].answer && !s.facts[k].detail && !s.facts[k].task)continue;
        const f=draft.facts[k];
        if(f.task && f.task!==t.id) {
          fields.append(para(supplierLabels(k,language.ui)+' · '+say('Iný zdroj. Najprv ho preverte na karte.',
            'Already linked to another reply. Check it on the card first.'),'hint'));
          continue;
        }
        const controls=answerFields(k,f,()=>{},true);
        controls.hidden=true;
        const tick=choice(question(k),false,on=>{
          if(on) selected[k]=f;
          else delete selected[k];
          controls.hidden=!on;
        },'checkbox','supplier-assignment',k);
        fields.append(div('supplier-row',tick,controls));
      }
    }
    const confirmed=await modal(say('Použiť odpoveď pri viacerých údajoch','Use a reply for several facts'),form,finish=>{
      const save=action(say('Prepojiť vybrané údaje','Link selected facts'),()=>{
        if (!s || !draft.name.trim() || !draft.scope.trim())
          error.textContent=say('Uveďte službu aj rozsah.','Identify the service and its scope.');
        else if (!assignReply(draft,t,selected))
          error.textContent=say('Označte aspoň jeden údaj a vyberte odpoveď pre každý označený údaj. Pri možnosti „Iné“ doplňte spresnenie.',
            'Choose at least one fact and an answer for each selected fact. Add details for “Other”.');
        else finish(true);
      },'primary');
      save.dataset.supplierApply='';
      return [action(say('Zrušiť','Cancel'),()=>finish(false)),save];
    });
    if(!confirmed) return;
    if(selection.id==='new') (g.suppliers??=[]).push(draft);
    else Object.assign(s,draft);
    ctx.changed();
    paint();
    ctx.notice(say('Údaje sú prepojené. Preverte aj zostávajúce otázky.','Facts linked. Check any remaining questions.'));
  }
  return panel;
}

export function commitmentPanel(ctx) {
  const {p}=ctx, g=p.guide, items=commitments(p,language.ui);
  if(!items.length) return null;
  const rows=items.map(c=>{
    const matched=c.match;
    const actionLink=matched ? div('actions',
      jump(say('Otvoriť prepojenú úlohu','View linked task'),'todo/task/'+matched.id,'textlink','file'),
      action(say('Odpojiť úlohu','Unlink task'),()=>{
        delete matched.origin;
        ctx.changed();
        ctx.render();
      },'textlink')) :
      action(say('Pripraviť alebo prepojiť úlohu','Create or link task'),()=>prepare(c),'soft','add');
    return div('commitment-line',h('strong',{},c.title),para(c.question,'prose'),
      matched && matched.question!==c.question ? para(say('Znenie úlohy sa líši. Preverte, čo ešte treba splniť.',
        'The task wording differs. Check what remains outstanding.'),'hint') : null,actionLink);
  });
  const panel=fold(say('Úlohy z opatrení a rozhodnutia','Tasks from safeguards and the decision'),rows);
  panel.classList.add('commitment-list');
  async function prepare(c) {
    const proposed={question:c.question,owner:c.owner,due:/^\d{4}-\d{2}-\d{2}$/.test(c.due)?c.due:'',task:''};
    const inputs=div('',
      field(say('Čo treba zistiť?','What needs checking?'),proposed,'question',()=>{},{rows:3}),
      field(say('Kto to overí?','Who will check?'),proposed,'owner',()=>{},{small:true}),
      field(say('Dokedy?','By when?'),proposed,'due',()=>{},{small:true,attrs:{type:'date'}}));
    const select={'':say('Vytvoriť novú úlohu','Create a new task')};
    for(const t of g.tasks) if(!t.origin && !t.done) select[t.id]=[t.owner,t.question].filter(Boolean).join(' · ');
    const error=h('p',{class:'supplier-error',role:'alert'});
    const body=div('supplier-form',para(c.question,'prose'),
      para(say('Všetko zostane v tomto prehliadači. Pred zdieľaním skontrolujte znenie a adresáta.',
        'Everything stays in this browser. Check the wording and recipient before sharing.'),'hint'),
      Object.keys(select).length>1 ? field(say('Použiť úlohu','Task'),proposed,'task',()=>{
        inputs.hidden=!!proposed.task;
        error.textContent='';
      },{options:select}) : null,inputs,error);
    const ok=await modal(c.title,body,finish=>[
      action(say('Zrušiť','Cancel'),()=>finish(false)),
      action(say('Potvrdiť úlohu','Confirm task'),()=>{
        if(!proposed.task) {
          if(!proposed.question.trim()) return error.textContent=say('Doplňte otázku.','Enter a question.');
          if(duplicateTask(p,proposed.question))
            return error.textContent=say('Rovnaká úloha už existuje. Preverte ju alebo ju vyberte v zozname.',
              'An open task has the same wording. Review it or select it from the list.');
          if(g.tasks.length>=LIMITS.records) return error.textContent=say('Dosiahli ste limit úloh.','Task limit reached.');
        }
        finish(true);
      },'primary')]);
    if(!ok) return;
    const task=proposed.task?g.tasks.find(t=>t.id===proposed.task):{
      id:uid('t'),question:proposed.question,owner:proposed.owner,due:proposed.due,field:'',reply:'',done:false};
    task.origin={key:c.key,record:c.record};
    if(!proposed.task) g.tasks.unshift(task);
    ctx.changed();
    ctx.render();
  }
  return panel;
}
