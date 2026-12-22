// A user's description controls which guidance is shown. It never sets a legal conclusion.
export const types={
  camera:['Kamery a dohľad nad priestormi','CCTV and video surveillance'],
  staff:['Monitorovanie zamestnancov','Employee monitoring'],
  gps:['GPS a poloha','GPS and location tracking'],
  hiring:['Nábor a personalistika','Recruitment and HR'],
  health:['Zdravotná starostlivosť','Healthcare'],
  biometric:['Biometria','Biometrics'],
  support:['Zákaznícka podpora','Customer support'],
  marketing:['Marketing a profilovanie','Marketing and profiling'],
  decision:['Hodnotenie a rozhodovanie o ľuďoch','Assessment and decisions about people'],
  children:['Údaje detí','Children’s data'],
  it:['Informačný systém','Information system'],
  other:['Iné spracúvanie','Other processing']
};
export const capabilities={
  classify:['Rozpoznáva alebo triedi obsah','Recognises or classifies content'],
  predict:['Predpovedá výsledky','Predicts outcomes'],
  score:['Boduje alebo hodnotí ľudí','Scores or evaluates people'],
  recommend:['Navrhuje rozhodnutia','Recommends decisions'],
  generate:['Vytvára obsah','Generates content'],
  chat:['Komunikuje s ľuďmi','Interacts with people'],
  read:['Vyhľadáva v iných systémoch','Looks up data in other systems'],
  act:['Vykonáva úkony v iných systémoch','Acts in other systems'],
  plan:['Samostatne plánuje viac krokov','Plans multiple steps on its own'],
  other:['Iná funkcia','Other function']
};
export const hasType=(p,id)=>!!p?.profile?.types.includes(id);
export const hasCapability=(p,id)=>p?.profile?.ai==='yes' && p.profile.capabilities.includes(id);
export const usesAI=p=>!p?.profile||p.profile.ai==='yes';
export function mode(p){
  if(!p?.profile) return 'legacy';
  if(p.profile.ai!=='yes') return p.profile.ai==='no'?'none':'unknown';
  return ['read','act','plan'].some(k=>hasCapability(p,k))?'agent':'ai';
}
export function validateProfile(v,{keys,list,unique,invalid}){
  keys(v,['types','ai','capabilities'],'profile');
  for(const [key,allowed] of [['types',types],['capabilities',capabilities]]){
    const path='profile.'+key;
    list(v[key],path,Object.keys(allowed).length);
    unique(v[key],path);
    if(v[key].some(k=>typeof k!=='string'||!Object.hasOwn(allowed,k))) invalid(path);
  }
  if(!['yes','no','unknown'].includes(v.ai) || (v.ai!=='yes' && v.capabilities.length)) invalid('profile.ai');
}
export function profileGap(p,lang){
  const en=lang==='en';
  if(mode(p)==='unknown') return en?'Confirm with the supplier or process owner whether AI is used, including built-in features. Update the scope.':
    'Overte u dodávateľa alebo vlastníka procesu aj prípadné zabudované funkcie AI. Aktualizujte rozsah.';
  if(mode(p)==='none' && p.system?.kind || mode(p)==='ai' && p.system?.kind==='agent')return en?
    'The previously recorded system type differs from this scope. Review the system type in step 2 under detailed questions.':
    'Skorší typ systému sa nezhoduje s rozsahom. Preverte ho v podrobných otázkach k priebehu úlohy v kroku 2.';
  if(p.profile?.ai==='yes' && !p.profile.capabilities.length) return en?'Check what the AI can do and update the scope.':'Overte, čo dokáže AI, a doplňte rozsah.';
  return '';
}
export function profileText(p,lang){
  const en=lang==='en', i=en?1:0;
  if(!p.profile) return en?'Original scope':'Pôvodný rozsah';
  const lines=p.profile.types.map(k=>types[k][i]);
  if(!lines.length)lines.push(en?'General processing':'Všeobecné spracúvanie');
  if(usesAI(p))lines.push('AI'+(p.profile.capabilities.length?' · '+p.profile.capabilities.map(k=>capabilities[k][i]).join(', '):''));
  if(mode(p)==='unknown')lines.push(en?'Technology to verify':'Technológiu treba overiť');
  return lines.join(' · ');
}
export function scopeAudit(p,lang){
  const en=lang==='en';
  if(!p.profile)return '';
  const why={
    none:en?'The selected scope excludes the additional technology-specific checks. General checks on access, automation, retention and decisions still apply.':'Podľa voľby rozsahu sa dodatočné kontroly špecifické pre technológiu neuplatnia. Prístupy, automatizácia, uchovávanie a rozhodovanie sa preverujú samostatne.',
    unknown:profileGap(p,lang),
    ai:en?'No access to other systems or autonomous planning was selected. Check this before relying on the narrower scope.':'Prístup do iných systémov ani samostatné plánovanie neboli označené. Pred použitím zúženého rozsahu to preverte.',
    agent:en?'The selected capabilities call for an assessment of access or planning. Verify actual permissions and effects.':'Označené funkcie vyžadujú preveriť prístupy alebo plánovanie. Overte skutočné oprávnenia a účinky.'
  };
  return (en?'Scope rules 3.0 · Editorial adaptation. ':'Pravidlá rozsahu 3.0 · Autorská úprava. ')+why[mode(p)];
}
