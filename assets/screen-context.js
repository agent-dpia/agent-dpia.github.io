// Editorial examples. Only facts supplied and confirmed by the user go into the record.
// WP248 rev.01, III.B.a, criteria 3 and 5. GDPR Art. 35(1), (3)(c), (4) and (5).
import {t} from './i18n.js';
import {h,button,field,modal} from './ui.js';
import {action,div,para,fold,jump} from './components.js';
import {hasType} from './profile.js';

const say=(sk,en)=>t.locale==='en'?en:sk;
const examples={
  camera:[
    'Po krádežiach v sklade chceme pri incidente zistiť, kto vošiel do areálu. Kamera pri bráne sníma vodičov aj časť chodníka. Obraz bez zvuku sa ukladá na miestnom rekordéri. Záznam prezerá vedúci skladu.',
    'After thefts at a warehouse we want to establish who entered the site during an incident. The gate camera covers drivers and part of the pavement. A local recorder stores video without sound. The warehouse manager reviews the footage.'
  ],
  gps:[
    'Dispečer sleduje polohu vozidiel počas rozvozu, aby pridelil najbližšiemu vodičovi novú zásielku. Z histórie trás vidno aj zastávky.',
    'A dispatcher tracks delivery vehicles to assign a new parcel to the nearest driver. Route history also reveals their stops.'
  ],
  staff:[
    'Vedúci zmeny porovná záznamy príchodov s rozpisom práce. Pred úpravou dochádzky si so zamestnancom vysvetlí prípadný rozdiel.',
    'The shift supervisor compares arrival times with the work schedule. The supervisor discusses discrepancies with the employee before adjusting the attendance record.'
  ],
  hiring:[
    'Personálne oddelenie posúdi životopisy podľa požiadaviek na pracovné miesto. Vedúci tímu vyberie ľudí, ktorých pozve na pohovor.',
    'HR reviews CVs against the job requirements. The team leader selects the applicants to invite for interview.'
  ],
  health:[
    'Ambulancia vedie záznamy o vyšetreniach. Ošetrujúci lekár ich používa pri výbere liečby a sestra pri plánovaní kontrol.',
    'A clinic keeps examination records. The doctor uses them to choose treatment and the nurse to arrange follow-up appointments.'
  ],
  biometric:[
    'Pri vstupe do laboratória sa odtlačok prsta porovná s uloženou šablónou držiteľa karty. Pri nezhode musí pracovník požiadať o overenie na recepcii.',
    'At the laboratory entrance a fingerprint is compared with the cardholder’s stored template. If it does not match, reception must verify the person’s identity.'
  ],
  support:[
    'Pri otázke na stav zásielky podpora overí zákazníka a vyhľadá jeho objednávku. Pri zámene môže prezradiť adresu cudzej osobe.',
    'When a customer asks about a delivery, support verifies their identity and retrieves the order. A mix-up could reveal their address to someone else.'
  ],
  marketing:[
    'Obchod rozdeľuje zákazníkov do skupín podľa predchádzajúcich nákupov. Každej skupine posiela iné ponuky.',
    'A retailer groups customers by previous purchases and sends different offers to each group.'
  ],
  decision:[
    'Poisťovňa hodnotí žiadosti podľa predchádzajúcich škôd. Výsledok môže ovplyvniť výšku poistného.',
    'An insurer assesses applications using previous claims. The result can affect the premium.'
  ],
  children:[
    'Škola zaznamená účasť žiaka v družine. Vychovávateľ pri odchode overí, kto je oprávnený dieťa vyzdvihnúť.',
    'A school records attendance at an after-school club. Staff check who is authorised to collect the child.'
  ],
  it:[
    'V internom adresári zamestnanci vyhľadávajú pracovné kontakty kolegov. Nesprávne prístupové práva by mohli sprístupniť súkromné čísla.',
    'Staff look up colleagues’ work contacts in an internal directory. Incorrect permissions could expose private phone numbers.'
  ],
  other:[
    'Na registráciu účastníkov podujatia zbierame mená a e-mailové adresy. Organizátor overí účasť a pošle pokyny k vstupu.',
    'We collect names and email addresses to register event attendees. The organiser confirms attendance and sends entry instructions.'
  ]
};
export function screenExample(p) {
  const keys=Object.keys(examples).filter(k=>hasType(p,k));
  return say(...examples[keys[0]||'other']);
}

export function scaleQuestions(p) {
  const camera=hasType(p,'camera');
  return [
    [say('Ľudia','People'),camera?
      say('Koľko rôznych ľudí denne prejde záberom vrátane okoloidúcich?','How many different people are in view each day, including passers-by?'):
      say('Koľkých ľudí alebo akej časti danej skupiny sa to týka?','How many people or what proportion of the group is affected?')],
    [say('Údaje','Data'),camera?
      say('Koľko záznamov vzniká a čo vidno alebo počuť?','How much footage is produced and what can be seen or heard?'):
      say('Aký objem a aké druhy údajov používate o každej osobe?','How much data and which types do you use about each person?')],
    [say('Trvanie','Duration'),camera?
      say('Kedy a ako dlho kamery snímajú? Ako dlho ostávajú záznamy?','When and for how long do cameras operate? How long is footage kept?'):
      say('Ako často a ako dlho spracúvanie prebieha?','How often does processing take place and how long does it last?')],
    [say('Územie','Area'),camera?
      say('Akú časť areálu, ulice alebo viacerých lokalít zábery pokrývajú?','Which parts of the site, street or other locations are covered?'):
      say('Ide o jedno miesto, viac prevádzok alebo celé regióny?','Does this cover one site, several locations or entire regions?')]
  ];
}

// The worksheet is a scratchpad. Never interpret free text as a legal answer,
// overwrite an existing reason, or save fragments as a separate source of truth.
export function addFacts(reason,items,values) {
  return [reason,...items.flatMap(([label],i)=>values[i]?.trim()?[label+' · '+values[i].trim()]:[])].filter(Boolean).join('\n');
}
export function scalePanel(p,s,reason) {
  const questions=scaleQuestions(p);
  const review=say('Rozpísať rozsah do odôvodnenia','Add details to the scale assessment');
  const open=action(review,async()=>{
    const draft={};
    const save=button(say('Pridať k odôvodneniu','Add to reason'),()=>finish(true),'primary');
    const preview=para('','prose');
    const issue=para('','reason-review');
    const value=()=>addFacts(reason.value,questions,draft);
    function refresh(){
      const text=value();
      preview.textContent=text;
      const more=text.length-reason.maxLength;
      issue.hidden=more<=0;
      if(more>0)issue.textContent=say('Skráťte text o tento počet znakov','Shorten the text by this number of characters')+' · '+more;
      save.disabled=text===reason.value || more>0;
    }
    const items=questions.map(([,label],i)=>{
      draft[i]='';
      return field(label,draft,i,refresh,{rows:2,attrs:{maxlength:1500}});
    });
    let finish;
    refresh();
    const accepted=await modal(review,div('scale-dialog',
      para(say('Doplňte len chýbajúce fakty. Pri neznámych údajoch napíšte, čo treba zistiť. Odpoveď a svoj záver vyberiete samostatne.',
        'Add only missing facts. If you lack information, note what you need to find out. You decide separately how to answer.')),
      items,h('strong',{},say('Odôvodnenie po pridaní','Reason after adding these details')),preview,issue),
    done=>{finish=done;return [button(say('Zrušiť','Cancel'),()=>done(false)),save]});
    if(!accepted)return;
    reason.value=value();
    reason.dispatchEvent(new Event('input',{bubbles:true}));
    reason.focus();
  },'soft','add');
  const camera=hasType(p,'camera');
  return div('screen-factors',
    h('strong',{},say('Ako posúdiť rozsah?','How do I assess the scale?')),
    h('ul',{},questions.map(([,text])=>h('li',{},text))),
    para(camera?say('Porovnajte všetky štyri okolnosti. Samotný počet kamier nerozhoduje.',
      'Weigh all four factors together. The number of cameras alone cannot determine the scale.'):
      say('Porovnajte všetky štyri okolnosti a vysvetlite, ktoré sú vo vašom prípade rozhodujúce.',
        'Weigh all four factors together and explain which ones matter most here.'),'hint'),
    s.sector.trim()||s.operation.trim()?fold(say('Už uvedené v rozsahu','Details already recorded'),para(s.operation,'prose'),para(s.sector,'prose')):null,
    open);
}

export function placePanel(p,s,labels) {
  const camera=hasType(p,'camera');
  const facts=['monitoring','scale'].map((key,i)=>{
    const row=s.criteria[key];
    return div('screen-fact',h('strong',{},(i?say('Veľký rozsah','Large scale'):say('Systematické sledovanie','Systematic monitoring'))+' · '+
      (row.answer&&!row.reviewReason?labels[row.answer]:say('Overiť','Check'))), row.reason.trim()?para(row.reason,'prose'):null);
  });
  return div('screen-factors',
    h('strong',{},say('Čo už viete zo signálov rizika?','What do the risk indicators tell you?')),facts,
    jump(say('Skontrolovať odpovede z kroku 2','Review step 2 answers'),'screening/2','textlink','back'),
    h('h3',{},camera?say('Snímate aj miesto, kam môže vstúpiť verejnosť?','Do the cameras cover an area open to the public?'):
      say('Je sledované miesto prístupné verejnosti?','Is the monitored area open to the public?')),
    para(camera?say('Porovnajte záber každej kamery s plánom vstupu. Rozlíšte uzavretú rampu, priestor pre zákazníkov a chodník pred bránou.',
      'Check each camera’s view against the entrance plan. Distinguish a restricted loading bay, a customer area and the pavement outside the gate.'):
      say('Zvážte, kto tam môže vstúpiť. Aj priestor v súkromnom vlastníctve, napríklad nákupné centrum, môže byť prístupný verejnosti.',
        'Consider who can enter. Private property such as a shopping centre may also be open to the public.'),'hint'));
}
export const placeReasonHint=()=>say('Uveďte, kto môže vstúpiť do sledovanej oblasti, aká časť je verejne prístupná a aký je rozsah sledovania tejto časti.',
  'Describe who can enter the monitored area, which parts are publicly accessible and the scale of monitoring in those parts.');
export const placeDecision=()=>say('Sú pri tom istom sledovaní splnené všetky tri podmienky?','Are all three conditions met for the same monitoring activity?');
export const placeDecisionHint=()=>say('Posúďte spolu systematickosť, veľký rozsah a verejnú prístupnosť. Ak neviete, či sú splnené všetky tri podmienky, zvoľte „Preverujeme“. Ostatné dôvody na DPIA posúďte osobitne.',
  'Consider systematic monitoring, large scale and public access together. If you cannot tell whether all three apply, choose “Under review”. Check other grounds for a DPIA separately.');
