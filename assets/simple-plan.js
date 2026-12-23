import {hasType,hasCapability,mode} from './profile.js';
import {signalHint} from './follow-ups.js';

// Display order only. The first field is the short prompt. The source schema
// still defines each field's scope, references, validation and report order.
export const groups = [
  ['F14', 'F10', 'F15'],
  ['F19', 'F16', 'F21', 'F22'],
  ['F13', 'F17', 'F18', 'F27'],
  ['F01', 'F02', 'F07', 'F34'],
  ['F09'],
  ['F20', 'F23', 'F28', 'F35'],
  ['F25', 'F26', 'F36'],
  ['F41', 'F42', 'F40'],
  ['F32', 'F31', 'F33', 'F29'],
  ['F38', 'F37', 'F39'],
  ['F43', 'F44', 'F45', 'F46'],
  ['F47', 'F48', 'F49', 'F30'],
  ['F51', 'F52', 'F53', 'F54'],
  ['F03', 'F04', 'F05', 'F06', 'F08', 'F12', 'F24'],
  ['F56', 'F55'],
  ['F57', 'F11', 'F50']
];

// Editorial prompts and fictional illustrations. Never use as default values.
const prompts = {
  F14: {
    sk: ['Účel', 'Čo chcete dosiahnuť a ako vám v tom pomôžu osobné údaje?',
      'Uveďte konkrétny výsledok a komu pomôže. Ak údaje používate na viac účelov, opíšte každý zvlášť.',
      'Chceme zákazníkovi povedať, kde je jeho zásielka. Podľa čísla objednávky vyhľadáme stav doručenia.'],
    en: ['Purpose', 'What do you want to achieve and how will personal data help?',
      'Name the outcome and who benefits. If you use the data for several purposes, describe each separately.',
      'We want to tell customers where their parcels are. We use the order number to look up the delivery status.']
  },
  F19: {
    sk: ['Priebeh úlohy', 'Ako prebehne jedna bežná úloha od začiatku do konca?',
      'Ukážte, čo robí systém, kedy zasiahne človek a čo sa stane, ak sa úloha nepodarí.',
      'Zákazník sa opýta na zásielku. Systém vyhľadá stav a navrhne odpoveď. Pracovník ju skontroluje a odošle. Ak sa zásielku nepodarí nájsť, pracovník kontaktuje dopravcu.'],
    en: ['A typical task', 'How does one task work from start to finish?',
      'Show what the system does, when a person steps in and what happens if the task fails.',
      'A customer asks about a parcel. The system looks up its status and drafts a reply. A staff member checks and sends it. If the lookup fails, they contact the carrier.']
  },
  F13: {
    sk: ['Ľudia a údaje', 'Koho sa to týka a aké údaje o týchto ľuďoch systém používa?',
      'Spomeňte aj údaje v prílohách, informácie o ďalších ľuďoch a to, čo systém sám odhadne alebo vytvorí.',
      'Systém číta správu zákazníka, číslo objednávky a stav zásielky. V správe môže byť aj meno iného príjemcu. Systém vytvorí návrh odpovede.'],
    en: ['People and data', 'Who is affected and what data about them does the system use?',
      'Include attachments, information about other people and anything the system infers or creates.',
      'The system reads the customer’s message, order number and delivery status. The message may name another recipient. The system drafts a reply.']
  },
  F01: {
    sk: ['Zodpovednosť', 'Kto rozhoduje, prečo a ako sa údaje používajú?',
      'Na prvý riadok napíšte názov prevádzkovateľa. Ďalej uveďte, o čom rozhoduje sám alebo s inými, kontakt a prípadnú zodpovednú osobu pre ochranu údajov.',
      'Obchod Príklad, s. r. o.\nObchod určuje účel, prístup k údajom a dobu uchovania správ. Otázky prijíma tím ochrany údajov cez kontaktný formulár.'],
    en: ['Responsibility', 'Who decides why and how the data is used?',
      'Put the controller’s name on the first line. Then explain what it decides alone or jointly. Include a contact point and the data protection officer if appointed.',
      'Example Shop Ltd\nThe shop decides the purpose, who can see the data and how long messages are kept. The privacy team handles enquiries through a contact form.']
  },
  F09: {
    sk: ['Dôvod posúdenia', 'Prečo robíte toto posúdenie vplyvu?',
      'Uveďte, či ho považujete za povinné alebo dobrovoľné a prečo. Vychádzajte z úvodného posúdenia rizík a pravidiel pre príslušné krajiny.',
      'Zatiaľ preverujeme, ako často správy obsahujú veľmi osobné údaje a či sa na službu vzťahuje zoznam dozorného orgánu. Záver zostáva otvorený.'],
    en: ['Reason for assessment', 'Why are you carrying out this impact assessment?',
      'Explain whether you consider it mandatory or voluntary and why. Use the initial risk screening and the rules in the countries concerned.',
      'We are checking how often messages contain highly personal data and whether the supervisory authority’s list covers this service. We have yet to reach a conclusion.']
  },
  F20: {
    sk: ['Cesta údajov', 'Odkiaľ údaje prichádzajú a čo sa s nimi deje až do vymazania?',
      'Sledujte jednu správu alebo záznam. Kto dostane kópiu, kde zostane, ako ju opravíte a kedy ju vymažete?',
      'Správa príde do zákazníckej podpory. Stav zásielky doplníme zo systému objednávok. Opravu zapíšeme do oboch systémov. Lehotu vymazania záloh ešte overujeme.'],
    en: ['Data journey', 'Where does the data come from and what happens to it until deletion?',
      'Follow one message or record. Who gets a copy, where is it kept, how do you correct it and when do you delete it?',
      'The message goes to customer support. We add the delivery status from the order system and apply corrections in both systems. We are checking when backups are deleted.']
  },
  F25: {
    sk: ['Právny základ', 'Na akom právnom základe používate údaje na každý z účelov?',
      'Vysvetlite, prečo sa daný základ hodí na konkrétne použitie. Nezabudnite na skúšky systému, prevádzkové záznamy a prípadné vlastné účely dodávateľa.',
      'Pri odpovedi na otázku o zásielke preverujeme, či je použitie údajov nevyhnutné na plnenie zmluvy. Uchovávanie správ na skúšky posudzujeme osobitne.'],
    en: ['Legal basis', 'What is your legal basis for using the data for each purpose?',
      'Explain why each basis fits the specific use. Consider testing, activity logs and any purposes the supplier pursues for itself.',
      'For delivery enquiries, we are checking whether using the data is necessary to perform the contract. We assess keeping messages for testing separately.']
  },
  F41: {
    sk: ['Nevyhnutnosť', 'Dá sa rovnaký výsledok dosiahnuť s menším zásahom do súkromia?',
      'Porovnajte, ako dobre funguje váš postup a šetrnejšia možnosť. Vysvetlite, ktoré údaje a kroky naozaj potrebujete.',
      'V skúške sme stav zásielky našli aj bez histórie nákupov. Na vyhľadanie stačilo číslo objednávky.'],
    en: ['Necessity', 'Could you get the same result with less impact on privacy?',
      'Compare how well your approach and a less intrusive alternative work. Explain which data and steps you really need.',
      'In our trial we could find the delivery status without the purchase history. The order number alone was enough for the lookup.']
  },
  F32: {
    sk: ['Práva ľudí', 'Ako môže človek uplatniť svoje práva a ako vybavíte jeho žiadosť?',
      'Pri každom práve, ktoré sa tu uplatní, opíšte kontakt, overenie osoby a postup aj pri kópiách údajov u iných príjemcov.',
      'Zákazník požiada cez svoj účet o opravu mena. Podpora overí jeho totožnosť, opraví záznam a preverí, či opravu dostal aj dopravca.'],
    en: ['People’s rights', 'How can people exercise their rights and how will you handle requests?',
      'For each right that applies, explain how to get in touch, how you verify identity and how you handle copies held by others.',
      'A customer asks to correct their name through their account. Support verifies their identity, updates the record and checks that the carrier got the correction.']
  },
  F38: {
    sk: ['Bezpečnosť', 'Ako chránite údaje a ako overujete, že ochrana funguje?',
      'Opíšte, kto smie údaje čítať a meniť, ako ich obnovíte po výpadku a ako často ochranu skúšate.',
      'Pracovník vidí iba pridelené prípady. Každý mesiac skúšame prístup k cudziemu prípadu a obnovu skúšobnej kópie po výpadku.'],
    en: ['Security', 'How do you protect the data and check that the protection works?',
      'Describe who can read or change the data, how you restore it after an outage and how often you test safeguards.',
      'Staff can only see assigned cases. Each month we test access to someone else’s case and restore a test copy after a simulated outage.']
  },
  F43: {
    sk: ['Možná ujma', 'Čo sa môže pokaziť a ako by to uškodilo konkrétnemu človeku?',
      'Začnite jednou chybou, zneužitím alebo výpadkom. Vysvetlite, čo sa stane s údajmi a aké následky to môže mať pre ľudí.',
      'Systém spojí dve objednávky. Zákazník dostane informáciu o cudzej zásielke a zistí, kde si iná osoba vyzdvihne balík.'],
    en: ['Possible harm', 'What could go wrong and how could that harm someone?',
      'Start with one mistake, misuse or outage. Explain what happens to the data and what that could mean for people.',
      'The system mixes up two orders. One customer receives details of someone else’s parcel and learns where that person will collect it.']
  },
  F47: {
    sk: ['Ďalšie opatrenia', 'Čo ešte urobíte, aby ste znížili každé zistené riziko?',
      'Priraďte opatrenie ku konkrétnemu problému. Opíšte, ako zabráni ujme alebo zmierni následky a čím overíte jeho účinok.',
      'Pred zobrazením stavu overíme, či objednávka patrí prihlásenému zákazníkovi. Na dvoch skúšobných účtoch preveríme, či systém zablokuje cudziu objednávku.'],
    en: ['Further safeguards', 'What else will you do to reduce each risk you identified?',
      'Link each safeguard to a problem. Describe how it will prevent or limit harm and how you will test it.',
      'Before displaying the status, we will check that the order belongs to the signed-in customer. We will use two test accounts to check that access to another customer’s order is blocked.']
  },
  F51: {
    sk: ['Odborné stanovisko', 'Ak máte zodpovednú osobu pre ochranu údajov, kedy ste ju zapojili a čo odporučila?',
      'Zhrňte jej stanovisko k postupu, potrebe spracúvania, rizikám, ochrane a spusteniu. Ak na stanovisko čakáte, uveďte to.',
      'Pri príprave skúšobnej prevádzky zodpovedná osoba odporučila vylúčiť históriu nákupov a pred spustením preveriť zámenu objednávok.'],
    en: ['Expert advice', 'If you have a data protection officer, when did you involve them and what did they advise?',
      'Summarise their views on the assessment, the need to use the data, risks, safeguards and launch. Say if you are awaiting advice.',
      'During pilot planning, the data protection officer recommended excluding purchase history and testing for order mix-ups before launch.']
  },
  F03: {
    sk: ['Názov a verzia', 'Ako kolegovia nájdu presne túto službu a jej verziu v evidencii?',
      'Uveďte názov činnosti, odkaz alebo číslo v zázname o spracovateľských činnostiach a verziu posudzovaného systému.',
      'Odpovede na otázky o zásielkach, záznam o spracovateľských činnostiach číslo 18, skúšobná verzia služby 1.2.'],
    en: ['Name and version', 'How can colleagues find this exact service and version in your records?',
      'Give the activity name, a link or number in the record of processing activities and the version of the system you are assessing.',
      'Delivery enquiries, entry 18 in the record of processing activities, pilot service version 1.2.']
  },
  F56: {
    sk: ['Konzultácia s úradom', 'Zostáva vysoké riziko pre ľudí a treba pred začatím osloviť dozorný orgán?',
      'Vysvetlite, čo zostáva po opatreniach a čo ešte viete zmeniť. Osobitne overte, či sa vyžaduje konzultácia alebo povolenie podľa miestnych pravidiel.',
      'Čakáme na skúšku zámeny objednávok. Kým nepoznáme výsledok, zostáva otvorené aj posúdenie potreby konzultácie.'],
    en: ['Consulting the authority', 'Does a high risk to people remain, and do you need to consult the supervisory authority before starting?',
      'Explain what risk remains after safeguards and what else you can change. Check separately whether local rules require consultation or authorisation.',
      'We are waiting for the order mix-up test. Until we have the result, the question of prior consultation remains open.']
  },
  F57: {
    sk: ['Rozhodnutie', 'Kto rozhodol o spustení, čo presne rozhodol a na základe čoho?',
      'Uveďte oprávnenú osobu, dátum, verziu služby, podklady a obmedzenia. Ak sa ešte nerozhodlo, zaznamenajte, čo chýba.',
      'O spustení skúšobnej verzie 1.2 sa zatiaľ nerozhodlo. Vedúca prevádzky čaká na výsledky skúšky oddelenia účtov a posúdenie zostávajúceho rizika.'],
    en: ['Decision', 'Who decided whether to launch, what did they decide and on what evidence?',
      'Record the authorised person, date, service version, evidence and limits. If no decision has been made, say what is missing.',
      'There is no launch decision for pilot version 1.2 yet. The operations lead is waiting for the account separation test and a review of the remaining risk.']
  }
};

// Short editorial reminders from the explicit scope. The core questions,
// source references and human assessment remain independent of profile choices.
const typeHints={
  camera:[
    ['F19','Opíšte jeden záber od snímania po prezeranie, export alebo vymazanie. Kto môže rozhodnúť o použití záznamu?',
       'Follow one scene from capture to viewing, export or erasure. Who can decide how to use footage?'],
    ['F13','Rozlíšte ľudí v sledovanom priestore a okoloidúcich. Zvážte aj zvuk, čas, evidenčné čísla a údaje o pohybe.',
       'Distinguish people in the monitored area from passers-by. Consider audio, times, number plates and movements.'],
    ['F20','Sledujte obraz od kamery po živé zobrazenie, úložisko, prípadné kópie a ich výmaz.',
       'Trace images from the camera to live viewing, storage, any copies and their erasure.']
  ],
  staff:[['F41','Posúďte, či možno cieľ dosiahnuť bez priebežného sledovania práce jednotlivcov.',
    'Could you achieve the aim without continuous monitoring of individual workers?']],
  gps:[['F20','Kde zostáva história polohy? Overte aj sledovanie mimo pracovného času a možnosť ho vypnúť.',
    'Where does location history remain? Check tracking outside working hours and whether it can be switched off.']],
  hiring:[['F32','Ako môže uchádzač opraviť chybný údaj a včas napadnúť výsledok?',
    'How can an applicant correct an error and challenge an outcome in time?']],
  health:[['F25','Pri údajoch o zdraví uveďte aj príslušnú podmienku podľa článku 9 a zdôvodnite ju.',
    'For health data also identify and justify the relevant condition under Article 9.']],
  biometric:[['F13','Rozlíšte pôvodnú snímku, vytvorenú šablónu a účel jedinečnej identifikácie.',
    'Distinguish the original image, any derived template and the purpose of unique identification.'],
    ['F25','Ak biometriu používate na individuálnu identifikáciu, uveďte aj podmienku podľa čl. 9 ods. 2 GDPR.',
      'If biometrics are used for unique identification, also specify the applicable condition under GDPR Article 9(2).']],
  support:[['F13','Skontrolujte aj informácie o ďalších ľuďoch v komunikácii a prílohách.',
    'Check for information about other people in messages and attachments.']],
  marketing:[['F32','Pri priamom marketingu vysvetlite, ako sa námietka prejaví aj u dodávateľov.',
    'For direct marketing explain how an objection also takes effect with suppliers.']],
  decision:[['F19','Opíšte vplyv rozhodnutia na človeka, kto ho môže zmeniť a kedy.',
    'Describe the impact of a decision on the person, who can change it and when.']],
  children:[['F32','Ako dieťa porozumie informáciám a koho môže požiadať o pomoc?',
    'How will a child understand the information and who can they ask for help?']],
  it:[['F38','Ako overíte prístup po zmene roly používateľa alebo po obnove zo zálohy?',
    'How will you verify access after a role change or backup restoration?']]
};
const capabilityHints={
  classify:['F43','Komu môže uškodiť nesprávne rozpoznanie alebo zaradenie?', 'Who could be harmed by an incorrect match or classification?'],
  predict:['F47','Ako pri zmenách údajov overíte spoľahlivosť predpovedí?', 'How will you test the reliability of predictions as the data changes?'],
  score:['F32','Kto môže včas preveriť a opraviť sporné skóre?', 'Who can review and correct a disputed score in time?'],
  recommend:['F19','Kto preverí odporúčanie a môže ho odmietnuť pred rozhodnutím?', 'Who can review and reject a recommendation before deciding?'],
  generate:['F43','Čo ak AI vytvorí nepravdivý údaj o človeku?', 'What if AI generates false information about a person?'],
  chat:['F20','Zistite, kde môže zostať história rozhovoru a kto ju môže znova použiť.', 'Where may conversation history remain and who can reuse it?'],
  read:['F38','Preverte, či systém dokáže prečítať záznam inej osoby bez oprávnenia.', 'Check whether the system can read someone else’s record without authorisation.'],
  act:['F19','Ktoré úkony smie AI vykonať v inom systéme a kto ich môže zastaviť alebo vrátiť?', 'Which actions may AI perform in another system and who can stop or undo them?'],
  plan:['F38','Ako obmedzíte výber ďalšieho kroku a zastavíte celý sled úkonov?', 'How will you constrain the choice of next step and stop the whole sequence?']
};
export function stepInfo(n, lang, p=null) {
  const entry = prompts[groups[n - 1][0]];
  const [title, question, hint, example] = lang === 'en' ? entry.en : entry.sk;
  if(!p?.profile) return {title, question, hint, example};
  const field=groups[n-1][0], i=lang==='en'?2:1;
  const matching=Object.entries(typeHints).flatMap(([key,rows])=>hasType(p,key)?rows:[])
    .filter(row=>row[0]===field).map(row=>row[i]);
  const extra=Object.entries(capabilityHints).filter(([cap,row])=>row[0]===field && hasCapability(p,cap))
    .map(([,row])=>row[i]);
  const help=matching.length?matching:[hint];
  return {title,question,hint:[...help,...extra].join(' '),example};
}

// A reason promotes a follow-up. It never sets an answer, removes a field or
// replaces the full review. Read only structured choices, even after import.
export function focusFor(p, id, lang) {
  const say = (sk, en) => lang === 'en' ? en : sk;
  const picked = (key, ...numbers) => {
    const field = p.fields?.[key];
    return field?.status !== 'na' && numbers.some(number =>
      field?.choices?.includes(key + '-' + String(number).padStart(2, '0')));
  };
  const relevant = row => ['yes', 'open'].includes(row?.answer);
  const criterion = key => relevant(p.screening?.criteria?.[key]);
  const legal = key => relevant(p.screening?.legal?.[key]);
  const basis = key => p.purposes?.some(item => item.basis === key);
  const actions = p.system?.actions ?? [];
  const memory = () => picked('F13', 4) || picked('F20', 3) || picked('F21', 4) || picked('F43', 4);
  const supplier = () => picked('F02', 1, 2, 3, 5) || picked('F20', 2, 4);
  const automated = () => actions.some(a => a.authority === 'automatic');
  const vulnerable = () => criterion('vulnerable') || picked('F18', 4);
  const unresolvedRisk = () => p.risks?.some(r =>
    ['yes', 'uncertain'].includes(r.legalHigh) || ['high', 'critical', 'unknown'].includes(r.residualLevel));

  if (p.guide?.tasks?.some(task => task.field === id && !task.done))
    return say('K tejto otázke máte otvorenú úlohu.', 'You have an open task for this question.');
  if (p.guide?.changes?.some(change => change.field === id && !change.resolution?.trim()))
    return say('Po zmene odpovede zostáva otvorená kontrola.', 'A change to this answer still needs review.');

  const signal=signalHint(p,id,lang);
  if (signal) return signal;
  switch (id) {
    case 'F10':
      if (legal('previous') || p.purposes?.length > 1)
        return say('Spresnite, čo všetko toto posúdenie pokrýva.', 'Clarify what this assessment covers.');
      break;
    case 'F15':
      if (picked('F14', 3, 4, 5) || picked('F02', 4) || criterion('matching'))
        return say('Overte, či sa údaje použijú aj na iný účel.', 'Check whether the data will be reused for another purpose.');
      break;
    case 'F16':
      if (hasCapability(p,'plan') || p.system?.kind === 'agent' || automated() || picked('F19', 2))
        return say('Vysvetlite, ktoré kroky si systém volí sám.', 'Explain which steps the system chooses on its own.');
      break;
    case 'F22':
      if (mode(p)==='agent' || p.guide?.send === 'agent' || picked('F19', 3) || actions.some(a =>
        a.authority === 'automatic' || ['write', 'finance', 'contract', 'delete'].includes(a.type)))
        return say('Preverte oprávnenia na úkon a kto ich môže zmeniť.', 'Check permissions for the action and who can change them.');
      break;
    case 'F17':
      if (criterion('scale') || legal('b') || legal('c'))
        return say('Doložte rozsah spracúvania počtami a trvaním.', 'Give figures and time periods to explain the scale of processing.');
      break;
    case 'F18':
      if (criterion('vulnerable') || picked('F13', 12, 14, 15))
        return say('Zvážte, či majú títo ľudia skutočnú možnosť voľby.', 'Consider whether these people have a genuine choice.');
      break;
    case 'F27':
      if (picked('F13', 6) || picked('F33', 6) || criterion('sensitive') || legal('b'))
        return say('Overte osobitné kategórie údajov a zvlášť údaje o uznaní viny za trestné činy a priestupky.',
          'Check for special categories of data and separately for data about criminal convictions and offences.');
      break;
    case 'F02':
      if (picked('F14', 5) || picked('F20', 2, 4) || picked('F21', 5))
        return say('Overte, v akej úlohe koná každý dodávateľ.', 'Check the role of each supplier.');
      break;
    case 'F34':
      if (supplier())
        return say('Overte, kto spracúva údaje na váš pokyn a čo pokrýva zmluva.', 'Check who processes data on your instructions and what the contract covers.');
      break;
    case 'F23':
      if (memory())
        return say('Overte, ktoré údaje zostanú uložené a kto k nim má prístup.', 'Check what the system retains and who can access it.');
      break;
    case 'F28':
      if (picked('F23', 2, 3, 4) || picked('F41', 3))
        return say('Preverte, či môžete ukladať menej údajov alebo ich vymazať skôr.', 'Check if you can store less data or delete it sooner.');
      break;
    case 'F35':
      if (supplier() || picked('F16', 3) || picked('F34', 6) || picked('F35', 5, 6))
        return say('Overte krajiny príjemcov aj vzdialenej podpory a či ide o prenos mimo Európskeho hospodárskeho priestoru.',
          'Check where recipients and remote support are based and whether data is transferred outside the European Economic Area.');
      break;
    case 'F26':
      if (basis('f') || picked('F25', 6))
        return say('Pri oprávnenom záujme zvážte potrebu spracúvania a dopad na práva ľudí.', 'For legitimate interests, consider necessity and weigh the impact on people’s rights.');
      break;
    case 'F36':
      if (basis('a') || picked('F25', 1) || picked('F32', 6))
        return say('Overte, ako súhlas získate, preukážete a umožníte odvolať.', 'Check how you obtain and demonstrate consent and let people withdraw it.');
      if (legal('law') || legal('extra'))
        return say('Overte aj osobitné pravidlá pre vašu krajinu a odvetvie.', 'Check the rules specific to your country and sector.');
      break;
    case 'F40':
      if (criterion('monitoring') || criterion('scoring') || vulnerable() || legal('c'))
        return say('Zvážte dopad na ľudí aj pri správnom fungovaní systému.', 'Consider the impact on people even when the system works as intended.');
      break;
    case 'F42':
      if (picked('F40', 1, 2, 3, 4, 5) || picked('F41', 2, 3, 4, 5))
        return say('Porovnajte preukázaný prínos so zásahom do práv ľudí.', 'Weigh the demonstrated benefit against the impact on people’s rights.');
      break;
    case 'F31':
      if (picked('F13', 5, 15) || picked('F15', 1, 2, 3, 4))
        return say('Overte, ako sa ľudia dozvedia o použití svojich údajov.', 'Check how people will learn about the use of their data.');
      break;
    case 'F33':
      if (criterion('decision') || legal('a') || picked('F16', 4) || picked('F22', 4) ||
          p.system?.kind === 'classifier' || actions.some(a => ['classify', 'finance', 'contract'].includes(a.type)) ||
          automated() || p.guide?.checks?.includes('only'))
        return say('Overte, aký dosah má rozhodnutie na človeka a kto ho môže skutočne zmeniť.',
          'Check how the decision affects someone and who can actually change it.');
      break;
    case 'F29':
      if (picked('F13', 3) || picked('F43', 1) || criterion('scoring'))
        return say('Preverte, ako zistíte a opravíte nesprávny výsledok.', 'Check how you will detect and correct a wrong result.');
      break;
    case 'F37':
      if (memory() || automated() || picked('F22', 2, 4, 8, 10))
        return say('Skontrolujte, čo je povolené už pri prvom použití.', 'Check what is enabled by default.');
      break;
    case 'F39':
      if (picked('F38', 3, 4) || picked('F43', 1, 2, 3, 4, 5) || picked('F47', 3) ||
          picked('F50', 4) || p.controls?.some(c => c.validation === 'fail'))
        return say('Spresnite, ako zistíte incident, zastavíte škodu a posúdite oznamovanie.',
          'Explain how you will detect an incident, limit harm and assess notification duties.');
      break;
    case 'F46':
      if (p.risks?.length || picked('F43', 1, 2, 3, 4, 5))
        return say('Odhadnite riziko pred pridaním ďalších opatrení.', 'Estimate the risk before adding further safeguards.');
      break;
    case 'F48':
      if (p.risks?.length || p.controls?.length || picked('F47', 1, 2, 3, 4, 5))
        return say('Oddeľte očakávané zníženie rizika od toho, čo ste overili.', 'Distinguish the reduction you expect from what you have verified.');
      break;
    case 'F49':
      if (p.controls?.some(c => c.state !== 'implemented' || c.validation !== 'pass'))
        return say('Určte, kto opatrenie dokončí alebo overí a dokedy.', 'Record who will finish or test the safeguard and by when.');
      break;
    case 'F52':
      if (picked('F01', 3) || picked('F51', 1, 2))
        return say('Ak zodpovedná osoba dala odporúčania, zaznamenajte reakciu organizácie.', 'If the data protection officer gave advice, record the organisation’s response.');
      break;
    case 'F53':
      if(p.screening?.platform==='yes')return say(
        'Pri potvrdenej platformovej práci doložte vyžiadanie stanovísk od pracujúcich aj ich zástupcov.',
        'For confirmed platform work document how views were requested from people performing the work and their representatives.');
      if (vulnerable() || criterion('monitoring'))
        return say('Zvážte, ako môžu dotknutí ľudia bezpečne vyjadriť názor.', 'Consider how people affected can safely share their views.');
      break;
    case 'F54':
      if (picked('F53', 1, 2))
        return say('Ukážte, čo sa po získaní názorov zmenilo a prečo.', 'Explain what changed after hearing people’s views and why.');
      break;
    case 'F55':
      if (unresolvedRisk() || Object.values(p.gates ?? {}).some(g =>
        ['blocked', 'unproven'].includes(g.result) || g.applicability === 'uncertain'))
        return say('Skontrolujte otvorené riziká a podmienky pred začatím.', 'Review open risks and conditions before starting.');
      break;
    case 'F11':
      if (p.decision?.state)
        return say('Pri rozhodnutí určte aj termín a zodpovednosť za ďalšiu kontrolu.', 'Alongside the decision, record who will review it and when.');
      break;
    case 'F50':
      if (p.decision?.state || unresolvedRisk() || p.controls?.some(c => ['fail', 'outdated'].includes(c.validation)))
        return say('Uveďte, kedy postup zastavíte alebo zopakujete overenie.', 'Say when you will pause the process or repeat checks.');
      break;
  }
  return '';
}
