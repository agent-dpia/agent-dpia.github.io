import {h,field,modal} from './ui.js';
import {action,div,jump,para,fold,choice} from './components.js';
import {language} from './i18n.js';
import {recordTitle} from './catalog-names.js';
import {prompts,keysFor,initReuse,planFor} from './reuse.js';
import {steps,dependencies,cite} from './adaptive-state.js';
import {groups} from './simple-plan.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const view=(p,container,key)=>({
  get value(){return p.guide?.reuse?.[container]?.[key]||'';},
  set value(v){initReuse(p)[container][key]=v;}
});

export function extraInputs(p,id,edit) {
  const keys=keysFor(id);
  if(!keys.length) return null;
  const inputs=keys.map(key=>{
    const row=prompts[key];
    return field(say(row[1],row[2]),view(p,'values',key),'value',edit,{small:true,attrs:{'data-shared':key}});
  });
  const box=div('reuse-inputs',...inputs);
  if(id==='F17') box.prepend(para(say('Doplňte len chýbajúce údaje. Počet požiadaviek a počet ľudí sa môžu líšiť.',
    'Add only missing details. Request volume and the number of people may differ.'),'hint'));
  return box;
}

export function verificationFields(p,c,edit){
  const adapter=key=>({
    get value(){return planFor(p,c)[key];},
    set value(v){
      const plans=initReuse(p).plans;
      (plans[c.id]??={due:'',proof:''})[key]=v;
      if(!plans[c.id].due && !plans[c.id].proof) delete plans[c.id];
    }
  });
  const input=(key,label)=>field(label,adapter(key),'value',edit,{small:true,attrs:{'data-plan':key}});
  return div('reuse-plan',
    para(say('Uveďte raz pre rozdelenie zodpovedností aj plán overenia. Skutočný výsledok zapíšete po skúške.',
    'Enter these details once for the role list and verification plan. Record actual results after the test.'),'hint'),
    div('inline-band',field(say('Kto overí účinnosť?','Who will verify effectiveness?'),c,'verifier',edit,{small:true,attrs:{'data-key':'verifier'}}),
      input('due',say('Plánovaný termín skúšky','Planned test date'))),
    input('proof',say('Aký doklad očakávate?','What evidence do you expect?')) );
}

function origin(source){
  const n=steps.get(source)?.step || groups.findIndex(g=>g[0]===source)+1;
  const url=steps.has(source)?'simple/'+n+'/'+source:'simple/'+n;
  return jump(say('Krok ','Step ')+n,url,'textlink reuse-origin','edit');
}
async function selectSource(ctx,item,fact,prior,update){
  const {p}=ctx;
  if(!prior && (p.guide.reuse?.refs[item.id]?.length||0)>=500) return ctx.notice(say('Dosiahli ste limit odkazov.','Reference limit reached.'));
  const draft={scope:prior?.valid?prior.scope:''};
  const examples=[...new Set([
    ...Object.values(p.guide.reuse?.refs||{}).flat().filter(r=>!r.changed).map(r=>r.scope).slice(-3),
    say('Rovnaký rozsah ako v zdroji','Same scope as the source'),
    say('Iba pilot','Pilot only')
  ])];
  const text=h('textarea',{readonly:true,rows:5,'aria-label':fact.label,id:'reuse-text'});
  text.value=fact.value;
  const selection=para('','prose');
  const preserve=prior?.valid && fact.value.slice(prior.start,prior.start+prior.value.length)===prior.value;
  let chosen=preserve?prior.value:fact.value, start=preserve?prior.start:0;
  const message=h('div',{role:'alert'});
  const choose=(from,to)=>{
    const value=text.value.slice(from,to);
    if(!value.trim()) return;
    if(chosen!==value || start!==from){
      covered.clear();
      coverage?.querySelectorAll('input').forEach(box=>box.checked=false);
    }
    start=from;
    chosen=value;
    selection.textContent=chosen;
    message.replaceChildren();
  };
  const partial=action(say('Použiť označenú časť','Use selection'),()=>{
    if(text.selectionEnd>text.selectionStart) choose(text.selectionStart,text.selectionEnd);
    else {text.focus();message.textContent=say('Najprv označte text v podklade.','Select text in the source first.');}
  },'textlink');
  const scope=field(say('Pre ktorú časť posúdenia údaj platí?','Which part of this assessment does the information cover?'),
    draft,'scope',()=>message.replaceChildren(),{small:true,attrs:{maxlength:1200,id:'reuse-scope',
    placeholder:say('Napríklad iba pilot, jeden účel alebo dodávateľ','For example, pilot only, one purpose or one provider')}});
  const scopes=div('reuse-scopes',examples.map(value=>action(value.length>70?value.slice(0,68)+'…':value,()=>{
    const input=scope.querySelector('input');
    input.value=draft.scope=value;
    message.replaceChildren();
    input.focus();
  },'soft')));
  const covered=new Set(preserve?prior.covers:[]);
  const coverage=item.id==='F17' && fact.source==='F09'?div('reuse-coverage',
    h('strong',{},say('Ktoré údaje obsahuje vybraný text?','Which details are in this excerpt?')),
    keysFor(item.id).map(k=>choice(prompts[k][language.ui==='en'?2:1],covered.has(k),on=>on?covered.add(k):covered.delete(k)))):null;
  const body=div('reuse-dialog',h('strong',{},fact.label),text,
    div('reuse-links',partial,action(say('Celý údaj','Use entire entry'),()=>choose(0,text.value.length),'textlink')),
    para(say('Vložený odkaz bude obsahovať','The reference will show'),'kicker'),selection,coverage,scope,scopes,
    para(say('Odkaz použijete ako podklad. Posúdenie potvrdíte samostatne.',
      'This links supporting information. Confirm the assessment separately.'),'hint'),message);
  choose(start,start+chosen.length);
  const ok=await modal(say('Použiť existujúci údaj','Use existing information'),body,finish=>[
    action(say('Zrušiť','Cancel'),()=>finish(false)),
    action(say('Prepojiť údaj','Link information'),()=>{
      if(!draft.scope.trim()){
        message.textContent=say('Uveďte rozsah použitia.','Specify where this applies.');
        scope.querySelector('input').focus();return;
      }
      if(chosen.length>30000 || !chosen.trim() || fact.value.slice(start,start+chosen.length)!==chosen){
        message.textContent=say('Označte kratšiu časť pôvodného textu.','Select a shorter part of the original text.');return;
      }
      finish(true);
    },'primary')]);
  if(!ok) return;
  cite(p,item.id,{key:fact.key,source:fact.source,value:chosen,scope:draft.scope.trim(),start,covers:[...covered],whole:chosen===fact.value,
    lang:language.ui,at:new Date().toISOString(),changed:false});
  ctx.changed();update();
}
function editTest(i){
  const card=document.querySelector('.inline-record[data-index="'+i+'"]');
  if(!card) return;
  function show(){
    const verifier=card.querySelector('[data-key="verifier"]');
    if(!verifier) return;
    const target=[verifier,...card.querySelectorAll('[data-plan]')].find(x=>!x.value.trim())||verifier;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  }
  const parent=card.parentElement.closest('details');
  if(parent) parent.open=true;
  if(card.open) show();
  else {card.addEventListener('toggle',show,{once:true});card.open=true;}
}

export function factsBlock(ctx,item,update) {
  const {p}=ctx, {id,facts,linked,shared}=item;
  const list=div('reuse-list');
  const rows=[];
  const attach=(fact,prior)=>action(prior?say('Preveriť údaj','Review reference'):say('Použiť údaj','Use this entry'),
    ()=>selectSource(ctx,item,fact,prior,update),'textlink reuse-select');
  for(const ref of linked) {
    const current=facts.find(f=>f.key===ref.key && f.source===ref.source);
    list.append(div('reuse-fact '+(ref.valid?'is-linked':'needs-check'),
      h('strong',{},ref.valid?say('Prepojené','Linked'):say('Podklad sa zmenil alebo už chýba','Source changed or missing')),
      para(ref.label+' · '+ref.scope,'hint'),para(ref.value,'prose'),
      ref.covers.length?para(ref.covers.map(k=>prompts[k][language.ui==='en'?2:1]).join(' · '),'hint'):null,
      div('reuse-links',origin(ref.source),current?attach(current,ref):null,
        action(say('Odpojiť údaj','Unlink entry'),()=>{
          cite(p,id,ref,true);ctx.changed();update();
        },'textlink reuse-unlink'))));
  }
  const visible=facts.filter(f=>!linked.some(r=>r.key===f.key));
  for(const fact of [...visible,...shared.filter(f=>f.source!==id && !facts.some(r=>r.key===f.key))]){
    const own=fact.source===id;
    const selectable=fact.key && visible.includes(fact) && dependencies[id].includes(fact.source);
    const box=div('reuse-fact',h('strong',{},fact.label),
      fact.value.length>340?fold(fact.value.slice(0,200)+'…',para(fact.value,'prose')):para(fact.value,'prose'),
      div('reuse-links',!own?origin(fact.source):null,selectable?attach(fact,null):null));
    if(fact.key) box.dataset.fact=fact.key;
    rows.push(box);
  }
  if(rows.length) {
    const primary=linked.length?0:2;
    list.append(...rows.slice(0,primary));
    if(rows.length>primary) list.append(fold(say('Ďalšie podklady','Other supporting information')+' · '+(rows.length-primary),...rows.slice(primary)));
  }
  if(!rows.length && !linked.length && item.evidence) list.append(para(item.evidence,'prose'));
  if(id==='F49' && p.controls.length){
    list.append(div('reuse-edit-plans',...p.controls.map((c,i)=>action(
      say('Upraviť plán overenia','Edit verification plan')+' · '+(i+1)+' '+recordTitle(c,p),
      ()=>editTest(i),'textlink reuse-plan-edit','edit'))));
  }
  if(id==='F07' && p.controls.length) list.append(jump(say('Zmeniť overovateľa pri opatrení','Edit verifier on the safeguard'),
    'simple/12/F49','textlink','edit'));
  return list;
}
