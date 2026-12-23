import {phrase, bindLabels, t, exportName, language} from './i18n.js';
import {attachGuide} from './guide.js';
import {portableMarkdown} from './portable.js';
import {languageSettings} from './language-controls.js';
import {h,button,field,md,download,confirmAction,modal} from './ui.js';
import {jump,action,div,para,head,icon,choice,fold,callout} from './components.js';
import {exportMarkdown,continueToDpia} from './model.js';
import {forgetSource} from './screen-links.js';
import {allNegative,criminalHint,genericReason,genericSource} from './screen-advice.js';
import {scopeText,legalLinks} from './scope.js';
import {hasType} from './profile.js';
import {scopeCheck,scopeHint,canConfirmScope,skListGuidance,guideIssue,screeningMismatch} from './screen-profile.js';
import {isSlovakia,slovakLaw} from './jurisdiction.js';
import {platformTitle,platformDefinition,platformQuestion,platformGround,platformDuties,platformCheck,platformRelevant} from './platform-work.js';
import {trackDraft} from './draft-check.js';
import {screenExample,scalePanel,placePanel,placeReasonHint,placeDecision,placeDecisionHint} from './screen-context.js';
import {sharedPanel,remainingQuestion,renumber,previousFacts,highHelp,adviceCard,article10Link} from './screen-steps.js';
import {freshCountry,freshScreening,screenIssues,guidanceFor,criteriaLabels,criteriaHints,
  legalLabels,legalHints,answerLabels,listLabels,outcomeLabels} from './screening.js';

const say=(sk,en)=>t.locale==='en'?en:sk;
const msg=(key,fallback,args)=>t('screen.'+key,fallback,args);
let stages;
bindLabels(() => {
  stages=[
    [phrase('Rozsah'),phrase('Čo plánujete robiť?'),phrase('Uveďte len informácie potrebné na posúdenie. Namiesto mien konkrétnych ľudí opíšte skupiny.')],
    [phrase('Signály rizika'),phrase('Čo to môže znamenať pre ľudí?'),phrase('Pri každom z deviatich kritérií vyberte odpoveď a uveďte dôvod. Ak si nie ste istí, zvoľte „Preverujeme“.')],
    [phrase('Pravidlá GDPR'),say('Ktoré pravidlá sa vás týkajú?','Which rules apply to you?'),say('Nadviažeme na predchádzajúce odpovede. Pri nových otázkach stručne vysvetlite svoj výber.','We will use your earlier answers. Briefly explain your choices for any new questions.')],
    [phrase('Národné zoznamy'),phrase('Ktoré zoznamy ste preverili?'),phrase('Pridajte každý príslušný štát alebo úrad. Jazyk aplikácie neurčuje, ktoré pravidlá sa vás týkajú.')],
    [phrase('Záver'),say('Potrebujete DPIA?','Do you need a DPIA?'),say('Najprv si pozrite, čo vyplýva z vašich odpovedí. Vlastný záver prevádzkovateľa zaznamenáte nižšie.','Start with the guidance based on your answers. Record the controller’s own conclusion below.')]
  ].map((row,i)=>row.map((v,j)=>msg('stage.'+(i+1)+'.'+j,v)));
});
const path=i=>'screening/'+i;
const hasContent=obj=>Object.values(obj).some(v=>typeof v==='string' && v.trim());
const day={small:true,attrs:{type:'date',min:'0001-01-01',max:'9999-12-31'}};
const external=(label,href)=>h('a',{href,target:'_blank',rel:'noopener noreferrer',referrerpolicy:'no-referrer'},label);
function references(ctx) {
  const f=ctx.s.fields.find(f=>f.id==='F09'), w=ctx.s.worksheets.find(w=>w.id==='k02');
  return fold(msg('sources',phrase('Prečo sa pýtame? Metodika a zdroje')),
    para(msg('sourceNote',phrase('Otázky a kontroly sú pomôcky autorov. Dva splnené znaky spravidla poukazujú na potrebu DPIA, ale aj jeden môže stačiť. Samotný počet neurčuje záver.'))),
    div('screen-sources',
      jump(phrase('Potreba DPIA · F09'),ctx.sourceRoute(f.source)),
      jump(phrase('Odborná karta · K02'),ctx.sourceRoute(w.source)),
      external(phrase('GDPR · čl. 35'),language.ui==='en'?'https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng':'https://eur-lex.europa.eu/eli/reg/2016/679/oj/slk'),
      external(phrase('WP248 rev.01 · časť III.B.a'),'https://ec.europa.eu/newsroom/article29/items/611236/en/'),
      external(phrase('EDPB · Posúdenie vplyvu'),'https://www.edpb.europa.eu/sme/be-compliant/be-compliant_en')));
}
export function screenPanel(ctx) {
  const p=ctx.p, s=p.screening;
  const gaps=s ? screenIssues(p) : [];
  const conflict=gaps.find(item=>item.guideField);
  return div('guided-box screen-panel',
    h('h3',{},msg('panelTitle',phrase('Potreba DPIA'))),
    s ? para(say('Odporúčanie AgentDPIA','AgentDPIA guidance')+' · '+guidanceFor(p).title,'screen-short-advice') : null,
    para(s && s.outcome ? (s.recheck || conflict ? say('Na preverenie · skorší záver prevádzkovateľa','Review needed · previous controller conclusion') :
      say('Záver prevádzkovateľa','Controller’s conclusion'))+' · '+outcomeLabels[s.outcome] : msg('panelLead',phrase('Prejdite kritériá, pravidlá GDPR a zoznamy príslušných úradov. Záver môžete stiahnuť samostatne.'))),
    conflict ? callout(conflict.message,true) : s && gaps.length ? para(gaps[0].message,'hint') : null,
    div('actions',jump(s ? msg('panelResume',phrase('Upraviť screening')) : msg('panelStart',phrase('Otvoriť screening')),path(gaps[0]?.step || 1),'link-button soft','list'),
    s ? jump(msg('panelReport',phrase('Výsledok screeningu')),path(6),'textlink','doc') : null));
}

function continueAction(ctx) {
  const {p,guarded,flush}=ctx;
  return action(msg('continue',phrase('Pokračovať do úplnej DPIA')),guarded(async()=>{
    const items = [
      ['F01',say('Prevádzkovateľ','Controller'),p.screening.controller],
      ['F03',say('Názov operácie z názvu záznamu','Operation name from the record title'),p.name],
      ['F14',say('Opis operácie do časti o účele','Processing description for the purpose section'),p.screening.operation],
      ['F18',say('Odvetvie a okolnosti do kontextu spracúvania','Sector and circumstances for the processing context'),p.screening.sector]
    ].filter(([id,,v])=>v.trim() && !p.fields[id].status && !p.fields[id].text.trim());
    const selected = new Set();
    const offer = items.map(([id,label,value]) => h('label',{class:'transfer-choice'},
      h('input',{type:'checkbox',value:id,name:'transfer',
        onchange:e=>e.target.checked ? selected.add(id) : selected.delete(id)}),
      div('',h('strong',{},label),para(value,'prose'))));
    const ok=await modal(say('Čo už vieme zo screeningu','What we already know'),
      div('transfer',para(msg('continueHelp',phrase('Odpovede a samostatný výstup screeningu ostanú dostupné aj v úplnej DPIA. Otvorené body zostanú na preverenie.'))),
        items.length ? para(say('Vybrané údaje sa skopírujú ako návrhy na kontrolu. Môžete pokračovať aj bez výberu.',
          'Select any details to copy as drafts for review. You can continue without selecting any.')) : null,
        offer,
        para(msg('continueBackup',phrase('Ak potrebujete aj samostatnú kópiu, najprv si uložte zálohu JSON.')),'hint')),
      done=>[button(phrase('Zrušiť'),()=>done(false)),button(phrase('Pokračovať do DPIA'),()=>done(true),'primary')]);
    if (!ok) return;
    await flush();
    continueToDpia(p);
    for(const [id,,value] of items) {
      if(selected.has(id)) Object.assign(p.fields[id], {text:value.trim(), status:'working'});
    }
    attachGuide(p).simpleStep=1;
    ctx.changed();
    location.hash='simple/1';
  }),'primary','arrow');
}

function output(ctx) {
  const {p,s,guarded,flush,backup}=ctx;
  const errors=screenIssues(p);
  const items=stages.flatMap(([label],i)=>{
    const issues=errors.filter(x=>x.step===i+1);
    if (!issues.length) return [];
    return [fold(label+' · '+issues.length,
      h('ul',{},issues.map(x=>h('li',{},x.message))),jump(phrase('Upraviť krok'),path(i+1),'textlink','edit'))];
  });
  const doc=()=>exportMarkdown(p,s,'screening');
  const view=div('doc-view screen-result',
    div('no-print',head(msg('result',phrase('Výsledok screeningu')),msg('resultHelp',phrase('Tento záznam vysvetľuje rozhodnutie o potrebe DPIA. Úplná DPIA má vlastný výstup.'))),
      para(scopeText(language.ui,p),'hint'),
      languageSettings(ctx.chooseLanguage),
      adviceCard(p,stages,{record:true,continueAction:p.screenOnly?continueAction(ctx):null}),
      div('screen-verdict',div('',para(p.screening.recheck || errors.some(item=>item.guideField) ?
        say('Na preverenie · skorší záver prevádzkovateľa','Review needed · previous controller conclusion') :
        say('Záver prevádzkovateľa','Controller’s conclusion'),'kicker'),
        h('h2',{},p.screening.outcome ? outcomeLabels[p.screening.outcome] : say('Čaká na rozhodnutie prevádzkovateľa','Awaiting the controller’s decision'))),
        p.screenOnly?jump(say('Upraviť záver','Edit conclusion'),path(5),'textlink','edit'):jump(msg('return',phrase('Späť k DPIA')),p.guide?.simpleStep ? 'simple/5' : 'guide/F09','link-button primary','back')),
      p.screening.recheck ? callout(say('Podklady sa zmenili. Zaznamenaný záver treba znovu posúdiť.',
        'The underlying answers changed. The recorded conclusion needs a fresh review.'),true) : null,
      errors.length ? div('screen-review',callout(msg('incomplete',phrase('Záznam je rozpracovaný. Môžete si ho stiahnuť aj s otvorenými bodmi.')),true),items) :
        callout(msg('ready',phrase('Polia sú vyplnené. Vecnú správnosť a podklady ešte skontrolujte.'))),
      callout(t.locale === 'en' ?
        'Review names, contacts and sensitive details before sharing. The unencrypted JSON backup includes the entire record, including any full DPIA.' :
        'Pred zdieľaním skontrolujte mená, kontakty a citlivé údaje. Nešifrovaná záloha JSON obsahuje celý záznam vrátane prípadnej úplnej DPIA.', true),
      div('actions',jump(phrase('Upraviť odpovede'),path(errors[0]?.step||1),'link-button','edit'),
        action(phrase('Tlačiť alebo uložiť PDF'),guarded(async()=>{await flush();window.print()}),'soft','printer'),
        action(phrase('Stiahnuť Markdown'),guarded(async()=>{await flush();download(portableMarkdown(doc(),s.materials),exportName('screening','md'),'text/markdown;charset=utf-8')}),'soft','download'),
        action(phrase('Záloha JSON'),guarded(backup),'soft','download'))),
    h('article',{id:'print-document',class:'print-preview',lang:language.report},md(doc())));
  return view;
}

function question(group,key,i,row,changed,s,p) {
  const policy=group==='legal';
  const place=policy && key==='c';
  const scale=!policy && key==='scale';
  const label=place?say('Sledovanie verejne prístupných miest','Monitoring publicly accessible areas'):
    (policy && remainingQuestion(s,key)) || (policy?legalLabels:criteriaLabels)[key];
  const hint=[(policy?legalHints:criteriaHints)[key],!policy && scopeHint(p,key,t.locale)].filter(Boolean).join(' ');
  const conflict=!policy && guideIssue(p,key,t.locale);
  const scope=!policy && !conflict && scopeCheck(p,key,t.locale);
  const prefix=group+'-'+key;
  const details=div('screen-answer');
  const reason=field(msg('reason',phrase('Prečo?')),row,'reason',()=>{
    delete row.reviewReason;
    delete row.scopeReview;
    paint();
    changed();
  },{id:prefix+'-reason',rows:2,
    attrs:{placeholder:place?placeReasonHint():phrase('Uveďte konkrétnu okolnosť alebo čo ešte treba zistiť.')}});
  const source=field(msg('evidence',phrase('Podklad alebo odkaz')),row,'source',()=>{
    delete row.scopeReview;
    paint();
    changed();
  },{id:prefix+'-source',rows:2,
    attrs:{placeholder:phrase('Napríklad názov dokumentu, jeho verzia a konkrétna časť.')}});
  const sourcePanel=h('details',{class:'screen-proof',open:!!row.source},h('summary',{},phrase('Pridať podklad alebo odkaz')),source);
  const confirm=action(say('Dôvod stále platí','The reason still applies'),()=>{
    delete row.reviewReason;
    paint();
    changed();
    reason.querySelector('textarea').focus();
  },'soft','check');
  confirm.dataset.reviewReason='';
  const check=div('reason-review',para(''),confirm);
  const vague=para(say('Vysvetlite, prečo odpoveď platí pre túto konkrétnu operáciu.',
    'Explain why this answer applies to this particular operation.'),'reason-review');
  const scopeWarning=scope && div('scope-warning',
    h('strong',{},scope.topics),para(scope.question),
    para(say('Ak odpoveď „Nie“ platí, vysvetlite dôvod, uveďte konkrétny podklad a potvrďte kontrolu. Pri neistote zvoľte „Preverujeme“.',
      'If “No” is correct, explain why, identify specific evidence and confirm your review. If unsure, choose “Under review”.')));
  const reviewed=scope && choice(say('Po porovnaní s rozsahom a podkladmi potvrdzujem odpoveď „Nie“.','I checked the scope and evidence and confirm “No”.'),
    row.scopeReview===true,on=>{
      if(on && canConfirmScope(row))row.scopeReview=true;
      else delete row.scopeReview;
      paint();
      changed();
    });
  const control=reviewed && reviewed.querySelector('input');
  const conflictNote=conflict && div('scope-warning',para(conflict.message),
    jump(say('Skontrolovať odpoveď v DPIA','Review the DPIA answer'),
      'simple/'+conflict.guideStep+(conflict.guideField==='F13'?'':'/'+conflict.guideField),'textlink','edit'));
  if(conflict)details.append(conflictNote);
  if(scope){
    scopeWarning.dataset.scopeWarning=key;
    control.dataset.scopeReview=key;
    reviewed.classList.add('scope-review');
    details.append(scopeWarning);
  }
  details.append(check,reason,vague);
  if(!place)details.append(sourcePanel);
  if(scope)details.append(reviewed);
  const answers=div('screen-picks');
  function paint() {
    details.hidden=!place && !hasContent(row);
    if(conflict)conflictNote.hidden=row.answer!=='no';
    check.hidden=!row.reviewReason;
    if(row.reviewReason) check.querySelector('p').textContent=say(
      'Dôvod patrí k skoršej odpovedi „'+answerLabels[row.reviewReason]+'“. Upravte ho alebo po kontrole potvrďte.',
      'The reason was given for “'+answerLabels[row.reviewReason]+'”. Update it or confirm it after review.');
    vague.hidden=!genericReason(row.reason);
    const required=policy && (['law','prior','previous'].includes(key) && row.answer==='yes' || key==='extra' && row.answer==='no');
    const mismatch=scope && row.answer==='no';
    if(scope) {
      scopeWarning.hidden=!mismatch || !!row.scopeReview;
      reviewed.hidden=!mismatch;
      control.disabled=!canConfirmScope(row);
      control.checked=!!row.scopeReview;
    }
    if(required||mismatch) sourcePanel.open=true;
    sourcePanel.querySelector('summary').textContent=required||mismatch?phrase('Potrebný podklad alebo odkaz'):phrase('Podklad alebo odkaz, ak ho máte');
    source.querySelector('span').textContent=mismatch?
      say('Čím to dokladáte? Napríklad rozsahom údajov v evidencii zo dňa…',
        'What supports this? For example, identify the data fields in a dated register.'):
      phrase('Zdroj a presné miesto v dokumente');
  }
  for(const [code,value] of Object.entries(answerLabels)) {
    if(code) answers.append(choice(value,code===row.answer,()=>{
      if(row.answer && code!==row.answer && row.reason.trim()) row.reviewReason??=row.answer;
      if(code===row.reviewReason) delete row.reviewReason;
      delete row.scopeReview;
      row.answer=code;
      paint();
      changed();
    },'radio',prefix,code));
  }
  paint();
  if(place) {
    const title=h('strong',{id:'monitoring-conditions'},placeDecision());
    answers.setAttribute('role','radiogroup');
    answers.setAttribute('aria-labelledby',title.id);
    return h('fieldset',{class:'screen-item','data-question':prefix},
      h('legend',{},h('span',{class:'screen-number'},String(i+1).padStart(2,'0')),label),
      placePanel(p,s,answerLabels),details,title,
      para(say('Čl. 35 ods. 3 písm. c). ','Art. 35(3)(c). ')+placeDecisionHint(),'hint'),answers,sourcePanel);
  }
  const criminal=!policy && key==='sensitive' && criminalHint(s,t.locale);
  return h('fieldset',{class:'screen-item','data-question':prefix},
    h('legend',{},h('span',{class:'screen-number'},String(i+1).padStart(2,'0')),label),
    policy?previousFacts(s,key):null,scale?scalePanel(p,s,reason.querySelector('textarea')):para(hint,'hint'),
    criminal?h('p',{class:'hint'},criminal,' ',article10Link()):null,answers,details);
}

function countryForm(s,changed,p) {
  const rows=div('screen-countries');
  const sources=legalLinks(language.ui);
  const authority=sources.find(link=>link.id==='SK35');
  const source=id=>{
    const row=sources.find(link=>link.id===id);
    return external(row.label,row.url);
  };
  const slovakia=authority && div('country-guide',
    external(authority.label+say(' · odkaz overený ',' · link checked ')+authority.checked,authority.url),
    skListGuidance(p,language.ui).map(text=>para(text,'hint')),
    fold(say('Všetkých 13 bodov zoznamu ÚOOÚ SR','All 13 entries on the Slovak authority list'),
      para(say('Porovnajte podmienky s originálom. Aj prípad mimo zoznamu môže vyžadovať DPIA podľa čl. 35 ods. 1 GDPR.',
        'Compare the conditions with the original list. GDPR Article 35(1) can also require a DPIA outside this list.'),'hint'),
      skListGuidance(p,language.ui,true).map(text=>para(text))),
    para(slovakLaw(language.ui),'hint'),
    source('SK18'),source('SK339'));
  const platform={answer:s.platform||''};
  const reminder=div('platform-guidance');
  const work=fold(platformTitle(language.ui),para(platformDefinition(language.ui),'hint'),
    field(platformQuestion(language.ui),platform,'answer',()=>{
      if(platform.answer)s.platform=platform.answer;
      else delete s.platform;
      scopeLink();
      changed();
    },{options:answerLabels,id:'screen-platform'}),reminder);
  work.open=!!s.platform||platformRelevant(p);
  const scopeLink=()=>{
    const sk=s.countries.some(row=>isSlovakia(row.country));
    if(slovakia)slovakia.hidden=!sk;
    reminder.replaceChildren(...[
      s.platform==='yes'&&para(platformGround(s,language.ui)),
      s.platform==='yes'&&para(platformDuties(s,language.ui),'hint'),
      s.platform==='open'&&para(platformCheck(language.ui),'hint'),
      source('PLATFORM'),sk&&source('SK262')
    ].filter(Boolean));
  };
  const add=action(msg('addCountry',phrase('Pridať štát alebo úrad')),()=>{
    if(s.countries.length>=30) return;
    s.countries.push(freshCountry());
    draw();
    changed();
    rows.lastElementChild.querySelector('input').focus();
  },'soft','add');
  function draw() {
    add.disabled=s.countries.length>=30;
    rows.replaceChildren(...s.countries.map((row,i)=>{
      const sourceHint=para(say('Uveďte názov oficiálneho zoznamu a konkrétny bod alebo kde ste dostupnosť zoznamu overili.',
        'Name the official list and entry, or state where you checked for the list.'),'reason-review');
      sourceHint.hidden=!genericSource(row.source);
      const edit=(k,title,options={})=>field(title,row,k,()=>{
        if(k==='country') scopeLink();
        if(k==='source') sourceHint.hidden=!genericSource(row.source);
        changed();
      },{id:'country-'+i+'-'+k,...options});
      return div('screen-country',div('title-row',h('h3',{},msg('countryNumber',phrase('Štát alebo úrad {n}'),{n:i+1})),
        button(phrase('Odstrániť'),async()=>{
          if(hasContent(row) && !await confirmAction(phrase('Odstrániť tento záznam?'), phrase('Odstránia sa aj podklady a záver pre tento štát alebo úrad.'),phrase('Odstrániť'))) return;
          s.countries.splice(i,1);draw();changed();add.focus();
        },'subtle')),
        div('screen-pair',edit('country',phrase('Štát'),{small:true}),edit('authority',phrase('Príslušný dozorný orgán'),{small:true})),
        edit('scope',phrase('Na ktoré spracúvanie sa pravidlá vzťahujú?'),{rows:2}),
        edit('required',phrase('Je spracúvanie na zozname, ktorý vyžaduje DPIA? (čl. 35 ods. 4)'),{options:listLabels}),
        edit('excluded',phrase('Je na zozname spracúvaní, pri ktorých sa DPIA nevyžaduje? (čl. 35 ods. 5)'),{options:listLabels}),
        edit('source',phrase('Presný zdroj a príslušný bod každého zoznamu'),{rows:2}),sourceHint,
        edit('date',phrase('Dátum overenia'),day),
        edit('reason',phrase('Čo ste zistili a prečo?'),{rows:3}));
    }));
    scopeLink();
  }
  draw();
  return div('screen-register',callout(msg('countryHelp',phrase('Otvorte oficiálny zdroj príslušného úradu. Ak ho ešte nemáte, vyberte „Preverujeme“. Nezverejnený zoznam označte až po overení.'))),
    para(say('V zozname podľa odseku 4 hľadajte prípady povinnej DPIA. Osobitne overte, či úrad zverejnil aj zoznam výnimiek podľa odseku 5. Pri oboch porovnajte účel, rozsah aj presné podmienky.',
      'Look for mandatory cases on the Article 35(4) list. Separately check whether the authority has also published an Article 35(5) list of cases where a DPIA is unnecessary. Compare the purpose, scope and exact conditions of each entry.'),'hint'),
    external(language.ui === 'en' ? 'Find a supervisory authority in the EDPB directory' :
      'Nájsť dozorný orgán v zozname EDPB','https://www.edpb.europa.eu/about-edpb/our-members_en'),
    slovakia,rows,add,work);
}

// Offer only descriptors for a new scope. The user chooses each one and
// reviews the result. No criteria, justifications or conclusions are copied.
function scopeDrafts(p,s,form) {
  if (p.screenOnly) return;
  const say = (sk,en) => language.ui==='en' ? en : sk;
  const options = [
    ['F01','controller',say('Prevádzkovateľ','Controller')],
    ['F14','operation',say('Účel','Purpose')],
    ['F19','operation',say('Priebeh úlohy','How the task works')],
    ['F13','operation',say('Ľudia a údaje','People and data')],
    ['F18','sector',say('Okolnosti spracúvania','Processing context')]
  ].flatMap(([id,key,title])=>{
    const a=p.fields[id];
    const answer=a.text.trim();
    const value=key==='controller' ? answer.split(/[\r\n]/)[0].trim() : answer;
    if (s[key].trim() || !['answered','working'].includes(a.status) || !value || value.length>1200 ||
        p.guide?.tasks.some(t=>t.field===id && !t.done)) return [];
    if (a.status==='working') title+=say(' · návrh',' · draft');
    if (value!==answer) title+=say(' · prvý riadok',' · first line');
    return [{id,key,title,value}];
  });
  if (!options.length) return;
  const chosen=()=>{
    const picked=options.filter(item=>item.check.checked);
    return [...new Set(picked.map(x=>x.key))].map(key=>{
      const area=form.querySelector('#screen-'+key);
      const text=[...new Set([area.value,...picked.filter(x=>x.key===key).map(x=>x.value)].filter(Boolean))].join('\n\n');
      return {area,text};
    });
  };
  const focus=()=>{panel.open=true;panel.querySelector('input:checked')?.focus()};
  const clear=()=>{for(const item of options)item.check.checked=false;sync()};
  const insert=()=>{
    const fields=chosen();
    if(!fields.length || fields.some(({text,area})=>text.length>area.maxLength)){focus();return false}
    for (const {area,text} of fields) {
      area.value=text;
      area.dispatchEvent(new Event('input'));
    }
    clear();
    panel.open=false;
    fields[0].area.focus();
    return true;
  };
  const apply=action(say('Vložiť vybrané údaje','Insert selected details'),insert,'soft','add');
  const limit=para(say('Text s vybratými údajmi je pridlhý. Skráťte ho alebo zrušte časť výberu.',
    'Including these details would exceed the field limit. Shorten the answer or deselect some items.'),'reason-review');
  function sync() {
    for (const item of options) {
      item.check.disabled=!item.check.checked && !!s[item.key].trim();
    }
    const fields=chosen();
    limit.hidden=!fields.some(({text,area})=>text.length>area.maxLength);
    apply.disabled=!fields.length || !limit.hidden;
    panel.hidden=options.every(x=>x.check.disabled);
  }
  const rows=options.map(item=>{
    item.check=h('input',{type:'checkbox',value:item.id,name:'scope-copy',onchange:sync});
    return h('label',{class:'transfer-choice'},item.check,
      div('',h('strong',{},item.title),para(item.value,'prose')));
  });
  const panel=fold(say('Využiť údaje z DPIA','Reuse details from the DPIA'),
    para(say('Vyberte iba údaje, ktoré sem patria. Ak do poľa dopíšete vlastný text, výber sa pripojí zaň. Skontrolujte názov prevádzkovateľa a opíšte aj následky pre ľudí.',
      'Select only relevant details. Any text you add will be kept before the selections. Check the controller’s name and add the effects on people.'),'hint'),rows,limit,apply);
  panel.dataset.contextStep='screen-scope';
  trackDraft(panel,{preview:()=>chosen().map(({area,text})=>area.labels[0].querySelector('span').textContent+'\n'+text).join('\n\n'),
    apply:insert,clear,focus});
  for (const key of new Set(options.map(x=>x.key))) form.querySelector('#screen-'+key).addEventListener('input',sync);
  form.querySelector('label.field').before(panel);
  sync();
}

export function screenView(ctx,id) {
  const {p,changed}=ctx;
  const step = /^[1-6]$/.test(id) ? Number(id) : p.screenStep || 1;
  const s=p.screening || freshScreening();
  if(p.screenOnly && p.screenStep!==step) {p.screenStep=step;changed()}
  if(step===6 && p.screening) return output(ctx);
  if(step===6) return div('narrow',screenPanel(ctx),jump(phrase('Späť k DPIA'),'guide/F09'));
  const [label,title,lead]=stages[step-1];
  const summary=div('screen-progress');
  const rail=h('nav',{class:'screen-nav','aria-label':phrase('Kroky screeningu')});
  const markers=stages.map(([name],i)=>{
    const badge=h('span',{class:'screen-dot'},i+1);
    const link=jump([badge,name],path(i+1),'screen-step');
    if(i+1===step) link.setAttribute('aria-current','step');
    rail.append(link);
    return badge;
  });
  const form=div('screen-body',para(msg('position',phrase('Krok {i} z 5 · {label}'),{i:step,label}),'kicker'),h('h1',{},title),para(lead,'lead'));
  const footer=div('screen-feedback');
  let updateLaw=()=>{};
  let updateDecision=()=>{};
  const projected=p.screening?p:{...p,screening:s};
  function paint() {
    updateLaw();
    updateDecision();
    const gaps=screenIssues(projected);
    const pending=new Set(gaps.map(x=>x.step));
    markers.forEach((marker,i)=>{
      marker.classList.toggle('filled',!pending.has(i+1));
      marker.replaceChildren(pending.has(i+1)?String(i+1):icon('checked'));
      marker.setAttribute('aria-label',pending.has(i+1)?phrase('Na doplnenie'):phrase('Vyplnené'));
    });
    summary.replaceChildren(h('strong',{},msg('progress',phrase('Vyplnené kroky · {n} z 5'),{n:5-pending.size})),
      h('progress',{value:5-pending.size,max:5,'aria-label':phrase('Vyplnené kroky')}));
    const local=gaps.filter(x=>x.step===step);
    footer.replaceChildren(local.length ? callout(local[0].message+phrase(' Môžete pokračovať a doplniť neskôr.'),true) :
      callout(phrase('V tomto kroku ste vyplnili všetky požadované polia.')));
  }
  function touch() {
    if(step<5) delete s.zeroReviewed;
    if(step<5 && s.outcome && s.outcome!=='open') s.recheck=true;
    if(step===1) {
      delete s.shared;
      for(const row of Object.values(s.criteria))delete row.scopeReview;
    }
    if(!s.outcome || s.outcome==='open') delete s.recheck;
    p.screening=s;
    if(p.fields.F09.status!=='na') p.fields.F09.status=screenIssues(p).length?'working':'answered';
    paint();
    changed();
  }
  const input=(key,title,options={})=>field(title,s,key,touch,{id:'screen-'+key,...options});
  if(step===1) {
    form.append(input('controller',phrase('Kto je prevádzkovateľom?'),{small:true,attrs:{placeholder:phrase('Organizácia, ktorá určuje účel a spôsob spracúvania')}}),
      input('operation',phrase('Ako budete používať osobné údaje?'),{rows:4,attrs:{placeholder:phrase('Opíšte účel, činnosť systému, ľudí, ich údaje a následky pre nich.')}}),
      input('sector',phrase('V akej oblasti a za akých podmienok?'),{rows:2,attrs:{placeholder:hasType(p,'camera')?
        say('Ktoré miesta snímate? Kto tadiaľ prechádza a ako často?','Which areas are in view? Who passes through and how often?'):
        say('Uveďte oblasť činnosti, miesto a okolnosti spracúvania.','Describe the sector, location and circumstances of processing.')}}),
      fold(phrase('Ako môže vyzerať opis?'),para(screenExample(p)),
        para(phrase('Fiktívny príklad. Spresnite vlastný postup, kategórie údajov a rozsah.'),'hint')));
  }
  if(step===1) scopeDrafts(p,s,form);
  if(step===2 || step===3) {
    const group=step===2?'criteria':'legal';
    const cards={};
    if(step===2) form.append(para(say('Dva signály spravidla poukazujú na potrebu DPIA. Aj jeden môže stačiť. Presné dôvody a ďalší krok uvidíte v závere.',
      'Two indicators usually point towards a DPIA. One can be enough. At the end you will see the reasons and a suggested next step.'),'guide-tip'));
    const order=step===2 ? Object.keys(criteriaLabels) : ['a','b','c','law','prior','extra','previous','high'];
    order.forEach((key,i)=>{
      cards[key]=question(group,key,i,s[group][key],()=>{
        if(step===2) forgetSource(s,key);
        touch();
      },s,p);
    });
    if(step===2) form.append(...Object.values(cards));
    if(step===3) {
      const helper=div('risk-assessment-help');
      const unresolved=screenIssues(projected).some(row=>row.scopeKey);
      if(unresolved) form.append(callout(div('',
        para(say('Pri porovnaní s rozsahom ostali otvorené odpovede „Nie“. Pred použitím prepojených odpovedí ich skontrolujte.',
          'Some “No” answers still need to be checked against the scope. Review them before relying on linked answers.')),
        jump(say('Vrátiť sa k signálom rizika','Return to risk indicators'),path(2),'textlink','back')),true));
      form.append(sharedPanel(s,cards,touch,projected),cards.a,cards.b,cards.c,
        h('h2',{class:'screen-subtitle'},say('Predpisy a skoršie posúdenia','Laws and earlier assessments')),
        cards.law,cards.prior,cards.extra,cards.previous,
        h('h2',{class:'screen-subtitle'},say('Celkové riziko pre ľudí','Overall risk to people')),helper,cards.high);
      const clear=button(phrase('Vymazať nadväzujúce odpovede k výnimke'),async()=>{
        if(!await confirmAction(phrase('Vymazať dve nadväzujúce odpovede?'), phrase('Zmažú sa aj ich odôvodnenia a podklady k čl. 35 ods. 10.'),phrase('Vymazať odpovede'))) return;
        for(const key of ['prior','extra']) {
          delete s.legal[key].reviewReason;
          Object.assign(s.legal[key],{answer:'',reason:'',source:''});
        }
        touch();ctx.render();
      },'subtle');
      cards.extra.after(clear);
      updateLaw=()=>{
        const applicable=s.legal.law.answer==='yes';
        clear.hidden=applicable || !['prior','extra'].some(key=>hasContent(s.legal[key]));
        cards.prior.hidden=cards.extra.hidden=!applicable && clear.hidden;
        renumber(cards);
        helper.replaceChildren(highHelp(s));
      };
    }
  }
  if(step===4) form.append(countryForm(s,touch,p));
  if(step===5) {
    const mismatch=screeningMismatch(projected);
    const view=adviceCard(projected,stages,{continueAction:p.screenOnly?continueAction(ctx):null});
    const warning=view.querySelector('.advice-warning');
    const review=div('decision-recheck',callout(say('Podklady sa zmenili. Skontrolujte aj pôvodné odôvodnenie a dátum.',
      'The underlying answers changed. Review the original reasons and the date.'),true),
      action(say('Potvrdiť po kontrole','Confirm after review'),()=>{
        delete s.recheck;
        touch();
        document.querySelector('#screen-outcome').focus();
      },'soft','check'));
    let previous;
    updateDecision=()=>{
      review.hidden=!s.recheck || mismatch;
      if(previous===s.outcome) return;
      previous=s.outcome;
      const a=guidanceFor(projected);
      warning.hidden=!a.warning;
      warning.setAttribute('role','status');
      warning.querySelector('p').textContent=a.warning;
    };
    if(allNegative(s) && !mismatch) {
      const checked=choice(say('Potvrdzujem kontrolu všetkých deviatich odpovedí „Nie“ a ich dôvodov podľa opisu operácie.',
        'I compared all nine “No” answers with the description and checked the reasons.'),s.zeroReviewed===true,on=>{
          if(on) s.zeroReviewed=true;
          else delete s.zeroReviewed;
          touch();
        });
      checked.querySelector('input').dataset.zeroReview='';
      view.append(div('zero-review',para(s.operation,'prose'),checked,
        jump(say('Skontrolovať signály rizika','Review risk indicators'),path(2),'textlink','edit')));
    }
    form.append(view,h('h2',{class:'screen-subtitle'},say('Vlastné rozhodnutie','Your decision')),
      para(say('Potrebu DPIA posudzuje prevádzkovateľ a zodpovedá za záver. Povinnosť vyplýva z uplatniteľných pravidiel.',
        'The controller assesses the need for a DPIA and is accountable for the conclusion. Applicable rules determine the obligation.'),'hint'),
      input('outcome',phrase('Záver prevádzkovateľa'),{options:outcomeLabels}),warning,review,
      input('reason',phrase('Z čoho záver vyplýva?'),{rows:4,attrs:{placeholder:phrase('Zohľadnite kritériá, rozsah, príslušné zoznamy, výnimky aj neistoty.')}}),
      input('dpo',phrase('Čo odporučila zodpovedná osoba (DPO) alebo prečo rada chýba?'),{rows:3}),
      div('screen-pair',input('author',phrase('Kto záznam pripravil?'),{small:true}),input('date',phrase('Dátum záznamu'),day)),
      input('owner',phrase('Kto zodpovedá za rozhodnutie?'),{small:true}),
      input('review',phrase('Kedy alebo pri akej zmene potrebu DPIA znovu posúdite?'),{rows:2}));
    if(!p.screenOnly && (p.fields.F09.status==='na' || p.worksheets.k02.status==='na')) form.append(callout(
      div('',para(phrase('Skontrolujte aj skoršie vylúčenie v zázname.')),jump(phrase('Odborná otázka'),'fields/'+ctx.s.fields.find(f=>f.id==='F09').nodeId+'/F09'),jump(phrase('Odborná karta'),'worksheets/k02')),true));
  }
  const startView=target=>{
    if(!p.screening) touch();
    location.hash=path(target);
  };
  form.append(references(ctx),footer,
    div('screen-advance',step>1?jump(phrase('Späť'),path(step-1),'textlink','back'):jump(phrase('Uložiť a zavrieť'),'projects','textlink','folder'),
      action(step<5?phrase('Pokračovať'):phrase('Zobraziť výsledok'),()=>startView(step+1),'primary','arrow')));
  const aside=div('screen-rail',div('eyebrow',icon('shield'),phrase('Screening DPIA')),summary,rail,
    action(phrase('Pozrieť výsledok'),()=>startView(6),'soft','doc'),
    p.screenOnly ? para(phrase('Odpovede zostávajú v tomto prehliadači. Aj rozpracovaný záznam môžete kedykoľvek otvoriť.'),'hint') :
      jump(phrase('Späť k DPIA'),'guide/F09','textlink','back'));
  paint();
  return div('screen-layout',aside,form);
}
