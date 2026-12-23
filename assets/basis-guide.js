import {interestLabels} from './legal-review.js';
import {h,field,modal,button} from './ui.js';
import {div,para,choice,action,jump,fold} from './components.js';
import {language} from './i18n.js';
import {basisChoices} from './purposes.js';
import {needsLaw} from './assessment.js';
import {hasType} from './profile.js';
import {LIMITS} from './model.js';
const say=(sk,en)=>language.ui==='en'?en:sk;
// Keep the same facts in the short guide and the detailed guide. Do not lose
// a draft when the user changes the selected basis or switches language.
export function lawFields(panel,choices,facts,touch) {
  const link=field('',facts,'link',touch,{rows:2});
  const label=link.querySelector('span');
  panel.append(h('strong',{},say('Právny základ podľa čl. 6 ods. 3 GDPR','Legal basis under GDPR Article 6(3)')),
    para(say('Čo presne vám predpis ukladá alebo zveruje a prečo sú na to údaje potrebné? Pri verejnej úlohe pomenujte aj verejný záujem. Aplikácia kontroluje vyplnenie. Použiteľnosť predpisu posudzuje prevádzkovateľ.',
      'What does the law require or entrust to you and why are these data necessary? For a public task, identify the public interest too. The app checks completion. The controller assesses whether the law applies.'),'hint'),
    field(say('Predpis a konkrétne ustanovenie','Law and specific provision'),facts,'law',touch,{rows:2}),link);
  const update=()=>{
    const ids=choices();
    panel.hidden=!needsLaw(ids) && !facts.law && !facts.link;
    label.textContent=ids.includes('F25-03') && !ids.includes('F25-05') ?
      say('Na ktorý účel sa povinnosť vzťahuje a prečo?','Which purpose does this duty cover, and why?') :
      say('Ako predpis súvisí s účelom a prečo je spracúvanie potrebné?',
        'How does the provision relate to the purpose and why is this processing necessary?');
  };
  update();
  return update;
}
const tips=[
  ['Môže človek slobodne odmietnuť a súhlas odvolať bez ujmy?','Can the person freely refuse and withdraw consent without detriment?'],
  ['Je to nutné na splnenie zmluvy s daným človekom alebo na kroky pred zmluvou na jeho žiadosť?','Is it necessary to perform a contract with that person or take steps at their request before a contract?'],
  ['Ktoré ustanovenie práva EÚ alebo členského štátu vám ukladá túto povinnosť?','Which provision of EU or Member State law requires you to do this?'],
  ['Čie životne dôležité záujmy potrebujete chrániť a prečo je to nevyhnutné?','Whose vital interests must be protected and why is this necessary?'],
  ['Ktorý predpis EÚ alebo členského štátu vám zveruje verejnú úlohu alebo právomoc a prečo na ňu potrebujete údaje?','Which EU or Member State law assigns the public task or official authority and why does it require this processing?'],
  ['Zvážte konkrétny záujem, nevyhnutnosť a práva ľudí. Tento základ nemôže použiť orgán verejnej moci pri plnení svojich úloh.','Consider the specific interest, necessity and people’s rights. Public authorities cannot use this basis when performing their tasks.']
];
export function basisGuide(p,f,edit) {
  const basis=p.fields.F25;
  const intro=div('basis-choices',h('h3',{},say('Ktorý právny základ prichádza do úvahy?','Which legal basis could apply?')),
    para(say('Pre každý účel posúďte podmienky samostatne. Výber je návrh. Do odpovede doplňte účel, dôvod a podklad.',
      'Check the conditions for each purpose separately. Your selection is provisional. Record the purpose, reasoning and evidence in your answer.'),'hint'));
  if(hasType(p,'camera'))intro.append(para(say(
    'Súkromný sklad môže po krádežiach zvážiť oprávnený záujem na ochrane majetku. Preverte aj menej rušivé možnosti a dôsledky pre zamestnancov a okoloidúcich.',
    'After thefts, a private warehouse could consider legitimate interests in protecting property. Assess less intrusive options and effects on staff and passers-by.'),'basis-example'));
  const selected=div('basis-tips');
  const list=div('basis-grid');
  function refresh(){
    selected.replaceChildren();
    f.options.slice(0,6).forEach((item,i)=>{
      if(basis.choices.includes(item.id))selected.append(para(say(...tips[i]),'hint'));
    });
    if(basis.choices.includes('F25-06') || p.guide?.signals?.F25==='yes'||p.purposes?.some(x=>x.basis==='f')){
      selected.append(jump(say('Posúdiť oprávnený záujem v troch krokoch','Assess legitimate interests in three steps'),
        p.purposes?.some(x=>x.basis==='f')?'guide/F26/all':'simple/7/F26','textlink','chevron'));
      if(p.guide?.signals?.F25==='no')selected.append(para(say('Skontrolujte rozpor. Zvažujete oprávnený záujem, no pri otázke nižšie ste uviedli „Nie“.','Check your answers. You are considering legitimate interests but answered “No” below.'),'basis-example'));
    }
  }
  f.options.slice(0,6).forEach((item,i)=>{
    const letter='abcdef'[i],title=basisChoices()[letter];
    list.append(choice([title,h('small',{},'6(1)('+letter+')')],basis.choices.includes(item.id),on=>{
      basis.choices=on?[...basis.choices,item.id]:basis.choices.filter(x=>x!==item.id);
      edit();refresh();
    },'checkbox','F25',item.id));
  });
  const guide=fold(say('Ako si vybrať podľa článku 6 GDPR?','How do I choose under GDPR Article 6?'),
    tips.map(([sk,en],i)=>para([h('strong',{},basisChoices()['abcdef'[i]]+' · '),say(sk,en)])),
    h('a',{href:'https://eur-lex.europa.eu/eli/reg/2016/679/oj/'+say('slk','eng')+'#art_6',target:'_blank',rel:'noreferrer noopener'},say('GDPR · článok 6','GDPR · Article 6')));
  intro.append(list,selected,guide,jump(say('Viac účelov? Priraďte základ ku každému zvlášť','Several purposes? Link each to its legal basis'),'guide/F25/all','textlink','edit'));
  refresh();
  return {panel:intro,refresh};
}

// Write to the existing F26 narrative. Keep each purpose-specific record in
// its original editor. No shortcut ever signs off the balancing exercise.
export function interestHelp(p,area,edit){
  if(p.purposes?.some(x=>x.basis==='f'))return jump(say('Otvoriť posúdenie pre jednotlivé účely','Open the assessment for each purpose'),'guide/F26/all','textlink');
  const questions=[
    say('Aký konkrétny oprávnený záujem sledujete, čí je a čo ho dokladá?','What is the specific legitimate interest, whose is it and what evidence supports it?'),
    say('Prečo sú údaje nevyhnutné? Porovnajte menej rušivé možnosti.','Why is the processing necessary? Compare less intrusive options.'),
    say('Čo ľudia očakávajú, aká ujma im hrozí a ako ich chránite? Čo pri vyvážení práv zavážilo a prečo?','What do people expect, what harm could they suffer and how will you protect them? Which considerations carry more weight and why?')
  ];
  const write=async(external=false)=>{
      const labels=interestLabels(language.ui).slice(external?3:0,external?6:3);
      const prompts=external?[
        say('Ktorý dokument a verzia obsahujú posúdenie? Uveďte identifikátor alebo odkaz.',
          'Which document and version contain the assessment? Give a reference or link.'),
        say('Ktorý účel a rozsah spracúvania posúdenie pokrýva?','Which purpose and scope of processing does it cover?'),
        say('Aký bol výsledok testu záujmu, nevyhnutnosti a vyváženia vrátane záruk?',
          'What was the outcome for the interest, necessity and balancing, including safeguards?')
      ]:questions;
      const values={0:'',1:'',2:''};
      const status=h('p',{role:'alert'});
      const inputs=prompts.map((q,i)=>field((i+1)+'. '+q,values,i,()=>{},{rows:2}));
      const result=await modal(external?say('Existujúce posúdenie','Existing assessment'):say('Posúdenie jedného účelu','Assessment for one purpose'),
        div('basis-writing',para(say('Text sa pridá k odpovedi na kontrolu.','Your text will be appended for review.')),inputs,status),finish=>[
          button(say('Zrušiť','Cancel'),()=>finish(null)),
          button(say('Pridať k posúdeniu','Add to assessment'),()=>{
            const lines=labels.map((label,i)=>values[i].trim()?label+' · '+values[i].trim():'').filter(Boolean);
            const next=[area.value.trimEnd(),...lines].filter(Boolean).join('\n\n');
            if(lines.length!==3){status.textContent=say('Doplňte všetky tri odpovede. Neistotu uveďte priamo v texte.','Complete all three answers. Describe any uncertainty in your text.');return;}
            if(next.length>LIMITS.text){status.textContent=say('Skráťte odpoveď.','Shorten the answer.');return;}
            finish(next);
          },'primary')]);
      if(!result||!area.isConnected)return;
      p.fields.F26.text=area.value=result;
      edit();area.focus();
  };
  return div('basis-help',h('strong',{},say('Oprávnený záujem v troch krokoch','Legitimate interests in three steps')),
    h('ol',{},questions.map(q=>h('li',{},q))),
    para(say('Použite jednu z možností. Pri viacerých účeloch môžete využiť ich podrobnú tabuľku.',
      'Choose one option. For several purposes you can use the detailed purpose table.'),'hint'),
    div('simple-actions',
      action(say('Rozpísať tri odpovede','Write three answers'),()=>write(),'soft','edit'),
      action(say('Odkázať na existujúce posúdenie','Reference an existing assessment'),()=>write(true),'soft','file')));
}
export function cameraRetention(p){
  if(!hasType(p,'camera'))return null;
  return div('basis-help',h('strong',{},say('Ako dlho naozaj potrebujete záznam?','How long do you actually need recordings?')),
    para(say('Kedy si všimnete incident cez pracovný deň, víkend či sviatok? Prečo by kratšia lehota nestačila? Kto rozhodne o uložení výrezu a kedy ho vymaže?',
      'How soon do you discover incidents on workdays, weekends or holidays? Why would a shorter period be insufficient? Who approves retaining a clip and when will it be deleted?')),
    para(say('Nastavenie výrobcu samo osebe nestačí. Dlhšie uchovávanie, najmä nad 72 hodín, vyžaduje silnejšie zdôvodnenie. Nejde o pevnú ani automaticky prípustnú lehotu.',
      'A factory setting alone is insufficient. Longer retention, particularly beyond 72 hours, needs stronger justification. This is neither a fixed limit nor automatic permission.'),'hint'),
    h('a',{href:'https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf#page=28',target:'_blank',rel:'noopener noreferrer'},say('EDPB 3/2019 · body 120 a 121','EDPB 3/2019 · paragraphs 120 and 121')));
}
