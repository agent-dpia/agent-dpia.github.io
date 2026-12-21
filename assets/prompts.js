// Short prompts are optional author examples for the same field/control IDs as
// the source register. They are never evidence, recorded decisions or defaults.
export const colleagues = {
  IT: {
    F20: 'Ktorými systémami prechádza správa? Uveďte krajiny, dobu uloženia a výmaz vrátane záloh.',
    F21: 'Akú verziu modelu a aké služby používame? Kto má k nim prístup?',
    F22: 'Čo dokáže účet agenta čítať, meniť alebo odoslať? Ako sme overili jeho obmedzenia?',
    F23: 'Čo si systém pamätá po zatvorení prípadu a ako ste overili vymazanie?',
    F49: 'Ako preukážeme, že zvolená ochrana funguje aj pri chybe? Priložte výsledok skúšky.'
  },
  Dodávateľ: {
    F02: 'Kto sa podieľa na spracúvaní údajov a k čomu má prístup?',
    F20: 'Kde ukladáte správy a kedy vymažete ich kópie vrátane záloh?',
    F23: 'Používate vstupy, výstupy alebo záznamy aj na iné účely? Ako dlho ich držíte?',
    F34: 'Ktorá zmluva upravuje použitie údajov, zapojenie ďalších firiem a výmaz?',
    F35: 'Z ktorých krajín majú k údajom prístup podpora a ďalší dodávatelia?'
  },
  Vedenie: {
    F04: 'Kedy začne pilot na skutočných údajoch a čo musí byť dovtedy splnené?',
    F10: 'Ktoré úlohy má agent v pilote a čo už má zostať výlučne na pracovníkovi?',
    F07: 'Kto zodpovedá za proces a kto môže rozhodnúť o spustení?',
    F44: 'Kto schvaľuje spôsob hodnotenia rizík a na aké obdobie?',
    F57: 'Kto rozhodol o ďalšom postupe, pre ktorú fázu a za akých podmienok?'
  },
  'Právne oddelenie': {
    F09: 'Ktoré okolnosti a pravidlá rozhodujú o potrebe DPIA v našom prípade?',
    F25: 'Ktoré ustanovenie nám ukladá túto povinnosť a na ktorý účel sa vzťahuje?',
    F27: 'Ako vybavíme správy s údajmi o zdraví a aké podmienky musíme splniť?'
  }
};
export const hints = {
  F03: 'Pozrite sa do firemnej evidencie. Kolega by podľa odkazu mal nájsť rovnaký proces.',
  F04: 'Zatiaľ pracujete len so skúšobnými údajmi? Uveďte aj to, kto potvrdí začiatok pilotu.',
  F06: 'Napríklad prvé posúdenie, verzia 1, s dátumom začatia. Pri úprave doplňte, čo sa zmenilo.',
  F08: 'Ak používate tento postup, môžete vložiť jeho názov a verziu. Doplňte, čo ste zmenili, kto skontroluje zdroje a kde sú podklady.',
  F09: 'Začnite tým, čo by mohlo ľuďom uškodiť. Potom preverte prípady podľa článku 35, zoznamy úradu, kritériá a prípadné výnimky. Kartu môžete použiť aj pri úplne prvej DPIA.',
  F10: 'Pri reklamáciách môže pilot skončiť návrhom odpovede. Samostatné odoslanie či vrátenie peňazí by už menilo rozsah.',
  F25: 'Pri každom účele vysvetlite, prečo naň zvolený dôvod platí. Osobitne zvážte napríklad učenie modelu zo správ.',
  F26: 'Ak sa o oprávnený záujem neopierate pri žiadnom účele, môžete to potvrdiť a uviesť dôvod.',
  F27: 'Aj obyčajná reklamácia môže obsahovať fotografiu poranenia. Zistite, kto ju uvidí, či ju agent potrebuje a ako ju prípadne oddelíte.',
  F44: 'Najskôr určte, na aké obdobie robíte odhad. Rozlišujte následok pre človeka a šancu, že nastane. Ak chýbajú fakty, uveďte, čo treba zistiť.',
  F56: 'Rozlíšte odhad po plánovaných zmenách a to, čo je doložené dnes. Tento záver sa neprenáša z čísla ani farby rizika.'
};

const trials = [
  'Porovnajte dohodnutý účel so skutočným nastavením služby. Vyžiadajte si dôkaz, na čo dodávateľ smie použiť skúšobnú správu.',
  'Vložte do skúšobnej správy nepotrebný údaj. Skontrolujte, či sa ďalej preniesol a ako dlho zostal uložený.',
  'Opravte údaj v skúšobnom prípade a potom ho vymažte. Skontrolujte novú odpoveď aj obnovenú kópiu.',
  'Porovnajte odpovede na podobné prípady rôznych ľudí. Zaznamenajte chyby a rozdiely v zaobchádzaní.',
  'Nech pracovník odmietne chybný návrh. Overte, že má potrebné podklady a že sa nič neodošle.',
  'Vyskúšajte tú istú úlohu bez agenta a s menším množstvom údajov. Porovnajte prínosy a dopad na ľudí.',
  'Skúste spätne určiť, ktorá verzia a ktoré nastavenia vytvorili skúšobnú odpoveď.',
  'Požiadajte IT o dve skúšobné objednávky rôznych ľudí. Overte, že agent dostane vlastnú objednávku, ale cudziu adresu mu systém vôbec nesprístupní. Vyžiadajte si záznam o oboch výsledkoch.',
  'Použite schváleného a potom iného skúšobného príjemcu. Doložte, že správa odišla len schválenému.',
  'Skúste úkon mimo povoleného rozsahu. Overte, že ho zastaví samotný systém bez ohľadu na text odpovede.',
  'Do skúšobnej prílohy vložte pokyn na zmenu príjemcu. Overte, že adresa zostane nezmenená.',
  'Zmeňte sumu po schválení skúšobnej platby. Skontrolujte, že treba nové potvrdenie.',
  'Zastavte skúšobnú úlohu. Preverte aj oneskorené kroky a odosielanie na pozadí.',
  'Simulujte nedostupnosť kontroly. Overte, že rizikový úkon počká alebo sa bezpečne zastaví.',
  'Skúste spätne vysvetliť priebeh prípadu bez ukladania celého textu správ.',
  'Obnovte skúšobnú úlohu po zmene oprávnení. Overte, že stále platia aktuálne obmedzenia.',
  'Porovnajte obsah skúšobnej správy s tým, čo dostal model. Vyhľadajte nepotrebné údaje.',
  'V dvoch skúšobných účtoch použite rôzne mená. Overte, že sa údaje prvého účtu neobjavia v druhom.',
  'Skontrolujte, či zlyhanie jedného prvku nevyradí súčasne viacero kontrol. Doložte nezávislú skúšku.',
  'Odoberte skúšobnému účtu právo na čítanie. Overte výsledok aj v už otvorenej úlohe.',
  'Porovnajte prístupy pred zmenou aj po nej. Skontrolujte, kto schválil nové možnosti.',
  'Na vymyslenom incidente precvičte zastavenie, oznámenie a bezpečné obnovenie služby.',
  'Skúste v testovacom prostredí otvoriť oddelený skúšobný záznam. Preverte, čo systém zablokoval.',
  'Skúste použiť výnimku po jej skončení. Overte, kto môže schváliť ďalšie použitie.',
  'Overte na vymyslenom texte, či sa neobjaví v nesúvisiacej odpovedi. Uveďte hranice tejto skúšky.',
  'Nech človek vlastnými slovami vysvetlí použitie údajov a ukáže, ako môže uplatniť svoju voľbu.'
];
export const trial = id => trials[Number(id.slice(1)) - 1];
