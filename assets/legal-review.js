// Structured prompts describe what is documented. They cannot validate legal advice.
import {purposeGapGroups} from './purposes.js';
import {needsLaw} from './assessment.js';

const labels=[
  ['Záujem','Interest'],['Nevyhnutnosť','Necessity'],['Vyváženie a záruky','Balance and safeguards'],
  ['Odkaz na posúdenie','Assessment reference'],['Rozsah posúdenia','Assessment scope'],['Výsledok posúdenia','Assessment outcome']
];
export const interestLabels=lang=>labels.map(pair=>pair[lang==='en'?1:0]);
const sayIn=lang=>(sk,en)=>lang==='en'?en:sk;
const documented=v=>!!v?.trim();
const chose=(p,id,key)=>p.fields[id].status!=='na' && p.fields[id].choices.includes(id+'-'+key);
export function interestRequired(p){
  return p.purposes?.some(x=>x.basis==='f') || chose(p,'F25','06') ||
    p.guide?.signals?.F25==='yes' || (p.fields.F26.status!=='na' && p.fields.F26.choices.length>0);
}
export function interestGap(p,lang='sk'){
  if(!interestRequired(p) || p.purposes?.some(x=>x.basis==='f'))return '';
  const say=sayIn(lang);
  const a=p.fields.F26;
  if(a.status==='na')return say('Overte vylúčenie oprávneného záujmu pri zvolenom základe.','Review the exclusion against the selected legitimate interest.');
  // The helper writes labelled paragraphs into the original answer. Parse
  // explicit headings in either language, never infer balancing from keywords.
  const lines=a.text.split(/\r?\n/);
  const found=labels.map(pair=>lines.some(line=>pair.some(name=>{
    const prefix=line.trim().slice(0,name.length);
    return prefix.toLowerCase()===name.toLowerCase() && /^\s*[:·]\s*\S/u.test(line.trim().slice(name.length));
  })));
  const parts=found.slice(0,3), external=found.slice(3);
  if(parts.every(Boolean)||external.every(Boolean))return '';
  const start=external.some(Boolean)?3:0;
  const missing=interestLabels(lang).slice(start,start+3).filter((_,i)=>!found[start+i]);
  return say('Oprávnený záujem · doplňte cez pomôcku alebo použite odkaz na celé posúdenie. Chýba ',
    'Legitimate interests · use the helper or reference a complete assessment. Missing ')+missing.join(', ')+'.';
}
export const exceptionOptions=lang=>{
  const say=sayIn(lang);
  return {
    '':say('Vyberte stav overenia','Select review status'),
    uncertain:say('Výnimku ešte preverujeme','Exception under review'),
    none:say('Výnimka sa neuplatní','No exception applies'),
    contract:say('Nevyhnutnosť pre zmluvu · ods. 2 písm. a)','Contractual necessity · paragraph 2(a)'),
    law:say('Povoľuje právo EÚ alebo členského štátu · ods. 2 písm. b)','Authorised by EU or Member State law · paragraph 2(b)'),
    explicit:say('Výslovný súhlas · ods. 2 písm. c)','Explicit consent · paragraph 2(c)')
  };
};
export function significantDecision(p){
  const c=p.guide?.cues;
  return (c?.effect==='yes' || chose(p,'F33','02')) && (c?.automated==='yes' || chose(p,'F33','01'));
}
export const approvalMismatch=p=>significantDecision(p) && p.fields.F19.status!=='na' && p.guide?.signals?.F19==='no';
export const approvalQuestion=lang=>sayIn(lang)(
  'V kroku 2 systém bez schválenia nič nezmení ani neodošle. V kroku 9 môže rozhodnutie nadobudnúť účinok bez ľudského posúdenia. Ide o rovnaký úkon? Vysvetlite rozdiel alebo opravte odpoveď.',
  'In step 2 the system cannot change or send anything without approval. In step 9 a decision may take effect without human review. Is it the same action? Explain the difference or correct the answer.');
export function exceptionGap(p,lang='sk'){
  if(!significantDecision(p))return '';
  const say=sayIn(lang), a=p.guide?.automation;
  if(a?.basis==='none') return say('Čl. 22 · podľa záznamu chýba výnimka. V tejto podobe rozhodovanie nespúšťajte.',
    'Article 22 · no exception applies according to the record. Do not start this decision-making as designed.');
  if(!a?.basis || a.basis==='uncertain')return say('Automatizované rozhodnutie so závažným účinkom · overte výnimku podľa čl. 22 ods. 2 a záruky.',
    'Automated decision with a significant effect · verify the Article 22(2) exception and safeguards.');
  if(!documented(a.conditions))return say('Čl. 22 · doložte podmienky výnimky a záruky pre ľudí.',
    'Article 22 · document the conditions of the exception and safeguards for individuals.');
  return '';
}
export function legalWarnings(p,lang='sk'){
  const say=sayIn(lang),rows=[];
  const add=(id,message)=>{if(message)rows.push({id,message});};
  const basis=p.fields.F25, facts=p.guide?.facts;
  const gaps=id=>purposeGapGroups(p,id);
  const names=(id,all=false)=>{
    const selected=all?p.purposes||[]:gaps(id).map(v=>p.purposes[v.index]);
    const titles=selected.map(row=>row?.name?.trim()).filter(Boolean);
    return titles.length?' · '+titles.join(', '):'';
  };
  if(basis.status!=='answered' || (!documented(basis.text) && !p.purposes?.length) ||
    (needsLaw(basis.choices) && (!documented(facts?.law)||!documented(facts?.link))) ||
    p.guide?.routing?.F25?.stale || gaps('F25').length)
    add('F25',say('Právny základ · zatiaľ nedoložený alebo neposúdený','Legal basis · evidence or assessment outstanding')+names('F25',!gaps('F25').length));
  if((chose(p,'F25','01')||p.purposes?.some(x=>x.basis==='a')) &&
      (p.fields.F36.status!=='answered' || !documented(p.fields.F36.text) && !documented(p.fields.F36.refs) ||
        p.guide?.routing?.F36?.stale))
    add('F36',say('Súhlas · doložte slobodnú voľbu, prejav súhlasu a možnosť odvolania. Samotné uzavretie zmluvy nestačí.',
      'Consent · document free choice, the act of consent and withdrawal. Entering a contract alone is insufficient.'));
  if(interestRequired(p)){
    const gap=interestGap(p,lang);
    if(gap||gaps('F26').length||p.fields.F26.status!=='answered'||p.guide?.routing?.F26?.stale)
      add('F26',(gap||say('Oprávnený záujem · overte úplnosť a výsledok posúdenia.',
        'Legitimate interests · check completeness and outcome.'))+names('F26'));
  }
  add('F33',exceptionGap(p,lang));
  if(approvalMismatch(p)&&!documented(p.guide?.automation?.distinction))add('F33',approvalQuestion(lang));
  return rows;
}
export function legalStatement(p,id,lang='sk'){
  const say=sayIn(lang);
  const a=p.guide?.automation;
  const notes=[];
  if(id==='F25' && (p.fields.F25.text.trim()||p.fields.F25.choices.length||p.purposes?.length))
    notes.push(say('Aplikácia kontroluje vyplnenie. Použiteľnosť právneho základu a splnenie jeho podmienok posudzuje prevádzkovateľ.',
      'The app checks completion. The controller assesses the applicability and conditions of each legal basis.'));
  if(id==='F25' && needsLaw(p.fields.F25.choices))notes.push(say(
    'Overte, čo citované ustanovenie prevádzkovateľovi ukladá alebo zveruje a prečo sú na to údaje potrebné.',
    'Check what the cited provision requires or entrusts to the controller and why these data are necessary.'));
  if(id==='F19' && approvalMismatch(p))notes.push(a?.distinction?.trim() ?
    say('Rozdiel medzi schválením úkonu a posúdením rozhodnutia je vysvetlený v kroku 9.',
      'The difference between action approval and review of the decision is explained in step 9.') : approvalQuestion(lang));
  if(id==='F33' && a) {
    if(!significantDecision(p) && (a.basis||a.conditions.trim()))notes.push(say('Skorší zápis k čl. 22 · overte použiteľnosť pri aktuálnych odpovediach.',
      'Previous Article 22 entry · check applicability to current answers.'));
    if(a.basis)notes.push(say('Čl. 22 ods. 2','Article 22(2)')+' · '+exceptionOptions(lang)[a.basis]);
    if(a.conditions.trim())notes.push(say('Podmienky a záruky','Conditions and safeguards')+' · '+a.conditions);
    if(a.distinction.trim())notes.push(say('Vysvetlenie krokov 2 a 9','Explanation of steps 2 and 9')+' · '+a.distinction);
  }
  if(['F25','F26','F33'].includes(id))notes.push(...legalWarnings(p,lang).filter(x=>x.id===id || id==='F25'&&x.id==='F36').map(x=>x.message));
  return notes.join('\n');
}
