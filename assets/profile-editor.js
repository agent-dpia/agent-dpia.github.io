import {pendingDraft,resolveDraft} from './draft-check.js';
import {h,field,modal,button} from './ui.js';
import {div,para,action,icon} from './components.js';
import {phrase,language} from './i18n.js';
import {types,capabilities,profileGap,profileText,mode} from './profile.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const systemQuestion=()=>say('Používa sa pri spracúvaní umelá inteligencia?','Does this processing involve artificial intelligence?');

export function askScope(p=null,screen=false){
  const en=language.ui==='en';
  const original=p?.profile;
  const item={name:''};
  const title=p?say('Rozsah posúdenia','Assessment scope'):screen?phrase('Potrebujeme DPIA?'):phrase('Nové posúdenie');
  const label=screen?phrase('Názov screeningu'):phrase('Názov DPIA');
  const name=p?null:field(label,item,'name',()=>{},{small:true,attrs:{required:true,maxlength:200,autocomplete:'off',autofocus:true,
    placeholder:say('Napríklad ochrana skladu kamerami','For example, warehouse video surveillance')}});
  const body=div('profile-form',name);
  function group(key,legend,choices,radio=false){
    return h('fieldset',{'data-profile':key},h('legend',{},legend),div('profile-grid',Object.entries(choices).map(([id,line])=>
      h('label',{},h('input',{type:radio?'radio':'checkbox',name:'scope-'+key,value:id,
        checked:radio?original?.ai===id:original?.[key].includes(id)}),line[en?1:0]))));
  }
  const categories=group('types',say('Čo najlepšie vystihuje spracúvanie?','Which descriptions fit this processing?'),types);
  const ai=group('ai',systemQuestion(),{no:['Nie','No'],yes:['Áno','Yes'],unknown:['Neviem, overím','Unsure, I’ll check']},true);
  const features=group('capabilities',say('Čo AI dokáže?','What can the AI do?'),capabilities);
  const hint=para('','hint');
  const selected=k=>Array.from(body.querySelectorAll('input[name="scope-'+k+'"]:checked'),el=>el.value);
  const update=()=>{
    const [value]=selected('ai');
    features.hidden=value!=='yes';
    hint.textContent=value==='unknown'?say('Môžete pokračovať. Overte aj funkcie dodávateľa a vráťte sa cez Rozsah.','You can continue. Check supplier features and return via Scope.'):
      value==='yes'?say('Označte všetky známe funkcie. Oprávnenia a ľudskú kontrolu posúdite osobitne.','Select all known functions. You will assess permissions and human review separately.'):'';
    hint.hidden=!hint.textContent;
  };
  const error=h('p',{role:'alert',class:'profile-error',hidden:true});
  ai.addEventListener('change',()=>{update();error.hidden=true;});
  body.append(para(say('Môžete označiť viac možností. Výber upraví otázky a príklady. Kedykoľvek ho zmeníte.','Choose as many as apply. This tailors the questions and examples. You can change it later.'),'hint'),categories,ai,features,hint,error);
  if(p?.id) body.append(para(say('Pri zmene zostanú odpovede uložené. Skoršie závery a súvisiace záznamy bude potrebné preveriť.',
    'Changes keep your answers. You will need to review earlier conclusions and related records.'),'hint'));
  update();
  const submit=p?say('Uložiť rozsah','Save scope'):screen?phrase('Začať screening'):phrase('Začať posúdenie');
  return modal(title,body,(finish,el)=>{
    el.classList.add('profile-dialog');
    const go=button(submit,()=>{
      const input=name?.querySelector('input');
      if(input){
        input.setCustomValidity(item.name.trim()?'':phrase('Zadajte názov.'));
        if(!input.reportValidity())return;
      }
      const [value]=selected('ai');
      if(!value){
        error.hidden=false;
        error.textContent=say('Vyberte odpoveď o používaní AI. Pri neistote zvoľte „Neviem, overím“.','Choose an answer about AI use. If in doubt, select “Unsure, I’ll check”.');
        ai.querySelector('input').focus();return;
      }
      finish({name:item.name.trim(),profile:{types:selected('types'),ai:value,capabilities:value==='yes'?selected('capabilities'):[]}});
    },'primary');
    name?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();go.click();}});
    return [button(phrase('Zrušiť'),()=>finish(null)),go];
  });
}
export function changeScope(p,profile,lang){
  if(p.profile && ['ai','types','capabilities'].every(k=>String(p.profile[k])===String(profile[k])))return false;
  const prior=profileText(p,lang);
  const before=mode(p)==='none'?(lang==='en'?'without AI':'bez AI'):'';
  const change=lang==='en'?'The scope has changed. Check the workflow, previous choices, risks, safeguards and any recorded decision.':
    'Rozsah sa zmenil. Skontrolujte postup, skoršie voľby, riziká, opatrenia a prípadné rozhodnutie.';
  if(p.guide && p.guide.changes.length>=500)throw Error(say('História zmien je plná. Najprv uložte zálohu.','Change history is full. Back up the record first.'));
  p.profile=profile;
  if(p.screening){
    if(p.screening.outcome && p.screening.outcome!=='open') p.screening.recheck=true;
    delete p.screening.zeroReviewed;
    for(const row of Object.values(p.screening.criteria)) delete row.scopeReview;
  }
  if(p.guide){
    p.guide.changes.unshift({id:'h_'+crypto.randomUUID(),date:new Date().toISOString(),field:'F19',message:change,
      previous:[prior,before].filter(Boolean).join(' · ')+' → '+profileText(p,lang)+(mode(p)==='none'?(lang==='en'?' · without AI':' · bez AI'):''),resolution:''});
    for(const id of ['F09','F10','F13','F14','F15','F16','F19','F20','F21','F22','F23','F25','F27','F32','F33','F38','F41','F43','F47','F48','F51','F53','F54','F56','F57']){
      const a=p.fields[id];
      if(['answered','na'].includes(a.status))a.status='working';
    }
  }
  return true;
}
export function scopeBar(ctx){
  const {p}=ctx;
  const text=profileGap(p,language.ui);
  const edit=action(say('Rozsah','Scope'),async()=>{
    if(pendingDraft() && !await resolveDraft())return;
    const selection=await askScope(p);
    if(!selection || !edit.isConnected)return;
    try{if(changeScope(p,selection.profile,language.ui)){ctx.changed();ctx.render();}}
    catch(err){ctx.notice(err.message);}
  },'textlink','edit');
  return div('profile-bar no-print',edit,
    h('span',{class:'profile-info'},p.profile?profileText(p,language.ui):say('Vyberte rozsah pre tento záznam. Dovtedy zostanú pôvodné otázky. Po výbere sa odpovede zachovajú a dotknuté závery skontrolujete znova.','Choose the scope for this record. Until then, the original questions remain. Selecting a scope keeps your answers and flags affected conclusions for review.')),
    text?div('profile-check',icon('info'),text):null);
}
