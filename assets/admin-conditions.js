import {language} from './i18n.js';
import {field,h} from './ui.js';
import {action,div,fold,jump,para} from './components.js';
import {gateEnums,gateFields} from './definitions.js';
import {linked} from './guide.js';
import {getDecisionReview} from './decision-review.js';
import {relatedRecords} from './workspace.js';
import {conditionCounts,reusableScopes,scopeKeys,copyGateScope} from './admin-data.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const keys=['applicability','result','reason',...scopeKeys,'condition','owner','verifier','date','evidence'];

// Only copy a reviewed scope into an empty row. A copy retains no live
// association, so a change in one phase never overwrites another.
function copyPanel(ctx,gate,fields,update){
  const {p,s}=ctx, id=gate.id;
  const panel=div('condition-copy');
  function draw(){
    const available=reusableScopes(p.gates,id);
    panel.replaceChildren();
    panel.hidden=!available.length;
    if(panel.hidden) return;
    const label=say('Prevziať rovnaký rozsah z inej podmienky','Copy a matching scope from another check');
    const select=h('select',{'aria-label':label},
      h('option',{value:''},say('Vyberte podmienku','Choose a check')),
      available.map(x=>h('option',{value:x.id},s.gates.find(g=>g.id===x.id).title)));
    const preview=div('condition-preview');
    const add=action(say('Použiť kópiu týchto troch údajov','Copy these three details'),()=>{
      const origin=available.find(x=>x.id===select.value);
      if(!copyGateScope(p.gates,id,origin)) return draw();
      for(const key of scopeKeys) fields[key].value=p.gates[id][key];
      update(true);
      fields.scope.focus();
    },'soft','copy');
    preview.hidden=add.hidden=true;
    select.onchange=()=>{
      const selected=available.find(x=>x.id===select.value);
      preview.hidden=add.hidden=!selected;
      preview.replaceChildren();
      if(selected) preview.append(...scopeKeys.map(k=>para([h('strong',{},gateFields[k]),' · ',selected.values[k]],'prose')));
    };
    panel.append(h('label',{class:'field'},h('span',{},label),select),preview,add);
  }
  return {panel,draw};
}

function conditionEditor(ctx,gate,update) {
  const data=ctx.p.gates[gate.id];
  const fields={};
  function control(key){
    const row=field(gateFields[key],data,key,()=>update(scopeKeys.includes(key)),{
      options:gateEnums[key],rows:2,small:['owner','verifier','date'].includes(key) && !data[key].includes('\n'),
      attrs:{'data-condition-key':key}
    });
    fields[key]=row.querySelector('input,textarea,select');
    return row;
  }
  const scope=copyPanel(ctx,gate,fields,update);
  const extended=fold(say('Rozsah, zodpovednosti a podklady','Scope, responsibilities and evidence'),
    scope.panel,control('scope'),div('condition-pair',control('phase'),control('configuration')),
    div('condition-pair',control('owner'),control('verifier')),
    control('date'),control('evidence'),relatedRecords(ctx,gate.id,()=>update(false)));
  const body=div('condition-editor',div('condition-pair',control('applicability'),control('result')),
    control('reason'),control('condition'),extended,
    jump(say('Súvisiace otázky a celý záznam','Related questions and full record'),'gates/'+gate.id,'textlink','edit'));
  return {body,draw:scope.draw};
}

export function launchConditions(ctx,changed) {
  const {s,p}=ctx;
  const count=h('span');
  const alert=para('','condition-alert');
  const list=div('condition-list');
  const overview=fold(count,para(say(
    'Uveďte vlastný výsledok a dôvod pri každej podmienke. Skontrolujte aj rozsah a dôkazy. Počet záznamov nevyjadruje pripravenosť na spustenie.',
    'Record a separate finding and reason for each check. Review its scope and evidence. The count tracks entries, not approval to launch.'),'hint'),
    list,jump(say('Posúdiť súhrn podmienok','Assess the combined findings'),'simple/15/F55','textlink','checked'));
  overview.classList.add('condition-overview');
  const rows=[];
  const update=scopesChanged=>{
    changed();
    draw(scopesChanged);
  };
  function draw(scopesChanged){
    const {count:total,recorded,attention}=conditionCounts(p.gates);
    const {gateNotes}=getDecisionReview(p,language.ui);
    count.textContent=say('Podmienky spustenia · výsledok a dôvod ','Launch checks · finding and reason ')+recorded+' / '+total;
    const affected=Object.keys(gateNotes).length;
    alert.hidden=!attention && !affected;
    alert.textContent=[attention && say('Prekážky, neistoty alebo chýbajúce dôkazy · ',
      'Obstacles, uncertainty or unproven findings · ')+attention,
      affected && say('Skoršie závery na preverenie · ','Earlier findings to review · ')+affected].filter(Boolean).join(' · ');
    for(const row of rows){
      const {id,marker,status}=row, data=p.gates[id];
      const incomplete=keys.some(k=>!data[k].trim() && !(k==='evidence' && linked(p,id).some(r=>r.classes)));
      status.textContent=[gateNotes[id],gateEnums.result[data.result],incomplete&&say('chýbajú údaje','missing details')].filter(Boolean).join(' · ');
      marker.dataset.state=gateNotes[id] || data.applicability==='uncertain' || data.result==='unproven' || data.result==='blocked'?'attention':
        incomplete?'pending':'recorded';
      if(scopesChanged && row.el.open) row.editor?.draw();
    }
  }
  for(const gate of s.gates){
    const status=h('small');
    const marker=div('condition-status',h('strong',{},gate.title),status);
    const el=fold(marker);
    el.dataset.condition=gate.id;
    const row={id:gate.id,el,status,marker};
    rows.push(row);
    el.addEventListener('toggle',()=>{
      if(!el.open) return;
      if(!row.editor){
        row.editor=conditionEditor(ctx,gate,update);
        el.querySelector('.fold-body').append(row.editor.body);
      }
      row.editor.draw();
    });
    list.append(el);
  }
  draw(false);
  return div('launch-conditions',overview,alert);
}
