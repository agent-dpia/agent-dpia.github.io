import {t,exportName,language} from './i18n.js';
import {h,button,field,md,download,confirmAction,modal} from './ui.js';
import {jump,action,div,para,head,icon,choice,fold,callout} from './components.js';
import {exportMarkdown,continueToDpia} from './model.js';
import {freshCountry,freshScreening,screenIssues,criteriaLabels,criteriaHints,
  legalLabels,legalHints,answerLabels,listLabels,outcomeLabels} from './screening.js';

const msg=(key,fallback,args)=>t('screen.'+key,fallback,args);
const stages=[
  ['Rozsah','Čo plánujete robiť?','Uveďte len informácie potrebné na posúdenie. Namiesto mien konkrétnych ľudí opíšte skupiny.'],
  ['Signály rizika','Čo to môže znamenať pre ľudí?','Pri každom z deviatich kritérií vyberte odpoveď a uveďte dôvod. Ak si nie ste istí, zvoľte „Preverujeme“.'],
  ['Pravidlá GDPR','Kedy prichádza DPIA do úvahy?','Posúďte jednotlivé prípady podľa článku 35. Aj pri zápornej odpovedi stručne vysvetlite dôvod.'],
  ['Národné zoznamy','Ktoré zoznamy ste preverili?','Pridajte každý príslušný štát alebo úrad. Jazyk aplikácie neurčuje, ktoré pravidlá sa vás týkajú.'],
  ['Záver','Ako ste sa rozhodli?','Zaznamenajte záver prevádzkovateľa a jeho dôvody. Ak na rozhodnutie chýbajú podklady, ponechajte ho otvorené.']
].map((row,i)=>row.map((v,j)=>msg('stage.'+(i+1)+'.'+j,v)));
const path=i=>'screening/'+i;
const hasContent=obj=>Object.values(obj).some(v=>v.trim());
const day={small:true,attrs:{type:'date',min:'0001-01-01',max:'9999-12-31'}};
const external=(label,href)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},label);
function references(ctx) {
  const f=ctx.s.fields.find(f=>f.id==='F09'), w=ctx.s.worksheets.find(w=>w.id==='k02');
  return fold(msg('sources','Prečo sa pýtame? Metodika a zdroje'),
    para(msg('sourceNote','Otázky a kontroly sú pomôcky autorov. Dva splnené znaky spravidla poukazujú na potrebu DPIA, ale aj jeden môže stačiť. Samotný počet neurčuje záver.')),
    div('screen-sources',
      jump('Potreba DPIA · F09',ctx.sourceRoute(f.source)),
      jump('Odborná karta · K02',ctx.sourceRoute(w.source)),
      external('GDPR · čl. 35','https://eur-lex.europa.eu/eli/reg/2016/679/oj/slk'),
      external('WP248 rev.01 · časť III.B.a','https://ec.europa.eu/newsroom/article29/items/611236/en/'),
      external('EDPB · Posúdenie vplyvu','https://www.edpb.europa.eu/sme/be-compliant/be-compliant_en')));
}
export function screenPanel(ctx) {
  const p=ctx.p, s=p.screening;
  const gaps=s ? screenIssues(p) : [];
  return div('guided-box screen-panel',
    h('h3',{},msg('panelTitle','Potreba DPIA')),
    para(s && s.outcome ? outcomeLabels[s.outcome] : msg('panelLead','Prejdite kritériá, pravidlá GDPR a zoznamy príslušných úradov. Záver môžete stiahnuť samostatne.')),
    s && gaps.length ? para(gaps[0].message,'hint') : null,
    div('actions',jump(s ? msg('panelResume','Upraviť screening') : msg('panelStart','Otvoriť screening'),path(gaps[0]?.step || 1),'link-button soft','list'),
    s ? jump(msg('panelReport','Výsledok screeningu'),path(6),'textlink','doc') : null));
}

function output(ctx) {
  const {p,s,guarded,flush,backup}=ctx;
  const errors=screenIssues(p);
  const items=stages.flatMap(([label],i)=>{
    const issues=errors.filter(x=>x.step===i+1);
    if (!issues.length) return [];
    return [fold(label+' · '+issues.length,
      h('ul',{},issues.map(x=>h('li',{},x.message))),jump('Upraviť krok',path(i+1),'textlink','edit'))];
  });
  const doc=()=>exportMarkdown(p,s,'screening');
  const convert=action(msg('continue','Pokračovať do úplnej DPIA'),guarded(async()=>{
    const ok=await modal(msg('continueTitle','Pokračovať v tomto zázname?'),
      div('',para(msg('continueHelp','Odpovede a samostatný výstup screeningu ostanú dostupné aj v úplnej DPIA. Otvorené body zostanú na preverenie.')),
        para(msg('continueBackup','Ak potrebujete aj samostatnú kópiu, najprv si uložte zálohu JSON.'),'hint')),
      done=>[button('Zrušiť',()=>done(false)),button('Pokračovať do DPIA',()=>done(true),'primary')]);
    if (!ok) return;
    await flush();
    continueToDpia(p);
    ctx.changed();
    location.hash='guide/F14';
  }),'primary','arrow');
  const view=div('doc-view screen-result',
    div('no-print',head(msg('result','Výsledok screeningu'),msg('resultHelp','Tento záznam vysvetľuje rozhodnutie o potrebe DPIA. Úplná DPIA má vlastný výstup.')),
      div('screen-verdict',div('',para(msg('recorded','Zaznamenaný záver'),'kicker'),
        h('h2',{},p.screening.outcome ? outcomeLabels[p.screening.outcome] : msg('noConclusion','Záver zatiaľ chýba'))),
        p.screenOnly?convert:jump(msg('return','Späť k DPIA'),'guide/F09','link-button primary','back')),
      errors.length ? div('screen-review',callout(msg('incomplete','Záznam je rozpracovaný. Môžete si ho stiahnuť aj s otvorenými bodmi.'),true),items) :
        callout(msg('ready','Polia sú vyplnené. Vecnú správnosť a podklady ešte skontrolujte.')),
      div('actions',jump('Upraviť odpovede',path(errors[0]?.step||1),'link-button','edit'),
        action('Tlačiť alebo uložiť PDF',guarded(async()=>{await flush();window.print()}),'soft','printer'),
        action('Stiahnuť Markdown',guarded(async()=>{await flush();download(doc(),exportName('screening','md'),'text/markdown;charset=utf-8')}),'soft','download'),
        action('Záloha JSON',guarded(backup),'soft','download')),
      para('Pred zdieľaním skontrolujte celý obsah. Záloha JSON obsahuje všetky údaje tohto záznamu vrátane prípadnej úplnej DPIA. Súbory nie sú šifrované.','hint')),
    h('article',{id:'print-document',class:'print-preview',lang:language.report},md(doc())));
  return view;
}

function question(group,key,i,row,changed) {
  const policy=group==='legal';
  const label=(policy?legalLabels:criteriaLabels)[key];
  const hint=(policy?legalHints:criteriaHints)[key];
  const prefix=group+'-'+key;
  const details=div('screen-answer');
  const reason=field(msg('reason','Prečo?'),row,'reason',changed,{id:prefix+'-reason',rows:2,
    attrs:{placeholder:'Uveďte konkrétnu okolnosť alebo čo ešte treba zistiť.'}});
  const source=field(msg('evidence','Podklad alebo odkaz'),row,'source',changed,{id:prefix+'-source',rows:2,
    attrs:{placeholder:'Napríklad názov dokumentu, jeho verzia a konkrétna časť.'}});
  const sourcePanel=h('details',{class:'screen-proof',open:!!row.source},h('summary',{},'Pridať podklad alebo odkaz'),source);
  details.append(reason,sourcePanel);
  const answers=div('screen-picks');
  function paint() {
    details.hidden=!hasContent(row);
    const required=policy && (['law','prior','previous'].includes(key) && row.answer==='yes' || key==='extra' && row.answer==='no');
    if(required) sourcePanel.open=true;
    sourcePanel.querySelector('summary').textContent=required?'Potrebný podklad alebo odkaz':'Podklad alebo odkaz, ak ho máte';
    source.querySelector('span').textContent='Zdroj a presné miesto v dokumente';
  }
  for(const [code,value] of Object.entries(answerLabels)) {
    if(code) answers.append(choice(value,code===row.answer,()=>{row.answer=code;paint();changed()},'radio',prefix,code));
  }
  paint();
  return h('fieldset',{class:'screen-item','data-question':prefix},
    h('legend',{},h('span',{class:'screen-number'},String(i+1).padStart(2,'0')),label),
    para(hint,'hint'),answers,details);
}

function countryForm(s,changed) {
  const rows=div('screen-countries');
  const add=action(msg('addCountry','Pridať štát alebo úrad'),()=>{
    if(s.countries.length>=30) return;
    s.countries.push(freshCountry());
    draw();
    changed();
    rows.lastElementChild.querySelector('input').focus();
  },'soft','add');
  function draw() {
    add.disabled=s.countries.length>=30;
    rows.replaceChildren(...s.countries.map((row,i)=>{
      const edit=(k,title,options={})=>field(title,row,k,changed,{id:'country-'+i+'-'+k,...options});
      return div('screen-country',div('title-row',h('h3',{},msg('countryNumber','Štát alebo úrad {n}',{n:i+1})),
        button('Odstrániť',async()=>{
          if(hasContent(row) && !await confirmAction('Odstrániť tento záznam?', 'Odstránia sa aj podklady a záver pre tento štát alebo úrad.','Odstrániť')) return;
          s.countries.splice(i,1);draw();changed();add.focus();
        },'subtle')),
        div('screen-pair',edit('country','Štát',{small:true}),edit('authority','Príslušný dozorný orgán',{small:true})),
        edit('scope','Na ktoré spracúvanie sa pravidlá vzťahujú?',{rows:2}),
        edit('required','Je spracúvanie na zozname, ktorý vyžaduje DPIA? (čl. 35 ods. 4)',{options:listLabels}),
        edit('excluded','Je na zozname spracúvaní, pri ktorých sa DPIA nevyžaduje? (čl. 35 ods. 5)',{options:listLabels}),
        edit('source','Presný zdroj a príslušný bod každého zoznamu',{rows:2}),
        edit('date','Dátum overenia',day),
        edit('reason','Čo ste zistili a prečo?',{rows:3}));
    }));
  }
  draw();
  return div('screen-register',callout(msg('countryHelp','Otvorte oficiálny zdroj príslušného úradu. Ak ho ešte nemáte, vyberte „Preverujeme“. Nezverejnený zoznam označte až po overení.')),
    rows,add);
}

export function screenView(ctx,id) {
  const {p,changed}=ctx;
  const step = /^[1-6]$/.test(id) ? Number(id) : p.screenStep || 1;
  const s=p.screening || freshScreening();
  if(p.screenOnly && p.screenStep!==step) {p.screenStep=step;changed()}
  if(step===6 && p.screening) return output(ctx);
  if(step===6) return div('narrow',screenPanel(ctx),jump('Späť k DPIA','guide/F09'));
  const [label,title,lead]=stages[step-1];
  const summary=div('screen-progress');
  const rail=h('nav',{class:'screen-nav','aria-label':'Kroky screeningu'});
  const markers=stages.map(([name],i)=>{
    const badge=h('span',{class:'screen-dot'},i+1);
    const link=jump([badge,name],path(i+1),'screen-step');
    if(i+1===step) link.setAttribute('aria-current','step');
    rail.append(link);
    return badge;
  });
  const form=div('screen-body',para(msg('position','Krok {i} z 5 · {label}',{i:step,label}),'kicker'),h('h1',{},title),para(lead,'lead'));
  const footer=div('screen-feedback');
  let updateLaw=()=>{};
  const projected=p.screening?p:{...p,screening:s};
  function paint() {
    updateLaw();
    const gaps=screenIssues(projected);
    const pending=new Set(gaps.map(x=>x.step));
    markers.forEach((marker,i)=>{
      marker.classList.toggle('filled',!pending.has(i+1));
      marker.replaceChildren(pending.has(i+1)?String(i+1):icon('checked'));
      marker.setAttribute('aria-label',pending.has(i+1)?'Na doplnenie':'Vyplnené');
    });
    summary.replaceChildren(h('strong',{},msg('progress','Vyplnené kroky · {n} z 5',{n:5-pending.size})),
      h('progress',{value:5-pending.size,max:5,'aria-label':'Vyplnené kroky'}));
    const local=gaps.filter(x=>x.step===step);
    footer.replaceChildren(local.length ? callout(local[0].message+' Môžete pokračovať a doplniť neskôr.',true) :
      callout('V tomto kroku ste vyplnili všetky požadované polia.'));
  }
  function touch() {
    p.screening=s;
    if(p.fields.F09.status!=='na') p.fields.F09.status=screenIssues(p).length?'working':'answered';
    paint();
    changed();
  }
  const input=(key,title,options={})=>field(title,s,key,touch,{id:'screen-'+key,...options});
  if(step===1) {
    form.append(input('controller','Kto je prevádzkovateľom?',{small:true,attrs:{placeholder:'Organizácia, ktorá určuje účel a spôsob spracúvania'}}),
      input('operation','Ako budete používať osobné údaje?',{rows:4,attrs:{placeholder:'Opíšte účel, činnosť systému, ľudí, ich údaje a následky pre nich.'}}),
      input('sector','V akej oblasti a za akých podmienok?',{rows:2,attrs:{placeholder:'Napríklad dodávka elektriny domácnostiam a vybavovanie reklamácií.'}}),
      fold('Ako môže vyzerať opis?',para('Dodávateľ energie triedi e-maily zákazníkov a navrhuje odpovede. Pracovník odosiela správy. Pri dlhu do 300 € však systém sám zapisuje splátkový kalendár.'),
        para('Fiktívny príklad. Spresnite vlastný postup, kategórie údajov a rozsah.','hint')));
  }
  if(step===2 || step===3) {
    const group=step===2?'criteria':'legal';
    const cards={};
    if(step===2) form.append(para('Dve kritériá spravidla svedčia pre DPIA. Niekedy môže stačiť aj jedno. Záver je na vás.','guide-tip'));
    // Use the canonical key order even if a JSON import orders the properties differently.
    Object.keys(step===2?criteriaLabels:legalLabels).forEach((key,i)=>{
      const card=question(group,key,i,s[group][key],touch);
      cards[key]=card;form.append(card);
    });
    if(step===3) {
      const clear=button('Vymazať nadväzujúce odpovede k výnimke',async()=>{
        if(!await confirmAction('Vymazať dve nadväzujúce odpovede?', 'Zmažú sa aj ich odôvodnenia a podklady k čl. 35 ods. 10.','Vymazať odpovede')) return;
        for(const key of ['prior','extra']) Object.assign(s.legal[key],{answer:'',reason:'',source:''});
        touch();ctx.render();
      },'subtle');
      cards.extra.after(clear);
      updateLaw=()=>{
        const applicable=s.legal.law.answer==='yes';
        clear.hidden=applicable || !['prior','extra'].some(key=>hasContent(s.legal[key]));
        cards.prior.hidden=cards.extra.hidden=!applicable && clear.hidden;
      };
    }
  }
  if(step===4) form.append(countryForm(s,touch));
  if(step===5) {
    const open=screenIssues(projected).filter(x=>x.step!==5);
    const steps=[...new Set(open.map(x=>x.step))];
    if(steps.length) form.append(callout(div('',para('Pred rozhodnutím ešte preverte tieto časti.'),
      div('actions',steps.map(i=>jump(stages[i-1][0],path(i))))),true));
    form.append(input('outcome','Záver prevádzkovateľa',{options:outcomeLabels}),
      input('reason','Z čoho záver vyplýva?',{rows:4,attrs:{placeholder:'Zohľadnite kritériá, rozsah, príslušné zoznamy, výnimky aj neistoty.'}}),
      input('dpo','Čo odporučila zodpovedná osoba (DPO) alebo prečo rada chýba?',{rows:3}),
      div('screen-pair',input('author','Kto záznam pripravil?',{small:true}),input('date','Dátum záznamu',day)),
      input('owner','Kto zodpovedá za rozhodnutie?',{small:true}),
      input('review','Kedy alebo pri akej zmene potrebu DPIA znovu posúdite?',{rows:2}));
    if(!p.screenOnly && (p.fields.F09.status==='na' || p.worksheets.k02.status==='na')) form.append(callout(
      div('',para('Skontrolujte aj skoršie vylúčenie v zázname.'),jump('Odborná otázka','fields/'+ctx.s.fields.find(f=>f.id==='F09').nodeId+'/F09'),jump('Odborná karta','worksheets/k02')),true));
  }
  const startView=target=>{
    if(!p.screening) touch();
    location.hash=path(target);
  };
  form.append(references(ctx),footer,
    div('screen-advance',step>1?jump('Späť',path(step-1),'textlink','back'):jump('Uložiť a zavrieť','projects','textlink','folder'),
      action(step<5?'Pokračovať':'Zobraziť výsledok',()=>startView(step+1),'primary','arrow')));
  const aside=div('screen-rail',div('eyebrow',icon('shield'),'Screening DPIA'),summary,rail,
    action('Pozrieť výsledok',()=>startView(6),'soft','doc'),
    p.screenOnly ? para('Odpovede zostávajú v tomto prehliadači. Aj rozpracovaný záznam môžete kedykoľvek otvoriť.','hint') :
      jump('Späť k DPIA','guide/F09','textlink','back'));
  paint();
  return div('screen-layout',aside,form);
}
