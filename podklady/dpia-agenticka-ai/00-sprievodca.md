# Sprievodca prípravou DPIA pre AI agentov

Šablóna pomáha prevádzkovateľovi pripraviť DPIA konkrétnej spracovateľskej operácie alebo odôvodnenej skupiny podobných operácií podľa GDPR. Výsledok treba prispôsobiť nasadeniu a odborne skontrolovať. Vyplnenie formulára samo osebe nepreukazuje zákonnosť ani nepovoľuje začať spracúvanie.

## Postup

1. Vytvorte prázdnu DPIA a určte účel, rozsah, účastníkov a zodpovednú osobu. Posúďte potrebu DPIA podľa čl. 35 a príslušných národných zoznamov.
2. Zmapujte dotknuté osoby, údaje, toky, nástroje, pamäť a dodávateľský reťazec. Rozlíšte skutkovo roly prevádzkovateľov a sprostredkovateľov.
3. Pre každý účel posúďte právny základ a prípadné podmienky čl. 9/10/22. Overte nevyhnutnosť a proporcionalitu, zmluvy a prenosy.
4. Vyberte relevantné rizikové hypotézy a doplňte vlastné scenáre. Hodnoťte možné ujmy právam a slobodám aj pri správne fungujúcom systéme; kybernetické riziko samo nie je celým DPIA.
5. Zvoľte primerané opatrenia, vlastníkov a konkrétne testy. Oddeľte plán, zavedenie a preukázanú účinnosť. Evidujte dôkazy, neistoty a reziduálne riziko.
6. Získajte radu určenej DPO a podľa vhodnosti názory dotknutých osôb. Oprávnená osoba prevádzkovateľa rozhodne o určenej fáze a podmienkach. Ak sa uplatní čl. 36, postupujte pred spracúvaním podľa tohto článku.
7. Udržiavajte posúdenie pri zmene účelu, konfigurácie, prístupov, modelu, dodávateľov, práva alebo dôkazov. Zálohujte svoje DPIA do JSON.

## Podklady

| Dokument | Účel |
| --- | --- |
| [Šablóna DPIA](01-dpia-sablona.md) | 57 otázok v pôvodnej štruktúre EDPB; rozhodovacie podmienky G01–G06. |
| [Riziká](02-katalog-rizik.md) | 24 hypotéz rizikových scenárov na posúdenie relevantnosti. |
| [Opatrenia a skúšky](03-katalog-opatreni-a-testov.md) | 26 návrhov C/T na výber a prispôsobenie riziku. |
| [Register zdrojov](04-register-zdrojov.md) | Vydania, statusy, odkazy a presné lokátory. |
| [Crosswalk](05-crosswalk-a-zdrojova-stopa.md) | Mapa jednotlivých položiek na EDPB, GDPR a ďalšie zdroje. |
| [Metodické limity](06-metodicke-limity.md) | Rozdiely právnych rámcov a upozornenia na zdrojové nepresnosti. |
| [Inventár EDPB](07-inventar-originalu-edpb.md) | 92 sémantických položiek a 303 fyzických buniek originálu. |
| [Firemný postup a prílohy](09-firemny-postup-a-prilohy.md) | K01–K09, EVID, riziková karta, protokol testu a rozhodovanie. |

## Ako čítať pomôcky

`SYN` znamená vlastnú adaptáciu, otázku alebo príklad; citovaný zdroj podporuje princíp, nie automaticky konkrétny test alebo číselný prah. `REF` umožňuje overiť zdroj. Pomôcky sú nevýlučné: možno vybrať jednu, viac alebo žiadnu a doplniť vlastný text. Každé posúdenie začína bez odpovedí a predvolených záverov. Pri N/A treba uviesť dôvod; nevyplnené nie je nízke riziko alebo úspešný test.

Zdrojový stav metodiky je 2.12.2026. EDPB šablóna a explainer v1.0 sú podľa tohto stavu konzultačné podklady; formát je dobrovoľný. Rozhodujú použiteľné právo, skutočnosti a podmienky konkrétneho nasadenia.
