// Editorial scope checks. GDPR Arts. 4(14), 9, 35, WP248 rev.01 III.B.a.
// These ask the reviewer to reconcile the selected scope with a negative answer.
// A type or a capability alone never establishes a criterion or legal duty.
import {types,capabilities,hasType,hasCapability} from './profile.js';
import {genericReason,genericSource} from './screen-advice.js';

const triggers={
  scoring:['decision','marketing','score'],
  decision:['decision','marketing','score','recommend'],
  monitoring:['camera','staff','gps'],
  sensitive:['biometric','health'],
  vulnerable:['staff','hiring','children','health']
};
const prompts={
  scoring:['Hodnotíte vlastnosti, správanie alebo spoľahlivosť konkrétnych ľudí?',
    'Do you evaluate individual traits, behaviour or reliability?'],
  decision:['Vedie automatizované spracúvanie k rozhodnutiu s právnym alebo podobne závažným účinkom? Rozlíšte odporúčanie od skutočného rozhodnutia.',
    'Does automated processing lead to a decision with legal or similarly significant effects? Distinguish a recommendation from the actual decision.'],
  monitoring:['Je pozorovanie ľudí alebo zaznamenávanie ich pohybu plánované, organizované alebo pravidelné?',
    'Is observing people or recording their movements planned, organised or regular?'],
  biometric:['Slúži odtlačok, tvár alebo iný biometrický údaj na individuálnu identifikáciu? Článok 9 GDPR zahŕňa takúto biometriu aj bez údajov o zdraví.',
    'Is a fingerprint, face or other biometric data used to uniquely identify someone? GDPR Article 9 covers such biometrics even without health data.'],
  health:['Prezrádzajú údaje niečo o zdraví človeka vrátane vyšetrení alebo liečby? Preverte článok 9 GDPR.',
    'Do the records reveal anything about a person’s health, including examinations or treatment? Check GDPR Article 9.'],
  vulnerable:['Posúďte vek, odkázanosť na službu a nerovné postavenie. Môžu títo ľudia reálne odmietnuť spracúvanie alebo sa voči nemu ohradiť?',
    'Consider age, dependence on a service and power imbalance. Can these people realistically refuse or challenge the processing?']
};
const has=(p,key)=>hasType(p,key)||hasCapability(p,key);

// Some broad types (support, IT, other) alone imply no specific conflict.
// Give tailored questions there without requiring a justification for a mismatch.
const hints={
  support:['Môžu správy alebo prílohy zákazníkov obsahovať súkromné či finančné údaje?',
    'Could customer messages or attachments contain private or financial information?'],
  it:['Umožňujú prevádzkové záznamy spätne sledovať činnosť konkrétnych ľudí?',
    'Do system logs allow someone to track the actions of individual people?'],
  other:['Ktoré údaje by sa dali spojiť s inými evidenciami spôsobom, ktorý ľudia neočakávajú?',
    'Could any data be linked to other records in ways people would not expect?'],
  gps:['Umožňujú trasy a zastávky zistiť súkromné návyky človeka?',
    'Could routes or stops reveal someone’s private routines?']
};
const hintKeys={sensitive:['gps','support'],monitoring:['it'],matching:['other']};
export function scopeHint(p,key,lang) {
  return (hintKeys[key]||[]).filter(k=>hasType(p,k)).map(k=>hints[k][lang==='en'?1:0]).join(' ');
}

export function scopeCheck(p,key,lang) {
  const relevant=triggers[key]?.filter(k=>has(p,k));
  if(!relevant?.length)return null;
  const i=lang==='en'?1:0;
  const topics=relevant.map(k=>(types[k]||capabilities[k])[i]).join(' · ');
  const question=(key==='sensitive'?relevant:[key]).map(k=>prompts[k][i]).join(' ');
  return {topics,question};
}

export function canConfirmScope(row) {
  if(row.answer!=='no'||row.reviewReason)return false;
  const why=row.reason.trim(), proof=row.source.trim();
  return !!(why && proof && !genericReason(why) && !genericReason(proof) && !genericSource(proof) &&
    why.toLowerCase()!==proof.toLowerCase());
}

// Unlike a profile hint, a direct conflict between two saved selections
// survives a profile review. Derive it on read, including for imports.
// No free text, frequency, headcount or selected type establishes scale.
export function conflictingField(p,key) {
  const active=id=>p.fields?.[id]?.status!=='na';
  const picked=(id,...choices)=>active(id) && choices.some(n=>p.fields?.[id]?.choices?.includes(id+'-0'+n));
  const cues=p.guide?.cues;
  if(key==='sensitive') {
    if(active('F13') && p.guide?.signals?.F13==='yes' || picked('F13',6))return 'F13';
    if(active('F27') && (cues?.special==='yes' || cues?.criminal==='yes') || picked('F27',1,2,3,4))return 'F27';
    if(picked('F33',6))return 'F33';
  }
  if(key==='vulnerable' && picked('F18',4))return 'F18';
  if(key==='decision' && active('F33') &&
      (cues?.effect==='yes' || picked('F33',2)) &&
      (cues?.automated==='yes' || picked('F33',1)))return 'F33';
}

export function screeningMismatch(p) {
  const rows=p.screening?.criteria;
  return !!rows && Object.keys(rows).some(key=>rows[key].answer==='no' && conflictingField(p,key));
}

export function guideIssue(p,key,lang) {
  const guideField=conflictingField(p,key);
  if(!guideField)return null;
  const en=lang==='en', guideStep=guideField==='F33'?9:3;
  const topic={
    sensitive:en?'sensitive data':'citlivé údaje',
    vulnerable:en?'people in a vulnerable position':'ľudí v zraniteľnom postavení',
    decision:en?'automated decisions with significant effects':'automatizované rozhodnutia so závažným účinkom'
  }[key];
  return {step:2,scopeKey:key,guideField,guideStep,message:en?
    'You selected “No” in screening, but step '+guideStep+' of the DPIA indicates '+topic+'. Check both answers and reassess the conclusion.':
    'V screeningu ste vybrali „Nie“, ale v kroku '+guideStep+' DPIA uvádzate '+topic+'. Skontrolujte obe odpovede a znovu posúďte záver.'};
}

export function scopeIssue(p,key,row,lang) {
  if(row.answer!=='no')return null;
  const conflict=guideIssue(p,key,lang);
  if(conflict)return conflict;
  if(row.scopeReview && canConfirmScope(row))return null;
  const check=scopeCheck(p,key,lang);
  if(!check)return null;
  return {step:2,scopeKey:key,message:[
    lang==='en'?'Check “No” against the scope':'Porovnajte „Nie“ s rozsahom',
    check.topics,check.question
  ].join(' · ')};
}

// ÚOOÚ SR, national list under Art. 35(4), pp. 1–3. These are prompts to
// assess applicability, not a match inferred from a category or a locale.
export function skListGuidance(p,lang,all=false) {
  const rows=[];
  const text=[p.screening?.operation,p.screening?.sector].join(' ');
  const add=(sk,en)=>rows.push(lang==='en'?en:sk);
  if(all||hasType(p,'biometric'))add(
    'Bod 1 · Používate biometrické údaje na individuálnu identifikáciu a je splnené aspoň jedno kritérium WP248?',
    'Entry 1 · Are biometric data used for unique identification in combination with at least one WP248 criterion?');
  if(all||hasType(p,'health'))add(
    'Bod 2 · Ide o genetické údaje v spojení aspoň s jedným kritériom WP248?',
    'Entry 2 · Are genetic data processed in combination with at least one WP248 criterion?');
  if(all||hasType(p,'gps'))add(
    'Bod 3 · Spracúvate lokalizačné údaje a je splnené aspoň jedno kritérium WP248?',
    'Entry 3 · Are location data processed in combination with at least one WP248 criterion?');
  if(all||/14\s*(ods|\(5)|neinformuj|indirect collection/iu.test(text))add(
    'Bod 4 · Uplatní sa výnimka z informovania podľa čl. 14 ods. 5 písm. b), c) alebo d) GDPR a zároveň aspoň jedno kritérium WP248?',
    'Entry 4 · Does an information exemption under GDPR Article 14(5)(b), (c) or (d) apply in combination with at least one WP248 criterion?');
  if(all||triggers.scoring.some(k=>has(p,k))||p.screening?.criteria?.scoring?.answer==='yes'||/splátk|úver|credit|instalments?/iu.test(text)){
    add('Bod 5 · Ovplyvňuje hodnotenie vlastností človeka kvalitu služby alebo možnosť poskytnúť mu ju?',
      'Entry 5 · Does assessing a person’s characteristics affect service quality or whether they can receive a service?');
    add('Bod 6 · Posudzujete dôveryhodnosť človeka systematickým hodnotením osobných údajov alebo ich hodnotením vo veľkom rozsahu?',
      'Entry 6 · Do you assess trustworthiness through systematic or large-scale evaluation of personal data?');
    add('Bod 7 · Posudzujete platobnú schopnosť človeka systematickým hodnotením osobných údajov alebo ich hodnotením vo veľkom rozsahu?',
      'Entry 7 · Do you assess ability to pay through systematic or large-scale evaluation of personal data?');
    add('Bod 8 · Profilujete ľudí systematickým hodnotením osobných údajov, napríklad pracovného výkonu, financií alebo pohybu?',
      'Entry 8 · Do you profile people by systematically evaluating personal data such as work performance, finances or movement?');
  }
  if(all||['staff','camera','biometric','gps'].some(k=>hasType(p,k)))add(
    'Bod 9 · Sledujete prácu zamestnancov z vážnych dôvodov daných osobitnou povahou činnosti zamestnávateľa? Preverte systematickosť aj zraniteľné postavenie. Samotný záber pracovníka pri bráne nestačí na záver.',
    'Entry 9 · Is employees’ work monitored for serious reasons arising from the specific nature of the employer’s activities? Check systematic monitoring and vulnerability. An employee appearing at a gate alone does not settle this.');
  if(all||/výskum|research/iu.test(text))add(
    'Bod 10 · Ide o vedecký alebo historický výskum bez súhlasu dotknutej osoby v spojení aspoň s jedným kritériom WP248?',
    'Entry 10 · Is scientific or historical research conducted without the person’s consent in combination with at least one WP248 criterion?');
  if(all||p.screening?.criteria?.innovation?.answer==='yes')add(
    'Bod 11 · Ide o nové alebo inovatívne technológie v spojení aspoň s jedným kritériom WP248?',
    'Entry 11 · Are new or innovative technologies used in combination with at least one WP248 criterion?');
  if(all||hasType(p,'camera'))add(
    'Bod 12 · Porovnajte účel a záber so systematickým kamerovým monitorovaním verejných priestorov v mestách, obciach a v mestskej a prímestskej verejnej doprave.',
    'Entry 12 · Compare purpose and coverage with systematic video monitoring of public spaces in towns, municipalities and urban or suburban public transport.');
  if(all||/detektív|bezpečnostn\w* služ|private investigat|security servic|\bsbs\b/iu.test(text))add(
    'Bod 13 · Monitorujú ľudí súkromní detektívi alebo súkromné bezpečnostné služby?',
    'Entry 13 · Do private investigators or private security services monitor individuals?');
  return rows;
}
