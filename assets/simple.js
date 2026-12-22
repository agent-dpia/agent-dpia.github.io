import {h, field} from './ui.js';
import {action, choice, div, fold, head, icon, jump, para, callout} from './components.js';
import {language} from './i18n.js';
import {LIMITS} from './model.js';
import {openFacts} from './assessment.js';
import {complete, fieldGap, extraText, attachGuide, plainOption, nameOf, questions} from './guide.js';
import {makeTask, changeWatcher} from './workspace.js';
import {screenPanel} from './screen-editor.js';
import {groups, stepInfo, focusFor} from './simple-plan.js';
import {suggestions} from './simple-reuse.js';

const say = (sk, en) => language.ui === 'en' ? en : sk;
const tagged = (id, node) => { node.id = id; return node; };
const route = n => 'simple/' + (n > groups.length ? 'review' : n);
const detail = id => 'guide/' + id + '/all';
const outstanding = (p,id) => p.guide?.tasks.find(t => t.field === id && !t.done);
const info = n => stepInfo(n,language.ui);
const progress = n => say('Krok '+n+' zo 16','Step '+n+' of 16');
export const resumePath = p => route(p.guide?.simpleStep || 1);

export function returnLink(p) {
  const n = p.guide?.simpleStep;
  const title = n === 17 ? say('Späť na kontrolu','Back to review') :
    n ? say('Späť na krok ','Back to step ') + n + ' · ' + info(n).title :
    say('Prejsť na 16 krokov','Switch to 16 steps');
  return div('simple-return no-print',jump(title,resumePath(p),'textlink','back'));
}

function status(p,id) {
  if (outstanding(p,id)) return say('Na overenie','To check');
  if (complete(p,id)) return p.fields[id].status === 'na' ? say('Vylúčené','Excluded') : say('Zodpovedané','Answered');
  if (p.fields[id].status || (id==='F09' && p.screening)) return say('Rozpracované','Draft');
  return say('Otvorené','Open');
}

function stepMap(p) {
  const done = groups.filter(([id]) => complete(p,id)).length;
  return div('simple-map',head(say('Prehľad krokov','Step overview'), p.name),
    div('simple-bar',h('strong',{},say('Uzavreté hlavné otázky','Key questions addressed')+' · '+done+' / 16'),
      jump(say('Skontrolovať DPIA','Review DPIA'),'simple/review','link-button primary','checked')),
    para(say('Vyberte ľubovoľný krok. Počet sa týka hlavných otázok. Pri kontrole uvidíte aj všetky chýbajúce doplnenia a podklady.',
      'Start anywhere. The count covers the key questions. The review also shows outstanding details and evidence.'),'hint'),
    div('simple-index',groups.map(([id,...rest],i)=>{
      const priority = rest.some(k=>!complete(p,k) && focusFor(p,k,language.ui));
      const link = jump([h('span',{class:'simple-number'},i+1),div('', h('strong',{},info(i+1).title),
        h('small',{},status(p,id),priority ? say(' · Doplniť podrobnosti',' · Follow up') : '')),icon('chevron')],route(i+1),'simple-row');
      if (complete(p,id)) link.classList.add('addressed');
      return link;
    })),
    div('actions',jump(say('Všetky otázky','All questions'),'topics','textlink','list'),
      jump(say('Odborný prehľad','Expert overview'),'expert','textlink','guide')));
}

function toolsFor(n,full) {
  const links = {
    1:[['guide/F14/all','Rozpísať jednotlivé účely','Describe each purpose']],
    2:[['guide/F19/all','Rozpísať úkony a oprávnenia','Record actions and permissions']],
    6:[['guide/F20/all','Zmapovať tok údajov','Map the data flow']],
    7:[['guide/F25/all','Priradiť právny základ k účelom','Link legal bases to purposes']],
    11:[['risks','Posúdiť jednotlivé riziká','Assess individual risks']],
    12:[['controls','Priradiť opatrenia a skúšky','Link safeguards and tests'],['evidence','Pridať dôkazy','Add evidence']],
    15:[['risks','Skontrolovať zvyškové riziká','Review residual risks'],['gates','Overiť podmienky','Check conditions']],
    16:[['gates','Zaznamenať rozhodnutie','Record the decision']]
  };
  if (!links[n]) return null;
  // Where a section has its own editor, use one descriptive link for it.
  if (links[n][0][0] === full.getAttribute('href').slice(1)) {
    full.lastChild.textContent = links[n][0][language.ui === 'en' ? 2 : 1];
    return null;
  }
  return div('simple-tools',n>=11 ? para(say('Stručnú odpoveď doplňte samostatným záznamom.','Add the supporting record for this answer.'),'hint') : null,
    links[n].map(([to,sk,en])=>jump(say(sk,en),to,'textlink','edit')));
}

function reusePanel(ctx,id,insert) {
  const {p} = ctx;
  const items = suggestions(p,id,language.ui);
  const task = p.guide.tasks.find(t=>t.field===id && t.done && t.reply?.trim() && !p.fields[id].text.includes(t.reply.trim()));
  if (task && !items.some(x=>x.text===task.reply.trim()))
    items.unshift({label:say('Výsledok overenia','Task result'),from:'task',text:task.reply.trim()});
  if (!items.length) return null;
  const panel = fold(say('Využiť skoršiu odpoveď','Reuse a previous answer')+' · '+items.length,
    para(say('Vybraný text sa pridá na koniec. Skontrolujte, či odpovedá na túto otázku.',
      'Selected text is appended. Check that it answers this question.'),'hint'),
    items.map(({label,text,from})=>{
      const add = action(say('Pridať do odpovede','Append to answer'),()=>{
        if (insert(text)) panel.open=false;
      },'soft','add');
      add.dataset.reuse=from;
      return div('simple-copy',h('strong',{},label),para(text,'prose'),add);
    }));
  panel.classList.add('simple-reuse');
  return panel;
}

function choicesFor(f,a,edit) {
  if (!f.options.length) return null;
  const items = f.id==='F13' ? [...f.options.slice(11),...f.options.slice(6,11),...f.options.slice(0,6)] : f.options;
  const list = div('simple-choices');
  const label = h('span');
  const labels = {
    'F13-12':say('Koho sa údaje týkajú?','Whose data?'),
    'F13-07':say('Ktoré údaje?','Which data?'),
    'F13-01':say('Kde sa ešte môžu objaviť údaje?','Where else could data appear?'),
    'F22-01':say('Povolenia','Permissions'),
    'F22-06':say('Konkrétne úkony','Specific actions')
  };
  const paint = () => {
    label.textContent = say('Časté možnosti','Common choices') + (a.choices.length ? ' · '+say('vybrané ','selected ')+a.choices.length : '');
  };
  paint();
  for (const o of items) {
    if (labels[o.id]) list.append(h('strong',{},labels[o.id]));
    list.append(choice(plainOption(o),a.choices.includes(o.id),on=>{
      a.choices = on ? [...a.choices,o.id] : a.choices.filter(x=>x!==o.id);
      paint();
      edit();
    },'checkbox',f.id,o.id));
  }
  const panel=fold(label,list);
  panel.classList.add('simple-options');
  panel.open=!!a.choices.length;
  return panel;
}

function editor(ctx,id,main,onUpdate,advance) {
  const {p,s} = ctx, g=p.guide, a=p.fields[id];
  const f=s.fields.find(row=>row.id===id);
  const watch=changeWatcher(ctx,f);
  const na = a.status==='na';
  const state=h('small',{class:'simple-status'});
  const error=div('simple-error');
  error.setAttribute('role','alert');
  const box=div('simple-editor');
  const pending=outstanding(p,id);
  const paint = () => {
    state.textContent=status(p,id);
    state.hidden = main && !a.status && !pending && id!=='F09';
    state.classList.toggle('addressed',complete(p,id));
  };
  paint();
  let law;
  function edit() {
    a.status='working';
    if (law) law.hidden=!a.choices.includes('F25-03') && !g.facts?.law && !g.facts?.link;
    error.replaceChildren();
    watch();
    paint();
    onUpdate();
  }
  function warn(message) {
    error.replaceChildren(callout(message,true));
    error.scrollIntoView({block:'nearest'});
  }
  function confirm() {
    const gap = fieldGap(p,id);
    if (gap) {
      const help=say('Ak vám chýbajú údaje, môžete si vytvoriť úlohu alebo otázku preskočiť.',
        'If you need information, you can add a task or skip this question.');
      warn([para(gap),main ? para(help,'hint') : null, jump(say('Doplniť v podrobnom formulári','Complete in the detailed form'),detail(id))]);
      return;
    }
    if (!na) a.status=pending?'working':'answered';
    watch();
    paint();
    onUpdate();
    if (main) advance();
    else {
      const panel=box.closest('details.simple-extra');
      panel.open=false;
      panel.querySelector('summary').focus();
    }
  }
  const task=action(pending ? say('Upraviť úlohu','Edit task') : say('Zatiaľ neviem','I don’t know yet'),async()=>{
    if (await makeTask(ctx,id,nameOf(id),'',main?'advance':'stay')) {
      if (main) advance();
      else {paint();onUpdate();ctx.render();}
    }
  },'','clock');
  if (pending) box.append(div('simple-pending',para(pending.question),jump(say('Prejsť na otvorenú úlohu','View open task'),'todo','textlink','clock')));
  if (na) box.append(callout([say('Vylúčené s odôvodnením','Excluded with reason'),para(a.reason,'prose')]));
  else if (id==='F09') {
    box.append(screenPanel(ctx));
    if (a.text || a.choices.length) box.append(fold(say('Ďalšie poznámky','Additional notes'),para(a.text,'prose'),
      f.options.filter(o=>a.choices.includes(o.id)).map(o=>para(plainOption(o)))));
  } else {
    const structured = extraText(p,id);
    if (structured && id!=='F27') box.append(fold(say('Už zahrnuté v dokumente','Already included in the document'),
      para(structured,'prose'),jump(say('Upraviť záznam','Edit record'),detail(id),'textlink','edit')));
    const text=field(structured && id!=='F27' ? say('Ďalšie poznámky','Additional notes') : say('Vaša odpoveď','Your answer'),
      a,'text',edit,{id:main?'simple-text':'simple-'+id,rows:main?4:3,
      attrs:{placeholder:say('Opíšte svoj prípad vlastnými slovami…','Describe your case in your own words…')}});
    const renderReuse=()=>reusePanel(ctx,id,value=>{
      const area=text.querySelector('textarea');
      if (a.text.includes(value)) {area.focus();return true;}
      const next=[a.text.trimEnd(),value].filter(Boolean).join('\n\n');
      if (next.length>LIMITS.text) {warn(say('Pred vložením skráťte odpoveď.','Shorten the answer before adding this text.'));return false;}
      area.value=a.text=next;
      edit();
      area.focus();
      return true;
    });
    const options=choicesFor(f,a,edit);
    if (options) box.append(options);
    const reuse=div('simple-suggestions');
    function refreshReuse(){
      const panel=renderReuse();
      reuse.replaceChildren(...(panel?[panel]:[]));
    }
    refreshReuse();
    if (!main) box.addEventListener('refreshsuggestions',refreshReuse);
    box.append(reuse);
    box.append(text);
    if (id==='F25') {
      const facts=g.facts || openFacts();
      const touch=()=>{g.facts=facts;edit();};
      law=div('simple-law',
        field(say('Predpis a konkrétne ustanovenie','Law and specific provision'),facts,'law',touch,{rows:2}),
        field(say('Na ktorý účel sa povinnosť vzťahuje a prečo?','Which purpose does this duty cover, and why?'),facts,'link',touch,{rows:2}));
      law.hidden=!a.choices.includes('F25-03') && !facts.law && !facts.link;
      box.append(law);
    }
    if (id==='F27') box.append(div('simple-sensitive',choice(
      say('Preverili sme citlivé údaje a podmienky ich použitia.','We checked for sensitive data and assessed the conditions for their use.'),
      g.facts?.sensitive==='reviewed',on=>{
        (g.facts ??= openFacts()).sensitive=on?'reviewed':'open';
        edit();
      })));
    if (id==='F03' || id==='F06') box.append(field(id==='F03' ? say('Číslo alebo odkaz na evidenciu','Record number or link') :
      say('Dátum posúdenia','Date of assessment'),a,'refs',edit,{small:true}));
    else {
      const evidence=fold(say('Odôvodnenie a podklady','Rationale and evidence'),
        field(say('Odôvodnenie','Rationale'),a,'reason',edit,{rows:2}),
        field(say('Odkaz alebo označenie podkladu','Evidence reference or link'),a,'refs',edit,{rows:2}));
      evidence.classList.add('simple-reference');
      if (a.reason || a.refs) evidence.open=true;
      box.append(evidence);
    }
  }
  const full=jump(na ? say('Prehodnotiť vylúčenie','Review exclusion') : say('Podrobný formulár','Detailed form'),detail(id),'textlink','edit');
  if (main) full.id='simple-full';
  const links=div('simple-links',full,jump(say('Metodika a zdroj','Method and source'),ctx.sourceRoute(f.source),'textlink','guide'));
  if (!main) {
    if (!na) box.append(div('simple-actions',action(say('Potvrdiť doplnenie','Confirm detail'),confirm,'soft simple-confirm','check'),task));
    box.append(links);
  }
  box.append(error);
  return {box,links,confirm,task,state};
}

function related(ctx,ids) {
  const {p}=ctx;
  const block=div('simple-related');
  const title=h('span');
  const body=fold(title);
  const list=body.querySelector('.fold-body');
  const priority=div('simple-priority');
  const rows=[];
  const update=()=>{
    for (const {id,element,reason} of rows) {
      const text=focusFor(p,id,language.ui);
      reason.textContent=text;
      const active=!!text && !complete(p,id);
      element.classList.toggle('is-focus',active);
      const dest=active ? priority : list;
      // Preserve focus and expansion while editing a detail.
      if (dest!==element.parentElement && !element.open) {
        const focused=element.contains(document.activeElement);
        dest.append(element);
        if (focused) element.querySelector('summary').focus({preventScroll:true});
      }
    }
    const count=rows.filter(r=>r.element.parentElement===list && !complete(p,r.id)).length;
    title.textContent=say('Ďalšie otázky k téme','More questions on this topic') + ' · ' + say('otvorené ','open ')+count;
    body.hidden=!list.children.length;
    priority.hidden=!priority.children.length;
  };
  for (const id of ids) {
    const extra=editor(ctx,id,false,update);
    const reason=para('','simple-reason');
    const element=h('details',{class:'simple-extra','data-field':id},
      h('summary',{},div('',h('strong',{},nameOf(id)),reason),extra.state,icon('down')),
      div('simple-inner',para(questions[id][1],'hint'),extra.box));
    element.addEventListener('toggle',()=>{
      if (element.open) extra.box.dispatchEvent(new Event('refreshsuggestions'));
      update();
    });
    rows.push({id,element,reason});
  }
  update();
  block.append(body);
  return {block,priority,update};
}

export function simpleView(ctx,id) {
  const {p}=ctx, g=attachGuide(p);
  if (id==='list') return stepMap(p);
  const n=Number.isInteger(+id) && +id>=1 && +id<=groups.length ? +id : 1;
  const [key,...others]=groups[n-1];
  if (g.simpleStep!==n || g.last!==key || g.firstPass) {
    g.simpleStep=n;
    g.last=key;
    delete g.firstPass;
    ctx.changed();
  }
  const step=info(n);
  const advance=()=>{location.hash=route(n+1);};
  const extras=related(ctx,others);
  const main=editor(ctx,key,true,extras.update,advance);
  const last=n===groups.length;
  const next=tagged('simple-next',action([last?say('Prejsť na kontrolu','Go to review'):say('Pokračovať','Continue'),icon('arrow')],main.confirm,'primary'));
  const sidebar=h('aside',{class:'simple-side'},
    h('h2',{},say('Pomôcky','Help')),
    key==='F09' ? null : fold(say('Ako môže vyzerať odpoveď?','What might an answer look like?'),
      para(step.example,'prose'),para(say('Vymyslený príklad. Do posúdenia sa nevloží.','Fictional example. It stays out of your assessment.'),'hint')),
    p.fields[key].status==='na' ? null : toolsFor(n,main.links.firstChild),main.links,
    div('simple-links',
      jump(say('Odborný prehľad','Expert overview'),'expert','textlink','guide'),
      jump(say('Skontrolovať DPIA','Review DPIA'),'simple/review','textlink','checked')));
  const bar=div('simple-bar',div('simple-location',h('strong',{},progress(n)),h('span',{},step.title),main.state),
    tagged('simple-pick',jump(say('Všetky kroky','All steps'),'simple/list','textlink','list')));
  const entry=div('simple-card',bar,h('progress',{value:n,max:groups.length,'aria-label':progress(n)}),
    h('h1',{},step.question),para(step.hint,'simple-hint'),main.box,extras.priority,
    div('simple-footer',div('simple-actions',
      n>1 ? tagged('simple-back',jump(say('Späť','Back'),route(n-1),'textlink','back')) : null,
      tagged('simple-skip',jump(say('Preskočiť','Skip'),route(n+1),'textlink'))),
      div('simple-actions',p.fields[key].status==='na'?null:tagged('simple-task',main.task),next)));
  return div('simple-step',div('simple-body',entry,others.length ? extras.block : null),sidebar);
}
