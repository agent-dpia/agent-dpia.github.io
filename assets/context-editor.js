// Writing aids for the guided editor. Only a deliberate insertion edits the prose.
// Profile switches and incomplete task outlines belong to the local workspace.
import {h,field,modal,confirmAction} from './ui.js';
import {action,choice,div,fold,icon,para,callout} from './components.js';
import {language} from './i18n.js';
import {plainOption} from './guide.js';
import {LIMITS} from './model.js';
import {contextCopy} from './context-copy.js';
import {activityFor} from './context-activities.js';
import {hasType} from './profile.js';
import {composeFlow} from './context-flow.js';
import {profiles,availableRows,plainProfile,activeProfile,draftOnly,chooseDraftProfile,selectProfile,profileKeys,secondaryUses,
  singleChoice,draftLimit,draftFor,saveRow,clearDraft,flowCheck} from './context-state.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const copy=key=>contextCopy(key,language.ui);
const tag=(node,key,value='')=>{node.dataset[key]=value;return node;};
const heading=text=>h('strong',{class:'context-heading'},text);

export function draftInserter(a,area,edit,warn,record=()=>true) {
  return async value=>{
    if (!value) return;
    if (a.text===value) {area.focus();return;}
    let next=value;
    if(a.text.trim()) {
      const mode=await modal(say('Už máte vlastnú odpoveď','You already have an answer'),
        para(say('Môžete dopísať návrh za svoj text alebo ním nahradiť celú odpoveď.',
          'You can append the draft to your text or replace the entire answer.')),
        finish=>[
          action(say('Ponechať pôvodnú','Keep original'),()=>finish(null)),
          action(say('Nahradiť odpoveď','Replace answer'),()=>finish('replace'),'danger'),
          action(say('Pridať na koniec','Append draft'),()=>finish('append'),'primary')]);
      if(!mode || !area.isConnected) return;
      if(mode==='append') next=a.text.trimEnd()+'\n\n'+value;
    }
    if(next.length>LIMITS.text) {
      warn(say('Na celý návrh už nie je miesto. Skráťte odpoveď alebo návrh.',
        'There is not enough space for the full draft. Shorten the answer or the draft.'));
      return;
    }
    if(!record(value)) return warn(say('História je plná. Doplňte odpoveď ručne.','History is full. Write your answer directly.'));
    area.value=a.text=next;
    edit();
    area.focus();
    area.scrollIntoView({block:'center'});
  };
}

function focusPicker(ctx,refresh) {
  const {p}=ctx;
  const keys=profiles(p);
  if(keys.length<2) return null;
  const select=h('select',{'data-context-focus':true,onchange:()=>{
    selectProfile(p,select.value);
    ctx.changed();
    refresh();
  }},h('option',{value:''},say('Vyberte jeden účel…','Choose one purpose…')),
    keys.map(key=>h('option',{value:key},copy(key).title)));
  select.value=activeProfile(p);
  return h('label',{class:'field'},h('span',{},say('Pre ktorý účel chcete pomôcku?','Which purpose would you like help with?')),select);
}

export function purposePicker(ctx,f,edit,insert,update) {
  const {p}=ctx,g=p.guide,a=p.fields.F14;
  const box=tag(div('context-picker'),'purposePicker');
  const focus=div('context-focus'),example=div('context-example');
  const hasExtras=()=>a.choices.some(id=>secondaryUses.includes(id));
  const options=Object.fromEntries(f.options.map(o=>[o.id,plainOption(o)]));
  const common=plainProfile(p);
  function sample() {
    const key=activeProfile(p);
    example.replaceChildren();
    const scoped=key==='other' && (activityFor(p)||hasType(p,'camera'));
    if(!key || (!profiles(p).length && !scoped)) return;
    const profile=contextCopy(key,language.ui,p);
    example.append(div('context-note',heading(say('Príklad na úpravu','Example to adapt')+' · '+profile.title),
      tag(para(profile.purpose,'prose'),'purposeSample'),
      tag(action(say('Použiť ako základ odpovede','Use as a starting point'),()=>insert(profile.purpose),'soft','add'),'usePurpose'),
      para(scoped?say('Vymyslený príklad opisuje účel. Doplňte, kde a ako používate AI.',
        'This fictional example describes the purpose. Add where and how you use AI.'):
        say('Príklad je vymyslený. Upravte ho podľa toho, čo skutočne robíte.',
        'This example is fictional. Edit it to match what you actually do.'),'hint')));
  }
  function showFocus() {
    const picker=focusPicker(ctx,sample);
    focus.replaceChildren(...(picker?[picker]:[]));
    sample();
  }
  function toggle(id,on) {
    if(draftOnly(id)) {
      chooseDraftProfile(p,id,on);
      ctx.changed();
    } else {
      a.choices=on?[...a.choices,id]:a.choices.filter(x=>x!==id);
      if(profileKeys.includes(id)) selectProfile(p,'');
      edit();
    }
    if(profileKeys.includes(id)) showFocus();
    else paintFurther();
  }
  const option=id=>choice(!common && profileKeys.includes(id)?copy(id).title:options[id],
    draftOnly(id)?g.drafting?.[id]:a.choices.includes(id),on=>toggle(id,on),'checkbox','F14',id);
  if(common) {
    // The intake selection points to optional wording. Never preselect a
    // purpose, even where one is common for that processing activity.
    box.append(focus,example);
    const more=profileKeys.filter(id=>options[id]);
    if(more.length) {
      const topics=fold(say('Ďalšie možnosti účelu','Further purpose options'),div('context-grid',more.map(option)));
      topics.open=more.some(id=>a.choices.includes(id));
      box.append(topics);
    }
  } else box.append(heading(say('Na čo AI používate?','What do you use AI for?')),
    para(say('Vyberte len to, čo platí. Účel môžete opísať aj rovno vlastnými slovami.',
      'Choose only what applies. You can also go straight to writing your own purpose.'),'hint'),
    div('context-grid',profileKeys.map(option)),focus,example);
  showFocus();

  const further=h('fieldset',{class:'simple-signal context-secondary','data-cue':'secondary'},
    h('legend',{},say('Využije niekto tieto údaje aj na iný účel?','Will anyone also use this data for another purpose?')),
    para(common ? say('Napríklad na kontrolu práce zamestnancov, marketing alebo na vlastné účely dodávateľa.',
      'For example, employee monitoring, marketing, or a supplier’s own purposes.') : say('Napríklad na tréning modelu, personalizáciu, bezpečnostný audit alebo pre vlastné potreby dodávateľa.',
      'For example, model training, personalisation, security audits or a supplier’s own purposes.'),'hint'));
  const radios=div('signal-choices');
  const extras=div('context-grid',secondaryUses.filter(id=>options[id]).map(option));
  const feedback=div('context-feedback');
  async function setFurther(value) {
    const conflict=value==='no' && hasExtras();
    if(conflict) {
      paintFurther();
      const ok=await confirmAction(say('Zrušiť označené ďalšie účely?','Clear the additional purposes you selected?'),
        say('Voľba „Nie“ zruší zaškrtnuté ďalšie účely. Vlastný text aj samostatné záznamy zostanú zachované.',
          'Choosing “No” clears the additional purpose checkboxes. Your text and separate records will stay unchanged.'),
        say('Zrušiť ďalšie účely','Clear additional choices'));
      if(!ok || !box.isConnected) return;
      a.choices=a.choices.filter(id=>!secondaryUses.includes(id));
    }
    if(value) (g.cues??={}).secondary=value;
    else if(g.cues) delete g.cues.secondary;
    paintFurther();
    if(conflict) edit();
    else {ctx.changed();update();}
  }
  const clear=action(say('Zrušiť výber','Clear choice'),()=>setFurther(''),'textlink');
  for(const [key,sk,en] of [['yes','Áno','Yes'],['no','Nie','No'],['unsure','Zatiaľ neviem','Not sure yet']])
    radios.append(choice(say(sk,en),false,()=>setFurther(key),'radio','cue-secondary',key));
  radios.append(clear);
  function paintFurther() {
    const v=g.cues?.secondary;
    for(const input of radios.querySelectorAll('input')) input.checked=input.value===v;
    for(const input of extras.querySelectorAll('input')) input.checked=a.choices.includes(input.value);
    clear.hidden=!v;
    extras.hidden=v!=='yes' && !hasExtras();
    feedback.replaceChildren();
    if(v==='no' && hasExtras()) feedback.append(callout(say('Označili ste aj ďalší účel. Skontrolujte odpoveď.',
      'An additional use is selected. Check your answer.'),true));
    else if(v==='yes') feedback.append(para(say('Označte známe použitia a v odpovedi opíšte, kto a na čo údaje použije.',
      'Select known uses and describe who will use the data and why in your answer.'),'hint'));
    else if(v==='unsure') feedback.append(para(say('Overte si to aj u dodávateľa. Otázka zostáva otvorená.',
      'Check with your supplier too. This question stays open.'),'hint'));
  }
  further.append(radios,feedback,extras);
  paintFurther();
  const general=fold(say('Ďalšie označenie účelu (nepovinné)','Additional purpose label (optional)'),option('F14-01'));
  general.open=a.choices.includes('F14-01');
  box.append(further,general);
  return box;
}

export const conflictText=()=>say('V návrhu systém koná samostatne, no nižšie ste uviedli „Nie“. Skontrolujte, čo môže zmeniť alebo odoslať.',
  'The draft describes an autonomous action, but you selected “No” below. Check what the system can change or send.');
// Preserve work when switching profiles while making inactive draft data visible.
export function storedDrafts(ctx,except='') {
  const panel=div('context-saved');
  const {p}=ctx;
  function paint() {
    panel.replaceChildren();
    const keys=Object.keys(p.guide?.drafting?.drafts||{}).filter(key=>key!==except);
    if(!keys.length) return;
    const list=fold(say('Uložené návrhy priebehu úlohy','Saved task drafts')+' · '+keys.length,
      para(say('Návrhy zostávajú v tomto prehliadači aj v zálohe JSON, aj keď zmeníte účel. Vymazaním návrhu sa nezmení vaša odpoveď.',
        'Drafts are kept in this browser and in JSON backups even if you change the purpose. Deleting a draft does not change your answer.'),'hint'));
    for(const key of keys) {
      const title=copy(key).title;
      const remove=action(say('Vymazať návrh','Delete draft'),async()=>{
        if(!await confirmAction(say('Vymazať návrh pre tento účel?','Delete the draft for this purpose?'),title,
          say('Vymazať návrh','Delete draft'))) return;
        clearDraft(p,key);
        ctx.changed();
        paint();
        panel.querySelector('summary')?.focus();
      },'textlink');
      remove.setAttribute('aria-label',remove.textContent+' · '+title);
      list.lastChild.append(div('context-top',h('strong',{},title),remove));
    }
    panel.append(list);
  }
  paint();
  return panel;
}

function outlineRow(ctx,profile,row,index,refresh) {
  const {p}=ctx,{key,options,title}=row,single=singleChoice(key,profile);
  const draft=draftFor(p,profile)[key];
  const state={ids:[...(draft?.ids||[])],text:draft?.text||''};
  const subtitle=h('small'),number=h('span',{class:'context-number'});
  const header=h('summary',{},number,div('',h('strong',{},title),subtitle),icon('down'));
  const list=div('context-grid');
  function paint() {
    const labels=options.filter(o=>state.ids.includes(o.id)).map(o=>o.label);
    if(state.text.trim()) labels.push(say('Vlastný text','Your own text'));
    subtitle.textContent=labels.join(' · ');
    subtitle.hidden=!labels.length;
    number.textContent=labels.length?'✓':index+1;
    detail.classList.toggle('has-response',!!labels.length);
    clear.hidden=!single||!state.ids.length;
  }
  function save() {
    saveRow(p,profile,key,state);
    paint();
    ctx.changed();
    refresh();
  }
  for(const opt of options) list.append(choice(opt.label,state.ids.includes(opt.id),on=>{
    state.ids=single?[opt.id]:on?[...state.ids,opt.id]:state.ids.filter(id=>id!==opt.id);
    save();
  },single?'radio':'checkbox','flow-'+key,opt.id));
  const clear=action(say('Zrušiť výber','Clear choice'),()=>{
    state.ids=[];
    for(const input of list.querySelectorAll('input')) input.checked=false;
    save();
    list.querySelector('input')?.focus();
  },'textlink');
  const custom=field(say('Vlastná veta alebo doplnenie','Your own sentence or extra detail'),state,'text',save,
    {rows:2,attrs:{'data-flow-custom':key,maxlength:draftLimit,placeholder:say('Napíšte vetu tak, ako má byť v opise.','Write it as you want it to appear in the description.')}});
  const detail=h('details',{class:'context-row','data-flow-key':key,open:index===0&&!draft},header,
    div('context-row-inner',list,clear,custom));
  paint();
  return detail;
}

export function flowEditor(ctx,insert) {
  const {p}=ctx;
  const box=div('context-outline'),body=div('context-body');
  let refresh=()=>{};
  const picker=focusPicker(ctx,()=>{
    render();
    box.dispatchEvent(new Event('contextfocus',{bubbles:true}));
  });
  if(picker) box.append(picker);
  box.append(body);
  function render() {
    body.replaceChildren();
    refresh=()=>{};
    const key=activeProfile(p);
    if(!key) {body.append(storedDrafts(ctx));return;}
    const rows=availableRows(p,key,language.ui);
    const profile=contextCopy(key,language.ui,p);
    const scoped=key==='other' && (activityFor(p)||hasType(p,'camera'));
    const count=h('span',{class:'context-count',role:'status'});
    const preview=tag(para('','prose'),'flowPreview');
    const warning=div('context-warning');
    const use=tag(action(say('Vložiť opis do odpovede','Insert description into answer'),
      ()=>insert(composeFlow(key,draftFor(p,key),language.ui)),'soft','add'),'useFlow');
    const clear=action(say('Vyčistiť návrh','Clear draft'),async()=>{
      if(await confirmAction(say('Vyčistiť tento návrh?','Clear this draft?'),
        say('Zmažú sa voľby a vlastné vety v tomto návrhu. Vaša odpoveď zostane zachovaná.',
          'This removes the choices and sentences in this draft. Your answer will stay unchanged.'),
        say('Vyčistiť návrh','Clear draft'))) {
        clearDraft(p,key);ctx.changed();render();
        body.querySelector('summary')?.focus();
      }
    },'textlink');
    const hint=para('','hint');
    refresh=()=>{
      const check=flowCheck(p,key);
      const full=check.count===rows.length;
      count.textContent=check.count+' / '+rows.length;
      preview.textContent=composeFlow(key,draftFor(p,key),language.ui);
      preview.hidden=!preview.textContent;
      clear.hidden=!Object.keys(draftFor(p,key)).length;
      use.disabled=!full||check.conflict;
      const existing=p.fields.F19.text;
      const same=full && existing===preview.textContent;
      use.disabled=use.disabled||same;
      hint.textContent=same?say('Tento opis už je v odpovedi. Skontrolujte ho a potvrďte.',
        'This description is in your answer. Review it before confirming.'):
        existing.trim() ? say('Vaša odpoveď je uložená osobitne. Zmeny návrhu sa do nej prenesú až po vložení všetkých piatich častí.',
          'Your answer is saved separately. Changes to the draft only carry over when you insert all five parts.'):
        full?say('Po vložení návrh skontrolujte, upravte a potvrďte v odpovedi.',
        'After inserting the draft, review, edit and confirm it in your answer.'):
        say('Na vloženie doplňte všetkých päť častí. Vlastný opis môžete napísať aj priamo do odpovede.',
          'Complete all five parts to insert the draft. You can also write directly in your answer.');
      warning.replaceChildren();
      if(check.conflict) warning.append(callout(check.scopeConflict ?
        say('Starší návrh obsahuje úkon mimo zvoleného rozsahu. Upravte výber alebo rozsah posúdenia.',
          'A previous draft includes an action outside the current scope. Review your selection or the scope.') : conflictText(),true));
    };
    body.append(div('context-top',heading(profiles(p).length||scoped?say('Priebeh úlohy','Task outline')+' · '+profile.title:
      say('Pomoc s opisom úlohy','Help describing a task')),count),
      ...(scoped ? [fold(say('Vymyslený príklad priebehu úlohy','Fictional workflow example'),para(profile.examples.F19,'prose'))] : []),
      para(say('Vyberte iba to, čo platí, alebo dopíšte vlastnú vetu. Návrh sa uloží osobitne pre tento účel.',
        'Pick only what applies or add your own sentence. The draft is saved separately for this purpose.'),'hint'),
      div('context-rows',rows.map((row,i)=>outlineRow(ctx,key,row,i,refresh))),
      div('context-note',heading(say('Návrh opisu','Draft description')),preview,hint,warning,div('simple-actions',use,clear)),storedDrafts(ctx,key));
    refresh();
  }
  render();
  return {box,refresh:()=>refresh()};
}
