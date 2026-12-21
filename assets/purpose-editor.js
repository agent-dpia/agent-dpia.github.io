import {t} from './i18n.js';
import {h,field,button,confirmAction} from './ui.js';
import {action,div,fold,jump,para,callout} from './components.js';
import {basisChoices,freshPurpose,interestKeys,purposeGaps,purposeLimit} from './purposes.js';

const msg=(key,text,args)=>t('purposes.ui.'+key,text,args);
const basisTips={
  a:'Ako človek udeľuje súhlas a ako ho môže rovnako ľahko odvolať? Ako preukážete, že mal slobodnú voľbu?',
  b:'Ktorú zmluvu s dotknutou osobou alebo jej žiadosť pred uzavretím zmluvy riešite? Vysvetlite, prečo je spracúvanie na tento účel nevyhnutné.',
  c:'Ktorá konkrétna povinnosť sa vzťahuje na prevádzkovateľa? V podklade uveďte presné ustanovenie.',
  d:'Koho životne dôležité záujmy chránite a prečo je na to spracúvanie nevyhnutné?',
  e:'Ktorú úlohu vo verejnom záujme alebo verejnú právomoc vykonávate? Uveďte predpis a podmienky jej výkonu.',
  f:'Pri plnení úloh orgánu verejnej moci overte obmedzenie podľa čl. 6 ods. 1 GDPR. Doplňte všetky tri kroky.',
  unknown:'Čo potrebujete zistiť a kto to overí? Kým nevyberiete právny základ, účel zostane otvorený.',
  other:'Opíšte svoju situáciu a overte, pod ktorý základ podľa článku 6 patrí. Vlastný opis zostane otvorený.'
};

function interestEditor(edit) {
  return div('purpose-interest',
    h('h4',{},msg('test','Oprávnený záujem v troch krokoch')),
    edit('interest','1. Aký konkrétny záujem sledujete a koho je to záujem?',
      'Uveďte, prečo je reálny a oprávnený.'),
    edit('necessity','2. Prečo je spracúvanie nevyhnutné?',
      'Dalo by sa to dosiahnuť aj šetrnejšie alebo s menším rozsahom údajov?'),
    edit('balance','3. Ako ste záujem vyvážili s právami ľudí?',
      'Čo ľudia očakávajú, aká ujma im hrozí, ako ich chránite a ako môžu namietať? Čo zavážilo pri rozhodovaní?'));
}

function sources() {
  const part=(title,anchor,file='01-dpia-sablona')=>jump(title,'library/dpia-agenticka-ai%2F'+file+'.md/'+anchor,'textlink','guide');
  return fold(msg('sources','Z čoho vychádzajú otázky k účelom?'),
    para(msg('method','Formulár zjednodušuje otázky pôvodnej metodiky. V podkladoch nájdete úplné podmienky a odkazy na zdroje.'),'hint'),
    div('purpose-sources',
      part(msg('purposeSource','Konkrétne účely'),'f14'),
      part(msg('basisSource','Právny základ podľa účelu'),'f25'),
      part(msg('interestSource','Oprávnený záujem'),'f26'),
      part(msg('tableSource','Podmienky zákonnosti a ďalšie použitie'),'k03','09-firemny-postup-a-prilohy')));
}

export function purposeEditor(p,refresh,fieldId) {
  const intro = fieldId==='F14';
  const review = fieldId==='F26';
  const rows = div('purpose-list');
  const message = h('div',{role:'status'});
  const selected = ()=>(p.purposes || []).filter(row=>!review || row.basis==='f');
  const add=action(msg('add','Pridať účel'),()=>insert(freshPurpose()),'soft','add');
  const copy=button(msg('copy','Prevziať úvodný opis'),()=>{
    const source=p.guide?.purpose;
    if (!source?.result.trim()) {
      message.replaceChildren(callout(msg('missingIntro','Najprv opíšte úlohu systému v úvode alebo pridajte nový účel.'),true));
      return;
    }
    const values={name:source.result, data:source.data, people:source.people, why:source.why};
    const existing=p.purposes?.find(row=>Object.entries(values).every(([k,v])=>row[k]===v));
    if (existing) {
      focusRow(existing);
      message.replaceChildren(para(msg('exists','Tento opis už v zozname je. Otvorili sme príslušný účel.'),'hint'));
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
    refresh();
    render(row);
    focusRow(row);
  }
  function card(row,index,expanded) {
    const number=msg('number','Účel {n}',{n:index+1});
    const title=h('strong',{});
    const status=h('small',{});
    const body=div('purpose-body');
    const panel=fold(div('purpose-heading',title,status),body);
    panel.classList.add('purpose-card');
    panel.dataset.purposeId=row.id;
    panel.open=expanded;
    const sync=()=>{
      title.textContent=number+(row.name.trim()?' · '+row.name.trim():'');
      const pending=purposeGaps({purposes:[row]},intro?'F14':review?'F26':undefined).length>0;
      const stage=pending ? msg('pending','Na doplnenie') :
        intro ? msg('descriptionEntered','Opis vyplnený') : msg('entered','Polia vyplnené');
      status.textContent=[row.basis && basisChoices()[row.basis],stage].filter(Boolean).join(' · ');
      status.className=pending?'purpose-pending':'purpose-entered';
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
        field(msg('law','Z ktorého právneho predpisu to vyplýva?'),row,'source',update,
          {rows:2,attrs:{'data-purpose-field':'source',
            placeholder:msg('provision','Uveďte presné ustanovenie, zdroj, dátum a súvisiaci dôkaz.')}}) :
        edit('source','Z akého podkladu vychádzate?',
          'Dokument alebo odkaz na dôkaz, verzia a dátum.'),
      edit('result','K akému záveru ste dospeli alebo čo ešte treba overiť?',
        'Uveďte výsledok a prípadnú otvorenú otázku pre osobu, ktorá o veci rozhodne.')
    ];
    if (review) {
      body.append(interestEditor(edit),...resultFields(),jump(msg('changeBasis','Upraviť účel a právny základ'),'guide/F25'));
      sync();
      return panel;
    }
    const description=div('purpose-description',
      edit('name','Čo chcete dosiahnuť?','Napríklad vybaviť reklamáciu.',true),
      edit('people','Pre koho je výsledok určený?','Napríklad pre zákazníka alebo pracovníka podpory.',true),
      edit('data','Ktoré údaje použijete?','Napríklad číslo objednávky a opis vady.'),
      edit('why','Načo potrebujete práve tieto údaje?','Čo by bez nich nebolo možné a ako overíte prínos?'));
    if (intro) body.append(description,para(msg('later','Právny základ a zodpovednosť za účel môžete doplniť v téme o právach ľudí.'),'hint'));
    else {
      const details=fold(msg('description','Opis účelu a údaje'),description);
      details.open=purposeGaps({purposes:[row]},'F14').length>0;
      const legal=div('purpose-legal');
      const draft={basis:row.basis};
      const basis=field(msg('choose','Právny základ pre tento účel'),draft,'basis',async()=>{
        if (row.basis===draft.basis) return;
        const dependent=['reason','conditions','source','result',...interestKeys];
        const changing=!!row.basis && row.basis!=='unknown' && row.basis!=='other';
        if (changing && dependent.some(k=>row[k].trim())) {
          const yes=await confirmAction(msg('changeTitle','Zmeniť právny základ?'),
            msg('changeNote','Pri tomto účele sa odstráni pôvodné odôvodnenie, podmienky, podklad, záver aj prípadný test oprávneného záujmu. Ostatné účely ostanú zachované.'),
            msg('changeAction','Zmeniť a odstrániť pôvodné údaje'));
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
        if (!row.basis && ![row.reason,row.conditions,row.source,row.result].some(Boolean)) return;
        if (row.basis) legal.append(para(msg('tip.'+row.basis,basisTips[row.basis]),'purpose-tip'));
        legal.append(edit('reason','Prečo sa zvolený základ hodí na tento účel?',
          'Opíšte okolnosti a splnenie podmienok alebo čo ešte potrebujete overiť.'));
        if (row.basis==='f') legal.append(interestEditor(edit));
        legal.append(edit('conditions','Ktoré ďalšie podmienky sa uplatnia?',
          'Preverte súhlas, citlivé údaje, údaje o odsúdeniach a ďalšie použitie. Ak sa vás netýkajú, vysvetlite prečo.'),
          ...resultFields());
      }
      drawBasis();
      body.append(details,
        edit('phase','Pri akej činnosti a v ktorej fáze?','Napríklad triedenie podnetov počas testovania.',true),
        edit('role','Kto je prevádzkovateľom a aká je vaša rola?','Uveďte organizáciu a jej úlohu pri tomto spracúvaní.'),
        edit('owner','Kto zodpovedá za tento účel?','Napríklad vedúca zákazníckej podpory.',true),
        basis,legal);
    }
    const linked=p.system?.actions.some(item=>item.details?.purposeIds?.includes(row.id));
    if (linked) body.append(callout(div('',
      para(msg('linked','Účel je prepojený s úkonom systému. Pred odstránením najprv zrušte prepojenie pri úkone.')),
      jump(msg('actions','Prejsť na úkony systému'),'guide/F19'))));
    else body.append(button(msg('remove','Odstrániť účel'),async()=>{
      if (!await confirmAction(msg('removeTitle','Odstrániť tento účel?'),
        msg('removeNote','{item} sa odstráni aj s právnym základom a posúdením zo všetkých častí dokumentu.',{item:number}),
        msg('removeNow','Odstrániť'))) return;
      p.purposes=p.purposes.filter(item=>item!==row);
      if (!p.purposes.length) delete p.purposes;
      refresh();
      render();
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
    if (add.disabled) message.append(para(msg('limit','Zoznam dosiahol maximálny počet účelov.'),'hint'));
    const active=expand || visible.find(row=>purposeGaps({purposes:[row]},intro?'F14':review?'F26':undefined).length) || visible[0];
    for (const [i,row] of (p.purposes || []).entries()) {
      if (review && row.basis!=='f') continue;
      rows.append(card(row,i,row===active));
    }
  }

  if (review && !selected().length) return div('purpose-editor',para(
    msg('noInterest','Ak chcete vyplniť test pre konkrétny účel, zvoľte pri ňom oprávnený záujem. Inak môžete uviesť vlastnú odpoveď nižšie.'),'hint'),
    jump(msg('back','Prejsť k právnym základom'),'guide/F25'));
  render();
  return div('purpose-editor',
    h('h3',{},review?msg('testTitle','Posúdenie pre každý účel'):msg('heading','Jednotlivé účely')),
    para(intro?msg('intro','Vybavenie reklamácie a dohodnutie splátok môžu byť dva rôzne účely. Pridajte každý zvlášť, aby ste ho mohli prepojiť s úkonmi systému.') :
      review?msg('review','Upravujete rovnaké odpovede ako pri právnom základe. Každý účel má vlastné posúdenie.') :
        msg('help','Pre každý účel zvoľte základ a doložte jeho podmienky. Ak sa podmienky medzi fázami líšia, pridajte samostatný riadok. Údaje sa prenesú aj do odbornej karty.'),'hint'),
    rows, message, review?null:div('actions',add, intro || p.guide?.purpose.result.trim()?copy:null),
    sources());
}
