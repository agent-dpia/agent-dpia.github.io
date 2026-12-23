// Only an explicit answer about the assessed operation can establish this
// ground. A sector or a word in the description can only surface the question.
import {isSlovakia} from './jurisdiction.js';

export function platformCue(s) {
  const text=[s?.operation,s?.sector].join(' ').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  return /\bplatform\w*\b/.test(text) && /\b(?:kurier\w*|prac\w*|zamestn\w*|rozvoz\w*|vodic\w*|zakazk\w*|jazd\w*|driver\w*|courier\w*|rider\w*|work\w*|labou?r|gig|delivery|freelanc\w*)\b/.test(text);
}
export const platformRelevant=p=>p?.screening?.platform!=='no' && (platformCue(p?.screening) ||
  !!p?.screening?.platform || platformCue({operation:p?.fields?.F14?.text,sector:p?.fields?.F19?.text}));

export const platformTitle=lang=>lang==='en'?'Digital labour platforms':'Digitálne pracovné platformy';
export const platformQuestion=lang=>lang==='en'?
  'Does a digital labour platform use automated systems to monitor people working in the EU or to make or support significant decisions about them?':
  'Používa digitálna pracovná platforma automatizované systémy na sledovanie ľudí pracujúcich v EÚ alebo na prijímanie či podporu závažných rozhodnutí o nich?';
export const platformDefinition=lang=>lang==='en'?
  'Check the place of work and the law in force. The service must be provided at least partly online at a recipient’s request, with organising paid work as an essential component. Include contractors and systems without AI. Internal GPS alone is insufficient. Check the exclusions for asset sharing and private resale.':
  'Overte miesto výkonu práce a účinný predpis. Služba sa poskytuje aspoň sčasti elektronicky na žiadosť príjemcu a jej podstatou je aj organizovanie platenej práce. Zahrňte aj externistov a systémy bez AI. Samotné interné GPS nestačí. Overte výluky pre zdieľanie majetku a súkromný ďalší predaj.';
export const platformCheck=lang=>lang==='en'?
  'Check whether the rules on digital labour platforms apply in the country of work. See Directive (EU) 2024/2831, Articles 2 and 8, and national legislation.':
  'Preverte, či sa uplatnia pravidlá digitálnych pracovných platforiem podľa miesta výkonu práce. Pozrite čl. 2 a 8 smernice (EÚ) 2024/2831 a vnútroštátny predpis.';
export function platformGround(s,lang) {
  const en=lang==='en';
  const sk=s?.countries?.some(c=>isSlovakia(c.country));
  const eu=en?
    'Directive (EU) 2024/2831, Article 8 and GDPR Article 35(1) · For confirmed automated monitoring or decision-making by a digital labour platform a DPIA is required. Check national implementation where the work is performed.':
    'Čl. 8 smernice (EÚ) 2024/2831 a čl. 35 ods. 1 GDPR · Pri potvrdenom automatizovanom monitorovaní alebo rozhodovaní digitálnou pracovnou platformou je potrebná DPIA. Overte vnútroštátnu úpravu podľa miesta práce.';
  if(!sk)return eu;
  return eu+' '+(en?'For work in Slovakia see Act 262/2026, § 7, effective 2 December 2026.':
    'Pri práci na Slovensku pozrite § 7 zákona č. 262/2026 Z. z. účinného od 2. decembra 2026.');
}
export function platformDuties(s,lang) {
  const en=lang==='en';
  const sk=s?.countries?.some(c=>isSlovakia(c.country));
  const duties=en?
    'Before processing, seek the views of people performing platform work and their representatives. Record the responses and how the DPIA was provided to the representatives. Protect confidential information. Check restrictions on data use. Only a human may decide to restrict, suspend or terminate an account. A DPIA cannot authorise an automated restriction. Directive (EU) 2024/2831, Articles 7–8 and 10(5).':
    'Pred spracúvaním si vyžiadajte stanoviská ľudí vykonávajúcich platformovú prácu aj ich zástupcov. Zaznamenajte odpovede a ako ste zástupcom poskytli DPIA. Chráňte dôverné informácie. Overte obmedzenia používania údajov. O obmedzení, pozastavení alebo zrušení účtu môže rozhodnúť iba človek. DPIA automatický zásah nepovoľuje. Smernica (EÚ) 2024/2831, čl. 7–8 a 10 ods. 5.';
  if(!sk)return duties;
  return duties+' '+(en?
    'For work in Slovakia see Act 262/2026, §§ 6–7, 9(5) and 10. Safeguard protected information under § 7(3) before sharing.':
    'Pri práci na Slovensku pozrite zákon č. 262/2026 Z. z., § 6–7, § 9 ods. 5 a § 10. Pred odovzdaním zabezpečte ochranu informácií podľa § 7 ods. 3.');
}

export function platformRecord(s,lang) {
  if(s?.platform==='yes')return platformGround(s,lang);
  if(s?.platform==='no')return lang==='en'?
    'The reviewer marked the digital labour platform rules as inapplicable.':
    'Používateľ označil pravidlá digitálnych pracovných platforiem ako neuplatniteľné.';
  if(s?.platform==='open'||platformCue(s))return platformCheck(lang);
  return '';
}
