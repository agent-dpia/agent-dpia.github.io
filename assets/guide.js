// The guide is a presentation layer. The source schema fixes the original order,
// definitions and option identifiers used in storage, backups and the audit annex.
import {
  estimate,
  factsText,
  factsGap
} from './assessment.js';
const groups = [
  ['Úloha a účel agenta', '14 19 10 01 03 04 05 06 07 08 09 11 12'],
  ['Ľudia, údaje a prístupy', '13 16 17 18 20 21 22 23 02 15 24'],
  ['Právny základ a práva ľudí', '25 26 27 36 33 28 29 30 31 32 34 35 37 38 39'],
  ['Nevyhnutnosť a primeranosť', '40 41 42'],
  ['Riziká pre ľudí', '43 44 45 risks 46'],
  ['Ochrana a jej overenie', '47 controls evidence 48 49 50'],
  ['Konzultácie a rozhodnutie', '51 52 53 54 55 56 57 gates']
];
export const topics = groups.map(([name, ids]) => ({
  name,
  ids: ids.split(' ').map(id => id.length === 2 ? 'F' + id : id)
}));
export const order = topics.flatMap(t => t.ids);
export const topicFor = id => topics.find(t => t.ids.includes(id));
export const specials = {
  risks: 'Vybrať a posúdiť riziká',
  controls: 'Navrhnúť ochranu a skúšky',
  evidence: 'Doložiť výsledky',
  gates: 'Skontrolovať podmienky a zapísať rozhodnutie'
};
export const cards = {
  F01: 'k01',
  F02: 'k07',
  F08: 'postup',
  F09: 'k02',
  F10: 'varianty',
  F25: 'k03',
  F26: 'k03',
  F27: 'k03',
  F31: 'k04',
  F32: 'k05',
  F33: 'k06',
  F34: 'k07',
  F35: 'k08',
  F36: 'k03',
  F39: 'k09',
  F44: 'syn-m1',
  F48: 'dokazy',
  F55: 'postup'
};
export const questions = {
  F01: ['Ktorá organizácia určuje, na čo a ako sa údaje použijú?',
    'Uveďte názov a kontakt. Ak o tom rozhodujú viaceré firmy, vysvetlite ich úlohy. Pridajte kontakt na zodpovednú osobu, ak ju máte.'
  ],
  F02: ['Kto vám s prevádzkou agenta pomáha?',
    'Pre každého dodávateľa uveďte službu, prístup k údajom, ďalších dodávateľov a kto určuje účel použitia údajov.'
  ],
  F03: ['Ako sa táto činnosť volá vo vašej evidencii?',
    'Použite názov, podľa ktorého ju kolegovia nájdu v záznamoch o spracovateľských činnostiach. Pridajte odkaz alebo číslo záznamu.'
  ],
  F04: ['Kedy sa prvýkrát použijú skutočné osobné údaje?',
    'Rozlíšte prípravu s vymyslenými údajmi, testovanie, pilot a bežné používanie. Uveďte plánovaný dátum a podmienky pre každú fázu.'
  ],
  F05: ['Ako sa používanie agenta skončí?',
    'Uveďte dátum alebo udalosť, ktorá spracúvanie ukončí. Kto potom odoberie prístupy a preverí vymazanie alebo vrátenie údajov?'
  ],
  F06: ['Ktorú verziu posúdenia pripravujete?',
    'Uveďte dátum, označenie verzie a pri opakovanom posúdení opíšte, čo sa od poslednej verzie zmenilo.'
  ],
  F07: ['Kto na posúdení pracuje a kto rozhodne?',
    'Rozdeľte úlohy medzi tím, ktorý agenta používa, technikov, zodpovednú osobu pre ochranu údajov a osobu oprávnenú rozhodnúť za firmu.'
  ],
  F08: ['Ako budete postupovať pri posúdení?',
    'Pomenujte použitú metodiku, jej verziu, vlastné úpravy a spôsob, ako bude možné preveriť podklady.'
  ],
  F09: ['Prečo pripravujete toto posúdenie?',
    'Preverte možné vysoké riziko, osobitné prípady, národné zoznamy a výnimky. Odôvodnite aj prípadné dobrovoľné posúdenie. Podrobný postup nájdete v pripojenej karte.'
  ],
  F10: ['Ktoré činnosti a verzie agenta sem patria?',
    'Skúšate jednu verziu alebo ich používate viac? Opíšte, čo agent robí a kde sa jeho úloha končí. Pri viacerých činnostiach vysvetlite, čo majú spoločné a v čom sa líšia ich riziká.'
  ],
  F11: ['Kedy bude posúdenie hotové a kedy sa k nemu vrátite?',
    'Oddeľte termín kontroly dokumentu od povolenia konkrétnej fázy. Uveďte aj zmeny, pri ktorých sa dokument otvorí znova.'
  ],
  F12: ['Kto bude môcť čítať toto posúdenie?',
    'Uveďte príjemcov a rozsah sprístupnenia. Premyslite, čo treba chrániť alebo vynechať z verejného zhrnutia.'
  ],
  F13: ['O ktorých ľuďoch agent spracúva údaje?',
    'Spojte každú skupinu ľudí s údajmi, ktoré sa o nej používajú alebo odvodzujú. Nezabudnite na ľudí spomenutých v správach a prílohách.'
  ],
  F14: ['Na čo chcete agenta používať?', 'Začnite jednou konkrétnou úlohou. Odpovede môžete napísať sami alebo si upraviť príklad.'],
  F15: ['Použijete údaje ešte na niečo iné?',
    'Preverte aj tréning modelu, hodnotenie kvality či personalizáciu u dodávateľa. Každý ďalší účel posúďte a zdôvodnite samostatne.'
  ],
  F16: ['Čo agent s údajmi robí?', 'Prejdite od získania údajov cez vyhľadávanie alebo odvodzovanie až po zápis, odoslanie a vymazanie.'],
  F17: ['Koľkých ľudí a akého obdobia sa to týka?',
    'Odhadnite počty, objem údajov, frekvenciu, trvanie a krajiny. Uveďte, z čoho odhad vychádza.'
  ],
  F18: ['V akej situácii sú ľudia, ktorých údaje používate?',
    'Čo môžu očakávať? Môžu odmietnuť bez nevýhody? Zvážte deti, zamestnancov a ľudí odkázaných na službu.'
  ],
  F19: ['Kto môže konať v mene firmy?', 'Prejdite jednu požiadavku od zadania po výsledok. Čo agent iba navrhne a čo môže vykonať sám?'],
  F20: ['Akou cestou prejdú údaje od získania po vymazanie?',
    'Pre každý krok uveďte zdroj, údaje, účel, systém, príjemcu, krajinu a dobu uchovania. Zahrňte aj podporu a zálohy.'
  ],
  F21: ['Ktoré systémy agent používa?', 'Vymenujte model, služby, databázy a ich verzie. Kde sa údaje dajú čítať a kto riadi prístup?'],
  F22: ['Čo smie agent čítať, meniť alebo odosielať?',
    'Pri každom nástroji popíšte prístup ku konkrétnym záznamom, kto ho povolil, čo vyžaduje súhlas človeka a ako sa dá prístup odobrať.'
  ],
  F23: ['Čo si agent pamätá po skončení úlohy?',
    'Rozlíšte jednu konverzáciu, dlhodobú pamäť, vyhľadávacie indexy a technické záznamy. Ako ich oddeľujete medzi ľuďmi a ako sa vymažú?'
  ],
  F24: ['Vzťahuje sa na vás schválený kódex správania?',
    'Overte, či pokrýva túto činnosť. Ak áno, uveďte názov, rozsah a ako dodržiavanie preukážete.'
  ],
  F25: ['Čo vás oprávňuje použiť údaje na každý účel?',
    'Uveďte právny základ a vysvetlite, prečo spĺňate jeho podmienky. Samotné použitie agenta nie je právny základ.'
  ],
  F26: ['Ako ste vyvážili oprávnený záujem a práva ľudí?',
    'Pri tomto právnom základe opíšte konkrétny záujem, nevyhnutnosť spracúvania, očakávania ľudí, ujmy a záruky.'
  ],
  F27: ['Môže agent zistiť aj zvlášť citlivé údaje?',
    'Preverte napríklad informácie o zdraví aj údaje odvodené z textu. Osobitne vyriešte podmienky pre odsúdenia a trestné činy.'
  ],
  F28: ['Ktoré údaje naozaj potrebujete a ako dlho?',
    'Pri každom druhu údajov vysvetlite potrebu, lehotu a spôsob vymazania. Zahrňte pamäť agenta, záznamy, zálohy a dodávateľov.'
  ],
  F29: ['Ako odhalíte a opravíte nesprávny údaj?',
    'Určte spoľahlivý zdroj, postup kontroly výsledku a ako sa oprava dostane ku všetkým príjemcom.'
  ],
  F30: ['Ako preukážete dodržiavanie zásad ochrany údajov?',
    'Ku každej zásade uveďte konkrétny postup a podklad, napríklad kontrolu prístupov alebo záznam o výmaze.'
  ],
  F31: ['Čo sa ľudia dozvedia o použití svojich údajov?',
    'Kedy, kde a ako ich informujete? Rozlíšte údaje získané priamo od osoby a z iných zdrojov. Overte aj zrozumiteľnosť oznámenia.'
  ],
  F32: ['Ako môže človek uplatniť svoje práva?',
    'Prejdite si príklad žiadosti o prístup, opravu alebo výmaz. Ako dohľadáte údaje v pamäti, u dodávateľa a v kópiách?'
  ],
  F33: ['Môže agent sám rozhodnúť o niečom podstatnom pre človeka?',
    'Posúďte účinok rozhodnutia aj to, či človek skutočne môže výsledok zmeniť. Samostatné odoslanie správy ešte neurčuje použitie článku 22.'
  ],
  F34: ['Čo máte dohodnuté so spracovateľmi údajov?',
    'Uveďte zmluvy, pokyny, ďalších dodávateľov, pomoc pri právach a incidentoch, možnosti kontroly a ukončenie spolupráce.'
  ],
  F35: ['Dostanú sa údaje mimo Európskeho hospodárskeho priestoru?',
    'Preverte každý tok a vzdialený prístup podpory. Uveďte konkrétnu krajinu, príjemcu, podmienky prenosu a použité záruky.'
  ],
  F36: ['Ktoré ďalšie pravidlá musíte splniť?',
    'Pri súhlase opíšte slobodnú voľbu a jeho odvolanie. Zvážte aj deti, miestne predpisy a pravidlá vášho odvetvia.'
  ],
  F37: ['Ako ste nastavili súkromie už pri návrhu?',
    'Čo má agent štandardne zakázané? Opíšte, kto smie rozšíriť oprávnenia a ako sa zmeny kontrolujú.'
  ],
  F38: ['Ako chránite údaje pred stratou, zmenou a vyzradením?',
    'Vysvetlite, ktoré opatrenia zodpovedajú konkrétnym rizikám, ako zastavíte chybné úkony a ako ochranu preverujete.'
  ],
  F39: ['Čo urobíte, ak sa niečo pokazí?',
    'Kto zistí incident, zastaví následky a obnoví prevádzku? Popíšte aj posúdenie oznamovacích povinností a príslušných lehôt.'
  ],
  F40: ['Čo môže ľuďom prekážať aj pri správnom fungovaní?',
    'Napríklad pracovník vidí celú históriu nákupov, hoci potrebuje len stav jednej reklamácie. Komu to môže uškodiť a ako?'
  ],
  F41: ['Dalo by sa to dosiahnuť s menším zásahom?',
    'Porovnajte reálnu alternatívu, napríklad pevnú šablónu alebo užší prístup. Ako ste zistili, či by na rovnaký výsledok stačila?'
  ],
  F42: ['Je očakávaný prínos primeraný zásahu do práv ľudí?',
    'Porovnajte preukázateľný prínos a možné následky pre jednotlivé skupiny. Uveďte, prečo by ste riešenie ponechali, upravili alebo odmietli.'
  ],
  F43: ['Čo sa môže pokaziť a komu by to uškodilo?',
    'Oddeľte príčinu od následku. Pri zámene objednávok môže cudzí človek zistiť, čo si zákazník kúpil.'
  ],
  F44: ['Ako budete porovnávať riziká?',
    'Dohodnite si vopred rovnaké obdobie, stupne závažnosti a pravdepodobnosti, pravidlá pre chýbajúce fakty a kto metódu schválil.'
  ],
  F45: ['S akou ochranou počítate na začiatku?',
    'Pri každom opatrení odlíšte plán, skutočné zavedenie a výsledok skúšky. Ktoré opatrenia sú pre návrh nevyhnutné?'
  ],
  F46: ['Ktoré riziká sú vo východiskovom návrhu najvážnejšie?',
    'Zhrňte hodnotenie jednotlivých scenárov pre ľudí. Zahrňte bežnú prevádzku aj nežiaduce udalosti a vysvetlite neistoty.'
  ],
  F47: ['Čo ďalšie urobíte na zníženie rizika?',
    'Vysvetlite, na ktorú príčinu alebo následok opatrenie pôsobí. Zvážte aj nové zásahy do súkromia vyvolané samotnou ochranou.'
  ],
  F48: ['Aké riziko zostane po ďalších opatreniach?',
    'Rozlíšte očakávaný výsledok od záveru podloženého skúškami. Opíšte, čo zostáva neisté a či pretrváva vysoké riziko pre ľudí.'
  ],
  F49: ['Kto zabezpečí zmeny a dokedy?', 'Uveďte zodpovednosti, termíny, podmienky nasadenia a kto pred spustením preverí výsledok.'],
  F50: ['Kedy treba ochranu znova preskúšať?',
    'Zvážte zmenu modelu, prístupov, dodávateľov alebo účelu. Určte vlastníka kontroly, interval a reakciu na zlyhanie.'
  ],
  F51: ['Akú radu poskytla zodpovedná osoba pre ochranu údajov?',
    'Ak bola určená, uveďte, kedy sa zapojila, čo odporučila a kde je uložené jej stanovisko.'
  ],
  F52: ['Ako sa firma vysporiadala s odporúčaniami?',
    'Vysvetlite, čo ste zmenili, a zdôvodnite, kde ste sa od rady zodpovednej osoby odchýlili.'
  ],
  F53: ['Ako zistíte názor ľudí, ktorých sa to týka?',
    'Posúďte vhodnosť zapojenia ľudí alebo ich zástupcov. Uveďte, koho, kedy a ako oslovíte, prípadne prečo ich neoslovíte.'
  ],
  F54: ['Čo ste zistili od dotknutých ľudí?',
    'Zhrňte ich pripomienky bez zbytočných osobných údajov. Vysvetlite prijaté zmeny aj dôvody odlišného postupu.'
  ],
  F55: ['Čo musí byť vyriešené pred začiatkom spracúvania?',
    'Zhrňte prekážky pre konkrétnu fázu a doložte, ktoré podmienky už boli splnené. Chýbajúci dôkaz zostáva otvorenou otázkou.'
  ],
  F56: ['Je potrebná predchádzajúca konzultácia s dozorným orgánom?',
    'Vysvetlite samostatné posúdenie podľa článku 36, najmä ak zostáva vysoké riziko. Zachyťte ďalší postup ešte pred spracúvaním.'
  ],
  F57: ['Aké rozhodnutie prijala oprávnená osoba a prečo?',
    'Uveďte rozsah, dátum, podmienky, dôvody a spôsob potvrdenia rozhodnutia. Ak rozhodnutie ešte nepadlo, ponechajte ho otvorené.'
  ]
};
export const nameOf = id => questions[id]?.[0] || specials[id] || 'Ďalšia otázka';
export function newGuide() {
  return {
    version: 1,
    last: 'F14',
    purpose: {
      result: '',
      people: '',
      data: '',
      why: ''
    },
    send: '',
    checks: [],
    recipient: '',
    detail: '',
    tasks: [],
    links: [],
    changes: []
  };
}
export function attachGuide(p) {
  return p.guide ??= newGuide()
}
export const sendLabels = {
  person: 'Správu skontroluje a odošle pracovník.',
  agent: 'Agent môže odoslať správu bez predchádzajúcej kontroly človekom.',
  none: 'Posielanie správ nie je súčasťou úlohy.',
  unknown: 'Zatiaľ neviem.'
};
export const checkLabels = {
  edit: 'Pracovník môže návrh upraviť.',
  stop: 'Pracovník môže odoslanie zastaviť.',
  only: 'Pracovník môže iba potvrdiť odoslanie.'
};
export const recipients = {
  account: 'Adresa pochádza z overeného účtu priradeného k prípadu.',
  message: 'Agent preberá adresu z prijatej správy.',
  other: 'Iný spôsob výberu príjemcu'
};
const trim = v => v.trim().replace(/[.!?]+$/u, '');
export function extraText(p, id) {
  const g = p.guide;
  if (!g) return '';
  const facts = factsText(p, id);
  if (facts) return facts;
  if (id === 'F14') {
    const {
      result,
      people,
      data,
      why
    } = g.purpose;
    return [trim(result) && 'Úlohou agenta je ' + trim(result) + '.', trim(people) && 'Služba je určená pre ' + trim(people).replace(
      /^pre\s+/iu, '') + '.', trim(data) && 'Na tento účel agent používa ' + trim(data) + '.', trim(why) && (/^aby /i.test(why.trim()) ?
      'Tieto údaje potrebuje, aby ' + trim(why).slice(4) : trim(why)) + '.'].filter(
      Boolean).join(' ');
  }
  if (id !== 'F19' || !g.send || g.send === 'unknown') return '';
  return [sendLabels[g.send], ...(g.send === 'person' ? g.checks.map(k => checkLabels[k]) : []), g.send === 'agent' && g.recipient !==
    'other' ? recipients[g.recipient] : '', g.detail.trim()
  ].filter(Boolean).join(' ');
}
// Explanations in the guide are keyed to the immutable option IDs.
// The audit annex always uses the source wording.
const friendly = {
  'F10-01': 'Jedna konkrétna úloha',
  'F10-02': 'Viac podobných úloh, pri ktorých vysvetlíme spoločné posúdenie',
  'F10-05': 'Ukončenie služby a povinnosti dodávateľa',
  'F27-04': 'Agent môže citlivý údaj odvodiť aj nepriamo',
  'F08-04': 'Čo sme upravili alebo ešte potrebujeme overiť',
  'F01-03': 'Určená zodpovedná osoba radí a dohliada na ochranu údajov',
  'F01-04': 'Kontaktná osoba bez formálnej funkcie zodpovednej osoby',
  'F02-01': 'Externý dodávateľ modelu alebo jeho rozhrania',
  'F02-02': 'Služba prevádzkujúca aplikáciu alebo servery',
  'F03-01': 'Samostatné číslo alebo označenie tejto činnosti',
  'F03-02': 'Prepojenie so záznamami o spracovateľských činnostiach',
  'F04-01': 'Príprava výlučne s vymyslenými údajmi',
  'F06-01': 'Prvé posúdenie',
  'F07-05': 'Zodpovedná osoba v poradnej úlohe',
  'F08-03': 'Správa príloh a evidencia podkladov',
  'F09-01': 'Pravdepodobné vysoké riziko pre ľudí podľa čl. 35 ods. 1',
  'F09-02': 'Prípady výslovne uvedené v čl. 35 ods. 3',
  'F09-03': 'Zoznamy príslušného úradu podľa čl. 35 ods. 4 a 5',
  'F09-04': 'Skoršie posúdenie pri prijatí právneho predpisu podľa čl. 35 ods. 10',
  'F09-05': 'Deväť kritérií z európskych usmernení o potrebe posúdenia',
  'F13-01': 'Zadania, pokyny a vstupné údaje',
  'F13-02': 'Prílohy alebo dokumenty vyhľadané pre konkrétnu odpoveď',
  'F13-03': 'Výstupy a závery odvodené z údajov',
  'F13-04': 'Pamäť, číselné reprezentácie obsahu alebo technické záznamy',
  'F13-06': 'Osobitné kategórie údajov alebo údaje o odsúdeniach a trestných činoch',
  'F20-03': 'Pamäť, záznamy o činnosti alebo merania prevádzky',
  'F20-05': 'Uchovávanie, výmaz alebo vrátenie údajov',
  'F21-02': 'Systém, ktorý riadi a spúšťa agenta',
  'F21-04': 'Úložiská, vyhľadávanie dokumentov alebo pamäť',
  'F23-03': 'Index obsahu na vyhľadávanie alebo vyhľadávanie podkladov k odpovedi',
  'F23-04': 'Dočasné úložisko alebo záznam o činnosti',
  'F24-04': 'Po posúdení sa na túto činnosť kódex nevzťahuje',
  'F25-01': 'Súhlas človeka a podmienky jeho platnosti',
  'F25-02': 'Nevyhnutnosť na plnenie zmluvy alebo kroky pred jej uzavretím na žiadosť človeka',
  'F25-03': 'Povinnosť vyplývajúca z konkrétneho právneho predpisu',
  'F25-04': 'Ochrana životne dôležitých záujmov človeka',
  'F25-05': 'Úloha vo verejnom záujme alebo výkon verejnej moci podľa konkrétneho predpisu',
  'F25-06': 'Oprávnený záujem vrátane overenia nevyhnutnosti a vyváženia s právami ľudí',
  'F35-01': 'Posúdenie každého toku údajov do zahraničia',
  'F35-02': 'Rozhodnutie o primeranosti podľa čl. 45 a rozsah jeho platnosti',
  'F35-03': 'Primerané záruky podľa čl. 46 alebo 47 a ich podmienky',
  'F44-02': 'Prispôsobenie metódy hodnotenia z tejto šablóny',
  'F44-04': 'Spoločné obdobie hodnotenia a neistota v podkladoch',
  'F44-05': 'Kedy zapojiť vedenie a samostatne posúdiť konzultáciu s úradom',
  'F45-01': 'Opatrenia, s ktorými počíta už prvý návrh',
  'F45-03': 'Čo už funguje a čo bolo aj preskúšané',
  'F45-04': 'Verzia a konkrétne nastavenia východiskového návrhu',
  'F46-01': 'Ujma aj pri správnom fungovaní',
  'F46-02': 'Ujma pri nežiaducej udalosti',
  'F46-04': 'Prvý odhad pri presne opísanej východiskovej ochrane',
  'F47-02': 'Včasné odhalenie problému',
  'F48-01': 'Očakávané riziko po zavedení opatrení',
  'F48-02': 'Odhad doložený zavedením a skúškou',
  'F48-03': 'Postup, ktorý sa neskúšal alebo ho nebolo možné pozorovať',
  'F48-04': 'Neistota, ktorá môže zmeniť rozhodnutie o nasadení',
  'F49-03': 'Oprava a opakovaná skúška',
  'F51-01': 'Zodpovedná osoba radí a dohliada na ochranu údajov',
  'F51-03': 'Iný poradca bez formálnej funkcie zodpovednej osoby',
  'F55-04': 'Šesť podmienok rozhodnutia a možné prekážky pre danú fázu',
  'F56-01': 'Samostatné posúdenie vysokého rizika, ktoré zostáva po opatreniach'
};
export const plainOption = o => friendly[o.id] || o.label.replace(/^Príklad na konkretizovanie: /, '');
export const plainTitle = f => ({
  F06: 'Verzia posúdenia',
  F09: 'Potreba posúdenia',
  F13: 'Ľudia a ich údaje',
  F14: 'Účel spracúvania',
  F19: 'Čo robí agent a čo človek',
  F21: 'Súčasti systému',
  F23: 'Čo si agent pamätá',
  F33: 'Automatizované rozhodovanie',
  F44: 'Spôsob hodnotenia rizík',
  F45: 'Východisková ochrana',
  F46: 'Riziká pred ďalšími opatreniami',
  F48: 'Zostávajúce riziká a neistoty',
  F51: 'Rada zodpovednej osoby'
})[f.id] || f.title;
export function selection(f, a) {
  return f.options.filter(o => a.choices.includes(o.id)).map(plainOption);
}
export function fieldText(p, f) {
  const a = p.fields[f.id];
  if (a.status === 'na') return a.reason.trim() ? 'Netýka sa tohto prípadu. ' + a.reason.trim() : '';
  return [extraText(p, f.id), a.text.trim(), a.reason.trim() && 'Odôvodnenie\n' + a.reason.trim()].filter(Boolean).join('\n\n');
}
export function fieldGap(p, id) {
  const a = p.fields[id],
    g = p.guide;
  if (a.status === 'na') return a.reason.trim() ? '' : 'Vysvetlite, prečo sa otázka na tento prípad nevzťahuje.';
  if (id === 'F14') {
    if (g && Object.values(g.purpose).some(v => v.trim())) {
      for (const [k, msg] of Object.entries({
          result: 'Aký konkrétny výsledok má agent dosiahnuť?',
          people: 'Pre koho má agent úlohu vykonať?',
          data: 'Ktoré údaje bude potrebovať?',
          why: 'Prečo potrebuje práve tieto údaje?'
        }))
        if (!trim(g.purpose[k])) return msg;
      if (generic(g.purpose.result)) return 'Oblasť činnosti nestačí. Čo presne má agent urobiť?';
      return '';
    } else if (!a.text.trim() || generic(a.text)) return 'Doplňte konkrétny výsledok, pre koho je určený a prečo naň potrebujete údaje.';
  }
  if (id === 'F19' && g?.send) {
    if (g.send === 'unknown') return 'Zistite, kto má povolené odosielať správy.';
    if (g.send === 'person' && !g.checks.length && !g.detail.trim()) return 'Čo môže pracovník s návrhom naozaj urobiť?';
    if (g.send === 'agent' && (!g.recipient || (g.recipient === 'other' && !g.detail.trim()))) return 'Ako agent určuje príjemcu správy?';
    if (g.send !== 'none') return '';
  }
  if (id === 'F03' && !a.refs.trim() && a.text.trim() && !/\d|https?:|evidenc|záznam/iu.test(a.text))
    return 'Doplňte označenie alebo odkaz na záznam v evidencii.';
  if (id === 'F06' && a.text.trim() && !/\d{4}/.test(a.refs + ' ' + a.text))
    return 'Uveďte dátum posúdenia aj s rokom.';
  const gap = factsGap(p, id);
  if (gap) return gap;
  if (id === 'F20' && g?.facts?.flows.length) return '';
  if (id === 'F16' && a.choices.length) return '';
  if (id === 'F13' && !a.text.trim() && a.choices.length) {
    const groups = a.choices.filter(k => Number(k.slice(-2)) >= 12);
    const data = a.choices.filter(k => Number(k.slice(-2)) < 12);
    if (!groups.length) return 'Doplňte aj skupinu ľudí, ktorej sa údaje týkajú.';
    if (!data.length) return 'Vyberte aj údaje, ktoré sa o týchto ľuďoch používajú.';
    if (groups.length > 1) return 'Priraďte údaje ku každej skupine ľudí. Ktoré údaje spracúvate o kom?';
    if (data.every(k => Number(k.slice(-2)) >= 7)) return '';
    return 'Spresnite obsah údajov pre vybranú skupinu ľudí.';
  }
  if (!a.text.trim()) return a.choices.length ? 'Doplňte, ako vybrané možnosti platia vo vašom prípade.' : nameOf(id);
  return '';
}

function generic(s) {
  return /^(zákaznícka podpora|použitie ai|interné vyhľadávanie|triedenie požiadaviek|príprava dokumentov|plánovanie pracovných úloh|zlepšenie služby|ai|podpora)$/iu
    .test(trim(s))
}
export function complete(p, id) {
  const a = p.fields[id];
  return (a.status === 'answered' || a.status === 'na') && !fieldGap(p, id) && !p.guide?.tasks.some(t => t.field === id && !t.done);
}
export function checks(p) {
  const list = [],
    g = p.guide;
  const flag = (path, message, route) => list.push({
    path,
    message,
    route
  });
  const picked = (id, n) => p.fields[id].choices.includes(id + '-' + String(n).padStart(2, '0')) && p.fields[id].status !== 'na';
  if (g?.facts && (g.facts.law || g.facts.link) && !picked('F25', 3)) flag('fields.F25.conflict',
    'Pri právnom základe zostal predpis bez voľby právnej povinnosti. Skontrolujte dôvod a uložený text.', 'guide/F25');
  if (g) {
    if (['none', 'person'].includes(g.send) && picked('F22', 9)) flag('fields.F22.conflict',
      'Pri postupe agent správu sám neodosiela, ale medzi oprávneniami má odosielanie správ. Preverte rozdiel.', 'guide/F22');
    if (g.send === 'agent' && p.fields.F22.status === 'na') flag('fields.F22.conflict',
      'Agent môže odosielať správy. Preverte, prečo sa naň oprávnenia nevzťahujú.', 'guide/F22');
    g.tasks.filter(t => !t.done).forEach(t => flag('tasks.' + t.id, t.question || 'Otvorená otázka na overenie.', 'todo'));
    g.changes.filter(x => !x.resolution.trim()).forEach(x => flag('changes.' + x.id, x.message, 'todo'));
  }
  for (const [a, i, b, txt] of [
      ['F25', 6, 'F26', 'Vybrali ste oprávnený záujem. Skontrolujte dôvod vynechania jeho posúdenia.'],
      ['F25', 1, 'F36', 'Zvolili ste súhlas. Skontrolujte dôvod vynechania podmienok súhlasu.'],
      ['F13', 6, 'F27', 'Citlivé údaje sú vo výbere, no ich podmienky ste vylúčili.'],
      ['F20', 3, 'F23', 'Uvádzate pamäť alebo záznamy. Vysvetlite ich vynechanie.'],
      ['F02', 5, 'F34', 'Uvádzate ďalších sprostredkovateľov. Preverte zmluvy.']
    ])
    if (picked(a, i) && p.fields[b].status === 'na') flag('fields.' + b + '.conflict', txt, 'guide/' + b);
  for (const [id, a] of Object.entries(p.fields))
    if (a.status === 'na' && (a.choices.length || a.text.trim() || extraText(p, id))) flag('fields.' + id + '.conflict',
      'Pri vylúčenej otázke zostala aj vecná odpoveď. Skontrolujte ju.', 'guide/' + id);

  function unverified(record) {
    const files = linked(p, record.id).filter(x => x.classes);
    if (!files.length) return !record.evidence.trim();
    return files.some(e => e.status !== 'verified');
  }
  for (const [i, r] of p.risks.entries()) {
    for (const stage of ['inherent', 'residual']) {
      const e = estimate(r, stage);
      if (e.pending) flag('risks.' + r.id + '.' + stage + '.conflict',
        (r.title || 'Riziko ' + (i + 1)) + ' · ' + e.name + '. ' + e.message, 'risks/' + i + '/' + stage + 'Level');
    }
    if (r.legalHigh === 'uncertain') flag('risks.' + r.id + '.high',
      (r.title || 'Riziko ' + (i + 1)) + ' · Či zostáva vysoké riziko pre ľudí, ešte nevieme. Uveďte, čo treba zistiť.', 'risks/' + i +
      '/legalHigh');
    if (r.sourceId && p.dispositions[r.sourceId]?.status === 'no') flag('risks.' + r.id + '.excluded',
      'Vylúčená situácia má zároveň pridané riziko. Skontrolujte dôvod vylúčenia.', 'risks/catalog/' + r.sourceId);
    if (r.residualBasis === 'validated' && linked(p, r.id).some(c => c.validation !== undefined && (c.state !== 'implemented' || c
        .validation !== 'pass'))) flag('risks.' + r.id + '.protection',
      'Odhad označený ako overený odkazuje na opatrenie bez doloženého zavedenia alebo úspešnej skúšky. Overte rozsah odhadu.', 'risks/' +
      p.risks.indexOf(r));
    if (r.legalHigh === 'yes') flag('risks.' + r.id + '.high', 'Zostáva vysoké riziko. Preverte postup podľa článku 36 pred spracúvaním.',
      'guide/F56');
    if (r.residualBasis === 'validated' && (!r.validation.trim() && !r.residualScope.trim() || unverified(r))) flag('risks.' + r.id +
      '.conflict', 'Pri overenom odhade treba doložiť rozsah skúšky aj overený podklad.', 'risks/' + p.risks.indexOf(r));
  }
  for (const c of p.controls) {
    if (c.validation === 'pass' && (c.state !== 'implemented' || !c.results.trim() || !c.criterion.trim() || unverified(c))) flag(
      'controls.' + c.id + '.conflict', 'Deklarovaný úspech vyžaduje zavedenie, kritérium, výsledky a overený podklad.', 'controls/' + p
      .controls.indexOf(c));
  }
  if (p.decision.state === 'phase' && (list.length || Object.values(p.gates).some(x => x.result !== 'clear' || !x.reason.trim() || !['yes',
      'no'
    ].includes(x.applicability)) || p.controls.some(c => c.critical === 'yes' && c.validation !== 'pass') || !complete(p, 'F56'))) flag(
    'decision.conflict',
    'V rozhodnutí je povolenie fázy, no podklady obsahujú otvorené otázky alebo prekážky. Tento rozpor musí vyriešiť prevádzkovateľ.',
    'gates');
  return list;
}
const pickedAny = (p, id, keys) => p.fields[id].status !== 'na' && keys.some(k => p.fields[id].choices.includes(k));
export function suggested(p) {
  const focused = new Map();

  function add(ids, why) {
    for (const id of ids.split(' '))
      if (!focused.has(id)) focused.set(id, why)
  }
  if (p.guide?.send === 'agent' || p.fields.F22.choices.includes('F22-09')) add('R12 R13 R16', 'Agent môže odosielať správy.');
  if (p.fields.F14.choices.includes('F14-07') || p.fields.F13.choices.includes('F13-13') || p.guide?.send === 'person') add('R13 R15',
    'Pri zákazníckych prípadoch môže dôjsť k zámene alebo chybe v odpovedi.');
  if (p.fields.F23.choices.length || p.fields.F20.choices.includes('F20-03')) add('R02 R14 R17 R24',
    'V opise je pamäť alebo uchovávanie údajov.');
  if (p.fields.F02.choices.length) add('R08 R09 R16', 'Do postupu sú zapojení dodávatelia.');
  if (pickedAny(p, 'F13', ['F13-15', 'F13-06'])) add('R10 R16', 'Preverte aj správy o ďalších ľuďoch a citlivé prílohy.');
  if (pickedAny(p, 'F33', ['F33-01', 'F33-02', 'F33-04'])) add('R04 R05 R07', 'Posudzujete rozhodovanie o ľuďoch.');
  if (p.fields.F22.choices.length) add('R11 R12 R19 R20', 'Agent má prístup k nástrojom.');
  return focused;
}
export function matchedControls(risk) {
  return [...new Set([...(risk?.markdown.split('|')[0] || '').matchAll(/\[(C\d\d)\]/g)].map(m => m[1]))];
}
export function linked(p, id) {
  const records = [...p.risks, ...p.controls, ...p.evidence];
  const edges = p.guide?.links || [];
  return records.filter(x => edges.some(l => l.from === id && l.to === x.id || l.to === id && l.from === x.id));
}
