import {usesAI,hasType,profileText,profileGap,scopeAudit} from './profile.js';
// Additional reading is independent of the versioned DPIA template and its field IDs.
// Only these static links may appear in the legal supplement. No project data in URLs.
import {h} from './ui.js';

export const scopeText=(lang,p)=>!usesAI(p)?(lang==='en'?'AgentDPIA is an independent GDPR assessment tool. Neither the application nor its output represents a supervisory authority or the EDPB.':'AgentDPIA je nezávislá pomôcka na posúdenie podľa GDPR. Aplikácia ani jej výstupy nepredstavujú stanovisko dozorného orgánu alebo EDPB.'):lang==='en'?
  'AgentDPIA supports GDPR assessments. Check prohibitions and risk classification under the EU AI Act (EU) 2024/1689 separately. This independent project and its outputs are neither official tools nor opinions of the Slovak data protection authority, the EDPB or any other authority.':
  'AgentDPIA slúži na posúdenie podľa GDPR. Zákazy a klasifikáciu rizika podľa aktu o umelej inteligencii (EÚ) 2024/1689 overte samostatne. Ide o nezávislý projekt autora. Aplikácia ani jej výstupy nie sú nástrojom ani stanoviskom ÚOOÚ SR, EDPB či iného orgánu.';
const external=(label,href)=>h('a',{href,target:'_blank',rel:'noopener noreferrer',referrerpolicy:'no-referrer'},label);
export const feedback=lang=>external(lang==='en'?'Report a bug on GitHub (public, no personal data or backups)':
  'Nahlásiť chybu na GitHube (verejne, bez osobných údajov a záloh)','https://github.com/agent-dpia/agent-dpia.github.io/issues');
const checked='2026-12-22';
const links=[
  ['VIDEO','https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf#page=28',
    'EDPB 3/2019 · kamerové zariadenia, oddiely 8 – 10, s. 28 – 32 · prijaté 29. 1. 2020, oprava v2.1 podľa s. 2',
    'EDPB 3/2019 · video devices, sections 8–10, pp. 28–32 · adopted 29 Jan 2020, correction v2.1 per p. 2'],
  ['CONSENT','https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf#page=9',
    'EDPB 05/2020 · v1.1 · oddiel 3.1.1, body 21 – 23 · sloboda súhlasu v práci',
    'EDPB 05/2020 · v1.1 · § 3.1.1, paras 21–23 · freely given consent at work'],
  ['INTEREST','https://www.edpb.europa.eu/system/files/2026-11/edpb_guidelines_202401_legitimateinterest_v2_en.pdf#page=8',
    'EDPB 1/2024 · prijatá v2.0, 10. 11. 2026 · oddiely 2.1 – 2.3 · test oprávneného záujmu',
    'EDPB 1/2024 · adopted v2.0, 10 Nov 2026 · §§ 2.1–2.3 · legitimate interest test'],
  ['MODELS','https://www.edpb.europa.eu/system/files/documents/2024-12/edpb_opinion_202428_ai-models_en.pdf#page=14',
    'EDPB · stanovisko 28/2024 · oddiely 3.2 – 3.4 · anonymita modelu, oprávnený záujem a zákonnosť',
    'EDPB Opinion 28/2024 · §§ 3.2–3.4 · model anonymity, legitimate interest and lawfulness'],
  ['SCORING','https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A62021CJ0634',
    'Súdny dvor EÚ · rozsudok C-634/21 SCHUFA · bod 73 · rozhodujúci vplyv úverového skóre podľa čl. 22',
    'CJEU judgment C-634/21 SCHUFA · para 73 · decisive reliance on a credit score under Art. 22'],
  ['SK35','https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf',
    'Slovensko · ÚOOÚ SR · zoznam podľa čl. 35 ods. 4 GDPR, s. 1 – 3 · skontrolujte podmienky jednotlivých položiek',
    'Slovakia · supervisory authority list under GDPR Art. 35(4), pp. 1–3 · check the conditions of each entry'],
  ['SK13','https://www.slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2001/311',
    'Slovensko · Zákonník práce č. 311/2001 Z. z. § 13 ods. 4 · pri monitorovaní zamestnancov overte účinné znenie',
    'Slovakia · Labour Code No 311/2001, § 13(4) · check the applicable text for employee monitoring'],
  ['AIA','https://eur-lex.europa.eu/eli/reg/2024/1689',
    'Samostatne · nariadenie (EÚ) 2024/1689 · čl. 5, 6, príloha III · mimo rozsahu tejto DPIA',
    'Separate review · Regulation (EU) 2024/1689 · Arts. 5, 6, Annex III · outside this DPIA']
];
export const legalLinks=lang=>links.map(([id,url,sk,en])=>({id,url,label:lang==='en'?en:sk,checked}));
export function registerPanel(lang,ids=null) {
  const en=lang==='en';
  const items=legalLinks(lang).filter(x=>!ids || ids.includes(x.id));
  const content=h('div',{class:'supplemental-links'},
    h('p',{class:'hint'},(en?'Additional references checked on ':'Doplňujúce odkazy overené ')+checked+
      (en?'. Apply national sources only where relevant. Check the current text before relying on it.':'. Národné zdroje použite podľa príslušnej krajiny. Pred použitím skontrolujte aktuálne znenie.')),
    h('ul',{},items.map(row=>h('li',{},external(row.label,row.url)))));
  if(!ids) return h('section',{},h('h2',{},en?'Supplement to the source register':'Doplnok registra zdrojov'),content);
  return h('details',{class:'simple-reference'},h('summary',{},en?'Additional legal sources':'Doplňujúce právne zdroje'),content);
}
const relevant={
  F14:['MODELS','AIA'],F09:['SK35','AIA'],F13:['SK13','CONSENT'],F25:['CONSENT','INTEREST','MODELS','SCORING'],
  F26:['INTEREST','MODELS'],F33:['SCORING'],F32:['SCORING','SK13'],F38:['SK13'],F43:['SCORING','MODELS'],F51:['CONSENT','SK13']
};
const applicable=(id,p)=> !p?.profile || (id==='VIDEO'?hasType(p,'camera'):usesAI(p)||!['MODELS','AIA'].includes(id));
export function relevantLinks(id,lang,p){
  const shown=(relevant[id]||[]).filter(key=>applicable(key,p));
  if(hasType(p,'camera') && ['F14','F19','F09','F20','F23','F25','F26','F28','F32','F38','F43','F47'].includes(id))shown.push('VIDEO');
  return shown.length?registerPanel(lang,shown):null;
}
export function employmentConsent(p,forConsent=false) {
  const field=p.fields.F25;
  if(field.status==='na') return false;
  const consent=forConsent || field.choices.includes('F25-01') || (p.purposes||[]).some(row=>row.basis==='a') ||
    /\bconsent\b|súhlas|6\s*\(1\)\s*\(a\)/iu.test(field.text);
  return consent && (p.guide?.drafting?.hiring===true || p.fields.F14.choices.includes('F14-06') ||
    p.fields.F13.choices.some(x=>['F13-08','F13-12','F13-14'].includes(x)) ||
    /zamestnan|uchádza|kandidát|nábor|employee|applicant|recruit|staff |candidate|hiring/iu.test(
      [p.screening?.operation,p.fields.F13.text,p.fields.F14.text,field.text,...(p.purposes||[]).map(row=>row.name)].join(' ')));
}
export const consentNote=lang=>lang==='en'?
  'Employees and applicants may feel unable to refuse. Check the power imbalance. Can they refuse or withdraw without disadvantage? Document the choice and consider another lawful basis. EDPB 05/2020, paras 21–23. The applicant example is an editorial application.':
  'Zamestnanci a uchádzači môžu byť pod tlakom. Preverte nerovnováhu vo vzťahu. Môžu súhlas odmietnuť alebo odvolať bez ujmy? Zdokumentujte ich možnosti a posúďte aj iný právny základ. EDPB 05/2020, body 21 – 23. Príklad s uchádzačmi je aplikáciou autorov.';
export function reportNotes(p,mode,lang) {
  const parts=[];
  if(p.profile){
    parts.push('**'+(lang==='en'?'Processing in scope':'Posudzované spracúvanie')+'** · '+profileText(p,lang));
    if(profileGap(p,lang))parts.push('**'+profileGap(p,lang)+'**');
    if(mode==='audit'||mode==='all') parts.push(scopeAudit(p,lang));
  }
  parts.push(scopeText(lang,p));
  if(!p.screenOnly && mode!=='screening' && employmentConsent(p)) parts.push(consentNote(lang));
  if(!p.screenOnly && (mode==='audit'||mode==='all'))parts.push(
    '**'+(lang==='en'?'Supplement to the source register':'Doplnok registra zdrojov')+' · '+checked+'**\n\n'+
    legalLinks(lang).filter(x=>applicable(x.id,p)).map(x=>'- ['+x.label+']('+x.url+')').join('\n'));
  return parts.join('\n\n');
}
