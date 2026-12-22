import {language} from './i18n.js';
import {h} from './ui.js';
import {action,div,fold,para} from './components.js';
import {adaptiveItem} from './adaptive.js';
import {tasksFor} from './adaptive-state.js';
import {makeRow,related} from './adaptive-guide.js';
import {adminIds,assessmentSuggestions} from './admin-data.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const headings={
  F04:['Začiatok spracúvania','Start of processing'],
  F05:['Ukončenie spracúvania','End of processing'],
  F06:['Verzia a dátum DPIA','DPIA version and date'],
  F08:['Použitá metodika','Method used'],
  F12:['Zdieľanie dokumentu','Sharing the document']
};
function offer(p,input,key,title) {
  function suggestion() {
    return assessmentSuggestions(p,language.ui)[key];
  }
  const button=action('',()=>{
    // Recheck the target and the preview immediately before inserting.
    const value=suggestion();
    if (!value || value!==button.dataset.value || input.value.trim()) return draw();
    input.value=value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();
  },'textlink admin-offer','add');
  button.dataset.offer=key;
  const text=h('span');
  button.append(text);
  function draw(){
    const value=suggestion();
    text.textContent=title+' '+value;
    button.dataset.value=value;
    button.hidden=!value;
  }
  input.closest('label').after(button);
  return draw;
}

// Retain each native adaptive entry and its own validation, tasks, choices,
// evidence links and audit events. Only group less-frequent controls in a fold.
function detail(ctx,id,update,editor) {
  const {p}=ctx, answer=p.fields[id];
  const row=makeRow(ctx,id,update,editor);
  const el=row.element, box=el.querySelector('.simple-editor');
  const summary=el.querySelector('summary strong');
  const extra=fold(say('Možnosti, podklady a zdroje','Options, evidence and sources'));
  extra.classList.add('admin-more');
  const advanced=extra.querySelector('.fold-body');
  const text=box.querySelector('#simple-'+id);
  const actions=div('admin-actions');
  const refresh=[];
  if(text) {
    const inputLabel=text.closest('label');
    text.rows=2;
    text.removeAttribute('placeholder');
    if(id==='F06') {
      const version=box.querySelector('[data-shared=revision]');
      const date=box.querySelector(':scope > label.field > input');
      const pair=div('admin-pair',div('',version.closest('label')),div('',date.closest('label')));
      date.dataset.assessmentDate='';
      inputLabel.before(pair);
      refresh.push(offer(p,version,'revision',say('Prvá verzia','First version')),
        offer(p,date,'date',say('Dnes','Today')));
    }
    if(id==='F08') {
      // The template reference is supporting evidence, not the user's
      // account of the methodology or a declaration of no deviations.
      const ref=box.querySelector('.simple-reference .fold-body > label.field:last-child textarea');
      const label=ref.closest('label');
      label.querySelector('span').textContent=say('Vydanie metodiky a ďalšie zdroje','Methodology edition and other sources');
      ref.dataset.assessmentMethod='';
      ref.rows=1;
      inputLabel.before(label);
      refresh.push(offer(p,ref,'method',say('Vložiť odkaz na','Insert reference to')));
    }
    for (const selector of ['.simple-options','.simple-linked','.simple-suggestions','.simple-reference','.simple-links']) {
      const child=box.querySelector(':scope > '+selector);
      if (child) advanced.append(child);
    }
    advanced.append(el.querySelector('.adaptive-head'),el.querySelector('.adaptive-evidence'));
    const controls=box.querySelector('.simple-actions');
    controls.before(actions);
    actions.append(extra,controls);
    // Leave linked work visible, fold the action for adding a new link.
    const tools=el.querySelector('.adaptive-tools');
    if (!tasksFor(p,id).length) advanced.prepend(tools);
    if(answer.choices.length || answer.reason.trim() || (answer.refs.trim() && !['F06','F08'].includes(id))) extra.open=true;
  }
  function draw(){
    const current=adaptiveItem(p,id,language.ui);
    row.draw(current);
    summary.textContent=say(...headings[id]);
    if(text) {
      // Keep methodology and source access even before the sharing cue.
      if(box.hidden && extra.parentNode===actions) box.after(extra);
      else if(!box.hidden && extra.parentNode!==actions) actions.prepend(extra);
      const caption=text.closest('label').querySelector('span');
      caption.textContent=id==='F06'?say('Označenie dokumentu, vlastník a zmeny oproti minulej verzii',
        'Document ID, owner and changes since the previous version'):
        id==='F12'?say('Kto dostane ktoré časti a ako ochránite citlivé podrobnosti?',
          'Who will receive which sections and how will you protect sensitive details?'):
        id==='F08'?say('Ktoré interné pravidlá, výhrady alebo odchýlky platia pre túto DPIA?',
          'Which internal rules, caveats or deviations apply to this DPIA?'):
        current.prompt;
      if(current.linked.some(r=>!r.valid)) extra.open=true;
      for(const drawOffer of refresh) drawOffer();
    }
    return current.kind;
  }
  return {el,id,draw};
}

export function adminRelated(ctx,ids,selected,editor) {
  const other=related(ctx,ids.filter(id=>!adminIds.includes(id)),selected,editor);
  const score=h('small');
  const panel=h('section',{class:'admin-sheet','aria-labelledby':'admin-title'},
    div('admin-title',h('h2',{id:'admin-title'},say('Údaje o posúdení','Assessment details')),score),
    para(say('Skontrolujte každý údaj osobitne. Plánované termíny ešte nepovoľujú spustenie.',
      'Review each entry separately. Planned dates do not authorise launch.'),'hint'));
  const rows=[];
  function update(){
    other.update();
    const reviewed=rows.map(row=>{
      const previous=row.el.dataset.kind;
      const kind=row.draw();
      // Once the service is identified, expose newly available entries on
      // the same screen. Respect any row subsequently closed by the user.
      if(previous==='later' && ['ask','supplement','verify'].includes(kind))row.el.open=true;
      return kind;
    }).filter(kind=>['done','na'].includes(kind)).length;
    score.textContent=say('Posúdené alebo vylúčené','Reviewed or excluded')+' · '+reviewed+' / '+rows.length;
  }
  for(const id of adminIds.filter(k=>ids.includes(k))){
    const row=detail(ctx,id,update,editor);
    rows.push(row);
    panel.append(row.el);
  }
  update();
  for(const {el,id} of rows){
    el.open=id===selected || !['done','na','waiting'].includes(el.dataset.kind);
    if(id===selected) requestAnimationFrame(()=>{
      if (!el.isConnected) return;
      el.querySelector('summary').focus({preventScroll:true});
      el.scrollIntoView({block:'start'});
    });
  }
  return {priority:div('admin-group',panel,other.priority),block:other.block,update};
}
