import {h,field,modal} from './ui.js';
import {action,choice,div,fold,icon,jump,para,callout} from './components.js';
import {language} from './i18n.js';
import {nameOf,questions,fieldGap} from './guide.js';
import {factsBlock} from './reuse-editor.js';
import {coveredBy} from './reuse.js';
import {focusFor} from './simple-plan.js';
import {signalAnswers} from './follow-ups.js';
import {adaptiveItem,activeKinds,kindLabel} from './adaptive.js';
import {acknowledge,linkTask,returnToDraft,steps} from './adaptive-state.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const label=k=>kindLabel(k,language.ui);
const itemFor=(p,id)=>adaptiveItem(p,id,language.ui);
const tag=(node,key,value)=>{node.dataset[key]=value;return node;};
const navigate=(ctx,id)=>{
  const path='#simple/'+steps.get(id).step+'/'+id;
  if(location.hash===path) ctx.render();
  else location.hash=path;
};

function explain(ctx,item) {
  const {s}=ctx, f=s.fields.find(row=>row.id===item.id);
  const links=item.sources.map(id=>{
    const route=steps.has(id)?'simple/'+steps.get(id).step+'/'+id:'guide/'+id+'/all';
    return jump(nameOf(id),route,'textlink');
  });
  const result=fold(say('Prečo sa pýtame?','Why are we asking?'),
    para(item.reason,'prose'),para(questions[item.id][1],'hint'),
    jump(say('Metodika a zdroj','Method and source'),ctx.sourceRoute(f.source),'textlink','guide'),
    links.length?fold(say('Súvisiace odpovede','Related answers'),div('adaptive-sources',links)):null);
  result.classList.add('adaptive-why');
  return result;
}

function quickCheck(ctx,id,cue,update) {
  const {p}=ctx;
  function change(key) {
    if((p.guide.cues?.[cue.key]||'')===key) return;
    if(key) (p.guide.cues??={})[cue.key]=key;
    else delete p.guide.cues[cue.key];
    const row=box.closest('.simple-extra');
    ctx.changed();
    update();
    const target=[...row.querySelectorAll('.adaptive-cues input')].find(input=>input.name===name && input.checked);
    (target||row.querySelector('summary')).focus({preventScroll:true});
  }
  const name='cue-'+cue.key;
  const box=h('fieldset',{class:'simple-signal adaptive-cue','data-cue':cue.key},
    h('legend',{},cue.question));
  const options=Object.entries(signalAnswers).map(([v,text])=>
    choice(text[language.ui==='en'?1:0],v===cue.answer,()=>change(v),'radio',name,v));
  box.append(div('signal-choices',options,cue.answer?
    action(say('Zrušiť výber','Clear choice'),()=>change(''),'textlink'):null));
  return box;
}

async function proposeExclusion(ctx,id) {
  const {p}=ctx,a=p.fields[id],item=itemFor(p,id);
  if(item.base!=='exclude' || item.tasks.some(t=>!t.done)) return;
  const draft={reason:a.status==='na'?a.reason:''};
  const invalid=h('div',{class:'simple-error',role:'alert',id:'adaptive-exclusion-error'});
  function clearError(){
    area.removeAttribute('aria-invalid');
    area.removeAttribute('aria-describedby');
    invalid.replaceChildren();
  }
  const reason=field(say('Prečo sa vás to netýka? Uveďte aj podklad.','Why does this not apply? Include supporting information.'),
    draft,'reason',clearError,{id:'adaptive-exclusion',rows:3});
  const area=reason.querySelector('textarea');
  const body=div('adaptive-dialog',h('strong',{},nameOf(id)),para(item.basis,'prose'),reason,invalid,
    action(say('Použiť navrhnutý dôvod','Use suggested reason'),()=>{
      if(!draft.reason.trim()) area.value=draft.reason=item.basis;
      clearError();
      area.focus();
    },'soft'));
  const accepted=await modal(say('Odôvodnené vylúčenie','Exclude with reasons'),body,finish=>[
    action(say('Zrušiť','Cancel'),()=>finish(false)),
    action(say('Potvrdiť vylúčenie','Confirm exclusion'),()=>{
      if(!draft.reason.trim()){
        area.setAttribute('aria-invalid','true');
        area.setAttribute('aria-describedby',invalid.id);
        invalid.replaceChildren(callout(say('Doplňte dôvod.','Give a reason.'),true));
        area.focus();
        return;
      }
      finish(true);
    },'primary')]);
  if(!accepted || itemFor(p,id).base!=='exclude') return;
  const previous=a.status;
  a.reason=draft.reason.trim();
  a.status='na';
  if(previous==='na') acknowledge(p,id);
  ctx.changed();
  ctx.render();
}

function taskLinks(ctx,item) {
  const {p}=ctx, {id,tasks}=item;
  const available=p.guide.tasks.filter(t=>!t.done && !tasks.includes(t));
  const body=div('adaptive-tasks');
  for(const task of tasks) {
    const link=jump([icon('clock'),[task.owner,task.due,task.question].filter(Boolean).join(' · ')],
      'todo/task/'+task.id,'textlink');
    body.append(div('adaptive-task',task.done?para(say('Výsledok overenia','Task result'),'kicker'):null,
      link,task.done?para(task.reply,'prose'):null,
      id!==task.field?action(say('Odpojiť úlohu','Unlink task'),()=>{
        linkTask(p,id,task,false);ctx.changed();navigate(ctx,id);
      },'textlink'):null));
  }
  if(available.length && !['done','na'].includes(item.kind)) {
    const select=h('select',{'aria-label':say('Otvorené úlohy','Open tasks')},
      h('option',{value:''},say('Vyberte úlohu','Choose a task')),
      available.map(t=>h('option',{value:t.id},[t.owner,t.question].filter(Boolean).join(' · '))));
    const button=action(say('Prepojiť','Link task'),()=>{
      const task=available.find(t=>t.id===select.value);
      if(!task) return;
      linkTask(p,id,task);ctx.changed();navigate(ctx,id);
    },'soft adaptive-link-task');
    button.disabled=true;
    const extend=id==='F34' && action(say('Rozšíriť úlohu o kontrolu zmluvy','Add a contract check to the task'),async()=>{
      const task=available.find(t=>t.id===select.value);
      if(!task) return;
      const proposal=say('Porovnať zmluvu so skutočnými tokmi údajov. Kto overí pokyny, ďalších sprostredkovateľov, pomoc a výmaz a kde bude výsledok?',
        'Compare the contract with actual data flows. Who will check instructions, sub-processors, assistance and erasure, and where will the findings be recorded?');
      const draft={note:task.question.includes(proposal)?'':proposal};
      const issue=h('div',{role:'alert'});
      const body=div('adaptive-dialog',h('strong',{},task.owner),para(task.question,'prose'),
        field(say('Čo doplniť k existujúcej úlohe?','What should be added to the existing task?'),
          draft,'note',()=>issue.replaceChildren(),{rows:4}),issue);
      const accepted=await modal(say('Rozšíriť a prepojiť úlohu','Extend and link this task'),body,finish=>[
        action(say('Zrušiť','Cancel'),()=>finish(false)),
        action(say('Doplniť a prepojiť','Add and link'),()=>{
          if(!draft.note.trim()||task.question.includes(draft.note.trim())||draft.note.trim().length+task.question.length+2>30000){
            issue.textContent=say('Uveďte krátke nové zadanie.','Enter a short, new request.');return;
          }
          finish(true);
        },'primary')]);
      if(!accepted) return;
      task.question+='\n\n'+draft.note.trim();
      linkTask(p,id,task);ctx.changed();navigate(ctx,id);
    },'textlink reuse-extend');
    if(extend) extend.hidden=true;
    const hint=para('','hint');
    select.onchange=()=>{
      const task=available.find(t=>t.id===select.value);
      hint.textContent=task?[task.question,task.owner,task.due].filter(Boolean).join(' · '):'';
      button.disabled=!task;
      if(extend) extend.hidden=!task;
    };
    const panel=fold(say('Prepojiť s existujúcou úlohou','Link an existing task'),select,hint,div('reuse-links',button,extend));
    panel.classList.add('adaptive-link');
    body.append(panel);
  }
  return body;
}

export function makeRow(ctx,id,update,editor) {
  const {p}=ctx, a=p.fields[id];
  const title=h('strong'),meta=h('small',{class:'adaptive-tag'});
  const summary=h('summary',{},div('',title),meta,icon('down'));
  const top=div('adaptive-head'), cues=div('adaptive-cues'), evidence=div('adaptive-evidence'),
    notices=div('adaptive-notice'), tools=div('adaptive-tools'), more=div('adaptive-more');
  const extra=editor(ctx,id,false,update);
  const inner=div('simple-inner',top,cues,evidence,notices,tools,more,extra.box);
  const element=h('details',{class:'simple-extra','data-field':id},summary,inner);
  const show=action(say('Otvoriť podrobnú odpoveď','Open full answer'),()=>{
    expanded=true;
    update();
    extra.box.querySelector('textarea')?.focus();
  },'textlink','edit');
  const task=action(say('Zatiaľ neviem','I don’t know yet'),()=>extra.task.click(),'textlink','clock');
  let expanded=false, last='', cueStamp='', toolsStamp='';
  function draw(item) {
    const {kind,base,prompt,reason}=item;
    element.dataset.kind=kind;
    meta.textContent=label(kind);
    const handledAbove=id==='F15' && p.fields.F14.status!=='na';
    title.textContent=handledAbove && kind==='verify' ? say('Posúdiť ďalšie použitie údajov','Review additional uses') : kind==='verify' ? item.cues.find(c=>!c.answer)?.question||prompt :
      ['ask','supplement','confirm'].includes(kind)?prompt:nameOf(id);
    const resolved=kind==='done'||kind==='na', draft=!!(a.text.trim()||a.choices.length||a.reason.trim());
    const full=expanded || draft || ['done','confirm','ask','supplement','review'].includes(kind) || base==='ask' && kind==='waiting';
    const compact=kind==='confirm' && !expanded && !draft && !a.refs.trim() && !item.shared.some(f=>f.source===id) && !extra.box.contains(document.activeElement);
    const blocked=a.status==='na';
    const pending=item.tasks.some(t=>!t.done);
    const allow=base==='exclude' && !pending && !resolved && (!draft || blocked);
    const stamp=JSON.stringify([kind,base,reason,prompt,item.evidence,item.shared,item.linked,item.facts,allow,blocked,full,pending,compact]);
    if(stamp!==last) {
      last=stamp;
      const why=explain(ctx,item);
      why.open=!!top.querySelector('details[open]');
      top.replaceChildren(why);
      notices.replaceChildren();
      if(kind==='review') notices.append(callout(reason,true));
      if(kind==='waiting'||kind==='later') notices.append(para(reason,'hint'));
      if(kind==='review' && blocked) notices.append(para(a.reason,'prose'));
      if(blocked) notices.append(action(say('Vrátiť sa k odpovedi','Reopen answer'),()=>{
        returnToDraft(p,id);ctx.changed();navigate(ctx,id);
      },'soft','edit'));
      if(allow) notices.append(para(base===kind?reason:item.basis,'prose'),
        action(say('Skontrolovať vylúčenie','Review exclusion'),()=>proposeExclusion(ctx,id),'soft adaptive-exclude','check'));
      if(!blocked && !resolved && !['ask','supplement','confirm'].includes(kind) && !item.cues.some(c=>c.question===prompt) && prompt!==reason)
        notices.append(para(prompt,'hint'));
      const relevant=item.facts.length || item.linked.length || item.shared.some(f=>f.source!==id);
      const hasData=item.evidence || relevant;
      if(hasData && !blocked) {
        const expanded=evidence.querySelector('details')?.open;
        const contents=relevant?factsBlock(ctx,item,update):para(item.evidence,'prose');
        evidence.replaceChildren(h('strong',{},say('Z vašich záznamov','From your records')),contents);
        if(expanded && evidence.querySelector('details')) evidence.querySelector('details').open=true;
      } else evidence.replaceChildren();
      evidence.hidden=!hasData || blocked;
      for(const field of extra.box.querySelectorAll('[data-shared]'))
        field.closest('label').hidden=!field.value && coveredBy(item.linked,field.dataset.shared);
      const hint=extra.box.querySelector('.simple-suggestions');
      if(hint) hint.hidden=!!relevant;
      if(item.mode==='judgment' && !blocked && !resolved && kind!=='waiting')
        notices.append(para(say('Podklady sú už uvedené. Doplňte vlastný záver a jeho dôvod.','The source details are available above. Add your own assessment and reasons.'),'hint'));
      extra.box.hidden=blocked || !full;
      extra.box.classList.toggle('adaptive-compact',compact);
      const confirm=extra.box.querySelector('.simple-confirm');
      if(confirm) {
        const text=compact?say('Potvrdiť záznam','Confirm record'):say('Potvrdiť doplnenie','Confirm detail');
        if(confirm.lastChild?.nodeType===Node.TEXT_NODE) confirm.lastChild.nodeValue=text;
      }
      more.replaceChildren(...(compact?[
        para(say('Ak záznam stačí, môžete ho potvrdiť bez prepisovania.','If this record is sufficient, confirm it without retyping.'),'hint'),show
      ]:!full && !blocked?[show,...(!pending?[task]:[])]:[]));
      extra.box.querySelector('.simple-linked')?.toggleAttribute('hidden',!!item.evidence);
    }
    const cs=JSON.stringify(item.cues);
    if(cs!==cueStamp) {
      cueStamp=cs;
      cues.replaceChildren(...item.cues.map(c=>handledAbove && c.key==='secondary' ?
        action(say('Skontrolovať voľbu pri hlavnom účele','Check the choice under the main purpose'),()=>{
          const target=document.querySelector('[name="cue-secondary"]:checked')||document.querySelector('[name="cue-secondary"]');
          target?.focus();
          target?.scrollIntoView({block:'center'});
        },'textlink') : quickCheck(ctx,id,c,update)));
    }
    const ts=kind+JSON.stringify(item.tasks);
    if(ts!==toolsStamp) {
      toolsStamp=ts;
      tools.replaceChildren(taskLinks(ctx,item));
    }
    extra.paint();
  }
  element.addEventListener('toggle',()=>{
    if(element.open) extra.box.dispatchEvent(new Event('refreshsuggestions'));
    update();
  });
  return {element,draw,id};
}

export function related(ctx,ids,selected,editor) {
  const {p}=ctx, rows=[];
  const block=div('simple-related');
  const title=h('span');
  const body=fold(title), list=body.querySelector('.fold-body');
  const counter=h('span');
  const active=div('adaptive-active');
  const restLabel=h('span');
  const rest=fold(restLabel), others=rest.querySelector('.fold-body');
  rest.classList.add('adaptive-rest');
  const priority=div('simple-priority',div('adaptive-title',icon('list'),
    h('strong',{},say('K vášmu prípadu','For your case')),counter),active,rest,
    para(say('Môžete pokračovať a vrátiť sa k nim pri kontrole.','You can continue and revisit these items in the review.'),'adaptive-foot'));
  const update=()=>{
    let shown=0, deferred=0;
    const items=new Map(rows.map(row=>[row.id,itemFor(p,row.id)]));
    function score(item) {
      if(item.id===selected && rows.find(row=>row.id===selected).element.open) return 100;
      if(item.kind==='review') return 80;
      if(!activeKinds.includes(item.kind) && item.kind!=='waiting') return -1;
      if(focusFor(p,item.id,language.ui)) return 60;
      return {verify:55,confirm:50,exclude:45,waiting:10,ask:30,supplement:30}[item.kind];
    }
    const first=rows.find(row=>row.element.open && row.element.parentElement===active) ||
      rows.filter(row=>score(items.get(row.id))>=0).sort((a,b)=>score(items.get(b.id))-score(items.get(a.id)))[0];
    for(const row of rows) {
      const item=items.get(row.id);
      row.draw(item);
      const element=row.element;
      const relevant=activeKinds.includes(item.kind) || item.kind==='waiting';
      const visible=relevant || (row.id===selected && element.open);
      element.classList.toggle('is-focus',visible);
      const dest=visible?(row===first?active:others):list;
      if(dest!==element.parentElement && !element.open) {
        const focused=element.contains(document.activeElement);
        dest.append(element);
        if(focused) element.querySelector('summary').focus({preventScroll:true});
      }
      if(element.parentElement===active || element.parentElement===others) shown++;
      else if(!['done','na'].includes(item.kind)) deferred++;
    }
    rest.hidden=!others.children.length;
    restLabel.textContent=say('Ďalšie súvisiace otázky','More related questions')+' · '+others.children.length;
    counter.textContent=String(shown);
    priority.hidden=!shown;
    title.textContent=say('Ďalšie záznamy k téme','Other records on this topic')+' · '+list.children.length+
      (deferred?say(' · otvorené ',' · open ')+deferred:'');
    body.hidden=!list.children.length;
  };
  for (const id of ids) rows.push(makeRow(ctx,id,update,editor));
  update();
  block.append(body);
  const target=rows.find(row=>row.id===selected)?.element;
  if(target) {
    active.prepend(target);
    target.open=true;
    update();
    requestAnimationFrame(()=>{
      if(!target.isConnected) return;
      target.querySelector('summary').focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    });
  }
  return {block,priority,update};
}
