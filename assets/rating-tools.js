import {t} from './i18n.js';
import {referenceMethod,shareHorizon} from './assessment.js';
import {h,button} from './ui.js';
import {div,para,jump} from './components.js';

const say=(sk,en)=>t.locale==='en'?en:sk;

// Keep the comparison by the rating and point to the existing reason field.
// The user can document an exception or return to the suggested grade.
export function deviationPrompt(reason) {
  const prompt=h('p',{'aria-live':'polite'});
  const input=reason.querySelector('textarea');
  const edit=button(say('Zdôvodniť odchýlku','Explain the difference'),()=>{
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'center'});
  },'textlink');
  edit.dataset.explainLevel='';
  const view=div('rating-deviation',prompt,edit);
  return {view,refresh({comparison}){
    view.hidden=!comparison;
    const text=comparison && comparison+' '+say(
      'Ak ponecháte vlastný stupeň, vysvetlite dôvod rozdielu a uveďte, z čoho vychádzate.',
      'If you keep your rating, explain the difference and what supports it.');
    if(prompt.textContent!==text) prompt.textContent=text;
  }};
}

// Both the guided and detailed forms edit the same native method and period.
// Never imply approval of the method, a passed test or a legal finding.
export function ratingTools(ctx,r,fields,save) {
  const {p,s}=ctx;
  const ref=referenceMethod(s);
  const method=fields.querySelector('[data-key="method"]');
  const horizon=fields.querySelector('[data-key="horizon"]');
  const note=h('p',{role:'status',class:'rating-feedback'});
  const use=button(say('Zapísať metódu šablóny','Record the template method'),()=>{
    if(r.method.trim() || !p.risks.includes(r)) return;
    r.method=ref;
    note.textContent=say('Zapísaný odkaz na metódu','Method reference recorded')+' · '+ref;
    if(method){
      method.value=ref;
      method.dispatchEvent(new Event('input'));
      method.focus();
    }else{
      save();
      note.focus();
    }
  },'soft');
  use.dataset.useReference='';
  note.tabIndex=-1;
  const scale=div('rating-choice',use,para(
    say('Stupnica závažnosti a pravdepodobnosti z metodiky AgentDPIA ','Severity and likelihood scale from AgentDPIA methodology ')+
    s.methodology+say(' (SYN-M1). Prispôsobenie a prijatie metódy organizáciou doložte osobitne.',
      ' (SYN-M1). Document how your organisation adapted and adopted the method separately.')),
    jump(say('Ako stupnica funguje?','How does the scale work?'),'worksheets/syn-m1'));
  const periods=div('rating-periods');
  const view=div('rating-tools',scale,periods,note);
  let stamp;
  function refresh() {
    if(r.method!==ref && note.textContent.endsWith(ref)) note.textContent='';
    scale.hidden=!!r.method.trim() || !['inherentLevel','residualLevel'].some(k=>r[k] && r[k]!=='unknown');
    const missing=p.risks.filter(x=>!x.horizon.trim()).length;
    const candidates=r.horizon.trim()?[r]:p.risks.filter(x=>x.horizon.trim());
    const sources=[...new Map(candidates.map(x=>[x.horizon,x])).values()];
    const current=JSON.stringify([missing,sources.map(x=>[x.id,x.horizon])]);
    if(stamp===current) return;
    stamp=current;
    periods.replaceChildren();
    periods.hidden=!missing || !sources.length;
    if(periods.hidden) return;
    periods.append(para(say('Riziká bez obdobia','Risks without an assessment period')+' · '+missing),
      para(say('Doplniť k nim toto obdobie? Už zadané obdobia sa nezmenia.',
        'Use this period for those risks? Existing periods will stay unchanged.')));
    const source=sources[0];
    let chosen=source;
    if(sources.length>1){
      const options=h('select',{'aria-label':say('Spoločné obdobie','Shared period')},
        sources.map((x,i)=>h('option',{value:String(i)},x.horizon)));
      options.addEventListener('change',()=>{chosen=sources[options.selectedIndex];});
      periods.append(options);
    }else periods.append(h('strong',{},source.horizon));
    const copy=button(say('Doplniť chýbajúce obdobia','Fill missing periods'),()=>{
      const count=shareHorizon(p.risks,chosen);
      if(!count) return;
      // Multiple risk cards may be open simultaneously. Update their fields
      // without closing the cards or invalidating unrelated answers.
      if(horizon && horizon.value!==r.horizon) {
        horizon.value=r.horizon;
        horizon.dispatchEvent(new Event('input'));
      }else{
        syncOthers();
        save();
      }
      note.textContent=say('Počet doplnených období','Periods filled')+' · '+count;
      note.focus();
    },'soft');
    copy.dataset.shareHorizon='';
    periods.append(copy);
  }
  function syncOthers(){
    const root=view.closest('.story-editor');
    root?.querySelectorAll('.rating-tools').forEach(item=>{
      if(item!==view) item.dispatchEvent(new Event('sync-period'));
    });
  }
  horizon?.addEventListener('input',syncOthers);
  view.addEventListener('sync-period',()=>{
    if(horizon && horizon.value!==r.horizon) horizon.value=r.horizon;
    refresh();
  });
  refresh();
  return {view,refresh};
}

// A role match is a prompt for the reviewer, never proof that two people are identical.
export function independenceHint(owner, verifier, lang='sk'){
  const parts=text=>String(text||'').normalize('NFKC').toLowerCase().split(/[,;\n/&]|\s+(?:a|and|spolu s|with|together with)\s+/gu)
    .map(x=>x.replace(/\s+/gu,' ').trim()).filter(Boolean);
  const owners=new Set(parts(owner));
  if(!parts(verifier).some(x=>owners.has(x)))return '';
  return lang==='en'?'The same name or role appears in implementation and verification. Consider an independent check or document how impartiality is ensured.':
    'Pri zavedení aj overení sa opakuje meno alebo rola. Zvážte nezávislú kontrolu alebo vysvetlite, ako zaistíte nestrannosť.';
}
export function independencePanel(ownerInput,verifierInput){
  const element=el=>el?.matches('input,textarea')?el:el?.querySelector('input,textarea');
  const owner=element(ownerInput), verifier=element(verifierInput);
  const note=h('p',{class:'independence-hint',role:'status'});
  const refresh=()=>{
    const hint=independenceHint(owner?.value,verifier?.value,t.locale);
    if(note.textContent!==hint)note.textContent=hint;
    note.hidden=!hint;
  };
  for(const input of [owner,verifier])input?.addEventListener('input',refresh);
  refresh();
  return note;
}
