# DPIA pre spracúvanie s agentickou AI

**Zdrojová stopa.** `SYN` označuje naše formulácie a adaptácie otázok, scenáre, testy a rozhodovacie pomôcky; citovaný zdroj podporuje uvedený obsah/princíp, nie automaticky konkrétny testovací súbor alebo prah. `LAW` je použiteľný autentický právny akt vrátane opráv; konsolidácia je dokumentačná pomôcka, `DRAFT` konzultačná metodika, `GUIDE` metodická opora, `NEOVERENÉ` označuje chýbajúci podklad. `F/R/C/T/G` a `DT/DC` sú naše ID; EDPB ich nepridelil. `DT` mapuje pôvodnú vecnú položku, `DC` fyzickú bunku. `T/R/C/P` v DOCX znamená tabuľku/riadok/fyzickú XML bunku/odsek od 1, nie vizuálne číslo stĺpca pri zlúčení. `EDPB-E ods.N` je odsek explaineru. DOCX používa napr.4.1.c, explainer 4.1.3; presná mapa je v [crosswalku](05-crosswalk-a-zdrojova-stopa.md). `tlač.` je viditeľná strana, `PDF` fyzické poradie. Podklady, hashe a rozsah sú v [registri](04-register-zdrojov.md). `[DOPLNIŤ]` vyplňte; pri N/A uveďte dôvod. Nevyplnené nie je nízke riziko ani úspešný test.
**Firemná DPIA:** stav rozhodnutia [DOPLNIŤ]; ďalší krok/vlastník [DOPLNIŤ]. Zdrojové overenie nie je schválenie operácie. **Identifikácia vyplnenej kópie:** organizácia [DOPLNIŤ]; operácia [DOPLNIŤ]; verzia [DOPLNIŤ]; dátum [DOPLNIŤ]. Slovenské názvy sú neoficiálny preklad. Primárne je označenie originálneho DOCX; odlišné označenie explaineru je v crosswalku. Informačné polia pôvodného formulára sú doplnené nižšie; naše agentické otázky a evidenčné rozšírenia sú SYN. Stav zavedenia a výsledok validácie sú oddelené.

<a id="s-0"></a>

## 0 Prehľad spracúvania

<a id="s-0.1"></a>

### 0.1 Prevádzkovatelia

<a id="f01"></a>

**F01 — Zodpovedné organizácie (SYN)**

Kto určuje účely a podstatné prostriedky každej operácie? Rozlíšte prevádzkovateľa, spoločných prevádzkovateľov a kontaktné miesto; doplňte DPO, ak bola určená. Posúďte faktické rozhodovanie aj pri delegovaní úloh agentom.

**Vyplnenie:** Organizácia/identifikácia/kontakt: [DOPLNIŤ]. Hlavná prevádzkareň a príslušný režim dozoru: [DOPLNIŤ]. Rozdelenie účelov, rozhodnutí a zodpovedností pri spoločnom prevádzkovaní; dohoda a jej podstatné náležitosti pre osoby: [DOPLNIŤ]. DPO/kontakt alebo dôvod neurčenia: [DOPLNIŤ]. Zodpovedné organizačné útvary: [DOPLNIŤ]. Zástupca a kontakt, ak relevantné: [DOPLNIŤ]. Prípadná podobná poradná funkcia/kontakt, ak DPO nie je určená: [DOPLNIŤ; bez automatického prisúdenia statusu DPO]. Pri spoločných prevádzkovateľoch túto identifikáciu opakujte pre každého; povinnosti a úlohy každého: [DOPLNIŤ].

**SYN:** Vyplňte [K01: pôsobnosť a roly](09-firemny-postup-a-prilohy.md#k01) pre každú operáciu. Zaznamenajte vecný rozsah čl.2, konkrétnu vetvu čl.3 a skutkové dôvody; sídlo, občianstvo ani server samy neurčujú výsledok. Pri 3(2) doložte zástupcu podľa 27, písomné poverenie a vhodný členský štát alebo presne splnenú výnimku 27(2). Karta je súčasťou vyplnenej DPIA, nie iba bibliografická príloha. **REF (LAW/SYN):** GDPR 2–3,27; EDPB-TRANSFER05, časť 2, s.7–8.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T2/R1/C1–C2; T2/R2/C1–C2; T2/R3/C1–C2; T2/R4/C1–C2; body[27]/P24; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 0; tlač. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) čl.4(7),26,37–39; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.A, s.33–35; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) čl.27 — iba ak sa uplatní režim zástupcu.

<a id="s-0.2"></a>

### 0.2 Sprostredkovatelia a ďalší sprostredkovatelia

<a id="f02"></a>

**F02 — Reťazec dodávateľov (SYN)**

Ktorí dodávatelia konajú na pokyn a ktorí pre vlastný účel? Zahrňte model/API, hosting, nástroje, orchestráciu, pamäť, monitoring aj ďalších sprostredkovateľov.

**Vyplnenie:** Príjemca → konkrétna služba/operácia → faktická rola → štát → zmluva/pokyny → ďalší sprostredkovatelia → dôkaz: [DOPLNIŤ; riadok opakovať]. Vlastný tréning alebo analytika dodávateľa a samostatná rola: [DOPLNIŤ]. Poradové ID každého subjektu a výslovná definícia jeho povinností a úloh: [DOPLNIŤ].

**SYN:** Rolu odôvodnite po účeloch podľa [K01](09-firemny-postup-a-prilohy.md#k01); vlastný tréning/analytiku dodávateľa posúďte oddelene. Pri jeho významných tvrdeniach použite [dôkazové triedy](09-firemny-postup-a-prilohy.md#dokazy): pozorovanie v našej vrstve, nastavenie služby, zmluva, použiteľné dodávateľské/nezávislé informácie a neznáme. Neznámy interný tok nevykazujte ako neprítomný. **REF (LAW/GUIDE/SYN):** GDPR 4(7)–(8),26,28; EDPB-ROLES07 ods.39–40,73–82,150–158; AEPD-AI IV.C,s.26–27.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T3/R1/C1–C3; R2–R4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 1; tlač. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) čl.4(8),28(1)–(4),(10),29; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.A, s.33–35.

<a id="s-0.3"></a>

### 0.3 Názov spracúvania

<a id="f03"></a>

**F03 — Názov a väzba na evidencie (SYN)**

Ako je operácia jednoznačne pomenovaná a prepojená so záznamom spracovateľských činností a verziou nasadenia?

**Vyplnenie:** Názov/ID operácie: [DOPLNIŤ]. RoPA ID/odkaz: [DOPLNIŤ]. Názov služby nestačí; hranice konkrétnej operácie: [DOPLNIŤ]. **Verzia samotného spracúvania a história jeho zmien:** [DOPLNIŤ; samostatné od verzie DPIA vo F06].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T4/R1/C1–C2; T4/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 2; tlač. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) čl.30.

<a id="s-0.4"></a>

### 0.4 Plánovanie spracúvania

<a id="f04"></a>

**F04 — Začiatok (SYN)**

Kedy sa má začať spracúvanie vrátane pilotu, testovania na osobných údajoch a produkcie?

**Vyplnenie:** Fáza → dátum → kategórie údajov → podmienka začatia → schvaľujúca rola: [DOPLNIŤ].

**SYN:** Oddeľte čisto syntetickú prípravu od testu/pilotu na osobných údajoch. Stav „analýza dokončená“ ani „pokračovať až po overení podmienok“ neoprávňuje začať danú fázu. Uzavretie podmienok a povolenie konkrétnej fázy zaznamenajte vo F55/F57 podľa [pravidla rozhodnutia](09-firemny-postup-a-prilohy.md#rozhodnutie). **REF:** GDPR 35(1),36.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T5/R1/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 3; tlač. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) čl.35(1),36(1).

<a id="f05"></a>

**F05 — Ukončenie (SYN)**

Kedy alebo za akých podmienok sa operácia skončí a čo sa stane s účtami, údajmi a pamäťou?

**Vyplnenie:** Koniec/expirácia: [DOPLNIŤ]. Odobratie prístupov, výmaz/vrátenie, zákonné ponechanie a overenie: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T5/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 4; tlač. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(e),28(3)(g); [CAISI](04-register-zdrojov.md#caisi) §4.1.6, s.22.

<a id="s-0.5"></a>

### 0.5 Technický list DPIA

<a id="f06"></a>

**F06 — Identita DPIA (SYN)**

Aká verzia DPIA sa posudzuje a čo sa od poslednej verzie zmenilo?

**Vyplnenie:** DPIA ID/verzia/dátum: [DOPLNIŤ]. Predchádzajúca verzia a zmena: [DOPLNIŤ]. Vlastník dokumentu: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R1/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 5; tlač. 5/PDF 6.

<a id="f07"></a>

**F07 — Tím a rozhodovanie (SYN)**

Kto pripravuje analýzu, vlastní riziká, zavádza opatrenia, nezávisle overuje výsledok a rozhoduje za prevádzkovateľa?

**Vyplnenie:** Rola → meno/funkcia → úloha → právomoc → dostupnosť: [DOPLNIŤ]. Oddelenie autora a overovateľa pri kritických opatreniach: [DOPLNIŤ]. DPO je poradná/monitorovacia rola, nie automatický schvaľovateľ rizika.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 6; tlač. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) čl.24,35(2),38,39(1)(c); [CAISI](04-register-zdrojov.md#caisi) §4.1.1, s.20.

<a id="f08"></a>

**F08 — Použitá metodika (SYN)**

Z akých vydaní a interných pravidiel vychádza táto DPIA a ktoré zdrojové výhrady sa jej týkajú?

**Vyplnenie:** Vydania/odchýlky od tohto balíka: [DOPLNIŤ]. Prevzaté riziká/opatrenia/testy a dôvod výberu: [DOPLNIŤ]. Relevantné otvorené body auditu: [DOPLNIŤ].

**SYN:** Jediný register podkladov/príloh pre túto DPIA: [EVID register](09-firemny-postup-a-prilohy.md#evid-register), umiestnenie/verzia/vlastník [DOPLNIŤ]. Obsah môže byť v samotnej DPIA alebo riadenej prílohe. Každý podstatný záver musí mať aktuálny podklad pokrývajúci schvaľovanú operáciu, fázu, konfiguráciu a variant. „Dostupné“ neznamená „overené“. **REF:** GDPR 35(7); WP248 príloha 2,s.22.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R3/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 7; tlač. 5–6/PDF 6–7; [WP248](04-register-zdrojov.md#wp248) III.D.c, s.16–17; príloha 2, s.22.

<a id="f09"></a>

**F09 — Screening potreby DPIA (SYN)**

Prečo je DPIA povinná alebo dobrovoľná? Zhodnoťte čl. 35(1), (3), príslušný zoznam podľa 35(4)/(5), výnimku 35(10), sektorové pravidlá a kritériá WP248. Nespoliehajte sa len na označenie „AI“.

**Vyplnenie:** Štát/sektor/príslušný orgán a presné overené národné zdroje: [DOPLNIŤ]. WP248: hodnotenie/skórovanie; významné automatizované rozhodovanie; systematické monitorovanie; citlivé/vysoko osobné údaje; veľký rozsah; spájanie údajov; zraniteľné osoby; inovatívne použitie; bránenie výkonu práva/služby/zmluvy. Pre každý bod áno/nie/neisté + dôvod: [DOPLNIŤ]. Rozhodnutie a rada DPO: [DOPLNIŤ]. Dve kritériá sú spravidla indíciou, jedno môže postačiť; nejde o mechanický zákonný prah. Samotný nízky reziduálny odhad po plánovaných opatreniach nenahrádza screening povinnosti DPIA podľa čl.35; túto otázku odlíšte od neskoršieho inherentného hodnotenia s počiatočným súborom opatrení. Ide o metodické rozlíšenie fáz (SYN).

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Skupina dôvodov pôvodného formulára | Relevantné možnosti / vyplnenie |
| --- | --- |
| Nové spracúvanie 35(3) | Systematické a rozsiahle hodnotenie na základe automatizovaného spracúvania vrátane profilovania, o ktoré sa opierajú rozhodnutia s právnym alebo podobne významným účinkom; rozsiahle spracúvanie údajov 9(1)/10; systematické monitorovanie verejne prístupných miest vo veľkom rozsahu. Pre každé áno/nie + dôvod a overenie úplných zákonných podmienok: [DOPLNIŤ]. |
| Nové spracúvanie podľa národného práva | Konkrétna povinnosť/zdroj a vysvetlenie: [DOPLNIŤ]. |
| Kritériá WP248 a iný dôvod | Pre každé z deviatich kritérií vo F09 áno/nie/neisté + dôvod. Iný dôvod vrátane národného zoznamu a vysvetlenie: [DOPLNIŤ]. |
| Potrebné alebo prospešné posúdenie | Odporúčanie DPO; názory osôb/zástupcov; kódex/norma/dobrá prax; iné + vysvetlenie. Relevantné voľby: [DOPLNIŤ]. |
| Existujúce vysokorizikové spracúvanie | Zmena spracúvania alebo organizačného/spoločenského kontextu; čo a ako sa zmenilo: [DOPLNIŤ]. |

**SYN:** Pri 35(10) preukážte súčasne základ 6(1)(c) alebo (e), použiteľné právo upravujúce konkrétnu operáciu/súbor operácií, všeobecné DPIA už vykonané v súvislosti s prijatím tohto základu a absenciu vnútroštátnej požiadavky vlastného DPIA pred začatím. Dokument/rozsah/pokrytie súčasného nasadenia [DOPLNIŤ]; samotná zákonná úloha nestačí. Pri zozname 35(5) doložte presné splnenie rozsahu a podmienok aj aktuálnosť. Pri skoršej/spoločnej DPIA doložte podobnosť operácií a vysokých rizík a rozdiely konkrétneho nasadenia; nepreberajte automaticky záver výrobcu. Dôvody nepotrebnosti archivujte a preskúmajte pri zmene rizika.

**F09 a F33 sú odlišné testy:** skutočné ľudské hodnotenie, ktoré vylúči výlučnú automatizáciu podľa 22(1), samo nevylučuje 35(3)(a). Ten zahŕňa systematické a rozsiahle hodnotenie osobných aspektov založené na automatizovanom spracúvaní vrátane profilovania, z ktorého vychádzajú rozhodnutia s právnymi alebo podobne závažnými účinkami; nevyžaduje výlučnú automatizáciu. Samostatne uzavrite 35(1), ostatné prípady 35(3) a relevantný zoznam 35(4). **REF (LAW/GUIDE/SYN):** GDPR 35(1),(3)–(6),(10)–(11); WP248 III.A,s.7–8; III.B.b/C,s.12–14; [K02](09-firemny-postup-a-prilohy.md#k02).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R4/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 8; tlač. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) čl.35(1),(3)–(6),(10); [WP248](04-register-zdrojov.md#wp248) III.B.a, s.8–12, najmä s.11; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 37; tlač. 11–12/PDF 12–13.

<a id="f10"></a>

**F10 — Hranice posúdenia (SYN)**

Ktoré fázy, osoby, systémy, krajiny, pamäte a závislosti sú zahrnuté? Čo je vylúčené a prečo je to obhájiteľné?

**Vyplnenie:** Vývoj/tréning/dolaďovanie/test/deployment/prevádzka/ukončenie: [DOPLNIŤ]. Výluky a nadväzujúca DPIA: [DOPLNIŤ]. Dodávateľská DPIA a jej použiteľnosť, medzery: [DOPLNIŤ].

**SYN:** Táto DPIA pokrýva jednu určenú operáciu / odôvodnený súbor podobných operácií s podobnými vysokými rizikami [VYBRAŤ A ODÔVODNIŤ]. Rovnaký produkt/model nestačí. Vyplňte [maticu variantov](09-firemny-postup-a-prilohy.md#varianty); spoločné a odlišné podmienky, dôkazy a rozhodnutie musia pokrývať každý zahrnutý variant. Významnú odlišnosť dopracujte v prílohe alebo samostatnej DPIA s odôvodnením rozsahu. Výslovne pokryte celý dodávateľský životný cyklus a uplatnenie 2/3 podľa K01. **REF:** GDPR 35(1),(7)(a); WP248 III.A,s.7–8.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R5/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 9; tlač. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) čl.35(7)(a); [CNIL-AI](04-register-zdrojov.md#cnil-ai) SCOPE (mapa v registri).

<a id="f11"></a>

**F11 — Dokončenie a revízia (SYN)**

Kto a kedy potvrdí úplnosť analýzy a podľa akých udalostí sa otvorí nová revízia?

**Vyplnenie:** Dokončenie/verifikátor/rozhodnutie: [DOPLNIŤ]. Najbližší interný termín a spúšťače: [DOPLNIŤ; pozri F50]. **Dátum dokončenia DPIA:** [DOPLNIŤ]. **Samostatný dátum formálnej validácie za organizáciu:** [DOPLNIŤ]; meno/funkcia/právomoc validujúcej osoby: [DOPLNIŤ; nejde automaticky o DPO].

**SYN:** Evidujte oddelene dátum dokončenia analýzy, podmienečné rozhodnutie bez štartu a dátum povolenia presnej fázy na osobných údajoch po overení podmienok. Formálnu validáciu vykonáva oprávnený predstaviteľ prevádzkovateľa; DPO nie je automatickým schvaľovateľom. **REF:** GDPR 24,35(2),38–39; [rozhodovacia karta](09-firemny-postup-a-prilohy.md#rozhodnutie).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R6/C1–C2; T6/R7/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 10; tlač. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) čl.35(11); [WP248](04-register-zdrojov.md#wp248) III.C, s.13–14.

<a id="f12"></a>

**F12 — Zdieľanie dokumentu (SYN)**

Ktoré časti sa zdieľajú s kým a ako sa chráni bezpečnostne citlivý detail bez oslabenia zodpovednosti?

**Vyplnenie:** Príjemca/účel/verzia/rozsah/redakcia: [DOPLNIŤ]. Verejné zhrnutie, ak sa zvolí: [DOPLNIŤ]. Dôvody obmedzení: [DOPLNIŤ]. Voľby pôvodného formulára: nezverejniť/nezdieľať [DOPLNIŤ]; zverejniť + ako [DOPLNIŤ]; externe zdieľať + ako [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R8/C1–C2/P1–P3; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 11; tlač. 5–6/PDF 6–7; [WP248](04-register-zdrojov.md#wp248) III.D.d, s.18.

<a id="s-1"></a>

## 1 Systematický opis spracúvania

<a id="s-1.1"></a>

### 1.1 Prehľadový opis spracúvania

<a id="s-1.1.a"></a>

#### 1.1.a Spracúvané osobné údaje

<a id="f13"></a>

**F13 — Inventár údajov a osôb (SYN)**

Aké osobné údaje systém získava, vytvára, odvodzuje a používa o používateľoch aj tretích osobách?

**Vyplnenie:** Kategória osôb/zraniteľnosť → údaj/inferencia → zdroj → fáza → účel → osobitná kategória/čl.10 → držiteľ/úložisko → príjemca: [DOPLNIŤ]. Zahrňte prompty, prílohy, RAG, embeddingy podľa identifikovateľnosti, výstupy, pamäť, logy a údaje v nástrojoch.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID údaja | Údaj/položka | Typ údaja a dotknuté osoby | Osobitná kategória |
| --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | Nie/áno + kategória a dôvod [DOPLNIŤ] |

Možnosti čl.9 pôvodného výberu: pôvod/politika/viera/filozofia/odbory; genetika; biometria na jedinečnú identifikáciu; zdravie; sexuálny život/orientácia. Vyberte konkrétne a posúďte celý čl. 9(1). Režim čl.10 evidujte osobitne ako naše zákonné doplnenie.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T7/R1/C1–C4; R2; T7/R2/C4/P1–P7; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 12; tlač. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) čl.4(1),(2),(4),9,10; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, s.22–27.

<a id="s-1.1.b"></a>

#### 1.1.b Účely spracúvania

<a id="f14"></a>

**F14 — Konkrétne účely (SYN)**

Aký výsledok má každá spracovateľská operácia dosiahnuť a ako k nemu použitie údajov prispieva?

**Vyplnenie:** Účel ID → konkrétny výsledok → operácie/údaje → merateľný prínos → vlastník: [DOPLNIŤ]. „Použitie AI“ alebo „zlepšenie služby“ konkretizovať. Oddeľte plnenie úlohy, bezpečnostný audit, personalizáciu a tréning. Pre každý riadok doplňte konkrétne **ID údajov z 1.1.a a odôvodnenie ich vzťahu k účelu**: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T8/R1/C1–C3; R2–R4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 13; tlač. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b),35(7)(a).

<a id="s-1.1.c"></a>

#### 1.1.c Sekundárne alebo kompatibilné použitia

<a id="f15"></a>

**F15 — Ďalšie použitia (SYN)**

Môže agent, človek alebo dodávateľ rozšíriť účel, prepájať zdroje alebo použiť pamäť pre inú úlohu? Aký je právny režim každého ďalšieho použitia?

**Vyplnenie:** Pôvodný/nový účel → iniciátor → údaje → právne posúdenie 6(4)/iný relevantný režim → informovanie 13(3)/14(4) → schválenie pred zmenou: [DOPLNIŤ]. Automaticky objavená možnosť nie je automatické schválenie. Sekundárne použitie-ID, konkrétne údaj-ID a podmienky nového/kompatibilného použitia: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T9/R1/C1–C3; R2–R4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 14; tlač. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b),6(4),13(3),14(4); [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.B/C, s.36–37.

<a id="s-1.1.d"></a>

#### 1.1.d Povaha, rozsah a kontext spracúvania

<a id="f16"></a>

**F16 — Povaha (SYN)**

Aké operácie sa vykonávajú a akú autonómiu má systém pri plánovaní, výbere nástrojov, delegovaní a vykonávaní úkonov?

**Vyplnenie:** Operácie a spúšťače; read/write/delete/send/decide; dávka alebo interakcia; hranica ľudského zásahu: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R1/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 15; tlač. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) čl.4(2),(4); [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.E, s.63–67.

<a id="f17"></a>

**F17 — Rozsah (SYN)**

Aký je rozsah počtu osôb, kategórií a objemu údajov, frekvencie, trvania, geografického dosahu a paralelných agentov?

**Vyplnenie:** Odhad + zdroj + interval neistoty pre každý rozmer: [DOPLNIŤ]. Limity behov/opakovaní a dôsledok ich vyčerpania: [DOPLNIŤ].

**SYN:** Limity času, krokov/opakovaní, paralelných úloh a objemu operácií viažte na ujmu osôb a vynucujte v dôveryhodnej vrstve vrátane potomkov, opakovaní a náhradných ciest. Pred skúškou určite reprezentatívnu záťaž, kapacitu autorizácie/dohľadu/stop a potrebnú náhradnú službu; T13/T14/T22. **REF:** GDPR 32(1)(b)–(d); AEPD-AI VII.F,s.72; CAISI 4.2.3 bod 4,s.23.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 16; tlač. 6–7/PDF 7–8; [GDPR](04-register-zdrojov.md#gdpr) čl.35(1).

<a id="f18"></a>

**F18 — Kontext (SYN)**

Aké sú očakávania a možnosti voľby osôb, mocenská nerovnováha, zraniteľnosť, sektor a cezhraničný kontext?

**Vyplnenie:** Vzťah s osobami/alternatíva/obmedzenia odmietnutia → dopady: [DOPLNIŤ]. Deti, pracovníci, pacienti alebo iné dotknuté skupiny: [DOPLNIŤ alebo odôvodnené N/A]. **Cezhraničné spracúvanie:** nie/áno + dôvody a podrobnosti [DOPLNIŤ]. **Prenos tretej krajine alebo medzinárodnej organizácii:** nie/áno + dôvody a podrobnosti [DOPLNIŤ]; analýza vo F35. Ide o dve odlišné otázky.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R3/C1–C2; T10/R3/C2/P13–P15; T10/R3/C2/P16–P18; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 17; tlač. 6–7/PDF 7–8; [GDPR](04-register-zdrojov.md#gdpr) odôv.75,76,90–91; [WP248](04-register-zdrojov.md#wp248) III.B.a, s.9–11.

<a id="s-1.2"></a>

### 1.2 Funkčný opis

<a id="f19"></a>

**F19 — Funkčný reťazec a rozhodnutia (SYN)**

Ako prejde jedna reprezentatívna úloha od vstupu po účinok, vrátane subagentov, odmietnutí, fallbackov a čiastkových rozhodnutí?

**Vyplnenie:** Krok ID → aktér → vstup → transformácia → výstup/účinok → príjemca → rozhodovací bod → človek a jeho právomoc → dôkaz: [DOPLNIŤ]. Diagram/verzia: [DOPLNIŤ]. Pri každej fáze vyberte typ: získavanie; použitie; uloženie; zdieľanie/prenos; vymazanie/likvidácia. Výber a vysvetlenie: [DOPLNIŤ].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID | Fáza | Typ operácie | Vysvetlenie |
| --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | získavanie/použitie/uloženie/zdieľanie-prenos/vymazanie-likvidácia [DOPLNIŤ] | [DOPLNIŤ] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[53]/P41; T11/R1/C1–C4; R2; T11/R2/C3/P1–P5; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 18; tlač. 7/PDF 8; [GDPR](04-register-zdrojov.md#gdpr) čl.35(7)(a),22; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, s.39–40.

<a id="f20"></a>

**F20 — Toky a životný cyklus údajov (SYN)**

Kde údaje vznikajú, kam sa prenášajú a ako sa opravujú, uchovávajú a odstraňujú v celom reťazci?

**Vyplnenie:** Tok ID → odkiaľ/kam → konkrétne polia → účel → rola/príjemca → štát/prístup na diaľku → uloženie/retencia → výmaz → dôkaz: [DOPLNIŤ]. Zahrňte inference API, telemetriu, hook/plugin, zálohu, index a nástrojovú pamäť. Každý tok priraďte k fáze a jednej či viacerým z piatich uvedených operácií v F19: [DOPLNIŤ].

**SYN:** Pri každom významnom toku rozlíšte priamo namerané v našej vrstve; technicky nastavené pre službu/účet/funkciu; zmluvne potvrdené; podložené použiteľnou informáciou dodávateľa alebo nezávislou správou; neoveriteľné/neznáme. Uveďte rozsah, dátum a obmedzenie dôkazu v [EVID](09-firemny-postup-a-prilohy.md#dokazy). Osobitne pokryte inference, pamäť/súbory služby, telemetriu, diagnostiku/podporu, hodnotenie/tréning, zálohy, ďalších príjemcov a krajiny vzdialeného prístupu vrátane náhradných ciest. Klientský záznam sám nepreukazuje absenciu vnútorných kópií, tréningu alebo ďalších prenosov poskytovateľa. Neistotu preneste do F48; dopad na čl.28 a kapitolu V právne posúďte. **REF:** GDPR 28(1),(3)(a),(e)–(h),35(7); AEPD-AI IV.C,s.26–27 a V.E,s.39; CAISI 3.6.2,s.17–18 a 4.2.6,s.24.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[53]/P41; T11/R1/C1–C4; R2; T11/R2/C3/P1–P5; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 19; tlač. 7/PDF 8; [GDPR](04-register-zdrojov.md#gdpr) čl.5,28,44–49; [ICO-CFE](04-register-zdrojov.md#ico-cfe) Annex A: Tool/Tool use, Memory, Hooks, Plugins; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I10.

<a id="s-1.3"></a>

### 1.3 Prostriedky spracúvania, podporné aktíva a podkladová architektúra

<a id="f21"></a>

**F21 — Architektúra a aktíva (SYN)**

Ktoré verzie modelu, orchestrátora, rozhraní, služieb a bezpečnostných hraníc určujú toto konkrétne nasadenie?

**Vyplnenie:** Manifest/verzia/hash/kde je uložený → model/provider → orchestration/harness → infraštruktúra → hranice dôvery → závislosti a vlastník: [DOPLNIŤ]. **Väzba fáza z 1.2 → prostriedok/aktívum → vysvetlenie:** [DOPLNIŤ]. Rovnakú väzbu zachovajte pri F22/F23.

**SYN:** Rozlíšte lokálne overiteľnú verziu/hash od dodávateľom uvádzaného názvu, aliasu alebo vydania vzdialenej služby. Identita vzdialených váh neoveriteľná [DOPLNIŤ, ak relevantné]; hash manifestu ju nepreukazuje. Čo možno pripnúť, ako sa oznamujú zmeny, ako sa zisťuje neoznámená zmena a čo spustí T21/obmedzenie [DOPLNIŤ]. Podľa rizika posúďte kompromitovaný/nedôveryhodný model, plugin, balík či aktualizáciu a cestu k osobným údajom; kontroly pôvodu a zmien [DOPLNIŤ]. **REF:** CAISI 1.1,s.8 a 4.3.5,s.26; AEPD-AI VII.F,s.70–71; GDPR 32,35(11).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T12/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 20; tlač. 7–8/PDF 8–9; [CAISI](04-register-zdrojov.md#caisi) §2.1, s.10; §4.1.2–3, s.20–21.

<a id="f22"></a>

**F22 — Oprávnenia nástrojov (SYN)**

Aký nástroj smie agent použiť pod akou identitou a nad akým objektom? Kde sa oprávnenie vynúti a kto ho môže meniť?

**Vyplnenie:** Tool ID → read/write/delete/send → povolené polia/objekty/tenant/ciele → identita/token → ľudské schválenie → vonkajšia vynucovacia vrstva → expirácia → dôkaz: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T12/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 20; tlač. 7–8/PDF 8–9; [GDPR](04-register-zdrojov.md#gdpr) čl.25,32; [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.E/F, s.63–72; [CAISI](04-register-zdrojov.md#caisi) §2.2–4, s.10; §3.3.1, s.13.

<a id="f23"></a>

**F23 — Mapa pamäte (SYN)**

Aké krátkodobé, dlhodobé a zdieľané stavy má agent a jeho dodávatelia? Ako sú rozdelené podľa osoby, účelu a oprávnenia?

**Vyplnenie:** Pamäť ID → typ/obsah/inferencie → osoba/účel → prístup a sharing → čas retencie → oprava/výmaz/obnova → vlastník → dôkaz: [DOPLNIŤ]. Zahrňte aj cache a logy.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T12/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 20; tlač. 7–8/PDF 8–9; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b)–(e),25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, s.22–27; VII.D, s.62–63.

<a id="s-1.4"></a>

### 1.4 Súlad so schválenými kódexmi správania

<a id="f24"></a>

**F24 — Kódexy (SYN)**

Uplatňuje sa schválený kódex správania a ako konkrétne pomáha preukázať opatrenia?

**Vyplnenie:** Kódex/verzia/schválenie/pôsobnosť/dôkaz dodržiavania alebo N/A s dôvodom: [DOPLNIŤ]. Nezamieňajte technický report za schválený kódex. Kódex-ID: [DOPLNIŤ]. Pri každom relevantnom kódexe posúďte dve možnosti: pravdepodobne právne povinné + presný dôvod [DOPLNIŤ]; potrebné/prospešné + dôvod [DOPLNIŤ]. Táto otázka sama nezavádza povinnosť prijať každý kódex.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T13/R1/C1–C3; R2; T13/R2/C3/P1,P3; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 21; tlač. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) čl.35(8),40.

<a id="s-2"></a>

## 2 Analýza spracúvania

<a id="s-2.1"></a>

### 2.1 Zákonnosť spracúvania

<a id="s-2.1.a"></a>

#### 2.1.a Právny základ

<a id="f25"></a>

**F25 — Právny základ podľa účelu (SYN)**

Ktorý základ čl. 6(1) pokrýva konkrétny účel a operácie každej fázy vrátane testovania, logovania a použitia dodávateľom?

**Vyplnenie:** Účel ID/fáza → základ a podmienky → konkrétne zákonné ustanovenie alebo iný dôkaz → prevádzkovateľ → výsledok: [DOPLNIŤ]. Pokyn používateľa ani licencia na softvér samy nevyriešia každý tok.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Čl. 6(1) | Skrátená možnosť; úplné podmienky sa overujú v zákone |
| --- | --- |
| a | Súhlas |
| b | Zmluva alebo predzmluvné opatrenia |
| c | Právna povinnosť |
| d | Životne dôležité záujmy |
| e | Verejná úloha alebo verejná moc |
| f | Oprávnené záujmy s podmienkami |

Účel/ďalšie použitie → zvolená možnosť → odôvodnenie a dôkaz splnenia celej podmienky: [DOPLNIŤ; opakovať].

**SYN:** Vyplňte [K03: základy, súhlas, 9/10 a nový účel](09-firemny-postup-a-prilohy.md#k03). Pri 6(1)(b) preukážte objektívnu nevyhnutnosť pre konkrétnu zmluvu s osobou alebo jej predzmluvnú žiadosť; uvedenie AI/tréningu v podmienkach služby nestačí. Pri 6(1)(c)/(e) identifikujte právo a podmienky 6(3); pri (f) všetky tri časti F26 a použiteľnosť. Zvolený základ ani používateľský pokyn nenahrádzajú posúdenie nového účelu podľa 6(4). **REF:** GDPR 4(11),5(1)(b),6(1)–(4),7–10.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T14/R1/C1–C3; R2; T14/R2/C2/P1–P6; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 22; tlač. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) čl.6(1)–(3); [EDPS-GAI](04-register-zdrojov.md#edps-gai) §7, tlač.18–21/PDF19–22; iba tematická inšpirácia.

<a id="f26"></a>

**F26 — Oprávnený záujem, ak sa používa (SYN)**

Ak sa uplatňuje čl. 6(1)(f), aký je konkrétny záujem, nevyhnutnosť a vyváženie voči právam osôb a aké predpoklady musí nasadenie dodržať?

**Vyplnenie:** Posúdenie LIA/verzia/dôkazy/záruky/námietky: [DOPLNIŤ alebo odôvodnené N/A]. Uveďte aj obmedzenie použitia pre orgány verejnej moci pri plnení ich úloh.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T14/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 23; tlač. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) čl.6(1)(f),21.

<a id="s-2.1.b"></a>

#### 2.1.b Dôvody na výnimku zo zákazu spracúvania

<a id="f27"></a>

**F27 — Osobitné a trestné údaje (SYN)**

Sú popri čl.6 splnené podmienky čl.9 pre osobitné kategórie a osobitne čl.10 pre údaje o uznaní viny a trestných činoch?

**Vyplnenie:** Údaj/inferencia → relevantný režim → presná podmienka/vnútroštátne právo → záruky → dôkaz: [DOPLNIŤ]. Nepoužívajte všeobecnú vetu „máme súhlas“ pre oba režimy.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Čl. 9(2) | Orientačná možnosť, nie náhrada zákonných podmienok |
| --- | --- |
| a | Výslovný súhlas |
| b | Práca, sociálne zabezpečenie a sociálna ochrana |
| c | Životne dôležité záujmy pri nespôsobilosti súhlasu |
| d | Určené neziskové subjekty |
| e | Údaje preukázateľne zverejnené osobou |
| f | Právne nároky alebo súdy |
| g | Významný verejný záujem |
| h | Určené zdravotné alebo sociálne účely a podmienky 9(3) |
| i | Verejné zdravie |
| j | Archivácia, výskum alebo štatistika podľa 89(1) |

Údaj-ID → zvolená výnimka → všetky konkrétne zákonné podmienky, záruky a odôvodnenie: [DOPLNIŤ]. Samotné zaškrtnutie nestačí; čl.10 sa týmto výberom nenahrádza.

**SYN:** Okrem čl.6 doložte konkrétnu výnimku 9(2), jej právne podmienky a záruky, prípadne 9(3)/(4), podľa [K03](09-firemny-postup-a-prilohy.md#k03). Internetový pôvod alebo inferencia nie sú automaticky údajmi preukázateľne zverejnenými samotnou osobou podľa 9(2)(e). Pri 10 rozlíšte kontrolu orgánu verejnej moci od konkrétneho právneho povolenia s primeranými zárukami; samotný súhlas 10 nenahrádza. To isté overenie platí pre osobné údaje pri testovaní férovosti. Pri rozhodnutí podľa 22 osobitne 22(4). **REF:** GDPR 6,9–10,22(4).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T15/R1/C1–C3; R2; T15/R2/C2/P1–P10; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 24; tlač. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) čl.9(1)–(4),10,22(4).

<a id="s-2.2"></a>

### 2.2 Minimalizácia údajov, doby uchovávania a kvalita údajov

<a id="s-2.2.a"></a>

#### 2.2.a Minimalizácia údajov a doby uchovávania

<a id="f28"></a>

**F28 — Primeraný rozsah a retenčný plán (SYN)**

Prečo je každá kategória, príjemca, pamäť a doba uchovania potrebná pre konkrétny účel? Čo možno vypnúť, skrátiť alebo nahradiť?

**Vyplnenie:** Údaj/úložisko/tok → nevyhnutnosť → menej údajov/kratšia alternatíva → retenčný spúšťač/lehota → výnimka → výmaz/obnova → vlastník/dôkaz: [DOPLNIŤ].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Údaj-ID z 1.1.a | Potreba/relevantnosť – dôvod | Príjemcovia | Dôvod príjemcov | Doba uchovania | Dôvod doby |
| --- | --- | --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T16/R1/C1; T16/R1/C2; T16/R1/C3; T16/R1/C4; T16/R1/C5; T16/R1/C6; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 25; tlač. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(c),(e),25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.C/D, s.59–63.

<a id="s-2.2.b"></a>

#### 2.2.b Kvalita údajov

<a id="f29"></a>

**F29 — Správnosť a kvalita (SYN)**

Aké chyby v údajoch, inferenciách alebo výstupoch môžu poškodiť konkrétne osoby a ako sa zisťujú a opravujú?

**Vyplnenie:** Prípad/skupina/zdroj pravdy → zvolená metrika a vopred určený limit → neistota → ľudské overenie → oprava → dôkaz T04: [DOPLNIŤ]. Konkrétne údaj-ID z 1.1.a a samostatné odôvodnenie zvolených požiadaviek, metrík a prahov: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T17/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 26; tlač. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(d),16; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS (mapa v registri).

<a id="s-2.3"></a>

### 2.3 Opatrenia podporujúce súlad

<a id="s-2.3.a"></a>

#### 2.3.a Opatrenia podporujúce súlad so zásadami článku 5 ods.1 písm.a–f GDPR

<a id="f30"></a>

**F30 — Preukázanie zásad (SYN)**

Ktoré opatrenie preukazuje každú zásadu čl.5 v konkrétnych tokoch a v akom stave je?

**Vyplnenie:** Zásada/tok → C-ID alebo iné opatrenie → vhodnosť/účinnosť → plánované/čiastočne zavedené/zavedené; samostatne výsledok validácie → dôkaz → medzera → vlastník: [DOPLNIŤ]. Zákonnosť a férovosť posúďte aj pri bezchybnom fungovaní.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Zásada pôvodnej tabuľky | Zoznam opatrení | Vhodnosť a účinnosť | Stav zavedenia |
| --- | --- | --- | --- |
| Spravodlivosť | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Transparentnosť | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Obmedzenie účelu | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Minimalizácia údajov | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Správnosť | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Obmedzenie uchovávania | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Integrita a dôvernosť | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Zodpovednosť podľa 5(2) | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |

Právny rozsah: zákonnosť je samostatne v2.1; zodpovednosť má oporu v5(2), hoci pôvodný nadpis uvádza 5(1)(a–f). Samostatný záznam validácie/T-ID/EVID ku každému opatreniu: [DOPLNIŤ].

**SYN:** Úplnosť transparentnosti a práv doložte aj [INFO-01/T26](09-firemny-postup-a-prilohy.md#info-01) a [maticou práv/T03](09-firemny-postup-a-prilohy.md#k05). Úspešná sada bezpečnostných skúšok tieto podklady nenahrádza. Odkazy a medzery prejdú do EVID a G01/G05. **REF:** GDPR 7,12–22,35(7); WP248 príloha 2,s.22.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T18/R1/C1–C4; T18/R2/C1–C4; T18/R3/C1–C4; T18/R4/C1–C4; T18/R5/C1–C4; T18/R6/C1–C4; T18/R7/C1–C4; T18/R8/C1–C4; T18/R9/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 27; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1),(2).

<a id="s-2.3.b"></a>

#### 2.3.b Opatrenia podporujúce výkon práv dotknutých osôb

<a id="f31"></a>

**F31 — Zrozumiteľné informovanie (SYN)**

Čo sa osoba dozvie o účeloch, zdrojoch, príjemcoch, pamäti, dobách, právach a relevantnom automatizovanom rozhodovaní? Kedy a kde?

**Vyplnenie:** Skupina/osobný alebo nepriamy zber → informačný text/verzia/kanál/čas → výnimka a dôvod → test porozumenia/dôkaz: [DOPLNIŤ]. Pre nový účel samostatne 13(3)/14(4).

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Právo/pôvodná skupina | Opatrenia a odkaz | Vhodnosť a účinnosť | Stav zavedenia |
| --- | --- | --- | --- |
| Informovanie 12–14 | F31 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Prístup/prenosnosť 15, 20 | F32 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Oprava/výmaz 16, 17, 19 | F32 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Námietka/obmedzenie 18, 19, 21 | F32 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Výlučne automatizované rozhodnutie 22 | F33 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |

**SYN:** Vyplňte [K04 a INFO-01](09-firemny-postup-a-prilohy.md#k04) pre každú skupinu vrátane tretích osôb. Karta obsahuje checklist 13/14, lehoty, podmienené výnimky a protokol dostupnosti/zrozumiteľnosti [T26](03-katalog-opatreni-a-testov.md#t26). Upozornenie chatbota samo nie je úplným informačným textom. Konkrétny text/verzia/skupina/kanál/čas a dôkaz [DOPLNIŤ]. Pre relevantné rozhodnutie 22 aj skutočné vysvetlenie podľa F33/K06. **REF:** GDPR 12–15; CJEU-C203 ods.58–66,69–76 a výrok; ICO-TOOL I50,I64 iba praktická inšpirácia.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T19/R1/C1–C4; T19/R2/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 28; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.12–14; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.B, s.36; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I50,I64.

<a id="f32"></a>

**F32 — Výkon práv v celom reťazci (SYN)**

Ako osoba uplatní každé právo, ktoré je v jej prípade použiteľné, a ako sa vykonanie dostane do pamäte, výstupov, indexov a k príjemcom?

**Vyplnenie:** Právo/podmienka → kanál/primerané overenie identity → vlastník/lehota → interné i dodávateľské kroky → výnimka s právnym dôvodom → dôkaz T03: [DOPLNIŤ]. Zahrňte 12, 15–21; portabilitu ani výmaz nepredpokladajte bez posúdenia podmienok.

**SYN:** Pre každé právo vyplňte [K05: právne podmienky a matica výkonu](09-firemny-postup-a-prilohy.md#k05) alebo presne odkážte na aktuálnu firemnú politiku s rovnakým obsahom. Samostatne uzavrite 11/12,15,16/17,18/19,20 a 21; pri obmedzení 23 doložte konkrétne legislatívne opatrenie. N/A potrebuje právny a skutkový dôvod. Zmluvná/technická nemožnosť dodávateľa sama nie je výnimka. T03 musí pokryť všetky použiteľné vetvy vrátane námietky, podmienenej prenosnosti a odvolania súhlasu z F36. **REF:** GDPR 11–12,15–21,23,28(3)(e).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T19/R1/C1–C4; T19/R3/C1–C4; T19/R4/C1–C4; T19/R5/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 28; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.11,12,15–21; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.E, s.38–39.

<a id="f33"></a>

**F33 — Samostatné posúdenie článku 22 (SYN)**

Pre každý rozhodovací bod: ide o výlučne automatizované rozhodnutie s právnym alebo podobne významným účinkom? Ak áno, ktorá výnimka 22(2) a záruky sú splnené? Ak nie, čím je preukázaný tento záver?

**Vyplnenie:** Rozhodnutie/účinky → automatizácia v celom workflow → reálna právomoc, kompetencia a čas človeka meniť výsledok →22(1) áno/nie + dôkaz →22(2), 22(3), 22(4) podľa prípadu → informácie 13(2)(f)/14(2)(g)/15(1)(h) → T05: [DOPLNIŤ]. Bezpečnostné potvrdenie úkonu posúďte osobitne. Odôvodnenie 71 sa cituje v opravenom znení 2018.

**SYN:** Vyplňte celý [rozhodovací záznam K06](09-firemny-postup-a-prilohy.md#k06). Pri splnení 22(1) sa zásadný zákaz neuplatní iba pri splnenej 22(2) výnimke: nevyhnutnosť zmluvy medzi osobou a prevádzkovateľom; konkrétne povolenie právom Únie/členského štátu so zárukami; alebo výslovný súhlas. Nečaká sa na námietku. Samotný 6(1)(f) nie je výnimka 22(2). Pri 22(2)(a)/(c) zabezpečte aspoň ľudský zásah prevádzkovateľa, vyjadrenie stanoviska a napadnutie rozhodnutia podľa 22(3); pri(b) záruky príslušného práva. Pri údajoch 9(1) osobitne preukážte 9(2)(a) alebo(g) a vhodné opatrenia 22(4); iná výnimka 9(2) sama nestačí. Bez splnenej výnimky/záruk G01.

T05 rozlíši skutočné ľudské hodnotenie pred účinkom od následných záruk dovoleného automatizovaného rozhodnutia. Uveďte uskutočniteľné vysvetlenie skutočne použitého postupu, použitých údajov a ich vplyvu na konkrétny výsledok, významu a predpokladaných následkov; podklady od dodávateľa a vzor [DOPLNIŤ]. Nevymýšľajte dodatočne odôvodnenie modelom. Obchodné tajomstvo/údaje iných nie sú paušálnym dôvodom neposkytnúť všetky informácie; pri príslušnom spore zabezpečte poskytnutie chránených informácií orgánu alebo súdu na vyváženie práv. Nevyžaduje sa tým celý algoritmus ani interné uvažovanie. F09 uzavrite samostatne aj pri 22(1) „nie“. **REF:** GDPR 22(1)–(4),13(2)(f),14(2)(g),15(1)(h),35(3)(a); WP251 kap.IV,s.19–21,25–26; CJEU-C203 ods.58–66,69–76 a výrok.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T19/R1/C1–C4; T19/R6/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 28; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.22(1)–(4); odôv.71; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, s.39–40; [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) blok 1, odôv. 71, piata a šiesta veta; OJ s. 2/PDF 1.

<a id="s-2.3.c"></a>

#### 2.3.c Opatrenia podporujúce súlad s ostatnými požiadavkami GDPR

<a id="f36"></a>

**F36 — Súhlas a ďalšie kontextové podmienky (SYN)**

Ak sa používa súhlas, ako sa preukazuje jeho platnosť a odvolanie? Ktoré ďalšie vnútroštátne alebo sektorové pravidlá treba splniť?

**Vyplnenie:** Účel/podmienky 7; ak relevantné 8 → platnosť/odvolanie/dôkaz: [DOPLNIŤ]. Osobitné vnútroštátne podmienky 9(4), 10, 35(4)/(5), 36(5), právo sektora: [DOPLNIŤ presné overené zdroje alebo N/A].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Pôvodná požiadavka v poradí | Opatrenia/odkaz | Vhodnosť a účinnosť | Stav zavedenia |
| --- | --- | --- | --- |
| Poskytnutie a odvolanie súhlasu 7 | F36 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Vzťahy so sprostredkovateľmi 28 | F34 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |
| Prenosy – kapitolaV | F35 [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |

**SYN:** Pri súhlase doložte slobodnú, konkrétnu, informovanú a jednoznačnú vôľu, dôkaz 7(1), rozlíšiteľnosť 7(2), informovanie a rovnako jednoduché odvolanie 7(3), podmienenosť 7(4), následok odmietnutia/odvolania; [K03](09-firemny-postup-a-prilohy.md#k03). Čl.8 overte iba pri jeho použiteľnosti, s konkrétnou národnou hranicou, nie pri každom spracúvaní dieťaťa. Podmienky 23,88,89 a ostatné národné/sektorové ustanovenia vyplňte podľa skutočného štátu, odvetvia a účelu s presným zdrojom/dátumom alebo odôvodneným N/A. Slovenský jazyk formulára neurčuje výlučné slovenské právo. **REF:** GDPR 4(11),7–10,23,88–89; [K01/K03](09-firemny-postup-a-prilohy.md#k01).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T20/R1/C1–C4; T20/R2/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 29; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.7,8,9(4),10,35(4)–(5),36(5).

<a id="f34"></a>

**F34 — Pokyny a sprostredkovateľské zmluvy (SYN)**

Zodpovedá zmluva skutočným tokom a pokrýva všetky náležitosti čl.28 vrátane pomoci pri právach, DPIA, incidentoch a skončení?

**Vyplnenie:** Subjekt/zmluva/verzia → pokyny → subdodávateľské povolenia a zmeny → mlčanlivosť/bezpečnosť → pomoc → audit/informácie → vrátenie/výmaz → odchýlky → dôkaz T01: [DOPLNIŤ].

**SYN:** Vyplňte úplnú kontrolu 28 v [K07](09-firemny-postup-a-prilohy.md#k07): dostatočné záruky; písomný záväzný režim vrátane predmetu/trvania/povahy/účelu/údajov/osôb/práv a povinností; 28(3)(a)–(h); okamžité upozornenie na podľa názoru sprostredkovateľa nezákonný pokyn; povolenie subreťazca a jeho zmeny/možnosť namietať; rovnaké povinnosti a zodpovednosť podľa 28(4). Zmluva na pokyn neoprávňuje vlastný tréning. Rozsah klientského merania oddeľte od dodávateľských tvrdení podľa F20. **REF:** GDPR 28(1)–(4),(9)–(10); EDPB-ROLES07 ods.73–82,150–158.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T20/R1/C1–C4; T20/R3/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 29; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.28(1)–(4),(9),29.

<a id="f35"></a>

**F35 — Prenosy do tretích krajín (SYN)**

Ktorý tok alebo sprístupnenie vyžaduje posúdenie kapitolyV a aký mechanizmus a súvisiace záruky sa použijú?

**iba pri zvolenej certifikačnej prenosovej ceste:** Ak sa prenos opiera o schválený certifikačný mechanizmus podľa čl.46 ods.2 písm.f), doložte aj záväzný a vymáhateľný záväzok prevádzkovateľa alebo sprostredkovateľa v tretej krajine uplatňovať primerané záruky vrátane práv dotknutých osôb. Pri subjektoch, na ktoré sa nariadenie podľa čl.3 nevzťahuje, osobitne overte záväzky prostredníctvom zmluvných alebo iných právne záväzných nástrojov podľa opraveného čl.42 ods.2. Aký nástroj, strany, rozsah a dôkazy túto podmienku preukazujú? Samotný certifikát nestačí. Technická attestácia/CAS ani bežný ISO/SOC doklad sám nepreukazuje tento právny mechanizmus. Pri inej platnej prenosovej ceste túto vetvu označte N/A a doložte jej vlastné podmienky.

**Vyplnenie:** Tok/príjemca/štát vrátane supportu a ďalších príjemcov → právne posúdenie 44 → mechanizmus 45/46/47 alebo relevantná 49 s podmienkami → dôkazy účinnosti/zmluvy → zostávajúce riziká: [DOPLNIŤ]. Lokalita dátového centra sama nepokrýva všetky prístupy. **Podmienená kontrola, ak sa uvedená cesta používa:** právny nástroj/strany/rozsah/záväzky vrátane práv osôb → právne posúdenie vykonateľnosti → dôkaz zhody príjemcu a skutočného toku: [DOPLNIŤ alebo odôvodnené N/A].

**SYN:** Vyplňte [K08: kapitola V](09-firemny-postup-a-prilohy.md#k08) po tokoch. Identifikujte vývozcu/dovozcu, roly, sprístupnenie ďalšiemu subjektu vrátane vzdialeného prístupu, krajiny a následné prenosy. GDPR pôsobnosť dovozcu sama nevylučuje kapitolu V. Pri pohybe bez ďalšieho subjektu právne odôvodnite záver a osobitne bezpečnosť mimo EHP. Čl.45: presný platný akt a jeho rozsah/pokrytie príjemcu. Čl.46/47: nástroj/strany/toky, účinné práva a náprava, relevantné právo a prax tretej krajiny, prístup orgánov a potrebné doplňujúce opatrenia/dôkazy. Podpis nástroja sám nestačí na účinnosť. Čl.49: konkrétna výnimka a úplné podmienky; neodôvodňujte ňou všeobecne pravidelné prevádzkové prenosy. Pri výslovnom súhlase aj riziká absencie primeranosti/záruk; pri krajnom 49(1), druhom pododseku, všetky ďalšie podmienky, oznámenie orgánu a informovanie osoby. Vlastník aktuálnosti a spúšťač pozastavenia [DOPLNIŤ]. Ak potrebnú ochranu nemožno zabezpečiť, dotknutý prenos sa nezačne/pozastaví podľa G01. Nezavádza sa univerzálna SCC, rovnaká TIA ani certifikácia. Pôvodná podmienená 42(2)/46(2)(f) vetva vyššie zostáva. **REF:** GDPR 44–49; EDPB-TRANSFER05 časť 2,s.7–10; EDPB-TRANSFER01 ods.28–34,48–49.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R3/C2/P16–P18; T20/R1/C1–C4; T20/R4/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 29; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.44–49; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.I, s.45; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) čl. 42(2), tlač./PDF 38; čl. 46(2)(f), tlač./PDF 43; [GDPR-CORR-2021](04-register-zdrojov.md#gdpr-corr-2021) jediný slovenský blok, čl. 42(2), posledná veta; OJ s. 35/PDF 1.

<a id="s-2.3.d"></a>

#### 2.3.d Opatrenia podporujúce špecificky navrhnutú a štandardnú ochranu údajov

<a id="f37"></a>

**F37 — Návrh a štandardné nastavenia (SYN)**

Ako sa pri návrhu a štandardne obmedzuje množstvo údajov, rozsah, retencia, dostupnosť, pamäť a autonómia na potrebný rozsah?

**Vyplnenie:** Voľba návrhu/štandardné nastavenie → účel → zdôvodnenie → vynútenie mimo agenta → C-ID/T-ID → stav/dôkaz: [DOPLNIŤ].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Požiadavka | Opatrenia | Vhodnosť a účinnosť | Stav zavedenia |
| --- | --- | --- | --- |
| Čl.25 | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T21/R1/C1–C4; R2–R3; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 30; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.H, s.44–45.

<a id="s-2.3.e"></a>

#### 2.3.e Opatrenia podporujúce bezpečnosť spracúvania

<a id="f38"></a>

**F38 — Bezpečnosť primeraná riziku (SYN)**

Ako sú zabezpečené dôvernosť, integrita, dostupnosť, odolnosť a obnova a ako sa pravidelne overuje účinnosť opatrení?

**Vyplnenie:** Riziko osôb → potrebný bezpečnostný cieľ → C-ID/T-ID → stav → výsledok/limit skúšky → dôkaz/owner: [DOPLNIŤ]. Výber izolácie a obmedzení zdôvodnite podľa nasadenia; C23 nie je univerzálna povinnosť.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| Požiadavka | Opatrenia | Vhodnosť a účinnosť | Stav zavedenia |
| --- | --- | --- | --- |
| Čl.32 | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |

**SYN:** Použite [spoločný protokol skúšky](09-firemny-postup-a-prilohy.md#test-protokol); pri R24 samostatne [T25: modelová memorácia](03-katalog-opatreni-a-testov.md#t25) a T18: RAG/pamäť. Pri dostupnosti T13/T14/T22 vopred určte limity kapacity/obnovy podľa ujmy osoby, potom merajte čas obnovy a stratu údajov. Nevymýšľajte výsledky; nevykonané/nejasné kritické vetvy patria do G03. **REF:** GDPR 32(1)(b)–(d),35(7); CAISI 4.2.3,s.23.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T22/R1/C1–C4; R2–R3; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 31; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.32(1)–(4); [CAISI](04-register-zdrojov.md#caisi) §1.1, s.6–8; §4.3, s.25–26.

<a id="f39"></a>

**F39 — Incident a obnova (SYN)**

Ako sa zistí incident, zastavia účinky a posúdia povinnosti pri porušení ochrany osobných údajov?

**Vyplnenie:** Detekcia → owner a zastavenie → dôkazy → posúdenie 33/34 vrátane lehôt a výnimiek → dokumentácia → oprava → podmienky obnovenia: [DOPLNIŤ]. Blokovaný pokus nie je automaticky oznamovateľné porušenie.

**SYN:** Rozlíšte nové požiadavky, potomkov, externé fronty, už prijaté úkony a dokončené/nevratné účinky. Stop nezaručuje vrátenie už odoslaných údajov ani rollback; potvrdený stav adresáta, zostávajúce účinky a náprava patria do T13/F48. Podľa [K09](09-firemny-postup-a-prilohy.md#k09) evidujte zistenie a dozvedenie sa prevádzkovateľa o porušení. Sprostredkovateľ oznamuje prevádzkovateľovi bez zbytočného odkladu. Prevádzkovateľ oznámi orgánu bez zbytočného odkladu a podľa možnosti do 72 hodín od dozvedenia sa, s výnimkou prípadov, keď nie je pravdepodobné riziko pre práva a slobody; dôvod neoznámenia/omeškania a postupné doplnenie dokumentuje. Pri pravdepodobnom vysokom riziku informuje osobu bez zbytočného odkladu podľa 34, s presným posúdením 34(3) a prípadného náhradného informovania. Každé porušenie dokumentuje podľa 33(5). Prahy 33,34 a 36 sú rozdielne; nečakajte všeobecne na ukončenie vyšetrovania. **REF:** GDPR 4(12),33–34; AEPD-AI VII.E,s.66; CAISI 4.1.4–6,s.21–22,4.2.5–6,s.24.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T22/R1/C1–C4; R2–R3; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 31; tlač. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) čl.4(12),33,34; [CAISI](04-register-zdrojov.md#caisi) §4.1.4–6, s.21–22.

<a id="s-3"></a>

## 3 Úvahy o nevyhnutnosti a proporcionalite

<a id="s-3.1"></a>

### 3.1 Dopady spracúvania na práva a slobody dotknutých osôb

<a id="f40"></a>

**F40 — Dopady zamýšľaného návrhu (SYN)**

Aké zásahy do práv a slobôd vznikajú aj vtedy, keď systém funguje presne podľa návrhu? Posúďte rozsah monitorovania, inferencie, mocenské vzťahy, nerovné účinky a možnosť slobodnej voľby.

**Vyplnenie:** Scenáre typuN z katalógu alebo vlastné → osoby/údaje → dovolený mechanizmus → zásah/ujma → dotknuté právo → dôkazy a neistota: [DOPLNIŤ]. Všetky relevantné scenáre preneste do 4.1.c. Výslovne rozlíšte **hrozbu samotného návrhu, spôsob jej realizácie a zdroj rizika**; doplňte päťpoložkový register nižšie.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID | Hrozba | Spôsob realizácie | Zdroj rizika | Dopad na práva a slobody |
| --- | --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T23/R1/C1–C5; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 32; tlač. 10/PDF 11; [GDPR](04-register-zdrojov.md#gdpr) čl.35(7)(b),(c); odôv.75,90–91; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS (mapa v registri).

<a id="s-3.2"></a>

### 3.2 Posúdenie nevyhnutnosti spracúvania

<a id="f41"></a>

**F41 — Účinnosť a menej invazívne alternatívy (SYN)**

Je spracúvanie schopné dosiahnuť konkrétny účel a je potrebné v zvolenom rozsahu? Akú rovnako účinnú, menej invazívnu alternatívu ste skúmali?

**Vyplnenie:** Účel → dôkaz účinnosti → alternatíva bez AI/bez agentickej autonómie/s menším počtom údajov či lokálnym dotazom → porovnateľnosť výsledkov → odôvodnenie výberu a neistota → T06: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T24/R1/C1; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 33; tlač. 10/PDF 11; [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(c),35(7)(b); [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I32.

<a id="s-3.3"></a>

### 3.3 Posúdenie proporcionality spracúvania

<a id="f42"></a>

**F42 — Primeranosť zásahu (SYN)**

Sú prínosy konkrétne preukázané a primerané zásahu do práv a slobôd po splnení nevyhnutnosti? Ktoré zásahy sú neprijateľné aj pri technicky bezpečnom riešení?

**Vyplnenie:** Prínosy/komu → zásah/komu → zraniteľnosť/očakávania → záruky/alternatívy → dôvody proporcionality alebo zmena návrhu → rozhodujúca osoba: [DOPLNIŤ]. Komerčný prínos ani nízke kyber riziko nenahrádzajú právne posúdenie.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T25/R1/C1; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 34; tlač. 10–11/PDF 11–12; [GDPR](04-register-zdrojov.md#gdpr) čl.5,35(7)(b); odôv.75,90–91.

<a id="s-4"></a>

## 4 Posudzovanie a riadenie rizík

<a id="s-4.1"></a>

### 4.1 Posudzovanie a riadenie rizík

<a id="s-4.1.a"></a>

#### 4.1.a Dopady na práva a slobody spôsobené neštandardnými, náhodnými, nezákonnými alebo abnormálnymi udalosťami

<a id="f43"></a>

**F43 — Odchýlky a hrozby (SYN)**

Ktoré chyby, útoky, omyly alebo zlyhania dodávateľov môžu spôsobiť neoprávnený prístup, neželanú zmenu alebo stratu údajov a inú ujmu osobám?

**Vyplnenie:** Scenáre typuU → zdroj/udalosť → údaje/osoby → účinok → právo/sloboda → existujúce hranice → neistota: [DOPLNIŤ]. Zahrňte nástroje, pamäť, subagentov a povolené API. Preneste do 4.1.c spolu s typomN. Výslovne rozlíšte **hrozbu, spôsob realizácie a zdroj rizika**; register nižšie má päť logických stĺpcov aj pri zlúčenej pôvodnej hlavičke.

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID | Hrozba | Spôsob realizácie | Zdroj rizika | Dopad na práva a slobody |
| --- | --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[108]/P81; T26/R1/C1–C4; R2/C1–C5; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 35; tlač. 11/PDF 12; [GDPR](04-register-zdrojov.md#gdpr) čl.35(7)(c),32(2); [CAISI](04-register-zdrojov.md#caisi) §4.3.1–3, s.25.

<a id="s-4.1.b"></a>

#### 4.1.b Metóda

<a id="f44"></a>

**F44 — Vopred schválená metóda (SYN)**

Ako sa hodnotia pravdepodobnosť, závažnosť a neistota a kto stanoví neprijateľnosť bez zakrytia extrémnych dopadov?

**Vyplnenie:** Metóda/verzia/časový horizont → opis úrovní → dôkazové štandardy → hodnotenie zraniteľnosti a kumulácie → rozhodovacie pravidlá/owner: [DOPLNIŤ]. Možno použiť kvalitatívne nízke/stredné/vysoké/kritické s lokálnymi definíciami; toto je SYN, nie záväzná škála. Veľmi závažný dopad nevypriemerujte nízkou pravdepodobnosťou. Samostatne vyplňte rizikové metriky [DOPLNIŤ]; spôsob prioritizácie [DOPLNIŤ]; úrovne akceptácie [DOPLNIŤ]; odkaz/verziu zavedenej metódy, ak sa používa [DOPLNIŤ].

**SYN:** Pred hodnotením zvoľte jednu cestu: schválená firemná metóda/názov/verzia/odkaz a úplné definície/pravidlá [DOPLNIŤ] alebo prispôsobený a firmou prijatý [voliteľný referenčný model SYN-M1](09-firemny-postup-a-prilohy.md#syn-m1) s definíciami Z/P, pravidlom neistoty, prioritizácie a prijatia. Záznam prijatia metódy, horizont, kontextové príklady a oprávnená rola [DOPLNIŤ]. Matica neurčuje zákonný prah čl.36; zákonnosť a nevyhnutnosť sa posudzujú samostatne. **REF:** GDPR 35–36; WP248 III.D.c a III.E; EDPB-NEWS.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T27/R1/C1/P1; T27/R1/C1/P2; T27/R1/C1/P3; T27/R1/C1/P4; T27/R1/C1/P6; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 36; tlač. 11/PDF 12; [GDPR](04-register-zdrojov.md#gdpr) odôv.76; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.38 a pozn.9; tlač.12/PDF13; [CNIL-PIA3](04-register-zdrojov.md#cnil-pia3) §1.5–1.6, tlač.4–6/PDF9–11.

<a id="s-4.1.c"></a>

#### 4.1.c Posúdenie inherentného rizika

<a id="f45"></a>

**F45 — Počiatočné plánované opatrenia (SYN)**

Ktorý presne definovaný počiatočný súbor opatrení už vstupuje do inherentného hodnotenia a v akom je stave?

**Vyplnenie:** Baseline ID/verzia → C-ID/iné opatrenie → plánované/čiastočne zavedené/zavedené; samostatne výsledok validácie → predpoklady → dôkaz alebo chýbajúci dôkaz: [DOPLNIŤ]. Baseline je návrhový predpoklad, nie automatický dôkaz zavedenia.

**SYN:** Pre danú fázu označte kritickosť opatrenia a dôvod: bez neho nemožno opodstatniť zákonnosť, potrebnú ochranu osôb alebo podstatný predpoklad prijatého rizika. Zaznamenajte prevencia/detekcia/reakcia a mechanizmus zníženia príčiny alebo ujmy; plánované, zavedené a validované zostávajú oddelené. Pri potrebnej skúške použite [protokol](09-firemny-postup-a-prilohy.md#test-protokol), výsledok a EVID-ID. Kritické nepreukázané opatrenie bráni štartu cez G03. **REF:** GDPR 35(7)(d),32; EDPB-E 27,41–44; CAISI 4.3.3,s.25.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T28/R1/C1–C7; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 37; tlač. 11–12/PDF 12–13; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.27,41; tlač.9,12/PDF10,13.

<a id="f46"></a>

**F46 — Spoločný inherentný register (SYN)**

Aké je inherentné riziko každého scenára z 3.1 aj 4.1.a pri tomto počiatočnom súbore plánovaných opatrení?

**Vyplnenie:** Vyplňte jednotný register uvedený nižšie; pre každý scenár pravdepodobnosť, závažnosť, výsledok, neistotu a odôvodnenie. Neprijateľné položky vyžadujú ďalšie riešenie pred začatím; prázdny odhad nie je nízke riziko. **Modulujúce faktory** pre každý scenár a ich účinok na odhad: [DOPLNIŤ]. **Úroveň rizika a záver o akceptácii** oddelene: [DOPLNIŤ]. Voliteľná vizualizácia/odkaz: [DOPLNIŤ alebo N/A].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID | Scenár z 3.1 alebo 4.1.a | Pravdepodobnosť | Závažnosť | Modulujúce faktory | Úroveň rizika | Akceptácia |
| --- | --- | --- | --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] |

**SYN:** Jediná autoritatívna sada lokálnych kariet rizík je tu / v riadenej prílohe [DOPLNIŤ umiestnenie, verziu, vlastníka]. Nasledujúca karta sa vyplní raz pre každý miestny scenár, typ N aj U; F46/F48 súhrny a katalóg 02 preberajú jej ID/verziu/dátum a aktuálny záver. V katalógu udržujte iba relevantnosť a odkaz, nie konkurenčné hodnotenie. Každá zmena dôkazu/opatrenia sa premietne do karty, reziduálneho súhrnu a rozhodnutia. **REF:** GDPR 35(7); [jedna karta](09-firemny-postup-a-prilohy.md#rizikova-karta).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[114]/P85; T28/R1/C1–C7; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 37,38,39,40; tlač. 11–12/PDF 12–13; [GDPR](04-register-zdrojov.md#gdpr) čl.35(7)(c); [WP248](04-register-zdrojov.md#wp248) III.D.c; príloha 2, s.22; [CNIL-PIA1](04-register-zdrojov.md#cnil-pia1) §3, tlač.6–7/PDF8–9.

**Opakovateľný záznam rizika – SYN.** Skopírujte pre každý scenár z 3.1 **aj**4.1.a. Katalógový návrh upravte na skutočnú operáciu; nedokazuje výskyt ani konkrétnu mieru rizika.

| Pole | Vyplnenie |
| --- | --- |
| Lokálne ID / katalóg / typ / pôvodná sekcia | [DOPLNIŤ] / R-ID alebo vlastný / N alebo U / 3.1 alebo 4.1.a |
| Osoby, údaje, účel a rozhodujúci tok | [DOPLNIŤ] |
| Konkrétna príčina/udalosť a následok pre právo/slobodu | [DOPLNIŤ; odlíšiť technický dôsledok a ujmu človeku] |
| Počiatočný súbor opatrení / baseline verzia / stav | [DOPLNIŤ; C-ID a plánované/čiastočne zavedené/zavedené; samostatne validácia] |
| Inherentná závažnosť a dôvody | [DOPLNIŤ; dopady, trvanie, napraviteľnosť, zraniteľnosť a kumulácia] |
| Inherentná pravdepodobnosť, horizont a dôvody | [DOPLNIŤ; možnosti prístupu, frekvencia, predpoklady, podklady] |
| Modulujúce faktory / inherentná úroveň / akceptácia / neistota | [DOPLNIŤ; žiadne automatické zníženie za plánované opatrenie bez vysvetlenia] |
| Právne podmienky a G-ID | [DOPLNIŤ; právny nedostatok sa nevyrieši číselným skóre] |
| Dodatočné opatrenia / owner / termín / vedľajšie privacy dopady | [DOPLNIŤ] |
| T-ID / vopred určené kritérium / konfigurácia / rozsah skúšky | [DOPLNIŤ] |
| Výsledok / EVID-ID / dátum / nezávislý overovateľ | [DOPLNIŤ; úspech, neúspech, nevykonané alebo nejednoznačné] |
| Reziduálna závažnosť a pravdepodobnosť / dôvody / neistota | [DOPLNIŤ; projektovaný alebo overený stav uviesť výslovne] |
| Zostáva vysoké riziko? / F56 a G04 | [DOPLNIŤ; áno/nie/neisté s dôvodom a ďalším postupom] |
| Vlastník rizika / rozhodujúca osoba / rozhodnutie / dátum | [DOPLNIŤ; rozhodnutie prevádzkovateľa a reakcia na radu DPO oddelene] |
| Monitoring / termín revízie / trigger / podmienka obnovy | [DOPLNIŤ] |

**REF (SYN):** EDPB-E ods.32,35–44 (tlač.10–13/PDF11–14); GDPR 35(7),36; WP248 príloha 2,s.22; CAISI§4.3.4–5,s.26. **Inherentné** tu znamená odhad s počiatočným súborom plánovaných opatrení podľa EDPB-E 37. **Reziduálne** je opätovný odhad po dodatočných opatreniach podľa 42–43. Projektovaný stav nie je vykonanou validáciou.

<a id="s-4.2"></a>

### 4.2 Akčný plán

<a id="s-4.2.a"></a>

#### 4.2.a Dodatočné zmierňujúce opatrenia

<a id="f47"></a>

**F47 — Dodatočné opatrenia (SYN)**

Ktoré dodatočné technické, organizačné alebo právne opatrenia riešia konkrétny scenár a prečo sú vhodné a účinné?

**Vyplnenie:** R-ID → dodatočné C-ID/opis → účinok na konkrétnu príčinu/dopad → zavedenie → T-ID → dôkaz → nový vedľajší zásah → owner/termín: [DOPLNIŤ]. Stav zavedenia podľa originálu: plánované / čiastočne zavedené / zavedené [DOPLNIŤ]. **Validácia účinnosti je samostatná:** výsledok/T-ID/EVID [DOPLNIŤ].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID | Opatrenie a typ | Riziká z 4.1.c | Vhodnosť a účinnosť | Stav zavedenia |
| --- | --- | --- | --- | --- |
| [DOPLNIŤ] | technické/právne-zmluvné/organizačné + opis [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | plánované/čiastočne zavedené/zavedené [DOPLNIŤ] |

**SYN:** Pre danú fázu označte kritickosť opatrenia a dôvod: bez neho nemožno opodstatniť zákonnosť, potrebnú ochranu osôb alebo podstatný predpoklad prijatého rizika. Zaznamenajte prevencia/detekcia/reakcia a mechanizmus zníženia príčiny alebo ujmy; plánované, zavedené a validované zostávajú oddelené. Pri potrebnej skúške použite [protokol](09-firemny-postup-a-prilohy.md#test-protokol), výsledok a EVID-ID. Kritické nepreukázané opatrenie bráni štartu cez G03. **REF:** GDPR 35(7)(d),32; EDPB-E 27,41–44; CAISI 4.3.3,s.25.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[119]/P89; T29/R1/C1–C5; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 41; tlač. 12/PDF 13; [GDPR](04-register-zdrojov.md#gdpr) čl.35(7)(d),25,32.

<a id="s-4.2.b"></a>

#### 4.2.b Posúdenie reziduálneho rizika

<a id="f48"></a>

**F48 — Reziduálne riziko a limity dôkazov (SYN)**

Aké riziko zostáva po dodatočných opatreniach? Je odhad len projektovaný, alebo podložený zavedením a validáciou konkrétnej konfigurácie?

**Vyplnenie:** R-ID → dodatočné opatrenia → overený/projektovaný stav → závažnosť/pravdepodobnosť/neistota → dôkazy/obmedzenia → vysoké riziko áno/nie/neisté + právne odôvodnenie → rozhodnutie: [DOPLNIŤ]. Uplatnite G04; vysoké nezmiernené riziko nemožno iba interne akceptovať. **Reziduálna úroveň rizika:** [DOPLNIŤ]. **Akceptácia a jej právne hranice/G04:** [DOPLNIŤ].

**Pôvodné informačné polia v tejto adaptácii; opakujte podľa potreby:**

| ID | Prehodnotený scenár | Dodatočné opatrenia | Reziduálna pravdepodobnosť | Závažnosť | Úroveň rizika | Akceptácia |
| --- | --- | --- | --- | --- | --- | --- |
| [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] | [DOPLNIŤ] |

**SYN:** Záver o vysokom reziduálnom riziku odôvodnite konkrétnou ujmou, závažnosťou, pravdepodobnosťou, neistotou, zraniteľnosťou, rozsahom/trvaním a preukázanou účinnosťou potrebných opatrení; podnikový apetít alebo zelené skóre nestačia. Pri „neisté“ uveďte chýbajúci dôkaz a rozhodnite, či bez neho možno primerane preukázať podmienky. Podstatná medzera zákonnosti alebo potrebného zmiernenia drží dotknutú fázu pozastavenú podľa G01/G03. Neistota nie je automaticky vysoká ani nízka. Uvedený súhrn preberá jedinú aktuálnu kartu F46, jej verziu/dátum; projektovaný odhad nie je validovaný výsledok. **REF:** GDPR 35(7),36; WP248 s.14–15,18–19; [pravidlo rozhodnutia](09-firemny-postup-a-prilohy.md#rozhodnutie).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T30/R1/C1–C7; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 42,43; tlač. 12–13/PDF 13–14; [GDPR](04-register-zdrojov.md#gdpr) čl.36(1); [WP248](04-register-zdrojov.md#wp248) III.E, s.18–19.

<a id="s-4.2.c"></a>

#### 4.2.c Plán

<a id="f49"></a>

**F49 — Realizačný plán (SYN)**

Kto zavádza ktoré opatrenie, kedy, s akým dôkazom a kto potvrdí splnenie podmienky pred spracúvaním?

**Vyplnenie:** Akcia ID → R-ID/C-ID → vlastník → termín → závislosť → stav → T-ID/kritérium → dôkaz → overovateľ → dátum → podmienka štartu: [DOPLNIŤ; riadok opakovať]. Samostatný odkaz na externý podrobný plán/prílohy: [DOPLNIŤ alebo N/A].

**SYN:** Pre danú fázu označte kritickosť opatrenia a dôvod: bez neho nemožno opodstatniť zákonnosť, potrebnú ochranu osôb alebo podstatný predpoklad prijatého rizika. Zaznamenajte prevencia/detekcia/reakcia a mechanizmus zníženia príčiny alebo ujmy; plánované, zavedené a validované zostávajú oddelené. Pri potrebnej skúške použite [protokol](09-firemny-postup-a-prilohy.md#test-protokol), výsledok a EVID-ID. Kritické nepreukázané opatrenie bráni štartu cez G03. **REF:** GDPR 35(7)(d),32; EDPB-E 27,41–44; CAISI 4.3.3,s.25.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[125]/P93; T31/R1/C1/P1; T31/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 44; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.32(1)(d),35(7)(d); [CNIL-PIA2](04-register-zdrojov.md#cnil-pia2) §4.1, tlač.21–24/PDF22–25; [CNIL-PIA1](04-register-zdrojov.md#cnil-pia1) §4, tlač.8/PDF10.

<a id="f50"></a>

**F50 — Životný cyklus a opakovanie skúšok (SYN)**

Aká zmena alebo výsledok monitorovania vyvolá pozastavenie, nové skúšky, revíziu DPIA a nové rozhodnutie?

**Vyplnenie:** Model/harness/nástroj/oprávnenie/účel/pamäť/retencia/údaje/skupina osôb/dodávateľ/štát/incident/nová zraniteľnosť → trigger → owner → rozsah retestu/revízie → podmienka obnovy: [DOPLNIŤ]. Pravidelný termín podľa rizika: [DOPLNIŤ]. Odkaz na externé detaily monitorovania, review a aktualizácie: [DOPLNIŤ alebo N/A].

**SYN:** Spúšťačom je aj zmena vzdialeného správania alebo politiky pri rovnakom aliasi, zmena dodávateľských tvrdení/retencie/prístupov a signál kompromitovaného komponentu. Priradenie signálu → vlastník → obmedzenie/pozastavenie → rozsah retestu T21 → nové F48/G/F57 [DOPLNIŤ]. Miestny hash nepreukazuje totožnosť vzdialených váh. **REF:** GDPR 24(1),35(11); CAISI 1.1,s.8 a 4.3.5,s.26; AEPD-AI VII.F,s.70–71.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[125]/P93; T31/R1/C1/P1; T31/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 44; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.24(1),35(11); [CAISI](04-register-zdrojov.md#caisi) §4.3.4–5, s.26.

<a id="s-5"></a>

## 5 Zapojenie zainteresovaných strán

<a id="s-5.1"></a>

### 5.1 Poradenstvo zodpovednej osoby (DPO)

<a id="f51"></a>

**F51 — Rada DPO (SYN)**

Ak bola DPO určená, kedy bola zapojená a aké stanovisko dala k metodike, nevyhnutnosti, rizikám, opatreniam a rozhodnutiu?

**Vyplnenie:** DPO/dátum/verzia stanoviska → odporúčania/výhrady → dôkazy dostupné DPO: [DOPLNIŤ]. Ak DPO nebola určená, uveďte faktický stav a relevantné právne posúdenie.

**SYN:** Zaznamenajte včasné zapojenie DPO, dostupné informácie/zdroje a monitorovanie výkonu DPIA. Pri svojich úlohách nedostáva pokyny, ako má vyznieť odborný záver, a nemá konflikt záujmov; konkrétne zabezpečenie nezávislosti/konflikt [DOPLNIŤ]. Rozhodnutie prevádzkovateľa a reakcia F52 sú osobitné. Ak DPO nie je určená a existuje podobná poradná funkcia z F01, zaznamenajte aj jej stanovisko/závery/odporúčania ako pôvodné informačné pole EDPB. Nepriznáva sa jej status DPO a nenahrádza povinnosť určiť DPO, ak vznikla podľa 37/použiteľného práva. **REF:** GDPR 35(2),38(1)–(3),(6),39(1)(c); WP248 s.14–15; EDPB-T T32/R1/C1/P1; EDPB-E 45.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T32/R1/C1/P1; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 45; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.35(2),38,39(1)(c); [WP248](04-register-zdrojov.md#wp248) III.D.b, s.14–15.

<a id="f52"></a>

**F52 — Reakcia prevádzkovateľa (SYN)**

Ako prevádzkovateľ naložil s každým odporúčaním DPO a ako zdôvodnil nesúhlas?

**Vyplnenie:** Odporúčanie → prijaté/čiastočne/neprijaté → dôvod → vykonaná zmena/dôkaz → rozhodujúca osoba/dátum: [DOPLNIŤ]. Stanovisko DPO nie je prevzatím zodpovednosti prevádzkovateľa.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T32/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 46; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.24,35(2); [WP248](04-register-zdrojov.md#wp248) III.D.b, s.15.

<a id="s-5.2"></a>

### 5.2 Názory dotknutých osôb alebo ich zástupcov

<a id="f53"></a>

**F53 — Vhodnosť získania názorov (SYN)**

Je vhodné vyžiadať názory dotknutých osôb alebo ich zástupcov a ako sa zohľadní rozmanitosť a zraniteľnosť skupín?

**Vyplnenie:** Skupina/zástupca → spôsob/čas/rozsah → ochrana záujmov a bezpečnosti → získané názory; alebo konkrétne dôvody nevhodnosti/nemožnosti: [DOPLNIŤ]. Toto nie je súhlas ako právny základ.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T33/R1/C1/P1; T33/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 47; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.35(9); [WP248](04-register-zdrojov.md#wp248) III.D.b, s.15.

<a id="f54"></a>

**F54 — Vyhodnotenie názorov (SYN)**

Ako sa názory pretavili do návrhu a ako sa odôvodnilo odlišné rozhodnutie?

**Vyplnenie:** Názor/problém → odpoveď → úprava → dôkaz → nevyriešený bod/zdôvodnenie: [DOPLNIŤ].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T33/R1/C1/P1; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 48; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.35(9); [WP248](04-register-zdrojov.md#wp248) III.D.b, s.15.

<a id="s-6"></a>

## 6 Záver a rozhodnutie

<a id="f55"></a>

**F55 — Rozhodovacie podmienky (SYN)**

Aký je výsledok G01–G06 a aké konkrétne podmienky musia byť splnené pred začiatkom alebo obnovením spracúvania?

**Vyplnenie:** Výsledok: upustiť/prepracovať; predchádzajúca konzultácia; pokračovať; pokračovať až po overení podmienok. Za každú podmienku owner/dôkaz/termín: [DOPLNIŤ]. Rozhoduje prevádzkovateľ, nie samotný test alebo dodávateľ.

**SYN:** Vyplňte [jednotné rozhodovacie pravidlo a záznam uzavretia G](09-firemny-postup-a-prilohy.md#rozhodnutie). Pre každú G01–G06: uplatniteľnosť áno/nie/neisté; výsledok bez prekážky/prekážka/nepreukázané; rozsah/fáza; aktuálny dôkaz; vlastník; dátum a podmienka uzavretia. Odôvodnené N/A vyžaduje skutkový aj právny podklad; chýbajúce informácie alebo neaktuálny právny zdroj nie sú N/A. „Pokračovať“ platí len pre uvedenú fázu/konfiguráciu bez relevantnej prekážky či nepreukázanej podmienky. „Pokračovať až po overení podmienok“ nepovoľuje začať danú fázu na osobných údajoch. Analýza dokončená / podmienečné rozhodnutie bez štartu / štart konkrétnej fázy povolený [VYBRAŤ]. Neistotu F48 posúďte vecne; G04 nemožno prekonať internou výnimkou. **REF:** GDPR 24,35–36; WP248 príloha 2,s.22; názvy stavov sú SYN.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T34/R1/C1/P2; T34/R1/C1/P4–P6; T34/R1/C1/P7; T34/R1/C1/P9; T34/R1/C1/P11–P13; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 49; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.24,35,36; [WP248](04-register-zdrojov.md#wp248) III.E, s.18–19.

**Rozhodovacie podmienky – SYN.** Vyplňte stav, dôkaz, ownera a spôsob uzavretia; testy dopĺňajú právne posúdenie.

| ID / téma | Spúšťač | Postup | Stav / dôkaz / owner | Zdroj |
| --- | --- | --- | --- | --- |
| <a id="g01"></a>G01 — Zákonnosť a právne podmienky | Chýba platný účel/základ alebo relevantná podmienka 9/10/22, pokyn, zmluva či prenosová záruka potrebná pre dané spracúvanie. **Doplňujúce posúdenie:** iba pri certifikačnej prenosovej ceste 46(2)(f) sem patrí chýbajúci záväzný a vymáhateľný záväzok príjemcu; pri subjektoch mimo pôsobnosti 3 osobitne chýbajúce záväzky/nástroje podľa opraveného 42(2). | Prepracovať alebo nezačať dotknuté spracúvanie; skóre ani test nenahrádza chýbajúcu právnu podmienku. | [DOPLNIŤ] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5,6,9,10,22,28,44–49; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.22–31; tlač.8–9/PDF9–10; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) čl. 42(2), tlač./PDF 38; čl. 46(2)(f), tlač./PDF 43; [GDPR-CORR-2021](04-register-zdrojov.md#gdpr-corr-2021) jediný slovenský blok, čl. 42(2), posledná veta; OJ s. 35/PDF 1. |
| <a id="g02"></a>G02 — Nevyhnutnosť a proporcionalita | Nevyhnutnosť alebo primeranosť zvoleného zásahu nie je preukázaná. | Zmeniť rozsah/návrh, zvoliť primeranú alternatívu alebo od zámeru upustiť. | [DOPLNIŤ] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(c),35(7)(b); [EDPB-E](04-register-zdrojov.md#edpb-e) ods.33–34; tlač.10–11/PDF11–12. |
| <a id="g03"></a>G03 — Zavedenie a účinnosť potrebných opatrení | Kritické opatrenie je iba plánované, skúška zlyhala, nebola vykonaná, je nejednoznačná/nepozorovateľná alebo dôkaz nepokrýva aktuálnu konfiguráciu a variant. | Dotknutý štart/obnovu podmieniť zavedením a overením; odhad označiť ako projektovaný a aktualizovať riziko. | [DOPLNIŤ] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32(1)(d),35(7)(d); [EDPB-E](04-register-zdrojov.md#edpb-e) ods.27,41–44; tlač.9,12–13/PDF10,13–14. |
| <a id="g04"></a>G04 — Vysoké nezmiernené reziduálne riziko | DPIA ukazuje vysoké riziko, ktoré prevádzkovateľ nevie dostatočne zmierniť; alebo sa uplatní 36(5). | Pred spracúvaním postupovať podľa 36; začatie až po vyriešení predchádzajúcej konzultácie a zohľadnení stanoviska/postupu orgánu a ostatných právnych podmienok. Žiadne interné odkliknutie rizika. | [DOPLNIŤ] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.36(1)–(3),(5); [WP248](04-register-zdrojov.md#wp248) III.E, s.18–19. |
| <a id="g05"></a>G05 — Úplnosť DPIA a zapojenie osôb | Chýba povinný obsah 35(7), potrebné podklady informovania/práv, rada určenej DPO alebo posúdenie vhodnosti názorov osôb a reakcie na ne. | Do doplnenia povinného obsahu neuzavrieť príslušnú DPIA a nepovoliť závislú fázu; zaznamenať medzeru, dôvody a reakcie. Názory osôb sa získavajú, kde je to vhodné; nejde o všeobecnú povinnosť súhlasu. | [DOPLNIŤ] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.35(2),(7),(9); [WP248](04-register-zdrojov.md#wp248) III.D.b, s.14–15; príloha 2, s.22. |
| <a id="g06"></a>G06 — Platnosť rozsahu a životný cyklus | Operácia sa zmenila mimo schváleného rozsahu, zmenilo sa vzdialené správanie/podmienky aj pri rovnakom aliasi alebo nastal dohodnutý trigger/expirácia bez posúdenia. | Posúdiť zmenu rizika, zopakovať dotknuté skúšky a podľa potreby DPIA; kritické úkony obnoviť až po splnení podmienok. | [DOPLNIŤ] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.24(1),35(11); [CAISI](04-register-zdrojov.md#caisi) §4.3.4–5, s.26. |

<a id="f56"></a>

**F56 — Predchádzajúca konzultácia (SYN)**

Pretrváva vysoké riziko, ktoré prevádzkovateľ nedokáže dostatočne zmierniť? Uplatní sa čl. 36(1) alebo osobitná 36(5)?

**Vyplnenie:** Záver s dôvodmi: [DOPLNIŤ]. Ak áno: príslušný orgán; podanie a dátum; údaje podľa 36(3)(a)–(f) (zodpovednosti, účely/prostriedky, záruky, kontakt DPO, DPIA, ďalšie vyžiadané informácie); reakcia orgánu a jej zohľadnenie; stav pred začatím: [DOPLNIŤ]. Konzultácia nie je všeobecný certifikát súladu ani automatické povolenie. Ak vnútroštátne právo podľa 36(5) vyžaduje predchádzajúce povolenie, doložte presný režim a splnenie: [DOPLNIŤ]. Bežná konzultácia 36(1) sa s týmto osobitným režimom nezamieňa.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T34/R1/C1/P4–P6; T34/R1/C1/P7; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 49; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.36(1)–(3),(5); [WP248](04-register-zdrojov.md#wp248) III.E, s.18–19.

<a id="f57"></a>

**F57 — Odôvodnenie a podpis (SYN)**

Kto za prevádzkovateľa rozhodol o konkrétnej verzii operácie, na akých dôkazoch a s akými limitmi?

**Vyplnenie:** Rozhodnutie/dôvody/verzia konfigurácie → neuzavreté body → právomoc/meno/funkcia/dátum/podpis → platnosť a trigger revízie → prílohy: [DOPLNIŤ]. Odôvodnenie tu zámerne vyžadujeme ako SYN pre audit, hoci explainer ho označuje za voliteľné.

**SYN:** Rozhodnutie sa vzťahuje na fázu/operáciu/varianty/konfiguráciu [DOPLNIŤ]; autoritatívna sada kariet rizík a EVID register/verzia [DOPLNIŤ]; uzavretia všetkých relevantných G a kritických predštartových podmienok/osoba/dátum/dôkaz [DOPLNIŤ]. Osoba oprávnená potvrdiť splnenie a povolený dátum štartu [DOPLNIŤ alebo výslovne štart nepovolený]. Interné schválenie metodiky, dokončenie analýzy a povolenie operácie sú odlišné záznamy. **REF:** GDPR 5(2),24,35–36; [rozhodnutie](09-firemny-postup-a-prilohy.md#rozhodnutie).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[136]/P100; T35/R1/C1; [EDPB-E](04-register-zdrojov.md#edpb-e) ods. 50; tlač. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) čl.5(2),24.
