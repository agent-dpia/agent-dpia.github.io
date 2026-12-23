// Fictional fragments for steps 1 and 2. A profile orders the options. It
// never inserts a purpose, selects a flow or decides what was actually used.
import {hasType} from './profile.js';

const part=(sk,en,description,translation)=>({labels:[sk,en],sentences:[description,translation]});
const sample=(title,purpose,trigger,source,action,review,fallback)=>({
  title,purpose,flow:{trigger,source,action,review,fallback}
});

// Do not infer the technology, purpose or decision maker from the title of a
// project. The combined attendance example requires both explicit selections.
const activities={
  attendance:sample(
    ['Overenie dochádzky odtlačkom','Fingerprint attendance checks'],
    ['Chceme overiť, kto zaznamenáva príchod na zmenu. Porovnanie odtlačku so šablónou má obmedziť použitie cudzej karty. Ešte preveríme, či postačí samotná karta.',
      'We want to verify who is clocking in. Comparing a fingerprint with a template is intended to limit use of another worker’s card. We will check if the card alone would suffice.'],
    part('Príchod na zmenu','Arrival for a shift','Zamestnanec pri príchode priloží kartu a prst k čítačke.',
      'An employee presents a card and a finger to the reader on arrival.'),
    part('Odtlačok a šablóna ku karte','Fingerprint and template linked to the card',
      'Čítačka použije aktuálny odtlačok a uloženú šablónu držiteľa karty.',
      'The reader uses the current fingerprint and the cardholder’s stored template.'),
    part('Porovnanie a zápis času','Comparison and time entry',
      'Po zhode sa do dochádzky zapíše číslo zamestnanca a čas príchodu.',
      'After a match, the attendance register records the employee number and arrival time.'),
    part('Kontrola vedúcim zmeny','Shift supervisor check',
      'Vedúci skontroluje nezrovnalosti pred odovzdaním dochádzky mzdovému oddeleniu.',
      'The supervisor checks discrepancies before submitting attendance records to payroll.'),
    part('Náhradný zápis príchodu','Alternative clock-in',
      'Pri nezhode môže pracovník nahlásiť príchod vedúcemu, ktorý overí totožnosť a doplní záznam.',
      'If matching fails, the employee can report to the supervisor, who verifies their identity and records arrival.')),
  biometric:sample(
    ['Overenie vstupu do laboratória','Laboratory access checks'],
    ['Pri vstupe do laboratória chceme overiť, že kartu používa jej držiteľ. Zvažujeme porovnanie odtlačku prsta s jeho šablónou a preveríme aj iné možnosti.',
      'At the laboratory door we want to check that the person entering owns the access card. We are considering matching a fingerprint to the holder’s template and will assess alternatives.'],
    part('Vstup s kartou','Card entry','Pri vstupe do laboratória držiteľ predloží kartu.',
      'The cardholder presents a card at the laboratory entrance.'),
    part('Odtlačok a uložená šablóna','Fingerprint and stored template',
      'Čítačka načíta odtlačok prsta a šablónu spojenú s kartou.',
      'The reader obtains a fingerprint and the template associated with the card.'),
    part('Overenie zhody','Match check','Zariadenie porovná odtlačok so šablónou a zobrazí výsledok.',
      'The device compares the fingerprint with the template and displays the result.'),
    part('Overenie oprávnenia na vstup','Access entitlement check',
      'Pracovník recepcie pred vstupom preverí aj platnosť oprávnenia.',
      'Reception staff also check that access permission is valid before admitting the person.'),
    part('Iný spôsob overenia','Alternative identity check',
      'Pri nezhode recepcia ponúkne iný spôsob overenia totožnosti a preverí príčinu.',
      'If matching fails, reception offers another identity check and investigates the cause.')),
  gps:sample(
    ['Pridelenie zásielky podľa polohy','Dispatch by location'],
    ['Dispečer potrebuje vybrať dostupné vozidlo blízko miesta prevzatia zásielky. Na porovnanie použije aktuálnu polohu vozidiel počas rozvozu.',
      'A dispatcher needs an available vehicle near a parcel collection point. They compare the current locations of vehicles on delivery shifts.'],
    part('Začiatok rozvozu','Start of delivery shift','Vodič na začiatku rozvozu zapne pracovný režim.',
      'The driver enables work mode at the start of the delivery shift.'),
    part('Poloha vozidla a čas','Vehicle location and time','Zariadenie GPS odošle polohu vozidla, čas a číslo vozidla.',
      'The GPS unit sends the vehicle location, time and vehicle identifier.'),
    part('Mapa dostupných vozidiel','Available vehicles on a map',
      'Dispečing zobrazí dostupné vozidlá pri mieste prevzatia.',
      'The dispatch screen shows available vehicles near the collection point.'),
    part('Pridelenie dispečerom','Dispatcher assignment','Dispečer vyberie vodiča a zadá mu zásielku.',
      'The dispatcher selects a driver and assigns the parcel.'),
    part('Neaktuálna poloha','Outdated location','Ak poloha nie je aktuálna, dispečer overí dostupnosť telefonicky.',
      'If the location is outdated, the dispatcher checks availability by phone.')),
  staff:sample(
    ['Kontrola dochádzky','Attendance review'],
    ['Chceme pred spracovaním mzdy vysvetliť rozdiely medzi rozpisom a skutočnou dochádzkou zamestnancov. Potrebujeme preto poznať zmenu a čas príchodu aj odchodu.',
      'We want to resolve differences between planned shifts and staff attendance before processing payroll. We compare each shift with the employee’s arrival and departure times.'],
    part('Začiatok a koniec zmeny','Start and end of shift','Zamestnanec pri príchode aj odchode priloží kartu.',
      'An employee presents a card when starting and ending a shift.'),
    part('Dochádzka a rozpis','Attendance and roster','Evidencia obsahuje číslo zamestnanca, časy a plánovanú zmenu.',
      'The register contains the employee number, clock times and scheduled shift.'),
    part('Porovnanie s rozpisom','Comparison to roster','Systém zobrazí rozdiely oproti rozpisu.',
      'The system displays differences from the roster.'),
    part('Preverenie so zamestnancom','Review with employee','Vedúci vysvetlí rozdiely so zamestnancom pred úpravou dochádzky.',
      'The supervisor discusses discrepancies with the employee before changing attendance records.'),
    part('Chýbajúci záznam','Missing entry','Ak zápis chýba, vedúci overí čas aj podľa ďalších podkladov.',
      'If an entry is missing, the supervisor checks the time against other evidence.')),
  health:sample(
    ['Výber liečby v ambulancii','Choosing treatment at a clinic'],
    ['Lekár potrebuje pri výbere liečby poznať aktuálne výsledky vyšetrení a alergie pacienta, aby znížil riziko nežiaducej reakcie.',
      'To reduce the risk of an adverse reaction, the doctor needs current test results and the patient’s allergy history when choosing treatment.'],
    part('Príchod na vyšetrenie','Patient visit','Pacient príde na vyšetrenie do ambulancie.',
      'A patient attends the clinic for examination.'),
    part('Výsledky a alergie','Results and allergies','Lekár otvorí výsledky vyšetrení a údaje o alergiách v dokumentácii pacienta.',
      'The doctor opens test results and allergy information in the patient’s record.'),
    part('Porovnanie s nálezom','Comparison with examination findings','Lekár porovná údaje s aktuálnym nálezom.',
      'The doctor compares the information with the current examination findings.'),
    part('Rozhodnutie lekára','Clinical decision','Ošetrujúci lekár vyberie a zaznamená ďalší postup.',
      'The treating doctor selects and records the next steps.'),
    part('Neúplná dokumentácia','Incomplete health record','Chýbajúce údaje overí lekár u pacienta alebo v pôvodnom náleze.',
      'The doctor checks missing information with the patient or against the original findings.')),
  children:sample(
    ['Vyzdvihnutie dieťaťa z družiny','After-school collection'],
    ['Škola chce odovzdať dieťa len osobe oprávnenej na vyzdvihnutie. Na overenie potrebuje poznať dieťa, jeho účasť v družine a zoznam oprávnených osôb.',
      'The school wants to release a child only to an authorised person. Staff check the child’s identity, attendance at the after-school club and the authorised collection list.'],
    part('Príchod do družiny','Arrival at the club','Vychovávateľ zaznamená príchod dieťaťa do družiny.',
      'A staff member records the child’s arrival at the after-school club.'),
    part('Zoznam oprávnených osôb','Authorised collection list','Zákonný zástupca poskytne mená osôb, ktoré smú dieťa vyzdvihnúť.',
      'A parent or guardian provides the names of people authorised to collect the child.'),
    part('Kontrola pri vyzdvihnutí','Collection check','Pri odchode vychovávateľ overí totožnosť osoby a porovná ju so zoznamom.',
      'At collection, staff verify the person’s identity against the list.'),
    part('Potvrdenie odchodu','Confirm departure','Vychovávateľ odovzdá dieťa po overení a zaznamená čas odchodu.',
      'After verification, staff release the child and record the time of departure.'),
    part('Neznáma osoba','Unknown person','Pri nezhode vychovávateľ pred odovzdaním dieťaťa kontaktuje zákonného zástupcu.',
      'If details do not match, staff contact the parent or guardian before releasing the child.')),
  hiring:sample(
    ['Pozvanie na pohovor','Shortlisting for interview'],
    ['Chceme vybrať uchádzačov, ktorí spĺňajú požiadavky voľného miesta. Porovnáme relevantnú prax a kvalifikáciu zo životopisu s požiadavkami pozície.',
      'We want to shortlist applicants who meet the job requirements. We compare relevant experience and qualifications from each CV with those requirements.'],
    part('Prihláška na miesto','Job application','Uchádzač sa prihlási na voľné pracovné miesto.',
      'An applicant applies for a vacancy.'),
    part('Údaje zo životopisu','CV details','Personalista vyhľadá v životopise prax a kvalifikáciu.',
      'A recruiter finds relevant experience and qualifications in the CV.'),
    part('Porovnanie s požiadavkami','Job requirement check','Personalista porovná podklady s požiadavkami pozície.',
      'The recruiter compares the evidence with the job requirements.'),
    part('Výber vedúcim tímu','Selection by team lead','Vedúci tímu vyberie uchádzačov na pohovor.',
      'The team lead selects applicants for interview.'),
    part('Chýbajúce podklady','Missing application details','Ak prax nie je jasná, personalista požiada uchádzača o doplnenie.',
      'If experience is unclear, the recruiter asks the applicant for more information.')),
  decision:sample(
    ['Posúdenie výšky poistného','Assessing an insurance premium'],
    ['Poisťovňa chce stanoviť poistné pre konkrétne vozidlo. Pri posúdení žiadosti zohľadní aj predchádzajúce škody poistníka.',
      'The insurer wants to set a premium for a particular vehicle. It considers the policyholder’s previous claims when assessing the application.'],
    part('Žiadosť o poistenie','Insurance application','Žiadateľ požiada o ponuku poistenia vozidla.',
      'An applicant requests a vehicle insurance quote.'),
    part('Predchádzajúce škody','Claims history','Poisťovňa vyhľadá záznamy o škodách žiadateľa.',
      'The insurer retrieves the applicant’s claims history.'),
    part('Výpočet poistného','Premium calculation','Systém podľa sadzobníka vypočíta návrh poistného.',
      'The system calculates a proposed premium using the tariff.'),
    part('Posúdenie pracovníkom','Staff assessment','Pracovník preverí podklady a môže návrh pred odoslaním upraviť.',
      'An employee reviews the evidence and may change the proposal before it is sent.'),
    part('Sporný údaj o škode','Disputed claim','Pri námietke pracovník preverí pôvodný záznam a prepočíta ponuku.',
      'If challenged, the employee checks the original claim and recalculates the quote.')),
  marketing:sample(
    ['Ponuky podľa nákupov','Offers based on purchases'],
    ['Obchod chce posielať zákazníkom ponuky podľa toho, aký druh tovaru kupovali. Na rozdelenie do skupín používa kategórie nákupov.',
      'The shop wants to send customers offers based on the kinds of products they bought. It uses purchase categories to group customers.'],
    part('Príprava kampane','Campaign preparation','Obchod pripraví ponuku pre skupinu zákazníkov.',
      'A retailer prepares an offer for a group of customers.'),
    part('Kategórie nákupov','Purchase categories','Z evidencie nákupov získa kategórie tovaru a číslo zákazníka.',
      'Purchase records provide product categories and a customer number.'),
    part('Zaradenie do skupiny','Customer grouping','Podľa nákupov systém navrhne skupinu príjemcov kampane.',
      'The system suggests recipients for the campaign based on purchases.'),
    part('Kontrola príjemcov','Recipient review','Pred odoslaním pracovník overí okruh príjemcov a námietky proti marketingu.',
      'Before sending, staff check the recipients and any objections to marketing.'),
    part('Nejasné oprávnenie kontaktovať','Unclear permission to contact','Pri pochybnostiach pracovník adresu vyradí do preverenia.',
      'If unsure, staff remove the address pending review.')),
  support:sample(
    ['Stav zásielky','Delivery status'],
    ['Chceme zákazníkovi oznámiť, kde je jeho zásielka. Podľa čísla objednávky a overeného kontaktu vyhľadáme správny záznam.',
      'We want to tell a customer where their parcel is. We use the order number and verified contact details to find the right record.'],
    part('Otázka k zásielke','Delivery enquiry','Zákazník sa opýta na doručenie zásielky.',
      'A customer asks about parcel delivery.'),
    part('Číslo objednávky a kontakt','Order number and contact details','Pracovník podpory získa od zákazníka číslo objednávky a overí kontakt.',
      'A support worker obtains the order number from the customer and verifies their contact details.'),
    part('Vyhľadanie zásielky','Parcel lookup','Pracovník nájde stav zásielky v evidencii dopravcu.',
      'The worker looks up the parcel’s status in the carrier’s records.'),
    part('Odpoveď zákazníkovi','Reply to customer','Pracovník overí príjemcu a oznámi mu stav zásielky.',
      'The worker verifies the recipient and reports the delivery status.'),
    part('Nezhoda údajov','Details do not match','Pri nezhode podporu prevezme poverený kolega bez sprístupnenia adresy.',
      'If details differ, an authorised colleague takes over without disclosing the address.')),
  it:sample(
    ['Vyhľadanie pracovného kontaktu','Work contact lookup'],
    ['Zamestnanci potrebujú nájsť kolegu zodpovedného za konkrétnu agendu. Interný adresár obsahuje meno, tím a pracovný kontakt.',
      'Employees need to find the colleague responsible for a particular service. The internal directory lists names, teams and work contact details.'],
    part('Hľadanie kolegu','Colleague search','Zamestnanec zadá meno alebo názov tímu.',
      'An employee enters a name or team.'),
    part('Interný adresár','Internal directory','Adresár čerpá pracovné kontakty z personálnej evidencie.',
      'The directory draws work contact details from HR records.'),
    part('Výpis zhôd','Matching entries','Systém zobrazí zodpovedajúce záznamy podľa prístupových práv.',
      'The system displays matching records according to access permissions.'),
    part('Výber kontaktu','Contact selection','Zamestnanec si podľa tímu vyberie pracovný kontakt.',
      'The employee selects a work contact by team.'),
    part('Menovci','Same name','Pri zhode mien zamestnanec požiada tím o overenie kontaktu.',
      'Where names coincide, the employee asks the team to confirm the contact.')),
  other:sample(
    ['Registrácia na podujatie','Event registration'],
    ['Organizátor potrebuje potvrdiť účasť a poslať pokyny na vstup. Pri registrácii na podujatie preto zbiera meno a e-mail účastníka.',
      'The organiser wants to confirm attendance and send entry instructions. Participants provide a name and email address when registering for the event.'],
    part('Prihlásenie na podujatie','Event sign-up','Účastník vyplní prihlášku na podujatie.',
      'A participant completes an event registration form.'),
    part('Meno a e-mail','Name and email','Prihláška obsahuje meno a e-mail účastníka.',
      'The form contains the participant’s name and email address.'),
    part('Zápis na zoznam','Attendee list','Organizátor zaradí účastníka do zoznamu.',
      'The organiser adds the participant to the attendee list.'),
    part('Potvrdenie účasti','Attendance confirmation','Poverený pracovník skontroluje registráciu a odošle pokyny k vstupu.',
      'An authorised employee checks registration and sends entry instructions.'),
    part('Neplatný kontakt','Invalid address','Ak sa správa vráti, organizátor najprv preverí kontakt.',
      'If the message bounces, the organiser checks the contact details first.'))
};

export const activityKeys=Object.keys(activities);
export function applies(p,id) {
  return id==='attendance' ? hasType(p,'staff') && hasType(p,'biometric') : hasType(p,id);
}
export function activityFor(p) {
  return activityKeys.find(id=>applies(p,id));
}
export function activityOptions(key) {
  return activityKeys.map(id=>({id:'scope'+id,activity:id,...activities[id].flow[key]}));
}
export function activityCopy(p,lang='sk') {
  const id=activityFor(p);
  if(!id)return null;
  const item=activities[id],i=lang==='en'?1:0;
  const fragment=key=>item.flow[key].sentences[i];
  return {title:item.title[i],purpose:item.purpose[i],source:fragment('source'),action:fragment('action'),
    workflow:Object.keys(item.flow).map(fragment).join(' ')};
}
