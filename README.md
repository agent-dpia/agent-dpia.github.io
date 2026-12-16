# AgentDPIA

**Sprievodca prípravou DPIA pre AI agentov podľa GDPR.**

Lokálna webová aplikácia na prípravu DPIA podľa GDPR. Pomáha opísať spracúvanie, posúdiť právne podmienky a riziká pre ľudí a zdokumentovať opatrenia, dôkazy a rozhodnutie prevádzkovateľa. Každá DPIA začína prázdna; vysvetlenia a možnosti odpovedí sú voliteľné.

## Vaše údaje zostávajú u vás

Vaše DPIA a vložené údaje sa ukladajú iba v prehliadači používateľa. Aplikácia ich neodosiela autorovi ani na server; nemá backend, účty, analytiku ani vzdialenú AI. Autor k nim cez aplikáciu nemá prístup a nezískava k nim žiadne práva. Svoju DPIA môžete používať, upravovať, archivovať a odovzdávať klientom bez uvádzania autora aplikácie.

Úložisko prehliadača nie je šifrovaný trezor a prehliadač ho môže odstrániť. Pravidelne vytvárajte JSON zálohy. Register EVID ukladá iba metadata a textové odkazy, nie obsah dôkazových príloh. Prílohy uchovávajte a zálohujte samostatne. Hosting môže zaznamenať IP návštevy a požiadavky na verejné súbory; vyplnený obsah DPIA sa do nich nevkladá.

## Spustenie na GitHub Pages

1. Do koreňa svojho repozitára nahrajte **obsah tohto priečinka**, vrátane `.nojekyll` a `.gitignore`. Nenahrávajte iba ZIP ani súkromné exporty DPIA.
2. V **Settings → Pages → Build and deployment** vyberte **Deploy from a branch → main / (root)**.
3. Otvorte oznámenú HTTPS adresu. Relatívne cesty podporujú koreňový web aj projektový web `/repo/`; nie je potrebný build.
4. Počkajte na **Pripravené offline**. Potom možno aplikáciu, metodické dokumenty a licencie používať bez siete. Odkazy na originálne publikácie vydavateľov potrebujú sieť.

Pri aktualizácii používajte rovnakú adresu a cestu repozitára. Úložisko je viazané na adresu; pri presune najprv exportujte JSON a na novej adrese ho importujte. Projekty na rovnakom `MENO.github.io` zdieľajú origin; názvy databáz nie sú bezpečnostnou izoláciou od iných aplikácií rovnakého originu. Pre citlivé použitie dôverujte celému originu.

Lokálne spustenie:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Otvorte `http://127.0.0.1:8080/`. Otvorenie `index.html` cez `file://` neposkytuje spoľahlivý modulový/offline režim. Inštalácia na plochu závisí od prehliadača; aplikácia funguje aj v bežnej karte.

## Používanie

- Vytvárajte a spravujte viac DPIA. Vyberajte pomôcky, kombinujte ich a dopĺňajte vlastný text.
- Prejdite otázky F01–F57, relevantné firemné karty, riziká, opatrenia, skúšky a dôkazy. Žiadne právne výsledky ani úspešné testy nie sú vopred vybrané.
- Oddeľte plánované opatrenie, jeho zavedenie a overenú účinnosť. Kontrola podkladov upozorní na prázdne alebo neúplné záznamy; neposudzuje pravdivosť odpovedí ani zákonnosť nasadenia.
- **JSON** slúži na zálohu a obnovu. Import najprv overí celý súbor a vytvorí nové kópie; existujúce DPIA neprepíše. **Markdown a tlač/PDF** sú dokumenty na čítanie a odbornú kontrolu.
- Pri chybe uloženia zostáva návrh v pamäti otvorenej karty a možno ho exportovať. Kartu pred exportom nezatvárajte. Súbežné karty nesmú potichu prepísať tú istú revíziu.
- Limit štandardného JSON je 20 MiB; väčšia spoločná záloha sa ponúkne v samostatne obnoviteľných častiach. Zotavovací raw export zachová nekompatibilné alebo nadlimitné údaje, ale nie je štandardným importovateľným JSON.

## Metodika a zdroje

[Podklady](podklady/dpia-agenticka-ai/00-sprievodca.md) obsahujú šablónu v 45 sekciách EDPB, 57 otázok, 9 firemných kariet, 24 rizikových hypotéz, 26 návrhov opatrení a testov, rozhodovacie podmienky, register zdrojov, crosswalk a inventár EDPB. `SYN` označuje vlastnú adaptáciu. Zdrojový stav je **2.12.2026**; EDPB template a explainer v1.0 sú podľa tohto stavu konzultačné podklady. Pred konkrétnym použitím overte aktuálne právo a miestne podmienky.

Aplikácia pomáha vypracovať DPIA pre konkrétne nasadenie. Výsledné posúdenie treba odborne skontrolovať. Použiteľné právne predpisy a skutočnosti majú prednosť; vyplnenie formulára nepovoľuje začať spracúvanie. Pri splnení čl. 36 GDPR sa postupuje pred spracúvaním podľa tohto článku.

## Licencie

**Tomáš Mičo**. Vlastný kód je pod [MIT](LICENSE), vlastné texty šablóny a metodiky pod [CC BY 4.0 s povolením pre vypracované DPIA](LICENSE-CONTENT.md). Prevzaté zdroje a knižnica Marked majú [vlastné podmienky](THIRD-PARTY-NOTICES.md). Stručný prehľad je na [stránke licencií](licencia.html).

## Úpravy a overenie kódu

Aplikácia nevyžaduje inštaláciu balíkov ani zostavovanie. `assets/` obsahuje čitateľné moduly a štýly, `data/` schému a pomôcky, `podklady/` metodické dokumenty, `scripts/` ich deterministické spracovanie a `tests/` testy. Marked je pribalený lokálne vrátane jeho licencie.

```sh
python3 scripts/generate_schema.py
python3 scripts/verify_sources.py
python3 scripts/update_cache.py
node tests/all.test.mjs
```

Po každej zmene súborov aktualizujte offline manifest. Zmeny otázok, volieb a ich významu vyžadujú posúdenie dátovej kompatibility; kontrolu zdrojovej identity neodstraňujte. Browser testy vyžadujú Python Playwright a Chromium:

```sh
DPIA_BASE_URL=http://127.0.0.1:8080/ python3 tests/run_browser_tests.py
```

`DPIA_CHROMIUM` môže určiť cestu k prehliadaču; `DPIA_TEST_OUTPUT` musí smerovať mimo verejného projektu. Súkromné JSON/Markdown exporty, profily prehliadača a testovacie dáta do verejného repozitára nepatria.
