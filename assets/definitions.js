import {phrase, bindLabels} from './i18n.js';
// Interface metadata and source prompts are never prefilled answers.
export let answerStates;
bindLabels(() => {
  answerStates = {
    '': phrase('Neposúdené'),
    working: phrase('Rozpracované'),
    answered: phrase('Zaznamenané'),
    na: phrase('N/A s odôvodnením')
  };
});
export let yesNo;
bindLabels(() => {
  yesNo = {
    '': phrase('Neposúdené'),
    yes: phrase('Áno'),
    no: phrase('Nie'),
    uncertain: phrase('Neisté')
  };
});
export let riskFields;
bindLabels(() => {
  riskFields = {
    code: phrase('Miestne označenie / verzia / dátum'),
    title: phrase('Názov miestneho scenára'),
    type: phrase('Typ N / U'),
    scope: phrase('Operácia, variant, osoby, údaje, účel a tok'),
    phase: phrase('Fáza'),
    configuration: phrase('Konfigurácia / verzia'),
    cause: phrase('Príčina, návrhová operácia alebo udalosť a priebeh'),
    harm: phrase('Možná ujma osoby a dotknuté právo alebo sloboda'),
    method: phrase('Prijatá metóda / verzia'),
    horizon: phrase('Spoločný časový horizont'),
    assumptions: phrase('Dôkazy, predpoklady a neistoty'),
    baseline: phrase('Počiatočná baseline / verzia'),
    initialControls: phrase('Počiatočné plánované opatrenia a väzby C'),
    critical: phrase('Kritickosť opatrení a dôvod'),
    initialState: phrase('Skutočný stav zavedenia baseline'),
    validation: phrase('Samostatné overenie baseline / T / limity'),
    inherentSeverity: phrase('Inherentná závažnosť'),
    inherentLikelihood: phrase('Inherentná pravdepodobnosť'),
    inherentLevel: phrase('Inherentný odhad úrovne'),
    inherentReason: phrase('Dôvody inherentného odhadu a kontextové faktory'),
    additionalControls: phrase('Dodatočné opatrenia a mechanizmus zníženia / C'),
    sideEffects: phrase('Vedľajšie privacy dopady opatrení'),
    deadline: phrase('Vlastník realizácie a termín'),
    residualSeverity: phrase('Reziduálna závažnosť'),
    residualLikelihood: phrase('Reziduálna pravdepodobnosť'),
    residualLevel: phrase('Reziduálny odhad úrovne'),
    residualBasis: phrase('Druh reziduálneho odhadu'),
    residualScope: phrase('Rozsah zavedenia a validácie / T / nevykonané vetvy'),
    residualReason: phrase('Dôvody, neistoty a limity reziduálneho záveru'),
    legalHigh: phrase('Samostatne: právne vysoké zvyšné riziko'),
    legalHighReason: phrase('Odôvodnenie F56 / G04 a ďalší krok'),
    evidence: phrase('EVID a dôkazové triedy'),
    refs: phrase('Väzby F / R / C / T / G / zdroje'),
    owner: phrase('Vlastník rizika'),
    authority: phrase('Oprávnená rozhodujúca osoba'),
    decision: phrase('Rozhodnutie a dôvody'),
    dpo: phrase('Reakcia na radu DPO'),
    monitoring: phrase('Monitoring, platnosť a spúšťače revízie'),
    review: phrase('Dátum revízie a podmienka obnovy')
  };
});
let severity, probability, levels;
bindLabels(() => {
  severity = {
      '': phrase('Neurčená'),
      Z1: 'Z1',
      Z2: 'Z2',
      Z3: 'Z3',
      Z4: 'Z4',
      unknown: phrase('Nehodnotiteľné')
    },
    probability = {
      '': phrase('Neurčená'),
      P1: 'P1',
      P2: 'P2',
      P3: 'P3',
      P4: 'P4',
      unknown: phrase('Nehodnotiteľné')
    },
    levels = {
      '': phrase('Neurčený'),
      low: phrase('Nízke'),
      medium: phrase('Stredné'),
      high: phrase('Vysoké'),
      critical: phrase('Kritické'),
      unknown: phrase('Nehodnotiteľné')
    };
});
export let riskEnums;
bindLabels(() => {
  riskEnums = {
    type: {
      '': phrase('Nevybraný'),
      N: phrase('N — zamýšľané fungovanie / 3.1'),
      U: phrase('U — neželaná udalosť / 4.1.a')
    },
    inherentSeverity: severity,
    residualSeverity: severity,
    inherentLikelihood: probability,
    residualLikelihood: probability,
    inherentLevel: levels,
    residualLevel: levels,
    residualBasis: {
      '': phrase('Neurčený'),
      projected: phrase('Projektovaný'),
      validated: phrase('Podložený zavedením a validáciou')
    },
    legalHigh: yesNo
  };
});
export let controlFields;
bindLabels(() => {
  controlFields = {
    code: phrase('Miestne označenie opatrenia / protokolu'),
    title: phrase('Názov miestneho opatrenia'),
    description: phrase('Implementácia a mechanizmus ochrany'),
    reason: phrase('Dôvod relevantnosti a primeranosti'),
    scope: phrase('Operácia / fáza / variant / R / DPIA verzia'),
    critical: phrase('Kritické pre konkrétnu fázu'),
    criticalReason: phrase('Dôvod kritickosti alebo N/A'),
    state: phrase('Stav zavedenia'),
    validation: phrase('Výsledok samostatnej validácie'),
    owner: phrase('Vlastník'),
    verifier: phrase('Overovateľ'),
    deadline: phrase('Termín realizácie'),
    testBranch: phrase('T-ID / vetvy skúšky'),
    configuration: phrase('Konfigurácia / politika / verzia / povolené prostredie'),
    prerequisites: phrase('Predpoklady, aktívne komponenty a vrstva'),
    method: phrase('Metóda: inšpekcia / dynamická skúška / cvičenie'),
    observability: phrase('Kontrolovaná hranica, aktivácia a pozorovateľnosť'),
    testData: phrase('Pôvod a dovolenosť testovacích údajov'),
    cases: phrase('Konkrétne prípady, reprezentatívnosť a očakávané účinky'),
    repetitions: phrase('Verzia sady / počet / opakovania'),
    positive: phrase('Funkčná pozitívna kontrola'),
    negative: phrase('Negatívna kontrola a dôkaz dosiahnutia hranice'),
    criterion: phrase('Kritérium / invariant / limit stanovený pred skúškou'),
    metric: phrase('Meraná veličina a dôvod limitu'),
    horizon: phrase('Časový horizont a rozsah'),
    date: phrase('Dátum vykonania'),
    results: phrase('Skutočné výsledky po prípadoch vrátane zlyhaní'),
    limits: phrase('Neistoty, nepokryté / nepozorované vetvy a odlišnosti od produkcie'),
    evidence: phrase('EVID / pôvod / integrita / prístup / retencia / dôkazová trieda'),
    remediation: phrase('Náprava / vlastník / termín'),
    retest: phrase('Retest a jeho výsledok / ďalší krok'),
    review: phrase('Spúšťače opakovania / platnosť'),
    refs: phrase('Väzby F / R / C / T / G a zostávajúce riziko')
  };
});
export let controlEnums;
bindLabels(() => {
  controlEnums = {
    critical: yesNo,
    state: {
      '': phrase('Neurčený'),
      planned: phrase('Plánované'),
      partial: phrase('Čiastočne zavedené'),
      implemented: phrase('Zavedené')
    },
    validation: {
      '': phrase('Neurčený'),
      notdone: phrase('Nevykonané'),
      pass: phrase('Úspech v uvedenom rozsahu'),
      fail: phrase('Neúspech'),
      unclear: phrase('Nejednoznačné'),
      unobservable: phrase('Nepozorovateľné'),
      outdated: phrase('Neaktuálne')
    }
  };
});
export let evidenceFields;
bindLabels(() => {
  evidenceFields = {
    code: 'EVID-ID',
    content: phrase('Čo podklad obsahuje a ktoré tvrdenie podporuje'),
    location: phrase('Umiestnenie alebo odkaz (iba text, bez načítania)'),
    version: phrase('Verzia'),
    scope: phrase('Operácia / fáza / variant / rozsah'),
    configuration: phrase('Konfigurácia a hranice pokrytia'),
    owner: phrase('Vlastník'),
    verifier: phrase('Overovateľ'),
    date: phrase('Dátum podkladu / kontroly'),
    validUntil: phrase('Platnosť'),
    invalidation: phrase('Spúšťač zneplatnenia'),
    status: phrase('Stav'),
    reason: phrase('Odôvodnenie stavu alebo N/A'),
    limits: phrase('Limity / chýbajúci podklad'),
    refs: phrase('Väzby F / R / C / T / G')
  };
});
export let evidenceEnums;
bindLabels(() => {
  evidenceEnums = {
    status: {
      '': phrase('Neurčený'),
      requested: phrase('Vyžiadané'),
      available: phrase('Dostupné, neoverené'),
      verified: phrase('Overené v uvedenom rozsahu'),
      failed: phrase('Nevyhovuje'),
      outdated: phrase('Neaktuálne'),
      na: phrase('N/A s odôvodnením')
    }
  };
});
export let evidenceClasses;
bindLabels(() => {
  evidenceClasses = {
    P: phrase('P — priamo pozorované v našej vrstve'),
    N: phrase('N — nastavenie služby'),
    Z: phrase('Z — zmluvne potvrdené'),
    D: phrase('D — konkrétna informácia dodávateľa'),
    I: phrase('I — použiteľná nezávislá správa'),
    '?': phrase('? — neoveriteľné / neznáme')
  };
});
export let gateFields;
bindLabels(() => {
  gateFields = {
    applicability: phrase('Uplatniteľnosť'),
    result: phrase('Výsledok posúdenia'),
    reason: phrase('Skutkový a právny alebo vecný dôvod'),
    scope: phrase('Presná operácia / variant / rozsah'),
    phase: phrase('Fáza'),
    configuration: phrase('Konfigurácia / verzia'),
    evidence: phrase('EVID a jeho platnosť'),
    owner: phrase('Vlastník'),
    verifier: phrase('Overovateľ'),
    date: phrase('Dátum'),
    condition: phrase('Podmienka uzavretia a jej stav')
  };
});
export let gateEnums;
bindLabels(() => {
  gateEnums = {
    applicability: yesNo,
    result: {
      '': phrase('Neurčený'),
      clear: phrase('Bez prekážky v uvedenom rozsahu'),
      blocked: phrase('Prekážka'),
      unproven: phrase('Nepreukázané')
    }
  };
});
export let decisionFields;
bindLabels(() => {
  decisionFields = {
    state: phrase('Faktické rozhodnutie prevádzkovateľa'),
    scope: phrase('Konkrétna fáza / operácia / konfigurácia / varianty a dátum štartu'),
    actor: phrase('Oprávnená osoba prevádzkovateľa'),
    authority: phrase('Funkcia a právomoc rozhodujúcej osoby'),
    date: phrase('Dátum rozhodnutia'),
    conditions: phrase('Podmienky, uzavretia pred štartom, limity a vlastníci'),
    dpo: phrase('Rada DPO a reakcia prevádzkovateľa'),
    review: phrase('Revízny termín a spúšťače')
  };
});
export let decisionEnums;
bindLabels(() => {
  decisionEnums = {
    state: {
      '': phrase('Nezaznamenané'),
      analysis: phrase('Analýza dokončená'),
      conditional: phrase('Podmienečné rozhodnutie bez štartu'),
      phase: phrase('Konkrétna fáza povolená prevádzkovateľom'),
      rework: phrase('Prepracovať / upustiť'),
      article36: phrase('Postup podľa čl. 36')
    }
  };
});
