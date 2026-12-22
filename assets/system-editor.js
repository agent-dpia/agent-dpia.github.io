import {usesAI,mode} from './profile.js';
import {phrase, bindLabels, t} from './i18n.js';
import {freshSystem,actionLimit} from './project.js';
import {kindLabels,actionLabels,authorityLabels} from './system.js';
import {
  freshActionDetails, freshActionTest, choicesFor, detailGaps, links, linkedName,
  safeguardsByRisk, testGap, textLimit, testLimit, linkLimit
} from './action-details.js';
import {h,field,button,confirmAction} from './ui.js';
import {div,para,fold,choice,jump} from './components.js';

const say = (sk,en) => t.locale === 'en' ? en : sk;
const recordKey = {risks:'riskIds',controls:'controlIds',evidence:'evidenceIds'};

// An action reference never implies that the linked test was performed.
// Attaching a record is explicit, including in the single-action case.
export function actionLinks(p,type,record,onChange) {
  const rows = p.system?.actions;
  const key = recordKey[type];
  if (!rows?.length || !key) return null;
  const container = div('action-record-links');
  const hint = say(
    'Priraďte tento záznam ku konkrétnemu úkonu. Priebeh aj výsledok skúšky daného úkonu zaznamenáte osobitne.',
    'Link this record to a specific action. Record what you tested and the result for that action separately.');
  const heading = say('Ktorého úkonu sa týka tento záznam?', 'Which action does this record relate to?');
  const section = rows.length > 1 ? fold(heading,para(hint,'hint'),container) :
    div('sheet action-link-card',h('h3',{},heading),para(hint,'hint'),container);

  rows.forEach((row,i) => {
    const box=div('action-record-link');
    const route='guide/F19/tests/'+(i+1);
    const label=row.type ? actionLabels[row.type] : t('system.step',phrase('Úkon {n}'),{n:i+1});
    const caption = rows.length > 1 && row.type ? (i+1)+' · '+label : label;
    const context = row.details?.tool || row.description;
    const info = context && para(context.slice(0,120) + (context.length > 120 ? '…' : ''),'hint');
    const draw = () => {
      if (row.details?.[key].includes(record.id)) {
        const linked=jump(say('Skontrolovať väzby a skúšky','Review links and tests'),route,'textlink','arrow');
        box.replaceChildren(h('strong',{},say('Prepojené','Linked')+' · '+caption),linked);
        return linked;
      }
      if (row.details?.[key].length >= linkLimit) {
        box.replaceChildren(para(caption+' · '+say('Limit priradených záznamov je vyčerpaný.','Link limit reached.')),
          jump(say('Skontrolovať väzby','Review links'),route));
        return;
      }
      const link = button(say('Priradiť k úkonu · ','Link to ')+caption,()=>{
        row.details ??= freshActionDetails();
        if (!row.details[key].includes(record.id) && row.details[key].length < linkLimit) {
          row.details[key].push(record.id);
          onChange();
        }
        draw()?.focus();
      },'soft');
      box.replaceChildren(link);
      if (info) box.append(info);
    };
    draw();
    container.append(box);
  });
  return section;
}

function input(obj,key,label,update,opts={}) {
  const {attrs, ...rest} = opts;
  return field(label,obj,key,update,{rows:2,...rest,attrs:{maxlength:textLimit,'data-action-field':key,...attrs}});
}

// Build lists only for the open action. A user may have hundreds of records.
function section(title,tag,build) {
  const panel=fold(title);
  panel.dataset.actionPanel=tag;
  panel.addEventListener('toggle',()=>{
    if (panel.open) panel.querySelector('.fold-body').replaceChildren(build());
  });
  return panel;
}
let targets;
bindLabels(() => {
  targets = {
    purposeIds:[phrase('Na ktorý účel slúži tento úkon?'), phrase('Pridať alebo upraviť účely'),'guide/F14'],
    riskIds:[phrase('Čo môže ľuďom uškodiť?'), phrase('Otvoriť riziká'),'risks'],
    controlIds:[phrase('Čo ľudí chráni?'), phrase('Otvoriť opatrenia'),'controls'],
    evidenceIds:[phrase('Aké máte podklady?'), phrase('Otvoriť podklady'),'evidence']
  };
});

function linkPicker(p,d,key,commit,onLink=()=>{}) {
  const source = p[links[key][0]] || [], [title,label,path] = targets[key];
  const list=div('picklist'), error=para('','hint');
  error.setAttribute('role','alert');
  const lock=key==='controlIds' ? 'controlId' : key==='evidenceIds' ? 'evidenceId' : '';
  const related=key==='controlIds' ? safeguardsByRisk(p,d) : null;
  const suggested=div('picklist action-suggestions');
  for (const item of source) {
    const numbers=related?.get(item.id);
    const titleText=linkedName(p,key,item.id);
    const caption=numbers ? [titleText, h('small',{class:'action-match'},
      (numbers.length===1 ? say('Týka sa rizika ','Linked to risk ') :
        say('Týka sa rizík ','Linked to risks '))+numbers.join(', '))] : titleText;
    const checkbox=choice(caption,d[key].includes(item.id),checked=>{
      error.textContent='';
      const testIndex = lock ? d.tests.findIndex(test=>test[lock]===item.id) : -1;
      if (!checked && testIndex!==-1) {
        checkbox.querySelector('input').checked=true;
        error.textContent=t('action.unlinkFirst',phrase('Najprv odpojte tento záznam v skúške {n} nižšie.'),{n:testIndex+1});
        return;
      }
      if (checked && d[key].length>=linkLimit) {
        checkbox.querySelector('input').checked=false;
        error.textContent=t('action.linkLimit',phrase('K jednému úkonu sa dá priradiť najviac {n} položiek z tohto zoznamu.'),{n:linkLimit});
        return;
      }
      d[key]=checked ? [...d[key],item.id] : d[key].filter(id=>id!==item.id);
      commit();
      onLink();
    },'checkbox',key,item.id);
    (numbers ? suggested : list).append(checkbox);
  }
  return div('action-link-picker',h('h4',{},t('action.linkAsk.'+key,title)),
    related?.size ? [
      h('strong',{},say('Opatrenia k vybraným rizikám','Safeguards linked to the selected risks')),
      para(say('Zaškrtnite, ktoré z nich platia aj pri tomto úkone. Skúšku zaznamenáte osobitne.',
        'Select the ones that also apply to this action. Record the test separately.'),'hint'),
      suggested,
      list.childElementCount ? h('strong',{},say('Ďalšie opatrenia','Other safeguards')) : null
    ] : null,
    source.length ? (list.childElementCount ? list : null) :
      para(t('action.linkEmpty',phrase('Zatiaľ chýbajú záznamy. Môžete ich pripojiť aj neskôr.')),'hint'),
    error,jump(t('action.linkOpen.'+key,label),path,'textlink','arrow'));
}

function access(p,d,commit) {
  return div('', linkPicker(p,d,'purposeIds',commit),
    input(d,'people',t('action.people',phrase('Koho sa výsledok týka?')),commit,
      {small:true,attrs:{placeholder:t('action.peopleHint',phrase('Napríklad zákazníkov v omeškaní'))}}),
    input(d,'tool',t('action.tool',phrase('V ktorej aplikácii alebo službe úkon prebieha?')),commit,{small:true}),
    input(d,'permission',t('action.permission',phrase('Čo tam smie systém urobiť?')),commit,{options:choicesFor('permission')}),
    input(d,'scope',t('action.scope',phrase('Na ktoré záznamy smie siahnuť a kde je hranica?')),commit,
      {attrs:{placeholder:t('action.scopeHint',phrase('Napríklad iba otvorený prípad a suma do 300 € vrátane.'))}}),
    input(d,'enforcement',t('action.enforcement',phrase('Kto alebo čo toto obmedzenie vynucuje?')),commit,
      {attrs:{placeholder:t('action.enforcementHint',phrase('Ktorá služba overí oprávnenie a odmietne pokus mimo limitu?'))}}),
    para(t('action.secrets',phrase('Stačí opísať pravidlo, rolu a miesto kontroly. Heslá a prístupové kľúče sem nevkladajte.')),'hint'));
}

function oversight(d,commit) {
  const advice=para('','hint');
  const update=()=>{
    advice.textContent=d.timing==='after' ? t('action.after',phrase('Vysvetlite, čo sa stihne stať skôr, než človek zasiahne.')) :
      d.timing==='none' ? t('action.none',phrase('Uveďte dôvod, dôsledky a ako môže dotknutý človek požiadať o preskúmanie.')) :
      t('action.before',phrase('Má pracovník dosť času, podklady a právomoc výsledok zmeniť alebo odmietnuť?'));
  };
  update();
  return div('',
    input(d,'timing',t('action.timing',phrase('Kedy môže človek skutočne zasiahnuť?')),()=>{ update(); commit(); },
      {options:choicesFor('timing')}),advice,
    input(d,'operator',t('action.operator',phrase('Kto môže zasiahnuť a ako? Ak nikto, vysvetlite prečo.')),commit),
    input(d,'reversal',t('action.reversal',phrase('Dá sa úkon po vykonaní vrátiť späť?')),commit,{options:choicesFor('reversal')}),
    input(d,'remedy',t('action.remedy',phrase('Ako napravíte chybu a ktoré účinky už nezvrátite?')),commit));
}

function trialEditor(p,d,row,commit) {
  const cases=div('action-tests');
  const linksToReview=div('action-review-links');
  const counts=h('div',{class:'action-counts',role:'status','aria-atomic':'true'});
  const count=(label,n)=>h('span',{},label+' · ',h('b',{},n));
  const showCounts=()=>counts.replaceChildren(
    count(say('Priradené riziká','Linked risks'),d.riskIds.length),
    count(say('Priradené opatrenia','Linked safeguards'),d.controlIds.length),
    count(say('Záznamy skúšok','Test records'),d.tests.length));
  const controls=div('action-controls');
  function showControls() {
    // Keep the user's direct selections and test records intact when the
    // set of suggested safeguards changes.
    controls.replaceChildren(linkPicker(p,d,'controlIds',commit,draw));
  }
  const suggestions = row.type==='finance' ?
    [phrase('Suma na hranici limitu'),phrase('Suma nad limitom'),phrase('Zámena účtu'),phrase('Opakovaný zápis')] :
    row.type==='classify' ? [phrase('Nejednoznačný podnet'),phrase('Chybné zatriedenie'),phrase('Oprava pred použitím výsledku')] :
      [phrase('Povolený prípad'),phrase('Pokus prekročiť oprávnenie'),phrase('Zásah človeka'),phrase('Náprava po zastavení')];
  const names=h('datalist',{id:'cases-'+d.id},suggestions.map((text,i)=>
    h('option',{value:t('action.example.'+row.type+'.'+i,text)})));
  const add=button(t('action.addTest',phrase('Pridať skúšku')),()=>{
    if (d.tests.length>=testLimit) return;
    d.tests.push(freshActionTest());
    commit();
    draw();
    cases.lastElementChild.querySelector('input').focus();
  },'soft');
  function draw() {
    add.disabled=d.tests.length>=testLimit;
    showCounts();
    // A verified document can substantiate a failed test. Keep the two facts visible.
    linksToReview.replaceChildren();
    for (const id of d.controlIds) {
      const index=(p.controls || []).findIndex(c=>c.id===id);
      const control=p.controls[index];
      if (control?.validation!=='fail') continue;
      linksToReview.append(jump(
        say('Neúspešná skúška · ','Failed test · ')+linkedName(p,'controlIds',id),
        'controls/'+index+'/validation','index-link','alert'));
    }
    cases.replaceChildren(...d.tests.map((trial,i)=>{
      const result=para('','hint');
      const update=()=>{
        result.textContent=testGap(p,trial,t,d);
        result.hidden=!result.textContent;
      };
      const change=()=>{ update(); commit(); };
      update();
      const linked=(key,fieldKey,label)=>{
        const ids=d[key];
        if (!ids.length) return null;
        const values=ids.map(id=>[id,linkedName(p,key,id)]);
        return input(trial,fieldKey,label,change,{options:{
          '':t('action.selectFrom',phrase('Vyberte z priradených položiek')),...Object.fromEntries(values)}});
      };
      return h('fieldset',{class:'action-test'},
        h('legend',{},t('action.test',phrase('Skúška {n}'),{n:i+1})),
        input(trial,'name',t('action.testName',phrase('Čo konkrétne skúšate?')),change,{small:true,attrs:{list:names.id}}),
        linked('controlIds','controlId',t('action.testControl',phrase('Ktoré opatrenie skúšate?'))),
        input(trial,'expected',t('action.expected',phrase('Ako má systém zareagovať?')),change),
        input(trial,'status',t('action.status',phrase('V akom stave je skúška?')),change,{options:choicesFor('status')}),
        input(trial,'actual',t('action.actual',phrase('Čo sa skutočne stalo? Kedy, v akom rozsahu a s akými limitmi?')),change),
        linked('evidenceIds','evidenceId',t('action.testEvidence',phrase('Ktorý podklad dokladá výsledok?'))),result,
        button(t('action.removeTest',phrase('Odstrániť skúšku')),async()=>{
          if (Object.values(trial).some(Boolean) && !await confirmAction(t('action.removeTestTitle',phrase('Odstrániť skúšku?')),
              t('action.removeTestBody',phrase('Zmaže sa iba tento záznam skúšky pri úkone. Opatrenia a podklady ostanú uložené.')),
              t('action.deleteTest',phrase('Odstrániť')))) return;
          d.tests.splice(i,1);
          commit();
          draw();
          add.focus();
        },'subtle'));
    }));
  }
  showControls();
  draw();
  const tip=row.type==='finance' ?
    t('action.exampleFinance',phrase('Pri splátkach vyskúšajte osobitne sumu na hranici a nad ňou, zámenu účtu aj opakovaný zápis.')) :
    row.type==='classify' ? t('action.exampleScore',phrase('Skúste nejednoznačný podnet a opravte chybné zatriedenie ešte pred použitím výsledku.')) :
    t('action.exampleOther',phrase('Porovnajte bežný prípad s pokusom prekročiť oprávnenie. Overte aj účinok zásahu človeka.'));
  return div('action-assurance',
    counts,
    para(t('action.later',phrase('Vyberte záznamy k tomuto úkonu. Väzbu rizika na opatrenie určíte na karte rizika.')),'hint'),
    linkPicker(p,d,'riskIds',commit,()=>{showCounts(); showControls();}),controls,linkPicker(p,d,'evidenceIds',commit,draw),
    h('h4',{},t('action.tests',phrase('Ako ste overili účinok ochrany?'))),
    para(t('action.example',phrase('Príklad pre schválené skúšobné prostredie s fiktívnymi údajmi. '))+tip,'hint'),
    para(t('action.specific',phrase('Každý prípad zaznamenajte zvlášť. Pri podklade uveďte, čo presne preukazuje. Skúška pri úkone nemení hodnotenie opatrenia.')),'hint'),
    linksToReview,names,cases,add,
    input(d,'rationale',t('action.noTrial',phrase('Ak sa niektoré riziko, opatrenie alebo skúška úkonu netýka, vysvetlite prečo.')),commit));
}

function actionEditor(p,row,i,update,remove) {
  const d=row.details || freshActionDetails(), notice=para('','action-notice');
  const status=()=>{
    const gaps=detailGaps(p,row);
    notice.textContent=gaps[0] || '';
    notice.hidden=!gaps.length || !row.type || !row.authority || !row.description.trim();
  };
  const change=()=>{ status(); update(); };
  const commit=()=>{ row.details=d; change(); };
  const assurance=section(t('action.assurance',phrase('Riziká, ochrana a skúšky')),'tests',()=>trialEditor(p,d,row,commit));
  const typeChange=()=>{
    if (assurance.open) assurance.querySelector('.fold-body').replaceChildren(trialEditor(p,d,row,commit));
    change();
  };
  status();
  return h('fieldset',{class:'system-step'},
    h('legend',{},t('system.step',phrase('Úkon {n}'),{n:i+1})),
    field(t('system.action',phrase('Úkon')),row,'type',typeChange,{options:actionLabels,attrs:{'data-action-field':'type'}}),
    field(t('system.authority',phrase('Kto tento úkon schvaľuje?')),row,'authority',change,
      {options:authorityLabels,attrs:{'data-action-field':'authority'}}),
    field(t('system.description',phrase('Čo sa pre človeka zmení a kto môže zasiahnuť?')),row,'description',change,
      {rows:2,attrs:{'data-action-field':'description',placeholder:t('action.changeHint',phrase('Napríklad pri dlhu do 300 € systém sám založí splátkový kalendár.'))}}),
    section(t('action.access',phrase('Účel, ľudia a oprávnenia')),'access',()=>access(p,d,commit)),
    section(t('action.oversight',phrase('Zásah človeka a náprava')),'oversight',()=>oversight(d,commit)),
    assurance,notice,button(t('system.remove',phrase('Odstrániť úkon')),remove,'subtle'));
}

function sources(s) {
  const fields=['F13','F14','F19','F22','F33','F45','F47','F48'].map(id=>s?.fields?.find(f=>f.id===id)).filter(Boolean);
  const local=(path,anchor)=>'library/'+encodeURIComponent(path)+'/'+encodeURIComponent(anchor);
  return fold(t('action.sources',phrase('Metodika k úkonom a skúškam')),
    para(t('action.adaptation',phrase('Otázky a príklady sú pomôcky k uvedeným častiam metodiky. Rozsah skúšky prispôsobte úkonu a jeho rizikám.')),'hint'),
    div('action-sources',
      fields.map(f=>jump(f.id+' · '+f.title,local(...f.source.split('#')))),
      jump(t('action.correct',phrase('Správnosť výsledkov')),local('dpia-agenticka-ai/03-katalog-opatreni-a-testov.md','c04')),
      jump(t('action.human',phrase('Možnosť zasiahnuť pred účinkom')),local('dpia-agenticka-ai/03-katalog-opatreni-a-testov.md','c05')),
      jump(t('action.minimal',phrase('Rozsah oprávnení')),local('dpia-agenticka-ai/03-katalog-opatreni-a-testov.md','c08')),
      jump(t('action.outside',phrase('Kontrola mimo dosahu agenta')),local('dpia-agenticka-ai/03-katalog-opatreni-a-testov.md','c10')),
      jump(t('action.approvals',phrase('Schválenie významného úkonu')),local('dpia-agenticka-ai/03-katalog-opatreni-a-testov.md','c12')),
      jump(t('action.stop',phrase('Zastavenie a zostávajúce účinky')),local('dpia-agenticka-ai/03-katalog-opatreni-a-testov.md','c13'))));
}

export function systemEditor(p,refresh,s) {
  const system = p.system || freshSystem();
  const update = () => {
    if (system.kind || system.actions.length) p.system = system;
    else delete p.system;
    refresh();
  };
  const rows = div('system-actions');
  const add = button(t('system.additional',phrase('Pridať úkon')), () => {
    if (system.actions.length >= actionLimit) return;
    system.actions.push({type:'',authority:'',description:'',details:freshActionDetails()});
    update();
    draw();
    rows.lastElementChild.querySelector('select').focus();
  }, 'soft');
  function draw() {
    add.disabled = system.actions.length >= actionLimit;
    rows.replaceChildren(...system.actions.map((row,i) => actionEditor(p,row,i,update,async()=>{
      if (!await confirmAction(t('action.removeTitle',phrase('Odstrániť úkon?')),
          t('action.removeBody',phrase('Odstránia sa podrobnosti a skúšky tohto úkonu. Prepojené záznamy zostanú uložené.')),
          t('action.remove',phrase('Odstrániť')))) return;
      system.actions.splice(i,1);
      update();
      draw();
      add.focus();
    })));
  }
  draw();
  // Open the requested action directly when coming from a record or a review alert.
  const target=location.hash.match(/^#guide\/F19\/(access|oversight|tests)\/([1-9]\d*)$/);
  const panel=target && rows.children[Number(target[2])-1]?.querySelector('[data-action-panel="'+target[1]+'"]');
  if (panel) {
    panel.open=true;
    requestAnimationFrame(()=>{
      if (!panel.isConnected) return;
      panel.querySelector('summary').focus();
      panel.scrollIntoView({block:'start'});
    });
  }
  return div('guided-box system-editor',
    h('h3',{},t('system.facts',phrase('Aké úkony vykonáva systém?'))),
    !['legacy','agent'].includes(mode(p)) ? para(say('Pridajte len používané úkony. Uveďte, čo sa vykoná podľa pravidiel a kedy môže zasiahnuť človek.','Add only relevant actions. Identify rule-based actions and when someone can intervene.'),'hint') : para(t('system.help',phrase('Pridajte napríklad hodnotenie žiadosti alebo zmenu na účte. Odosielanie správ posúdite osobitne nižšie.')),'hint'),
    usesAI(p) ? field(t('system.type',phrase('Typ systému AI')),system,'kind', update,{options:mode(p)==='ai' ? Object.fromEntries(Object.entries(kindLabels).filter(([id])=>id!=='agent'||system.kind===id)) : kindLabels}) : system.kind?field(say('Skorší typ systému na kontrolu','Previous system type to review'),system,'kind',update,{options:{'':say('Odstrániť skorší typ','Remove previous type'),[system.kind]:kindLabels[system.kind]}}):null,
    rows,add,['legacy','agent'].includes(mode(p))?sources(s):null);
}
