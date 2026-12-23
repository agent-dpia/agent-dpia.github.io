import {hasType} from './profile.js';

// A language preference, an employer name or a customer address does not set jurisdiction.
export const isSlovakia=country=>/^(sk|sr|svk|slovensko|slovenska republika|slovak(ia| republic))$/.test(
  String(country||'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase().replace(/\s+/gu,' '));
export const hasSlovakia=p=>!!p?.screening?.countries?.some(c=>isSlovakia(c.country));
const workplaceScope=p=>['staff','camera','biometric','gps'].some(id=>hasType(p,id));
export const workplaceCountryMissing=p=>workplaceScope(p) &&
  !p?.screening?.countries?.some(row=>row.country?.trim());
export const workplaceCheck=p=>hasSlovakia(p) && workplaceScope(p);
export const sensitiveScope=p=>hasType(p,'biometric')||hasType(p,'health');

export const slovakLaw=lang=>lang==='en'?
  'Slovakia · GDPR Article 35 continues to apply. Until 31 December 2026, Act 18/2018 applies to GDPR processing except §§ 2 and 5 and Parts Two and Three (§ 3(2)). From 1 January 2027, Act 339/2026 (§ 56 and Article XI) repeals Act 18/2018 and Decree 158/2018. Under § 52(1), the controller and processor must apply international norms and security standards as appropriate when assessing impacts and choosing safeguards.':
  'Slovensko · Naďalej sa uplatňuje čl. 35 GDPR. Do 31. decembra 2026 sa pri spracúvaní podľa GDPR uplatní zákon č. 18/2018 Z. z. okrem § 2, § 5, druhej a tretej časti (§ 3 ods. 2). Od 1. januára 2027 zákon č. 339/2026 Z. z. (§ 56 a čl. XI) ruší zákon č. 18/2018 Z. z. a vyhlášku č. 158/2018 Z. z. Podľa § 52 ods. 1 prevádzkovateľ aj sprostredkovateľ pri DPIA a prijímaní opatrení primerane postupujú podľa medzinárodných noriem a štandardov bezpečnosti.';

export const municipalCamera=p=>hasSlovakia(p)&&hasType(p,'camera')&&
  /\b(obec|obce|mesto|mesta|mestsk[áýé]|municipalit\w*|municipal|city|town)\b/iu.test(
    [p.screening.controller,p.screening.sector,p.fields?.F01?.text].join(' '));
// A cue is a question, never a prefilled legal basis or retention period.
export function slovakCheck(id,p,lang){
  if(!hasSlovakia(p))return '';
  const en=lang==='en';
  if(['F20','F28'].includes(id)&&hasType(p,'camera'))return en?
    'Is a municipality monitoring publicly accessible spaces for public order and safety or to protect life, health and property? From 1 January 2027, unless used in criminal or administrative proceedings, it must delete the recording within 15 days counted from the day after recording. This ceiling does not apply to a private warehouse. Justify the shortest necessary period, especially beyond 72 hours. Act 339/2026, Article II point 1, § 4(8) of Act 369/1990. EDPB 3/2019, p. 28.':
    'Monitoruje obec verejne prístupné priestory na zabezpečenie verejného poriadku a bezpečnosti alebo ochranu života, zdravia a majetku? Od 1. januára 2027 musí záznam nevyužitý na účely trestného alebo správneho konania zlikvidovať najneskôr do 15 dní od dňa nasledujúceho po vyhotovení. Tento strop sa nevzťahuje na súkromný sklad. Odôvodnite najkratšiu potrebnú dobu, najmä nad 72 hodín. Zákon č. 339/2026 Z. z., čl. II bod 1, § 4 ods. 8 zákona č. 369/1990 Zb. EDPB 3/2019, s. 28.';
  if(id==='F13')return en?
    'Using a general identifier such as a birth number for identification? Check necessity or statutory provision. Consent, if relied on, must be explicit. Publication is prohibited except by the data subject themselves. Act 339/2026, § 4(3).':
    'Používate na identifikáciu všeobecne použiteľný identifikátor, napríklad rodné číslo? Preverte nevyhnutnosť alebo osobitný predpis. Ak sa opierate o súhlas, musí byť výslovný. Zverejnenie je zakázané okrem prípadu, keď identifikátor zverejní sama dotknutá osoba. Zákon č. 339/2026 Z. z., § 4 ods. 3.';
  if(id==='F25')return en?
    'Relying on a special statute? Identify its purpose, scope, method, recipients and rules for disclosure, transfers outside Slovakia or publication. For a public task, cite the statutory task and public interest, then explain why the data and scope are necessary and proportionate. Act 339/2026, § 4(1)–(2).':
    'Opierate sa o osobitný predpis? Uveďte ním určený účel, rozsah, spôsob, príjemcov a podmienky poskytovania, prenosu mimo SR alebo zverejnenia. Pri verejnej úlohe citujte predpisom určenú úlohu a verejný záujem. Odôvodnite nevyhnutnosť a primeranosť rozsahu údajov. Zákon č. 339/2026 Z. z., § 4 ods. 1 – 2.';
  if(id==='F51')return en?
    'Check the DPO duty also for entities established by statute and entrusted by law with public tasks or official authority. Where designation is mandatory, the transitional three months to notify the authority of the DPO run from 1 January 2027, not each appointment. Act 339/2026, §§ 5 and 55(6).':
    'Povinnosť určiť DPO overte aj pri zákonom zriadenom subjekte, ktorému zákon zveruje verejné úlohy alebo výkon verejnej moci. Pri povinnom určení DPO plynie prechodná trojmesačná lehota na oznámenie úradu od 1. januára 2027. Nezačína pri každom určení DPO. Zákon č. 339/2026 Z. z., § 5 a § 55 ods. 6.';
  if(id==='F24')return en?
    'Check current approval. Decisions approving codes under the earlier rules expire on 1 January 2027. Act 339/2026, § 55(8).':
    'Overte aktuálne schválenie. Rozhodnutia o schválení kódexu podľa doterajších predpisov strácajú 1. januára 2027 platnosť. Zákon č. 339/2026 Z. z., § 55 ods. 8.';
  if(id==='F38')return en?
    'If special conditions in §§ 6–10 of Act 339/2026 apply, plan compliance within three months of 1 January 2027 (§ 55(7)). Check separate rules for defence and security authorities.':
    'Ak sa uplatnia osobitné podmienky podľa § 6 – 10 zákona č. 339/2026 Z. z., naplánujte zosúladenie do troch mesiacov od 1. januára 2027 (§ 55 ods. 7). Pri orgánoch obrany a bezpečnosti overte samostatné pravidlá.';
  return '';
}

export const workplaceQuestion=lang=>lang==='en'?
  'Is the employer introducing a monitoring mechanism? If so, explain the serious reasons, say whether employee representatives are present and record when and how the scope, method and duration were discussed with them. How and when were employees informed in advance? Identify the supporting record.':
  'Zavádza zamestnávateľ kontrolný mechanizmus? Ak áno, uveďte vážne dôvody a či u vás pôsobia zástupcovia zamestnancov. Kedy a ako ste s nimi prerokovali rozsah, spôsob a trvanie kontroly? Ako a kedy ste vopred informovali zamestnancov? Uveďte podklad.';
export const workplaceNote=lang=>lang==='en'?
  'If there are no employee representatives, the employer can proceed independently on consultation. Employees still need to be informed. Record this separately from seeking views under GDPR Article 35(9). Slovak Labour Code § 12(2) and § 13(4).':
  'Ak zástupcovia zamestnancov nepôsobia, pri prerokovaní môže zamestnávateľ konať samostatne. Zamestnancov treba aj tak informovať. Odlišujte to od zisťovania názorov podľa čl. 35 ods. 9 GDPR. Zákonník práce SR § 12 ods. 2 a § 13 ods. 4.';

export function sensitiveGap(p,lang='sk'){
  const en=lang==='en';
  if(!sensitiveScope(p)||p.guide?.signals?.F13!=='no'||p.fields.F13.status==='na')return '';
  const review=p.fields.F27;
  if(p.guide?.cues?.special==='yes'||p.guide?.cues?.criminal==='yes'||
      (review.status!=='na' && review.choices.length && review.choices.some(key=>/^F27-0[1-6]$/.test(key))))return en?
    'Your “No” conflicts with the data indicated in the follow-up. Check both answers in step 3.':
    'Odpoveď „Nie“ sa nezhoduje s údajmi v doplnení. Skontrolujte obe odpovede v kroku 3.';
  if((review.status==='na' && review.reason.trim() || review.status==='answered' && p.guide?.facts?.sensitive==='reviewed' && (review.reason.trim()||review.text.trim()))
      && !p.guide?.routing?.F27?.stale && !p.guide?.tasks?.some(task=>task.field==='F27'&&!task.done)
      && !['special','criminal'].some(k=>p.guide?.cues?.[k]==='unsure'))return '';
  return en?
    'You selected “No” for sensitive data. Review the selected scope and explain the exclusion in the follow-up on special categories, or correct your answer.':
    'Pri citlivých údajoch ste vybrali „Nie“. Preverte rozsah a odôvodnite vylúčenie v doplnení o osobitných kategóriách alebo opravte odpoveď.';
}
export function specialDataNote(p,lang='sk'){
  const en=lang==='en';
  return [hasType(p,'biometric') && (en?
    'Is a fingerprint, face or other biometric feature processed to uniquely identify someone? A fingerprint used to identify an employee can fall under Article 9 even when it reveals nothing about health.':
    'Používate odtlačok, tvár alebo iný biometrický znak na jedinečnú identifikáciu? Odtlačok použitý na identifikáciu zamestnanca môže patriť pod čl. 9 aj vtedy, keď nehovorí nič o zdraví.'),
    hasType(p,'health') && (en?'Can the record or its context reveal a person’s health status?':
      'Môže záznam alebo jeho kontext odhaliť zdravotný stav človeka?'),
    en?'If Article 9 applies, document the Article 9(2) condition and safeguards as well as the lawful basis under Article 6.':
      'Ak sa uplatní čl. 9, popri právnom základe podľa čl. 6 doložte aj podmienku podľa čl. 9 ods. 2 a príslušné záruky.'
  ].filter(Boolean).join(' ');
}
