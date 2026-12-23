// Author examples for specific activities. The citations support the principles,
// not the illustrative implementation, test inputs, thresholds or test results.
import {hasType} from './profile.js';

const entry=(type,articles,sk,en)=>({type,articles,sk,en,paragraphs:''});
const scenario=(title,cause,harm)=>({title,cause,harm});
const safeguard=(title,description,method,criterion)=>({title,description,method,criterion});

// Each pair uses a distinct existing catalogue relationship, including in
// combined scopes. A control for a different risk keeps its general meaning.
export const sectorPriority={R18:'C20',R03:'C06',R22:'C22',R07:'C26'};
export const sectorEntries={
  R18:entry('biometric','4(14), 5(1)(c), (f), 9(1), 32(1)–(2)',
    scenario('Únik biometrickej šablóny zo servisného záznamu',
      'Pri chybe čítačka uloží do diagnostického záznamu šablónu odtlačku prsta spolu s číslom osoby. Kópia sa dostane k servisnej firme.',
      'Ak sa dá šablóna porovnať s ďalšou evidenciou, niekto môže prepojiť pohyb osoby na rôznych miestach. Samotný odtlačok si človek nemôže vymeniť ako heslo.'),
    scenario('Biometric template leaked in a service log',
      'When a reader fails, its diagnostic log contains a fingerprint template and a person’s identifier. The support company receives a copy.',
      'If the template can be matched against other records, someone could link the person’s movements across sites. The person cannot replace a fingerprint like a password.')),
  C20:entry('biometric','5(1)(c), (f), 25, 32(1)(b), (d)',
    safeguard('Vylúčiť biometrické šablóny z diagnostiky',
      'Zaznamenávať iba potrebné údaje o chybe a obmedziť prístup k servisným výpisom. Vylúčiť aj pôvodné snímky.',
      'Na skúšobnej čítačke s umelými údajmi simulovať nezhodu aj výpadok spojenia. Skontrolovať miestny záznam, export a balík pre servis.',
      'Vo všetkých troch výstupoch je možné určiť chybu bez snímky a šablóny. Účet bez servisného oprávnenia výpis nezíska.'),
    safeguard('Keep biometric templates out of diagnostics',
      'Log only details needed to diagnose an error. Exclude source images too and restrict access to service logs.',
      'Use synthetic data on a test reader to simulate a mismatch and a connection failure. Inspect the local log, export and support package.',
      'All three outputs identify the error without an image or template. An account without support privileges cannot retrieve the log.')),
  R03:entry('gps','5(1)(b)–(c), 25(2)',
    scenario('Poloha vozidla prezradí súkromné cesty',
      'Zariadenie GPS určené na rozvoz posiela polohu aj počas povolených súkromných jázd po zmene.',
      'Dispečer môže zistiť, kde vodič býva, koho navštevuje alebo kde vyhľadáva pomoc. Vodič môže zo strachu pred sledovaním návštevy obmedziť.'),
    scenario('Location tracking reveals private journeys',
      'A delivery vehicle’s GPS unit continues sending its location during permitted private trips after a shift.',
      'A dispatcher could infer where drivers live, whom they visit or where they seek help. Drivers may avoid visits because they feel watched.')),
  C06:entry('gps','5(1)(b)–(c), 25(1)–(2), 35(7)(b)',
    safeguard('Obmedziť zisťovanie polohy na pracovné jazdy',
      'Porovnať priebežné sledovanie s hlásením pri prevzatí a doručení. Pri súkromnej jazde pozastaviť zber polohy a vodičovi zobraziť stav.',
      'Na skúšobnej trase prepnúť na súkromnú jazdu aj bez pripojenia. Po pripojení porovnať údaje v zariadení, mape a exportovanej histórii.',
      'Poloha zo súkromnej jazdy sa neuloží ani dodatočne neodošle. Vodič vidí režim a pre pracovnú jazdu možno splniť určenú úlohu.'),
    safeguard('Limit location collection to work trips',
      'Compare continuous tracking with updates at collection and delivery. Pause location collection for private trips and show drivers the current mode.',
      'On a test route switch to private mode, including while offline. After reconnecting compare device data, the map and exported history.',
      'Private locations are neither stored nor uploaded later. The driver can see the mode and the intended task can still be completed on work trips.')),
  R22:entry('health','5(1)(f), 9(1), 32(1)(b)–(d)',
    scenario('Pri výpadku chýba údaj o alergii pacienta',
      'Po poruche ambulantného systému má lekár k dispozícii len staršiu kópiu dokumentácie bez posledného záznamu o alergii.',
      'Pacient môže dostať nevhodný liek alebo sa ošetrenie oneskorí, kým lekár overí aktuálne údaje.'),
    scenario('An outage hides a patient’s allergy record',
      'When the clinic system fails, the doctor can access only an older copy of the record without the latest allergy entry.',
      'A patient could receive unsuitable medication or face a delay while the doctor checks the current information.')),
  C22:entry('health','5(1)(d), (f), 32(1)(b)–(d)',
    safeguard('Overiť dostupnosť aktuálnych údajov pri výpadku',
      'Určiť náhradný prístup pre ošetrujúci tím, spôsob overenia aktuálnosti a najdlhší prijateľný čas obnovy podľa potrieb pracoviska.',
      'V skúšobnom prostredí doplniť alergiu fiktívneho pacienta po poslednej zálohe. Simulovať výpadok, overiť náhradný postup a porovnať údaje po obnove.',
      'Tím rozpozná neaktuálnu kópiu a overí posledný záznam pred použitím údajov. Po obnove záznam patrí správnemu pacientovi a čas je v určenom limite.'),
    safeguard('Check access to current records during outages',
      'Define a fallback for the care team, a way to check how current records are and a maximum recovery time suited to the clinic.',
      'In a test environment add an allergy to a fictional patient’s record after the last backup. Simulate an outage, try the fallback and compare the restored record.',
      'Staff identify the outdated copy and verify the latest entry before using the data. Recovery meets the agreed time limit and the entry belongs to the correct patient.')),
  R07:entry('children','5(1)(a), 12(1), 13',
    scenario('Dieťa nerozumie tomu, kto uvidí jeho fotografiu',
      'Pri registrácii do krúžku je voliteľné zverejnenie fotografie opísané zložitým textom medzi povinnými údajmi.',
      'Dieťa môže mať pocit, že bez fotografie sa do krúžku nedostane. Zverejnená fotografia ho môže vystaviť posmechu alebo nechcenému kontaktu.'),
    scenario('A child cannot tell who will see a photo',
      'A club registration form mixes an optional photo publication choice with mandatory details and describes it in complex language.',
      'A child may believe joining requires a photo. Publishing it could expose the child to ridicule or unwanted contact.')),
  C26:entry('children','5(1)(a), (c), 12(1), 13, 25(2)',
    safeguard('Oddeliť zverejnenie fotografie od registrácie',
      'Primerane veku vysvetliť, komu bude fotografia dostupná a na koho sa obrátiť. Umožniť prihlásenie bez zverejnenia.',
      'Na fiktívnej prihláške vyskúšať postup bez fotografie. Pri skúške zrozumiteľnosti preveriť, či čitateľ vie opísať publikum, možnosť odmietnuť a kontakt na pomoc.',
      'Registrácia bez fotografie funguje, nič sa nezverejní a skúška potvrdí porozumenie všetkým trom bodom. Zaznamenať vekovú skupinu a obmedzenia skúšky.'),
    safeguard('Separate photo publication from registration',
      'Explain who can view the photo and whom to contact in age-appropriate language. Allow registration without publication.',
      'Try registering a fictional participant without a photo. Check whether readers can explain who would see the image, how to decline and whom to ask for help.',
      'Registration succeeds without a photo, nothing is published and readers understand all three points. Record the age group and limitations of the check.'))
};

export function sectorEntry(p,id) {
  const item=Object.hasOwn(sectorEntries,id) && sectorEntries[id];
  return item && hasType(p,item.type)?item:null;
}
