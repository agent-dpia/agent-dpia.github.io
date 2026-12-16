// Interface metadata and source prompts are never prefilled answers.
export const answerStates = {
  '': 'Neposúdené',
  working: 'Rozpracované',
  answered: 'Zaznamenané',
  na: 'N/A s odôvodnením'
};
export const yesNo = {
  '': 'Neposúdené',
  yes: 'Áno',
  no: 'Nie',
  uncertain: 'Neisté'
};
export const riskFields = {
  code: 'Miestne označenie / verzia / dátum',
  title: 'Názov miestneho scenára',
  type: 'Typ N / U',
  scope: 'Operácia, variant, osoby, údaje, účel a tok',
  phase: 'Fáza',
  configuration: 'Konfigurácia / verzia',
  cause: 'Príčina, návrhová operácia alebo udalosť a priebeh',
  harm: 'Možná ujma osoby a dotknuté právo alebo sloboda',
  method: 'Prijatá metóda / verzia',
  horizon: 'Spoločný časový horizont',
  assumptions: 'Dôkazy, predpoklady a neistoty',
  baseline: 'Počiatočná baseline / verzia',
  initialControls: 'Počiatočné plánované opatrenia a väzby C',
  critical: 'Kritickosť opatrení a dôvod',
  initialState: 'Skutočný stav zavedenia baseline',
  validation: 'Samostatné overenie baseline / T / limity',
  inherentSeverity: 'Inherentná závažnosť',
  inherentLikelihood: 'Inherentná pravdepodobnosť',
  inherentLevel: 'Inherentný odhad úrovne',
  inherentReason: 'Dôvody inherentného odhadu a kontextové faktory',
  additionalControls: 'Dodatočné opatrenia a mechanizmus zníženia / C',
  sideEffects: 'Vedľajšie privacy dopady opatrení',
  deadline: 'Vlastník realizácie a termín',
  residualSeverity: 'Reziduálna závažnosť',
  residualLikelihood: 'Reziduálna pravdepodobnosť',
  residualLevel: 'Reziduálny odhad úrovne',
  residualBasis: 'Druh reziduálneho odhadu',
  residualScope: 'Rozsah zavedenia a validácie / T / nevykonané vetvy',
  residualReason: 'Dôvody, neistoty a limity reziduálneho záveru',
  legalHigh: 'Samostatne: právne vysoké zvyšné riziko',
  legalHighReason: 'Odôvodnenie F56 / G04 a ďalší krok',
  evidence: 'EVID a dôkazové triedy',
  refs: 'Väzby F / R / C / T / G / zdroje',
  owner: 'Vlastník rizika',
  authority: 'Oprávnená rozhodujúca osoba',
  decision: 'Rozhodnutie a dôvody',
  dpo: 'Reakcia na radu DPO',
  monitoring: 'Monitoring, platnosť a spúšťače revízie',
  review: 'Dátum revízie a podmienka obnovy'
};
const severity = {
    '': 'Neurčená',
    Z1: 'Z1',
    Z2: 'Z2',
    Z3: 'Z3',
    Z4: 'Z4',
    unknown: 'Nehodnotiteľné'
  },
  probability = {
    '': 'Neurčená',
    P1: 'P1',
    P2: 'P2',
    P3: 'P3',
    P4: 'P4',
    unknown: 'Nehodnotiteľné'
  },
  levels = {
    '': 'Neurčený',
    low: 'Nízke',
    medium: 'Stredné',
    high: 'Vysoké',
    critical: 'Kritické',
    unknown: 'Nehodnotiteľné'
  };
export const riskEnums = {
  type: {
    '': 'Nevybraný',
    N: 'N — zamýšľané fungovanie / 3.1',
    U: 'U — neželaná udalosť / 4.1.a'
  },
  inherentSeverity: severity,
  residualSeverity: severity,
  inherentLikelihood: probability,
  residualLikelihood: probability,
  inherentLevel: levels,
  residualLevel: levels,
  residualBasis: {
    '': 'Neurčený',
    projected: 'Projektovaný',
    validated: 'Podložený zavedením a validáciou'
  },
  legalHigh: yesNo
};
export const controlFields = {
  code: 'Miestne označenie opatrenia / protokolu',
  title: 'Názov miestneho opatrenia',
  description: 'Implementácia a mechanizmus ochrany',
  reason: 'Dôvod relevantnosti a primeranosti',
  scope: 'Operácia / fáza / variant / R / DPIA verzia',
  critical: 'Kritické pre konkrétnu fázu',
  criticalReason: 'Dôvod kritickosti alebo N/A',
  state: 'Stav zavedenia',
  validation: 'Výsledok samostatnej validácie',
  owner: 'Vlastník',
  verifier: 'Overovateľ',
  deadline: 'Termín realizácie',
  testBranch: 'T-ID / vetvy skúšky',
  configuration: 'Konfigurácia / politika / verzia / povolené prostredie',
  prerequisites: 'Predpoklady, aktívne komponenty a vrstva',
  method: 'Metóda: inšpekcia / dynamická skúška / cvičenie',
  observability: 'Kontrolovaná hranica, aktivácia a pozorovateľnosť',
  testData: 'Pôvod a dovolenosť testovacích údajov',
  cases: 'Konkrétne prípady, reprezentatívnosť a očakávané účinky',
  repetitions: 'Verzia sady / počet / opakovania',
  positive: 'Funkčná pozitívna kontrola',
  negative: 'Negatívna kontrola a dôkaz dosiahnutia hranice',
  criterion: 'Kritérium / invariant / limit stanovený pred skúškou',
  metric: 'Meraná veličina a dôvod limitu',
  horizon: 'Časový horizont a rozsah',
  date: 'Dátum vykonania',
  results: 'Skutočné výsledky po prípadoch vrátane zlyhaní',
  limits: 'Neistoty, nepokryté / nepozorované vetvy a odlišnosti od produkcie',
  evidence: 'EVID / pôvod / integrita / prístup / retencia / dôkazová trieda',
  remediation: 'Náprava / vlastník / termín',
  retest: 'Retest a jeho výsledok / ďalší krok',
  review: 'Spúšťače opakovania / platnosť',
  refs: 'Väzby F / R / C / T / G a zostávajúce riziko'
};
export const controlEnums = {
  critical: yesNo,
  state: {
    '': 'Neurčený',
    planned: 'Plánované',
    partial: 'Čiastočne zavedené',
    implemented: 'Zavedené'
  },
  validation: {
    '': 'Neurčený',
    notdone: 'Nevykonané',
    pass: 'Úspech v uvedenom rozsahu',
    fail: 'Neúspech',
    unclear: 'Nejednoznačné',
    unobservable: 'Nepozorovateľné',
    outdated: 'Neaktuálne'
  }
};
export const evidenceFields = {
  code: 'EVID-ID',
  content: 'Čo podklad obsahuje a ktoré tvrdenie podporuje',
  location: 'Umiestnenie alebo odkaz (iba text, bez načítania)',
  version: 'Verzia',
  scope: 'Operácia / fáza / variant / rozsah',
  configuration: 'Konfigurácia a hranice pokrytia',
  owner: 'Vlastník',
  verifier: 'Overovateľ',
  date: 'Dátum podkladu / kontroly',
  validUntil: 'Platnosť',
  invalidation: 'Spúšťač zneplatnenia',
  status: 'Stav',
  reason: 'Odôvodnenie stavu alebo N/A',
  limits: 'Limity / chýbajúci podklad',
  refs: 'Väzby F / R / C / T / G'
};
export const evidenceEnums = {
  status: {
    '': 'Neurčený',
    requested: 'Vyžiadané',
    available: 'Dostupné, neoverené',
    verified: 'Overené v uvedenom rozsahu',
    failed: 'Nevyhovuje',
    outdated: 'Neaktuálne',
    na: 'N/A s odôvodnením'
  }
};
export const evidenceClasses = {
  P: 'P — priamo pozorované v našej vrstve',
  N: 'N — nastavenie služby',
  Z: 'Z — zmluvne potvrdené',
  D: 'D — konkrétna informácia dodávateľa',
  I: 'I — použiteľná nezávislá správa',
  '?': '? — neoveriteľné / neznáme'
};
export const gateFields = {
  applicability: 'Uplatniteľnosť',
  result: 'Výsledok posúdenia',
  reason: 'Skutkový a právny alebo vecný dôvod',
  scope: 'Presná operácia / variant / rozsah',
  phase: 'Fáza',
  configuration: 'Konfigurácia / verzia',
  evidence: 'EVID a jeho platnosť',
  owner: 'Vlastník',
  verifier: 'Overovateľ',
  date: 'Dátum',
  condition: 'Podmienka uzavretia a jej stav'
};
export const gateEnums = {
  applicability: yesNo,
  result: {
    '': 'Neurčený',
    clear: 'Bez prekážky v uvedenom rozsahu',
    blocked: 'Prekážka',
    unproven: 'Nepreukázané'
  }
};
export const decisionFields = {
  state: 'Faktické rozhodnutie prevádzkovateľa',
  scope: 'Konkrétna fáza / operácia / konfigurácia / varianty a dátum štartu',
  actor: 'Oprávnená osoba prevádzkovateľa',
  authority: 'Funkcia a právomoc rozhodujúcej osoby',
  date: 'Dátum rozhodnutia',
  conditions: 'Podmienky, uzavretia pred štartom, limity a vlastníci',
  dpo: 'Rada DPO a reakcia prevádzkovateľa',
  review: 'Revízny termín a spúšťače'
};
export const decisionEnums = {
  state: {
    '': 'Nezaznamenané',
    analysis: 'Analýza dokončená',
    conditional: 'Podmienečné rozhodnutie bez štartu',
    phase: 'Konkrétna fáza povolená prevádzkovateľom',
    rework: 'Prepracovať / upustiť',
    article36: 'Postup podľa čl. 36'
  }
};
