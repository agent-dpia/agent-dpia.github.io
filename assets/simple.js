import {automationPanel,coverageHelp,dpoHelp} from './legal-panel.js';
import {workplaceCountryMissing,workplaceCheck,workplaceQuestion,workplaceNote,sensitiveScope,specialDataNote,hasSlovakia,slovakLaw} from './jurisdiction.js';
import {basisGuide,interestHelp,cameraRetention,lawFields} from './basis-guide.js';
import {pendingDraft,resolveDraft} from './draft-check.js';
import {localRulePanel,relevantLinks,employmentConsent,consentNote} from './scope.js';
import {contextPanel,reviewAlert,readOnlyContext} from './context-panel.js';
import {rememberUse} from './context-ledger.js';
import {purposePicker,flowEditor,draftInserter,storedDrafts} from './context-editor.js';
import {activeProfile} from './context-state.js';
import {contextCopy} from './context-copy.js';
import {topicMap,topicRail,topicHeader} from './topic-nav.js';
import {stepOrder,nextMain,nextRelated} from './topics.js';
import {adminRelated} from './admin.js';
import {supplierCard,supplierHint} from './supplier-editor.js';
import {hasDecisionResponse} from './decision-gap.js';
import {inlineRisk} from './inline-risk.js';
import {inlineDecision} from './inline-decision.js';
import {consultationPanel} from './decision-review-panel.js';
import {signals,signalAnswers,signalOpen} from './follow-ups.js';
import {progressLabel,progressCode,stateLabel} from './answer-progress.js';
import {h, field} from './ui.js';
import {action, choice, div, fold, head, icon, jump, para, callout} from './components.js';
import {language} from './i18n.js';
import {LIMITS} from './model.js';
import {openFacts} from './assessment.js';
import {complete, fieldGap, extraText, attachGuide, plainOption, nameOf, questions} from './guide.js';
import {makeTask, changeWatcher} from './workspace.js';
import {screenPanel} from './screen-editor.js';
import {groups, stepInfo} from './simple-plan.js';
import {extraInputs} from './reuse-editor.js';
import {related} from './adaptive-guide.js';
import {adaptiveItems} from './adaptive.js';
import {pendingFor,tasksFor,steps} from './adaptive-state.js';
import {suggestions} from './simple-reuse.js';

const say = (sk, en) => language.ui === 'en' ? en : sk;
const tagged = (id, node) => { node.id = id; return node; };
const route = n => 'simple/' + (n > groups.length ? 'review' : n);
const detail = id => 'guide/' + id + '/all';
const outstanding=pendingFor;
const info = n => stepInfo(n,language.ui);
const progress = n => say('Krok '+n+' zo 16','Step '+n+' of 16');
export const resumePath = p => route(p.guide?.simpleStep || 1);

export function returnLink(p) {
  const n = p.guide?.simpleStep;
  const title = n === 17 ? say('Späť na kontrolu','Back to review') :
    n ? say('Späť na krok ','Back to step ') + n + ' · ' + info(n).title :
    say('Prejsť na šesť tém','Switch to six topics');
  return div('simple-return no-print',jump(title,resumePath(p),'textlink','back'));
}

const status=(p,id)=>progressLabel(p,id,language.ui);

// Routing cues ask the user to state the context. They are never guessed
// from a narrative or used as a decision about the lawfulness of processing.
function followUp(p,id,changed) {
  const cue=signals[id];
  if (!cue) return null;
  const en=language.ui==='en', g=p.guide;
  const box=h('fieldset',{class:'simple-signal','data-signal':id},
    h('legend',{},cue[en?1:0]));
  const picks=div('signal-choices');
  for(const [key,labels] of Object.entries(signalAnswers)) {
    const dpoLabels={
      yes:say('Áno, stanovisko máme','Yes, we have the advice'),
      no:say('Máme DPO, čakáme na stanovisko','We have a DPO and await their advice'),
      unsure:say('Overujeme povinnosť alebo určenie DPO','We are checking whether a DPO is required or appointed')
    };
    picks.append(choice(id==='F51'?dpoLabels[key]:labels[en?1:0],g.signals?.[id]===key,()=>{
      (g.signals??={})[id]=key;
      changed();
    },'radio','signal-'+id,key));
  }
  picks.append(action(say('Zrušiť výber','Clear choice'),()=>{
    if (!g.signals?.[id]) return;
    delete g.signals[id];
    for (const radio of picks.querySelectorAll('input')) radio.checked=false;
    changed();
  },'textlink'));
  box.append(picks);
  return box;
}

function sourceRecord(p,id) {
  if(id==='F52' && hasDecisionResponse(p)) return [p.decision.dpo,16];
  if(id==='F46' && p.risks.length) return [p.risks.map(r=>[r.title,r.inherentReason].filter(Boolean).join(' · ')).join('\n'),11];
  if(id==='F48' && p.risks.length) return [p.risks.map(r=>[r.title,r.residualReason].filter(Boolean).join(' · ')).join('\n'),12];
  if(id==='F49' && p.controls.length) return [p.controls.map(c=>[c.title,c.owner,c.deadline,c.criterion].filter(Boolean).join(' · ')).join('\n'),12];
  if(id==='F55') return [p.decision.conditions,16];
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
    16:[['gates','Podmienky pred spustením','Checks before launch']]
  };
  if (!links[n]) return null;
  // Where a section has its own editor, use one descriptive link for it.
  if (links[n][0][0] === full.getAttribute('href').slice(1)) {
    full.lastChild.textContent = links[n][0][language.ui === 'en' ? 2 : 1];
    return null;
  }
  return div('simple-tools',
    links[n].map(([to,sk,en])=>jump(say(sk,en),to,'textlink','edit')));
}

function reusePanel(ctx,id,insert,skip=new Set()) {
  const {p} = ctx;
  const items = suggestions(p,id,language.ui).filter(x=>!skip.has(x.from==='screening'?'F09':x.from));
  const task = tasksFor(p,id).find(t=>t.done && t.reply?.trim() && !p.fields[id].text.includes(t.reply.trim()));
  if (task && !items.some(x=>x.text===task.reply.trim()))
    items.unshift({label:say('Výsledok overenia','Task result'),from:'task',text:task.reply.trim()});
  if (!items.length) return null;
  const panel = fold(say('Využiť skoršiu odpoveď','Reuse a previous answer')+' · '+items.length,
    para(say('Vybraný text sa pridá na koniec. Skontrolujte, či odpovedá na túto otázku.',
      'Selected text is appended. Check that it answers this question.'),'hint'),
    items.map(({label,text,from})=>{
      const add = action(say('Pridať do odpovede','Append to answer'),()=>{
        if (insert(text,from)) panel.open=false;
      },'soft','add');
      add.dataset.reuse=from;
      return div('simple-copy',h('strong',{},label),para(text,'prose'),add);
    }));
  panel.classList.add('simple-reuse');
  return panel;
}

function choicesFor(f,a,edit) {
  if (!f.options.length || f.id==='F57') return null;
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
    label.textContent = (f.id==='F19' ? say('Technické vlastnosti úlohy (nepovinné)','Technical task details (optional)') : say('Podrobnejší výber','Detailed choices')) + (a.choices.length ? ' · '+say('vybrané ','selected ')+a.choices.length : '');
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
  const native=['F43','F47','F57'].includes(id);
  const choiceStatus=h('select',{id:main?'simple-status':'status-'+id,'aria-label':say('Stav odpovede','Answer status')},
    ...[['working','ready'],['waiting','waiting'],['answered','assessed']].map(([value,code])=>
      h('option',{value},stateLabel(code,language.ui))));
  const helpState=para('','hint');
  const stateBar=div('simple-statebar',h('label',{class:'simple-state-label'},say('Stav odpovede','Answer status'),choiceStatus),helpState);
  const labelState=h('span');
  const statusArea=fold(labelState,stateBar);
  statusArea.classList.add('simple-statusarea');
  const primaryText=h('span');
  if (!main) statusArea.hidden=true;
  let automation,coverage;
  const paint = () => {
    automation?.refresh();
    coverage?.refreshReview?.();
    const code=progressCode(p,id);
    const drafting=main && ['F14','F19'].includes(id) && code==='ready' && !a.text.trim() && fieldGap(p,id);
    state.textContent=drafting?say('Doplňte odpoveď','Add your answer'):status(p,id);
    state.dataset.progress=code;
    state.hidden = main && code==='empty';
    state.classList.toggle('addressed',complete(p,id));
    choiceStatus.value=code==='waiting'?'waiting':code==='assessed'?'answered':'working';
    choiceStatus.disabled=!!pending || signalOpen(p,id);
    stateBar.dataset.progress=code;
    const waiting=code==='waiting';
    labelState.textContent=waiting && !choiceStatus.disabled?say('Doplniť informáciu alebo zmeniť stav','Update information or change status'):
      say('Upraviť stav odpovede','Change answer status');
    primaryText.textContent=waiting && id!=='F09' ? say('Pokračovať bez potvrdenia','Continue without confirming') :
      na || code==='assessed'?say('Pokračovať','Continue'):
      id==='F57'?say('Potvrdiť záznam a skontrolovať DPIA','Confirm record and review DPIA'):
      say('Potvrdiť a pokračovať','Confirm and continue');
    helpState.textContent=code==='waiting' ? (pending ? say('Najprv uzavrite úlohu v časti Na overenie.','Resolve the open task under To verify first.') :
      signalOpen(p,id) ? say('K tejto odpovedi ešte potrebujete podklady. Môžete pokračovať alebo pridať úlohu.','More information is needed. Continue or add a task.') :
      say('Odpoveď zostane otvorená. Môžete k nej pridať úlohu.','This answer stays open. You can add a task.')) :
      code==='assessed' ? say('Posúdenie tejto otázky ste potvrdili.','You have confirmed your review of this question.') :
      say('Potvrdenie sa týka iba tejto odpovede. Doplnenia posúdite osobitne.','Confirmation covers this answer only. Review follow-ups separately.');
    if (main) statusArea.hidden=code==='empty' && !native;
    if (code==='empty' && native) helpState.textContent=say('Pridajte záznam alebo označte, že čakáte na informáciu.',
      'Add a record or indicate that you are waiting for information.');
  };
  paint();
  let updateLaw,consent,basis,follow,refreshDraft=()=>{};
  function edit() {
    refreshDraft();
    if(basis){
      basis.refresh();
      if(follow)follow.hidden=a.choices.includes('F25-06')&&!g.signals?.F25;
    }
    if (a.status!=='waiting') a.status='working';
    if (consent) consent.hidden=!employmentConsent(p);
    updateLaw?.();
    error.replaceChildren();
    watch();
    paint();
    onUpdate();
  }
  function warn(message) {
    error.replaceChildren(callout(message,true));
    error.scrollIntoView({block:'nearest'});
  }
  choiceStatus.addEventListener('change',()=>{
    const value=choiceStatus.value;
    error.replaceChildren();
    if (value==='answered' && fieldGap(p,id)) {warn(fieldGap(p,id));paint();return;}
    a.status=value;
    watch();
    paint();
    onUpdate();
  });
  async function confirm(andNext=false) {
    if(main && pendingDraft() && !await resolveDraft())return;
    const gap = fieldGap(p,id);
    if (!main && pending) {
      warn(say('Najprv uzavrite úlohu v časti Na overenie.','Resolve the open task under To verify first.'));
      return;
    }
    if (main && !na && id!=='F09' && (pending || a.status==='waiting' || signalOpen(p,id))) {
      watch();
      advance();
      return;
    }
    if (gap) {
      const help=say('Ak vám chýbajú údaje, môžete si vytvoriť úlohu alebo otázku preskočiť.',
        'If you need information, you can add a task or skip this question.');
      warn([para(gap),main ? para(help,'hint') : null, native || id==='F09' ?
        action(say('Ponechať otvorené a pokračovať','Leave open and continue'),advance,'soft') :
        jump(say('Doplniť v podrobnom formulári','Complete in the detailed form'),detail(id))]);
      return;
    }
    if (!na) a.status=pending?'working':'answered';
    watch();
    paint();
    onUpdate();
    if (main) advance();
    else {
      if (andNext===true && complete(p,id)) {
        location.hash=nextRelated(p,steps.get(id).step,id,adaptiveItems(p,language.ui));
        return;
      }
      const panel=box.closest('details.simple-extra');
      panel.open=false;
      panel.querySelector('summary').focus();
    }
  }
  const task=action(pending ? say('Upraviť úlohu','Edit task') : main?say('Potrebujem informácie','I need information'):say('Zatiaľ neviem','I don’t know yet'),async()=>{
    if(pendingDraft() && !await resolveDraft())return;
    if (await makeTask(ctx,id,nameOf(id),'',main?'advance':'stay')) {
      if (main) advance();
      else {paint();onUpdate();ctx.render();}
    }
  },'','clock');
  if(main) {
    const review=reviewAlert(ctx,id,()=>{error.replaceChildren();paint();onUpdate();});
    if(review) box.append(review);
  }
  if (pending && main) box.append(div('simple-pending',para(pending.question),jump(say('Prejsť na otvorenú úlohu','View open task'),'todo','textlink','clock')));
  if(main && id==='F56'){
    const consultation=consultationPanel(p,edit);
    box.append(consultation.panel);
    box.addEventListener('change',consultation.render);
    box.addEventListener('input',event=>{if(event.target.id==='simple-text') consultation.render();});
  }
  // The workplace check can apply even when the DPO question is excluded.
  const localRule=localRulePanel(id,language.ui,p);
  if(localRule) box.append(localRule);
  if(main && id==='F51'){
    if(workplaceCountryMissing(p)) box.append(div('jurisdiction-card country-missing',
      h('h3',{},say('V screeningu chýba štát','Country missing from screening')),
      para(say('Doplňte príslušný štát, aby sa zobrazili dostupné miestne usmernenia. Ostatné otázky screeningu môžete nechať otvorené.',
        'Enter the relevant country to see any available local guidance. You can leave the other screening questions open.')),
      jump(say('Doplniť štát v screeningu','Add country in screening'),'screening/4','textlink','chevron')));
    else if(workplaceCheck(p)){
      const assigned=outstanding(p,'F53');
      const create=action(say('Neviem, vytvoriť úlohu','Unsure, create a task'),async()=>{
        if(pendingDraft() && !await resolveDraft())return;
        if(await makeTask(ctx,'F53',workplaceQuestion(language.ui),'','stay'))ctx.render();
      },'textlink','clock');
      create.dataset.workplaceTask='';
      box.append(div('jurisdiction-card workplace-check',
        h('h3',{},say('Slovensko · Kontrola na pracovisku','Slovakia · Workplace monitoring')),
        para(workplaceQuestion(language.ui)),para(workplaceNote(language.ui),'hint'),
        div('simple-actions',jump(say('Zaznamenať v časti 5.2','Record in section 5.2'),'simple/13/F53','textlink','edit'),
          assigned?jump(say('Otvorená úloha','Open task'),'todo/task/'+assigned.id,'textlink','clock'):create)));
    }
  }
  if (na) box.append(callout([say('Vylúčené s odôvodnením','Excluded with reason'),para(a.reason,'prose')]));
  else if (id==='F09') {
    box.append(screenPanel(ctx),readOnlyContext(p,id));
    if (a.text || a.choices.length) box.append(fold(say('Ďalšie poznámky','Additional notes'),para(a.text,'prose'),
      f.options.filter(o=>a.choices.includes(o.id)).map(o=>para(plainOption(o)))));
  } else {
    if (!main) {
      const ref=div('simple-linked');
      const refreshRecord=()=>{
        const relatedSource=sourceRecord(p,id);
        ref.replaceChildren();
        if (relatedSource?.[0]) ref.append(div('simple-pending',
          h('strong',{},say('Už uvedené v zázname','Already on record')),para(relatedSource[0],'prose'),
          jump(say('Skontrolovať záznam','Review record'),route(relatedSource[1]),'textlink','edit')));
      };
      box.addEventListener('refreshsuggestions',refreshRecord);
      box.append(ref);
    }
    const supplierInfo=div('simple-supplier-info');
    function showSupplier(){
      const hint=supplierHint(ctx,id);
      supplierInfo.replaceChildren(...(hint?[hint]:[]));
    }
    showSupplier();
    box.addEventListener('refreshsuggestions',showSupplier);
    box.append(supplierInfo);
    const structured = extraText(p,id);
    if (structured && id!=='F27') box.append(fold(say('Už zahrnuté v dokumente','Already included in the document'),
      para(structured,'prose'),jump(say('Upraviť záznam','Edit record'),detail(id),'textlink','edit')));
    const text=field(native ? say('Poznámka k záznamu (nepovinná)','Record note (optional)') :
      structured && id!=='F27' ? say('Ďalšie poznámky','Additional notes') : say('Vaša odpoveď','Your answer'),
      a,'text',edit,{id:main?'simple-text':'simple-'+id,rows:native?2:main?4:3,
      attrs:{placeholder:say('Opíšte svoj prípad vlastnými slovami…','Describe your case in your own words…')}});
    coverage=coverageHelp(p,id,text.querySelector('textarea'),edit);
    if(coverage)box.append(coverage);
    if(id==='F33'||id==='F19'){
      automation=automationPanel(p,id,edit);
      box.append(automation.panel);
    }
    let skip=new Set();
    if(main && native) box.append(readOnlyContext(p,id));
    if(main && id==='F38' && hasSlovakia(p)){
      box.append(div('jurisdiction-card standard-check',
        h('h3',{},say('Slovensko · Bezpečnostné štandardy','Slovakia · Security standards')),
        para(say('Ktoré normy a štandardy sú pre túto prevádzku primerané? Uveďte, ako ste ich využili pri posúdení a opatreniach.',
          'Which standards are proportionate here? Explain how they informed this assessment and the safeguards.')),
        fold(say('Pravidlo a účinnosť','Rule and effective date'),para(slovakLaw(language.ui)))));
    }
    if(main && ['F13','F25'].includes(id) && sensitiveScope(p)){
      box.append(div('jurisdiction-card special-check',
        h('h3',{},say('Osobitné kategórie údajov','Special categories of data')),
        para(specialDataNote(p,language.ui)),
        jump(say('Preveriť podmienku podľa čl. 9 v kroku 3','Check the Article 9 condition in step 3'),'simple/3/F27','textlink','chevron')));
    }
    if(main && id==='F25'){
      basis=basisGuide(p,f,edit);
      box.append(basis.panel);
    }
    if(id==='F26')box.append(interestHelp(p,text.querySelector('textarea'),edit));
    if(id==='F20'||id==='F23'){
      const retention=cameraRetention(p);
      if(retention)box.append(retention);
    }
    if(main && !native && !['F14','F19'].includes(id)) {
      const help=contextPanel(ctx,id,text.querySelector('textarea'),edit,warn);
      box.append(help.panel);
      refreshDraft=help.refresh;
      skip=help.keys;
      if(id==='F20' && activeProfile(p)==='other' && complete(p,'F19')) skip.delete('F19');
    }
    const renderReuse=()=>reusePanel(ctx,id,(value,from)=>{
      const area=text.querySelector('textarea');
      if (a.text.includes(value)) {area.focus();return true;}
      const next=[a.text.trimEnd(),value].filter(Boolean).join('\n\n');
      if (next.length>LIMITS.text) {warn(say('Pred vložením skráťte odpoveď.','Shorten the answer before adding this text.'));return false;}
      const ref=main && id==='F20' && from==='F19'?{key:'field:F19',source:'F19',value}:
        main && id==='F14' && from==='screening'?{key:'screen:operation',source:'F09',value}:null;
      if(ref && !rememberUse(p,id,[ref],language.ui)) {
        warn(say('História je plná. Doplňte odpoveď ručne.','History is full. Write your answer directly.'));
        return false;
      }
      area.value=a.text=next;
      edit();
      area.focus();
      return true;
    },skip);
    const insert=draftInserter(a,text.querySelector('textarea'),edit,warn,value=>rememberUse(p,id,[{
      source:id,hint:true,key:'hint:'+(activeProfile(p)||'other')+':'+(id==='F14'?'purpose':'workflow'),value
    }],language.ui));
    if(main && id==='F14') box.append(purposePicker(ctx,f,edit,insert,()=>{paint();onUpdate();}));
    else {
      if(main && id==='F19') {
        const flow=flowEditor(ctx,insert);
        refreshDraft=flow.refresh;
        box.append(flow.box);
      }
      const options=basis?null:choicesFor(f,a,edit);
      if (options) box.append(options);
    }
    if (main && signals[id]){
      follow=followUp(p,id,edit);
      if(basis)follow.hidden=a.choices.includes('F25-06')&&!g.signals?.F25;
      box.append(follow);
      if(id==='F51')box.append(dpoHelp(ctx,watch));
    }
    const reuse=div('simple-suggestions');
    function refreshReuse(){
      const panel=renderReuse();
      reuse.replaceChildren(...(panel?[panel]:[]));
    }
    refreshReuse();
    if (!main) box.addEventListener('refreshsuggestions',refreshReuse);
    box.append(reuse);
    if (native) {
      const notify=targetField=>{
        const affected=['F43','F47'].includes(targetField)?p.fields[targetField]:a;
        if(!['waiting','na'].includes(affected.status)) affected.status='working';
        error.replaceChildren();
        ctx.changed();
        paint();
        onUpdate();
      };
      const entry=id==='F57'?inlineDecision(ctx,notify):inlineRisk(ctx,id==='F43'?11:12,notify);
      if (a.text || a.choices.length) box.append(text,entry);
      else box.append(entry,text);
    } else {
      const shared=!main && extraInputs(p,id,edit);
      if(shared) box.append(shared);
      if(shared || !main && id==='F49'){
        text.querySelector('span').textContent=say('Čo ešte treba doplniť?','Anything else to add?');
        text.querySelector('textarea').placeholder=say('Uveďte len rozdiely, výnimky alebo chýbajúce údaje.','Add only differences, exceptions or missing details.');
      }
      box.append(text);
    }
    if (id==='F01') {
      const suppliers=supplierCard(ctx,()=>{
        error.replaceChildren();
        paint();
        onUpdate();
        for(const target of document.querySelectorAll('.simple-extra .simple-editor')) target.dispatchEvent(new Event('refreshsuggestions'));
      });
      if(suppliers)box.append(suppliers);
    }
    if (id==='F25') {
      const facts=g.facts || openFacts();
      const touch=()=>{g.facts=facts;edit();};
      const law=div('simple-law');
      updateLaw=lawFields(law,()=>a.choices,facts,touch);
      consent=div('employment-consent',callout(consentNote(language.ui),true));
      consent.hidden=!employmentConsent(p);
      box.append(consent,law);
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
      const evidence=fold(say('Odôvodnenie a podklady (nepovinné)','Rationale and evidence (optional)'),
        para(say('Ak môže byť odpoveď nejasná, vysvetlite ju alebo pridajte odkaz na podklad, napríklad na postup či zmluvu. Povinné údaje v samostatných záznamoch vyplňte priamo tam.',
          'If the answer may be unclear, explain it or link to a source such as a procedure or contract. Complete required fields in separate records there.'),'hint'),
        field(say('Odôvodnenie','Rationale'),a,'reason',edit,{rows:2}),
        field(say('Odkaz alebo označenie podkladu','Evidence reference or link'),a,'refs',edit,{rows:2}));
      evidence.classList.add('simple-reference');
      if (a.reason || a.refs) evidence.open=true;
      box.append(evidence);
    }
  }
  const sources=relevantLinks(id,language.ui,p,false);
  if(main && (id==='F14'||id==='F19' && na)) box.append(storedDrafts(ctx));
  if (main && !na && id!=='F09') {
    box.append(statusArea);
  }
  const full=jump(na ? say('Prehodnotiť vylúčenie','Review exclusion') : say('Podrobný formulár','Detailed form'),detail(id),'textlink','edit');
  if (main) full.id='simple-full';
  const links=div('simple-links',full,jump(say('Metodika a zdroj','Method and source'),ctx.sourceRoute(f.source),'textlink','guide'));

  if(sources) links.append(sources);
  if (!na && !native && id!=='F09') links.append(jump(say('Netýka sa nás · uviesť dôvod','Not applicable · give a reason'),'guide/'+id+'/exclude','textlink'));

  if (!main) {
    if (!na) box.append(div('simple-actions',action(say('Potvrdiť doplnenie','Confirm detail'),confirm,'soft simple-confirm','check'),
      pending?null:action(say('Potvrdiť a prejsť na ďalší bod','Confirm and go to next item'),()=>confirm(true),'textlink topic-next-detail'),
      pending ? jump(say('Prejsť na úlohu','Go to task'),'todo/task/'+pending.id,'textlink','clock') : task));
    box.append(links);
  }
  box.append(error);
  return {box,links,confirm,task,state,paint,primaryText};
}

export function simpleView(ctx,id,selected) {
  const {p}=ctx, g=attachGuide(p);
  if (id==='list') return topicMap(p);
  const n=Number.isInteger(+id) && +id>=1 && +id<=groups.length ? +id : 1;
  const [key,...others]=groups[n-1];
  if (g.simpleStep!==n || g.last!==key || g.firstPass) {
    g.simpleStep=n;
    g.last=key;
    delete g.firstPass;
    ctx.changed();
  }
  const step=stepInfo(n,language.ui,p);
  const rail=topicRail(p,n);
  const previous=stepOrder[stepOrder.indexOf(n)-1];
  const advance=()=>{location.hash=route(nextMain(p,n));};
  const extras=(n===14?adminRelated:related)(ctx,others,selected,editor);
  const main=editor(ctx,key,true,extras.update,advance);
  const next=tagged('simple-next',action([main.primaryText,icon('arrow')],main.confirm,'primary'));
  const profile=contextCopy(activeProfile(p),language.ui,p);
  const tip=profile.prompts[key];
  const illustration=para(profile.examples[key]||step.example,'prose');
  if(key==='F19') main.box.addEventListener('contextfocus',()=>{
    illustration.textContent=contextCopy(activeProfile(p),language.ui,p).examples[key]||step.example;
  });
  const sidebar=h('aside',{class:'simple-side'},
    rail.panel,
    h('h2',{class:'topic-help'},say('Pomôcky','Help'),h('small',{},progress(n))),
    ['F09','F14'].includes(key) ? null : fold(say('Ako môže vyzerať odpoveď?','What might an answer look like?'),
      illustration,para(say('Vymyslený príklad. Do posúdenia sa nevloží.','Fictional example. It stays out of your assessment.'),'hint')),
    p.fields[key].status==='na' ? null : toolsFor(n,main.links.firstChild),main.links,
    div('simple-links',
      jump(say('Odborný prehľad','Expert overview'),'expert','textlink','guide'),
      jump(say('Skontrolovať DPIA','Review DPIA'),'simple/review','textlink','checked')));
  const entry=div('simple-card',topicHeader(n,main.state),
    h('h1',{},step.question),para(step.hint,'simple-hint'),
    tip && ['F43','F47'].includes(key) && p.fields[key].status!=='na' ? h('div',{class:'context-tip','data-context-tip':true},tip) : null,
    main.box,extras.priority,
    div('simple-footer',div('simple-actions',
      previous?tagged('simple-back',jump(say('Späť','Back'),route(previous),'textlink','back')):null,
      tagged('simple-skip',action(key==='F09' && fieldGap(p,key)?say('Ponechať screening otvorený a pokračovať','Leave screening open and continue'):say('Vrátim sa neskôr','Come back later'),advance,'textlink'))),
      div('simple-actions',p.fields[key].status==='na'?null:tagged('simple-task',main.task),next)));
  // Keep the original question number available with the source links.
  const page=div('simple-step',div('simple-body',entry,others.length ? extras.block : null),sidebar);
  let frame=0;
  const refresh=()=>{
    if(!frame) frame=requestAnimationFrame(()=>{
      frame=0;
      if(page.isConnected)rail.refresh();
    });
  };
  for(const name of ['change','click','input'])page.addEventListener(name,refresh);
  return page;
}
