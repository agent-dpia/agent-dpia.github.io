// Fictional illustrations for the existing F14 choices and main questions.
// No field defaults, decision rules, legal conclusions or service lookups.
import {activityCopy} from './context-activities.js';
import {hasType} from './profile.js';
import {sectorEntry,sectorPriority} from './context-sector-risks.js';
const profiles={
  camera:{
    title:['Kamery pri vstupe','Cameras at an entrance'],
    purpose:['Pri nahlásenom neoprávnenom vstupe chceme zistiť, čo sa stalo a kto cez bránu prešiel. Na preverenie udalosti používame obraz vstupu a čas snímania.',
      'After a report of unauthorised entry, we want to establish what happened and who passed through the gate. We use entrance footage and timestamps to investigate the incident.'],
    examples:{
      F19:['Kamera sníma vstup bez zvuku. Obraz sa ukladá do miestneho rekordéra. Po nahlásení incidentu poverený pracovník vyhľadá príslušný úsek. Pri nesprávnom zábere kameru odstaví.',
        'A camera covers the entrance without sound. Footage goes to a local recorder. An authorised employee retrieves the relevant clip after a reported incident and disables the camera if its view is incorrect.'],
      F13:['V zábere sú zamestnanci a návštevníci prechádzajúci cez bránu. Zachytáva sa ich podoba, pohyb a čas prechodu.',
        'The camera captures the appearance, movements and entry times of staff and visitors passing through the gate.'],
      F01:['Sklad Príklad, s. r. o. rozhoduje o umiestnení kamier, lehotách a prístupe k záznamom. Rozsah prístupu servisnej firmy ešte preverujeme.',
        'Example Depot Ltd decides camera locations, retention periods and access to footage. We are still checking the maintenance provider’s access.'],
      F20:['Obraz ide po uzavretej sieti do rekordéra v uzamknutej miestnosti. Bežné záznamy sa prepisujú. Pri exporte evidujeme príjemcu, dôvod a termín výmazu kópie.',
        'Images travel over a closed network to a recorder in a locked room. Routine footage is overwritten. For exports, we record the recipient, reason and copy deletion date.'],
      F25:['Po dvoch krádežiach zvažujeme pri vstupe do skladu oprávnený záujem na ochrane majetku podľa čl. 6 ods. 1 písm. f) GDPR. Ešte musíme vyhodnotiť menej rušivé možnosti a dôsledky pre zamestnancov a chodcov.',
        'After two thefts, we are considering legitimate interests under GDPR Article 6(1)(f) to protect property at the warehouse entrance. We still need to weigh less intrusive options and effects on staff and passers-by.'],
      F41:['Porovnávame osvetlenie, vstupné karty a užší záber na bránu podľa toho, či pomôžu predísť incidentu alebo ho vysvetliť.',
        'We compare lighting, access cards and a narrower view of the gate to see whether they help prevent or investigate incidents.'],
      F32:['Žiadateľ môže uviesť čas a miesto prechodu. Poverená osoba vyhľadá úsek a pred sprístupnením preverí, ako ochrániť ďalšie osoby v zábere.',
        'A requester may give the time and place of entry. Authorised staff locate the clip and check how to protect other people in view before disclosure.'],
      F38:['Prehrávanie a export povoľujeme osobitne. Na skúšobných účtoch preveríme, či účet pre živý obraz dokáže otvoriť archív.',
        'Playback and export are separate permissions. Test accounts will be used to see if live-view users can open the archive.'],
      F43:['Ak záber presahuje bránu, možno z neho zistiť, kedy susedia opúšťajú svoj dom. Môže to ohroziť ich bezpečnosť.',
        'If the view extends beyond the gate, it may reveal when neighbours leave home, putting their safety at risk.'],
      F47:['Zúžime záber a zakryjeme okraj susedného pozemku. Po zmene a po reštarte preveríme živý obraz aj exportovanú kópiu.',
        'We will narrow the view and mask the edge of the neighbouring property. We will check the live feed and exported copies after the change and after restart.'],
      F51:['Zodpovednú osobu požiadame o radu k rozsahu záberu a lehote uchovávania. Stanovisko ešte nemáme.',
        'We will ask the DPO for advice on the field of view and retention. Advice is still pending.'],
      F03:['Ochrana vstupnej brány, záznam č. 12, rozmiestnenie kamier podľa plániku 2.',
        'Entrance security, record 12, camera layout drawing 2.'],
      F56:['Pred záverom o potrebe konzultácie ešte potrebujeme overiť výsledok skúšky maskovania a zostávajúce riziká pre okoloidúcich.',
        'Before deciding whether prior consultation is needed, we still need the masking test results and a review of remaining risks for passers-by.'],
      F57:['Vedúci prevádzky čaká na skúšku prepisovania záznamov a zúženia záberu. Zatiaľ nerozhodol o spustení.',
        'The operations manager is awaiting tests of overwriting and the narrower field of view. There is no launch decision yet.']
    },
    prompts:{
      F43:['Koho môže ohroziť príliš široký záber, neoprávnený export alebo sledovanie pracovníkov?',
        'Who could be harmed by an excessive field of view, an unauthorised export or staff monitoring?'],
      F47:['Ako overíte záber, prepis záznamov a oprávnenia na export?',
        'How will you check the field of view, overwriting and export permissions?']
    }
  },
  process:{
    title:['Spracovanie žiadostí','Handling requests'],
    purpose:['Chceme vybaviť žiadosť o zmenu kontaktu správnej osoby. Pôvodný kontakt a číslo záznamu použijeme na dohľadanie jej spisu.',
      'We want to update the right person’s contact details following a request. We use the previous contact details and record number to find their file.'],
    examples:{
      F19:['Žiadosť prijme podateľňa. Poverený pracovník overí podklady, upraví evidenciu a potvrdí zmenu. Pri pochybnostiach zmenu pozastaví.',
        'Reception registers the request. An authorised employee checks the evidence, updates the record and confirms the change. If unsure, they suspend the change.'],
      F13:['Evidujeme meno žiadateľa, číslo záznamu a pôvodný a nový kontakt. Pri zastúpení overíme aj oprávnenie zástupcu.',
        'We record the applicant’s name, record number and old and new contact details. If a representative applies, we verify their authority.'],
      F01:['Centrum Príklad rozhoduje o evidovaných údajoch a prístupoch. Postup pri zastúpení zabezpečuje vedúca podateľne.',
        'Example Centre decides which details to keep and who can access them. The reception manager oversees requests by representatives.'],
      F20:['Podateľňa zaeviduje žiadosť. Pracovník zmení kontakt v evidencii. Lehoty likvidácie žiadostí a záloh ešte overujeme.',
        'Reception logs the request. An employee updates the contact record. Retention for requests and backups still needs checking.'],
      F25:['Právny základ pre zmenu kontaktu a uchovávanie dokladu o zmene posudzujeme samostatne.',
        'We assess the legal basis for the update and for keeping proof of it separately.'],
      F41:['Overujeme, či stačí číslo spisu a overený kontakt. Alternatívou je osobná návšteva bez založenia kópie dokladu.',
        'We are checking whether a file number and verified contact details suffice. Another option is an in-person visit without retaining a copy of an identity document.'],
      F32:['Pri oprave skontrolujeme, či sa správny údaj dostal aj k príjemcom pôvodného záznamu.',
        'After a correction we check that the recipients of the original record have the correct information too.'],
      F38:['Zmenu môže zapísať len poverený pracovník. Preveríme to aj skúškou s odobratým oprávnením.',
        'Only authorised staff may make the change. We will test this again after revoking access.'],
      F43:['Pri zámene spisov sa môže súkromná korešpondencia dostať k cudzej osobe.',
        'Mixing up files could disclose private correspondence to someone else.'],
      F47:['Pred zápisom overíme číslo spisu aj predchádzajúci kontakt. Skúška preverí dve osoby s rovnakým menom.',
        'Before updating a record we will check the file number and previous contact details. Testing will include two people with the same name.'],
      F51:['Stanovisko zodpovednej osoby k overovaniu identity ešte očakávame.',
        'We are awaiting DPO advice on identity checks.'],
      F03:['Správa kontaktov, položka 7 v evidencii, postup verzie 1.1.',
        'Contact management, register entry 7, procedure version 1.1.'],
      F56:['Pred záverom o konzultácii preveríme zostávajúce riziko zámeny príjemcov.',
        'Before deciding on prior consultation we will check the remaining risk of mixing up recipients.'],
      F57:['Rozhodnutie o novom postupe čaká na výsledky skúšky pri zhode mien.',
        'A decision on the new procedure is pending the test involving identical names.']
    },
    prompts:{
      F43:['Komu môže nevhodné použitie, zámena alebo strata údajov uškodiť a ako?',
        'Who might be harmed by misuse, a mix-up or loss of data, and how?'],
      F47:['Ktorú príčinu ujmy riešite a ako overíte výsledok?', 'Which cause of harm are you addressing and how will you test the result?']
    }
  },
  hiring:{
    title:['Výber alebo hodnotenie ľudí','Selecting or assessing people'],
    purpose:[
      'Chceme vybrať uchádzačov na pohovor. AI porovná údaje zo životopisu s požiadavkami pracovného miesta a pridelí každému uchádzačovi skóre.',
      'We want to shortlist candidates for interviews. The AI compares each CV with the job requirements and gives each candidate a score.'],
    examples:{
      F19:['Uchádzač nahrá životopis. AI pridelí skóre od 0 do 100. Pri skóre pod 40 systém automaticky zamietne žiadosť bez kontroly človekom.',
        'An applicant uploads a CV. The AI gives it a score from 0 to 100. Below 40, the system rejects the application without human review.'],
      F13:['Zo životopisu preberáme vzdelanie a prax. Pri každej žiadosti zaznamenáme skóre aj výsledok výberu.',
        'We take education and work experience from the CV. We record the score and selection outcome for each application.'],
      F01:['Príklad Nábor, s. r. o.\nZamestnávateľ určuje požiadavky a hranicu pre postup. Uchádzači môžu kontaktovať personálne oddelenie cez náborový portál.',
        'Example Hiring Ltd\nThe employer sets the requirements and cut-off score. Applicants can reach HR through the recruitment portal.'],
      F20:['Životopis putuje z portálu k dodávateľovi. Do náborového systému sa vráti skóre a dôvody hodnotenia. Dobu uchovávania kópií ešte overíme.',
        'The portal sends a CV to the supplier. The score and reasons return to the recruitment system. We still need to check how long copies are kept.'],
      F09:['Preveríme, ako skóre ovplyvňuje postup na pohovor a či môže náborár zmeniť výsledok pred zamietnutím.',
        'We will check how the score affects interview selection and whether a recruiter can change the outcome before rejection.'],
      F25:['Samostatne posúdime právny základ pre hodnotenie žiadostí a prípadné ponechanie životopisov pre ďalší nábor.',
        'We will assess the legal basis for scoring applications separately from any retention of CVs for future vacancies.'],
      F41:['Porovnáme bodovanie životopisov s ručným overením niekoľkých požiadaviek na dané miesto.',
        'We will compare CV scoring with a manual check against a small set of job requirements.'],
      F32:['Uchádzač môže upozorniť na nezapočítanú prax. Náborár preverí životopis a vráti žiadosť na nové posúdenie.',
        'Applicants can flag experience left out of the score. A recruiter checks the CV and reopens the application for review.'],
      F38:['Prístup k životopisom majú iba náborári danej pozície. Zmenu pravidiel bodovania zaznamenávame.',
        'Only recruiters for the vacancy can open CVs. We log changes to scoring rules.'],
      F43:['Ak systém zníži skóre za prestávku v práci, uchádzači po rodičovskej dovolenke môžu prísť o pohovor aj pri rovnakej kvalifikácii.',
        'If a career break lowers the score, applicants returning from parental leave could lose an interview despite equivalent qualifications.'],
      F47:['Na dvojiciach vymyslených životopisov s rovnakou kvalifikáciou porovnáme výsledky s prestávkou v práci a bez nej.',
        'We will compare paired fictional CVs with the same qualifications, with and without a career break.'],
      F51:['Zodpovednú osobu požiadame o posúdenie, či vie náborár odhaliť a opraviť chybu ešte pred vyradením uchádzača.',
        'We will ask the DPO whether recruiters can identify and correct mistakes before candidates are screened out.'],
      F03:['HireFast, triedenie životopisov, verzia 1.0, pravidlá pre pozíciu technika.',
        'HireFast, CV screening, version 1.0, rules for the technician vacancy.'],
      F56:['Po skúškach znovu posúdime riziko neoprávneného vyradenia uchádzačov a potrebu konzultácie s úradom.',
        'After testing we will reassess the risk of unfair rejection and whether to consult the supervisory authority.'],
      F57:['Vedúca náboru čaká na porovnanie výsledkov a skúšku zásahu náborára. O spustení zatiaľ nerozhodla.',
        'The head of recruitment is waiting for the comparison and a test of recruiter intervention before deciding on launch.']
    },
    prompts:{
      F13:['Čo preberáte zo životopisu a čo o uchádzačovi odhadne AI?',
        'What comes from the CV and what does the AI infer about the applicant?'],
      F20:['Kde po skončení výberu zostanú životopisy, skóre a dôvody vyradenia?',
        'Where are CVs, scores and reasons for rejection kept after selection?'],
      F41:['Dali by sa požiadavky na miesto overiť bez bodovania celého životopisu?',
        'Could you check job requirements without scoring the entire CV?'],
      F32:['Ako môže uchádzač napadnúť vyradenie ešte pred obsadením miesta?',
        'How can an applicant challenge rejection before the job is filled?'],
      F38:['Kto vidí životopisy a kto môže meniť hranicu pre postup?',
        'Who can view CVs and who can change the cut-off score?'],
      F43:['Kto môže pre chybu alebo skreslené hodnotenie prísť o pohovor?',
        'Who could miss out on an interview because of a mistake or biased scoring?'],
      F47:['Ako skúšate, či môže náborár zmeniť výsledok pred vyradením uchádzača?',
        'How do you test whether the recruiter can change the outcome before rejection?']
    }
  },
  'F14-06': {
    title:['Interné vyhľadávanie','Internal search'],
    purpose:[
      'Podľa témy otázky chceme kolegom nájsť správny tím v Dubline. AI vyhľadá iba pracovné kontakty schválené na zverejnenie v internom adresári.',
      'We want colleagues to find the right team in Dublin by topic. The AI searches only work contacts approved for publication in the staff directory.'],
    examples:{
      F19:['Kolega vyberie tému. AI nájde v adresári príslušný tím a kolega si zvolí, koho osloví. Ak nič nenájde, zobrazí sa číslo ústredne.',
        'A colleague selects a topic. The AI finds a team in the directory and the colleague decides whom to contact. If there is no match, the switchboard number appears.'],
      F13:['Systém používa rolu prihláseného kolegu a vybranú tému. Vo výsledku môže byť meno, tím a pracovný e-mail iného zamestnanca.',
        'The system uses the signed-in colleague’s role and selected topic. Results may include another employee’s name, team and work email.'],
      F01:['Harbour Loom Demo Ltd\nFirma určuje, kto je v adresári a ktoré položky sa dajú vyhľadať. Otázky prijíma tím ochrany údajov cez interný portál.',
        'Harbour Loom Demo Ltd\nThe company decides who appears in the directory and which fields are searchable. Staff can reach the privacy team through the internal portal.'],
      F20:['Z adresára kopírujeme vybrané položky do vyhľadávacieho indexu v Dubline. Pri odchode kolegu treba overiť výmaz aj v indexe.',
        'Selected directory fields are copied to a search index in Dublin. When a colleague leaves, we need to verify removal from the index too.'],
      F09:['Preverujeme, aké údaje o zamestnancoch vyhľadávanie sprístupní a či sa naň vzťahuje zoznam úradu.',
        'We are checking which employee details the search could reveal and whether the supervisory authority’s list covers this use.'],
      F25:['Pred výberom právneho základu preveríme, v ktorých tímoch je potrebné uvádzať mená jednotlivcov.',
        'Before choosing a legal basis, we will check which teams need to list individual names.'],
      F41:['Porovnáme, či ľudia vybavia otázku rovnako rýchlo cez spoločnú schránku tímu ako cez menný kontakt.',
        'We will compare how quickly people get help using a shared team inbox or a named contact.'],
      F32:['Zamestnanec požiada cez portál o opravu kontaktu. Personálne oddelenie overí žiadosť, upraví adresár a skontroluje výsledok vyhľadávania.',
        'An employee requests a correction through the portal. HR verifies the request, updates the directory and checks the search result.'],
      F38:['Pracovné kontakty smú meniť iba poverení pracovníci. Po zmene roly preveríme, ktoré polia používateľ ešte vidí.',
        'Only authorised staff may change work contacts. After a role change we will check which fields the user can still see.'],
      F43:['Ak sa do výsledku dostane súkromné číslo, kolegovia môžu zamestnanca opakovane kontaktovať doma proti jeho vôli.',
        'If a result includes a private phone number, colleagues could repeatedly call an employee at home against their wishes.'],
      F47:['Povolíme iba schválené pracovné polia. Na skúšobných profiloch preveríme, či sa v niektorom výsledku objaví súkromné číslo.',
        'We will allow only approved work fields and check whether any search result for a test profile reveals a private number.'],
      F51:['Pred skúškou požiadame zodpovednú osobu o názor na zobrazenie mien namiesto kontaktu na tím.',
        'Before the trial we will ask the DPO when showing a name instead of a team contact is justified.'],
      F03:['Staff Finder, interný adresár, záznam č. 42, skúšobná verzia 0.9.',
        'Staff Finder, internal directory, record 42, pilot version 0.9.'],
      F56:['Po skúške prístupov znovu posúdime riziko zverejnenia súkromných čísel aj potrebu konzultácie s úradom.',
        'After the access test we will reassess the risk of disclosing private numbers and whether to consult the authority.'],
      F57:['Vedúca prevádzky čaká na porovnanie s kontaktmi na tímy a na overenie prístupov. O spustení zatiaľ nerozhodla.',
        'The operations lead is waiting for a comparison with team contacts and for access checks before deciding on launch.']
    },
    prompts:{
      F13:['Ktoré údaje vidí kolega vo výsledku a čo zostane zaznamenané o tom, kto hľadal?',
        'Which details can a colleague see, and what is recorded about the person searching?'],
      F20:['Keď zamestnanec odíde, kde všade treba odstrániť jeho kontakt?',
        'When an employee leaves, where do you need to remove their contact details?'],
      F41:['Kedy by namiesto mena stačil kontakt na tím?',
        'When would a team inbox work as well as a named contact?'],
      F32:['Ako zamestnanec dosiahne opravu aj vo výsledkoch vyhľadávania?',
        'How can an employee get a correction reflected in search results?'],
      F38:['Kto smie vyhľadávať a kto môže meniť kontakty v adresári?',
        'Who can search, and who can edit directory entries?'],
      F43:['Čo by pre zamestnanca znamenalo, keby sa zobrazilo jeho súkromné číslo?',
        'How could a private number appearing in search results affect an employee?'],
      F47:['Ako overíte, že vyhľadávanie vráti iba povolené pracovné údaje?',
        'How will you check that results contain only approved work details?']
    }
  },
  'F14-07': {
    title:['Zákaznícka podpora','Customer support'],
    purpose:[
      'Chceme zákazníkovi povedať, kde je jeho zásielka. Podľa čísla objednávky AI vyhľadá stav doručenia a pripraví odpoveď, ktorú pred odoslaním skontroluje pracovník podpory.',
      'We want to tell customers where their parcels are. The AI uses the order number to look up delivery status and drafts a reply for a support agent to review before sending.'],
    examples:{
      F19:['Zákazník sa v účte opýta na zásielku. AI načíta jej stav a navrhne odpoveď. Pracovník ju skontroluje a odošle alebo zásielku dohľadá ručne.',
        'A customer asks about a parcel through their account. The AI looks up its status and drafts a reply. A member of staff reviews and sends it or traces the parcel manually.'],
      F13:['Správa obsahuje číslo objednávky a môže uvádzať aj meno iného príjemcu. V návrhu odpovede sa môže objaviť miesto prevzatia.',
        'The message includes an order number and may name a different recipient. The draft reply could reveal a collection point.'],
      F01:['Kuriérka Démo SAS\nObchod určuje účel služby a prístupy k objednávkam. Zodpovednú osobu možno kontaktovať cez formulár obchodu.',
        'Kuriérka Démo SAS\nThe shop decides what the service is for and who can access orders. Customers can reach the DPO through the shop’s contact form.'],
      F20:['Správa ide z účtu zákazníka do podpory. Služba dostane stav zásielky a vráti návrh odpovede. Lehotu vymazania kópie u dodávateľa ešte preverujeme.',
        'The customer’s message reaches support. The service receives the parcel status and returns a draft. We are checking when the supplier deletes its copy.'],
      F09:['Preverujeme, ako často správy obsahujú veľmi osobné údaje a či sa na tento postup vzťahuje zoznam úradu.',
        'We are checking how often messages include highly personal data and whether the authority’s list covers this process.'],
      F25:['Pri odpovedi na otázku o doručení preverujeme potrebu spracovať údaje z objednávky. Použitie správ na skúšky posúdime osobitne.',
        'We are checking the basis for using order details to answer delivery enquiries. We will assess the use of messages for testing separately.'],
      F41:['Porovnáme návrh od AI s jednoduchým zobrazením stavu zásielky v účte zákazníka bez čítania obsahu správy.',
        'We will compare an AI draft with showing delivery status in the customer’s account without reading the message.'],
      F32:['Zákazník požiada o opravu cez svoj účet. Podpora overí totožnosť a objednávku, opraví chybný údaj a preverí aj kópiu u dopravcu.',
        'The customer requests a correction in their account. Support checks their identity and order, corrects the entry and checks the carrier’s copy.'],
      F38:['Pracovník má prístup len k prideleným prípadom. Skúšku prístupu k cudzej objednávke ešte musíme doložiť.',
        'Staff access is limited to assigned cases. We still need evidence that access to another customer’s order was tested.'],
      F43:['Pri zámene objednávok sa zákazník dozvie miesto prevzatia cudzej zásielky. Môže tam nečakane vyhľadať príjemcu.',
        'An order mix-up could reveal where another person will collect a parcel. Someone could use that information to approach the recipient.'],
      F47:['Pred načítaním stavu overíme, či objednávka patrí prihlásenému zákazníkovi. Na dvoch skúšobných účtoch preveríme, či sa cudzie údaje zobrazia.',
        'We will check order ownership before fetching delivery status. We will use two test accounts to see whether either can view the other’s data.'],
      F51:['Pred spustením čakáme na stanovisko zodpovednej osoby k oddeleniu účtov a výmazu správ u dodávateľa.',
        'Before launch we are awaiting the DPO’s advice on account separation and deletion of messages by the supplier.'],
      F03:['Podpora pri doručovaní zásielok, záznam č. 18, skúšobná verzia služby 1.2.',
        'Parcel support, record 18, pilot service version 1.2.'],
      F56:['Bez výsledku skúšky oddelenia účtov ešte nevieme posúdiť, či zostáva vysoké riziko a treba osloviť úrad.',
        'Pending the account separation test, we cannot yet tell whether high risk remains and prior consultation is needed.'],
      F57:['O spustení sa zatiaľ nerozhodlo. Vedúci podpory čaká na skúšku prístupov a podklady k výmazu správ.',
        'Launch is undecided. The support lead is waiting for an access test and evidence of message deletion.']
    },
    prompts:{
      F13:['Môže správa alebo odpoveď obsahovať údaje iného príjemcu zásielky?',
        'Could the message or reply include someone else’s delivery details?'],
      F20:['Kde po odoslaní ostane pôvodná správa, návrh a prípadná kópia u dodávateľa?',
        'After sending, where are the message, draft and any supplier copy kept?'],
      F41:['Stačí zákazníkovi ukázať stav objednávky bez čítania jeho správy?',
        'Could you show order status without reading the customer’s message?'],
      F32:['Ako sa oprava údajov o zásielke dostane aj k dopravcovi?',
        'How will the carrier receive a correction to delivery details?'],
      F38:['Čo bráni tomu, aby sa zobrazila objednávka z iného účtu?',
        'What prevents access to an order from another account?'],
      F43:['Komu by mohla uškodiť odpoveď s cudzou adresou alebo miestom prevzatia?',
        'Who could be harmed if a reply reveals another recipient’s address or collection point?'],
      F47:['Ako na skúšobných objednávkach overíte oddelenie účtov?',
        'How will you use test orders to verify account separation?']
    }
  },
  'F14-08': {
    title:['Triedenie požiadaviek','Sorting requests'],
    purpose:['Chceme, aby sa žiadosť dostala k správnemu tímu. AI podľa obsahu správy navrhne, kto ju má vybaviť.',
      'We want requests to reach the right team. The AI uses the message content to suggest who should handle it.'],
    examples:{
      F19:['AI prečíta predmet správy a navrhne tím. Pracovník výber overí. Nejasný prípad prevezme podateľňa.',
        'The AI reads the subject and suggests a team. A staff member checks the choice. Unclear cases go to the intake desk.'],
      F13:['Predmet e-mailu môže obsahovať meno odosielateľa aj osoby, ktorej sa sťažnosť týka. Systém pridá kategóriu.',
        'The subject line may name both the sender and the subject of a complaint. The system adds a category.'],
      F01:['Podateľňa Príklad\nOrganizácia určuje kategórie a príjemcov správ. Otázky prijíma tím ochrany údajov.',
        'Example Enquiries Office\nThe office sets categories and recipients. Its privacy team handles enquiries.'],
      F20:['Správa príde do spoločnej schránky. Po zaradení prejde do frontu vybraného tímu. Preverujeme výmaz z pôvodnej schránky.',
        'Messages move from a shared inbox to the selected team’s queue. We are checking deletion from the original inbox.'],
      F09:['Preveríme, či zlé zaradenie môže niekomu zabrániť podať žiadosť včas. Záver o DPIA ostáva otvorený.',
        'We will check whether routing errors could prevent timely applications before reaching a DPIA conclusion.'],
      F25:['Samostatne preveríme právny základ vybavenia žiadosti a použitia správ na zlepšovanie triedenia.',
        'We will check the legal bases for handling requests and for using messages to improve sorting separately.'],
      F41:['Porovnáme triedenie podľa predmetu so situáciou, keď odosielateľ vyberie tému sám.',
        'We will compare subject-based routing with letting the sender choose a topic.'],
      F32:['Po overení odosielateľa podateľňa opraví zaradenie a overí, kto ešte má prístup k správe.',
        'After verifying the sender, the intake desk corrects the category and checks who still has access.'],
      F38:['Prístup k prílohám obmedzíme na pridelený tím. Po presune žiadosti skontrolujeme pôvodné oprávnenia.',
        'We will restrict attachments to the assigned team and check the old permissions after reassignment.'],
      F43:['Ak sa dôverná sťažnosť dostane k osobe, ktorej sa týka, odosielateľ môže čeliť odvete.',
        'A sender could face retaliation if a confidential complaint reaches the person it concerns.'],
      F47:['Pri sťažnostiach zavedieme kontrolu príjemcu pred presunom. Na fiktívnej správe preveríme, či sa k nej dostane nesprávny tím.',
        'We will check recipients before routing complaints and use a dummy message to test whether the wrong team can read it.'],
      F51:['S otázkou, ako oddeliť dôverné sťažnosti, sa obrátime na zodpovednú osobu.',
        'We will ask the DPO how to separate confidential complaints.'],
      F03:['Triedenie podaní, záznam č. 14, skúšobná verzia 1.1.',
        'Request routing, record 14, pilot version 1.1.'],
      F56:['Po skúške chybného zaradenia posúdime, či riziko pre odosielateľa vyžaduje konzultáciu s úradom.',
        'After testing misrouting, we will consider whether the remaining risk to senders calls for prior consultation.'],
      F57:['Vedúci podateľne čaká na overenie prístupov k sťažnostiam. O spustení sa zatiaľ nerozhodlo.',
        'The intake manager is awaiting access checks for complaints before deciding on launch.']
    },
    prompts:{
      F13:['Čie mená alebo iné údaje môžu byť v predmete správy a prílohách?','Whose names or other details might appear in the subject and attachments?'],
      F20:['Kto vidí správu pred pridelením tímu a kto ju vidí po presune?','Who can see the message before and after routing?'],
      F41:['Stačila by téma vybraná odosielateľom?','Would a topic selected by the sender suffice?'],
      F32:['Ako môže odosielateľ požiadať o opravu chybného zaradenia?','How can the sender ask for a routing error to be corrected?'],
      F38:['Stratí pôvodný tím po presune prístup aj k prílohám?','Does the first team lose access to attachments after reassignment?'],
      F43:['Aké následky by malo oneskorenie alebo doručenie sťažnosti nesprávnej osobe?','How could a delayed or misdirected complaint affect the sender?'],
      F47:['Ako overíte, že dôverné správy dostane len určený tím?','How will you verify that only the intended team receives confidential messages?']
    }
  },
  'F14-09': {
    title:['Príprava dokumentov','Preparing documents'],
    purpose:['Chceme pracovníkom uľahčiť prípravu listu klientovi. AI použije údaje z vybraného spisu na vytvorenie návrhu.',
      'We want to help staff prepare letters to clients. The AI drafts a letter using details from the selected case file.'],
    examples:{
      F19:['Pracovník vyberie spis a vzor listu. AI pripraví návrh. Ak chýba podklad, pracovník ho pred podpisom vyžiada.',
        'A staff member selects a file and template. The AI drafts the letter. Staff request any missing information before signature.'],
      F13:['V spise sú údaje klienta aj jeho zástupcu. Návrh môže obsahovať aj zhrnutie ich vyjadrení.',
        'The file contains details of the client and their representative. The draft may summarise their statements.'],
      F01:['Kancelária Príklad\nKancelária určuje zdroje údajov a schvaľovanie listov. Otázky prijíma cez klientsky portál.',
        'Example Office\nThe office selects data sources and sets the approval process. Clients can ask questions through its portal.'],
      F20:['Údaje prejdú zo spisu do návrhu listu. Podpísaný list uložíme do spisu. Preverujeme výmaz rozpracovaných verzií.',
        'File details pass into the draft. The signed letter goes into the file. We are checking deletion of earlier drafts.'],
      F09:['Preveríme citlivosť obsahu spisov a rozsah tvorby listov. Potrebu DPIA ešte posudzujeme.',
        'We are checking file sensitivity and the volume of letters before reaching a DPIA conclusion.'],
      F25:['Overíme právny základ prípravy listu aj prípadného použitia návrhov na skúšky systému.',
        'We will check the legal basis for drafting letters and for any use of drafts in system tests.'],
      F41:['Porovnáme prácu s celým spisom a s výberom údajov potrebných pre konkrétny list.',
        'We will compare using the full file with selecting only the fields needed for the letter.'],
      F32:['Po overení žiadosti klienta pracovník opraví zdrojový údaj a vyhľadá listy, ktoré obsahujú chybu.',
        'After verifying a client’s request, staff correct the source and find letters containing the error.'],
      F38:['Návrh sprístupníme iba tímu pre daný spis. Skontrolujeme aj prístup k starším verziám.',
        'We will restrict drafts to the case team and check access to earlier versions too.'],
      F43:['Ak návrh prevezme zdravotný údaj z cudzieho spisu, iný klient sa môže dozvedieť o diagnóze dotknutej osoby.',
        'A letter that draws on the wrong file could reveal a person’s medical diagnosis to another client.'],
      F47:['Obmedzíme zdroje na vybraný spis. Na dvoch fiktívnych spisoch s rovnakým priezviskom preveríme, či sa údaje nezmiešajú.',
        'We will restrict sources to the selected file and check for mix-ups using two fictional clients with the same surname.'],
      F51:['Čakáme na stanovisko zodpovednej osoby k uchovávaniu návrhov a oddeľovaniu spisov.',
        'We are awaiting the DPO’s advice on keeping drafts and separating files.'],
      F03:['Príprava listov, záznam č. 27, skúšobná verzia 1.3.',
        'Letter drafting, record 27, pilot version 1.3.'],
      F56:['Po overení oddelenia spisov posúdime možné následky zámeny a potrebu konzultácie s úradom.',
        'After verifying file separation, we will reassess the impact of a mix-up and the need for prior consultation.'],
      F57:['Vedúca kancelárie zatiaľ čaká na skúšku zámeny spisov a pravidlá výmazu návrhov.',
        'The office manager is waiting for file separation tests and deletion rules for drafts before deciding.']
    },
    prompts:{
      F13:['Koho okrem adresáta môže návrh spomenúť?','Who else might be mentioned in the draft besides the recipient?'],
      F20:['Čo sa po podpise stane so staršími verziami listu?','What happens to earlier drafts once the letter is signed?'],
      F41:['Ktoré polia z konkrétneho spisu stačia na prípravu listu?','Which fields from this case file are enough to draft the letter?'],
      F32:['Ako nájdete všetky listy s údajom, ktorý klient žiada opraviť?','How will you find every letter containing a detail the client wants corrected?'],
      F38:['Kto môže otvoriť návrh, zmeniť ho a odoslať?','Who can open, edit and send the draft?'],
      F43:['Ako by zámena spisov zasiahla oboch klientov?','How would a file mix-up affect both clients?'],
      F47:['Ako overíte, že návrh čerpá len z vybraného spisu?','How will you verify that the draft uses only the selected case file?']
    }
  },
  'F14-10': {
    title:['Plánovanie pracovných úloh','Scheduling work'],
    purpose:['Chceme rozdeliť pracovné úlohy podľa dostupnosti ľudí v tíme. AI z údajov o zmenách a potrebných zručnostiach pripraví návrh rozpisu.',
      'We want to assign work according to team availability. The AI uses shift times and required skills to propose a schedule.'],
    examples:{
      F19:['Vedúca zadá úlohy na týždeň. AI navrhne rozpis podľa dostupnosti. Vedúca vyrieši kolízie a potvrdí rozdelenie.',
        'The manager enters the week’s tasks. The AI suggests a schedule based on availability. The manager resolves clashes and confirms assignments.'],
      F13:['Systém používa meno, dostupnosť a zručnosti pracovníka. Vytvára návrh úloh pre jednotlivé zmeny.',
        'The system uses staff names, availability and skills to propose assignments for each shift.'],
      F01:['Dielňa Príklad\nZamestnávateľ určuje pravidlá prideľovania úloh. Pracovníci sa môžu obrátiť na personálne oddelenie.',
        'Example Workshop\nThe employer sets assignment rules. Staff can contact HR with questions.'],
      F20:['Údaje o dostupnosti prídu z kalendára. Po schválení rozpisu dostanú pracovníci svoje úlohy. Výmaz starších návrhov ešte preverujeme.',
        'Availability comes from a calendar. Staff receive their assignments after approval. We are checking when old schedules are deleted.'],
      F09:['Posudzujeme postavenie zamestnancov a vplyv rozpisu na ich pracovné podmienky. Záver o DPIA zostáva otvorený.',
        'We are assessing the position of employees and the effect on working conditions before deciding whether a DPIA is needed.'],
      F25:['Overíme právny základ plánovania zmien a osobitne prípadného hodnotenia výkonu.',
        'We will check the basis for scheduling shifts separately from any use for performance evaluation.'],
      F41:['Porovnáme rozpis podľa voľných termínov s rozpisom, ktorý využíva aj podrobnosti z kalendára.',
        'We will compare using free time slots alone with using additional calendar details.'],
      F32:['Pracovník nahlási nesprávnu dostupnosť v portáli. Vedúca overí opravu v kalendári aj v návrhu rozpisu.',
        'An employee reports incorrect availability in the portal. The manager checks the correction in the calendar and proposed schedule.'],
      F38:['Vedúca upravuje rozpis svojho tímu. Pri presune medzi tímami overíme, kto ešte vidí pôvodný kalendár.',
        'Managers edit their own team schedules. When staff move teams, we will check who can still see the previous calendar.'],
      F43:['Chybná dostupnosť môže pracovníka opakovane vyradiť zo zmien s príplatkom a znížiť jeho príjem.',
        'Incorrect availability could repeatedly exclude a worker from higher-paid shifts and reduce their income.'],
      F47:['Pred zverejnením umožníme kontrolu dostupnosti. Na skúšobnom rozpise overíme, či sa po oprave upraví aj ponuka zmien.',
        'Staff will be able to check availability before publication. We will test whether a correction changes the shifts offered.'],
      F51:['Zodpovednú osobu požiadame o stanovisko k údajom z kalendára a možnosti napadnúť pridelenie úlohy.',
        'We will ask the DPO about calendar data and how staff can challenge an assignment.'],
      F03:['Plánovanie zmien, záznam č. 31, skúšobná verzia 0.8.',
        'Shift planning, record 31, pilot version 0.8.'],
      F56:['Kým nepreveríme následky chybného rozpisu na príjem pracovníkov, potreba konzultácie s úradom zostáva otvorená.',
        'Until we assess how scheduling errors could affect pay, the need for prior consultation remains open.'],
      F57:['O spustení rozhodne vedúca prevádzky po preverení opráv dostupnosti a pripomienok pracovníkov.',
        'The operations lead will decide on launch after reviewing availability corrections and staff feedback.']
    },
    prompts:{
      F13:['Vidí systém len voľné termíny, alebo aj dôvody neprítomnosti?','Does the system see only availability or also reasons for absence?'],
      F20:['Kam sa po schválení dostane rozpis a kto si môže uložiť kópiu?','Where does the approved schedule go and who can save a copy?'],
      F41:['Na ktoré úlohy stačí poznať iba voľné termíny?','For which tasks would free time slots alone be enough?'],
      F32:['Ako pracovník opraví dostupnosť alebo spochybní pridelenie úlohy?','How can staff correct availability or challenge an assignment?'],
      F38:['Môže vedúci vidieť kalendár iného tímu?','Can managers see another team’s calendar?'],
      F43:['Ako môže chyba v rozpise ovplyvniť príjem alebo odpočinok pracovníka?','Could a scheduling error affect pay or rest time?'],
      F47:['Ako otestujete, že oprava dostupnosti ovplyvní aj rozdelenie zmien?','How will you test whether corrected availability changes shift allocation?']
    }
  },
  other: {
    title:['Iný účel','Other purpose'],
    purpose:['Chceme ľuďom pomôcť zistiť, čo ešte chýba v ich žiadosti. AI porovná vyplnené polia so zoznamom potrebných údajov a navrhne, čo doplniť.',
      'We want to help applicants identify missing information. The AI compares the completed fields with a checklist and suggests what to add.'],
    examples:{
      F19:['Človek otvorí svoju žiadosť a požiada o kontrolu. AI navrhne doplnenia. Ak si človek nevie rady, obráti sa na pracovníka.',
        'An applicant opens a form and requests a check. The AI suggests additions. A staff member can help if anything is unclear.'],
      F13:['Systém číta obsah žiadosti. Niektoré polia sa môžu týkať aj osoby, ktorá žiadateľa zastupuje.',
        'The system reads the application. Some fields may refer to a representative acting for the applicant.'],
      F01:['Centrum Príklad\nCentrum rozhoduje, ktoré polia sa kontrolujú. Otázky prijíma cez kontaktné miesto.',
        'Example Centre\nThe centre decides which fields to check. Its help desk handles enquiries.'],
      F20:['Žiadosť sa otvorí v portáli. Výsledok kontroly sa zobrazí žiadateľovi. Preverujeme, či po zatvorení formulára ostane kópia.',
        'The portal displays the form and the result to the applicant. We are checking whether a copy remains after the form is closed.'],
      F09:['Preveríme, koho môže nesprávna rada odradiť od podania žiadosti. Potreba DPIA ostáva otvorená.',
        'We will check who might be discouraged from applying by incorrect advice. The need for a DPIA remains open.'],
      F25:['Posúdime právny základ kontroly formulára aj prípadného uchovania výsledku.',
        'We will assess the legal basis for checking the form and for any retention of the result.'],
      F41:['Porovnáme návrhy AI s jednoduchým upozornením na prázdne polia.',
        'We will compare AI suggestions with simple prompts for empty fields.'],
      F32:['Po overení totožnosti pomôžeme žiadateľovi opraviť údaje v portáli a preveríme, či sa zmena prejavila aj vo výsledku.',
        'After verifying identity, staff will help correct the form and check that the result reflects the change.'],
      F38:['Prístup má mať iba žiadateľ alebo jeho zástupca. Overíme aj postup pri odvolaní zastúpenia.',
        'Only the applicant or their representative should have access. We will check what happens when representation ends.'],
      F43:['Chybná rada môže človeka viesť k zbytočnému uvedeniu citlivého údaja.',
        'Incorrect advice could prompt a person to share sensitive information unnecessarily.'],
      F47:['Návrhy obmedzíme na stanovené polia. Na skúšobných žiadostiach overíme, či systém žiada aj údaje navyše.',
        'We will limit suggestions to specified fields and check sample forms for requests for unnecessary information.'],
      F51:['Na stanovisko zodpovednej osoby k rozsahu kontroly ešte čakáme.',
        'We are awaiting the DPO’s advice on the scope of the checks.'],
      F03:['Kontrola žiadostí, záznam č. 12, skúšobná verzia 1.0.',
        'Application checks, record 12, pilot version 1.0.'],
      F56:['Po skúškach posúdime zostávajúce riziká pre žiadateľov a potrebu konzultácie s úradom.',
        'After testing we will assess the remaining risks to applicants and the need for prior consultation.'],
      F57:['Vedúci centra čaká na výsledky skúšok. Rozhodnutie o spustení ešte nepadlo.',
        'The centre manager is awaiting test results before deciding on launch.']
    },
    prompts:{
      F13:['O kom sa môže systém dozvedieť niečo aj nepriamo?','Whose details could the system learn indirectly?'],
      F20:['Kde po ukončení úlohy môžu zostať kópie?','Where could copies remain after the task ends?'],
      F41:['Ktorú časť úlohy viete vybaviť s menším množstvom údajov?','Which part of the task could use less data?'],
      F32:['Ako sa oprava prejaví vo výstupoch a kópiách?','How will a correction reach outputs and copies?'],
      F38:['Ako po zmene oprávnení skontrolujete prístup k údajom?','How will you check access after permissions change?'],
      F43:['Komu by mohol chybný výsledok najviac uškodiť a ako?','Who could be most affected by a wrong result and how?'],
      F47:['Ktorá skúška ukáže, či opatrenie chráni dotknutého človeka?','Which test would show whether the safeguard protects the person affected?']
    }
  }
};

export function contextCopy(key,lang='sk',p=null) {
  const profile=typeof key==='string' && Object.hasOwn(profiles,key) ? profiles[key] : profiles.other;
  const i=lang==='en'?1:0;
  const select=rows=>Object.fromEntries(Object.entries(rows).map(([field,pair])=>[field,pair[i]]));
  const copy={title:profile.title[i],purpose:profile.purpose[i],examples:select(profile.examples),prompts:select(profile.prompts)};
  // Until an AI purpose has been chosen, illustrate the underlying activity.
  // An explicit choice of how AI is used takes precedence over that example.
  if(key!=='process' && key!=='other')return copy;
  const camera=key==='other' && hasType(p,'camera')?contextCopy('camera',lang):null;
  const activity=activityCopy(p,lang);
  if(!camera && !activity)return copy;
  copy.title=camera?.title||activity.title;
  copy.purpose=camera?.purpose||activity.purpose;
  copy.examples.F19=camera?.examples.F19||activity.workflow;
  if(key==='other') {
    copy.examples.F19+=' '+(i?'The role of AI and who checks its output still need to be described.':
      'Úlohu AI a zodpovednosť za kontrolu jej výstupu ešte treba opísať.');
    return copy;
  }
  // Keep the remaining illustrations independent of the contact-change
  // example used when no particular activity is known.
  const say=(sk,en)=>i?en:sk;
  Object.assign(copy.examples,{
    F13:activity.source,
    F01:say('Naša organizácia určuje účel, rozsah údajov aj lehoty. Rozdelenie úloh pri podpore ešte overujeme.',
      'Our organisation sets the purpose, data scope and retention periods. Support roles still need checking.'),
    F20:[activity.source,activity.action,say('Miesta uloženia kópií a lehoty výmazu ešte preverujeme.',
      'We are still checking where copies are stored and when they are erased.')].join(' '),
    F25:say('Osobitne posudzujeme právny základ hlavného účelu a uchovávania dokladov o vykonaných úkonoch.',
      'We are checking the legal basis for the main purpose separately from the basis for keeping evidence of actions taken.'),
    F41:say('Porovnávame výsledky s postupom, ktorý používa menej údajov a neukladá celú históriu.',
      'We compare results with a process that uses fewer details and avoids storing the full history.'),
    F47:say('V skúšobnej evidencii overíme, či pracovník otvorí iba záznamy, ktoré potrebuje.',
      'We will use a test register to check that each member of staff can open only the records they need.'),
    F51:say('Ešte čakáme na stanovisko zodpovednej osoby k rozsahu údajov a menej rušivému postupu.',
      'We are awaiting DPO advice on the data required and a less intrusive alternative.'),
    F03:copy.title+say(', položka 7 v evidencii, postup verzie 1.1.',', register entry 7, procedure version 1.1.'),
    F56:say('Najprv preveríme, či ochrana funguje a či aj po jej zavedení ostáva vysoké riziko.',
      'We will first check whether safeguards work and whether a high risk remains.'),
    F57:say('Pred rozhodnutím o spustení vedenie čaká na výsledky skúšok.',
      'Management is awaiting test results before deciding on launch.')
  });
  const id=Object.keys(sectorPriority).find(id=>sectorEntry(p,id));
  if(id){
    const locale=i?'en':'sk';
    const {cause,harm}=sectorEntry(p,id)[locale];
    copy.examples.F43=cause+' '+harm;
    copy.examples.F47=sectorEntry(p,sectorPriority[id])[locale].method;
  }
  return copy;
}
