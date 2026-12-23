// Editorial decision support for F09 and K02. The grounds come from Art. 35 GDPR.
// WP248 rev.01, III.B.a–b, pp. 9–13 informs the recommendation, never a score.
// No answer is inferred from free text. The controller's record stays separate.
import {platformCheck,platformCue,platformGround} from './platform-work.js';
const labels = {
  scoring: ['hodnotenie alebo skórovanie ľudí','evaluation or scoring of people'],
  decision: ['automatizované rozhodovanie so závažným účinkom','automated decisions with significant effects'],
  monitoring: ['systematické sledovanie','systematic monitoring'],
  sensitive: ['citlivé alebo veľmi osobné údaje','sensitive or highly personal data'],
  scale: ['spracúvanie vo veľkom rozsahu','large-scale processing'],
  matching: ['spájanie údajov nad rámec očakávaní ľudí','matching data beyond people’s expectations'],
  vulnerable: ['ľudia v zraniteľnom postavení','people in a vulnerable position'],
  innovation: ['nová technológia alebo nový spôsob použitia','new technology or innovative use'],
  access: ['možná prekážka pri uplatnení práva, službe alebo zmluve','possible barriers to rights, services or contracts']
};
const grounds = {
  high: ['Čl. 35 ods. 1 · Uvádzate pravdepodobné vysoké riziko pre práva a slobody ľudí.',
    'Art. 35(1) · You identified a likely high risk to people’s rights and freedoms.'],
  a: ['Čl. 35 ods. 3 písm. a) · Závažné rozhodnutia vychádzajú zo systematického a rozsiahleho automatizovaného hodnotenia ľudí.',
    'Art. 35(3)(a) · Significant decisions rely on systematic and extensive automated evaluation of people.'],
  b: ['Čl. 35 ods. 3 písm. b) · Údaje podľa článku 9 alebo 10 sa spracúvajú vo veľkom rozsahu.',
    'Art. 35(3)(b) · Data covered by Article 9 or 10 are processed on a large scale.'],
  c: ['Čl. 35 ods. 3 písm. c) · Verejne prístupné miesta sa systematicky sledujú vo veľkom rozsahu.',
    'Art. 35(3)(c) · Publicly accessible areas are systematically monitored on a large scale.']
};
const textFor = locale => (sk,en)=>locale==='en'?en:sk;
const filled = str => Boolean(str?.trim());
const unknown = code => !code || code==='open';

// These word matches are prompts to review the description. They do not select
// a criterion, contribute to the signal count or establish a legal conclusion.
const normalized=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
// Criminal convictions and offences have their own rule under Article 10.
// Prefer phrases to ambiguous words such as “register”, “trest” or “conviction”.
const criminalTerms=[
  /\bpriestup(?:ok|k(?:u|y|om|ov|och|ami|ovy|ove|ova|ovom|ovych|oveho|ovej|ovym|ovymi|ovu|ovemu))\b/,
  /\b(?:register|record|registry|history)\s+of\s+(?:(?:traffic|administrative|criminal)\s+)?offen[cs]es?\b/,
  /\b(?:traffic|administrative|road traffic)\s+offen[cs]es?\b/,
  /\b(?:register|registr(?:a|i|u|om|e|ov|och|ami))\s+trestov\b/,
  /\btrestn(?:y|e|a|u|ej|om|ym|eho|emu|ych|ymi|ou|i)\s+(?:cin(?:y|a|u|om|ov|och|mi|e)?|cinnost\w*|konan\w*|stihan\w*|oznamen\w*|delikt\w*|odsuden\w*|zaznam\w*|register|registr\w*)\b/,
  /\b(?:odsuden(?:ie|ia|i|im|iam|iach|iami|y|e|a|u|ej|om|ym|eho|emu|ych|ymi|ou)|bezuhonnost(?:i|ou)?)\b/,
  /\bcriminal[\s-]+(?:convictions?|offen[cs]es?|records?|histor(?:y|ies)|proceedings?|charges?|background|sanctions?|prosecutions?)\b/,
  /\b(?:conviction|offen[cs]e)[\s-]+(?:data|records?|history|checks?)\b/
];
export const mentionsOffence=text=>criminalTerms.some(pattern=>pattern.test(normalized(text)));
// A justification for excluding Article 10 may mention what was ruled out.
// Only scan the operation and actual data description for the follow-up.
export const offenceCue=p=>mentionsOffence([p?.screening?.operation,p?.screening?.sector,p?.fields?.F13?.text,
  p?.fields?.F27?.status!=='na'&&p?.fields?.F27?.text].filter(Boolean).join(' '));
export const offenceCriteria=lang=>lang==='en'?
  'Check the national classification, the nature of the offence and the severity of the possible penalty. A domestic label alone is inconclusive (CJEU C-439/19, paras 85 and 87–94). Separately assess large-scale processing under GDPR Article 35(3)(b).':
  'Pri priestupkoch posúďte vnútroštátnu kvalifikáciu, povahu skutku a prísnosť hroziacej sankcie. Samotné označenie nerozhoduje (Súdny dvor EÚ, C-439/19, body 85 a 87–94). Osobitne posúďte veľký rozsah podľa čl. 35 ods. 3 písm. b) GDPR.';
export function criminalHint(s,locale='sk',reviewOnly=false) {
  if(reviewOnly && (s.criteria.sensitive.answer!=='no'||s.criteria.sensitive.scopeReview))return '';
  if(!mentionsOffence([s.operation,s.sector].join(' ')))return '';
  return textFor(locale)(
    'Ide o údaje o uznaní viny za trestné činy a priestupky alebo o súvisiace bezpečnostné opatrenia? Článok 10 GDPR posúďte oddelene od čl. 9. Popri právnom základe podľa čl. 6 ods. 1 preverte, či spracúvanie prebieha pod kontrolou orgánu verejnej moci alebo ho povoľuje právo EÚ či členského štátu s primeranými zárukami.',
    'Does this involve criminal convictions, offences or related security measures? Assess GDPR Article 10 separately from Article 9. Alongside a lawful basis under Article 6(1), check whether processing is under the control of an official authority or authorised by EU or Member State law with appropriate safeguards.')+' '+offenceCriteria(locale);
}
const reviewWords={
  scoring:/\b(?:skore|skorov\w*|skoruj\w*|hodnot\w*|score\w*|scoring|rank\w*|evaluat\w*|profil\w*|bodov\w*)\b/,
  decision:/\b(?:automat\w*|zamiet\w*|odmiet\w*|vyrad\w*|reject\w*|declin\w*|denied|deny)\b/,
  monitoring:/\b(?:kamer\w*|camera\w*|cctv|gps|geoloka\w*|geoloca\w*|lokalizac\w*|track\w*|sledov\w*|sledu\w*|monitor\w*|surveill\w*|dochadzk\w*|attendance|poloha|polohu|location\w*)\b/,
  sensitive:/\b(?:zdrav\w*|diagno\w*|medic\w*|health\w*|biometri\w*|odtlac\w*|fingerprint\w*|finger\s+prints?|geneti\w*|genom\w*|dna|duhovk\w*|iris|fac(?:e|ial)\s+(?:recognition|matching|identification)|rozpozna\w*\s+tvar\w*|tvarov\w*\s+biometri\w*)\b/,
  vulnerable:/\b(?:deti|detom|detmi|detoch|dieta\w*|dets\w*|malolet\w*|neplnolet\w*|ziak\w*|skolak\w*|student\w*|pacient\w*|zamestn\w*|uchadzac\w*|kandidat\w*|nabor\w*|child\w*|minors?|pupils?|patients?|staff|employee\w*|applicant\w*|candidate\w*|recruit\w*|hiring)\b/
};
export const allNegative=s=>Object.keys(labels).every(key=>s.criteria[key].answer==='no');
export function descriptionHint(s,locale='sk',checks=[]) {
  const say=textFor(locale);
  const description=normalized(s.operation);
  const criminal=criminalHint(s,locale,true);
  // Prefer a concrete scope question or a documented review to a duplicate word hint.
  const topics=Object.keys(reviewWords).filter(key=>s.criteria[key].answer==='no' && !s.criteria[key].scopeReview &&
    ((key==='sensitive' && criminal) || (!checks.some(item=>item.scopeKey===key) && reviewWords[key].test(description))));
  if(!topics.length) return '';
  if(criminal && topics.length===1)return say(
    'Podľa slov v opise ešte preverte odpoveď „Nie“ pri citlivých alebo veľmi osobných údajoch. ',
    'Based on the wording of your description, review the “No” answer for sensitive or highly personal data. ')+criminal;
  return say('Niektoré slová v opise naznačujú, že treba preveriť záporné odpovede. Témy na kontrolu · ',
    'Some words in the description suggest a second look at your negative answers. In particular, review ')+
    topics.map(key=>say(...labels[key])).join(', ')+say('. Ide o slovnú pomôcku. Význam viet posúďte sami.',
      '. This is a keyword hint. Check what the text actually means.')+(criminal?' '+criminal:'');
}
export const screeningLimit=locale=>textFor(locale)(
  'Odporúčanie vychádza z označených možností. Aplikácia neporovnala vecný význam odpovedí s opisom operácie ani neoverila odkazy.',
  'The guidance is based on your selections. The app has not checked whether the answers match the meaning of the description or verified the sources.');
export const genericSource=text=>/^(?:internet|web|www|online|google|n\/?a|none|ziadny|-)$/u.test(normalized(text).trim().replace(/[.!?]+$/,''));
export const genericReason=text=>/^(?:netyka sa(?: nas| ma)?|neuplatnuje sa|n\/?a|not applicable|does not apply(?: to us)?|no|nie|-)$/u.test(normalized(text).trim().replace(/[.!?]+$/,''));

// A human may take the final decision in (a). A private message alone
// does not establish that the data fall under Art. 9 or 10 in (b).
function inconsistentFacts(s) {
  const absent = k=>s.criteria[k].answer==='no';
  return [
    s.legal.a.answer==='yes' && absent('scoring') && 'a',
    s.legal.b.answer==='yes' && (absent('sensitive') || absent('scale')) && 'b',
    s.legal.c.answer==='yes' && (absent('monitoring') || absent('scale')) && 'c'
  ].filter(Boolean);
}
export function adviceConflict(s,locale='sk') {
  const say=textFor(locale);
  const mismatch=inconsistentFacts(s);
  if(mismatch.length) {
    const details={
      a:say('hodnotenie ľudí','evaluation of people'),
      b:say('druhy údajov a ich rozsah','data types and scale'),
      c:say('sledovanie a jeho rozsah','monitoring and its scale')
    };
    return say('Porovnajte signály rizika s čl. 35 ods. 3. Odpovede sa rozchádzajú. Overte ',
      'Compare the risk signals with Art. 35(3). The answers conflict. Check ')+mismatch.map(k=>details[k]).join(', ')+'.';
  }
  if(s.legal.high.answer==='no' && ['a','b','c'].some(k=>s.legal[k].answer==='yes'))
    return say('Podľa čl. 35 ods. 3 ste označili povinný prípad. Overte, prečo ste pritom vylúčili pravdepodobné vysoké riziko.',
      'You marked a mandatory case under Art. 35(3). Review why you also ruled out a likely high risk.');
  return '';
}

export function screenAdvice(s,locale='sk',gaps=[]) {
  const say=textFor(locale);
  const yes=k=>s.legal[k].answer==='yes';
  const signals=Object.keys(labels).filter(k=>s.criteria[k].answer==='yes');
  const reasons=Object.keys(grounds).filter(yes).map(k=>say(...grounds[k]));
  const checks=[];
  const check=(step,text)=>checks.push({step,text});
  if(s.platform==='yes') {
    reasons.push(platformGround(s,locale));
    if(s.legal.high.answer==='no')check(3,say(
      'Porovnajte zápornú odpoveď o vysokom riziku s potvrdenou platformovou prácou.',
      'Compare the negative answer about high risk with the confirmed platform work.'));
  } else if(s.platform==='open'||(!s.platform && platformCue(s)))check(4,platformCheck(locale));
  const mismatch=adviceConflict(s,locale);
  if(mismatch) check(3,mismatch);

  // The legislative DPIA exception is different from using an earlier DPIA.
  const law=yes('law');
  const exception=law && yes('prior') && s.legal.extra.answer==='no';
  const nationalDuty=law && yes('prior') && yes('extra');
  const possibleException=law && s.legal.prior.answer!=='no' && !yes('extra');
  const nationalQuestion=law && !yes('prior') && yes('extra');
  if(nationalDuty) reasons.push(say('Čl. 35 ods. 10 · Podľa vašej kontroly štát vyžaduje vlastnú DPIA aj napriek posúdeniu pri prijatí predpisu.',
    'Art. 35(10) · You report a national requirement for a DPIA even after the assessment made when the law was adopted.'));
  if(possibleException) check(3,say('Čl. 35 ods. 10 · Overte, či predpis upravuje presne túto operáciu, pri jeho prijatí ju už posúdili a štát nežiada ďalšiu DPIA.',
    'Art. 35(10) · Verify that the law covers this exact operation, it was assessed when the law was adopted and the Member State requires no further DPIA.'));
  if(nationalQuestion) check(3,say('Overte vnútroštátnu požiadavku a jej právny základ. Pokrytie posúdením pri prijatí predpisu nie je potvrdené.',
    'Verify the national requirement and its legal basis. Coverage by an assessment when the law was adopted is unconfirmed.'));

  const excluded=s.countries.some(c=>c.excluded==='yes');
  if(!s.countries.length) check(4,say('Vyberte príslušný štát a overte zoznamy dozorného orgánu podľa čl. 35 ods. 4 a 5.',
    'Add the relevant country and check the authority’s lists under Art. 35(4) and (5).'));
  s.countries.forEach((c,i)=>{
    const place=(c.country.trim() || say('Štát č. ','Country ')+(i+1))+' · ';
    if(c.required==='yes') reasons.push(place+say('Podľa vás operácia spadá pod zoznam povinných DPIA podľa čl. 35 ods. 4.',
      'You matched this operation to the mandatory DPIA list under Art. 35(4).'));
    if(c.excluded==='yes') check(4,place+(c.required==='yes'?
      say('Označili ste oba zoznamy. Preverte, ktoré podmienky sa vzťahujú na túto operáciu.',
        'You selected both lists. Check which conditions apply to this operation.'):
      say('Overte všetky podmienky zoznamu podľa čl. 35 ods. 5. Platí iba v uvedenom rozsahu.',
        'Verify all conditions of the Art. 35(5) list. It applies only within its stated scope.')));
    if(unknown(c.required) || unknown(c.excluded)) check(4,place+say('Preverte zoznamy podľa čl. 35 ods. 4 a 5 vrátane podmienok použitia.',
      'Check the Art. 35(4) and (5) lists, including their conditions.'));
    else if(![c.country,c.authority,c.scope,c.source,c.date,c.reason].every(filled)) check(4,place+say(
      'Doplňte údaje o úrade, rozsahu a kontrole zoznamov vrátane zdroja, dátumu a dôvodu.',
      'Document the authority, scope and list checks, including source, date and reasons.'));
  });

  // Even a single WP248 criterion can be decisive. Only explicit grounds can
  // produce "required". Conflicts and possible exceptions need a scope check.
  const direct=reasons.length>0;
  for(const key of signals) {
    const name=say(...labels[key]);
    const criterion=Object.keys(labels).indexOf(key)+1;
    reasons.push(name[0].toLocaleUpperCase(locale)+name.slice(1)+' · WP248 rev.01, '+say('kritérium ','criterion ')+criterion);
  }
  if(yes('previous')) reasons.push(say('Porovnajte staršiu DPIA s týmto použitím. Overte rovnaký účel, rozsah aj riziká a doplňte rozdiely.',
    'Compare the earlier DPIA with this use. Check purpose, scope and risks and assess any changes.'));

  // Show targeted checks. Retain the full, separate completeness checklist
  // for the record. Author, date and the manual outcome cannot change advice.
  const hasCheck=step=>checks.some(c=>c.step===step);
  if(![s.controller,s.operation,s.sector].every(filled)) check(1,say(
    'Uveďte prevádzkovateľa, účel a spôsob spracúvania aj odvetvie.',
    'Identify the controller, purpose, processing and sector.'));
  const openSignals=Object.keys(labels).filter(k=>unknown(s.criteria[k].answer));
  if(openSignals.length) check(2,openSignals.length>3?
    say('Doplňte odpovede pri neoverených signáloch rizika.','Review the unanswered risk signals.'):
    say('Preverte tieto signály · ','Review these signals · ')+openSignals.map(k=>say(...labels[k])).join(', ')+'.');
  const cases=['a','b','c'].filter(k=>unknown(s.legal[k].answer));
  if(cases.length) {
    const facts={
      a:say('závažné rozhodnutia založené na systematickom a rozsiahlom automatizovanom hodnotení ľudí',
        'significant decisions based on systematic and extensive automated evaluation of people'),
      b:say('veľký rozsah spracúvania práve pri údajoch podľa článku 9 alebo 10',
        'large-scale processing specifically of data under Article 9 or 10'),
      c:say('systematické sledovanie verejne prístupných miest vo veľkom rozsahu',
        'systematic monitoring of publicly accessible areas on a large scale')
    };
    check(3,say('Podľa čl. 35 ods. 3 overte, či ide o ','Under Art. 35(3), check for ')+
      cases.map(k=>facts[k]).join(', ')+'.');
  }
  if(unknown(s.legal.high.answer)) check(3,say(
    'Hrozí vysoké riziko? Zvážte, komu môže spracúvanie uškodiť, aká vážna by bola ujma a aká je jej pravdepodobnosť.',
    'Is there a likely high risk? Consider who could be harmed, how seriously and how likely this is.'));
  if(unknown(s.legal.law.answer)) check(3,say('Overte, či konkrétnu operáciu upravuje predpis podľa čl. 35 ods. 10.',
    'Check whether a law covers this operation under Art. 35(10).'));
  if(unknown(s.legal.previous.answer)) check(3,say('Zistite, či využijete staršie posúdenie.',
    'Check whether an existing assessment will be used.'));
  const scopeGaps=gaps.filter(gap=>gap.scopeKey).sort((a,b)=>Number(b.scopeKey==='sensitive')-Number(a.scopeKey==='sensitive'));
  const guideConflict=scopeGaps.some(gap=>gap.guideField);
  for(const gap of scopeGaps)checks.push({step:gap.step,text:gap.message,scopeKey:gap.scopeKey});
  for(const gap of gaps) if(gap.step>=1 && gap.step<=4 && !hasCheck(gap.step)) check(gap.step,gap.message);
  if(!hasCheck(2) && Object.values(s.criteria).some(row=>!filled(row.reason)))
    check(2,say('Doplňte dôvody pri signáloch rizika.','Add the reasons for the risk signals.'));
  const incompleteLaw=Object.entries(s.legal).some(([k,row])=>{
    if(!law && ['prior','extra'].includes(k)) return [row.answer,row.reason,row.source].some(filled);
    const needsSource=(['law','prior','previous'].includes(k) && yes(k)) || (k==='extra' && row.answer==='no');
    return unknown(row.answer) || !filled(row.reason) || (needsSource && !filled(row.source));
  });
  if(incompleteLaw && (!hasCheck(3) || exception)) check(3,say('Overte odpovede, dôvody a zdroje k pravidlám GDPR.',
    'Check the GDPR answers, reasons and evidence.'));

  const reconcile=inconsistentFacts(s).length>0 || possibleException || excluded;
  const kind=reconcile ? 'unclear' : direct ? 'required' : signals.length>=2 ? 'recommend' :
    checks.length ? 'unclear' : 'none';
  const reviewOnly=kind==='unclear' && (exception || excluded || nationalQuestion)
    && !incompleteLaw && !mismatch && !gaps.some(g=>g.step<5)
    && !openSignals.length && !hasCheck(1) && !hasCheck(2) && !!s.countries.length
    && s.countries.every(c=>!unknown(c.required) && !unknown(c.excluded)
      && !(c.required==='yes' && c.excluded==='yes') && [c.country,c.authority,c.scope,c.source,c.reason,c.date].every(filled));
  let [title,summary,next]={
    required:[
      say('Podľa vašich odpovedí je DPIA povinná','Your answers indicate a DPIA is required'),
      say('Označili ste konkrétny dôvod povinnosti. Overte jeho rozsah a prípadné výnimky.',
        'You identified a specific ground for a DPIA. Check its scope and any exceptions.'),
      say('Pred začatím spracúvania vykonajte DPIA a zaznamenajte rozhodnutie prevádzkovateľa.',
        'Carry out a DPIA before processing and record the controller’s decision.')],
    recommend:[
      say('Odporúčame vykonať DPIA','We recommend carrying out a DPIA'),
      say('V odpovediach sa stretáva viacero rizík pre ľudí. Ich kombinácia spravidla odôvodňuje DPIA. Samotný počet signálov neurčuje zákonnú povinnosť.',
        'Your answers identify several risk indicators. In combination they usually warrant a DPIA. Their number alone does not establish a legal duty.'),
      say('Pokračujte do úplnej DPIA. Ak sa rozhodnete inak, vysvetlite prečo vzhľadom na riziká pre ľudí.',
        'Continue to the full DPIA. If you decide otherwise, explain why in light of the risks to people.')],
    unclear:[
      say('Potrebujeme viac informácií','More information is needed'),
      reconcile ? say('Pred záverom treba preveriť, ktoré pravidlá sa vzťahujú na túto operáciu.',
        'Check which rules apply to this operation before drawing a conclusion.') :
        say('Niektoré odpovede alebo podklady chýbajú. Zatiaľ nemožno vylúčiť povinnosť vykonať DPIA.',
          'Some facts or evidence are missing. A mandatory DPIA cannot yet be ruled out.'),
      say('Preverte uvedené body. Ak pochybnosti pretrvávajú, odporúčame vykonať DPIA.',
        'Check the points listed. If in doubt, we recommend carrying out a DPIA.')],
    none:[
      say('Z označených odpovedí nevyplýva dôvod povinnej DPIA','Your selections do not indicate a ground for a mandatory DPIA'),
      say('V odpovediach neuvádzate pravdepodobné vysoké riziko ani iný dôvod povinnosti. Spracúvanie tým nie je schválené.',
        'Your answers indicate no likely high risk or other mandatory ground. This does not authorise processing.'),
      say('Zdôvodnite záver a určte, pri akej zmene ho znovu posúdite.',
        'Record the reasons for your conclusion and the changes that would trigger a review.')]
  }[kind];
  if(guideConflict && kind==='unclear') {
    title=say('Porovnajte screening s DPIA','Compare screening with the DPIA');
    summary=say('Odpovede si odporujú. Pred použitím záveru preverte údaje v oboch častiach.',
      'The answers conflict. Check both records before relying on the conclusion.');
    next=say('V kroku 2 screeningu opravte odpoveď alebo otvorte príslušný krok DPIA. Pri neistote zvoľte „Preverujeme“.',
      'In screening step 2, correct the answer or open the related DPIA step. If unsure, choose “Under review”.');
  } else if(scopeGaps.length && kind==='unclear') {
    title=say('Preverte odpovede podľa rozsahu','Check the answers against the scope');
    summary=say('Povinnosť vykonať DPIA zostáva otvorená. Preverte odpovede „Nie“ v týchto oblastiach',
      'The need for a DPIA remains open. Check the “No” answers in these areas')+
      ' · '+scopeGaps.map(gap=>say(...labels[gap.scopeKey])).join(', ')+'.';
    next=say('V kroku 2 upravte odpoveď alebo doložte, prečo platí. Pri neistote zvoľte „Preverujeme“.',
      'In step 2, change your answer or document why it applies. If unsure, choose “Under review”.');
  }
  if(reviewOnly) {
    title=say('Overte rozsah uplatnenia pravidiel','Review the scope of the applicable rules');
    summary=exception ? say('Vaše odpovede naznačujú, že by sa mohla uplatniť výnimka podľa čl. 35 ods. 10. Posúďte jej rozsah s príslušnými podkladmi.',
      'Your answers suggest that the Art. 35(10) exception may apply. Check its scope against the underlying evidence.') :
      say('Podklady ste zaznamenali. Posúďte, či sa pravidlá príslušného štátu vzťahujú presne na túto operáciu.',
        'You have recorded the evidence. Check whether the national rules cover this specific operation.');
    next=say('Zaznamenajte vlastný záver s konkrétnymi podmienkami a odkazom na podklad.',
      'Record the controller’s conclusion with the applicable conditions and a reference to the evidence.');
  }
  if(signals.length===1 && !direct) reasons.push(say('Aj jedno kritérium môže stačiť. Zvážte jeho možné dôsledky pre ľudí.',
    'Even one criterion may be enough. Consider its possible effects on people.'));
  if(!reasons.length && kind==='none') reasons.push(say('V odpovediach nie je označený prípad podľa čl. 35 ods. 1, 3 ani 4.',
    'No case under Art. 35(1), (3) or (4) was selected.'));
  let warning='';
  if(s.outcome==='exempt' && (!exception || incompleteLaw)) warning=say(
    'Pre zvolenú výnimku podľa čl. 35 ods. 10 chýba potvrdenie podmienok alebo zdrojov.',
    'Your selected Art. 35(10) exception lacks confirmation of the conditions or sources.');
  else if(['unnecessary','voluntary'].includes(s.outcome) && direct) warning=say(
    'Zvolený záver sa rozchádza s označeným dôvodom povinnej DPIA. Overte rozsah a výnimky.',
    'The selected conclusion conflicts with an indicated mandatory ground. Check scope and exceptions.');
  else if(guideConflict) warning=say(
    'Pred potvrdením záveru odstráňte rozpory medzi screeningom a DPIA.',
    'Resolve the conflicting screening and DPIA answers before confirming the conclusion.');
  else if(['unnecessary','voluntary','exempt'].includes(s.outcome) && scopeGaps.length) warning=say(
    'Záver zatiaľ nepovažujte za overený. Porovnajte záporné odpovede s rozsahom v kroku 2.',
    'This conclusion still needs review. Compare the negative answers with the scope in step 2.');
  else if(s.outcome==='unnecessary' && kind==='recommend') warning=say(
    'Vysvetlite, prečo súbeh týchto signálov vo vašom prípade zrejme nepovedie k vysokému riziku.',
    'Explain why these signals together are unlikely to result in a high risk in your case.');
  else if(['unnecessary','voluntary'].includes(s.outcome) && kind==='unclear') warning=say(
    'Pred potvrdením záveru preverte otvorené body. Zatiaľ nemožno spoľahlivo vylúčiť povinnosť vykonať DPIA.',
    'Review the open points before confirming your conclusion. A mandatory DPIA cannot yet be ruled out.');
  else if(s.outcome==='required' && kind==='none') warning=say(
    'Uveďte konkrétny dôvod povinnosti a skontrolujte odpovede.',
    'Identify the specific mandatory ground and check the answers.');
  return {kind,title,summary,reasons,checks,next,warning,reviewOnly};
}
