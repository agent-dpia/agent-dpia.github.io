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
  'Slovakia · GDPR Article 35 continues to apply. From 1 January 2027, Act 339/2026 (§ 56 and Article XI) repeals Act 18/2018 and Decree 158/2018. Under § 52(1), the controller and processor must apply international norms and security standards proportionately when assessing impacts and choosing safeguards.':
  'Slovensko · Naďalej sa uplatňuje čl. 35 GDPR. Od 1. januára 2027 zákon č. 339/2026 Z. z. (§ 56 a čl. XI) ruší zákon č. 18/2018 Z. z. a vyhlášku č. 158/2018 Z. z. Podľa § 52 ods. 1 prevádzkovateľ aj sprostredkovateľ pri DPIA a prijímaní opatrení primerane postupujú podľa medzinárodných noriem a štandardov bezpečnosti.';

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
