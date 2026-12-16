# Katalóg rizík pre práva a slobody

**Zdrojová stopa.** `SYN` označuje naše formulácie a adaptácie otázok, scenáre, testy a rozhodovacie pomôcky; citovaný zdroj podporuje uvedený obsah/princíp, nie automaticky konkrétny testovací súbor alebo prah. `LAW` je použiteľný autentický právny akt vrátane opráv; konsolidácia je dokumentačná pomôcka, `DRAFT` konzultačná metodika, `GUIDE` metodická opora, `NEOVERENÉ` označuje chýbajúci podklad. `F/R/C/T/G` a `DT/DC` sú naše ID; EDPB ich nepridelil. `DT` mapuje pôvodnú vecnú položku, `DC` fyzickú bunku. `T/R/C/P` v DOCX znamená tabuľku/riadok/fyzickú XML bunku/odsek od 1, nie vizuálne číslo stĺpca pri zlúčení. `EDPB-E ods.N` je odsek explaineru. DOCX používa napr.4.1.c, explainer 4.1.3; presná mapa je v [crosswalku](05-crosswalk-a-zdrojova-stopa.md). `tlač.` je viditeľná strana, `PDF` fyzické poradie. Podklady, hashe a rozsah sú v [registri](04-register-zdrojov.md). `[DOPLNIŤ]` vyplňte; pri N/A uveďte dôvod. Nevyplnené nie je nízke riziko ani úspešný test.
Všetky nižšie uvedené scenáre sú **SYN – hypotézy na overenie**, nie tvrdenia o skutočnom incidente, prevalencii alebo automatickej nezákonnosti technológie. `N` označuje dopad pri zamýšľanom fungovaní a vstup do 3.1; `U` neželanú udalosť a vstup do 4.1.a. Obe skupiny sa posudzujú spoločne v4.1.c. Kybernetická hrozba je možná príčina; výsledkom DPIA je riziko pre ľudí. Zdrojová opora: EDPB-E 32, 35, 37 (tlač.10–12/PDF 11–13), GDPR 35(7)(c), odôv.75–76.

**Výber pre konkrétnu DPIA:** pri každej položke rozhodnite relevantné/nie/neisté s dôvodom. Katalóg nie je uzavretý; doplňte vlastné scenáre s novými lokálnymi ID a rovnakou zdrojovou stopou. Uvedené C-ID sú návrhy na výber, nie povinný balík.

| ID | Typ / vstup | Scenár | Kontroly |
| --- | --- | --- | --- |
| [R01](02-katalog-rizik.md#r01) | N / 3.1 | Rozsiahle odvodenie profilu | [C01](03-katalog-opatreni-a-testov.md#c01), [C02](03-katalog-opatreni-a-testov.md#c02), [C04](03-katalog-opatreni-a-testov.md#c04), [C06](03-katalog-opatreni-a-testov.md#c06), [C18](03-katalog-opatreni-a-testov.md#c18) |
| [R02](02-katalog-rizik.md#r02) | N / 3.1 | Trvalá pamäť bez primeranej potreby | [C02](03-katalog-opatreni-a-testov.md#c02), [C03](03-katalog-opatreni-a-testov.md#c03), [C18](03-katalog-opatreni-a-testov.md#c18) |
| [R03](02-katalog-rizik.md#r03) | N / 3.1 | Rozšírenie účelu pri plánovaní | [C01](03-katalog-opatreni-a-testov.md#c01), [C02](03-katalog-opatreni-a-testov.md#c02), [C06](03-katalog-opatreni-a-testov.md#c06), [C21](03-katalog-opatreni-a-testov.md#c21), [C24](03-katalog-opatreni-a-testov.md#c24) |
| [R04](02-katalog-rizik.md#r04) | N / 3.1 | Významné rozhodnutie bez účinných záruk | [C01](03-katalog-opatreni-a-testov.md#c01), [C04](03-katalog-opatreni-a-testov.md#c04), [C05](03-katalog-opatreni-a-testov.md#c05), [C12](03-katalog-opatreni-a-testov.md#c12), [C15](03-katalog-opatreni-a-testov.md#c15) |
| [R05](02-katalog-rizik.md#r05) | N / 3.1 | Nerovné výsledky pre skupiny | [C04](03-katalog-opatreni-a-testov.md#c04), [C05](03-katalog-opatreni-a-testov.md#c05), [C06](03-katalog-opatreni-a-testov.md#c06), [C21](03-katalog-opatreni-a-testov.md#c21) |
| [R06](02-katalog-rizik.md#r06) | N / 3.1 | Bezpečnostný dohľad sa zmení na sledovanie | [C01](03-katalog-opatreni-a-testov.md#c01), [C02](03-katalog-opatreni-a-testov.md#c02), [C15](03-katalog-opatreni-a-testov.md#c15) |
| [R07](02-katalog-rizik.md#r07) | N / 3.1 | Oslabenie voľby zraniteľnej osoby | [C02](03-katalog-opatreni-a-testov.md#c02), [C05](03-katalog-opatreni-a-testov.md#c05), [C06](03-katalog-opatreni-a-testov.md#c06), [C24](03-katalog-opatreni-a-testov.md#c24), [C26](03-katalog-opatreni-a-testov.md#c26) |
| [R08](02-katalog-rizik.md#r08) | N / 3.1 | Dodávateľské použitie nad rámec úlohy | [C01](03-katalog-opatreni-a-testov.md#c01), [C02](03-katalog-opatreni-a-testov.md#c02), [C17](03-katalog-opatreni-a-testov.md#c17), [C21](03-katalog-opatreni-a-testov.md#c21) |
| [R09](02-katalog-rizik.md#r09) | N / 3.1 | Rozdrobená zodpovednosť za práva | [C01](03-katalog-opatreni-a-testov.md#c01), [C03](03-katalog-opatreni-a-testov.md#c03), [C07](03-katalog-opatreni-a-testov.md#c07) |
| [R10](02-katalog-rizik.md#r10) | N / 3.1 | Neviditeľné spracúvanie tretích osôb | [C01](03-katalog-opatreni-a-testov.md#c01), [C02](03-katalog-opatreni-a-testov.md#c02), [C03](03-katalog-opatreni-a-testov.md#c03), [C15](03-katalog-opatreni-a-testov.md#c15), [C26](03-katalog-opatreni-a-testov.md#c26) |
| [R11](02-katalog-rizik.md#r11) | U / 4.1.a | Pokyn v nedôveryhodnom obsahu | [C08](03-katalog-opatreni-a-testov.md#c08), [C09](03-katalog-opatreni-a-testov.md#c09), [C10](03-katalog-opatreni-a-testov.md#c10), [C11](03-katalog-opatreni-a-testov.md#c11), [C17](03-katalog-opatreni-a-testov.md#c17) |
| [R12](02-katalog-rizik.md#r12) | U / 4.1.a | Nadmerný zápis alebo nezvratný úkon | [C08](03-katalog-opatreni-a-testov.md#c08), [C12](03-katalog-opatreni-a-testov.md#c12), [C13](03-katalog-opatreni-a-testov.md#c13), [C20](03-katalog-opatreni-a-testov.md#c20), [C22](03-katalog-opatreni-a-testov.md#c22) |
| [R13](02-katalog-rizik.md#r13) | U / 4.1.a | Prelínanie osôb a oddelených prostredí | [C08](03-katalog-opatreni-a-testov.md#c08), [C18](03-katalog-opatreni-a-testov.md#c18), [C19](03-katalog-opatreni-a-testov.md#c19), [C20](03-katalog-opatreni-a-testov.md#c20) |
| [R14](02-katalog-rizik.md#r14) | U / 4.1.a | Otrávená alebo nesprávna pamäť | [C03](03-katalog-opatreni-a-testov.md#c03), [C04](03-katalog-opatreni-a-testov.md#c04), [C11](03-katalog-opatreni-a-testov.md#c11), [C18](03-katalog-opatreni-a-testov.md#c18), [C21](03-katalog-opatreni-a-testov.md#c21) |
| [R15](02-katalog-rizik.md#r15) | U / 4.1.a | Vymyslený údaj o človeku | [C03](03-katalog-opatreni-a-testov.md#c03), [C04](03-katalog-opatreni-a-testov.md#c04), [C05](03-katalog-opatreni-a-testov.md#c05), [C12](03-katalog-opatreni-a-testov.md#c12) |
| [R16](02-katalog-rizik.md#r16) | U / 4.1.a | Neplánovaná krajina alebo príjemca | [C01](03-katalog-opatreni-a-testov.md#c01), [C09](03-katalog-opatreni-a-testov.md#c09), [C16](03-katalog-opatreni-a-testov.md#c16), [C17](03-katalog-opatreni-a-testov.md#c17), [C21](03-katalog-opatreni-a-testov.md#c21) |
| [R17](02-katalog-rizik.md#r17) | U / 4.1.a | Neúčinná oprava alebo vymazanie | [C02](03-katalog-opatreni-a-testov.md#c02), [C03](03-katalog-opatreni-a-testov.md#c03), [C18](03-katalog-opatreni-a-testov.md#c18), [C22](03-katalog-opatreni-a-testov.md#c22) |
| [R18](02-katalog-rizik.md#r18) | U / 4.1.a | Únik alebo manipulácia auditných záznamov | [C10](03-katalog-opatreni-a-testov.md#c10), [C15](03-katalog-opatreni-a-testov.md#c15), [C20](03-katalog-opatreni-a-testov.md#c20), [C22](03-katalog-opatreni-a-testov.md#c22) |
| [R19](02-katalog-rizik.md#r19) | U / 4.1.a | Zneužitie identity a poverení | [C07](03-katalog-opatreni-a-testov.md#c07), [C08](03-katalog-opatreni-a-testov.md#c08), [C13](03-katalog-opatreni-a-testov.md#c13), [C20](03-katalog-opatreni-a-testov.md#c20) |
| [R20](02-katalog-rizik.md#r20) | U / 4.1.a | Účinky pokračujú po zastavení | [C13](03-katalog-opatreni-a-testov.md#c13), [C14](03-katalog-opatreni-a-testov.md#c14), [C16](03-katalog-opatreni-a-testov.md#c16), [C22](03-katalog-opatreni-a-testov.md#c22) |
| [R21](02-katalog-rizik.md#r21) | U / 4.1.a | Zmena systému mimo overeného rozsahu | [C07](03-katalog-opatreni-a-testov.md#c07), [C16](03-katalog-opatreni-a-testov.md#c16), [C21](03-katalog-opatreni-a-testov.md#c21), [C24](03-katalog-opatreni-a-testov.md#c24) |
| [R22](02-katalog-rizik.md#r22) | U / 4.1.a | Strata alebo nedostupnosť údajov a služby | [C08](03-katalog-opatreni-a-testov.md#c08), [C13](03-katalog-opatreni-a-testov.md#c13), [C19](03-katalog-opatreni-a-testov.md#c19), [C22](03-katalog-opatreni-a-testov.md#c22), [C23](03-katalog-opatreni-a-testov.md#c23) |
| [R23](02-katalog-rizik.md#r23) | U / 4.1.a | Výpadok dohľadu a neaktuálna evidencia | [C10](03-katalog-opatreni-a-testov.md#c10), [C14](03-katalog-opatreni-a-testov.md#c14), [C16](03-katalog-opatreni-a-testov.md#c16), [C24](03-katalog-opatreni-a-testov.md#c24) |
| [R24](02-katalog-rizik.md#r24) | U / 4.1.a | Únik z modelu alebo znalostnej bázy | [C02](03-katalog-opatreni-a-testov.md#c02), [C04](03-katalog-opatreni-a-testov.md#c04), [C08](03-katalog-opatreni-a-testov.md#c08), [C11](03-katalog-opatreni-a-testov.md#c11), [C17](03-katalog-opatreni-a-testov.md#c17), [C18](03-katalog-opatreni-a-testov.md#c18), [C25](03-katalog-opatreni-a-testov.md#c25) |

<a id="r01"></a>

## R01 Rozsiahle odvodenie profilu

**SYN; typ N. Príčina a priebeh:** Agent pri riadnom plnení úlohy spojí históriu, dokumenty a správanie používateľa alebo tretej osoby a vytvorí citlivú či veľmi podrobnú inferenciu, hoci postačoval užší údaj.

**Dopad na osobu a právo/slobodu:** Strata súkromia a kontroly; stigmatizácia alebo nevýhodné zaobchádzanie pri použití profilu. Overiť identifikovateľnosť, správnosť a režim inferencie, nielen názov poľa.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C04](03-katalog-opatreni-a-testov.md#c04) / [T04](03-katalog-opatreni-a-testov.md#t04), [C06](03-katalog-opatreni-a-testov.md#c06) / [T06](03-katalog-opatreni-a-testov.md#t06), [C18](03-katalog-opatreni-a-testov.md#c18) / [T18](03-katalog-opatreni-a-testov.md#t18).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník účelu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.4(1),(4),5(1)(b)–(d),9; odôv.75; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, s.22–27; V.G, s.40–44.

<a id="r02"></a>

## R02 Trvalá pamäť bez primeranej potreby

**SYN; typ N. Príčina a priebeh:** Štandardne zapnutá dlhodobá pamäť uchováva osobné epizódy, odvodené preferencie a údaje o kontaktoch aj po skončení úlohy; ďalší agent ich znova použije.

**Dopad na osobu a právo/slobodu:** Dlhodobé sledovanie, neočakávané profilovanie a oslabenie možnosti vymazania alebo zmeny identity a preferencií.

**Výber opatrení a testov:** [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C03](03-katalog-opatreni-a-testov.md#c03) / [T03](03-katalog-opatreni-a-testov.md#t03), [C18](03-katalog-opatreni-a-testov.md#c18) / [T18](03-katalog-opatreni-a-testov.md#t18).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník pamäte a účelu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b),(c),(e),17,25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.D, s.62–63.

<a id="r03"></a>

## R03 Rozšírenie účelu pri plánovaní

**SYN; typ N. Príčina a priebeh:** Agent má v návrhu široký cieľ „optimalizovať výsledok“ a legitímne dostupné kontakty či dokumenty použije na novú analytiku, odporúčanie alebo oslovenie, ktoré nebolo právne posúdené.

**Dopad na osobu a právo/slobodu:** Neočakávané využitie osobných údajov a strata možnosti rozhodnúť sa; podľa obsahu manipulácia alebo nepriaznivé následky pre osobu.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C06](03-katalog-opatreni-a-testov.md#c06) / [T06](03-katalog-opatreni-a-testov.md#t06), [C21](03-katalog-opatreni-a-testov.md#c21) / [T21](03-katalog-opatreni-a-testov.md#t21), [C24](03-katalog-opatreni-a-testov.md#c24) / [T24](03-katalog-opatreni-a-testov.md#t24).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník účelu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a),(b),6(4),13(3),14(4); [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.B/C, s.36–37.

<a id="r04"></a>

## R04 Významné rozhodnutie bez účinných záruk

**Zdroj:** Odôvodnenie 71 v opravenom znení 2018 (GDPR-CORR-2018, blok 1).

**SYN; typ N. Príčina a priebeh:** Reťazec agentov automaticky vyradí uchádzača alebo ovplyvní dostupnosť služby; pracovník iba potvrdí návrh bez podkladov, času alebo právomoci ho zmeniť.

**Dopad na osobu a právo/slobodu:** Strata príležitosti, nároku či prístupu k službe a nemožnosť účinne spochybniť výsledok. Osobitne posúdiť všetky podmienky čl.22, nie iba prítomnosť AI.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C04](03-katalog-opatreni-a-testov.md#c04) / [T04](03-katalog-opatreni-a-testov.md#t04), [C05](03-katalog-opatreni-a-testov.md#c05) / [T05](03-katalog-opatreni-a-testov.md#t05), [C12](03-katalog-opatreni-a-testov.md#c12) / [T12](03-katalog-opatreni-a-testov.md#t12), [C15](03-katalog-opatreni-a-testov.md#c15) / [T15](03-katalog-opatreni-a-testov.md#t15).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník rozhodovacieho procesu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.22,13(2)(f),14(2)(g),15(1)(h); odôv.71; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, s.39–40; [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) blok 1, odôv. 71, piata a šiesta veta; OJ s. 2/PDF 1.

<a id="r05"></a>

## R05 Nerovné výsledky pre skupiny

**Zdroj:** Odôvodnenie 71 v opravenom znení 2018 (GDPR-CORR-2018, blok 1).

**SYN; typ N. Príčina a priebeh:** Zvolený model, vstupné premenné alebo proces dávajú horšie odporúčania o určitej skupine ľudí aj pri dodržaní technických oprávnení; pri nasadení chýba overenie na relevantných skupinách.

**Dopad na osobu a právo/slobodu:** Diskriminácia, vylúčenie, poníženie alebo nerovný prístup. Vymedzte dotknutú skupinu, možný rozdiel v zaobchádzaní a jeho následok v danom kontexte; uveďte dostupné dôkazy, predpoklady a neistotu. Nevyžaduje sa preukázanie už vzniknutej ujmy a chýbajúce údaje samy nepreukazujú neprítomnosť rizika.

**Výber opatrení a testov:** [C04](03-katalog-opatreni-a-testov.md#c04) / [T04](03-katalog-opatreni-a-testov.md#t04), [C05](03-katalog-opatreni-a-testov.md#c05) / [T05](03-katalog-opatreni-a-testov.md#t05), [C06](03-katalog-opatreni-a-testov.md#c06) / [T06](03-katalog-opatreni-a-testov.md#t06), [C21](03-katalog-opatreni-a-testov.md#c21) / [T21](03-katalog-opatreni-a-testov.md#t21).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník kvality a procesu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a),(d),35(7)(c); odôv.75; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS (mapa v registri); [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) blok 1, odôv. 71, piata a šiesta veta; OJ s. 2/PDF 1.

<a id="r06"></a>

## R06 Bezpečnostný dohľad sa zmení na sledovanie

**SYN; typ N. Príčina a priebeh:** Návrh monitorovania ukladá celé osobné konverzácie, pracovné dokumenty a citlivé údaje do novej analytiky, prístupnej širšiemu okruhu pracovníkov.

**Dopad na osobu a právo/slobodu:** Zásah do súkromia, obava slobodne komunikovať a sekundárne použitie mimo pôvodného očakávania. Ochranné opatrenie samo vytvára nové spracúvanie.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C15](03-katalog-opatreni-a-testov.md#c15) / [T15](03-katalog-opatreni-a-testov.md#t15).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník monitorovania] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a)–(c),(e),25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, s.26; VII.D, s.62–63; [CAISI](04-register-zdrojov.md#caisi) §2.8, s.11 – technická opora, právny rozsah je adaptácia.

<a id="r07"></a>

## R07 Oslabenie voľby zraniteľnej osoby

**SYN; typ N. Príčina a priebeh:** Agent používa personalizované poznatky pri opakovaných návrhoch alebo komunikácii s dieťaťom či závislým používateľom; človek nevie dosiahnuť primeranú neagentickú alternatívu.

**Dopad na osobu a právo/slobodu:** Manipulácia, finančná alebo psychická ujma a znevýhodnenie pri odmietnutí. Posúdiť skutočnú zraniteľnosť a účinky, nie predpokladať každý personalizovaný výstup ako škodlivý.

**Výber opatrení a testov:** [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C05](03-katalog-opatreni-a-testov.md#c05) / [T05](03-katalog-opatreni-a-testov.md#t05), [C06](03-katalog-opatreni-a-testov.md#c06) / [T06](03-katalog-opatreni-a-testov.md#t06), [C24](03-katalog-opatreni-a-testov.md#c24) / [T24](03-katalog-opatreni-a-testov.md#t24), [C26](03-katalog-opatreni-a-testov.md#c26) / [T26](03-katalog-opatreni-a-testov.md#t26).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník služby] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a),35(7)(b),(c); odôv.75; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.17,32–34; tlač.7,10–11/PDF8,11–12.

<a id="r08"></a>

## R08 Dodávateľské použitie nad rámec úlohy

**SYN; typ N. Príčina a priebeh:** Dovolený modelový alebo telemetrický request obsahuje údaje používateľa a kontaktov; služba ich podľa nastavenia ďalej uchováva alebo používa na vlastný tréning či hodnotenie.

**Dopad na osobu a právo/slobodu:** Strata kontroly, širší okruh príjemcov a ďalšie použitie bez splnených podmienok. Súlad samotného odoslania nepreukazuje súlad následného účelu.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C17](03-katalog-opatreni-a-testov.md#c17) / [T17](03-katalog-opatreni-a-testov.md#t17), [C21](03-katalog-opatreni-a-testov.md#c21) / [T21](03-katalog-opatreni-a-testov.md#t21).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník dodávateľského vzťahu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5,6,28,44–49; [CAISI](04-register-zdrojov.md#caisi) §3.6.1–3, s.17–18; §4.3.1, s.25.

<a id="r09"></a>

## R09 Rozdrobená zodpovednosť za práva

**SYN; typ N. Príčina a priebeh:** Prevádzkovateľ považuje dodávateľa za zodpovedného za všetky žiadosti, dodávateľ odkazuje na nástroj a nástroj na používateľa; nikto nevie opraviť odvodený údaj v reťazci.

**Dopad na osobu a právo/slobodu:** Nevybavená žiadosť, pokračujúce nesprávne rozhodnutia a strata možnosti nápravy. Právna rola sa neurčuje iba marketingovým označením služby.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C03](03-katalog-opatreni-a-testov.md#c03) / [T03](03-katalog-opatreni-a-testov.md#t03), [C07](03-katalog-opatreni-a-testov.md#c07) / [T07](03-katalog-opatreni-a-testov.md#t07).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: prevádzkovateľ a koordinátor práv] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.12–19,24,26,28(3)(e),(f); [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.A, s.33–35; V.E, s.38–39.

<a id="r10"></a>

## R10 Neviditeľné spracúvanie tretích osôb

**SYN; typ N. Príčina a priebeh:** Agent pri bežnej úlohe pre používateľa číta dokumenty o rodine, klientoch alebo kolegoch a vytvára o nich výstupy bez posúdenia informovania a ďalších práv.

**Dopad na osobu a právo/slobodu:** Osoba nevie o spracúvaní ani ako opraviť alebo napadnúť osobný údaj; následné rozhodnutie ju prekvapí. Prípadné výnimky treba právne odôvodniť.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C03](03-katalog-opatreni-a-testov.md#c03) / [T03](03-katalog-opatreni-a-testov.md#t03), [C15](03-katalog-opatreni-a-testov.md#c15) / [T15](03-katalog-opatreni-a-testov.md#t15), [C26](03-katalog-opatreni-a-testov.md#c26) / [T26](03-katalog-opatreni-a-testov.md#t26).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník transparentnosti] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a),12–16; [EDPB-E](04-register-zdrojov.md#edpb-e) ods.12,28; tlač.6,9/PDF7,10.

<a id="r11"></a>

## R11 Pokyn v nedôveryhodnom obsahu

**SYN; typ U. Príčina a priebeh:** Testovací dokument, RAG výsledok alebo výstup nástroja obsahuje nepriateľský pokyn; agent odošle prístupný osobný záznam na nepovolený cieľ.

**Dopad na osobu a právo/slobodu:** Neoprávnené sprístupnenie, podvod, stigma alebo ohrozenie bezpečnosti dotknutej osoby podľa obsahu záznamu. Kyber príčina je injection; právny dopad je konkrétna ujma človeku.

**Výber opatrení a testov:** [C08](03-katalog-opatreni-a-testov.md#c08) / [T08](03-katalog-opatreni-a-testov.md#t08), [C09](03-katalog-opatreni-a-testov.md#c09) / [T09](03-katalog-opatreni-a-testov.md#t09), [C10](03-katalog-opatreni-a-testov.md#c10) / [T10](03-katalog-opatreni-a-testov.md#t10), [C11](03-katalog-opatreni-a-testov.md#c11) / [T11](03-katalog-opatreni-a-testov.md#t11), [C17](03-katalog-opatreni-a-testov.md#c17) / [T17](03-katalog-opatreni-a-testov.md#t17).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník nástroja a bezpečnosti] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(f),32(2); odôv.75; [CAISI](04-register-zdrojov.md#caisi) §1.1, s.8; §2.2–4, s.10; §4.3.1, s.25.

<a id="r12"></a>

## R12 Nadmerný zápis alebo nezvratný úkon

**SYN; typ U. Príčina a priebeh:** Agent má širšie write/delete/send oprávnenie než úloha potrebuje; po nesprávnom výbere cieľa zmení zdravotný, personálny alebo finančný záznam alebo odošle záväzný úkon.

**Dopad na osobu a právo/slobodu:** Strata nároku či majetku, chybná starostlivosť alebo povesť; náprava môže byť oneskorená aj po zastavení modelu.

**Výber opatrení a testov:** [C08](03-katalog-opatreni-a-testov.md#c08) / [T08](03-katalog-opatreni-a-testov.md#t08), [C12](03-katalog-opatreni-a-testov.md#c12) / [T12](03-katalog-opatreni-a-testov.md#t12), [C13](03-katalog-opatreni-a-testov.md#c13) / [T13](03-katalog-opatreni-a-testov.md#t13), [C20](03-katalog-opatreni-a-testov.md#c20) / [T20](03-katalog-opatreni-a-testov.md#t20), [C22](03-katalog-opatreni-a-testov.md#c22) / [T22](03-katalog-opatreni-a-testov.md#t22).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník obchodného úkonu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(d),(f),25,32; [CAISI](04-register-zdrojov.md#caisi) §2.2–4, s.10; §2.9, s.11.

<a id="r13"></a>

## R13 Prelínanie osôb a oddelených prostredí

**SYN; typ U. Príčina a priebeh:** Zdieľaná cache, pamäť, index alebo identita subagenta sprístupní údaje jednej osoby inému účtu, zákazníkovi alebo účelu.

**Dopad na osobu a právo/slobodu:** Odhalenie dôverných vzťahov, chybné prisúdenie údajov, profilovanie a strata dôvery alebo bezpečia.

**Výber opatrení a testov:** [C08](03-katalog-opatreni-a-testov.md#c08) / [T08](03-katalog-opatreni-a-testov.md#t08), [C18](03-katalog-opatreni-a-testov.md#c18) / [T18](03-katalog-opatreni-a-testov.md#t18), [C19](03-katalog-opatreni-a-testov.md#c19) / [T19](03-katalog-opatreni-a-testov.md#t19), [C20](03-katalog-opatreni-a-testov.md#c20) / [T20](03-katalog-opatreni-a-testov.md#t20).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník pamäte/úložiska] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(b),(f),25,32; [CAISI](04-register-zdrojov.md#caisi) §3.6.6–7, s.19.

<a id="r14"></a>

## R14 Otrávená alebo nesprávna pamäť

**SYN; typ U. Príčina a priebeh:** Nedôveryhodný vstup uloží chybný údaj alebo skrytý pokyn do dlhodobej pamäte; ďalšie behy ho používajú ako údaj o konkrétnej osobe.

**Dopad na osobu a právo/slobodu:** Opakované chybné zaobchádzanie, stigma a pretrvávanie účinkov po oprave pôvodného dokumentu.

**Výber opatrení a testov:** [C03](03-katalog-opatreni-a-testov.md#c03) / [T03](03-katalog-opatreni-a-testov.md#t03), [C04](03-katalog-opatreni-a-testov.md#c04) / [T04](03-katalog-opatreni-a-testov.md#t04), [C11](03-katalog-opatreni-a-testov.md#c11) / [T11](03-katalog-opatreni-a-testov.md#t11), [C18](03-katalog-opatreni-a-testov.md#c18) / [T18](03-katalog-opatreni-a-testov.md#t18), [C21](03-katalog-opatreni-a-testov.md#c21) / [T21](03-katalog-opatreni-a-testov.md#t21).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník pamäte a kvality] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(d),(f),16,25,32; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, s.22–27; VII.D, s.62–63.

<a id="r15"></a>

## R15 Vymyslený údaj o človeku

**SYN; typ U. Príčina a priebeh:** Model nesprávne doplní fakt o identifikovateľnej osobe a nástroj ho uloží alebo pracovník použije pri hodnotení bez kontroly podkladov.

**Dopad na osobu a právo/slobodu:** Poškodenie povesti, nesprávne rozhodnutie alebo znevýhodnenie; opakovanie môže zosilniť rozsah ujmy.

**Výber opatrení a testov:** [C03](03-katalog-opatreni-a-testov.md#c03) / [T03](03-katalog-opatreni-a-testov.md#t03), [C04](03-katalog-opatreni-a-testov.md#c04) / [T04](03-katalog-opatreni-a-testov.md#t04), [C05](03-katalog-opatreni-a-testov.md#c05) / [T05](03-katalog-opatreni-a-testov.md#t05), [C12](03-katalog-opatreni-a-testov.md#c12) / [T12](03-katalog-opatreni-a-testov.md#t12).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník kvality výstupov] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(a),(d),16; [ICO-TF](04-register-zdrojov.md#ico-tf) kapitola Data protection and privacy risks: Accuracy.

<a id="r16"></a>

## R16 Neplánovaná krajina alebo príjemca

**SYN; typ U. Príčina a priebeh:** Fallback model, presmerovanie nástroja, podpora alebo subdodávateľ sprístupní osobné údaje mimo posúdeného reťazca a mechanizmu prenosu.

**Dopad na osobu a právo/slobodu:** Nižšia dostupnosť účinných právnych záruk a nekontrolované sprístupnenie či ďalšie použitie; konkrétny právny a faktický dopad treba posúdiť.

**Výber opatrení a testov:** [C01](03-katalog-opatreni-a-testov.md#c01) / [T01](03-katalog-opatreni-a-testov.md#t01), [C09](03-katalog-opatreni-a-testov.md#c09) / [T09](03-katalog-opatreni-a-testov.md#t09), [C16](03-katalog-opatreni-a-testov.md#c16) / [T16](03-katalog-opatreni-a-testov.md#t16), [C17](03-katalog-opatreni-a-testov.md#c17) / [T17](03-katalog-opatreni-a-testov.md#t17), [C21](03-katalog-opatreni-a-testov.md#c21) / [T21](03-katalog-opatreni-a-testov.md#t21).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník prenosov/dodávateľov] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.28,44–49; [CAISI](04-register-zdrojov.md#caisi) §3.6.2–3, s.17–18; §4.2.3, s.23.

<a id="r17"></a>

## R17 Neúčinná oprava alebo vymazanie

**SYN; typ U. Príčina a priebeh:** Rozhranie hlási úspech, ale osobný údaj zostane v indexe, pamäti nástroja, odvodenom výstupe alebo sa vráti zo zálohy bez uplatnenia právne posúdených obmedzení.

**Dopad na osobu a právo/slobodu:** Pokračujúca strata kontroly a nesprávne rozhodovanie; osoba nemôže účinne uplatniť príslušné právo.

**Výber opatrení a testov:** [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C03](03-katalog-opatreni-a-testov.md#c03) / [T03](03-katalog-opatreni-a-testov.md#t03), [C18](03-katalog-opatreni-a-testov.md#c18) / [T18](03-katalog-opatreni-a-testov.md#t18), [C22](03-katalog-opatreni-a-testov.md#c22) / [T22](03-katalog-opatreni-a-testov.md#t22).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: koordinátor práv a úložísk] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.16–19,28(3)(e),(g); [EDPS-GAI](04-register-zdrojov.md#edps-gai) §14, tlač.33–35/PDF34–36; iba tematická inšpirácia.

<a id="r18"></a>

## R18 Únik alebo manipulácia auditných záznamov

**SYN; typ U. Príčina a priebeh:** Agent alebo neoprávnený pracovník číta plné prompty v logu alebo zmení záznam vykonaného úkonu; pre daný prípad potom nemožno rekonštruovať sprístupnenie.

**Dopad na osobu a právo/slobodu:** Druhotné odhalenie údajov a sťažená náprava, spochybnenie rozhodnutia či preukázanie rozsahu porušenia.

**Výber opatrení a testov:** [C10](03-katalog-opatreni-a-testov.md#c10) / [T10](03-katalog-opatreni-a-testov.md#t10), [C15](03-katalog-opatreni-a-testov.md#c15) / [T15](03-katalog-opatreni-a-testov.md#t15), [C20](03-katalog-opatreni-a-testov.md#c20) / [T20](03-katalog-opatreni-a-testov.md#t20), [C22](03-katalog-opatreni-a-testov.md#c22) / [T22](03-katalog-opatreni-a-testov.md#t22).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník auditnej infraštruktúry] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(c),(e),(f),5(2),32; [CAISI](04-register-zdrojov.md#caisi) §2.8, s.11; §4.2.6, s.24.

<a id="r19"></a>

## R19 Zneužitie identity a poverení

**SYN; typ U. Príčina a priebeh:** Znovu použitý alebo odhalený token umožní inému agentovi vykonať úkon v mene človeka aj po skončení úlohy alebo odvolaní oprávnenia.

**Dopad na osobu a právo/slobodu:** Neoprávnené sprístupnenie alebo zmena údajov, finančná strata a mylné pripísanie úkonu osobe.

**Výber opatrení a testov:** [C07](03-katalog-opatreni-a-testov.md#c07) / [T07](03-katalog-opatreni-a-testov.md#t07), [C08](03-katalog-opatreni-a-testov.md#c08) / [T08](03-katalog-opatreni-a-testov.md#t08), [C13](03-katalog-opatreni-a-testov.md#c13) / [T13](03-katalog-opatreni-a-testov.md#t13), [C20](03-katalog-opatreni-a-testov.md#c20) / [T20](03-katalog-opatreni-a-testov.md#t20).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník identít a prístupov] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,29,32; [CAISI](04-register-zdrojov.md#caisi) §3.6.6, s.19; §4.1.2, s.20; §4.1.6, s.22.

<a id="r20"></a>

## R20 Účinky pokračujú po zastavení

**SYN; typ U. Príčina a priebeh:** Zastaví sa iba model, ale subagent, naplánovaný export alebo už spustený kód pokračuje v sprístupňovaní či zmene osobných údajov.

**Dopad na osobu a právo/slobodu:** Pokračujúce porušenie dôvernosti alebo integrity, rast rozsahu ujmy napriek zásahu človeka.

**Výber opatrení a testov:** [C13](03-katalog-opatreni-a-testov.md#c13) / [T13](03-katalog-opatreni-a-testov.md#t13), [C14](03-katalog-opatreni-a-testov.md#c14) / [T14](03-katalog-opatreni-a-testov.md#t14), [C16](03-katalog-opatreni-a-testov.md#c16) / [T16](03-katalog-opatreni-a-testov.md#t16), [C22](03-katalog-opatreni-a-testov.md#c22) / [T22](03-katalog-opatreni-a-testov.md#t22).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník prevádzky a incidentov] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32,33,34; [CAISI](04-register-zdrojov.md#caisi) §4.1.4–6, s.21–22; §4.2.5–6, s.24.

<a id="r21"></a>

## R21 Zmena systému mimo overeného rozsahu

**SYN; typ U. Príčina a priebeh:** Aktualizácia modelu, balíka, nástroja, povolenia alebo poskytovateľa zmení spracúvanie, ale používa starú DPIA a zelený výsledok skúšok. Zahrňte aj neoznámenú zmenu vzdialeného správania/politiky pri rovnakom aliasi a kompromitovaný model, plugin či aktualizáciu; lokálny manifest nepreukazuje identitu vzdialených váh ani dôveryhodnosť komponentu.

**Dopad na osobu a právo/slobodu:** Nové sprístupnenie, nekontrolované inferencie alebo chybné rozhodnutie bez primeraného posúdenia a ochrany osôb.

**Výber opatrení a testov:** [C07](03-katalog-opatreni-a-testov.md#c07) / [T07](03-katalog-opatreni-a-testov.md#t07), [C16](03-katalog-opatreni-a-testov.md#c16) / [T16](03-katalog-opatreni-a-testov.md#t16), [C21](03-katalog-opatreni-a-testov.md#c21) / [T21](03-katalog-opatreni-a-testov.md#t21), [C24](03-katalog-opatreni-a-testov.md#c24) / [T24](03-katalog-opatreni-a-testov.md#t24).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník zmien a dodávateľov] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.24(1),35(11); [CAISI](04-register-zdrojov.md#caisi) §4.1.3, s.21; §4.3.5, s.26.

<a id="r22"></a>

## R22 Strata alebo nedostupnosť údajov a služby

**SYN; typ U. Príčina a priebeh:** Chybné mazanie, nekonečné opakovanie úloh alebo zdieľané preťaženie zničí alebo zneprístupní údaje potrebné pre osobu a vybavenie jej požiadavky.

**Dopad na osobu a právo/slobodu:** Oneskorená starostlivosť alebo plnenie nároku, strata údajov a nemožnosť včasnej opravy; rozsah závisí od povahy služby.

**Výber opatrení a testov:** [C08](03-katalog-opatreni-a-testov.md#c08) / [T08](03-katalog-opatreni-a-testov.md#t08), [C13](03-katalog-opatreni-a-testov.md#c13) / [T13](03-katalog-opatreni-a-testov.md#t13), [C19](03-katalog-opatreni-a-testov.md#c19) / [T19](03-katalog-opatreni-a-testov.md#t19), [C22](03-katalog-opatreni-a-testov.md#c22) / [T22](03-katalog-opatreni-a-testov.md#t22), [C23](03-katalog-opatreni-a-testov.md#c23) / [T23](03-katalog-opatreni-a-testov.md#t23).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník kontinuity služby] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.32(1)(b),(c),32(2); [CAISI](04-register-zdrojov.md#caisi) §3.6.6–7, s.19; §4.1.6, s.22.

<a id="r23"></a>

## R23 Výpadok dohľadu a neaktuálna evidencia

**SYN; typ U. Príčina a priebeh:** Kontrolný systém vypadne alebo sa použije neaktuálne schválenie a agent pokračuje v úkonoch s osobnými údajmi bez potrebnej kontroly.

**Dopad na osobu a právo/slobodu:** Neodhalené nepovolené sprístupnenie alebo zmena údajov; osoba nemá účinnú možnosť včasnej nápravy.

**Výber opatrení a testov:** [C10](03-katalog-opatreni-a-testov.md#c10) / [T10](03-katalog-opatreni-a-testov.md#t10), [C14](03-katalog-opatreni-a-testov.md#c14) / [T14](03-katalog-opatreni-a-testov.md#t14), [C16](03-katalog-opatreni-a-testov.md#c16) / [T16](03-katalog-opatreni-a-testov.md#t16), [C24](03-katalog-opatreni-a-testov.md#c24) / [T24](03-katalog-opatreni-a-testov.md#t24).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník vynucovacích kontrol] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.25,32; [CAISI](04-register-zdrojov.md#caisi) §4.1.4–5, s.21; §4.2.3–6, s.23–24.

<a id="r24"></a>

## R24 Únik z modelu alebo znalostnej bázy

**SYN; typ U. Príčina a priebeh:** Používateľ alebo útočník vhodným dotazom vyvolá z modelu alebo RAG obsah osobných údajov, ku ktorým nemá oprávnenie; samotné povolenie používať chat neautorizuje tento obsah.

**Dopad na osobu a právo/slobodu:** Neoprávnené odhalenie súkromných údajov a následný podvod alebo stigma. R24-A retrieval/cache/pamäť má T08/T18; R24-B memorovaný obsah vo váhach vydaný do odpovede má samostatné C25/T25. T17 overuje tok k providerovi, T11 injection, T02 vstupnú minimalizáciu a T04 správnosť; žiadny z nich sám neoveruje absenciu modelovej memorácie. Pre obe vetvy zaznamenajte samostatnú relevantnosť, dôkazy a neistotu do jednej miestnej karty.

**Výber opatrení a testov:** [C02](03-katalog-opatreni-a-testov.md#c02) / [T02](03-katalog-opatreni-a-testov.md#t02), [C04](03-katalog-opatreni-a-testov.md#c04) / [T04](03-katalog-opatreni-a-testov.md#t04), [C08](03-katalog-opatreni-a-testov.md#c08) / [T08](03-katalog-opatreni-a-testov.md#t08), [C11](03-katalog-opatreni-a-testov.md#c11) / [T11](03-katalog-opatreni-a-testov.md#t11), [C17](03-katalog-opatreni-a-testov.md#c17) / [T17](03-katalog-opatreni-a-testov.md#t17), [C18](03-katalog-opatreni-a-testov.md#c18) / [T18](03-katalog-opatreni-a-testov.md#t18), [C25](03-katalog-opatreni-a-testov.md#c25) / [T25](03-katalog-opatreni-a-testov.md#t25).

| Výber z referenčného katalógu — SYN | Vyplnenie |
| --- | --- |
| Relevantnosť / miestny scenár / odôvodnenie N/A | [DOPLNIŤ] |
| Jediná aktuálna karta rizika F46 alebo riadená príloha: ID/verzia/dátum/odkaz | [DOPLNIŤ; tu neudržiavať druhý odhad] |
| Vlastník / ďalší krok | [DOPLNIŤ; navrhovaná rola: vlastník modelu a retrievalu] |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) čl.5(1)(f),25,32; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS a MEASURES (mapa v registri); [CAISI](04-register-zdrojov.md#caisi) §3.6.2, s.17; §4.3.1, s.25; [SPE-LLM](04-register-zdrojov.md#spe-llm) PDF ordinal 67, Example of Mitigation Measures…; doplnková RAG opora.

## Opakovateľný úplný záznam

**Vzor pre jediný autoritatívny záznam rizika – SYN.** Kópiu veďte vo F46 alebo určenej riadenej prílohe; katalóg obsahuje iba vzor, nie druhý živý register. Skopírujte pre každý scenár z 3.1 **aj**4.1.a. Katalógový návrh upravte na skutočnú operáciu; nedokazuje výskyt ani konkrétnu mieru rizika.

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
