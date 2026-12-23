import {t} from './i18n.js';
import {h} from './ui.js';
import {action,div,para,jump,icon,fold} from './components.js';
import {caseBasis,offerCases,confirmCases,unlinkCase,effectiveScreening,disputedLink} from './screen-links.js';
import {guidanceFor} from './screening.js';
import {criminalHint,descriptionHint,screeningLimit} from './screen-advice.js';
import {legalLinks} from './scope.js';

const say=(sk,en)=>t.locale==='en'?en:sk;
export function article10Link(){
  const {url,label}=legalLinks(t.locale).find(item=>item.id==='ART10');
  return h('a',{href:url,title:label,'data-art10':'',target:'_blank',rel:'noopener noreferrer',referrerpolicy:'no-referrer'},
    say('Článok 10 GDPR (PDF v slovenčine)','GDPR Article 10 (PDF)'));
}
const sections={
  a:['Hodnotenie ľudí a závažné rozhodnutia','Evaluation leading to significant decisions'],
  b:['Osobitné kategórie údajov alebo údaje o trestných činoch a priestupkoch vo veľkom rozsahu','Large-scale use of special category or criminal offence data'],
  c:['Rozsiahle sledovanie verejne prístupných miest','Large-scale monitoring of publicly accessible areas']
};
const named=k=>say(...sections[k]);
const ref=k=>say('Čl. 35 ods. 3 písm. '+k+')','Art. 35(3)('+k+')');
const explainers={
  scoring:['Hodnotenie ľudí','Evaluation of people'],decision:['Závažné rozhodnutia','Significant decisions'],
  sensitive:['Citlivé alebo veľmi osobné údaje','Sensitive or highly personal data'],
  scale:['Veľký rozsah','Large scale'],monitoring:['Systematické sledovanie','Systematic monitoring']
};

// Personalise the missing part only. Keep the complete statutory question in the record.
export function remainingQuestion(s,key) {
  const yes=k=>s.criteria[k].answer==='yes';
  let label;
  if (key==='a' && yes('scoring')) {
    label=say('Je hodnotenie systematické, rozsiahle, založené na automatizovanom spracúvaní a slúži ako podklad pre závažné rozhodnutia o ľuďoch?',
      'Is the evaluation systematic, extensive and based on automated processing, and is it used to make significant decisions about people?');
  } else if (key==='b' && yes('sensitive') && yes('scale')) {
    label=say('Týka sa veľký rozsah priamo údajov podľa článku 9 ods. 1 alebo článku 10?',
      'Does the large scale apply specifically to Article 9(1) or Article 10 data?');
  }
  return label;
}

// One review of facts common to the WP248 criteria and the specific cases in Art. 35(3).
// Manual answers take priority. Nothing is selected merely by opening this step.
const manualReviews=new WeakMap();
export function sharedPanel(s,cards,touch,p) {
  const panel=div('case-panel');
  const manual=manualReviews.get(s) || new Set();
  manualReviews.set(s,manual);
  function draw() {
    const suggested=offerCases(s,p);
    const pending=Object.keys(suggested).filter(k=>!manual.has(k));
    const linked=Object.keys(s.shared||{});
    const rows=[];
    for (const key of Object.keys(sections)) {
      const confirmed=linked.includes(key);
      const hidden=confirmed || pending.includes(key);
      cards[key].hidden=hidden;
      if (!hidden) continue;
      const source=confirmed?s.shared[key]:suggested[key];
      const suspended=confirmed && disputedLink(p,key,source);
      const desc=s.criteria[source];
      const explain=fold(caseBasis(source,t.locale),para(desc.reason,'prose'),desc.source?para(desc.source,'hint'):null);
      const edit=action(say('Posúdiť osobitne','Review separately'),()=>{
        manual.add(key);
        if(confirmed) {unlinkCase(s,key);touch();}
        draw();
        cards[key].querySelector('input').focus();
      },'textlink','edit');
      edit.setAttribute('aria-label',edit.textContent+' · '+ref(key));
      const row=h('div',{class:'case-row',...(confirmed?{'data-linked-case':key}:{'data-offer-case':key})},
        div('case-status',icon(suspended?'alert':confirmed?'checked':'doc'),
          suspended?say('Preveriť','Review'):confirmed?say('Potvrdené','Confirmed'):say('Návrh','Proposed')),
        div('case-detail',h('strong',{},named(key)),para(ref(key)+' · '+(suspended?
          say('Skoršiu odpoveď pre rozpor s DPIA zatiaľ nepoužívame.','The earlier answer is on hold because it conflicts with the DPIA.'):
          say('Nie','No')),'hint'),explain),edit);
      rows.push(row);
    }
    const actions=div('actions');
    if(pending.length){
      const use=action(say('Potvrdiť uvedené prepojenia','Confirm the links shown'),()=>{
        // Only accept the cases the user saw. Other cases may be open for manual review.
        confirmCases(s,pending,p);
        draw();
        touch();
        panel.focus();
      },'primary','check');
      use.dataset.useShared='';
      const separate=action(say('Odpovedať jednotlivo','Answer individually'),()=>{
        for(const key of pending) manual.add(key);
        draw();
        cards[pending[0]].querySelector('input').focus();
      },'textlink');
      separate.dataset.manualCases='';
      actions.append(use,separate);
    }
    panel.hidden=rows.length===0;
    panel.replaceChildren(h('h2',{},pending.length?say('Tieto údaje už máme','You already provided these facts'):say('Prepojené odpovede','Linked answers')),
      para(pending.length?say('Skontrolujte, či pre tú istú operáciu môžeme vylúčiť tieto konkrétne prípady. Po potvrdení použijeme aj vaše odôvodnenia z predchádzajúceho kroku.',
        'Check whether you can rule out these specific cases for the same operation. Confirm to reuse your earlier reasons.'):
        say('Skontrolujte skoršie prepojenia. Potrebu DPIA ešte posúdime aj z iných dôvodov.',
          'Check your earlier links. Other grounds for a DPIA still need to be considered.'),'hint'),...rows,actions);
    renumber(cards);
  }
  panel.tabIndex=-1;
  draw();
  return panel;
}
export function renumber(cards) {
  Object.values(cards).filter(c=>!c.hidden).forEach((card,i)=>{
    card.querySelector('.screen-number').textContent=String(i+1).padStart(2,'0');
  });
}

export function previousFacts(s,key) {
  const keys={a:['scoring','decision'],b:['sensitive','scale']}[key]||[];
  const items=keys.filter(k=>s.criteria[k].answer==='yes').map(k=>say(...explainers[k]));
  if(!items.length) return null;
  return para(say('Už ste potvrdili','Already confirmed')+' · '+items.join(' · '),'case-facts');
}

export function highHelp(s) {
  const law=effectiveScreening(s,t.locale).legal;
  const cases=Object.keys(sections).filter(k=>law[k].answer==='yes');
  const count=Object.values(s.criteria).filter(x=>x.answer==='yes').length;
  return div('high-help',h('strong',{},cases.length?
    say('Označili ste konkrétny prípad povinnej DPIA','You identified a specific case requiring a DPIA')+' · '+cases.map(ref).join(', '):
    say('Počet signálov rizika','Risk indicators identified')+' · '+count),
    para(cases.length?say('Skontrolujte, či sa potvrdené prípady a celkové hodnotenie týkajú rovnakej operácie. Výnimku a zoznamy posúdime samostatne.',
      'Check that your findings and overall assessment cover the same operation. Exceptions and national lists are checked separately.'):
      say('Dva signály spravidla hovoria v prospech DPIA. Aj jeden môže stačiť. Zvážte, komu môže nesprávny výsledok vážne uškodiť a ako ľahko sa to môže stať.',
        'Two indicators usually point towards a DPIA. One can be enough. Consider who could suffer serious harm and how likely that harm is.')),
    para(say('Ak si nie ste istí, zvoľte „Preverujeme“. Odporúčanie uvidíte aj bez tejto odpovede.',
      'If unsure, select “Under review”. You will still see guidance without this answer.'),'hint'));
}


// Separate advice from the controller's record. Keep the primary explanation
// short even when a screening was opened before answering the first question.
export function adviceCard(p,stages,{record=false,continueAction=null}={}) {
  const a=guidanceFor(p);
  const prompt=descriptionHint(p.screening,t.locale,a.checks);
  const recheck=a.checks.some(c=>c.scopeKey);
  const firstStep=recheck?2:Math.min(...a.checks.map(x=>x.step));
  const titleId='advice-heading';
  const warning=div('advice-warning',icon('alert'),para(a.warning));
  warning.hidden=!a.warning;
  const checks=div('advice-checks');
  if (a.checks.length) {
    const groups=new Map();
    for(const item of a.checks) {
      if (!groups.has(item.step)) groups.set(item.step,[]);
      groups.get(item.step).push(item.text);
    }
    const items=[...groups].sort(([a],[b])=>Number(b===firstStep)-Number(a===firstStep)||a-b).map(([step,details])=>div('advice-check',
      jump(stages[step-1][0],'screening/'+step,'textlink','chevron'),
      ...details.map(x=>para(x))));
    checks.append(h('h3',{},say('Čo ešte preveriť','What to check')),items[0]);
    if(items.length>1) checks.append(fold(say('Ďalšie oblasti','Other areas')+' · '+(items.length-1),items.slice(1)));
  }
  const jumpToChoice=record?jump(say('Zaznamenať vlastný záver','Record your conclusion'),'screening/5','textlink','edit'):
    action(say('Prejsť k vlastnému záveru','Go to your conclusion'),()=>{
      const select=document.querySelector('[data-zero-review]:not(:checked)') || document.querySelector('#screen-outcome');
      select.focus();select.scrollIntoView({block:'center'});
    },'textlink','edit');
  const more=a.checks.length ? jump(recheck?say('Prejsť na signály rizika','Go to risk indicators'):
    a.reviewOnly?say('Skontrolovať podklady','Review evidence'):say('Doplniť informácie','Complete missing information'),
    'screening/'+firstStep,'link-button soft','arrow'):null;
  const proceed=['recommend','required'].includes(a.kind);
  const primary=proceed && continueAction ? continueAction :
    (a.kind==='unclear' && !a.reviewOnly && more ? more : jumpToChoice);
  const rest=[more,jumpToChoice,continueAction].filter(el=>el && el!==primary);
  primary.className=(primary.tagName==='A'?'link-button ':'')+'primary';
  if(continueAction && primary!==continueAction) continueAction.className='textlink';
  const actions=div('actions',primary,...rest);
  const result=h('section',{class:'screen-advice','data-kind':a.kind,'aria-labelledby':titleId},
    div('advice-top',div('advice-icon',icon({required:'shield',recommend:'list',none:'checked',unclear:'search'}[a.kind])),
      div('',para(say('Odporúčanie AgentDPIA','AgentDPIA guidance'),'kicker'),h('h2',{id:titleId},a.title))),
    para(a.summary,'advice-summary'),
    para(screeningLimit(t.locale),'hint'),
    prompt?div('screen-language-hint',para(prompt),
      criminalHint(p.screening,t.locale,true)?div('screen-sources',article10Link()):null,
      jump(say('Skontrolovať odpovede','Check answers'),'screening/2','textlink','edit')):null,
    a.reasons.length ? h('ul',{class:'advice-reasons'},a.reasons.map(text=>h('li',{},text))):null,
    checks,div('advice-next',h('strong',{},say('Ďalší krok','Next step')),para(a.next)),
    actions,warning);
  return result;
}
