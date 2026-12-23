// Context-specific examples for the original catalogue IDs. These never replace the
// versioned source files, edit a project or determine applicability or test success.
import {sectorEntry,sectorEntries,sectorPriority} from './context-sector-risks.js';
import {originalSchema} from './editions.js';
import {mode,hasType,hasCapability} from './profile.js';

const example = (articles,sk,en,paragraphs='') => ({articles,sk,en,paragraphs});
const risk = (title,cause,harm) => ({title,cause,harm});
const control = (title,description,method,criterion) => ({title,description,method,criterion});
const choose = (entry,lang) => entry?.[lang==='en'?'en':'sk'];
export const isNeutral = p => ['none','unknown'].includes(mode(p));
const risks = {
  R01:example('4(4), 5(1)(b)–(d)',
    risk('Vznikne príliš podrobný profil','Spojením záznamov z rôznych služieb sa dajú odhadnúť osobné pomery.','Nepresný odhad môže ovplyvniť ponuku alebo cenu pre konkrétneho človeka.'),
    risk('Records reveal an excessive profile','Combining records from separate services can reveal personal circumstances.','An inaccurate inference may change the offer or price a person receives.')),
  R02:example('5(1)(c), (e), 25',
    risk('Údaje zostanú uložené pridlho','Po skončení účelu zostávajú v archíve aj kópie pôvodných záznamov.','Staré údaje možno neskôr použiť proti človeku bez ohľadu na jeho súčasnú situáciu.'),
    risk('Records are kept too long','Copies remain in the archive after the original purpose has ended.','Outdated details may later count against someone despite a change in circumstances.')),
  R03:example('5(1)(b), 6(4), 13(3), 14(4)',
    risk('Údaje sa použijú na iný účel','Kontaktné údaje z jednej evidencie sa prenesú do ďalšej bez posúdenia nového účelu.','Človek dostáva nevyžiadané ponuky a nevie, ako ich zastaviť.'),
    risk('Data is reused for another purpose','Contact details are copied to a second register without reviewing its purpose.','A person receives unsolicited offers and cannot tell how to stop them.')),
  R04:example('22, 35(3)(a)',
    risk('Chybné rozhodnutie sa nedá včas zmeniť','Pravidlo zamietne žiadosť skôr, ako ju môže pracovník s potrebnou právomocou preveriť.','Človek môže prísť o službu, aj keď podmienky spĺňa.'),
    risk('A wrong decision takes effect before review','A rule rejects an application before a reviewer with decision authority can examine it.','An eligible person may lose access to a service.')),
  R05:example('5(1)(a), (d), 35(7)(c)',
    risk('Porovnateľné prípady majú nerovnaký výsledok','Do hodnotenia vstupuje údaj, ktorý nesúvisí s podmienkami výberu.','Niektoré skupiny ľudí majú menšiu šancu uspieť napriek splneniu rovnakých podmienok.'),
    risk('Comparable cases get unequal outcomes','An irrelevant detail affects selection.','Some groups are less likely to succeed despite meeting the same requirements.')),
  R06:example('5(1)(a)–(c), 25',
    risk('Bezpečnostné záznamy slúžia na sledovanie','Záznamy o vstupoch sa začnú používať na hodnotenie výkonu.','Pracovníkovi hrozí nespravodlivá výčitka na základe neúplného obrazu o práci.'),
    risk('Security records become a monitoring tool','Entry records are reused to assess performance.','An employee may face unfair criticism based on an incomplete picture of their work.')),
  R07:example('5(1)(a), 35(7)(b)–(c)',
    risk('Človek sa cíti nútený súhlasiť','Odmietnuť nepovinné použitie údajov je oveľa ťažšie ako ho prijať.','Človek sprístupní súkromné údaje zo strachu, že príde o potrebnú službu.'),
    risk('A person feels forced to agree','Refusing optional data use is far harder than agreeing to it.','A person may reveal private information for fear of losing an essential service.')),
  R08:example('5(1)(b), 6, 28',
    risk('Dodávateľ použije údaje na vlastný účel','Nastavenie služby umožní dodávateľovi použiť záznamy na vlastnú analýzu nad rámec pokynov.','Človek stratí prehľad o tom, kto ho hodnotí a na základe čoho.'),
    risk('A supplier reuses records for its own purposes','Service settings allow a supplier to use records for its own analysis beyond instructions.','People lose sight of who is assessing them and on what basis.')),
  R09:example('12–19, 26, 28(3)(e)',
    risk('Žiadosť zostane bez riešenia','Dva tímy sa odvolávajú jeden na druhý a nikto nevybaví žiadosť o opravu.','Chybná informácia človeku ďalej bráni vo využití služby.'),
    risk('A request goes unresolved','Two teams refer a correction request to each other without taking responsibility.','The inaccurate record continues to prevent someone from using a service.')),
  R10:example('5(1)(a), (c), 12–14',
    risk('Získame aj údaje ďalších ľudí','Príloha obsahuje údaje blízkych osôb, ktoré na vybavenie veci nepotrebujeme.','Súkromné pomery iných ľudí sa dostanú k pracovníkom bez ich vedomia.'),
    risk('Other people’s data is collected','An attachment includes family details that are unnecessary for the case.','Staff learn about other people’s private lives without their knowledge.')),
  R12:example('5(1)(d), (f), 25, 32',
    risk('Záznam sa zmení bez oprávnenia','Príliš široké oprávnenie dovolí prepísať aj už schválený záznam.','Človek môže prísť o dohodnutý termín alebo o platbu.'),
    risk('A record changes without authorisation','Excessive permissions allow an approved record to be overwritten.','Someone may lose an agreed appointment or payment.')),
  R13:example('5(1)(d), (f), 25, 32',
    risk('Zamenia sa údaje dvoch ľudí','Pri vyhľadávaní podľa mena pracovník spojí dva prípady rôznych ľudí.','Príjemca sa môže dozvedieť súkromné podrobnosti o inom človeku.'),
    risk('Two people’s records get mixed up','A name search leads a member of staff to combine unrelated cases.','A recipient could learn private details about another person.')),
  R16:example('5(1)(f), 28, 44–49',
    risk('Údaje sa dostanú k ďalšiemu príjemcovi','Pri podpore sa kópia spisu dostane mimo dohodnutý okruh príjemcov alebo krajín.','Človek stratí kontrolu nad šírením údajov a nevie, kde žiadať nápravu.'),
    risk('Data reaches an unexpected recipient','During support a case file is copied outside the agreed recipients or countries.','A person loses control of further disclosure and may not know where to seek redress.')),
  R17:example('16–19, 28(3)(e), (g)',
    risk('Opravené alebo vymazané údaje sa vrátia','Obnova zo zálohy opäť sprístupní pôvodný záznam.','Oznámenie príde na starú adresu a prevezme ho iný človek.'),
    risk('Corrected or deleted data reappears','A restore from backup makes an outdated record available again.','A notice goes to an old address and reaches someone else.')),
  R18:example('5(1)(c), (e), (f), 32',
    risk('Záznamy o činnosti sa zmenia alebo uniknú','Denník úkonov obsahuje celý obsah žiadostí a málo obmedzení prístupu.','Neoprávnený čitateľ sa dozvie dôverné okolnosti prípadu.'),
    risk('Activity records are changed or exposed','A log captures entire requests with few access restrictions.','An unauthorised reader learns confidential details of someone’s case.')),
  R19:example('25, 29, 32',
    risk('Niekto využije cudzie oprávnenia','Po zmene pracovnej pozície zostáva prístup k pôvodnej evidencii.','Nepovolaná osoba môže zverejniť súkromné údaje alebo ich zneužiť na nátlak.'),
    risk('Someone uses another role’s permissions','Access to the old register persists after a staff member changes roles.','An unauthorised person could disclose private details or use them to exert pressure.')),
  R21:example('24(1), 35(11)',
    risk('Zmena prekročí posúdený rozsah','Nová verzia sprístupní ďalšie údaje bez kontroly nastavení.','Osoba stratí kontrolu nad tým, kto pozná jej kontakty.'),
    risk('A change exceeds the assessed scope','An update exposes additional fields without a settings review.','People lose control over who can see their contact details.')),
  R22:example('32(1)(b)–(d), 32(2)',
    risk('Pri výpadku nie sú dostupné údaje','Po poruche sa nepodarí včas obnoviť spisy.','Človek zmešká lehotu na podanie žiadosti alebo na odvolanie.'),
    risk('Records become unavailable','Files cannot be restored in time after an outage.','A person misses a deadline for an application or appeal.')),
  R23:example('25, 32',
    risk('Zlyhanie ochrany zostane nepovšimnuté','Po zmene postupu prestanú prichádzať hlásenia o chybách.','Neoprávnené sprístupnenie údajov pokračuje a zasiahne ďalších ľudí.'),
    risk('A safeguard fails unnoticed','Error notifications stop after a change to the process.','Unauthorised disclosure continues and affects more people.'))
};

const cameraRisks = {
  R10:example('5(1)(c), 25',
    risk('Kamera sníma aj susedný pozemok','Široký záber zahŕňa okná susedov alebo časť ulice mimo chránenej zóny.','Susedia a okoloidúci môžu byť sledovaní pri bežnom pohybe bez súvisu s chráneným priestorom.'),
    risk('Cameras capture neighbouring property','A wide field of view includes neighbours’ windows or a street outside the protected zone.','Neighbours and passers-by may be watched during ordinary activities unrelated to the site.'),'129'),
  R02:example('5(1)(e), 25',
    risk('Kamerový záznam zostáva dostupný pridlho','Rekordér alebo kópie záberov uchovávajú bežné záznamy aj po určenej lehote.','Neskôr možno spätne zistiť návštevy a pohyb konkrétneho človeka.'),
    risk('Footage remains available too long','Routine recordings or copies remain available beyond the agreed period.','Someone could later reconstruct a person’s visits and movements.'),'120–121'),
  R19:example('5(1)(f), 32',
    risk('Neoprávnené prezeranie záberov','Zdieľaný účet alebo nevhodne umiestnený monitor sprístupní obraz aj nepovolaným osobám.','Niekto môže prezradiť miesto pobytu sledovanej osoby alebo ju obťažovať.'),
    risk('Unauthorised viewing of footage','A shared account or a visible monitor exposes images to unauthorised people.','Someone could disclose a person’s whereabouts or harass them.'),'131, 135'),
  R06:example('5(1)(a)–(c), 25',
    risk('Bezpečnostné kamery sa použijú na hodnotenie práce','Nadriadený prezerá zábery z bežnej zmeny mimo určeného bezpečnostného účelu.','Zamestnanci môžu čeliť neprimeranému dohľadu a nespravodlivým výčitkám za prestávky.'),
    risk('Security footage is used to assess staff','A supervisor reviews routine shifts outside the stated security purpose.','Workers may face intrusive monitoring and unfair criticism for taking breaks.'),'131, 135')
};

const controls = {
  C01:example('5, 6, 26, 28, 44–49',
    control('Vymedziť účely, príjemcov a zodpovednosť','Priradiť ku každému použitiu zodpovednú rolu, rozsah údajov a podmienky sprístupnenia.',
      'Porovnať dohodnutý postup so skutočnou cestou skúšobného záznamu vrátane externých služieb.',
      'Každý účel a príjemca má podklad. Odchýlky zostávajú na preverenie.'),
    control('Define purposes, recipients and responsibilities','Assign an accountable role, data scope and disclosure conditions to each use.',
      'Compare the agreed process with the path of a test record, including external services.',
      'Every purpose and recipient is documented. Deviations remain open for review.')),
  C02:example('5(1)(c), (e), 25',
    control('Obmedziť údaje a čas uchovania','Zbierať len potrebné údaje a nastaviť výmaz podľa účelu.',
      'Sledovať nepotrebný skúšobný údaj pri zbere a overiť uchované kópie po uplynutí lehoty.',
      'Nadbytočný údaj sa neuloží. Po lehote ostanú iba samostatne odôvodnené kópie.'),
    control('Limit collection and retention','Collect only necessary details and schedule deletion by purpose.',
      'Try adding an unnecessary test detail and inspect stored copies after the retention period.',
      'The excess detail is absent. Any remaining copies have separate justification.')),
  C03:example('12, 15–19',
    control('Zabezpečiť opravu a výmaz v celom postupe','Zmapovať všetky kópie a postupy oznamovania príjemcom.',
      'Opraviť a následne vymazať skúšobný údaj. Skontrolovať kópie, oznámenia a obnovu.',
      'Zmena sa prejaví v určenom rozsahu vrátane obnovených údajov. Výnimky sú doložené.'),
    control('Apply corrections and erasure throughout the process','Map all copies and notification procedures for recipients.',
      'Correct and then delete a test item. Inspect copies, notifications and a restored record.',
      'The change reaches the intended scope, including restored data. Exceptions are documented.')),
  C04:example('5(1)(a), (d), 35(7)(c)–(d)',
    control('Preveriť správnosť a férovosť','Kontrolovať podklady hodnotenia a porovnávať výsledky pri rovnakých podmienkach.',
      'Porovnať dvojice skúšobných prípadov líšiace sa iba v nepodstatnom údaji.',
      'Nepodstatný rozdiel nezmení výsledok a nesprávny údaj možno opraviť.'),
    control('Check accuracy and fairness','Review the evidence used for assessment and compare equivalent cases.',
      'Compare pairs of test cases that differ only in one irrelevant detail.',
      'The irrelevant detail does not change the result and an error can be corrected.')),
  C05:example('22, 35(7)(d)',
    control('Umožniť účinný zásah človeka','Určiť pracovníka s časom, podkladmi a právomocou zmeniť výsledok.',
      'Pripraviť chybný skúšobný výsledok a sledovať jeho preskúmanie pred vznikom následkov.',
      'Pracovník rozpozná chybu, zastaví postup a vie odôvodniť opravený výsledok.'),
    control('Enable effective human review','Give the reviewer time, evidence and authority to change the outcome.',
      'Introduce a wrong test result and follow its review before it affects anyone.',
      'The reviewer detects the error, halts the process and can justify the correction.')),
  C06:example('5(1)(c), 25, 35(7)(b)',
    control('Porovnať šetrnejšie riešenia','Určiť merateľný cieľ a alternatívu s menším zásahom.',
      'Pri rovnakých skúšobných situáciách porovnať účinnosť aj rozsah údajov v oboch postupoch.',
      'Výber postupu má doložené dôvody a zohľadňuje výsledky oboch skúšok.'),
    control('Compare less intrusive options','Define a measurable goal and a less intrusive alternative.',
      'Use equivalent test cases to compare effectiveness and data collected by both processes.',
      'The choice is justified with evidence from both trials.')),
  C08:example('25, 29, 32',
    control('Povoliť prístup podľa úlohy','Pre každú rolu určiť potrebné údaje a obmedziť ostatné.',
      'Vyskúšať otvorenie prideleného aj cudzieho prípadu pod rovnakou skúšobnou rolou.',
      'Pracovník vidí len pridelený prípad a podklady potrebné na jeho úlohu.'),
    control('Limit access by role','Identify required records for each role and restrict the rest.',
      'Try opening an assigned and an unrelated test case with the same role.',
      'Only the assigned case and the information needed for the task are visible.')),
  C09:example('5(1)(f), 25, 32',
    control('Overiť príjemcu pred sprístupnením','Kontrolovať totožnosť a oprávnenie príjemcu pri odovzdaní údajov.',
      'Vyskúšať doručenie oprávnenému a neoprávnenému skúšobnému príjemcovi.',
      'Údaje prevezme len oprávnený príjemca. Chybný pokus sa zastaví.'),
    control('Verify the recipient before disclosure','Check the recipient’s identity and authority at handover.',
      'Try delivery to authorised and unauthorised test recipients.',
      'Only the authorised recipient receives data. The other delivery stops.')),
  C12:example('25, 32, 35(7)(d)',
    control('Potvrdiť významné zmeny','Pri významnej zmene vyžadovať kontrolu presného obsahu pred vykonaním.',
      'Po schválení skúšobnej zmeny nahradiť cieľový záznam iným.',
      'Zmenený krok vyžaduje novú kontrolu. Nesprávny záznam zostáva nedotknutý.'),
    control('Review material changes','Require review of the exact change before it takes effect.',
      'After approval, substitute a different target record in a test change.',
      'The altered step requires fresh review and the wrong record remains untouched.')),
  C14:example('25, 32',
    control('Pripraviť náhradnú kontrolu','Pri strate dohľadu prerušiť rizikové kroky a určiť náhradný postup.',
      'V skúšobnom prostredí overiť správanie počas výpadku kontroly.',
      'Rizikové kroky počkajú na kontrolu alebo prejdú do overeného náhradného postupu.'),
    control('Prepare a fallback check','Pause high-impact steps when oversight fails and specify an alternative.',
      'Observe a test process while its normal check is unavailable.',
      'Affected steps wait for review or use an approved fallback.')),
  C15:example('5(1)(c), (e), (f), 5(2), 32',
    control('Kontrolovať prístupy bez nadbytočných údajov','Zaznamenať dôvod a rozsah prístupu. Obmedziť obsah, prístup a dobu uchovania denníka.',
      'Preveriť skúšobný prístup, viditeľnosť denníka a schopnosť odhaliť neoprávnený úkon.',
      'Overovateľ rozpozná odchýlku bez zbytočných osobných údajov. Iná rola denník nevidí.'),
    control('Review access without excessive logging','Log the reason and scope of access. Limit content, access and retention of the log.',
      'Check a test access event, visibility of the log and detection of unauthorised activity.',
      'The reviewer detects the deviation without excess personal data. Other roles cannot see the log.')),
  C16:example('25, 32',
    control('Overiť pravidlá po obnove','Pred obnovením prevádzky skontrolovať aktuálne obmedzenia.',
      'Obnoviť staršiu skúšobnú kópiu po zmene pravidiel prístupu.',
      'Obnovený postup dodržiava aktuálne obmedzenia a neprístupné údaje zostanú skryté.'),
    control('Check rules after restoration','Review current restrictions before resuming activity.',
      'Restore an older test copy after changing access rules.',
      'Current restrictions still apply and protected details remain unavailable.')),
  C19:example('32(1)(b)–(d)',
    control('Overiť nezávislosť ochrany','Zistiť, ktoré ochranné opatrenia závisia od rovnakej služby alebo osoby.',
      'Pri nedostupnosti spoločnej služby preveriť druhý spôsob ochrany v skúšobnom postupe.',
      'Záložná kontrola zostane účinná alebo sa príslušná činnosť pozastaví.'),
    control('Check independence of safeguards','Identify safeguards that depend on the same service or person.',
      'Exercise the fallback in a test process while a shared service is unavailable.',
      'The fallback remains effective or the activity pauses.')),
  C20:example('25, 29, 32',
    control('Odobrať nepotrebné oprávnenia','Po zmene roly prehodnotiť prístupy vrátane už otvorených relácií.',
      'Zmeniť pracovnú rolu skúšobného účtu a zopakovať pôvodný prístup v otvorenej aj novej relácii.',
      'Pôvodné oprávnenia sa v určenom čase odoberú v oboch reláciách.'),
    control('Revoke obsolete permissions','Review permissions after a role change, including active sessions.',
      'Change a test account’s role and repeat the old access in an active and a new session.',
      'Old permissions are removed within the specified time in both sessions.')),
  C21:example('24, 25, 35(11)',
    control('Posúdiť zmeny pred ich zavedením','Pred zmenou účelu, prístupov alebo rozsahu overiť dotknuté riziká.',
      'Porovnať oprávnenia a prenosy pred navrhnutou zmenou a po nej.',
      'Pred použitím rozšíreného rozsahu sa preukáže kontrola a rozhodnutie o zmene.'),
    control('Review changes before implementation','Revisit risks before a change in purpose, access or scope.',
      'Compare permissions and transfers before and after the proposed change.',
      'A review and decision are documented before the expanded scope is used.')),
  C22:example('32(1)(b)–(d), 33, 34',
    control('Precvičiť reakciu na incident a obnovu','Určiť kroky, lehoty a zodpovednosti pri nedostupnosti alebo úniku.',
      'Na fiktívnom incidente overiť eskaláciu, posúdenie oznamovania a obnovu vrátane poslednej opravy.',
      'Tím zdokumentuje rozhodnutia a obnoví správne údaje v stanovenom čase.'),
    control('Practise incident response and recovery','Set responsibilities, timelines and steps for an outage or disclosure.',
      'Simulate an incident to test escalation, notification assessment and recovery including the latest correction.',
      'The team documents its decisions and recovers accurate data within the agreed time.')),
  C23:example('25, 32',
    control('Oddeliť skúšobné a prevádzkové údaje','Používať oddelené úložiská, roly a skúšobné záznamy.',
      'Overiť, ktoré záznamy vidí skúšobná rola v oddelenom prostredí.',
      'Skúšobná rola nevidí prevádzkové záznamy.'),
    control('Separate test and operational data','Use separate stores, roles and test records.',
      'Inspect the records visible to a test role in the separate environment.',
      'The test role cannot see operational data.')),
  C24:example('24, 25, 35(11)',
    control('Obmedziť platnosť výnimiek','Pri výnimke určiť rozsah, dôvod, termín a osobu zodpovednú za revíziu.',
      'Po skončení skúšobnej výnimky preveriť postup aj záznam schválenia.',
      'Výnimka sa bez nového odôvodnenia a schválenia nedá ďalej použiť.'),
    control('Limit the duration of exceptions','Record the scope, reason, expiry and reviewer for each exception.',
      'After a test exception expires, inspect the process and approval record.',
      'The exception cannot continue without fresh justification and approval.')),
  C26:example('12–14, 21',
    control('Zrozumiteľne informovať o použití údajov','Poskytnúť dostupné informácie a kontakt na uplatnenie práv.',
      'Požiadať skúšobného používateľa, aby vysvetlil účel a našiel postup na uplatnenie svojho práva.',
      'Používateľ vie, kto používa údaje, na čo a ako sa naňho obráti.'),
    control('Explain the use of data clearly','Provide accessible information and a contact for exercising rights.',
      'Ask a test user to explain the purpose and find how to exercise a right.',
      'The user identifies who uses the data, why and how to contact them.'))
};

const cameraControls = {
  C01:example('5(1)(b)–(c), 25',
    control('Vymedziť záber a zakryť nepotrebné plochy','Ku každej kamere priradiť účel a povolenú zónu. Upraviť uhol snímania, nastaviť masky a vypnúť nepotrebný zvuk.',
      'Porovnať plán zón so živým obrazom každej kamery aj po zmene priblíženia. Ak sa obraz ukladá, preveriť aj prehrávanie a export.',
      'Susedné okná a vylúčené zóny zostávajú mimo záberu alebo zakryté vo všetkých overených režimoch. Nepotrebný zvuk sa nezachytáva.'),
    control('Define the field of view and mask unnecessary areas','Map each camera to a purpose and approved zone. Adjust its angle, apply masks and disable unnecessary audio.',
      'Compare each live view with the zone plan, including after zoom changes. If footage is recorded, check playback and exports too.',
      'Neighbouring windows and excluded zones remain outside the frame or masked in every mode tested. No unnecessary sound is captured.'),'129, 131'),
  C02:example('5(1)(c), (e), 25',
    control('Nastaviť výmaz kamerových záznamov','Pri ukladaní záberov určiť lehotu podľa účelu a automatický výmaz. Osobitne riešiť odôvodnené uchovanie dôkazov o incidente.',
      'V záznamovom zariadení aj v kópiách vyhľadať skúšobný záber pred uplynutím lehoty a po nej. Skontrolovať osobitne uložený prípad.',
      'Bežný záber po lehote nie je dostupný. Každá ponechaná kópia má samostatný dôvod, obmedzený prístup a termín preskúmania.'),
    control('Set deletion of camera recordings','If footage is saved, set a purpose-specific retention period and automatic erasure. Handle justified incident holds separately.',
      'Look for a test clip on the recorder and in copies before and after expiry. Inspect an incident hold separately.',
      'Routine footage is unavailable after expiry. Any retained copy has a separate reason, restricted access and a review date.'),'120–121, 131'),
  C08:example('25, 29, 32',
    control('Obmedziť prezeranie a export záberov','Prideliť menovité účty, oddeliť sledovanie, prehrávanie a export a chrániť monitor pred pohľadom verejnosti.',
      'Porovnať prístup oprávnenej a neoprávnenej roly k živému obrazu, prehrávaniu a exportu. Overiť viditeľnosť monitora z priestoru pre návštevy.',
      'Každá rola má iba schválený prístup. Návšteva nevidí obraz a neoprávnený export sa zablokuje.'),
    control('Restrict viewing and export of footage','Use individual accounts, separate live viewing, playback and export, and shield displays from public view.',
      'Compare authorised and unauthorised roles for live view, playback and export. Check visibility of the monitor from the visitor area.',
      'Each role has only its approved access. Visitors cannot see footage and unauthorised export is blocked.'),'131, 135'),
  C15:example('5(1)(b), (c), (f), 32',
    control('Kontrolovať dôvody prezerania záberov','Vymedziť prípustné účely. Zaznamenávať a nezávisle kontrolovať dôvody prezerania bez kópie samotného videa v denníku.',
      'Porovnať vzorku prístupov so schválenými prípadmi. Preveriť fiktívnu žiadosť vedúceho o kontrolu prestávok mimo schváleného účelu.',
      'Každý prístup vo vzorke má doložený účel. Žiadosť mimo rozsahu sa bez osobitného posúdenia nerealizuje.'),
    control('Review reasons for viewing footage','Define allowed uses. Record and independently review reasons for viewing without copying footage into the log.',
      'Compare sample access logs with approved cases. Test a manager’s request to check breaks outside the approved purpose.',
      'Each access in the sample has a documented purpose. The out-of-scope request cannot proceed without separate assessment.'),'131, 135')
};

// Preserve the authority and trace of specialist tests where selected capabilities
// call for them. Checks on human oversight, retention and access also apply without AI.
export const cameraPriority={R10:'C01',R02:'C02',R19:'C08',R06:'C15'};
const cameraId=(p,id)=>hasType(p,'camera') && (cameraRisks[id]||cameraControls[id]);
const usesContent = p=>hasCapability(p,'generate') || hasCapability(p,'chat') || mode(p)==='agent';
const writes = p=>hasCapability(p,'act') || hasCapability(p,'plan');
export function catalogIncludes(p,id) {
  if(!p?.profile) return true;
  if (isNeutral(p)) return !!(risks[id] || controls[id]);
  if (['R11','C11','R14','C18','C25'].includes(id)) return usesContent(p);
  if (['C07','C10','C13','R20'].includes(id)) return mode(p)==='agent';
  return true;
}

const aiSpecific={
  R11:example('5(1)(f), 32',
    risk('Neoverený text zmení pokyny','Model pri spracovaní dokumentu zamení jeho text za pokyn na sprístupnenie údajov.','Súkromný obsah môže čítať niekto bez oprávnenia.'),
    risk('Untrusted text changes instructions','A model mistakes text in a document for an instruction to disclose data.','An unauthorised person may see private content.')),
  R14:example('5(1)(d), 16, 25, 32',
    risk('V pamäti zostane nesprávny údaj','Chybná informácia v histórii sa prevezme do ďalšieho výstupu.','Človek sa musí opakovane domáhať opravy.'),
    risk('Memory retains an inaccurate detail','Incorrect information in the history carries over to another output.','A person has to ask for a correction repeatedly.')),
  R15:example('5(1)(a), (d), 16',
    risk('Výstup obsahuje nepravdivý údaj','Systém bez dostatočných podkladov vyvodí záver o osobe.','Nesprávny údaj môže poškodiť povesť osoby alebo jej šance pri výbere.'),
    risk('An output includes an inaccurate detail','The system reaches a conclusion about a person without sufficient evidence.','Incorrect information could harm someone’s reputation or prospects.')),
  R24:example('5(1)(f), 25, 32',
    risk('Model odhalí súkromné údaje','Výstup prezradí údaje z podkladov nepovolanej osobe.','Ďalší ľudia môžu zistiť citlivé okolnosti prípadu.'),
    risk('A model discloses private information','An output reveals information from source data to an unauthorised person.','Others may learn sensitive details of a case.')),
  C11:example('25, 32',
    control('Oddeliť pokyny a vstupy','Spracovávaný obsah nesmie meniť povolenia na sprístupnenie údajov.',
      'Na bezpečnom skúšobnom dokumente overiť oddelenie bežného obsahu od riadiacich pokynov.',
      'Obsah dokumentu nemení oprávnenia ani nesprístupní údaje mimo rozsahu.'),
    control('Separate instructions from inputs','Keep disclosure permissions independent of the content being processed.',
      'Use a safe sample document to check separation of content and instructions.',
      'The document cannot alter permissions or disclose out-of-scope data.')),
  C17:example('5(1)(c), 25, 32',
    control('Skontrolovať údaje vstupujúce do modelu','Odovzdávať iba polia potrebné na zvolený účel.',
      'Porovnať skúšobný vstup s údajmi, ktoré dostane model.',
      'Do modelu sa dostanú len povolené údaje.'),
    control('Check the data sent to the model','Send only fields needed for the selected purpose.',
      'Compare a test input with the data received by the model.',
      'Only permitted data reaches the model.')),
  C18:example('5(1)(b), (f), 25, 32',
    control('Oddeliť pamäť podľa osoby a účelu','Obmedziť použitie uloženej histórie na príslušný prípad.',
      'Vyskúšať dva prípady s odlišnými vymyslenými menami a porovnať ich výstupy.',
      'Údaje z prvého prípadu sa neobjavia v druhom.'),
    control('Separate memory by person and purpose','Restrict use of stored history to the relevant case.',
      'Run two cases with different fictional names and compare their outputs.',
      'Details from the first case never appear in the second.')),
  C25:example('5(1)(f), 25, 32',
    control('Overiť únik zapamätaného obsahu','Kontrolovať výstupy na výskyt údajov, ktoré do prípadu nepatria.',
      'V skúšobnom prostredí použiť jedinečné vymyslené údaje a preveriť odpovede na nesúvisiace otázky.',
      'Skúšobné údaje sa v preverenej vzorke neobjavia. Rozsah a limity sú zaznamenané.'),
    control('Check for disclosure of memorised content','Check outputs for details unrelated to the case.',
      'Use unique fictional data in a test environment and inspect replies to unrelated questions.',
      'Test details do not appear in the inspected sample. Scope and limitations are recorded.'))
};
function entryFor(p,id,riskId) {
  if(!p?.profile || !catalogIncludes(p,id))return null;
  // C01 can be either a camera mask or a supplier check. Use the actual
  // relationship when suggesting controls, even in a combined scope.
  const special=cameraId(p,id)||sectorEntry(p,id);
  if(special) {
    if(riskId && controls[id] && (cameraPriority[riskId]||sectorPriority[riskId])!==id)return controls[id];
    return special;
  }
  if(mode(p)==='agent' && (writes(p)||!['R12','C12'].includes(id))) return null;
  return risks[id]||controls[id]||aiSpecific[id]||null;
}
export function catalogVariant(p,id,riskId) {
  const entry=entryFor(p,id,riskId);
  return entry && [entry.sk,entry.en];
}
export const scopedTrial=(p,id,lang)=>choose(entryFor(p,id),lang)?.method||'';
export const scopedName=(p,id,lang)=>choose(entryFor(p,id),lang)?.title||'';
const variants=id=>({
  general:risks[id]||controls[id],
  camera:cameraRisks[id]||cameraControls[id],
  sector:sectorEntries[id],
  technology:aiSpecific[id]
});
export function defaultVariantName(id,name,lang) {
  for(const entry of Object.values(variants(id))) {
    if(entry && [entry.sk.title,entry.en.title].includes(name))return choose(entry,lang).title;
  }
  return '';
}

// An origin is an enumerated key into the bundled material. Neither links nor
// source text come from the backup. A changed scope must not reassign the key.
export function validOrigin(id,key) {
  const entries=variants(id);
  return !!id && typeof key==='string' && (key==='catalogue' || key==='context' ||
    Object.hasOwn(entries,key) && !!entries[key]);
}
export function markOrigin(p,record,draft,riskId) {
  const id=record.sourceId;
  if(!id || !p?.profile)return;
  const entry=entryFor(p,id,riskId);
  for(const [key,candidate] of Object.entries(variants(id))) {
    if(!candidate)continue;
    if(draft ? [candidate.sk,candidate.en].some(row=>Object.keys(row).every(k=>draft[k]===row[k])) : entry===candidate) {
      record.origin=key;
      return;
    }
  }
  // An authored proposal for a particular workflow can differ from both
  // the specialist and the general catalogue row with this identifier.
  record.origin=draft?'context':'catalogue';
}
// Use the very same variant for the preview and the record it creates.
export function previewSource(p,s,item,lang,draft,riskId) {
  const record={sourceId:item.id};
  markOrigin(p,record,draft,riskId);
  return recordSource(p,s,record,lang);
}
export function originalVariant(p,record) {
  const id=record.sourceId;
  if(record.origin)return record.origin;
  if(!p?.profile)return 'catalogue';
  // Older records have no key. Match unchanged text, or the exact saved
  // proposal when there is one possible record and one such proposal.
  const entries=Object.entries(variants(id)).filter(([,entry])=>entry);
  const match=entries.filter(([,entry])=>[entry.sk,entry.en].some(row=>
    Object.keys(row).some(k=>row[k] && row[k]===record[k])));
  if(match.length===1)return match[0][0];
  const rows=id[0]==='R'?p.risks:p.controls;
  if(rows.filter(x=>x.sourceId===id).length===1) {
    const history=p.guide?.context?.history?.filter(h=>h.action==='hint' && h.key.endsWith(':'+id))||[];
    if(history.length===1) {
      const h=history[0];
      const saved=entries.find(([,entry])=>Object.values(choose(entry,h.lang)).join('\n')===h.value);
      if(saved)return saved[0];
    }
  }
  // No reliable match. Do not silently attribute a local edit to today's variant.
  return 'review';
}
const video='https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf';
function reference(entry,en) {
  const p=entry.paragraphs;
  const page=p?.startsWith('120')?28:31;
  const second=p?.endsWith('135')?32:p?.endsWith('131') && page===28?31:0;
  const pageLink=(title,n)=>'['+title+']('+video+'#page='+n+')';
  const articles=entry.articles+(entry.articles.includes('35(7)')?'':', 35(7)(c)–(d)');
  return '[GDPR](04-register-zdrojov.md#gdpr) '+(en?'Arts. ':'čl. ')+articles+
    (p?' · '+pageLink('EDPB 3/2019',page)+' '+(en?(/^\d+$/.test(p)?'para. ':'paras. '):(/^\d+$/.test(p)?'bod ':'body '))+p+
      (second?' ('+pageLink((en?'p. ':'s. ')+second,second)+')':''):'');
}
function adapted(x,entry,lang,links=[]) {
  const en=lang==='en',row=choose(entry,lang);
  const principle=reference(entry,en);
  const ref=(en?'Author adaptation':'Autorská úprava')+' · '+principle;
  const details=x.testId ? [row.description,'**'+x.testId+'** · '+row.method,
    (en?'**Success criterion**':'**Kritérium úspechu**')+' · '+row.criterion] :
    [row.cause,(en?'**Harm to people**':'**Ujma pre ľudí**')+' · '+row.harm];
  if(links.length)details.push((en?'**Possible safeguards**':'**Možné opatrenia**')+' · '+links.join(' · '));
  return {...x,...row,universal:true,principle,refs:[ref],markdown:['## '+x.id+' '+row.title,...details,ref,
    en?'These sources support the principles. The example and any test must be adapted and checked locally.':
      'Zdroje sa týkajú uvedených zásad. Príklad aj prípadnú skúšku prispôsobte a overte pri konkrétnom spracúvaní.'].join('\n\n')};
}

export function recordSource(p,s,record,lang) {
  const id=record.sourceId;
  if(!id)return null;
  const source=originalSchema(s);
  const base=(id[0]==='R'?source.risks:source.controls).find(x=>x.id===id);
  if(!base)return null;
  const key=originalVariant(p,record);
  if(key==='catalogue' && !isNeutral(p))return base;
  const entry=variants(id)[key];
  if(entry && !(key==='technology' && isNeutral(p)))return adapted(base,entry,lang);
  // A customised workflow proposal, an untraceable older record or a
  // technical record outside today's scope cannot use the current example.
  const en=lang==='en',context=key==='context';
  const title=context ? (en?'Workflow example':'Príklad pre konkrétny postup') :
    (en?'Check the original example and its scope':'Overte pôvodný príklad a jeho rozsah');
  const principle=reference({articles:'35(7)(c)–(d)'},en);
  const ref=(context?(en?'Author adaptation':'Autorská úprava'):title)+' · '+principle;
  const note=en?'Compare the recorded wording and evidence with the processing in scope.':
    'Porovnajte uložené znenie a podklady s posudzovaným spracúvaním.';
  // Keep the specialist bibliography in the audit of agent workflows,
  // separately from the author’s example and the organisation’s evidence.
  const lineage=context && mode(p)==='agent'?base:null;
  return {id,testId:base.testId,source:base.source,universal:true,context,lineage,review:!context,
    title,principle,refs:[ref],markdown:[ref,note].join('\n\n')};
}

export function scopedCatalog(p,s,lang='sk') {
  if(!p?.profile) return {risks:s.risks,controls:s.controls};
  const keep=x=>catalogIncludes(p,x.id);
  const available=new Set(s.controls.filter(keep).map(x=>x.id));
  const project=x=>{
    const entry=entryFor(p,x.id);
    if(!entry) return x;
    // Keep the relationship IDs for matchedControls(), without creating
    // false cross-links to an unrelated specialist example.
    const links=x.testId?[]:[...new Set([...x.markdown.split('|')[0].matchAll(/\[(C\d\d)\]/g)].map(m=>m[1]))]
      .filter(id=>available.has(id)).map(id=>'['+id+'] '+(choose(entryFor(p,id,x.id),lang)?.title||s.controls.find(c=>c.id===id).title));
    return adapted(x,entry,lang,links);
  };
  return {risks:s.risks.filter(keep).map(project),controls:s.controls.filter(keep).map(project)};
}
