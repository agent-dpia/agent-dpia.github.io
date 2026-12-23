import {markOrigin,previewSource,recordSource,catalogIncludes} from './universal-risks.js';
import {verificationFields} from './reuse-editor.js';
import {t} from './i18n.js';
import {riskStory} from './risk-story.js';
import {h, field, confirmAction, sourceDetails} from './ui.js';
import {action, choice, div, icon, jump, para, fold} from './components.js';
import {createControl, createRisk, LIMITS} from './model.js';
import {attachGuide, suggested, matchedControls} from './guide.js';
import {catalogName, recordTitle, severity, probability} from './catalog-names.js';
import {controlEnums, riskEnums, evidenceEnums} from './definitions.js';
import {estimate} from './assessment.js';
import {ratingTools,deviationPrompt,independencePanel} from './rating-tools.js';
import {trial} from './prompts.js';
import {recordGap} from './record-gap.js';
import {scenariosFor,safeguardsFor,rememberProposal,riskProposalSource} from './context-risks.js';

const say = (sk,en) => t.locale === 'en' ? en : sk;
const riskName = (r,i) => (i+1) + ' · ' + (recordTitle(r).trim() || say('Riziko bez názvu','Untitled risk'));
const band = (...items) => div('inline-band', ...items);
const pick = (label,value) => h('option',{value},label);
const limit = 5000; // Same bound as validateGuide in model.js.

// Each control writes the native property edited by the detailed register.
// Use the display label for an unchanged catalogue title across languages.
function editFields(row,change) {
  return (key,label,options,placeholder) => {
    const target = key==='title' && row.sourceId ? {
      get title() { return recordTitle(row); },
      set title(v) { row.title=v; }
    } : row;
    return field(label,target,key,change,{
      options, rows:2, small:['owner','title','deadline','date','horizon'].includes(key),
      attrs:{'data-key':key,placeholder}
    });
  };
}

function copyButton(row,key,source,caption,notify) {
  const button=action(caption,()=>{
    const value=source().trim();
    if (row[key].trim() || !value) return;
    const input=button.closest('.inline-record').querySelector('[data-key="'+(key==='reason'?'applicabilityReason':key)+'"]');
    input.value=row[key]=value;
    notify();
    input.focus();
  },'textlink','copy');
  const paint=()=>{ button.hidden=!!row[key].trim() || !source().trim(); };
  paint();
  return {button,paint};
}

function rating(ctx,r,stage,update) {
  const before=stage==='inherent', level=stage+'Level';
  const refresh=()=>{
    const result=estimate(r,stage);
    const {expected,gaps}=result;
    hint.textContent=gaps;
    hint.hidden=!gaps;
    deviation.refresh(result);
    tools.refresh();
    if(!before) shared.textContent=[
      r.method.trim() && say('Metóda','Method')+' · '+r.method,
      r.horizon.trim() && say('Obdobie','Period')+' · '+r.horizon
    ].filter(Boolean).join('\n');
    apply.hidden=!expected || expected==='unknown' || expected===r[level];
    apply.textContent=say('Použiť návrh stupnice','Use scale suggestion')+' · '+(riskEnums.inherentLevel[expected] || '');
    const selected=[r[stage+'Severity'] && severity[r[stage+'Severity']],r[stage+'Likelihood'] && probability[r[stage+'Likelihood']]];
    description.textContent=selected.filter(Boolean).join(' · ');
  };
  function change() {refresh();update();}
  const input=editFields(r,change);
  const hint=para('','hint'), description=para('','hint');
  const selected=input(level,say('Úroveň rizika','Risk level'),riskEnums.inherentLevel);
  const reason=input(stage+'Reason',say('Z čoho vychádzate alebo čo ešte chýba?','What supports this estimate or what is missing?'));
  const deviation=deviationPrompt(reason);
  const shared=before ? band(input('method',say('Metóda a verzia','Method and version')),
      input('horizon',say('Za aké obdobie?','Time period'),null,say('Napríklad prvý rok prevádzky','For example, the first year of operation'))) :
    para('','shared-reference hint');
  const tools=ratingTools(ctx,r,shared,change);
  tools.view.addEventListener('sync-period',refresh);
  const apply=action('',()=>{
    const {expected}=estimate(r,stage);
    if (!expected || expected==='unknown') return;
    const selector=selected.querySelector('select');
    selector.value=r[level]=expected;
    selector.focus();
    change();
  },'soft');
  const basis = {
    '':say('Vyberte podklad','Select a basis'),
    projected:say('Predpoklad po plánovaných zmenách','Projection after planned changes'),
    validated:say('Podložené zavedením a vykonanými skúškami','Based on implementation and completed tests')
  };
  const group=div('inline-rating',
    h('h4',{},before?say('Pred ďalšími opatreniami','Before further safeguards'):say('Po opatreniach','After safeguards')),
    band(input(stage+'Severity',say('Závažnosť ujmy','Severity of harm'),severity),
      input(stage+'Likelihood',say('Pravdepodobnosť','Likelihood'),probability)),
    description,band(selected,apply),deviation.view,
    !before && input('residualBasis',say('O čo sa odhad opiera?','What is the estimate based on?'),basis),
    reason,shared,tools.view,hint,
    !before && jump(say('Upraviť metódu a obdobie pre oba odhady','Edit the method and period for both estimates'),
      'risks/'+ctx.p.risks.indexOf(r)+'/method','textlink','edit'));
  refresh();
  return group;
}

function riskBody(ctx,r,update) {
  const {p}=ctx;
  const text=()=>p.fields.F43.text;
  const copy=copyButton(r,'cause',text,say('Prevziať opis z odpovede','Use the description from my answer'),change);
  copy.button.dataset.copyNarrative='F43';
  const d=r.sourceId ? p.dispositions[r.sourceId] : null;
  const reason=d && copyButton(d,'reason',()=>r.cause,say('Použiť opis ako dôvod','Use description as reason'),changeDisposition);
  function changeDisposition() {
    reason.paint();
    update();
  }
  function change() {
    copy.paint();
    reason?.paint();
    update();
  }
  const input=editFields(r,change);
  const applicability=d && fold(say('Týka sa nás táto situácia z katalógu?','Does this catalogue scenario apply?'),
    field(say('Týka sa nás?','Does it apply?'),d,'status',changeDisposition,{options:{
      '':say('Vyberte','Choose'),yes:say('Áno','Yes'),no:say('Nie','No'),uncertain:say('Preverujeme','Checking')
    },attrs:{'data-key':'applicability'}}),
    field(say('Prečo?','Why?'),d,'reason',changeDisposition,{rows:2,attrs:{'data-key':'applicabilityReason'}}),
    reason.button,para(say('Platí pre všetky riziká z tejto položky katalógu.','Applies to all risks based on this catalogue item.'),'hint'));
  const box=div('inline-fields',
    input('title',say('Názov rizika','Risk name'),null,say('Napríklad zámena objednávok','For example, an order mix-up')),
    input('cause',say('Čo sa môže stať a prečo?','What could happen and why?')),copy.button,
    input('harm',say('Komu a ako to môže uškodiť?','Who could be harmed and how?')),
    input('owner',say('Kto za riziko zodpovedá?','Who owns this risk?')),
    rating(ctx,r,'inherent',update),applicability);
  return {box,sync:copy.paint};
}

function controlBody(ctx,c,update) {
  const {p}=ctx, links=attachGuide(p).links;
  const linked=id=>links.some(l=>l.from===id && l.to===c.id);
  const related=div('inline-associated');
  const riskList=fold(say('Upraviť prepojenia s rizikami','Edit linked risks'),p.risks.map((r,i)=>{
    const line=choice(riskName(r,i),linked(r.id),yes=>{
      if (yes) {
        if (links.length>=limit) {
          line.querySelector('input').checked=false;
          return ctx.notice(say('Dosiahli ste limit prepojení.','Link limit reached.'));
        }
        if(!linked(r.id)) links.push({from:r.id,to:c.id});
      } else {
        const pos=links.findIndex(l=>l.from===r.id && l.to===c.id);
        if (pos>=0) links.splice(pos,1);
      }
      change();
    },'checkbox','risk-'+c.id,r.id);
    return line;
  }));
  function showLinks() {
    const names=p.risks.map((r,i)=>linked(r.id) && riskName(r,i)).filter(Boolean);
    related.textContent=names.length ? names.join(' · ') : say('Zatiaľ bez prepojenia na riziko.','No linked risk yet.');
  }

  const copy=copyButton(c,'description',()=>p.fields.F47.text,
    say('Prevziať opis z odpovede','Use the description from my answer'),change);
  copy.button.dataset.copyNarrative='F47';
  const source=recordSource(p,ctx.s,c,t.locale);
  const test=source && catalogIncludes(p,c.sourceId) && (source.universal?source.method:trial(c.sourceId));
  const method=test ? copyButton(c,'method',()=>test,
    say('Použiť návrh ako plán skúšky','Use suggestion as test plan'),change) : null;
  const input=editFields(c,change);
  const alert=para('','inline-warning');
  const results=div('inline-outcome',
    input('date',say('Dátum skúšky','Test date')),
    input('results',say('Čo skúška ukázala?','What happened during the test?')),
    input('evidence',say('Odkaz na záznam o skúške','Test record reference')));
  const repair=div('inline-outcome',
    input('remediation',say('Kto a dokedy chybu odstráni?','Who will fix this and by when?')),
    input('retest',say('Kedy a ako skúšku zopakujete?','When and how will you retest?')),
    jump(say('Prejsť na úlohy pre kolegov','Review team tasks'),'todo','textlink','person'));
  function paint() {
    showLinks();
    copy.paint();
    method?.paint();
    const done=!!c.validation && c.validation!=='notdone';
    results.hidden=!done && !c.date && !c.results && !c.evidence;
    repair.hidden=!['fail','unclear','outdated','unobservable'].includes(c.validation) && !c.remediation && !c.retest;
    alert.textContent=c.validation==='fail' ?
      say('Skúška zlyhala. Určte nápravu a prehodnoťte riziko.','Test failed. Plan the remedy and reassess the risk.') :
      c.validation==='pass' ?
      say('Overte zavedenie, výsledky a dôkazy. Samotná voľba úspechu účinnosť nedokladá.',
        'Check implementation, results and evidence. Selecting a pass alone does not demonstrate effectiveness.') :
      say('Účinnosť zostáva neoverená. Rozlišujte plán a skutočný výsledok.',
        'Effectiveness is unverified. Keep the plan and the actual outcome separate.');
  }
  function change(){paint();update();}
  const box=div('inline-fields',
    related,p.risks.length?riskList:null,
    input('title',say('Názov opatrenia','Safeguard name')),
    input('description',say('Ako ochrana zníži riziko?','How will this reduce the risk?')),copy.button,
    band(input('owner',say('Kto zodpovedá za zavedenie?','Who will implement it?')),input('deadline',say('Dokedy?','By when?'))),
    input('critical',say('Je opatrenie nevyhnutné pred spustením?','Is this essential before launch?'),controlEnums.critical),
    h('h4',{},say('Skúška účinnosti','Effectiveness test')),
    verificationFields(p,c,change),
    test && fold(say('Návrh skúšky z katalógu','Suggested catalogue test'),para(test),method.button),
    input('method',say('Ako ochranu vyskúšate?','How will you test the safeguard?')),
    input('criterion',say('Čo presne má skúška potvrdiť?','What must the test confirm?')),
    band(input('state',say('Zavedenie','Implementation'),controlEnums.state),
      input('validation',say('Výsledok skúšky','Test result'),controlEnums.validation)),
    alert,results,repair);
  const verifier=box.querySelector('[data-key="verifier"]');
  verifier.closest('.inline-band').after(independencePanel(box.querySelector('[data-key="owner"]'),verifier));
  if(p.evidence.length){
    box.append(fold(say('Pripojiť existujúce podklady','Link existing evidence'),p.evidence.map((e,i)=>{
      const attached=()=>links.findIndex(l=>l.from===c.id && l.to===e.id);
      const line=choice([e.code.trim() || say('Podklad ','Evidence ')+(i+1),e.content,
        evidenceEnums.status[e.status]].filter(Boolean).join(' · '),attached()>=0,on=>{
        const index=attached();
        if(on && index<0){
          if(links.length>=limit){
            line.querySelector('input').checked=false;
            return ctx.notice(say('Dosiahli ste limit prepojení.','Link limit reached.'));
          }
          links.push({from:c.id,to:e.id});
        }else if(!on && index>=0) links.splice(index,1);
        change();
      },'checkbox','proof-'+c.id,e.id);
      return line;
    })));
  }
  paint();
  return {box,sync:copy.paint};
}

function residualPanel(ctx,update) {
  const panel=fold(say('Aké riziko zostáva po opatreniach?', 'What risk remains after safeguards?'),
    para(say('Preverte rovnakú ujmu za rovnaké obdobie. Ak nemáte výsledky skúšok, ponechajte odhad otvorený alebo ho označte ako predpoklad.',
      'Assess the same harm over the same period. Without test results, keep the estimate open or mark it as a projection.'),'hint'));
  panel.id='inline-residual';
  const content=panel.querySelector('.fold-body');
  function addFields(r,i) {
    const scope=h('div');
    function refresh(){
      scope.hidden=r.residualBasis!=='validated' && !r.residualScope && !r.evidence;
    }
    const change=()=>{refresh();update(r);};
    const input=editFields(r,change);
    scope.append(input('residualScope',say('Čo pokrylo zavedenie a overenie a kde sú medzery?',
      'What did implementation and testing cover, and what are the gaps?')),
      field(say('Podklady k odhadu','Evidence for the estimate'),r,'evidence',change,
        {rows:2,attrs:{'data-key':'residualEvidence'}}));
    refresh();
    return div('inline-fields',rating(ctx,r,'residual',change),scope,
      input('legalHigh',say('Zostáva vysoké riziko pre práva a slobody ľudí?',
        'Does a high risk to people’s rights and freedoms remain?'),riskEnums.legalHigh),
      input('legalHighReason',say('Prečo a čo z toho vyplýva pre konzultáciu s úradom?',
        'Why, and what does that mean for consultation with the authority?')),
      jump(say('Celé hodnotenie rizika','Full risk assessment'),'risks/'+i,'textlink','edit'));
  }
  for(const [i,r] of ctx.p.risks.entries()) {
    const detail=fold(riskName(r,i));
    detail.dataset.index=i;
    const show=()=>{
      if (!detail.open) return;
      detail.removeEventListener('toggle',show);
      detail.querySelector('.fold-body').append(addFields(r,i));
    };
    detail.addEventListener('toggle',show);
    content.append(detail);
    if(ctx.p.risks.length===1) detail.open=true;
  }
  return panel;
}

function recordEditor(ctx,n,onUpdate,view) {
  const {p,s}=ctx, risks=n===11, type=risks?'risks':'controls', id=risks?'F43':'F47';
  const root=div('story-editor');
  root.dataset.section=id;
  const g=attachGuide(p);
  const items=p[type];
  const cards=div('inline-records');
  const section=h('h3');
  const info=para('','hint');
  const gap=para('','inline-gap');
  const source=h('select',{id:'inline-source'});
  const target=h('select',{id:'inline-target'});
  const tip=para('','hint');
  const examples=div('case-proposals');
  const chooseRisk=!risks && h('label',{class:'field'},h('span',{},say('Ktoré riziko chcete znížiť?','Which risk do you want to reduce?')),target);
  const add=action(risks?say('Pridať riziko','Add risk'):say('Pridať opatrenie','Add safeguard'),
    ()=>appendRecord(),'soft','add');
  add.id='inline-add';
  const builder=div('inline-builder',
    h('label',{class:'field'},h('span',{},risks?say('Vyberte situáciu alebo pridajte vlastnú','Choose a scenario or add your own'):
      say('Vyberte ochranu alebo pridajte vlastnú','Choose a safeguard or add your own')),source),tip,add);

  // Keep the existing catalogue picker independent. Viewing a proposal or
  // changing the selected risk never creates records, links or evidence.
  const selectedRisk=()=>p.risks.find(r=>r.id===target.value);
  function proposals() {
    if(risks) return scenariosFor(p,t.locale);
    const r=selectedRisk();
    const id=riskProposalSource(p,r);
    return safeguardsFor(p,r,matchedControls(s.risks.find(x=>x.id===id)),t.locale);
  }
  const itemFor=(item,draft)=>previewSource(p,s,item,t.locale,draft,risks?null:riskProposalSource(p,selectedRisk()));
  function proposalCard(draft) {
    const {id:code,reason,fields,added}=draft;
    const item=itemFor(s[type].find(x=>x.id===code),fields);
    const line=(label,text)=>div('case-line',h('strong',{},label),para(text));
    const sources=item.universal?null:div('case-links',jump(say('Katalóg','Catalogue')+' · '+code,ctx.sourceRoute(item.source),'textlink','guide'));
    if(sources && !risks) sources.append(jump(say('Skúška','Test')+' · '+item.testId,
      ctx.sourceRoute(item.source.split('#')[0]+'#'+item.testId.toLowerCase()),'textlink'));
    const body=div('case-body',para(reason,'hint'),
      risks ? [
        line(say('Čo sa môže stať','What could happen'),fields.cause),
        line(say('Ujma pre človeka','Harm to people'),fields.harm)
      ] : [
        line(say('Ako znížiť riziko','How to reduce the risk'),fields.description),
        line(say('Návrh skúšky','Proposed test'),fields.method),
        line(say('Kritérium úspechu','Success criterion'),fields.criterion)
      ],item.universal && sourceDetails(say('Prispôsobený príklad a zdroje','Adapted example and sources'),
        item.markdown,item.source.split('#')[0]),sources);
    if(!added) {
      if(!risks && draft.existing.length) {
        body.append(para(say('Podobné opatrenie už máte. Pred vytvorením ďalšieho preverte, či môžete pripojiť pôvodné.',
          'You already have a similar safeguard. Check whether you can link it before creating another one.'),'hint'),
          draft.existing.map(c=>action(say('Prepojiť existujúce','Link existing')+' · '+recordTitle(c),
            ()=>linkExisting(c,draft.from),'textlink','add')));
      }
      const use=action(risks?say('Pridať návrh rizika','Add risk draft'):
        say('Pridať opatrenie s plánom skúšky','Add safeguard and test plan'),()=>appendRecord(draft),'soft','add');
      use.dataset[risks?'useScenario':'useSafeguard']=code;
      body.append(use);
    }
    return h('details',{class:'case-proposal',[risks?'data-scenario':'data-safeguard']:code},
      h('summary',{},h('span',{},fields.title),added && h('small',{},say('V záznamoch','On record')),icon('down')),body);
  }
  let proposalStamp;
  function paintProposals() {
    const rows=proposals().filter(row=>s[type].some(item=>item.id===row.id));
    const stamp=JSON.stringify(rows.map(d=>[d.id,d.from,d.added,d.existing?.map(c=>[c.id,c.title])]));
    if(stamp===proposalStamp) return;
    proposalStamp=stamp;
    examples.replaceChildren();
    examples.hidden=!rows.length;
    if(!rows.length) return;
    const cards=rows.map(proposalCard);
    examples.append(h('strong',{},risks?say('Ktoré situácie sa vás môžu týkať?','Which scenarios might apply?'):
      say('Ako môžete znížiť vybrané riziko?','How could you reduce the selected risk?')),
      para(risks?say('Otvorte príklad a pridajte iba relevantné návrhy. Upravte opis a posúďte každé riziko samostatne.',
        'Open an example and add only relevant drafts. Edit the wording and assess each risk separately.'):
        say('Návrh sa prepojí s vybraným rizikom. Skontrolujte rozsah skúšky a skutočný výsledok zapíšte osobitne.',
          'Adding a draft links it to the selected risk. Check the test scope and record the actual outcome separately.'),'hint'),
      div('case-list',cards.slice(0,3)));
    if(cards.length>3) examples.append(h('details',{class:'case-more'},
      h('summary',{},say('Ďalšie návrhy','More suggestions')+' · '+(cards.length-3)),
      div('case-list',cards.slice(3))));
  }
  function update(record,sectionId=id) {
    onUpdate(sectionId,record);
    showProgress();
    paintProposals();
  }
  function showProgress(){
    section.textContent=(risks?say('Riziká pre ľudí','Risks to people'):say('Opatrenia a skúšky','Safeguards and tests'))+' · '+items.length;
    gap.textContent=items.length ? recordGap(p,id,t.locale) : '';
    gap.hidden=!gap.textContent;
  }
  function loadSources() {
    const riskId=risks?null:riskProposalSource(p,selectedRisk());
    const matched=risks?[...suggested(p).keys()]:matchedControls(s.risks.find(r=>r.id===riskId));
    source.replaceChildren(pick(risks?say('Vlastné riziko','Custom risk'):say('Vlastné opatrenie','Custom safeguard'),''));
    const matches=new Set(matched);
    const recommended=h('optgroup',{label:say('Návrhy pre vás','Suggestions for this case')});
    const other=h('optgroup',{label:say('Katalóg','Catalogue')});
    const display=item=>risks?catalogName(item.id,t,p):itemFor(item).title;
    for (const code of matches) {
      const item=s[type].find(x=>x.id===code);
      if(item)recommended.append(pick(display(item),code));
    }
    for (const item of s[type]) if (!matches.has(item.id)) other.append(pick(display(item),item.id));
    if(recommended.children.length) source.append(recommended);
    source.append(other);
    source.value='';
    preview();
    paintProposals();
  }
  function preview() {
    add.disabled=!risks && !target.value;
    const row=s[type].find(x=>x.id===source.value);
    const item=row && itemFor(row);
    const reason=item && (risks?suggested(p).get(item.id):item.method||trial(item.id));
    tip.replaceChildren();
    if(item) {
      tip.append(document.createTextNode(item.universal?item.title:catalogName(item.id,t,p)));
      if(reason) tip.append(para(reason));
      tip.append(item.universal?sourceDetails(say('Otvoriť zdroj','Open source'),item.markdown,item.source.split('#')[0]):jump(say('Otvoriť zdroj','Open source'),ctx.sourceRoute(item.source),'textlink','guide'));
    } else if (add.disabled) tip.textContent=say('Najprv vyberte riziko.','Choose a risk first.');
    tip.hidden=!tip.childNodes.length;
  }

  function recordCard(r,i,open) {
    const title=h('strong');
    const card=h('details',{class:'inline-record','data-index':i},
      h('summary',{},h('span',{class:'inline-order'},i+1),title,icon('down')));
    const drawTitle=()=>title.textContent=recordTitle(r).trim() || (risks?say('Nové riziko','New risk'):say('Nové opatrenie','New safeguard'));
    drawTitle();
    function changed(){drawTitle();update(r);}
    const show=()=>{
      if (!card.open) return;
      card.removeEventListener('toggle',show);
      const {box,sync}=risks?riskBody(ctx,r,changed):controlBody(ctx,r,changed);
      const route=type+'/'+i;
      const item=recordSource(p,s,r,t.locale);
      if(item?.universal)card.append(sourceDetails(say('Príklad a zdroje','Example and sources'),item.markdown,item.source.split('#')[0]));
      card.append(box,div('inline-actions',
        jump(say('Podrobný záznam','Detailed record'),route,'textlink','edit'),
        item && !item.universal && jump(say('Zdroj návrhu','Suggestion source'),
          ctx.sourceRoute(item.source),'textlink','guide'),
        action(say('Späť na súhrn','Back to summary'),view.back,'textlink','list'),
        action(say('Odstrániť','Remove'),()=>remove(r),'textlink')));
      card.addEventListener('sync-answer',sync);
    };
    card.addEventListener('toggle',show);
    if (open) {card.open=true;show();}
    return card;
  }
  function render(active) {
    cards.replaceChildren(...items.map((r,i)=>recordCard(r,i,r===active)));
    info.textContent=risks?
      say('Pridajte každú situáciu osobitne. Sem zapísané riziká sú aj v dokumente a v prehľade pre vedenie.',
        'Add each scenario separately. These risk records also appear in the assessment and decision brief.'):
      say('Priraďte ochranu a naplánujte skúšku. Jedno opatrenie môžete prepojiť s viacerými rizikami.',
        'Link a safeguard and plan the test. A single safeguard can address several risks.');
    showProgress();
  }
  async function remove(r) {
    const ids=risks?'riskIds':'controlIds';
    if (p.system?.actions.some(a=>a.details?.[ids]?.includes(r.id))) {
      ctx.notice(say('Najprv odpojte záznam od úkonu v kroku 2.','Unlink this record from the action in step 2 first.'));
      return;
    }
    const ok=await confirmAction(say('Odstrániť záznam?','Remove this record?'),
      say('Odstránia sa aj jeho prepojenia. Samostatné podklady ostanú.','Its links will also be removed. Separate evidence records will remain.'),
      say('Odstrániť','Remove'));
    if(!ok || !items.includes(r)) return;
    if (risks && g.links.some(l=>l.from===r.id && p.controls.some(c=>c.id===l.to))) view.unlink();
    items.splice(items.indexOf(r),1);
    g.links=g.links.filter(l=>l.from!==r.id && l.to!==r.id);
    update();
    render(items[0]);
    source.focus();
  }
  function linkExisting(control,owner) {
    if(owner!==selectedRisk()?.id || !items.includes(control)) return;
    if(g.links.some(l=>l.from===owner && l.to===control.id)) return;
    if(g.links.length>=limit) return ctx.notice(say('Dosiahli ste limit prepojení.','Link limit reached.'));
    g.links.push({from:owner,to:control.id});
    update(control);
    render(control);
    cards.querySelector('.inline-record[open]>summary')?.focus();
  }
  function appendRecord(draft) {
    if (items.length>=LIMITS.records || (!risks && g.links.length>=limit))
      return ctx.notice(say('Dosiahli ste limit záznamov alebo prepojení.','Record or link limit reached.'));
    if (!risks && !p.risks.some(r=>r.id===target.value)) return;
    if (draft && !proposals().some(d=>d.id===draft.id && d.from===draft.from && !d.added)) return;
    const code=draft?.id||source.value;
    const row=risks?createRisk(code):createControl(code);
    if(draft) {
      if(!rememberProposal(p,draft,t.locale)) return ctx.notice(say(
        'História návrhov je plná. Pridajte záznam vlastnými slovami.',
        'Draft history is full. Add the record in your own words.'));
      Object.assign(row,draft.fields);
    }
    markOrigin(p,row,draft?.fields,risks?null:riskProposalSource(p,selectedRisk()));
    if(!draft && code)row.title=recordSource(p,s,row,t.locale)?.title||catalogName(code,t,p);
    if (!risks) g.links.push({from:target.value,to:row.id});
    items.push(row);
    source.value='';
    preview();
    update(row);
    render(row);
    const added=cards.lastElementChild;
    if(draft && risks) added.querySelector('[data-key="applicability"]')?.closest('details')?.setAttribute('open','');
    added.querySelector('[data-key="title"]').focus({preventScroll:true});
    added.scrollIntoView({block:'start'});
  }
  root.append(section,info);
  if (!risks && !p.risks.length) {
    root.append(jump(say('Pridať riziko v kroku 11','Add a risk in step 11'),'simple/11','link-button soft','back'));
  } else {
    if (!risks) {
      if(p.risks.length>1) target.append(pick(say('Vyberte riziko','Choose a risk'),''));
      p.risks.forEach((r,i)=>target.append(pick(riskName(r,i),r.id)));
      if(view.risk) target.value=view.risk.id;
      target.addEventListener('change',()=>{loadSources();view.select(target.value);});
    }
    source.addEventListener('change',preview);
    loadSources();
    if(chooseRisk) root.append(chooseRisk);
    root.append(examples,builder);
  }
  root.append(cards,gap);
  if(!risks && p.risks.length) root.append(residualPanel(ctx,r=>update(r,'F47')));
  render(view.active);
  return root;
}

// The compact section is a read-only projection of the case. Its actions
// switch one editor in place, so there is never a second copy of any input.
function storyView(p,data,open,selectRisk) {
  const {risk,controls,unlinked,uncovered,scenarios}=data;
  const btn=(name,label,control,glyph='edit')=>{
    const button=action(label,()=>open(name,control),'textlink',glyph);
    button.dataset.story=name;
    return button;
  };
  const title=c=>recordTitle(c).trim() || say('Opatrenie ','Safeguard ')+(p.controls.indexOf(c)+1);
  const proof=files=>files.map(e=>jump((e.code || say('Podklad ','Evidence ')+(p.evidence.indexOf(e)+1))+
    ' · '+evidenceEnums.status[e.status],'evidence/'+p.evidence.indexOf(e),'textlink','doc'));
  const detail=(name,...parts)=>{
    const text=parts.filter(s=>s?.trim()).join(' · ');
    return text?div('story-line',h('strong',{},name),h('span',{},text)):null;
  };
  const work=div('story-coverage');
  if(unlinked.length) work.append(jump(say('Opatrenia bez väzby na riziko','Unlinked safeguards')+' · '+unlinked.length,
    'controls','textlink','alert'));
  if(data.otherFailures?.length) work.append(jump(say('Ďalšie neúspešné skúšky','Other failed tests')+' · '+data.otherFailures.length,
    'simple/review','textlink','alert'));
  work.append(jump(say('Na posúdenie v katalógu rizík','Catalogue scenarios to review')+' · '+scenarios.length,'risks','textlink','list'));
  if(!risk) return [work];
  const headed=(heading,...actions)=>div('story-head',h('strong',{},heading),...actions);
  const switcher=h('select',{'aria-label':say('Zobraziť riziko','Show risk'),'data-story':'select'},
    p.risks.map((r,i)=>pick(riskName(r,i)+(uncovered.includes(r)?say(' · chýba opatrenie',' · no safeguard') : ''),r.id)));
  switcher.value=risk.id;
  switcher.addEventListener('change',()=>selectRisk(switcher.value));
  const source=div('story-source',
    headed(say('Ujma a ochrana ľudí','Harm and safeguards'),btn('add-risk',say('Ďalšie riziko','Another risk'),null,'add')),
    p.risks.length>1 ? switcher : h('h3',{},recordTitle(risk).trim()||say('Nové riziko','New risk')),
    para(risk.harm.trim() || say('Opíšte, komu a ako môže vzniknúť ujma.','Describe who could be harmed and how.')),
    detail(say('Zodpovedá','Risk owner'),risk.owner),
    headed(say('Pred opatreniami','Before safeguards')+' · '+data.inherent.value,btn('risk',say('Upraviť riziko','Edit risk'))),
    data.inherent.pending && para(data.inherent.message,'story-alert'),
    proof(data.evidence));
  const tests=controls.map(({control:c,evidence,warnings,plan,shared})=>{
    const failed=c.validation==='fail', pending=!c.validation || c.validation==='notdone';
    const result=failed?say('Skúška zlyhala','Test failed'):pending?say('Bez výsledku skúšky','No test result yet'):
      controlEnums.validation[c.validation];
    const problem=c.validation!=='pass' || warnings.length;
    return div('story-test'+(failed?' is-failed':problem?' is-pending':''),
      headed(title(c),btn('control',say('Opatrenie a skúška','Safeguard and test'),c)),
      shared && para(say('Zmeny sa prejavia pri všetkých prepojených rizikách.',
        'Changes apply to all linked risks.'),'hint'),
      para([c.critical==='yes' && say('Kritické opatrenie','Critical safeguard'),controlEnums.state[c.state],result]
        .filter(Boolean).join(' · '),'story-state'),
      detail(say('Zavedenie','Implementation'),c.owner,c.deadline),
      detail(say('Plán skúšky','Test plan'),c.verifier,plan.due),
      detail(say('Výsledok','Result'),c.date,c.results),detail(say('Podklad','Evidence'),c.evidence),proof(evidence),
      detail(say('Náprava','Remedy'),c.remediation),detail(say('Ďalšia skúška','Retest'),c.retest),
      failed && (!c.remediation.trim() || !c.retest.trim()) ?
        para(say('Doplňte nápravu a opakovanú skúšku.','Record the remedy and retest.'),'story-alert'):null,
      warnings.filter(f=>f.source!=='action' && !['pending','failed'].includes(f.kind)).slice(0,1)
        .map(f=>para(f.message,'story-alert')));
  });
  const protection=div('story-protection',
    ...tests,!controls.length && para(say('Zatiaľ chýba prepojené opatrenie.','No safeguard linked yet.'),'story-alert'),
    div('story-actions',btn('add-control',say('Nové opatrenie','New safeguard'),null,'add'),
      p.controls.length>controls.length && btn('link',say('Priradiť existujúce','Link an existing safeguard'),null,'list')));
  const result=div('story-result',headed(say('Po opatreniach','After safeguards'),btn('residual',say('Posúdiť riziko','Assess remaining risk'))),
    para(data.residual),
    data.concerns.filter(f=>f.source==='action' || f.route==='todo' || f.path.endsWith('.excluded'))
      .map(f=>jump(f.message,f.route,'textlink','alert')));
  return [source,protection,result,work];
}

export function inlineRisk(ctx,n,onUpdate) {
  const {p}=ctx;
  let activeRisk=p.risks[0], mode=n;
  const summary=h('section',{class:'risk-story',tabindex:'-1','aria-label':say('Riziko, ochrana a výsledky','Risk, safeguards and results')});
  const editor=div('story-slot');
  const label=h('span');
  const records=fold(label,editor);
  records.classList.add('story-forms');
  const root=div('inline-risk',summary,records);
  const story=()=>riskStory(p,activeRisk?.id);
  function paint() {
    if(!p.risks.includes(activeRisk)) activeRisk=p.risks[0];
    summary.replaceChildren(...storyView(p,story(),open,select));
    summary.classList.toggle('has-risk',!!activeRisk);
    label.textContent=mode===11?say('Záznamy rizík','Risk records')+' · '+p.risks.length:
      say('Záznamy opatrení a skúšok','Safeguard and test records')+' · '+p.controls.length;
  }
  function focus(target) {
    if(!target) return;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
  function back(){
    if(activeRisk) records.open=false;
    focus(summary);
  }
  function select(id){
    activeRisk=p.risks.find(r=>r.id===id) || p.risks[0];
    mount(mode,mode===11?activeRisk:story().controls[0]?.control,true);
    paint();
    records.open=false;
    summary.querySelector('select')?.focus({preventScroll:true});
  }
  function changed(id,record){
    if(p.risks.includes(record)) activeRisk=record;
    else if(record && p.controls.includes(record)){
      const users=p.guide.links.filter(l=>l.to===record.id).map(l=>l.from);
      if(!users.includes(activeRisk?.id)) activeRisk=p.risks.find(r=>users.includes(r.id)) || activeRisk;
    }
    if(onUpdate) onUpdate(id);
    else ctx.changed();
    paint();
  }
  function mount(step,active,explicit=false){
    mode=step;
    records.open=true;
    const id=step===11?'F43':'F47';
    if(p.fields[id].status==='na'){
      editor.replaceChildren(jump(say('Najprv preverte dôvod vylúčenia','Review the exclusion first'),
        'guide/'+id+'/exclude','textlink','edit'));
      return;
    }
    const panel=recordEditor(ctx,step,changed,{
      active,back, risk:explicit?activeRisk:null,
      unlink:()=>{if(p.fields.F47.status==='answered') p.fields.F47.status='working';},
      select:id=>{if(id){activeRisk=p.risks.find(r=>r.id===id);paint();}}
    });
    editor.replaceChildren(panel);
    if(step!==n) editor.prepend(para(step===11?
      say('Tu môžete doplniť riziko. Pri pokračovaní posudzujete opatrenia.',
        'Edit the risk here. Continuing will review the safeguards.'):
      say('Tu môžete doplniť opatrenia a výsledky. Pri pokračovaní posudzujete pôvodné riziko.',
        'Edit safeguards and results here. Continuing will review the original risk.'),'hint'));
    if(step!==n) editor.append(action(n===11?say('Späť na hodnotenie rizika','Back to risk assessment'):
      say('Späť na opatrenia a skúšky','Back to safeguards and tests'),()=>{
        mount(n,n===11?activeRisk:story().controls[0]?.control,true);
        paint();back();
      },'textlink','back'));
    label.textContent=step===11?say('Záznamy rizík','Risk records')+' · '+p.risks.length:
      say('Záznamy opatrení a skúšok','Safeguard and test records')+' · '+p.controls.length;
  }
  function open(part,c){
    if(part==='risk' || part==='add-risk'){
      mount(11,part==='risk'?activeRisk:null);
      focus(editor.querySelector(part==='risk'?'.inline-record[open] > summary':'#inline-source'));
      return;
    }
    mount(12,c,true);
    if(p.fields.F47.status==='na'){
      focus(editor.querySelector('a'));return;
    }
    if(part==='residual'){
      const panel=editor.querySelector('#inline-residual');
      if(!panel) return;
      const item=panel.querySelector('[data-index="'+p.risks.indexOf(activeRisk)+'"]');
      panel.open=item.open=true;
      focus(item.querySelector('summary'));
    }else if(part==='link'){
      const owner=activeRisk;
      const available=p.controls.filter(row=>!p.guide.links.some(l=>l.from===owner.id && l.to===row.id));
      const select=h('select',{},pick(say('Vyberte opatrenie','Select a safeguard'),''),
        available.map(row=>pick((p.controls.indexOf(row)+1)+' · '+recordTitle(row),row.id)));
      const add=action(say('Prepojiť s rizikom','Link to risk'),()=>{
        const record=available.find(row=>row.id===select.value);
        if(!record || !p.controls.includes(record) || !p.risks.includes(owner) || owner!==activeRisk) return;
        const links=p.guide.links;
        if(links.length>=limit) return ctx.notice(say('Dosiahli ste limit prepojení.','Link limit reached.'));
        if(!links.some(l=>l.from===owner.id && l.to===record.id)){
          links.push({from:owner.id,to:record.id});
          changed('F47',record);
        }
        open('control',record);
      },'primary');
      add.disabled=true;
      select.addEventListener('change',()=>{add.disabled=!select.value;});
      editor.replaceChildren(div('inline-builder story-link',h('label',{class:'field'},h('span',{},riskName(owner,p.risks.indexOf(owner))),select),
        add,action(say('Zrušiť','Cancel'),()=>{mount(n,n===11?owner:null,true);back();},'soft')));
      focus(select);
    }else focus(editor.querySelector(part==='control'?'.inline-record[open] > summary':'#inline-source'));
  }
  paint();
  const initial=n===12 && !activeRisk && p.fields.F43.status!=='na'?11:n;
  mount(initial,initial===11?activeRisk:story().controls[0]?.control || p.controls[0]);
  records.open=initial===11?!p.risks.length:!p.controls.length;
  queueMicrotask(()=>{
    const step=root.closest('.simple-step');
    step?.querySelector('#simple-text')?.addEventListener('input',()=>{
      for(const card of editor.querySelectorAll('.inline-record')) card.dispatchEvent(new Event('sync-answer'));
    });
    // The F49 shortcut expects the native control editor. Restore it before
    // the shortcut runs, even if a risk is being edited on the same screen.
    if(n===12) step?.addEventListener('click',event=>{
      if(event.target.closest('.reuse-plan-edit')){
        if(mode!==12 || editor.querySelector('.story-link')) mount(12,null);
        records.open=true;
      }
    },true);
  });
  return root;
}
