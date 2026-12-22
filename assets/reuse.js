// Shared inputs are local to one assessment. Control plans are keyed by the
// existing control ID. A projection never changes an answer or a test result.
import {knownFor,substantiveText} from './known.js';

export const prompts={
  people:['F17','Odhad počtu rôznych ľudí a zdroj','Estimated number of distinct people and source'],
  duration:['F17','Trvanie a fázy spracúvania','Duration and phases of processing'],
  limits:['F17','Objem údajov, súbežné úlohy a limity','Data volume, concurrent tasks and limits'],
  analyst:['F07','Kto pripravuje túto DPIA?','Who is preparing this DPIA?'],
  revision:['F06','Verzia posúdenia','Assessment version'],
  signoff:['F11','Kto overí úplnosť posúdenia a kedy?','Who will check completeness and when?']
};
export const keysFor=id=>Object.keys(prompts).filter(k=>prompts[k][0]===id);
export function initReuse(p){
  return p.guide.reuse??={values:{},plans:{},refs:{}};
}
export function reuseInput(p,id) {
  const x=p.guide?.reuse;
  return [keysFor(id).map(k=>x?.values[k]),x?.refs[id],id==='F49'?x?.plans||{}:undefined];
}
const ok=v=>!!substantiveText(v);
export const planFor=(p,c)=>p.guide?.reuse?.plans[c.id]||{due:'',proof:''};

export function sharedFor(p,id,lang='sk',includeExcluded=false){
  if(!p.guide || !includeExcluded && p.fields[id].status==='na') return [];
  const en=lang==='en', list=[];
  const add=(source,key,label,v)=>{if(typeof v==='string' && v.trim()) list.push({source,key,label,value:v.trim()});};
  for(const key of keysFor(id)) add(id,key,prompts[key][en?2:1],p.guide.reuse?.values[key]);
  if(id==='F07'||id==='F49') p.controls.forEach((c,i)=>{
    const prefix=(en?'Safeguard ':'Opatrenie ')+(i+1)+' · ';
    if(id==='F07') add('F47','control:'+c.id+':verifier',prefix+(en?'Verification by':'Overenie vykoná'),c.verifier);
    else {
      const plan=planFor(p,c);
      add('F47','control:'+c.id+':due',prefix+(en?'Planned verification date':'Plánovaný termín overenia'),plan.due);
      add('F47','control:'+c.id+':proof',prefix+(en?'Expected evidence':'Očakávaný doklad'),plan.proof);
    }
  });
  return list;
}

// A reviewer selects the whole fact or an exact excerpt. Keep the original
// text in the language selected at the time, even if the UI language changes.
// Never search for the excerpt in a different record after an edit or deletion.
export function linkedFor(p,id,lang='sk'){
  const refs=p.guide?.reuse?.refs[id];
  if(!refs?.length) return [];
  const cache=new Map();
  function find(locale,ref){
    if(!cache.has(locale)) cache.set(locale,available(p,id,locale).facts);
    return cache.get(locale).find(f=>f.key===ref.key && f.source===ref.source);
  }
  return refs.map(ref=>{
    const origin=find(ref.lang,ref);
    const fact=find(lang,ref);
    const valid=!!origin && p.fields[ref.source]?.status!=='na' && !ref.changed && origin.value.slice(ref.start,ref.start+ref.value.length)===ref.value &&
      (!ref.whole || origin.value===ref.value);
    return {...ref,label:fact?.label || (lang==='en'?'Earlier source':'Pôvodný zdroj'),
      value:valid && ref.whole && fact ? fact.value:ref.value,valid};
  });
}
export function reuseGap(p,id,lang){
  if(!p.guide?.reuse?.refs[id]?.length) return '';
  const old=linkedFor(p,id,lang).some(item=>!item.valid);
  return old ? lang==='en'?'Review or remove the outdated reference before confirming.':
    'Pred potvrdením skontrolujte alebo odstráňte neaktuálny odkaz na údaj.':'';
}

// A projection may support explicit confirmation of a factual record only.
// Professional judgments always follow the normal substantive checks.
export const coveredBy=(linked,k)=>linked.some(r=>r.valid && r.covers.includes(k));
export function readyRecord(p,id) {
  if(!p.guide) return false;
  const values=p.guide.reuse?.values||{};
  switch(id) {
    case 'F07':
      return ok(values.analyst) && ok(p.decision.actor) && !!p.risks.length && p.risks.every(r=>ok(r.owner)) &&
        !!p.controls.length && p.controls.every(c=>ok(c.owner) && ok(c.verifier));
    case 'F17': {
      const linked=linkedFor(p,id);
      return ['people','duration','limits'].every(k=>ok(values[k]) || coveredBy(linked,k)) &&
        linked.some(r=>r.valid && r.key==='screening:scale');
    }
    case 'F06':
      return ok(values.revision) && /\d{4}/.test(p.fields.F06.refs);
    case 'F11':
      return ok(values.signoff) && ok(p.decision.review) && !!linkedFor(p,id).some(r=>r.valid && r.key==='decision:review');
    case 'F49':
      return !!p.controls.length && p.controls.every(c=>{
        const plan=planFor(p,c);
        return ok(c.owner) && ok(c.deadline) && ok(c.verifier) && ok(c.criterion) &&
          (ok(plan.due) && ok(plan.proof) || ok(c.date) && ok(c.evidence) && ok(c.results));
      });
    default:return false;
  }
}

function available(p,id,lang) {
  const known=knownFor(p,id,lang);
  const facts=[...(known?.facts||[])];
  if(['F40','F42'].includes(id)) for(const v of sharedFor(p,'F17',lang)) facts.push({...v,key:'range:'+v.key});
  if(id==='F11') for(const v of sharedFor(p,'F07',lang)) if(v.key==='analyst') facts.push({...v,key:'team:'+v.key});
  return {known,facts};
}
export function projectReuse(p,id,lang) {
  const {known,facts}=available(p,id,lang);
  const linked=linkedFor(p,id,lang), shared=sharedFor(p,id,lang);
  const en=lang==='en';
  let prompt=known?.prompt;
  const values=p.guide?.reuse?.values||{};
  if(id==='F17' && facts.some(f=>f.key==='screening:scale')){
    if(!linked.some(x=>x.valid && x.source==='F09') && !Object.keys(values).some(k=>keysFor(id).includes(k)))
      prompt=en?'Which parts of the scale estimate are already in the screening? Link them and fill only the gaps.':
        'Čo už o rozsahu uvádza screening? Prepojte tieto údaje a doplňte len chýbajúce.';
    else if(!ok(values.people) && !coveredBy(linked,'people')) prompt=en?'How many different people are involved? Include an estimate and its source.':
      'Koľkých rôznych ľudí sa to týka? Uveďte odhad a jeho zdroj.';
    else if(!ok(values.duration) && !coveredBy(linked,'duration')) prompt=en?'How long will each phase last?':'Ako dlho potrvajú jednotlivé fázy?';
    else if(!ok(values.limits) && !coveredBy(linked,'limits')) prompt=en?'What data volumes and limits remain to be specified?':'Aký je objem údajov a aké obmedzenia platia?';
    else if(!linked.some(x=>x.valid)) prompt=en?'Check the countries, frequency and overall scope. Link the relevant screening excerpt or add missing details.':
      'Skontrolujte krajiny, frekvenciu a rozsah. Prepojte príslušný údaj zo screeningu alebo doplňte podrobnosti.';
  }
  if(id==='F07' && ok(values.analyst)) prompt=en?'Which roles are missing? Check who independently verifies each safeguard.':
    'Ktoré roly ešte chýbajú? Skontrolujte, kto nezávisle overí každé opatrenie.';
  if(id==='F49' && p.controls.length && p.controls.every(c=>ok(c.owner)&&ok(c.deadline)&&ok(c.criterion))) {
    const next=p.controls.findIndex(c=>!ok(c.verifier) || !(ok(c.date)&&ok(c.evidence)&&ok(c.results)) &&
      (!ok(planFor(p,c).due)||!ok(planFor(p,c).proof)));
    if(next>=0) {
      const c=p.controls[next],plan=planFor(p,c);
      prompt=(en?'Safeguard ':'Opatrenie ')+(next+1)+' · '+(!ok(c.verifier)?
        (en?'Who will verify the result?':'Kto overí výsledok?'):!ok(plan.due)?
        (en?'When is verification planned?':'Kedy sa plánuje overenie?'):
        (en?'What evidence should the test produce?':'Aký doklad má zo skúšky vzniknúť?'));
    }
  }
  return {facts,linked,shared,mode:known?.mode,tailored:prompt,ready:readyRecord(p,id)};
}
