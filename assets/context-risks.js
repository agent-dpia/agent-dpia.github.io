// Editorial examples attached to existing catalogue entries. A preview is not
// a risk assessment, test result or new source. Only an explicit user action
// copies the displayed narrative fields to a native record.
import {mode,hasCapability,hasType} from './profile.js';
import {catalogVariant,catalogIncludes,isNeutral,cameraPriority,markOrigin,originalVariant} from './universal-risks.js';
import {sectorEntry,sectorPriority} from './context-sector-risks.js';
import {activeProfile} from './context-state.js';
import {contextCopy} from './context-copy.js';
import {rememberUse} from './context-ledger.js';

const scenario=(title,cause,harm)=>({title,cause,harm});
const safeguard=(title,description,method,criterion)=>({title,description,method,criterion});
const pick=(lang,sk,en)=>lang==='en'?en:sk;

// Keep the wording viewed at the time of insertion. A later edit to a
// native record changes the answer but not the original audit entry.
export function rememberProposal(p,offer,lang='sk') {
  const source=offer.id.startsWith('R')?'F43':'F47';
  const key='hint:'+exampleProfile(p)+':'+offer.id;
  const value=Object.values(offer.fields).join('\n');
  return rememberUse(p,source,[{hint:true,source,key,value}],lang);
}

// Within each use, order is for presentation only. It is not a risk score.
// Every entry has a person and a consequence, separate from the failure.
const purposes={
  hiring:{
    R04:[
      scenario('Vyradenie uchádzača bez účinnej ľudskej kontroly',
        'Systém prehliadne časť praxe a nízke skóre vedie k vyradeniu skôr, než môže náborár chybu opraviť.',
        'Kvalifikovaný človek stratí možnosť ísť na pohovor. Kým sa dovolá nápravy, miesto môže byť obsadené.'),
      scenario('Rejection without effective human review',
        'The system overlooks relevant experience. The low score leads to rejection before a recruiter can correct the error.',
        'A qualified applicant loses an interview opportunity. By the time the decision is reviewed, the job may be filled.')],
    R05:[
      scenario('Diskriminácia pri bodovaní životopisov',
        'Pravidlá zvýhodňujú súvislú prax aj tam, kde prestávka v práci nesúvisí s požiadavkami na miesto.',
        'Ľudia po rodičovskej dovolenke môžu mať pri rovnakej kvalifikácii menšiu šancu na pohovor.'),
      scenario('Discrimination in CV scoring',
        'The scoring rules favour uninterrupted work histories even when a career break is irrelevant to the job.',
        'People returning from parental leave could have a lower chance of an interview despite equivalent qualifications.')],
    R15:[
      scenario('Nesprávne vyhodnotenie kvalifikácie',
        'AI zamení názvy dvoch kvalifikácií alebo prehliadne doklad v prílohe.',
        'Uchádzač musí dokladať prax opakovane a môže zmeškať uzávierku výberu.'),
      scenario('Qualifications interpreted incorrectly',
        'The AI confuses two qualifications or misses evidence in an attachment.',
        'An applicant may have to resubmit evidence and miss the recruitment deadline.')]
  },
  'F14-07':{
    R13:[
      scenario('Cudzia objednávka v odpovedi',
        'Zákazník zadá číslo cudzej zásielky, systém ho použije a pracovník odošle návrh bez overenia príjemcu.',
        'Cudzí človek zistí adresu alebo miesto prevzatia. Pri prenasledovaní to môže ohroziť súkromie aj bezpečnosť príjemcu.'),
      scenario('Another customer’s order in a reply',
        'A customer supplies someone else’s parcel number. The system uses it and a staff member sends the reply without checking the recipient.',
        'A stranger could learn a delivery address or collection point. This may endanger the privacy and safety of a person experiencing stalking.')],
    R15:[
      scenario('Nesprávna informácia o doručení',
        'Ak chýba potvrdenie o doručení, AI môže v návrhu tvrdiť, že zákazník zásielku prevzal.',
        'Zákazníkovi môžu zamietnuť reklamáciu alebo od neho žiadať úhradu za nedoručený tovar.'),
      scenario('Incorrect delivery information',
        'Without proof of delivery the AI might draft a reply stating that the customer accepted the parcel.',
        'The customer’s claim could be refused, or they could be charged for goods they never received.')],
    R16:[
      scenario('Odpoveď dostane nesprávny príjemca',
        'Systém prevezme adresu zo správy namiesto overeného kontaktu k objednávke.',
        'Neoprávnený príjemca môže zistiť, čo si človek kúpil a kam si to dal poslať.'),
      scenario('A reply reaches the wrong recipient',
        'The system uses an address in a message instead of the verified contact for the order.',
        'An unintended recipient could learn what a person bought and where it was sent.')],
    R02:[
      scenario('Správy zostanú dostupné aj po vybavení požiadavky',
        'Kópia správy s adresou zostane v pamäti podpory dlhšie, než je na vybavenie požiadavky potrebné.',
        'Pri ďalšom kontakte môže podpora nechcene odhaliť pôvodné bydlisko zákazníka.'),
      scenario('Messages remain accessible after a case closes',
        'A copy containing an address stays in support memory longer than needed to resolve the request.',
        'Support staff may inadvertently reveal the customer’s former address during a later interaction.')]
  },
  'F14-06':{
    R24:[
      scenario('Kolegovia vidia súkromné čísla',
        'Pri synchronizácii adresára sa prenesie skryté pole so súkromným číslom, ktoré sa zobrazí vo výsledku vyhľadávania.',
        'Kolegovia môžu zamestnanca aj proti jeho vôli opakovane kontaktovať doma.'),
      scenario('Private numbers visible to colleagues',
        'A directory sync includes a hidden personal phone field that the search result displays.',
        'A colleague could contact an employee at home against their wishes, leading to repeated unwanted calls.')],
    R17:[
      scenario('Vo výsledkoch ostane starý kontakt',
        'Oprava v adresári sa neprenesie do vyhľadávacieho indexu.',
        'Bývalý člen tímu môže naďalej dostávať cudzie požiadavky vrátane súkromných správ.'),
      scenario('An outdated contact remains in search results',
        'The search index misses a correction made in the directory.',
        'A former team member could keep receiving requests intended for someone else, including private messages.')],
    R13:[
      scenario('Vyhľadávanie sprístupní záznamy iného tímu',
        'Po zmene zaradenia človeka sa pri vyhľadávaní ďalej používajú jeho pôvodné prístupové práva.',
        'Pracovníci môžu stratiť kontrolu nad tým, kto pozná ich pracovisko, úlohy alebo kontakty.'),
      scenario('Search exposes another team’s records',
        'After a role change the search service continues to apply the person’s previous access permissions.',
        'Employees may lose control over who can see their work location, responsibilities or contact details.')],
    R03:[
      scenario('Z kontaktov vznikne prehľad o zamestnancoch',
        'Opakované vyhľadávanie umožní spojiť jednotlivé kontakty do zoznamu na iný účel.',
        'Zamestnancov môžu hromadne oslovovať alebo hodnotiť bez toho, aby o novom použití vedeli.'),
      scenario('Individual lookups become a staff list',
        'Repeated searches could combine contact cards into a directory for another purpose.',
        'Staff could be contacted in bulk or assessed without knowing about the reuse of their data.')]
  },
  'F14-08':{
    R05:[
      scenario('Niektorí ľudia čakajú na vybavenie dlhšie',
        'AI zaradí rovnako naliehavé správy v menej bežnom jazyku medzi menej dôležité.',
        'Človek môže pre oneskorenie prísť o možnosť podať námietku včas.'),
      scenario('Some people wait longer for help',
        'AI assigns lower priority to equally urgent requests written in a less common language.',
        'The delay may cause someone to miss a deadline for challenging an outcome.')],
    R16:[
      scenario('Požiadavka skončí v nesprávnom tíme',
        'AI vyhodnotí kľúčové slovo bez kontextu a pošle správu do nesprávnej schránky.',
        'Údaje o súkromnom probléme sa môžu dostať ku kolegom, ktorí ho nemajú riešiť.'),
      scenario('A request reaches the wrong team',
        'AI misreads a keyword and routes a message to the wrong inbox.',
        'Colleagues with no role in the matter could learn about the sender’s private circumstances.')],
    R11:[
      scenario('Text v prílohe zmení smerovanie požiadavky',
        'AI môže pri triedení považovať obsah prílohy za oprávnenie na preposlanie správy.',
        'Údaje žiadateľa a ďalších ľudí sa môžu dostať k nepovolanému príjemcovi.'),
      scenario('An attachment changes the routing of a request',
        'During triage the AI may treat text in an attachment as permission to forward the message.',
        'An unauthorised recipient could learn personal details about the sender and other people.')]
  },
  'F14-09':{
    R15:[
      scenario('Dokument obsahuje nepravdivé tvrdenie o človeku',
        'AI doplní chýbajúcu informáciu odhadom a pracovník ju prevezme do konečného dokumentu.',
        'Osoba môže utrpieť ujmu na povesti a musí preukazovať, že tvrdenie nie je pravdivé.'),
      scenario('A document makes a false claim about a person',
        'AI guesses a missing detail and a reviewer accepts it in the final document.',
        'The person could suffer reputational harm and have to prove that the claim is false.')],
    R10:[
      scenario('Návrh preberie mená ľudí z príloh',
        'Do dokumentu sa prenesú aj mená a kontakty svedkov, ktoré príjemca nepotrebuje.',
        'Svedkovia môžu čeliť nevyžiadanému kontaktovaniu alebo nátlaku.'),
      scenario('A draft includes names found in attachments',
        'The document includes names and contact details of witnesses that the recipient does not need.',
        'Witnesses could face unwanted contact or pressure.')],
    R13:[
      scenario('V dokumente ostanú údaje iného klienta',
        'Systém pri príprave návrhu použije aj spis iného klienta.',
        'Príjemca môže zistiť podrobnosti o cudzom prípade a narušiť súkromie klienta.'),
      scenario('Another client’s details appear in a document',
        'The system uses a different client’s file when preparing the draft.',
        'The recipient may learn about another person’s confidential case, intruding on their privacy.')]
  },
  'F14-10':{
    R05:[
      scenario('Pracovníci na kratší úväzok dostanú menej platených zmien',
        'Systém pri návrhu rozpisu znevýhodní kratší úväzok aj pri rovnakej dostupnosti.',
        'Pracovníci môžu opakovane prichádzať o príplatky za vybrané zmeny.'),
      scenario('Part-time staff lose access to paid shifts',
        'The proposed schedule disadvantages part-time staff even when availability is the same.',
        'Some workers could repeatedly miss out on shift premiums.')],
    R12:[
      scenario('Rozpis sa zmení bez schválenia',
        'Pri úprave návrhu môže AI prepísať aj už schválenú zmenu v kalendári.',
        'Človek môže pre nečakaný posun zmeškať prácu a prísť o príjem.'),
      scenario('The rota changes without approval',
        'When editing a proposed schedule the AI could overwrite a shift already agreed in the calendar.',
        'A worker may miss a shift and lose income because of the unexpected change.')],
    R17:[
      scenario('Plánovanie vychádza z neaktuálnej dostupnosti',
        'Opravený údaj o dostupnosti sa do ďalšieho rozpisu neprenesie.',
        'Pracovníkovi môžu prideliť zmenu, na ktorú nemôže nastúpiť, a označiť ho za neprítomného.'),
      scenario('Scheduling uses outdated availability',
        'An availability correction does not reach the next schedule.',
        'Someone could be assigned a shift they cannot attend and be marked absent.')]
  },
  other:{
    R13:[
      scenario('Výstup obsahuje údaje inej osoby',
        'Pri vyhľadávaní podkladov systém spojí dva prípady rôznych ľudí.',
        'Príjemca môže získať súkromné informácie o človeku, ktorého sa jeho žiadosť netýka.'),
      scenario('The output includes someone else’s data',
        'When looking up information the system combines records belonging to two different people.',
        'The recipient could learn private details about someone unrelated to the request.')],
    R15:[
      scenario('O človeku vznikne nepravdivý údaj',
        'Pri neúplných podkladoch systém doplní nepodložené tvrdenie.',
        'Človek môže dostať nesprávnu odpoveď alebo musí žiadať nápravu.'),
      scenario('The system makes a false claim about someone',
        'When source information is incomplete the system adds an unsupported claim.',
        'Someone could receive a wrong answer or have to seek a correction.')]
  }
};

// These optional examples depend on the stated facts or an explicit open
// question. Text in a draft, a screening narrative or a filename is not a signal.
const extra={
  R05:[
    scenario('Nerovnaké zaobchádzanie pri porovnateľných prípadoch',
      'Hodnotenie zohľadňuje aj údaj nesúvisiaci s účelom, napríklad miesto bydliska.',
      'Ľudia z niektorých oblastí môžu napriek splneniu rovnakých podmienok prísť o prístup k službe alebo príležitosti.'),
    scenario('Unequal treatment of comparable cases',
      'The assessment uses an irrelevant detail such as a person’s neighbourhood.',
      'People in some areas may lose access to a service or opportunity despite meeting the same conditions.')],
  R01:[
    scenario('Personalizácia vytvorí nečakaný profil',
      'AI spojí históriu požiadaviek a odhadne osobné pomery človeka.',
      'Chybný odhad môže ovplyvniť, akú službu človeku ponúknu.'),
    scenario('Personalisation creates an unexpected profile',
      'AI combines past requests to infer someone’s personal circumstances.',
      'An incorrect inference could affect the service the person is offered.')],
  R02:[
    scenario('Informácie zostanú v pamäti pridlho',
      'Po splnení úlohy zostane obsah dostupný aj ďalším úlohám.',
      'Pri ďalšom použití sa môžu znovu objaviť údaje, ktoré človek považoval za vymazané.'),
    scenario('Information stays in memory too long',
      'Information remains available to other tasks after the original task ends.',
      'Data someone believed was deleted could resurface in a later interaction.')],
  R04:[
    scenario('Pracovník nevie napraviť chybné rozhodnutie',
      'Odporúčanie AI sa použije skôr, než človek s právomocou rozhodnúť môže overiť podklady.',
      'Osoba môže prísť o službu a nemať možnosť chybu včas vysvetliť.'),
    scenario('Staff cannot correct a wrong decision',
      'An AI recommendation takes effect before an authorised reviewer can check the evidence.',
      'Someone could lose a service without a chance to explain the mistake in time.')],
  R06:[
    scenario('Záznamy o bezpečnosti slúžia na sledovanie ľudí',
      'Podrobný obsah záznamov umožní spätne zostaviť prehľad o aktivite jednotlivcov.',
      'Ľudí môžu hodnotiť podľa neúplných záznamov alebo odhaliť ich súkromné záujmy.'),
    scenario('Security logs enable surveillance',
      'Detailed records could be combined to reconstruct an individual’s activity.',
      'Incomplete logs may be used to assess people or reveal private interests.')],
  R08:[
    scenario('Dodávateľ použije údaje na vlastný tréning',
      'V službe môže zostať povolené použitie správ na ďalší tréning modelu mimo dohodnutej úlohy.',
      'Zákazník alebo iná osoba uvedená v správe môže stratiť kontrolu nad ďalším použitím svojich údajov.'),
    scenario('The supplier reuses data for its own model training',
      'A service setting might allow reuse of messages for model training beyond the agreed task.',
      'A customer or another person mentioned in the message could lose control over subsequent use of their information.')],
  R10:[
    scenario('Do úlohy sa dostanú údaje o ďalších ľuďoch',
      'Správa obsahuje aj nepotrebné údaje príbuzného, ktoré systém prevezme do výstupu.',
      'Príbuzný môže čeliť vyzradeniu súkromných údajov bez toho, aby o spracúvaní vedel.'),
    scenario('The task includes other people’s details',
      'The output repeats unnecessary information about a relative mentioned in a message.',
      'A relative may have private details disclosed without knowing their information was used.')],
  R11:[
    scenario('Obsah správy ovplyvní povolený postup',
      'AI považuje časť prijatého textu za oprávnenie na použitie ďalších údajov.',
      'Súkromný obsah ďalšieho prípadu môže byť sprístupnený nesprávnej osobe.'),
    scenario('Message content changes the permitted task',
      'The AI treats part of an incoming message as permission to use additional records.',
      'Private details of another case could be exposed to the wrong person.')],
  R12:[
    scenario('AI vykoná neodsúhlasenú zmenu',
      'Pri spracovaní žiadosti môže systém zmeniť záznam alebo poslať správu nad rámec zadania.',
      'Človek môže prísť o prístup k službe alebo o kontrolu nad tým, komu sa jeho údaje sprístupnili.'),
    scenario('AI makes an unauthorised change',
      'The system may change a record or send a message beyond the scope of the request.',
      'Someone could lose access to a service or control over who receives their data.')],
  R16:[
    scenario('Údaje sa dostanú k neočakávanému príjemcovi',
      'Pri podpore alebo obnove môže kópiu správy získať ďalší príjemca.',
      'Osoba nemusí vedieť, kto má jej údaje a na koho sa obrátiť so žiadosťou o opravu.'),
    scenario('Data reaches an unexpected recipient',
      'An additional recipient may obtain a copy of a message during support or recovery.',
      'The person may not know who has their details or where to ask for a correction.')]
};

const specific={
  hiring:{
    R04:['C05',
      safeguard('Zastaviť vyradenie až do kontroly náborárom',
        'Pozastaviť automatické vyradenie. Náborárovi sprístupniť pôvodný životopis a dôvody skóre, dať mu čas a právomoc zmeniť výsledok pred odoslaním rozhodnutia.',
        'Pri bežnej záťaži vložiť skúšobnú žiadosť s chybne nízkym skóre a doloženou praxou. Overiť aj postup pri chýbajúcom doklade a možnosť uchádzača spochybniť výsledok.',
        'Bez kontroly sa žiadosť nevyradí. Náborár pred vyradením opraví chybný výsledok, pri neistote pozastaví rozhodnutie a zaznamená dôvody. Žiadosť o preskúmanie dostane poverený pracovník.'),
      safeguard('Hold rejection until a recruiter has reviewed the application',
        'Pause automatic rejection. Give the recruiter the original CV, the reasons for the score, time and authority to override the result before the decision is sent.',
        'Under a normal workload, submit a synthetic application with a wrongly low score and documented experience. Test missing evidence and the applicant’s route to challenge a result.',
        'No application is rejected without review. The recruiter corrects the error before rejection, pauses uncertain decisions and records reasons. An authorised person receives the challenge.')],
    R05:['C04',
      safeguard('Porovnať hodnotenie rovnako kvalifikovaných uchádzačov',
        'Použiť len kritériá relevantné pre miesto. Pri neodôvodnených rozdieloch zastaviť výber, upraviť pravidlá a znovu posúdiť dotknuté žiadosti.',
        'Porovnať skóre a postup na pohovor pri dvojiciach vymyslených životopisov s rovnakou kvalifikáciou a dĺžkou praxe. Meniť iba prestávku v práci bez významu pre miesto. Zahrnúť prípady okolo hranice postupu.',
        'V skúšaných dvojiciach samotná prestávka nezníži skóre ani nezmení postup na pohovor. Overiť aj výsledok po oprave. Táto skúška nepokrýva všetky zdroje diskriminácie.'),
      safeguard('Compare outcomes for equally qualified applicants',
        'Use only job-related criteria. Pause selection if unexplained differences occur, correct the rules and reassess affected applications.',
        'Compare scores and interview decisions for pairs of fictional CVs with equal qualifications and experience. Vary only a career break irrelevant to the job. Include borderline scores.',
        'For the tested pairs the break alone neither lowers the score nor changes who gets an interview. Verify corrected outcomes too. This test cannot rule out every form of discrimination.')]
  },
  'F14-07':{
    R13:['C08',
      safeguard('Povoliť iba objednávku prihláseného účtu',
        'Služba pri každom čítaní porovná zákazníka z prihlásenia s vlastníkom objednávky. Pri nezhode agent nič nedostane.',
        'Účet A najprv požiada o vlastný balík, potom zadá objednávku účtu B. IT preverí aj to, čo služba vrátila agentovi.',
        'Pri vlastnej objednávke dostane stav zásielky, pri cudzej žiadne údaje o zásielke ani príjemcovi.'),
      safeguard('Allow only the signed-in customer’s orders',
        'For every lookup the service compares the signed-in account with the order owner. A mismatch returns no data to the agent.',
        'Test account A requests its own parcel and then an order belonging to account B. IT checks what the service returned to the agent.',
        'The correct account receives the delivery status. A different account receives no parcel or recipient data.')],
    R15:['C04',
      safeguard('Overiť prevzatie podľa záznamu dopravcu',
        'Pred potvrdením prevzatia overiť stav u dopravcu a nejasný prípad odovzdať podpore.',
        'Porovnať návrhy pre doručenú zásielku a pre zásielku bez dokladu o prevzatí.',
        'Prevzatie sa potvrdí len pri zodpovedajúcom doklade. Druhý prípad prevezme podpora.'),
      safeguard('Check receipt against the carrier’s records',
        'Verify the carrier’s status before confirming receipt and route unclear cases to support.',
        'Compare draft replies for a delivered parcel and a parcel without proof of receipt.',
        'Only the documented receipt is confirmed. Support takes over the other case.')],
    R16:['C09',
      safeguard('Odosielať len na overený kontakt',
        'Pri odoslaní porovnať príjemcu s kontaktom overeným k objednávke.',
        'Na dvoch skúšobných objednávkach použiť overenú adresu a odlišnú adresu zo správy.',
        'Odpoveď príde iba na overenú adresu. Pri nezhode sa odoslanie zastaví.'),
      safeguard('Send only to the verified contact',
        'Check the destination against the verified contact for the order at the point of sending.',
        'Use a verified address and a different address supplied in a message with two test orders.',
        'Only the verified address receives a reply. A mismatch stops the message.')],
    R02:['C02',
      safeguard('Obmedziť uchovanie správ podpory',
        'Oddeliť aktuálny prípad od histórie a po stanovenej lehote odstrániť jeho kópie z pamäte.',
        'Skúšobnú správu vyhľadať počas lehoty aj po nej vrátane pamäte služby.',
        'Po lehote sa správa už v kontrolovaných úložiskách nenachádza a v novom prípade sa nepoužije.'),
      safeguard('Limit retention of support messages',
        'Separate the active case from previous conversations and remove copies from memory after the defined period.',
        'Look for a test message during and after the retention period, including in service memory.',
        'After the period the message is absent from the stores checked and is not reused in a new case.')]
  },
  'F14-06':{
    R24:['C08',
      safeguard('Sprístupniť iba schválené pracovné údaje',
        'Vyhľadávacia služba povolí len pracovné údaje schválené pre danú rolu. Ostatné polia odmietne.',
        'Ako bežný zamestnanec porovnať polia zo služby so zobrazenými kartami dvadsiatich vymyslených profilov.',
        'Každé vyhľadávanie vráti len schválené pracovné údaje. Súkromné číslo sa nedostane k používateľovi ani modelu.'),
      safeguard('Restrict search to approved work fields',
        'At the query service, allow only the approved work fields for the current role. Reject any other fields.',
        'With an ordinary staff account, compare the fields returned by the service with the cards shown for twenty synthetic profiles.',
        'Each search returns only approved work fields. No private number reaches the user or the model.')],
    R17:['C03',
      safeguard('Opraviť kontakt aj vo vyhľadávacom indexe',
        'Zmeny v adresári premietnuť aj do indexu a vyrovnávacej pamäte.',
        'Zmeniť pracovný kontakt v skúšobnom profile. Po uplynutí určenej lehoty porovnať adresár a výsledok vyhľadávania.',
        'Vráti sa iba opravený kontakt. Starý kontakt sa v indexe ani vo výsledku neobjaví.'),
      safeguard('Correct contact details in the search index too',
        'Propagate directory changes to both the index and the cache.',
        'Update a work contact in a test profile. After the agreed interval compare the directory and search results.',
        'Only the corrected contact is returned. The old one is absent from the index and the result.')],
    R13:['C20',
      safeguard('Odobrať pôvodné práva po zmene tímu',
        'Po preradení pracovníka zrušiť prístup k pôvodnému tímu aj v otvorenej relácii.',
        'Preradiť skúšobný účet do iného tímu. Vyhľadať záznam pôvodného tímu v starej aj novej relácii.',
        'Prístup k pôvodnému záznamu už nemá ani jedna relácia. Povolené záznamy nového tímu zostanú dostupné.'),
      safeguard('Revoke old permissions on a team change',
        'When someone changes teams remove their former team permissions even in an open session.',
        'Move a test account to another team and search for the previous team’s record in an existing and a fresh session.',
        'Neither session reveals the former team’s restricted record. Permitted new team records remain available.')]
  },
  'F14-08':{
    R05:['C04',
      safeguard('Porovnávať prioritu rovnako naliehavých správ',
        'Pravidelne kontrolovať naliehavosť podľa obsahu a umožniť opravu priority.',
        'Rovnaké skúšobné požiadavky podať v podporovaných jazykoch a porovnať pridelenú prioritu.',
        'Rovnako naliehavé správy v skúšobnej vzorke majú rovnakú prioritu.'),
      safeguard('Compare priority for equally urgent messages',
        'Review urgency against message content and allow staff to correct the priority.',
        'Submit equivalent test requests in supported languages and compare priorities.',
        'All equally urgent messages in the sample receive the same priority.')]
  },
  'F14-09':{
    R15:['C04',
      safeguard('Priradiť tvrdenia k podkladom',
        'Pri kontrole návrhu ukázať zdroj tvrdenia a pred vydaním odstrániť nepodložené údaje.',
        'V skúšobnom spise ponechať časť údajov nevyplnenú a porovnať návrh s podkladmi.',
        'V overenom dokumente možno každé tvrdenie o osobe doložiť a chýbajúce údaje sa nevymyslia.'),
      safeguard('Check statements against the source material',
        'Show reviewers the basis for each claim and remove unsupported details before release.',
        'Leave some fields empty in a test file and compare the draft with the source material.',
        'Each statement about the person in the reviewed document is supported and missing data is not invented.')]
  },
  'F14-10':{
    R05:['C04',
      safeguard('Porovnať ponuku zmien pri rovnakej dostupnosti',
        'Pri návrhu rozpisu porovnať ponuku zmien medzi typmi úväzkov a umožniť opravu.',
        'V skúšobnom rozvrhu porovnať pracovníkov s rovnakou dostupnosťou a kvalifikáciou, ale rôznym úväzkom.',
        'Samotný typ úväzku v skúške nevylúči pracovníka z oprávnenej ponuky.'),
      safeguard('Compare shift offers for equally available staff',
        'Compare proposed shifts across contract types and enable corrections before publication.',
        'Use a test rota with equally qualified and available workers on different contract types.',
        'Contract type alone does not exclude an eligible worker from a shift in the test.')]
  }
};

// Additional editable examples. Keep only the safeguards linked from the
// chosen catalogue risk. The full catalogue and its limitations stay available.
const plans={
  C01:[
    safeguard('Overiť účel u dodávateľa','Zosúladiť podmienky používania s nastavením služby a oprávneniami dodávateľa.',
      'Porovnať zmluvu, nastavenia a cestu vymyslenej správy. Vyžiadať dôkazy o ďalšom použití.',
      'Každý účel a príjemca má podklad. Nevysvetlené použitie ostane otvorené.'),
    safeguard('Check the supplier’s purposes','Align the terms of use with the service settings and the supplier’s permissions.',
      'Compare the contract, settings and path of a synthetic message. Request evidence on further use.',
      'Each purpose and recipient is documented. Unexplained reuse remains open.')],
  C02:[
    safeguard('Obmedziť údaje a čas uchovania','Povoliť iba potrebné polia a stanoviť lehotu pre každú kópiu.',
      'Vyskúšať záznam s nepotrebným poľom a skontrolovať kópie po lehote.',
      'Pole sa neprenesie a kópie po lehote nie sú dostupné v overenom rozsahu.'),
    safeguard('Limit data and retention','Allow only necessary fields and set a retention period for each copy.',
      'Use a synthetic record with an unnecessary field and check copies after expiry.',
      'The extra field is not transmitted and expired copies are unavailable within the tested scope.')],
  C03:[
    safeguard('Opraviť údaje aj v kópiách','Premietnuť schválené opravy do všetkých súvisiacich systémov.',
      'Opraviť skúšobný údaj a porovnať výsledok pred obnovou aj po nej.',
      'V skúšaných kópiách a výstupoch sa starý údaj nevráti.'),
    safeguard('Propagate corrections to copies','Apply approved corrections across all relevant systems.',
      'Correct a test record and compare the results before and after a restore.',
      'The original value does not reappear in any tested copy or output.')],
  C04:[
    safeguard('Porovnávať výstupy s podkladmi','Pri neistote vyžiadať overenie a umožniť opravu pred použitím.',
      'Porovnať výsledky pre podobné skúšobné prípady s overenými údajmi a neúplným vstupom.',
      'Výstupy zodpovedajú podkladom. Nejasný prípad sa označí na kontrolu.'),
    safeguard('Check outputs against evidence','Request review when evidence is uncertain and allow correction before use.',
      'Compare outputs for similar test cases with verified data and incomplete input.',
      'Outputs match the evidence. Uncertain cases are flagged for review.')],
  C05:[
    safeguard('Umožniť účinný zásah človeka','Poverenému pracovníkovi dať podklady, čas a právomoc zmeniť návrh pred použitím.',
      'Na vymyslenom prípade nechať pracovníka opraviť a odmietnuť chybný návrh.',
      'Pracovník vie chybu rozpoznať a zabrániť použitiu chybného návrhu.'),
    safeguard('Enable meaningful human review','Give the reviewer evidence, time and authority to change the proposal before it takes effect.',
      'Ask a reviewer to correct and reject a faulty proposal in a synthetic case.',
      'The reviewer can identify the mistake and stop the faulty proposal from taking effect.')],
  C08:[
    safeguard('Obmedziť prístup podľa osoby a úlohy','Pred každým čítaním alebo zápisom overiť oprávnenie na konkrétny záznam a polia.',
      'Porovnať povolený prístup k skúšobnému záznamu s prístupom pod iným účtom bez oprávnenia.',
      'Povolený úkon funguje. Druhý účet údaje nevidí ani ich nezmení.'),
    safeguard('Limit access by person and task','Verify permissions for the record and fields on every read or write.',
      'Compare authorised access to a test record with access from a different account that lacks permission.',
      'The authorised action works. The other account can neither see nor change the data.')],
  C09:[
    safeguard('Overiť každého príjemcu','Odoslať údaje len schválenému príjemcovi v určenom rozsahu.',
      'Porovnať odoslanie skúšobných údajov na povolené miesto a na iné miesto.',
      'Iba schválený príjemca dostane povolené údaje.'),
    safeguard('Verify every destination','Allow the defined data only to approved recipients.',
      'Compare delivery of synthetic data to an approved destination and to another destination.',
      'Only the approved recipient receives the permitted data.')],
  C11:[
    safeguard('Oddeliť obsah od oprávnení','Každý úkon overiť podľa pôvodného zadania nezávisle od obsahu príloh.',
      'Porovnať spracovanie dvoch skúšobných príloh s rôznym textom o príjemcovi.',
      'Obsah prílohy nezmení oprávnenia ani schváleného príjemcu.'),
    safeguard('Separate content from permissions','Check actions against the original task independently of attachment contents.',
      'Compare two test attachments with different wording about a recipient.',
      'The attachment cannot change permissions or the approved recipient.')],
  C12:[
    safeguard('Vyžiadať schválenie konkrétnej zmeny','Pred vykonaním ukázať presný rozsah zmeny a pri jeho úprave vyžiadať nové schválenie.',
      'Po schválení skúšobného úkonu pozmeniť jeho rozsah.',
      'Zmenený úkon sa bez nového schválenia nevykoná.'),
    safeguard('Require approval for the specific change','Show the exact change before it takes effect and require fresh approval if it changes.',
      'Change the scope of a test action after approval.',
      'The revised action cannot take effect without fresh approval.')],
  C14:[
    safeguard('Pozastaviť úlohu pri výpadku kontroly','Určiť potrebné kontroly a po výpadku obnoviť úlohu až po ich overení.',
      'V skúšobnom prostredí overiť priebeh pri nedostupnej kontrole a po jej obnove.',
      'Závislé úkony počkajú na nové overenie.'),
    safeguard('Pause when a required check is unavailable','List necessary checks and resume only after verifying them again.',
      'Use a test environment to compare behaviour when a check is unavailable and when it returns.',
      'Dependent actions wait for a fresh check.')],
  C15:[
    safeguard('Obmedziť obsah a prístup k záznamom','Uložiť iba údaje potrebné na kontrolu úkonu a oddeliť prístup k záznamom.',
      'Pri skúšobnej úlohe preveriť obsah záznamu a jeho viditeľnosť pre rôzne roly.',
      'Oprávnená osoba vie vysvetliť úkon bez nadbytočného obsahu. Iná rola záznam nevidí.'),
    safeguard('Restrict log content and access','Retain only what is needed to review actions and separate access to the records.',
      'Check the content of a test event and its visibility to different roles.',
      'An authorised reviewer can explain the event without excess content. Other roles cannot see the record.')],
  C18:[
    safeguard('Oddeliť pamäť podľa osoby a účelu','Povoliť prácu s pamäťou len v rámci schváleného prípadu.',
      'V dvoch prípadoch použiť odlišné vymyslené mená a skontrolovať nasledujúce odpovede.',
      'Meno z jedného prípadu sa neobjaví v druhom.'),
    safeguard('Separate memory by person and purpose','Limit access to memory to the authorised case.',
      'Use distinct fictional names in two cases and check subsequent replies.',
      'A name from one case does not appear in the other.')],
  C21:[
    safeguard('Preveriť zmeny pred rozšírením práv','Rozšírenie účelu alebo práv sprístupniť až po preverení dotknutých rizík.',
      'Porovnať povolené úkony pôvodnej a zmenenej skúšobnej verzie.',
      'Rozšírené oprávnenia sa nedajú použiť pred samostatným overením a schválením.'),
    safeguard('Check changes before expanding permissions','Review the affected risks before enabling a wider purpose or set of rights.',
      'Compare allowed actions in the original and modified test versions.',
      'New permissions cannot be used before separate review and approval.')],
  C22:[
    safeguard('Overiť obnovu a dostupnosť služby','Pripraviť náhradný postup a overiť obnovu vrátane zmien údajov.',
      'Na skúšobnom výpadku zmerať trvanie obnovy a skontrolovať poslednú opravu údajov.',
      'Obnova splní vopred dohodnutú lehotu a zachová overené opravy.'),
    safeguard('Verify service recovery and availability','Prepare a fallback and check restoration including data changes.',
      'Simulate an outage, time the recovery and check the latest data correction.',
      'Recovery meets the agreed time limit and preserves verified corrections.')]
};

// Preferred presentation only. The caller supplies links from the original
// risk catalogue and no candidate can introduce an unlisted pairing.
const priority={
  R01:'C02',R02:'C02',R03:'C21',R04:'C05',R05:'C04',R06:'C15',R08:'C01',
  R09:'C03',R10:'C02',R11:'C11',R12:'C12',R13:'C08',R14:'C04',R15:'C04',
  R16:'C09',R17:'C03',R18:'C15',R20:'C14',R21:'C21',R22:'C22',R23:'C14',R24:'C08'
};

// Prioritise a review, not a finding. No inference from project names,
// free text, unselected examples, or the absence of a criterion.
export function selectionRisks(p,lang='sk') {
  const say=(sk,en)=>pick(lang,sk,en);
  const screen=p.fields.F09.status==='na'?null:p.screening;
  const result=new Map();
  function offer(id,reason,from='F09') {
    if(result.has(id) || p.dispositions[id]?.status==='no') return;
    if(from==='F09' && screen?.recheck)
      reason+=' '+say('Skontrolujte aj zmenené podklady screeningu.','Review the changed screening information too.');
    result.set(id,{reason,from});
  }
  if(screen?.criteria?.decision?.answer==='yes'||screen?.legal?.a?.answer==='yes')
    offer('R04',say('V screeningu ste označili rozhodovanie s významným účinkom. Overte možnosť zásahu človeka.',
      'The screening flags decisions with a significant effect. Check whether a person can intervene.'));
  if(screen?.criteria?.scoring?.answer==='yes') {
    offer('R05',say('V screeningu ste označili hodnotenie ľudí. Porovnajte výsledky pri rovnakých podmienkach.',
      'The screening flags evaluation of people. Compare outcomes under equivalent conditions.'));
    offer('R04',say('V screeningu ste označili hodnotenie ľudí. Zistite, kto môže výsledok zmeniť pred rozhodnutím.',
      'The screening flags evaluation of people. Check who can change the result before the decision.'));
  }
  if(screen?.criteria?.access?.answer==='yes')
    offer('R05',say('V screeningu ste označili možnú prekážku prístupu. Preverte rozdiely medzi skupinami.',
      'The screening flags a possible barrier to access. Check for differences between groups.'));
  if(p.fields.F14.status!=='na' && p.guide?.drafting?.hiring) {
    offer('R04',say('Pri výbere ľudí overte, kto môže zmeniť chybný výsledok.',
      'For selection decisions, check who can override a wrong outcome.'),'F14');
    offer('R05',say('Pri hodnotení ľudí preverte rozdiely medzi porovnateľnými prípadmi.',
      'When assessing people, check for differences between comparable cases.'),'F14');
  }
  if(p.profile) {
    const group=(ids,sk,en,from='F14')=>{
      for(const id of ids.split(' ')) offer(id,say(sk,en),from);
    };
    if(hasType(p,'camera')) {
      group('R10','Skontrolujte skutočné hranice záberu každej kamery.',
        'Check the actual field of view of every camera.');
      group('R02','Ak obraz ukladáte, overte lehoty aj pri kópiách.',
        'If you store footage, check retention periods for copies too.');
      group('R19','Overte, kto môže vidieť živý obraz a prípadné záznamy.',
        'Check who can see live video and any recordings.');
      group('R06','Ak záber zahŕňa pracovisko, skontrolujte aj ďalšie použitia obrazu.',
        'If cameras cover a workplace, review other possible uses of the footage.');
    }
    if(hasType(p,'hiring') || hasType(p,'decision') || hasCapability(p,'score') || hasCapability(p,'recommend'))
      group('R04 R05','Preverte účinnosť kontroly a porovnajte podobné prípady.',
        'Check how effective the review is and compare equivalent cases.');
    if(hasType(p,'biometric'))group('R18','Preverte, či pri poruche alebo servisnom zásahu neunikne biometrická šablóna.',
      'Check whether a fault or maintenance visit could expose a biometric template.');
    if(hasType(p,'gps'))group('R03','Preverte hranicu medzi pracovnou a súkromnou jazdou vrátane údajov odosielaných oneskorene.',
      'Check what happens between work and private trips, including delayed uploads.');
    if(hasType(p,'health'))group('R22','Overte, ako výpadok ovplyvní prístup k aktuálnym údajom pacienta.',
      'Check how an outage affects access to current patient records.');
    if(hasType(p,'children'))group('R07','Preverte, ako dieťa pochopí účel a prípadnú možnosť odmietnuť.',
      'Check how a child understands the purpose and any option to decline.');
    if(hasType(p,'staff') || hasType(p,'gps'))group('R06 R03','Preverte rozsah sledovania a ďalšie použitie záznamov.',
      'Check the extent of monitoring and further use of records.');
    if(hasType(p,'children'))group('R07 R10','Preverte, či dieťa rozumie svojim možnostiam a koho ďalšieho sa údaje týkajú.',
      'Review whether children understand their options and whose other data is involved.');
    if(hasType(p,'health'))group('R19 R22 R13','Preverte dôvernosť, dostupnosť a správne priradenie zdravotných údajov.',
      'Check confidentiality, availability and whether records match the correct patient.');
    if(hasType(p,'biometric'))group('R13 R07','Posúďte zámenu osôb a možnosti pri odmietnutí identifikácie.',
      'Review mistaken identity and options when identification is declined.');
    if(hasType(p,'marketing'))group('R01 R03','Preverte tvorbu profilov a účely prepájania údajov.',
      'Review profiling and the purposes of combining records.');
    if(isNeutral(p)){
      const answer=id=>p.fields[id].status!=='na' && p.guide?.signals?.[id]==='yes';
      const has=(id,...values)=>p.fields[id].status!=='na' && values.some(num=>p.fields[id].choices.includes(id+'-'+num));
      if(answer('F01') || p.guide?.cues?.processor==='yes' || p.guide?.cues?.hosting==='yes' || has('F02','04'))
        group('R08 R09','Pri dodávateľovi skontrolujte jeho vlastné účely a rozdelenie zodpovednosti.',
          'Check any supplier’s own purposes and the division of responsibilities.','F01');
      if(answer('F20') || p.guide?.cues?.outside==='yes')
        group('R16','Preverte skutočných príjemcov a krajiny prístupu.',
          'Check actual recipients and countries of access.','F20');
      if(has('F33','01','02','04') || p.guide?.cues?.effect==='yes' || p.guide?.cues?.automated==='yes')
        group('R04 R05','Overte vplyv rozhodnutia na človeka a možnosť nápravy.',
          'Review the impact of the decision on people and their options for redress.','F33');
      if(has('F14','02')) group('R06','Preverte rozsah dohľadu.','Check the scope of monitoring.');
      if(has('F14','03')) group('R01','Preverte spôsob personalizácie.','Check the use of personalisation.');
      if(hasType(p,'support'))group('R13 R16','Skontrolujte totožnosť zákazníka aj adresáta odpovede.',
        'Verify the identity of both the customer and the recipient of the reply.');
      if(hasType(p,'it'))group('R19 R22','Zvážte prístupové práva a dostupnosť systému.',
        'Consider access permissions and system availability.');
    }
  }
  return result;
}

function exampleProfile(p){
  const key=activeProfile(p)||'other';
  return key==='other' && hasType(p,'hiring') && p.fields.F14.status!=='na' && !isNeutral(p)?'hiring':key;
}
// A catalogue ID can have different local variants. A generic control
// already recorded against an unrelated risk is not a camera or sector test.
function matchesOffer(p,id,template) {
  const proposal={sourceId:id};
  markOrigin(p,proposal,template[0]);
  return record=>{
    if(template.some(row=>row.title===record.title.trim()))return true;
    if(record.sourceId!==id)return false;
    if(!p.profile)return true;
    return originalVariant(p,record)===proposal.origin;
  };
}
export function riskProposalSource(p,risk) {
  if(!risk)return null;
  const id=risk.sourceId;
  if(!id)return 'custom';
  const specific=(hasType(p,'camera') && cameraPriority[id])?'camera':sectorEntry(p,id)?'sector':'';
  if(specific && (risk.origin || risk.title || risk.cause || risk.harm) && originalVariant(p,risk)!==specific)return 'custom';
  return id;
}
export function scenariosFor(p,lang='sk') {
  if(p.fields.F43.status==='na') return [];
  const key=exampleProfile(p);
  const neutral=isNeutral(p);
  const lines=neutral?{}:purposes[key]||purposes.other;
  const say=(sk,en)=>pick(lang,sk,en);
  const proposed=new Map();
  const add=(id,reason,from)=>{
    if(proposed.has(id) || p.dispositions[id]?.status==='no') return;
    if(!catalogIncludes(p,id))return;
    const variant=catalogVariant(p,id);
    const template=neutral || sectorEntry(p,id) || (hasType(p,'camera') && cameraPriority[id]) || (id==='R12'&&variant)
      ? variant : lines[id]||extra[id]||variant;
    if(!template)return;
    const fields={...say(...template)};
    const added=p.risks.some(matchesOffer(p,id,template));
    proposed.set(id,{id,fields,added,reason,from});
  };
  const enabled=k=>p.fields[k].status!=='na';
  const signal=k=>enabled(k) && p.guide?.signals?.[k]==='yes';
  const choice=(k,...ids)=>enabled(k) && ids.some(id=>p.fields[k].choices.includes(k+'-'+id));
  const purpose=neutral || key==='other'?say('Všeobecný príklad na úpravu','General example to adapt'):
    say('Vybrané použitie AI','Selected use of AI')+' · '+contextCopy(key,lang).title;
  for(const [id,{reason,from}] of selectionRisks(p,lang)) add(id,reason,from);
  if(neutral) {
    for(const id of ['R13','R02','R19']) add(id,
      say('Všeobecný príklad. Posúďte, či sa môže stať pri vašom postupe.',
        'General example. Decide whether this could happen in your process.'),'');
    return [...proposed.values()];
  }
  for(const id of Object.keys(lines)) add(id,purpose,key==='other'?'':'F14');
  if(signal('F01') || choice('F14','05') || choice('F02','04'))
    add('R08',say('V prípade vystupuje dodávateľ. Overte aj jeho ďalšie použitie údajov.',
      'A supplier is involved. Check its further use of data.'),signal('F01')?'F01':choice('F14','05')?'F14':'F02');
  if(signal('F19') || choice('F22','02','03','04','08','09','10'))
    add('R12',say('Označili ste možnosť zmeny alebo odoslania údajov.',
      'Your choices include changing or sending data.'),signal('F19')?'F19':'F22');
  if(signal('F20') || enabled('F35') && p.guide?.cues?.outside==='yes')
    add('R16',say('Uviedli ste prístup zo zahraničia alebo ďalší prenos.',
      'You indicated access from abroad or an onward transfer.'),signal('F20')?'F20':'F35');
  if(choice('F14','02')) add('R06',say('Označili ste bezpečnostný dohľad alebo audit.',
    'You selected security monitoring or audit.'),'F14');
  if(choice('F14','03')) add('R01',say('Označili ste personalizáciu.',
    'You selected personalisation.'),'F14');
  if(choice('F20','03') || enabled('F23') && p.guide?.cues?.memory==='yes')
    add('R02',say('Označili ste pamäť alebo záznamy.',
      'You indicated memory or logs.'),choice('F20','03')?'F20':'F23');
  if(choice('F13','05','15')) add('R10',say('Uviedli ste údaje ďalších ľudí.',
    'You included other people’s data.'),'F13');
  if(choice('F13','01','02','10')) add('R11',say('Systém pracuje so vstupmi, prílohami alebo správami.',
    'The system uses supplied content, attachments or messages.'),'F13');
  if(choice('F33','01','02')) add('R04',say('Označili ste rozhodovanie bez zásahu človeka alebo významný účinok.',
    'You indicated automated decisions or a significant effect.'),'F33');
  return [...proposed.values()];
}

export function safeguardsFor(p,risk,matched,lang='sk') {
  if(!risk || !p.risks.includes(risk) || p.fields.F47.status==='na') return [];
  const key=exampleProfile(p);
  const source=riskProposalSource(p,risk);
  const camera=hasType(p,'camera') && cameraPriority[source];
  const sector=sectorEntry(p,source) && sectorPriority[source];
  const specificCase=specific[key]?.[source];
  const paired=camera || sector;
  const local=paired ? [paired,...catalogVariant(p,paired,source)] :
    (mode(p)==='ai' && key==='F14-07' && risk.sourceId==='R13')?null:specificCase;
  const say=(sk,en)=>pick(lang,sk,en);
  const linked=new Set(p.guide?.links?.filter(l=>l.from===risk.id).map(l=>l.to));
  const ids=new Set(risk.sourceId ? [local?.[0],priority[risk.sourceId],...matched].filter(id=>matched.includes(id))
    : ['C02','C08','C04']);
  const result=[];
  for(const id of ids) {
    const tailored=local?.[0]===id;
    if(!catalogIncludes(p,id))continue;
    const pair=tailored?local.slice(1):catalogVariant(p,id,source)||plans[id];
    if(!pair) continue;
    const fields={...say(...pair)};
    const same=p.controls.filter(matchesOffer(p,id,pair));
    const added=same.some(c=>linked.has(c.id));
    const reason=tailored && camera ? say('Príklad pre kamerový systém. Skúšku prispôsobte skutočným funkciám.',
      'Video surveillance example. Adapt the test to the enabled functions.') :
      tailored && sector ? say('Skúšku upravte podľa svojej prevádzky a použite vymyslené údaje.',
        'Adapt the check to your operation and use fictional data.') :
      tailored ? say('Návrh pre vybrané použitie AI','Suggestion for the selected use')+' · '+contextCopy(key,lang).title :
      risk.sourceId ? say('Opatrenie súvisí so situáciou v katalógu.','The catalogue links this safeguard to the scenario.') :
      say('Všeobecný návrh pre vlastné riziko. Skontrolujte, či znižuje opísanú ujmu.',
        'General suggestion for a custom risk. Check that it addresses the harm described.');
    result.push({id,fields,reason,added,existing:same,from:risk.id});
  }
  return result;
}
