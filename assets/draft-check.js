import {h,button,modal} from './ui.js';
import {div,para} from './components.js';
import {language} from './i18n.js';

const drafts=new WeakMap();
const say=(sk,en)=>language.ui==='en'?en:sk;
let deciding=false;
export function trackDraft(panel, draft) {
  drafts.set(panel,draft);
}
function activeDraft(){
  for(const panel of document.querySelectorAll('[data-context-step]')){
    const draft=drafts.get(panel);
    if(draft?.preview())return draft;
  }
  return null;
}
export const pendingDraft=()=>!!activeDraft();

// Ask once before leaving a screen. Escape and a failed insertion keep the
// editor intact. Only the normal insert path writes text and provenance.
export async function resolveDraft(){
  const draft=activeDraft();
  if(!draft)return true;
  if(deciding)return false;
  deciding=true;
  try{
    const preview=draft.preview();
    const result=await modal(say('Pridať vybrané možnosti?','Add your selections?'),
      div('draft-check',
        para(say('Zatiaľ sú iba v návrhu. Bez vloženia sa výber neuloží do odpovede ani do dokumentu.',
          'These selections are still a draft. They will only appear in the saved answer and document if you insert them.')),
        h('strong',{},say('Výsledná odpoveď po pridaní','Your answer after adding the selections')),
        para(preview,'prose')),finish=>[
          button(say('Vrátiť sa k úprave','Keep editing'),()=>finish('edit'),'soft'),
          button(say('Pokračovať bez výberu','Continue without selections'),()=>finish('discard'),'textlink'),
          button(say('Pridať a pokračovať','Add and continue'),()=>finish('add'),'primary')]);
    if(draft!==activeDraft() || preview!==draft.preview())return false;
    if(result==='add')return draft.apply()===true;
    if(result==='discard'){draft.clear();return true;}
    draft.focus();
    return false;
  }finally{deciding=false;}
}
