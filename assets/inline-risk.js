import {verificationFields} from './reuse-editor.js';
import {t} from './i18n.js';
import {h, field, confirmAction} from './ui.js';
import {action, choice, div, icon, jump, para, fold} from './components.js';
import {createControl, createRisk, LIMITS} from './model.js';
import {attachGuide, suggested, matchedControls} from './guide.js';
import {catalogName, recordTitle, severity, probability} from './catalog-names.js';
import {controlEnums, riskEnums} from './definitions.js';
import {estimate} from './assessment.js';
import {trial} from './prompts.js';
import {recordGap} from './record-gap.js';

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
    const input=button.closest('.inline-record').querySelector('[data-key="'+key+'"]');
    input.value=row[key]=value;
    notify();
    input.focus();
  },'textlink','copy');
  const paint=()=>{ button.hidden=!!row[key].trim() || !source().trim(); };
  paint();
  return {button,paint};
}

function rating(r,stage,update) {
  const before=stage==='inherent', level=stage+'Level';
  const refresh=()=>{
    const {expected,message}=estimate(r,stage);
    hint.textContent=message;
    hint.hidden=!message;
    apply.hidden=!expected || expected==='unknown' || expected===r[level];
    apply.textContent=say('Použiť návrh stupnice','Use scale suggestion')+' · '+(riskEnums.inherentLevel[expected] || '');
    const selected=[r[stage+'Severity'] && severity[r[stage+'Severity']],r[stage+'Likelihood'] && probability[r[stage+'Likelihood']]];
    description.textContent=selected.filter(Boolean).join(' · ');
  };
  function change() {refresh();update();}
  const input=editFields(r,change);
  const hint=para('','hint'), description=para('','hint');
  const selected=input(level,say('Úroveň rizika','Risk level'),riskEnums.inherentLevel);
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
    description,band(selected,apply),
    !before && input('residualBasis',say('O čo sa odhad opiera?','What is the estimate based on?'),basis),
    input(stage+'Reason',say('Z čoho vychádzate alebo čo ešte chýba?','What supports this estimate or what is missing?')),
    before && band(input('method',say('Metóda a verzia','Method and version')),
      input('horizon',say('Za aké obdobie?','Time period'))),
    hint);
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
    rating(r,'inherent',update),applicability);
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
  const method=c.sourceId ? copyButton(c,'method',()=>trial(c.sourceId),
    say('Použiť návrh ako plán skúšky','Use suggestion as test plan'),change) : null;
  const input=editFields(c,change);
  const alert=para('','inline-warning');
  const results=div('inline-outcome',
    input('date',say('Dátum skúšky','Test date')),
    input('results',say('Čo skúška ukázala?','What happened during the test?')),
    input('evidence',say('Odkaz na záznam o skúške','Test record reference')));
  const repair=div('inline-outcome',
    input('remediation',say('Kto a dokedy chybu odstráni?','Who will fix this and by when?')),
    input('retest',say('Kedy a ako skúšku zopakujete?','When and how will you retest?')));
  function paint() {
    showLinks();
    copy.paint();
    method?.paint();
    const done=!!c.validation && c.validation!=='notdone';
    results.hidden=!done && !c.date && !c.results && !c.evidence;
    repair.hidden=c.validation!=='fail' && !c.remediation && !c.retest;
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
    c.sourceId && fold(say('Návrh skúšky z katalógu','Suggested catalogue test'),para(trial(c.sourceId)),method.button),
    input('method',say('Ako ochranu vyskúšate?','How will you test the safeguard?')),
    input('criterion',say('Čo presne má skúška potvrdiť?','What must the test confirm?')),
    band(input('state',say('Zavedenie','Implementation'),controlEnums.state),
      input('validation',say('Výsledok skúšky','Test result'),controlEnums.validation)),
    alert,results,repair);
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
    const input=editFields(r,update);
    return div('inline-fields',rating(r,'residual',update),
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

export function inlineRisk(ctx,n,onUpdate) {
  const {p,s}=ctx, risks=n===11, type=risks?'risks':'controls', id=risks?'F43':'F47';
  const root=div('inline-risk');
  const g=attachGuide(p);
  const items=p[type];
  const cards=div('inline-records');
  const section=h('h3');
  const info=para('','hint');
  const gap=para('','inline-gap');
  const source=h('select',{id:'inline-source'});
  const target=h('select',{id:'inline-target'});
  const tip=para('','hint');
  const add=action(risks?say('Pridať riziko','Add risk'):say('Pridať opatrenie','Add safeguard'),
    appendRecord,'soft','add');
  add.id='inline-add';
  const builder=div('inline-builder',
    !risks && h('label',{class:'field'},h('span',{},say('Ktoré riziko chcete znížiť?','Which risk do you want to reduce?')),target),
    h('label',{class:'field'},h('span',{},risks?say('Vyberte situáciu alebo pridajte vlastnú','Choose a scenario or add your own'):
      say('Vyberte ochranu alebo pridajte vlastnú','Choose a safeguard or add your own')),source),tip,add);

  function update() {
    (onUpdate || ctx.changed)();
    showProgress();
  }
  function showProgress(){
    section.textContent=(risks?say('Riziká pre ľudí','Risks to people'):say('Opatrenia a skúšky','Safeguards and tests'))+' · '+items.length;
    gap.textContent=items.length ? recordGap(p,id,t.locale) : '';
    gap.hidden=!gap.textContent;
  }
  function loadSources() {
    const risk=p.risks.find(r=>r.id===target.value);
    const matched=risks?[...suggested(p).keys()]:matchedControls(s.risks.find(r=>r.id===risk?.sourceId));
    source.replaceChildren(pick(risks?say('Vlastné riziko','Custom risk'):say('Vlastné opatrenie','Custom safeguard'),''));
    const matches=new Set(matched);
    const recommended=h('optgroup',{label:say('Návrhy pre vás','Suggestions for this case')});
    const other=h('optgroup',{label:say('Katalóg','Catalogue')});
    for (const code of matches) if(s[type].some(x=>x.id===code)) recommended.append(pick(catalogName(code),code));
    for (const item of s[type]) if (!matches.has(item.id)) other.append(pick(catalogName(item.id),item.id));
    if(recommended.children.length) source.append(recommended);
    source.append(other);
    source.value='';
    preview();
  }
  function preview() {
    add.disabled=!risks && !target.value;
    const item=s[type].find(x=>x.id===source.value);
    const reason=item && (risks?suggested(p).get(item.id):trial(item.id));
    tip.replaceChildren();
    if(item) {
      tip.append(document.createTextNode(catalogName(item.id)));
      if(reason) tip.append(para(reason));
      tip.append(jump(say('Otvoriť zdroj','Open source'),ctx.sourceRoute(item.source),'textlink','guide'));
    } else if (add.disabled) tip.textContent=say('Najprv vyberte riziko.','Choose a risk first.');
    tip.hidden=!tip.childNodes.length;
  }

  function recordCard(r,i,open) {
    const title=h('strong');
    const card=h('details',{class:'inline-record','data-index':i},
      h('summary',{},h('span',{class:'inline-order'},i+1),title,icon('down')));
    const drawTitle=()=>title.textContent=recordTitle(r).trim() || (risks?say('Nové riziko','New risk'):say('Nové opatrenie','New safeguard'));
    drawTitle();
    function changed(){drawTitle();update();}
    const show=()=>{
      if (!card.open) return;
      card.removeEventListener('toggle',show);
      const {box,sync}=risks?riskBody(ctx,r,changed):controlBody(ctx,r,changed);
      const route=type+'/'+i;
      const item=s[type].find(x=>x.id===r.sourceId);
      card.append(box,div('inline-actions',
        jump(say('Podrobný záznam','Detailed record'),route,'textlink','edit'),
        item && jump(say('Zdroj návrhu','Suggestion source'),ctx.sourceRoute(item.source),'textlink','guide'),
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
    items.splice(items.indexOf(r),1);
    g.links=g.links.filter(l=>l.from!==r.id && l.to!==r.id);
    update();
    render(items[0]);
    source.focus();
  }
  function appendRecord() {
    if (items.length>=LIMITS.records || (!risks && g.links.length>=limit))
      return ctx.notice(say('Dosiahli ste limit záznamov alebo prepojení.','Record or link limit reached.'));
    if (!risks && !p.risks.some(r=>r.id===target.value)) return;
    const row=risks?createRisk(source.value):createControl(source.value);
    if (source.value) row.title=catalogName(source.value);
    if (!risks) g.links.push({from:target.value,to:row.id});
    items.push(row);
    source.value='';
    preview();
    update();
    render(row);
    const added=cards.lastElementChild;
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
      target.addEventListener('change',loadSources);
    }
    source.addEventListener('change',preview);
    loadSources();
    root.append(builder);
  }
  root.append(cards,gap);
  if(!risks && p.risks.length) root.append(residualPanel(ctx,update));
  render(items[0]);
  queueMicrotask(()=>{
    root.closest('.simple-step')?.querySelector('#simple-text')?.addEventListener('input',()=>{
      for(const card of cards.children) card.dispatchEvent(new Event('sync-answer'));
    });
  });
  return root;
}
