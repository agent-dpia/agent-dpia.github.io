import {employmentConsent,consentNote,registerPanel} from './scope.js';
import {needsLaw} from './assessment.js';
import {phrase, bindLabels, t} from './i18n.js';
import {h,field,button,confirmAction} from './ui.js';
import {action,div,fold,jump,para,callout} from './components.js';
import {basisChoices,freshPurpose,interestKeys,purposeGapGroups,purposeGaps,purposeLimit} from './purposes.js';

const msg=(key,text,args)=>t('purposes.ui.'+key,text,args);
const say=(sk,en)=>t.locale==='en'?en:sk;
let basisTips;
bindLabels(() => {
  basisTips={
    a:phrase('Ako človek udeľuje súhlas a ako ho môže rovnako ľahko odvolať? Ako preukážete, že mal slobodnú voľbu?'),
    b:phrase('Ktorú zmluvu s dotknutou osobou alebo jej žiadosť pred uzavretím zmluvy riešite? Vysvetlite, prečo je spracúvanie na tento účel nevyhnutné.'),
    c:phrase('Ktorá konkrétna povinnosť sa vzťahuje na prevádzkovateľa? V podklade uveďte presné ustanovenie.'),
    d:phrase('Koho životne dôležité záujmy chránite a prečo je na to spracúvanie nevyhnutné?'),
    e:phrase('Ktorú úlohu vo verejnom záujme alebo verejnú právomoc vykonávate? Uveďte predpis a podmienky jej výkonu.'),
    f:phrase('Pri plnení úloh orgánu verejnej moci overte obmedzenie podľa čl. 6 ods. 1 GDPR. Doplňte všetky tri kroky.'),
    unknown:phrase('Čo potrebujete zistiť a kto to overí? Kým nevyberiete právny základ, účel zostane otvorený.'),
    other:phrase('Opíšte svoju situáciu a overte, pod ktorý základ podľa článku 6 patrí. Vlastný opis zostane otvorený.')
  };
});

function interestEditor(edit) {
  return div('purpose-interest',
    h('h4',{},msg('test',phrase('Oprávnený záujem v troch krokoch'))),
    para(say('Ak máte hotové posúdenie, v podklade uveďte dokument a verziu, v účele jeho rozsah a vo výsledku záver. Pri troch krokoch stačia presné odkazy na príslušné časti dokumentu.',
      'For an existing assessment, identify the document and version in the evidence, its scope in the purpose and the outcome in the result. For the three steps, you can reference the exact sections of that document.'),'hint'),
    edit('interest',phrase('1. Aký konkrétny záujem sledujete a koho je to záujem?'),
      phrase('Uveďte, prečo je reálny a oprávnený.')),
    edit('necessity',phrase('2. Prečo je spracúvanie nevyhnutné?'),
      phrase('Dalo by sa to dosiahnuť aj šetrnejšie alebo s menším rozsahom údajov?')),
    edit('balance',phrase('3. Ako ste záujem vyvážili s právami ľudí?'),
      phrase('Čo ľudia očakávajú, aká ujma im hrozí, ako ich chránite a ako môžu namietať? Čo zavážilo pri rozhodovaní?')));
}

function sources() {
  const part=(title,anchor,file='01-dpia-sablona')=>jump(title,'library/dpia-agenticka-ai%2F'+file+'.md/'+anchor,'textlink','guide');
  return fold(msg('sources',phrase('Z čoho vychádzajú otázky k účelom?')),
    para(msg('method',phrase('Formulár zjednodušuje otázky pôvodnej metodiky. V podkladoch nájdete úplné podmienky a odkazy na zdroje.')),'hint'),
    div('purpose-sources',
      part(msg('purposeSource',phrase('Konkrétne účely')),'f14'),
      part(msg('basisSource',phrase('Právny základ podľa účelu')),'f25'),
      part(msg('interestSource',phrase('Oprávnený záujem')),'f26'),
      part(msg('tableSource',phrase('Podmienky zákonnosti a ďalšie použitie')),'k03','09-firemny-postup-a-prilohy')));
}

// Collect the same gaps as the guide, including fields inside collapsed cards.
// The list is local to this screen and is rebuilt when a purpose is edited.
export function purposeReview(p,form,lawPanel) {
  const title=h('span',{});
  const list=div('purpose-groups');
  const panel=fold(title,
    para(say('Vyberte položku a prejdite priamo na jej pole. Ak čakáte na podklady, zvoľte „Zatiaľ neviem“.',
      'Select an item to go to its field. If you are waiting for information, choose “I don’t know yet”.'),'hint'),list);
  panel.classList.add('purpose-review');
  let highlighted=new Set();
  const focus=control=>{
    for (let parent=control.closest('details');parent;parent=parent.parentElement.closest('details')) parent.open=true;
    control.focus({preventScroll:true});
    control.scrollIntoView({block:'center'});
  };
  function update() {
    const groups=purposeGapGroups(p,'F25');
    const law=needsLaw(p.fields.F25.choices) ?
      [...lawPanel.querySelectorAll('textarea')].filter(input=>!input.value.trim()) : [];
    const count=groups.reduce((n,g)=>n+g.fields.length,law.length);
    panel.hidden=!count;
    title.textContent=say('Čo ešte doplniť alebo overiť','Items to complete or check')+' · '+count;
    if (!count) panel.open=false;
    const marked=new Set();
    const group=(item,items,name='')=>{
      const links=div('purpose-links');
      for (const {control,label} of items) {
        marked.add(control);
        links.append(h('button',{type:'button','aria-label':label+' · '+item,
          'aria-controls':control.id,onclick:()=>focus(control)},label));
      }
      return div('purpose-group',h('strong',{},name ? item+' · '+name : item),links);
    };
    const sections=[];
    if (panel.open) {
      const cards=new Map([...form.querySelectorAll('.purpose-card')].map(card=>[card.dataset.purposeId,card]));
      for (const {id,item,fields} of groups) {
        const card=cards.get(id);
        const name=card.querySelector('[data-purpose-field="name"]').value.trim();
        sections.push(group(item,fields.map(({key,label})=>({
          control:card.querySelector('[data-purpose-field="'+key+'"]'),label
        })),name));
      }
      if (law.length) sections.push(group(say('Právny predpis v ďalších poznámkach','Legislation in additional notes'),
        law.map(control=>({control,label:control.labels[0].querySelector('span').textContent}))));
    }
    list.replaceChildren(...sections);
    for (const control of highlighted) if (!marked.has(control)) control.removeAttribute('aria-invalid');
    for (const control of marked) if (!highlighted.has(control)) control.setAttribute('aria-invalid','true');
    highlighted=marked;
  }
  panel.addEventListener('toggle',update);
  function reveal() {
    if (panel.hidden) return false;
    panel.open=true;
    update();
    const summary=panel.querySelector('summary');
    summary.focus({preventScroll:true});
    summary.scrollIntoView({block:'start'});
    return true;
  }
  return {panel,update,reveal};
}

export function purposeEditor(p,refresh,fieldId) {
  const intro = fieldId==='F14';
  const review = fieldId==='F26';
  const rows = div('purpose-list');
  const message = h('div',{role:'status'});
  const selected = ()=>(p.purposes || []).filter(row=>!review || row.basis==='f');
  const add=action(msg('add',phrase('Pridať účel')),()=>insert(freshPurpose()),'soft','add');
  const copy=button(msg('copy',phrase('Prevziať úvodný opis')),()=>{
    const source=p.guide?.purpose;
    if (!source?.result.trim()) {
      message.replaceChildren(callout(msg('missingIntro',phrase('Najprv opíšte úlohu systému v úvode alebo pridajte nový účel.')),true));
      return;
    }
    const values={name:source.result, data:source.data, people:source.people, why:source.why};
    const existing=p.purposes?.find(row=>Object.entries(values).every(([k,v])=>row[k]===v));
    if (existing) {
      focusRow(existing);
      message.replaceChildren(para(msg('exists',phrase('Tento opis už v zozname je. Otvorili sme príslušný účel.')),'hint'));
      return;
    }
    insert({...freshPurpose(),...values});
  },'textlink');

  function focusRow(row) {
    const panel=rows.querySelector('[data-purpose-id="'+row.id+'"]');
    if (!panel) return;
    panel.open=true;
    const control=panel.querySelector('[data-purpose-field="name"]');
    const parent=control.closest('details');
    if (parent) parent.open=true;
    control.focus();
  }
  function insert(row) {
    if ((p.purposes?.length || 0)>=purposeLimit) return;
    (p.purposes ??= []).push(row);
    render(row);
    refresh();
    focusRow(row);
  }
  function card(row,index,expanded) {
    const number=msg('number',phrase('Účel {n}'),{n:index+1});
    const title=h('strong',{});
    const status=h('small',{});
    const body=div('purpose-body');
    const panel=fold(div('purpose-heading',title,status),body);
    panel.classList.add('purpose-card');
    panel.dataset.purposeId=row.id;
    panel.open=expanded;
    const sync=()=>{
      title.textContent=number+(row.name.trim()?' · '+row.name.trim():'');
      const pending=purposeGaps({purposes:[row]},fieldId).length>0;
      const interestPending=fieldId==='F25' && purposeGaps({purposes:[row]},'F26').length>0;
      const stage=pending ? msg('pending',phrase('Na doplnenie')) :
        interestPending ? say('Oprávnený záujem ešte treba overiť','Legitimate interests still need review') :
        intro ? msg('descriptionEntered',phrase('Opis vyplnený')) : msg('entered',phrase('Polia vyplnené'));
      status.textContent=[row.basis && basisChoices()[row.basis],stage].filter(Boolean).join(' · ');
      status.className=pending||interestPending?'purpose-pending':'purpose-entered';
    };
    const update=()=>{
      message.replaceChildren();
      sync();
      refresh();
    };
    const edit=(key,label,placeholder,small=false)=>field(
      msg('question.'+key,label),row,key,update,
      {small,rows:2,attrs:{'data-purpose-field':key,placeholder:msg('placeholder.'+key,placeholder),autocomplete:'off'}});
    const resultFields=()=>[
      ['c','e'].includes(row.basis) ?
        field(msg('law',phrase('Z ktorého právneho predpisu to vyplýva?')),row,'source',update,
          {rows:2,attrs:{'data-purpose-field':'source',
            placeholder:msg('provision',phrase('Uveďte presné ustanovenie, zdroj, dátum a súvisiaci dôkaz.'))}}) :
        edit('source',phrase('Z akého podkladu vychádzate?'),
          phrase('Dokument alebo odkaz na dôkaz, verzia a dátum.')),
      edit('result',phrase('K akému záveru ste dospeli alebo čo ešte treba overiť?'),
        phrase('Uveďte výsledok a prípadnú otvorenú otázku pre osobu, ktorá o veci rozhodne.'))
    ];
    if (review) {
      body.append(interestEditor(edit),...resultFields(),jump(msg('changeBasis',phrase('Upraviť účel a právny základ')),'guide/F25'));
      sync();
      return panel;
    }
    const description=div('purpose-description',
      edit('name',phrase('Čo chcete dosiahnuť?'),phrase('Napríklad vybaviť reklamáciu.'),true),
      edit('people',phrase('Pre koho je výsledok určený?'),phrase('Napríklad pre zákazníka alebo pracovníka podpory.'),true),
      edit('data',phrase('Ktoré údaje použijete?'),phrase('Napríklad číslo objednávky a opis vady.')),
      edit('why',phrase('Načo potrebujete práve tieto údaje?'),phrase('Čo by bez nich nebolo možné a ako overíte prínos?')));
    if (intro) body.append(description,para(msg('later',phrase('Právny základ a zodpovednosť za účel môžete doplniť v téme o právach ľudí.')),'hint'));
    else {
      const details=fold(msg('description',phrase('Opis účelu a údaje')),description);
      details.open=purposeGaps({purposes:[row]},'F14').length>0;
      const legal=div('purpose-legal');
      const draft={basis:row.basis};
      const basis=field(msg('choose',phrase('Právny základ pre tento účel')),draft,'basis',async()=>{
        if (row.basis===draft.basis) return;
        const dependent=['reason','conditions','source','result',...interestKeys];
        const changing=!!row.basis && row.basis!=='unknown' && row.basis!=='other';
        if (changing && dependent.some(k=>row[k].trim())) {
          const yes=await confirmAction(msg('changeTitle',phrase('Zmeniť právny základ?')),
            msg('changeNote',phrase('Pri tomto účele sa odstráni pôvodné odôvodnenie, podmienky, podklad, záver aj prípadný test oprávneného záujmu. Ostatné účely ostanú zachované.')),
            msg('changeAction',phrase('Zmeniť a odstrániť pôvodné údaje')));
          if (!yes) {
            draft.basis=row.basis;
            basis.querySelector('select').value=row.basis;
            return;
          }
        }
        if (changing) for (const k of dependent) row[k]='';
        row.basis=draft.basis;
        drawBasis();
        update();
      },{options:basisChoices(),attrs:{'data-purpose-field':'basis'}});
      function drawBasis() {
        legal.replaceChildren();
        const deferred=!row.basis && ![row.reason,row.conditions,row.source,row.result].some(Boolean);
        if (row.basis) legal.append(para(msg('tip.'+row.basis,basisTips[row.basis]),'purpose-tip'));
        if(row.basis==='a' && employmentConsent(p,row))
          legal.append(callout(consentNote(t.locale),true),registerPanel(t.locale,['CONSENT']));
        if(row.basis==='f') legal.append(registerPanel(t.locale,['INTEREST','MODELS']));
        const fields=[edit('reason',phrase('Prečo sa zvolený základ hodí na tento účel?'),
          phrase('Opíšte okolnosti a splnenie podmienok alebo čo ešte potrebujete overiť.'))];
        if (row.basis==='f') fields.push(interestEditor(edit));
        fields.push(edit('conditions',phrase('Ktoré ďalšie podmienky sa uplatnia?'),
          phrase('Preverte súhlas, citlivé údaje, údaje o uznaní viny za trestné činy a priestupky a ďalšie použitie. Ak sa vás netýkajú, vysvetlite prečo.')),
          ...resultFields());
        if (deferred) legal.append(fold(say('Odôvodnenie, podmienky a podklady','Reasoning, conditions and evidence'),...fields));
        else legal.append(...fields);
      }
      drawBasis();
      body.append(details,
        edit('phase',phrase('Pri akej činnosti a v ktorej fáze?'),phrase('Napríklad triedenie podnetov počas testovania.'),true),
        edit('role',phrase('Kto je prevádzkovateľom a aká je vaša rola?'),phrase('Uveďte organizáciu a jej úlohu pri tomto spracúvaní.')),
        edit('owner',phrase('Kto zodpovedá za tento účel?'),phrase('Napríklad vedúca zákazníckej podpory.'),true),
        basis,legal);
    }
    const linked=p.system?.actions.some(item=>item.details?.purposeIds?.includes(row.id));
    if (linked) body.append(callout(div('',
      para(msg('linked',phrase('Účel je prepojený s úkonom systému. Pred odstránením najprv zrušte prepojenie pri úkone.'))),
      jump(msg('actions',phrase('Prejsť na úkony systému')),'guide/F19'))));
    else body.append(button(msg('remove',phrase('Odstrániť účel')),async()=>{
      if (!await confirmAction(msg('removeTitle',phrase('Odstrániť tento účel?')),
        msg('removeNote',phrase('{item} sa odstráni aj s právnym základom a posúdením zo všetkých častí dokumentu.'),{item:number}),
        msg('removeNow',phrase('Odstrániť')))) return;
      p.purposes=p.purposes.filter(item=>item!==row);
      if (!p.purposes.length) delete p.purposes;
      render();
      refresh();
      add.focus();
    },'subtle'));
    sync();
    return panel;
  }

  function render(expand) {
    const visible=selected();
    message.replaceChildren();
    rows.replaceChildren();
    add.disabled=copy.disabled=visible.length>=purposeLimit;
    if (add.disabled) message.append(para(msg('limit',phrase('Zoznam dosiahol maximálny počet účelov.')),'hint'));
    const active=expand || visible.find(row=>purposeGaps({purposes:[row]},fieldId).length) || visible[0];
    for (const [i,row] of (p.purposes || []).entries()) {
      if (review && row.basis!=='f') continue;
      rows.append(card(row,i,row===active));
    }
  }

  if (review && !selected().length) return div('purpose-editor',para(
    msg('noInterest',phrase('Ak chcete vyplniť test pre konkrétny účel, zvoľte pri ňom oprávnený záujem. Inak môžete uviesť vlastnú odpoveď nižšie.')),'hint'),
    jump(msg('back',phrase('Prejsť k právnym základom')),'guide/F25'));
  render();
  return div('purpose-editor',
    h('h3',{},review?msg('testTitle',phrase('Posúdenie pre každý účel')):msg('heading',phrase('Jednotlivé účely'))),
    para(intro?msg('intro',phrase('Vybavenie reklamácie a dohodnutie splátok môžu byť dva rôzne účely. Pridajte každý zvlášť, aby ste ho mohli prepojiť s úkonmi systému.')) :
      review?msg('review',phrase('Upravujete rovnaké odpovede ako pri právnom základe. Každý účel má vlastné posúdenie.')) :
        msg('help',phrase('Pre každý účel zvoľte základ a doložte jeho podmienky. Ak sa podmienky medzi fázami líšia, pridajte samostatný riadok. Údaje sa prenesú aj do odbornej karty.')),'hint'),
    rows, message, review?null:div('actions',add, intro || p.guide?.purpose.result.trim()?copy:null),
    sources());
}
