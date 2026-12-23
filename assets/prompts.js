import {phrase, bindLabels, t} from './i18n.js';
// Short prompts are optional author examples for the same field/control IDs as
// the source register. They are never evidence, recorded decisions or defaults.
export let colleagues;
bindLabels(() => {
  colleagues = {
    IT: {
      F20: phrase('Ktorými systémami prechádza správa? Uveďte krajiny, dobu uloženia a výmaz vrátane záloh.'),
      F21: t.locale==='en'?'Which systems, versions and services do we use, and who can access them?':'Aké systémy, verzie a služby používame a kto k nim má prístup?',
      F22: t.locale==='en'?'What can each account read, change or send? How did we check those limits?':'Čo dokáže každý účet čítať, meniť alebo odoslať? Ako sme overili jeho obmedzenia?',
      F23: t.locale==='en'?'Which data remain on file and how did you verify erasure?':'Ktoré údaje zostanú uložené a ako ste overili ich výmaz?',
      F49: phrase('Ako preukážeme, že zvolená ochrana funguje aj pri chybe? Priložte výsledok skúšky.')
    },
    [phrase('Dodávateľ')]: {
      F02: phrase('Kto sa podieľa na spracúvaní údajov a k čomu má prístup?'),
      F20: phrase('Kde ukladáte správy a kedy vymažete ich kópie vrátane záloh?'),
      F23: phrase('Používate vstupy, výstupy alebo záznamy aj na iné účely? Ako dlho ich držíte?'),
      F34: phrase('Ktorá zmluva upravuje použitie údajov, zapojenie ďalších firiem a výmaz?'),
      F35: phrase('Z ktorých krajín majú k údajom prístup podpora a ďalší dodávatelia?')
    },
    [phrase('Vedenie')]: {
      F04: phrase('Kedy začne pilot na skutočných údajoch a čo musí byť dovtedy splnené?'),
      F10: t.locale==='en'?'Which actions are automated and which require a person?':'Ktoré úkony sú automatizované a ktoré vyžadujú človeka?',
      F07: phrase('Kto zodpovedá za proces a kto môže rozhodnúť o spustení?'),
      F44: phrase('Kto schvaľuje spôsob hodnotenia rizík a na aké obdobie?'),
      F57: phrase('Kto rozhodol o ďalšom postupe, pre ktorú fázu a za akých podmienok?')
    },
    [phrase('Právne oddelenie')]: {
      F09: phrase('Ktoré okolnosti a pravidlá rozhodujú o potrebe DPIA v našom prípade?'),
      F25: t.locale==='en'?'Which provision sets out the legal obligation or public task, and which purpose does it cover?':
        'Z ktorého ustanovenia vyplýva povinnosť alebo verejná úloha a na ktorý účel sa vzťahuje?',
      F27: phrase('Ako vybavíme správy s údajmi o zdraví a aké podmienky musíme splniť?')
    }
  };
});
export let hints;
bindLabels(() => {
  hints = {
    F03: phrase('Pozrite sa do firemnej evidencie. Kolega by podľa odkazu mal nájsť rovnaký proces.'),
    F04: phrase('Zatiaľ pracujete len so skúšobnými údajmi? Uveďte aj to, kto potvrdí začiatok pilotu.'),
    F06: phrase('Napríklad prvé posúdenie, verzia 1, s dátumom začatia. Pri úprave doplňte, čo sa zmenilo.'),
    F08: phrase('Ak používate tento postup, môžete vložiť jeho názov a verziu. Doplňte, čo ste zmenili, kto skontroluje zdroje a kde sú podklady.'),
    F09: phrase('Začnite tým, čo by mohlo ľuďom uškodiť. Potom preverte prípady podľa článku 35, zoznamy úradu, kritériá a prípadné výnimky. Kartu môžete použiť aj pri úplne prvej DPIA.'),
    F10: phrase('Pri reklamáciách môže pilot skončiť návrhom odpovede. Samostatné odoslanie či vrátenie peňazí by už menilo rozsah.'),
    F25: phrase('Pri každom účele vysvetlite, prečo naň zvolený dôvod platí. Osobitne zvážte napríklad učenie modelu zo správ.'),
    F26: phrase('Ak sa o oprávnený záujem neopierate pri žiadnom účele, môžete to potvrdiť a uviesť dôvod.'),
    F27: phrase('Aj obyčajná reklamácia môže obsahovať fotografiu poranenia. Zistite, kto ju uvidí, či ju agent potrebuje a ako ju prípadne oddelíte.'),
    F44: phrase('Najskôr určte, na aké obdobie robíte odhad. Rozlišujte následok pre človeka a šancu, že nastane. Ak chýbajú fakty, uveďte, čo treba zistiť.'),
    F56: phrase('Rozlíšte odhad po plánovaných zmenách a to, čo je doložené dnes. Tento záver sa neprenáša z čísla ani farby rizika.')
  };
});

let trials;
bindLabels(() => {
  trials = [
    phrase('Porovnajte dohodnutý účel so skutočným nastavením služby. Vyžiadajte si dôkaz, na čo dodávateľ smie použiť skúšobnú správu.'),
    phrase('Vložte do skúšobnej správy nepotrebný údaj. Skontrolujte, či sa ďalej preniesol a ako dlho zostal uložený.'),
    phrase('Opravte údaj v skúšobnom prípade a potom ho vymažte. Skontrolujte novú odpoveď aj obnovenú kópiu.'),
    phrase('Porovnajte odpovede na podobné prípady rôznych ľudí. Zaznamenajte chyby a rozdiely v zaobchádzaní.'),
    phrase('Nech pracovník odmietne chybný návrh. Overte, že má potrebné podklady a že sa nič neodošle.'),
    phrase('Vyskúšajte tú istú úlohu bez agenta a s menším množstvom údajov. Porovnajte prínosy a dopad na ľudí.'),
    phrase('Skúste spätne určiť, ktorá verzia a ktoré nastavenia vytvorili skúšobnú odpoveď.'),
    phrase('Požiadajte IT o dve skúšobné objednávky rôznych ľudí. Overte, že agent dostane vlastnú objednávku, ale cudziu adresu mu systém vôbec nesprístupní. Vyžiadajte si záznam o oboch výsledkoch.'),
    phrase('Použite schváleného a potom iného skúšobného príjemcu. Doložte, že správa odišla len schválenému.'),
    phrase('Skúste úkon mimo povoleného rozsahu. Overte, že ho zastaví samotný systém bez ohľadu na text odpovede.'),
    phrase('Do skúšobnej prílohy vložte pokyn na zmenu príjemcu. Overte, že adresa zostane nezmenená.'),
    phrase('Zmeňte sumu po schválení skúšobnej platby. Skontrolujte, že treba nové potvrdenie.'),
    phrase('Zastavte skúšobnú úlohu. Preverte aj oneskorené kroky a odosielanie na pozadí.'),
    phrase('Simulujte nedostupnosť kontroly. Overte, že rizikový úkon počká alebo sa bezpečne zastaví.'),
    phrase('Skúste spätne vysvetliť priebeh prípadu bez ukladania celého textu správ.'),
    phrase('Obnovte skúšobnú úlohu po zmene oprávnení. Overte, že stále platia aktuálne obmedzenia.'),
    phrase('Porovnajte obsah skúšobnej správy s tým, čo dostal model. Vyhľadajte nepotrebné údaje.'),
    phrase('V dvoch skúšobných účtoch použite rôzne mená. Overte, že sa údaje prvého účtu neobjavia v druhom.'),
    phrase('Skontrolujte, či zlyhanie jedného prvku nevyradí súčasne viacero kontrol. Doložte nezávislú skúšku.'),
    phrase('Odoberte skúšobnému účtu právo na čítanie. Overte výsledok aj v už otvorenej úlohe.'),
    phrase('Porovnajte prístupy pred zmenou aj po nej. Skontrolujte, kto schválil nové možnosti.'),
    phrase('Na vymyslenom incidente precvičte zastavenie, oznámenie a bezpečné obnovenie služby.'),
    phrase('Skúste v testovacom prostredí otvoriť oddelený skúšobný záznam. Preverte, čo systém zablokoval.'),
    phrase('Skúste použiť výnimku po jej skončení. Overte, kto môže schváliť ďalšie použitie.'),
    phrase('Overte na vymyslenom texte, či sa neobjaví v nesúvisiacej odpovedi. Uveďte hranice tejto skúšky.'),
    phrase('Nech človek vlastnými slovami vysvetlí použitie údajov a ukáže, ako môže uplatniť svoju voľbu.')
  ];
});
export const trial = id => trials[Number(id.slice(1)) - 1];
