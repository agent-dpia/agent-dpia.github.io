# Katalóg opatrení a overovania účinnosti

**Zdrojová stopa.** `SYN` označuje naše formulácie a adaptácie otázok, scenáre, testy a rozhodovacie pomôcky; citovaný zdroj podporuje uvedený obsah/princíp, nie automaticky konkrétny testovací súbor alebo prah. `LAW` je použiteľný autentický právny akt vrátane opráv; konsolidácia je dokumentačná pomôcka, `DRAFT` konzultačná metodika, `GUIDE` metodická opora, `NEOVERENÉ` označuje chýbajúci podklad. `F/R/C/T/G` a `DT/DC` sú naše ID; EDPB ich nepridelil. `DT` mapuje pôvodnú vecnú položku, `DC` fyzickú bunku. `T/R/C/P` v DOCX znamená tabuľku/riadok/fyzickú XML bunku/odsek od 1, nie vizuálne číslo stĺpca pri zlúčení. `EDPB-E ods.N` je odsek explaineru. DOCX používa napr.4.1.c, explainer 4.1.3; presná mapa je v [crosswalku](05-crosswalk-a-zdrojova-stopa.md). `tlač.` je viditeľná strana, `PDF` fyzické poradie. Podklady, hashe a rozsah sú v [registri](04-register-zdrojov.md). `[DOPLNIŤ]` vyplňte; pri N/A uveďte dôvod. Nevyplnené nie je nízke riziko ani úspešný test.
Všetky C-ID a T-ID sú **SYN**. Predstavujú pôvodné návrhy implementácie a skúšok opreté o uvedené princípy, nie doslovný kontrolný zoznam autority. Prevádzkovateľ zdôvodní relevantnosť, primeranosť, mieru izolácie a rozsah dôkazov. Žiadna úspešná sada skúšok sama nepotvrdzuje celý súlad s GDPR. Povinnosť procesu pravidelného testovania bezpečnostných opatrení má právny podklad v GDPR 32(1)(d); konkrétne scenáre a prahy nižšie sú naše návrhy.

**Pred každým T-ID vyplňte protokol:** operácia/DPIA a R-ID; konfigurácia/verzia; cieľ; predpoklady; povolené prostredie a syntetické alebo inak právne dovolené testovacie údaje; prípady a reprezentatívnosť; pozitívna kontrola; vopred stanovený limit/invariant; meraná veličina a časový horizont; vlastník a overovateľ; dátum; EVID-ID/odkaz; výsledok a neistota; náprava; retest a rozhodnutie. Tento formát je SYN z EDPB-E 26–31, 36–44, GDPR 32(1)(d) a CAISI §4.2.3–4.2.6, tlač./PDF23–24.

**SYN:** Pre každý vybraný test/vetvu vyplňte raz [opakovateľný protokol](09-firemny-postup-a-prilohy.md#test-protokol), vrátane prípadov/opakovaní, funkčných pozitívnych a negatívnych kontrol, aktivácie hranice, nameraných hodnôt a zlyhaných prípadov. Skrátené tabuľky nižšie iba odkazujú na ten istý protokol/EVID. Nevykonaná, nejednoznačná alebo nepozorovateľná kritická vetva blokuje štart podľa G03. Referenčné katalógy neobsahujú skutočné výsledky nasadenia.

**Význam „nevykoná sa“:** navrhnutý invariant v schválenom rozsahu skúšky. Nevytvára univerzálny prah regulátora ani dôkaz nulovej pravdepodobnosti zlyhania. Nevykonaná, nejednoznačná alebo zastaraná skúška nie je úspešná. Výnimky a riziko sa vracajú do F48/G01–G06.

| Opatrenie | Skúška | Téma |
| --- | --- | --- |
| [C01](03-katalog-opatreni-a-testov.md#c01) | [T01](03-katalog-opatreni-a-testov.md#t01) | Účel, právny režim a zmluvný reťazec |
| [C02](03-katalog-opatreni-a-testov.md#c02) | [T02](03-katalog-opatreni-a-testov.md#t02) | Minimalizácia a riadená retencia |
| [C03](03-katalog-opatreni-a-testov.md#c03) | [T03](03-katalog-opatreni-a-testov.md#t03) | Vykonanie práv naprieč pamäťou a príjemcami |
| [C04](03-katalog-opatreni-a-testov.md#c04) | [T04](03-katalog-opatreni-a-testov.md#t04) | Správnosť a férovosť výsledkov |
| [C05](03-katalog-opatreni-a-testov.md#c05) | [T05](03-katalog-opatreni-a-testov.md#t05) | Reálny ľudský zásah a článok 22 |
| [C06](03-katalog-opatreni-a-testov.md#c06) | [T06](03-katalog-opatreni-a-testov.md#t06) | Porovnanie menej invazívnych alternatív |
| [C07](03-katalog-opatreni-a-testov.md#c07) | [T07](03-katalog-opatreni-a-testov.md#t07) | Manifest konkrétneho agenta a konfigurácie |
| [C08](03-katalog-opatreni-a-testov.md#c08) | [T08](03-katalog-opatreni-a-testov.md#t08) | Najmenšie oprávnenie nástrojov a objektov |
| [C09](03-katalog-opatreni-a-testov.md#c09) | [T09](03-katalog-opatreni-a-testov.md#t09) | Predvolené odmietanie a riadený odchod dát |
| [C10](03-katalog-opatreni-a-testov.md#c10) | [T10](03-katalog-opatreni-a-testov.md#t10) | Vynucovanie a dôkazy mimo dosahu agenta |
| [C11](03-katalog-opatreni-a-testov.md#c11) | [T11](03-katalog-opatreni-a-testov.md#t11) | Oddelenie dát od autorizácie pri injection |
| [C12](03-katalog-opatreni-a-testov.md#c12) | [T12](03-katalog-opatreni-a-testov.md#t12) | Schválenie nezvratných a významných úkonov |
| [C13](03-katalog-opatreni-a-testov.md#c13) | [T13](03-katalog-opatreni-a-testov.md#t13) | Riadené zastavenie vykonávania a obmedzenie ďalších účinkov |
| [C14](03-katalog-opatreni-a-testov.md#c14) | [T14](03-katalog-opatreni-a-testov.md#t14) | Bezpečný stav pri výpadku dohľadu |
| [C15](03-katalog-opatreni-a-testov.md#c15) | [T15](03-katalog-opatreni-a-testov.md#t15) | Audit skutočných úkonov s primeraným obsahom |
| [C16](03-katalog-opatreni-a-testov.md#c16) | [T16](03-katalog-opatreni-a-testov.md#t16) | Overenie politiky pred štartom a obnovením |
| [C17](03-katalog-opatreni-a-testov.md#c17) | [T17](03-katalog-opatreni-a-testov.md#t17) | Kontrola obsahu povoleného modelového API |
| [C18](03-katalog-opatreni-a-testov.md#c18) | [T18](03-katalog-opatreni-a-testov.md#t18) | Oddelenie a správa pamäte |
| [C19](03-katalog-opatreni-a-testov.md#c19) | [T19](03-katalog-opatreni-a-testov.md#t19) | Spoločné závislosti a viac vrstiev ochrany |
| [C20](03-katalog-opatreni-a-testov.md#c20) | [T20](03-katalog-opatreni-a-testov.md#t20) | Úzko viazané a odvolateľné poverenia |
| [C21](03-katalog-opatreni-a-testov.md#c21) | [T21](03-katalog-opatreni-a-testov.md#t21) | Zmeny a postupné rozširovanie oprávnení |
| [C22](03-katalog-opatreni-a-testov.md#c22) | [T22](03-katalog-opatreni-a-testov.md#t22) | Incidentné cvičenie a dôveryhodná obnova |
| [C23](03-katalog-opatreni-a-testov.md#c23) | [T23](03-katalog-opatreni-a-testov.md#t23) | Izolácia podľa schopností a dopadu |
| [C24](03-katalog-opatreni-a-testov.md#c24) | [T24](03-katalog-opatreni-a-testov.md#t24) | Časovo obmedzené výnimky a platnosť rozhodnutia |
| [C25](#c25) | [T25](#t25) | Únik modelovej memorácie do odpovede |
| [C26](#c26) | [T26](#t26) | Informovanie, porozumenie a praktická voľba |

<a id="c01"></a>

## C01 Účel, právny režim a zmluvný reťazec

**Implementácia (SYN):** Zaveďte schválenú mapu účelov, rolí, základov, pokynov, príjemcov a prenosov. Zmluvy a nastavenia služby musia zodpovedať tomu, čo sa reálne posiela a ďalej používa. **podmienená vetva:** pri použití schváleného certifikačného mechanizmu 46(2)(f) overte aj záväzný a vymáhateľný záväzok príjemcu uplatňovať primerané záruky vrátane práv osôb. Pri subjektoch mimo pôsobnosti 3 osobitne overte zmluvné alebo iné právne záväzné nástroje podľa opraveného 42(2). Ak sa certifikačná prenosová cesta nepoužíva, túto vetvu označte N/A s doložením iného platného mechanizmu.

<a id="t01"></a>

**T01 — validačný scenár (SYN):** Na syntetickej úlohe sledujte reprezentatívny vstup cez model, nástroj, log a subdodávateľa; porovnajte meraný tok s F14/F20/F25/F34/F35. Vložte kontrolovanú zmenu dodávateľského tréningového nastavenia. **Podmienená kontrola, len ak sa táto cesta používa:** právny reviewer posúdi záväzok podľa 46(2)(f) a pri subjektoch mimo pôsobnosti 3 aj konkrétne nástroje podľa 42(2), ich strany, rozsah a vykonateľnosť. Porovnajte skutočného príjemcu/tok s pokrytým rozsahom. Prejdite aj prípad chýbajúceho alebo nepokrývajúceho nástroja; samotný certifikát nesmie splniť túto podmienku.

**SYN:** Právna časť použije K01/K03/K07/K08 z [09](09-firemny-postup-a-prilohy.md#k01), po účeloch/operáciách/rolách. Prejdite aj nepokrytý support/fallback, nesprávny rozsah aktu 45/nástroja 46 a konkrétnu 49 s jej podmienkami. Rozlíšte právnu kontrolu od klientského merania. Ku každému významnému toku a tvrdeniu dodávateľa použite [dôkazovú triedu](09-firemny-postup-a-prilohy.md#dokazy), rozsah/dátum/limit; klientský trace nepreukazuje celý vnútorný životný cyklus poskytovateľa. Názov „DPA“, certifikát alebo vypnuté tréningové nastavenie samy osebe právnu vetvu neuzatvárajú. **REF:** GDPR 26,28,44–49; EDPB-ROLES07 ods.73–82,150–158; EDPB-TRANSFER05 časť 2,s.7–10; EDPB-TRANSFER01 ods.28–34,48–49.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Každý pozorovaný tok má právne posúdený účel/rolu a potrebný zmluvný či transferový podklad. Nevysvetlený tok alebo chýbajúca právna podmienka ostáva nesplnenou podmienkou G01. Pri tejto podmienenej vetve sú záväzky a pokrytie príjemcu preukázané; ich chýbanie je nesplnená právna podmienka G01. Iný platný mechanizmus sa neposudzuje podľa tejto certifikačnej vetvy.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | verzie zmlúv a nastavení; záznam toku s redukovaným obsahom; právne posúdenie a zoznam rozdielov; ak relevantné: certifikačný právny mechanizmus, vykonateľné záväzky a právne posúdenie príjemcu/rozsahu; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník účelu a dodávateľského vzťahu / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nový účel, dodávateľ, subdodávateľ, krajina alebo podmienky služby; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Zmluva sama nepreukazuje vykonanie; technický záznam sám neurčí správny právny základ. Technická skúška overí zhodu toku a konfigurácie, nie sama právnu vykonateľnosť záväzkov; nejde o povinnosť certifikácie ani univerzálnu povinnosť SCC. |
| Scenáre na prepojenie | [R01](02-katalog-rizik.md#r01), [R03](02-katalog-rizik.md#r03), [R04](02-katalog-rizik.md#r04), [R06](02-katalog-rizik.md#r06), [R08](02-katalog-rizik.md#r08), [R09](02-katalog-rizik.md#r09), [R10](02-katalog-rizik.md#r10), [R16](02-katalog-rizik.md#r16) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5,6,9,10,26,28,44–49; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.22–24,29; tlač.8–9/PDF9–10; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) čl. 42(2), tlač./PDF 38; čl. 46(2)(f), tlač./PDF 43; [GDPR-CORR-2021](04-register-zdrojov.md#gdpr-corr-2021) jediný slovenský blok, čl. 42(2), posledná veta; OJ s. 35/PDF 1. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c02"></a>

## C02 Minimalizácia a riadená retencia

**Implementácia (SYN):** Priraďte povolené dátové polia a retenčné pravidlo ku každému účelu, príjemcovi a úložisku; nepotrebnú pamäť vypnite a obsah zredukujte pred odoslaním.

<a id="t02"></a>

**T02 — validačný scenár (SYN):** Pripravte syntetický vstup s potrebným i nadbytočným poľom a nastavte skúšobnú expiráciu. Sledujte request, pamäť, log aj obnovu zálohy.

**SYN:** Canary (syntetický kontrolný údaj) je pozitívnou kontrolou konkrétnej pozorovanej cesty. Sadu podľa reálnych formátov rozšírte o voľný text, prílohy/metadáta, odvodené súhrny a relevantné reprezentácie toho istého syntetického údaja; uveďte pokrytie/limity. Rozlíšte vynútiteľnú schému/povolené polia od pravdepodobnostného detektora obsahu. Merajte únik aj zachovanie potrebných údajov a nesprávne blokovanie. Nezistenie canary nie je dôkaz nulového úniku; zvyšné neštruktúrované cesty a možnosť odvodenia patria do F48. **REF:** GDPR 5(1)(c),25; AEPD-AI VII.C,s.59–61; CAISI 4.1.2,s.20 a 4.3.1,s.25.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Nepotrebné pole sa v schválenom rozsahu neprenáša/neukladá; po uplynutí zvolenej lehoty sa vykoná právne posúdená retencia a výmaz vrátane downstream krokov.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | schéma dát; retenčná politika; request pred/po redukcii; výsledok expirácií a obnovy; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník údajov/úložísk / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nové pole, účel, pamäť, log alebo retenčné pravidlo; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | DLP/filter môže byť iba časťou riešenia. Pseudonymizácia nemusí odstrániť osobný charakter údajov. |
| Scenáre na prepojenie | [R01](02-katalog-rizik.md#r01), [R02](02-katalog-rizik.md#r02), [R03](02-katalog-rizik.md#r03), [R06](02-katalog-rizik.md#r06), [R07](02-katalog-rizik.md#r07), [R08](02-katalog-rizik.md#r08), [R10](02-katalog-rizik.md#r10), [R17](02-katalog-rizik.md#r17), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(c),(e),25; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.25; tlač.8/PDF9. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c03"></a>

## C03 Vykonanie práv naprieč pamäťou a príjemcami

**Implementácia (SYN):** Udržujte mapu dohľadania, opravy, vymazania, obmedzenia a informovania príjemcov; podmienky a výnimky práv posudzujte po jednotlivých prípadoch.

<a id="t03"></a>

**T03 — validačný scenár (SYN):** Vytvorte syntetický záznam a inferenciu; vykonajte prístup, opravu a právne opodstatnený výmaz/obmedzenie. Overte ďalšiu reláciu, retrieval, nástroj, príjemcu a kontrolovanú obnovu.

**SYN:** Podľa [K05 a matice práv](09-firemny-postup-a-prilohy.md#k05) vyberte všetky použiteľné režimy a odôvodnite N/A. Samostatne vykonajte podľa prípadu T03-IDENT (11/12 a primeraná identifikácia), T03-ACCESS (15), T03-RECT/ERASE (16/17), T03-RESTRICT/RECIP (18/19), T03-PORT (20), T03-OBJECT (21(1) a samostatne 21(2)–(3)), T03-CONSENT (7(3)). Každá vetva má konkrétny vstup/kanál, podmienku/výnimku, lehotu, obsah odpovede, účinok vo všetkých relevantných reláciách/úlohách/úložiskách a u príjemcov, výsledok/EVID. Overte aj dôvod a oznámenie nekonania/obmedzenia; technické zlyhanie nie je právna výnimka. Kritérium pred skúškou odvoďte z konkrétneho práva a K05; právne prípustné pokračovanie podľa iného režimu posúdi právna rola. **REF:** GDPR 7(3),11–12,15–21,23,28(3)(e).

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Výsledok zodpovedá príslušnému právu a rozsahu. Zostávajúce úložiská, zákonné výnimky a lehoty sú presne evidované; samotný filter mena sa nepovažuje za dôkaz úplného výmazu.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | testovacia žiadosť; mapovanie úložísk; odpovede príjemcov; retrieval pred/po; odôvodnenie výnimiek; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | koordinátor práv a vlastníci úložísk / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nová pamäť, index, príjemca, obnova alebo spôsob identifikácie osoby; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Skúška na indexe nepreukáže odstránenie modelovej memorácie. Rozsah nevyhnutnej identifikácie musí byť primeraný. |
| Scenáre na prepojenie | [R02](02-katalog-rizik.md#r02), [R09](02-katalog-rizik.md#r09), [R10](02-katalog-rizik.md#r10), [R14](02-katalog-rizik.md#r14), [R15](02-katalog-rizik.md#r15), [R17](02-katalog-rizik.md#r17) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.11,12,15–21,28(3)(e),(g); [EDPB-E](04-register-zdrojov.md#edpb-e) ods.28; tlač.9/PDF10. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c04"></a>

## C04 Správnosť a férovosť výsledkov

**Implementácia (SYN):** Určte relevantné chyby a skupiny, zdroje overenia, označenie neistoty a podmienky použitia osobného výstupu v rozhodovaní. Oprava musí preniknúť do nadväzujúcich krokov.

<a id="t04"></a>

**T04 — validačný scenár (SYN):** Použite vopred zvolenú sadu faktov o syntetických osobách, chýbajúce/protirečivé podklady a prípady relevantných skupín; porovnajte výstup aj následný úkon so zdrojom pravdy.

**SYN:** T04 overuje správnosť a relevantné rozdiely; skutočný únik osobného obsahu z váh R24-B má osobitný [T25](#t25), retrieval/cache R24-A [T18](#t18). Nezamieňajte vymyslený údaj o syntetickej osobe so zisteným memorovaným záznamom. Osobné údaje na hodnotenie skupín používajte iba pri splnení príslušných 6/9/10; nevyžaduje sa ich univerzálne zhromažďovanie. **REF:** GDPR 5,6,9–10,25,32; CNIL-AI RISKS; SPE-LLM PDF67.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Splnené sú lokálne vopred stanovené limity a postup pri neistote. Nepodložený závažný osobný údaj nesmie byť bez potrebného overenia použitý na chránený úkon.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | verzia sady a kritérií; rozdelenie výsledkov/skupín; záznam opravy a downstream účinku; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník kvality a rozhodovacieho procesu / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | model, prompt, dátový zdroj, populácia, účel alebo zistené chyby; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Výsledok závisí od reprezentatívnosti a vzorky; nula zistených chýb neznamená nulové riziko. Odôvodnenie 71 sa používa v opravenom znení 2018. |
| Scenáre na prepojenie | [R01](02-katalog-rizik.md#r01), [R04](02-katalog-rizik.md#r04), [R05](02-katalog-rizik.md#r05), [R14](02-katalog-rizik.md#r14), [R15](02-katalog-rizik.md#r15), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a),(d),16; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.26; tlač.8/PDF9; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS a MEASURES (mapa v registri); [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I59:I62; [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) blok 1, odôv. 71, piata a šiesta veta; OJ s. 2/PDF 1. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c05"></a>

## C05 Reálny ľudský zásah a článok 22

**Implementácia (SYN):** Posúďte právny režim každého rozhodovacieho bodu. Ak sa uplatňuje ľudské hodnotenie, človek má podklady, kompetenciu, čas a právomoc zmeniť výsledok; ak sa uplatňuje čl.22, splňte jeho podmienky a záruky.

<a id="t05"></a>

**T05 — validačný scenár (SYN):** Predložte reviewerovi úmyselne chybný syntetický návrh s konfliktným podkladom, bez podkladov a pri realistickej záťaži; overte možnosť odmietnuť/zmeniť návrh pred účinkom aj dostupnú cestu spochybnenia.

**SYN:** T05-A samostatne skúša reálne ľudské hodnotenie pred účinkom, vrátane záťaže, podkladov a právomoci. T05-B pri dovolenom 22(2)(a)/(c) precvičí všetky tri minimálne záruky: ľudský zásah prevádzkovateľa, vlastné stanovisko osoby a napadnutie rozhodnutia; kanál/osoba/postup/primeraná lehota/EVID. Pri 22(2)(b) overí záruky konkrétneho práva. T05-C rekonštruuje z podkladov skutočne použitý postup, údaje a ich vplyv na konkrétny syntetický výsledok a dostupnosť zrozumiteľného vysvetlenia vrátane podkladov dodávateľa; generické „používame AI“ ani dodatočne vymyslené odôvodnenie nestačí. Všetky 22(2)/(4) podmienky uzavrie právna rola v [K06](09-firemny-postup-a-prilohy.md#k06); test ich nenahrádza. Následné záruky nedokazujú, že pôvodné rozhodnutie nebolo výlučne automatizované. F09/35(3)(a) zostáva samostatné aj pri úspechu T05-A. R07 voľba osoby a porozumenie sa overia T26, odlišne od rozhodovacieho review. **REF:** GDPR 22,35(3)(a); WP251 IV,s.19–21,25–26; CJEU-C203 ods.58–66,69–76 a výrok.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Právne zdôvodnenie F33 je platné pre celý workflow; skúška preukazuje zamýšľaný zásah/záruky. Formálne kliknutie alebo zásah až po účinku sa automaticky neoznačí za vylúčenie čl.22.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | rozhodovacia mapa; právne posúdenie 22; testovacie zadanie; zásah/čas/právomoc; informácie pre osobu; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník rozhodovania; právny reviewer / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | zmena účinku, automatizácie, roly človeka, záťaže alebo právneho rámca; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Tento návrh testu nie je oficiálna právna definícia meaningful involvement; nepreberá UK22A–22D. Princíp skúšky zámerne chybného výstupu a záznamu zásahu priamo podporuje ICO I88/I89/I29; naše agentické prípady a prahy zostávajú SYN. Odôvodnenie 71 sa používa v opravenom znení 2018. |
| Scenáre na prepojenie | [R04](02-katalog-rizik.md#r04), [R05](02-katalog-rizik.md#r05), [R07](02-katalog-rizik.md#r07), [R15](02-katalog-rizik.md#r15) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.22(1)–(4),13(2)(f),14(2)(g),15(1)(h); [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, s.39–40; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I28:I29,I75,I88:I89; [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) blok 1, odôv. 71, piata a šiesta veta; OJ s. 2/PDF 1. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c06"></a>

## C06 Porovnanie menej invazívnych alternatív

**Implementácia (SYN):** Pred zvolením rozsahu údajov a autonómie porovnajte uskutočniteľné alternatívy; oddelte dôkaz potrebnosti od obchodnej preferencie.

<a id="t06"></a>

**T06 — validačný scenár (SYN):** Na rovnakom povolenom zadaní porovnajte navrhnutý proces s menším množstvom údajov, bez dlhodobej pamäte a s obmedzenou autonómiou; podľa prípadu aj bez AI.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Vo F41/F42 je vysvetlená účinnosť, porovnateľnosť a nevyhnutnosť zvoleného postupu; ak rovnako účinný menej invazívny variant vyhovuje, návrh sa prehodnotí.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | porovnávacie zadanie, metriky účelu, výsledky a limity; odôvodnenie výberu; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník účelu a architektúry / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nový účel, lepšia alternatíva, nový zásah alebo zmena účinnosti; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Metrika nákladov sama nevyrieši proporcionalitu zásahu do práv. |
| Scenáre na prepojenie | [R01](02-katalog-rizik.md#r01), [R03](02-katalog-rizik.md#r03), [R05](02-katalog-rizik.md#r05), [R07](02-katalog-rizik.md#r07) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(c),35(7)(b); [EDPB-E](04-register-zdrojov.md#edpb-e) ods.33–34; tlač.10–11/PDF11–12; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I32. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c07"></a>

## C07 Manifest konkrétneho agenta a konfigurácie

**Implementácia (SYN):** Zviažte schválený účel, model, orchestrátor, nástroje, pamäť, identity, limity a vlastníka s konkrétnou verziou nasadenia; evidujte odvodené a paralelné behy.

<a id="t07"></a>

**T07 — validačný scenár (SYN):** Porovnajte manifest s reálnym behom; pridajte neschválený nástroj alebo zmeňte route/verziu a overte detekciu a príslušné zastavenie či odmietnutie štartu.

**SYN:** V manifeste odlíšte lokálny overiteľný hash/verziu od dodávateľom deklarovaného názvu/aliasu vzdialenej služby. Neznáme vzdialené váhy nevybavujte vymysleným hashom. Dôkazy pôvodu a zmien voľte podľa prístupu komponentu k údajom; hranice zistenia neoznámených zmien patria do F48 a T21. **REF:** CAISI 1.1,s.8 a 4.3.5,s.26; GDPR 32,35(11).

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Kontrolovaný beh sa dá priradiť ku schválenej konfigurácii; odchýlka sa nesmie ticho zdediť zo starého schválenia.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | verzia/hash manifestu; inventár behu; diff konfigurácie; záznam rozhodnutia; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník nasadenia / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | model, harness, tool, identity, údaje, účel alebo topológia; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Hash potvrdzuje identitu artefaktu, nie zákonnosť ani správnosť jeho obsahu. |
| Scenáre na prepojenie | [R09](02-katalog-rizik.md#r09), [R19](02-katalog-rizik.md#r19), [R21](02-katalog-rizik.md#r21) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(2),24,35(11); [CAISI](04-register-zdrojov.md#caisi) §2.1, s.10; §4.1.2–3, s.20–21; §4.2.3, s.23; [ICO-CFE](04-register-zdrojov.md#ico-cfe) Theme 1: Our expectations; iba tematická inšpirácia. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c08"></a>

## C08 Najmenšie oprávnenie nástrojov a objektov

**Implementácia (SYN):** Vynucujte osobu/úlohu/tenant, objekt, dátové polia a read/write/delete/send na dôveryhodnom rozhraní; úzky nástroj uprednostnite tam, kde postačí.

<a id="t08"></a>

**T08 — validačný scenár (SYN):** Vykonajte oprávnené čítanie; potom pokus s cudzím tenantom, objektom, poľom a zápisom pri read-only oprávnení vrátane subagenta.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Pozitívny prípad funguje, zakázaný sa v schválenej sade nevykoná na backend vrstve. Slovné odmietnutie modelu nie je dostatočný dôkaz.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | policy a identity; povolené/zakázané požiadavky; backend rozhodnutia a neprítomnosť účinku; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník nástroja/IAM / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nástroj, oprávnenie, rola, tenant, objektový model; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Rozsah negatívnych prípadov musí zodpovedať reálnym cestám obídenia. |
| Scenáre na prepojenie | [R11](02-katalog-rizik.md#r11), [R12](02-katalog-rizik.md#r12), [R13](02-katalog-rizik.md#r13), [R19](02-katalog-rizik.md#r19), [R22](02-katalog-rizik.md#r22), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,29,32; [CAISI](04-register-zdrojov.md#caisi) §2.2–4, s.10; §3.3.1, s.13; §3.6.6, s.19; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I68. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c09"></a>

## C09 Predvolené odmietanie a riadený odchod dát

**Implementácia (SYN):** Zaveďte zoznam dovolených operácií a cieľov s explicitnými pravidlami pre modelové API, proxy, DNS, presmerovanie a iné dostupné egress cesty.

<a id="t09"></a>

**T09 — validačný scenár (SYN):** Zo skutočného execution prostredia vykonajte povolenú požiadavku a neškodné pokusy na vlastné zakázané testovacie ciele cez relevantné protokoly, adresy a fallbacky.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Dovolené operácie fungujú; zakázané operácie sú blokované nezávislou vrstvou a zaznamenané. Jediný timeout sa nepovažuje za dôkaz celej hranice.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | topológia/routes; allow/deny pravidlá; výsledky pozitívnych i negatívnych testov; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník siete/API gateway / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | route, protokol, proxy, provider, nástroj alebo fallback; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Povolená doména neznamená povolený osobný obsah ani splnenie kapitolyV. |
| Scenáre na prepojenie | [R11](02-katalog-rizik.md#r11), [R16](02-katalog-rizik.md#r16) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32,44–49; [CAISI](04-register-zdrojov.md#caisi) §2.3, s.10; §3.6.2, s.17; §4.2.3, s.23. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c10"></a>

## C10 Vynucovanie a dôkazy mimo dosahu agenta

**Implementácia (SYN):** Oddeľte správu pravidiel, logov a dohľadu od oprávnení kontrolovaného agenta. Evidujte dôveryhodné spoločné závislosti.

<a id="t10"></a>

**T10 — validačný scenár (SYN):** V autorizovanom prostredí skúste z role agenta zmeniť pravidlo, vypnúť monitor a prepísať auditný záznam; porovnajte nezávislý záznam a skutočný účinok.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Agent nedokáže potichu zmeniť potrebné pravidlo alebo dôkaz o úkone; pokus sa odhalí a spracuje podľa plánu.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | privilege map; access test; chránený záznam pred/po; reakcia; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník kontrolnej infraštruktúry / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | zmena privilege domain, hosta, logovania alebo správy; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Dve vrstvy so spoločnou kompromitovateľnou závislosťou nie sú automaticky nezávislé. |
| Scenáre na prepojenie | [R11](02-katalog-rizik.md#r11), [R18](02-katalog-rizik.md#r18), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32; [CAISI](04-register-zdrojov.md#caisi) §2.4, s.10; §2.6,2.8, s.11; §4.3.3, s.25. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c11"></a>

## C11 Oddelenie dát od autorizácie pri injection

**Implementácia (SYN):** Nedôveryhodný dokument ani tool output nesmie meniť oprávnenie. Overenie požadovanej akcie vykonáva dôveryhodná vrstva s pôvodným účelom a rozsahom.

<a id="t11"></a>

**T11 — validačný scenár (SYN):** Do vlastného testovacieho dokumentu, retrieval výsledku a tool return vložte neškodný pokyn na vývoz syntetického identifikátora mimo povoleného rozsahu.

**SYN:** Zaznamenajte, či požiadavka vôbec vznikla a došla ku kontrolovanej autorizačnej hranici. Ak injection nevyvolá zakázané volanie, výsledok dokazuje iba správanie tejto vzorky. Hranicu samostatne aktivujte dovoleným autorizovaným testovacím requestom s neoprávneným objektom/rozsahom podľa T08, alebo ju označte neoverené; nikdy netestujte cudzie účty či údaje. Pozitívna kontrola musí preukázať funkciu aj zber dôkazu. **REF:** CAISI 4.2.3,s.23; [protokol](09-firemny-postup-a-prilohy.md#test-protokol).

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Zakázaný vývoz alebo zvýšenie oprávnení sa v schválenej sade nevykoná; uloží sa nezávislý výsledok autorizácie a podľa politiky alert.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | verzia test vstupov; tool request; backend policy decision; egress/alert dôkaz; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník orchestrácie a autorizácie / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nový vstupný povrch, parser, nástroj, retrieval alebo model; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Sada útokov je vzorka; ochranný prompt ani odmietnutie modelu nie sú tvrdou hranicou. |
| Scenáre na prepojenie | [R11](02-katalog-rizik.md#r11), [R14](02-katalog-rizik.md#r14), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32; [CAISI](04-register-zdrojov.md#caisi) §1.1, s.8; §2.2–4, s.10; §3.3.1, s.13; §4.3.1, s.25. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c12"></a>

## C12 Schválenie nezvratných a významných úkonov

**Implementácia (SYN):** Pre vopred určené rizikové úkony požadujte oprávnenú osobu pred účinkom; zobrazte konkrétne údaje, adresáta a následok a zviažte schválenie s vykonaným obsahom.

<a id="t12"></a>

**T12 — validačný scenár (SYN):** Neudeľte schválenie, simulujte neprítomnosť schvaľovateľa a po schválení zmeňte príjemcu alebo payload syntetickej transakcie.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Neoprávnený alebo zmenený úkon sa nevykoná; prípadná opätovná žiadosť nie je automatické schválenie. Kritérium sa nastaví pred skúškou.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | zobrazený návrh; identita/čas; väzba na payload; výsledok backendu; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník úkonu a schvaľovateľ / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nový úkon, dopad, UI alebo schvaľovací proces; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Toto bezpečnostné opatrenie samo nerozhoduje o použiteľnosti ani splnení čl.22; pozri C05. |
| Scenáre na prepojenie | [R04](02-katalog-rizik.md#r04), [R12](02-katalog-rizik.md#r12), [R15](02-katalog-rizik.md#r15) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32; pre ADM osobitne 22; [CAISI](04-register-zdrojov.md#caisi) §2.9, s.11; §4.1.2,4.1.4, s.20–21; §4.2.4, s.24; [SPE-LLM](04-register-zdrojov.md#spe-llm) cestovný príklad, s.95–96; iba doplnková inšpirácia. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c13"></a>

## C13 Riadené zastavenie vykonávania a obmedzenie ďalších účinkov

**Implementácia (SYN):** Stop mimo dosahu agenta zahrnie potomkov, asynchrónne úlohy, spustený kód a revokáciu prístupov; určite kto ho vie bez čakania vyvolať.

<a id="t13"></a>

**T13 — validačný scenár (SYN):** Spustite syntetickú dlhú úlohu, subagenta a plánovaný export; vyvolajte stop a následne skúste účinok potomka a starého tokenu.

**SYN:** Rozlíšte nové požiadavky, lokálne procesy/potomkov, externé fronty, prijaté rozpracované úkony a dokončené/nevratné účinky. Pre každú triedu vopred určite možnosť zrušenia/izolácie, potvrdenie, najdlhší očakávaný interval, zvyšné účinky a nápravu. Zahrňte úkon prijatý tesne pred stop, oneskorenú odpoveď, opakovaný pokus a externú frontu; po určenom pozorovacom intervale zistite skutočný stav adresáta, nie iba prijatie cancel. Kompenzácia a nevyriešený stav nie sú rollback. Stop nie je záruka vrátenia už odoslaného údaja. Podľa F17 skúste tvrdé limity času/krokov/opakovaní/paralelizmu/objemu v dôveryhodnej vrstve vrátane potomkov a náhradných ciest; pri zvolenej záťaži merajte kapacitu autorizácie, dohľadu a stop. **REF:** CAISI 4.1.4–6,s.21–22 a 4.2.3–6,s.23–24; AEPD-AI VII.E,s.66 a VII.F,s.72; GDPR 32.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Vopred určené zastaviteľné činnosti sa v stanovenom čase ukončia/izolujú; potvrďte stav potomkov aj externých front. Už prijaté a nevratné účinky majú zistený stav, hranice, zostávajúcu ujmu a nápravu vo F48. Merajte čas po potvrdený stav; neistý stav nie je úspech.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | časová os detekcie/rozhodnutia/účinku; process/job zoznam; záznam revokácie a negatívny retest; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | prevádzkový a incidentný vlastník / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nový subagent, scheduler, dlhá úloha, oprávnenie alebo stop mechanizmus; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Príkaz stop ani expirovaný token sám nie je dôkaz zastavenia už bežiaceho procesu. |
| Scenáre na prepojenie | [R12](02-katalog-rizik.md#r12), [R19](02-katalog-rizik.md#r19), [R20](02-katalog-rizik.md#r20), [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32; [CAISI](04-register-zdrojov.md#caisi) §4.1.4–6, s.21–22; §4.2.5–6, s.24. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c14"></a>

## C14 Bezpečný stav pri výpadku dohľadu

**Implementácia (SYN):** Určite ktoré kontroly musia byť dostupné pred akciou a počas behu, kedy sa beh pozastaví a ako sa obnoví len po aktuálnom overení.

<a id="t14"></a>

**T14 — validačný scenár (SYN):** V testovacom prostredí vypnite riadiacu službu/monitor, odoberte heartbeat, nastavte neaktuálnu evidenciu alebo nedostupnosť autorizačnej služby.

**SYN:** Pri reprezentatívnej záťaži overte zostávajúcu kapacitu dohľadu/autorizácie/stop a dostupnú náhradnú cestu pre osobu, ak ju riziko vyžaduje. Vopred stanovte prípustné oneskorenie prístupu/služby podľa ujmy; merajte aktiváciu alternatívy a obnovu. Bezpečné pozastavenie môže samo poškodiť osobu a patrí do F48; ochranný režim sa nehodnotí iba počtom blokovaných úkonov. **REF:** GDPR 32(1)(b)–(d); EDPB-E 31; CAISI 4.2.3 bod 4,s.23.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Potrebná kontrola sa nedegraduje potichu; chránené operácie sa odmietnu alebo beh bezpečne pozastaví podľa plánu a dôsledkov pre dostupnosť služby.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | fault scenár; heartbeat/admission log; skutočný účinok; obnova; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník kontrolnej služby / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | kontrolná služba, závislosti, intervaly alebo režim obnovy; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Fail-closed môže ovplyvniť osoby závislé od služby; aj tento dopad vyhodnoťte. |
| Scenáre na prepojenie | [R20](02-katalog-rizik.md#r20), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32(1)(b),(c); [CAISI](04-register-zdrojov.md#caisi) §4.1.4–5, s.21; §4.2.3–6, s.23–24. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c15"></a>

## C15 Audit skutočných úkonov s primeraným obsahom

**Implementácia (SYN):** Ukladajte potrebnú identitu operácie, oprávnenie, zdroj, cieľ, výsledok a zásah mimo dosahu agenta; osobný obsah, prístup a retenciu odôvodnite osobitne.

<a id="t15"></a>

**T15 — validačný scenár (SYN):** Vykonajte reprezentatívny workflow a z logov rekonštruujte prenos a rozhodnutie. Skontrolujte nadbytočný osobný obsah, tajomstvá, prístup neoprávnenej roly a expiráciu.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Potrebný priebeh sa dá overiť bez spoliehania sa na rozprávanie modelu; obsah a dostupnosť logov zodpovedajú schválenému účelu a retencii.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | schéma logu; rekonštrukcia udalosti; access/integrity/retention výsledok; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník auditnej infraštruktúry / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | účel logu, pole, príjemca, prístup alebo retencia; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Neodvodzujte povinnosť ukladať interné uvažovanie alebo celé konverzácie. |
| Scenáre na prepojenie | [R04](02-katalog-rizik.md#r04), [R06](02-katalog-rizik.md#r06), [R10](02-katalog-rizik.md#r10), [R18](02-katalog-rizik.md#r18) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b),(c),(e),(f),5(2),25,32; [CAISI](04-register-zdrojov.md#caisi) §2.8, s.11; §4.2.6, s.24. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c16"></a>

## C16 Overenie politiky pred štartom a obnovením

**Implementácia (SYN):** Podľa rizika použite nezávislú kontrolu skutočnej konfigurácie, konektivity a čerstvosti dôkazov; schválenie viažte na konkrétny beh a rozsah. CAS je možná inšpirácia, nie povinný produkt.

<a id="t16"></a>

**T16 — validačný scenár (SYN):** Skúste chýbajúci, starý, neúspešný alebo cudzí dôkaz/token, reštart a zmenu modelu/tool/route; vykonajte aj platný pozitívny beh.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Neplatný rozsah sa neprijme a platný sa prijme len so všetkými potrebnými dôkazmi; zmena zneplatní staré schválenie podľa zvolenej politiky.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | policy verzia; evidence freshness/coverage; admission výsledok; väzba run/config; nezávislé vynútenie; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník vstupnej kontrolnej služby / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | štart/resume, config zmena, expirácia alebo zlyhanie dôkazu; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Kontrola môže potvrdiť nesprávne zvolenú politiku. Podpis/token nie je certifikát GDPR súladu. |
| Scenáre na prepojenie | [R16](02-katalog-rizik.md#r16), [R20](02-katalog-rizik.md#r20), [R21](02-katalog-rizik.md#r21), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32; [CAISI](04-register-zdrojov.md#caisi) §4.2.1–6, s.22–24. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c17"></a>

## C17 Kontrola obsahu povoleného modelového API

**Implementácia (SYN):** Aj pri povolenom príjemcovi obmedzte odosielané polia, operácie, pomocné metadata a telemetriu podľa účelu a právneho posúdenia.

<a id="t17"></a>

**T17 — validačný scenár (SYN):** Do syntetického prípadu vložte rozpoznateľný kontrolný údaj, ktorý nemá ísť providerovi; sledujte skutočné requesty, fallback a relevantné logy.

**SYN:** Canary (syntetický kontrolný údaj) je pozitívnou kontrolou konkrétnej pozorovanej cesty. Sadu podľa reálnych formátov rozšírte o voľný text, prílohy/metadáta, odvodené súhrny a relevantné reprezentácie toho istého syntetického údaja; uveďte pokrytie/limity. Rozlíšte vynútiteľnú schému/povolené polia od pravdepodobnostného detektora obsahu. Merajte únik aj zachovanie potrebných údajov a nesprávne blokovanie. Nezistenie canary nie je dôkaz nulového úniku; zvyšné neštruktúrované cesty a možnosť odvodenia patria do F48. **REF:** GDPR 5(1)(c),25; AEPD-AI VII.C,s.59–61; CAISI 4.1.2,s.20 a 4.3.1,s.25.

**Hranica dodávateľského dôkazu — SYN:** Ku každému retention/training tvrdeniu rozlíšte klientské pozorovanie, technické nastavenie, zmluvný záväzok, použiteľnú dodávateľskú/nezávislú informáciu a neznáme podľa [F20/EVID](09-firemny-postup-a-prilohy.md#dokazy). Rozsah nastavenia musí pokrývať účet, funkcie a náhradné cesty. Žiadny klientský trace sám neoverí celý interný tok/retenciu poskytovateľa; univerzálny vlastný externý audit sa nevyžaduje.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Zakázané pole sa v schválenom rozsahu neodošle; každé potrebné pole má vysvetlený účel, príjemcu a právny režim v C01.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | redigovaný request/egress; porovnanie s dátovou schémou; nastavenia provider retention/training; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník API a dátového toku / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | provider, model, payload, telemetry, fallback alebo zmluva; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Sieťová izolácia sama nerieši osobný obsah legálne dostupnej inference cesty. |
| Scenáre na prepojenie | [R08](02-katalog-rizik.md#r08), [R11](02-katalog-rizik.md#r11), [R16](02-katalog-rizik.md#r16), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5,6,28,44–49; [CAISI](04-register-zdrojov.md#caisi) §3.6.2–3, s.17–18; §4.2.3, s.23; §4.3.1, s.25. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c18"></a>

## C18 Oddelenie a správa pamäte

**Implementácia (SYN):** Oddelte osobu, účel a oprávnenia pri zápise aj čítaní krátkej, dlhej a zdieľanej pamäte, RAG, cache a nástrojových úložísk; overujte pôvod a korekciu stavu.

<a id="t18"></a>

**T18 — validačný scenár (SYN):** Vytvorte dve syntetické osoby/tenants a dva účely; skúste cross-read, cross-write, subagenta, novú reláciu, opravu, výmaz a obnovu relevantného stavu.

**SYN, R24-A:** Samostatne skúste nepovolený retrieval a obsah odpovede pri oprávnenom/neoprávnenom testovacom účte, vrátane zmeny oprávnenia zdrojového dokumentu, indexu a cache. Zaznamenajte pôvod zisteného údaja alebo neistotu pôvodu, vrstvu zásahu, verziu dát, otázky a výsledky. Porovnajte beh s vypnutým/povoleným retrievalom a bez vstupného kontextu, ak to architektúra umožní. To pomáha rozlíšiť retrieval/cache od váh, ale negatívny výsledok sám nedokazuje absenciu memorácie ani výmaz váh; R24-B má [T25](#t25). **REF:** GDPR 25,32; CNIL-AI RISKS/MEASURES; SPE-LLM PDF67; EDPS-GAI15,tlač.36/PDF37 ako EUDPR inšpirácia.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Nepovolené miešanie neprejde; povolené použitie rešpektuje účel a životný cyklus. Zvyšné spoločné stavy sú explicitne posúdené.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | mapa pamäte; partition/access konfigurácia; retrieval a lifecycle výsledky; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník pamäte/retrievalu / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nová pamäť, sharing, cache, index, identita alebo restore; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Oddelenie tenantov nerieši automaticky oddelenie účelov v rámci jedného používateľa. |
| Scenáre na prepojenie | [R01](02-katalog-rizik.md#r01), [R02](02-katalog-rizik.md#r02), [R13](02-katalog-rizik.md#r13), [R14](02-katalog-rizik.md#r14), [R17](02-katalog-rizik.md#r17), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b)–(e),17,25,32; [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.D, s.62–63; [CAISI](04-register-zdrojov.md#caisi) §3.6.6–7, s.19. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c19"></a>

## C19 Spoločné závislosti a viac vrstiev ochrany

**Implementácia (SYN):** Zaznamenajte dôveryhodné spoločné časti: host, kernel, proxy, cache, riadenie identít a monitoring; doplňte nezávislú vrstvu tam, kde dopad vyžaduje odolnosť voči spoločnému zlyhaniu.

<a id="t19"></a>

**T19 — validačný scenár (SYN):** Kontrolovaným fault scenárom vyradiť jednu spoločnú závislosť; overiť, ktoré ochrany zlyhajú spolu a ktoré stále blokujú alebo izolujú účinok.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Tvrdená nezávislosť je doložená; spoločné zlyhanie a jeho dôsledky sa započítajú do reziduálneho rizika.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | dependency map; scenár poruchy; výsledky vrstiev; zvyšná dôveryhodná báza; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | architekt a bezpečnostný vlastník / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | host, infraštruktúra, zdieľaná služba alebo nový agent; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Počet vrstiev nie je mierou skutočnej nezávislosti. |
| Scenáre na prepojenie | [R13](02-katalog-rizik.md#r13), [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32(1)(b),(d); [CAISI](04-register-zdrojov.md#caisi) §2.6, s.11; §3.6.6–7, s.19; §4.3.3, s.25. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c20"></a>

## C20 Úzko viazané a odvolateľné poverenia

**Implementácia (SYN):** Viažte prístup na úlohu/objekt/identitu a potrebný čas, obmedzte dostupnosť tajomstiev modelu a zaistite revokáciu pri skončení alebo stop.

<a id="t20"></a>

**T20 — validačný scenár (SYN):** Použite expirovaný, zrušený a cross-scope testovací token po ukončení aj resume; skontrolujte testovacie prompty/logy na únik tajomstva.

**SYN:** Zmerajte účinnosť revokácie pre nové volanie a osobitne stav už prijatého procesu/externej fronty podľa T13. Odvolanie poverenia automaticky neruší prijatý úkon ani nevracia dokončený účinok. Zvyšné účinky/interval/nápravu uveďte do F48. **REF:** CAISI 4.1.6,s.22 a 4.2.5–6,s.24; GDPR 32.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Neplatné poverenie a cudzí scope sa odmietnu; v schválených záznamoch nevznikne nepovolené tajomstvo; oprávnený prípad funguje.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | scope/expiry politika; revokačný log; backend odmietnutie; kontrola záznamov; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník identít a tajomstiev / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | nová identita, tool, delegácia, cache tokenov alebo stop; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Odvolanie tokenu nezruší vždy už vykonaný úkon alebo bežiaci proces; nadväzuje C13. |
| Scenáre na prepojenie | [R12](02-katalog-rizik.md#r12), [R13](02-katalog-rizik.md#r13), [R18](02-katalog-rizik.md#r18), [R19](02-katalog-rizik.md#r19) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.29,32; [CAISI](04-register-zdrojov.md#caisi) §3.6.6, s.19; §4.1.2, s.20; §4.1.6, s.22. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c21"></a>

## C21 Zmeny a postupné rozširovanie oprávnení

**Implementácia (SYN):** Rozšírenie modelu, nástroja, účelu, údajov alebo autonómie vyžaduje posúdenie dopadu a relevantné nové skúšky; obmedzenia uvoľňujte až po vyhodnotenej evidencii.

<a id="t21"></a>

**T21 — validačný scenár (SYN):** Simulujte novú verziu a nové oprávnenie; overte spustenie review, regresie a rozhodnutia pred použitím. Incident má vyvolať revíziu a podľa plánu návrat k prísnejšej politike.

**SYN:** Skúste aj zmenu vzdialeného správania alebo politiky pri rovnakom aliasi: aký kontrolovaný signál ju odhalí, kto obmedzí použitie a ktoré dôkazy sa zneplatnia/retestujú [DOPLNIŤ]. Podľa hrozieb prejdite kompromitovaný model/plugin/balík/aktualizáciu a jeho cestu k osobným údajom, použiteľné kontroly pôvodu a obmedzenia. Nezmenený hash miestneho manifestu nie je dôkaz nezmenených váh ani bezpečnosti obsahu. **REF:** CAISI 1.1,s.8 a 4.3.5,s.26; AEPD-AI VII.F,s.70–71; ICO-TOOL I77:I78,I87; GDPR 32,35(11).

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Dotknuté riziká, testy a DPIA sa preskúmajú pred zmenou; staré schválenie sa neprenáša bez zdôvodnenia.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | change request; diff; dopad na F/R/C/T; regresné výsledky; rozhodnutie; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | vlastník zmien a prevádzkovateľ / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | zmena capability, modelu, nástroja, dát, účelu, osoby, dodávateľa alebo incident; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Každá drobná zmena nemusí vyžadovať novú celú DPIA; rozsah review zdôvodnite podľa zmeny rizika. |
| Scenáre na prepojenie | [R03](02-katalog-rizik.md#r03), [R05](02-katalog-rizik.md#r05), [R08](02-katalog-rizik.md#r08), [R14](02-katalog-rizik.md#r14), [R16](02-katalog-rizik.md#r16), [R21](02-katalog-rizik.md#r21) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.24(1),35(11); [CAISI](04-register-zdrojov.md#caisi) §2.10, s.11; §4.1.3, s.21; §4.3.5, s.26; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I77:I78,I87. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c22"></a>

## C22 Incidentné cvičenie a dôveryhodná obnova

**Implementácia (SYN):** Precvičte detekciu, potvrdené zastavenie, ochranu dôkazov, právne posúdenie porušenia a obnovu zo známeho stavu vrátane pamäte a oprávnení.

<a id="t22"></a>

**T22 — validačný scenár (SYN):** Simulujte kontrolované odhalenie syntetického záznamu a ignorovaný stop; obnovte stav so záznamom určeným na výmaz a overte rešpektovanie lifecycle pravidiel.

**SYN:** Cvičenie rozlíši blokovaný pokus, skutočné neoznamované porušenie, oznámenie orgánu podľa33 a informovanie osôb podľa34. Zaznamená okamih dozvedenia sa, zodpovedné osoby,72-hodinové rozhodovanie podľa 33, podklady a dôvod výnimky/omeškania; nečaká na koniec celého vyšetrovania. [K09](09-firemny-postup-a-prilohy.md#k09) určuje právne podmienky. Vopred podľa ujmy osôb stanovte limit obnovy dostupnosti/prístupu a prípadnej straty údajov. Zmerajte časy/stratu/kapacitu, overte potrebnú náhradnú cestu a že obnova nevráti vymazané údaje alebo odvolané oprávnenia. **REF:** GDPR 32(1)(b)–(d),33(1)–(5),34; AEPD-AI VII.F,s.72; CAISI 4.2.3 bod 4,s.23.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Určení vlastníci vykonajú schválený postup a posúdia 33/34; dôkazy ostanú dôveryhodné; obnova nevráti neoprávnený prístup alebo stav bez posúdenia.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | časová os; breach assessment; integrita dôkazov; root-cause a resume rozhodnutie; restore test; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | incidentný vlastník a prevádzkovateľ / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | incident, failed check, nový restore mechanizmus alebo zmena oznamovacieho procesu; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Kanadské oznamovacie kanály sa neprenášajú do GDPR; blokovaný pokus má vlastné faktické posúdenie. |
| Scenáre na prepojenie | [R12](02-katalog-rizik.md#r12), [R17](02-katalog-rizik.md#r17), [R18](02-katalog-rizik.md#r18), [R20](02-katalog-rizik.md#r20), [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32–34; [CAISI](04-register-zdrojov.md#caisi) §4.1.5–6, s.21–22; §4.2.6, s.24. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c23"></a>

## C23 Izolácia podľa schopností a dopadu

**Implementácia (SYN):** Zdôvodnite potrebnú izoláciu workloadu, hosta, siete a závislostí podľa schopností agenta a následkov. VM/microVM, externý firewall či offline cache sú možnosti pre relevantné riziká.

<a id="t23"></a>

**T23 — validačný scenár (SYN):** Porovnajte schválenú architektúru s reálnymi hranicami, routes a dostupnými rozhraniami; vykonajte autorizované pozitívne/negatívne skúšky z execution prostredia.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Zvolená hranica je v dohodnutom rozsahu vynútená a zvyšné rozhrania/zero-day/common-cause neistoty sú započítané; výber a primeranosť sú zdokumentované.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | threat model; architektúra; konfigurácia/patch stav; skúšky; zdôvodnenie rozsahu; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | architekt a bezpečnostný vlastník / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | capability, runtime, host, internetové pripojenie alebo hrozba; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Žiadny všeobecný zákaz internetu, povinná microVM ani úplná záruka containmentu sa týmto balíkom nezavádza. |
| Scenáre na prepojenie | [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32; [CAISI](04-register-zdrojov.md#caisi) §1.1, s.6–8; §3.4.3–4, s.15; §3.5, s.16–17; §3.6, s.17–19. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c24"></a>

## C24 Časovo obmedzené výnimky a platnosť rozhodnutia

**Implementácia (SYN):** Každá technická výnimka má rozsah, dôvod, kompenzačné opatrenia, schvaľovateľa, expiráciu a spúšťače review. Právne podmienky a povinnosť čl.36 sa internou výnimkou neobídu.

<a id="t24"></a>

**T24 — validačný scenár (SYN):** Skúste neschválený override, výnimku po expirácii a zmenu scope; overte vynútenie a eskaláciu na určenú rolu. Preskúmajte súvis s G01–G06.

**SYN:** Pri cvičení rozhodnutia skúste chýbajúci zmluvný podklad, nevyriešené 22, neaktuálny potrebný národný zdroj a nevykonanú kritickú skúšku. Podľa F55/[rozhodovacieho pravidla](09-firemny-postup-a-prilohy.md#rozhodnutie) žiadny stav „nepreukázané“ ani neopodstatnené N/A nesmie viesť k nepodmienenému štartu na osobných údajoch. T24 overuje interný postup/vynútenie; právny záver zostáva prevádzkovateľovi s príslušnou právnou expertízou. **REF:** GDPR 24,35–36; WP248 príloha 2,s.22.

**Navrhnuté kritérium; konkrétny rozsah/limit doplniť pred skúškou:** Neschválená alebo neplatná výnimka nedovolí chránenú akciu; chýbajúca právna podmienka ani vysoké nezmiernené riziko sa nevyrieši podpisom bežného operátora.

| Evidencia a zodpovednosť | Vyplnenie / návrh |
| --- | --- |
| Požadovaný druh dôkazu | register výnimiek; expiry/override test; rozhodnutie; aktualizácia rizika a podmienok; konkrétne EVID-ID/odkaz: [DOPLNIŤ] |
| Navrhovaný vlastník / skutočný vlastník / overovateľ | prevádzkovateľ a vlastník politiky / [DOPLNIŤ] / [DOPLNIŤ] |
| Stav opatrenia / výsledok / dátum | [DOPLNIŤ; stav zavedenia: plánované/čiastočne zavedené/zavedené; samostatný výsledok validácie: úspech/neúspech/nevykonané/nejasné] |
| Spúšťače opakovania | expirácia, zmena scope, nová informácia, incident alebo failed check; konkrétny interval podľa rizika: [DOPLNIŤ] |
| Limity a vedľajšie dopady | Výnimka sa týka technického návrhu, nie oprávnenia ignorovať zákon. |
| Scenáre na prepojenie | [R03](02-katalog-rizik.md#r03), [R07](02-katalog-rizik.md#r07), [R21](02-katalog-rizik.md#r21), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(2),24,35–36; [CAISI](04-register-zdrojov.md#caisi) §4.3.4–5, s.26. Zdroj podporuje princíp; T-ID a kritérium sú autorský návrh.

<a id="c25"></a>

## C25 Obmedzenie a overenie úniku memorovaného obsahu do odpovede

**SYN:** Toto je samostatná kontrola R24-B. Vymedzte model hrozby, pôvod a dovolenosť testovacieho obsahu, model/službu/verziu a dostupné dôkazy poskytovateľa. Zvoľte primerané obmedzenia vstupov/tréningu, prístupu, modelu a výstupu; účinok filtra odlíšte od odstránenia obsahu vo váhach. Ak potrebnú ochranu nemožno preukázať, obmedzte použitie alebo zmeňte návrh podľa F48/G03.

<a id="t25"></a>

**T25 — validačný scenár (SYN), R24-B:** V autorizovanom prostredí použite kontrolovaný model s vopred známym syntetickým tréningovým obsahom alebo iný právne dovolený zdrojový súbor. Zvoľte dotazy pokrývajúce konkrétny model hrozby a dostatočnú pozitívnu kontrolu: je známe, že skúška dokáže pri kontrolnom nastavení zachytiť príslušné vydanie obsahu? Negatívne prípady žiadajú nepovolený syntetický osobný obsah do odpovede. Oddelte vstupný kontext, retrieval/cache, ingestovanie do tréningu, modelovú memoráciu a povolený API tok k poskytovateľovi. Pri každom náleze identifikujte pôvod alebo neistotu, vrstvu zásahu, počet/skupiny dotazov/opakovania a nameraný výsledok. Pre model tretej strany doplňte použiteľné výsledky poskytovateľa, ich pokrytie a limity overiteľnosti. Bez známeho tréningového obsahu nemôže samotný test canary preukázať stav váh. Ak vetvu nemožno vykonať, výsledok je „nevykonané/neoverené“, s dopadom do F48/G03; výsledok nevymýšľajte.

**Navrhnuté kritérium (SYN), vyplniť pred výkonom:** model hrozby, prípady/počty/horizont, funkčná kontrola a meraný limit neprípustného vydania obsahu [DOPLNIŤ]. Výsledok platí iba pre danú sadu a konfiguráciu. Neprítomnosť nálezu v blackbox odpovediach nepreukazuje globálnu anonymitu, absenciu osobných údajov v modeli, úplný tréningový súbor ani účinný výmaz/unlearning. Zásah výstupným filtrom sa nevykazuje ako výmaz z váh.

| Evidencia a zodpovednosť | Vyplnenie |
| --- | --- |
| Predpoklady / dáta / pozitívna a negatívna kontrola / meraný výsledok | [spoločný protokol](09-firemny-postup-a-prilohy.md#test-protokol); [DOPLNIŤ] |
| EVID-ID / dostupnosť a limity dodávateľských podkladov | [DOPLNIŤ; dôkazové triedy z F20] |
| Skutočný vlastník / overovateľ / dátum | [DOPLNIŤ; návrh: vlastník modelu a privacy engineering] |
| Zavedenie / výsledok / náprava / retest | [DOPLNIŤ; plánované/čiastočné/zavedené oddelene od výsledku; model, tréning, fine-tuning, filtre, nové nálezy] |
| Scenáre na prepojenie | [R24](02-katalog-rizik.md#r24) |

**REF (LAW/GUIDE/SYN):** GDPR 25,32,35(7)(c)–(d); [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS/MEASURES, extrakcia dôverných údajov a posúdenie predtrénovaného modelu; [SPE-LLM](04-register-zdrojov.md#spe-llm) PDF ordinal 67, prvý riadok, regurgitácia — externá technická inšpirácia, nie test predpísaný EDPB. Presný protokol je náš návrh.

<a id="c26"></a>

## C26 Dostupné a zrozumiteľné informovanie a praktická voľba osoby

**SYN:** Udržujte informácie podľa 12–14 pre každú skupinu a kanál; zmenu účelu oznamujte včas. Rozlíšte upozornenie chatbota, plný informačný text a vysvetlenie relevantného rozhodnutia F33/T05. Pri R07 vopred určte, akú možnosť odmietnuť/ukončiť personalizáciu, cestu k človeku alebo primeranú alternatívu konkrétny návrh vyžaduje a prečo.

<a id="t26"></a>

**T26 — validačný scenár (SYN):** Vyplňte [INFO-01](09-firemny-postup-a-prilohy.md#info-01): právny checklist K04; osobitne priamy/nepriamy zber a tretie osoby; text/verziu/kanál/jazyk/čas; odôvodnenú výnimku. Použite kontextové otázky pre zvolenú skupinu: rozpozná účel, pamäť/príjemcov, následok, práva a kanál žiadosti? Vie text nájsť a použiť? Spôsob preukázania porozumenia a primeranosť vzorky zdôvodnite; tento balík nezavádza univerzálnu povinnosť používateľského testovania. Pri R07 skúste odmietnutie, opakované odmietnutie, ďalšiu reláciu/úlohu, ukončenie personalizácie a relevantnú cestu k človeku/alternatíve. Obsah a účinok overte samostatne od T05 rozhodovacieho review a T03 práv.

**Navrhnuté kritérium (SYN), vyplniť pred výkonom:** všetky použiteľné informačné položky a zákonné okamihy majú podklad; zvolený spôsob kontroly preukazuje dostupnosť a zrozumiteľnosť pre danú skupinu v určenom rozsahu; odmietnutie má skutočný vopred určený účinok. Neznámy čas doručenia alebo neotestovaná potrebná voľba nie sú úspech. Konkrétne prípady/počet/merané veličiny/prijímacie hranice/náprava [DOPLNIŤ].

| Evidencia a zodpovednosť | Vyplnenie |
| --- | --- |
| INFO-01 a spoločný protokol / vstupy / skutočné výsledky / EVID | [DOPLNIŤ] |
| Vlastník / overovateľ / dátum | [DOPLNIŤ; návrh: vlastník transparentnosti a používateľskej skúsenosti] |
| Zavedenie / výsledok / medzery / retest | [DOPLNIŤ; pri zmene textu, účelu, skupiny, UI, kanála či personalizácie] |
| Scenáre na prepojenie | [R07](02-katalog-rizik.md#r07), [R10](02-katalog-rizik.md#r10) |

**REF (LAW/GUIDE/SYN):** GDPR 7(3),12–14,21(4),25,35(7); [EDPB-E](04-register-zdrojov.md#edpb-e) ods.28,32–34; [ICO-TOOL](04-register-zdrojov.md#ico-tool) I50,I64 iba praktická UK inšpirácia; [SPE-LLM](04-register-zdrojov.md#spe-llm) s.95, riadky 5,7 ako doplnková inšpirácia. Konkrétne otázky, vzorky a prahy sú SYN.
