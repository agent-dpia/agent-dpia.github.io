import {t} from './i18n.js';
import {freshSystem,actionLimit} from './project.js';
import {kindLabels,actionLabels,authorityLabels} from './system.js';
import {h,field,button,confirmAction} from './ui.js';
import {div,para} from './components.js';

export function systemEditor(p,refresh) {
  const system = p.system || freshSystem();
  const update = () => {
    if (system.kind || system.actions.length) p.system = system;
    else delete p.system;
    refresh();
  };
  const rows = div('system-actions');
  const add = button(t('system.additional','Pridať úkon'), () => {
    if (system.actions.length >= actionLimit) return;
    system.actions.push({type:'',authority:'',description:''});
    update();
    draw();
    rows.lastElementChild.querySelector('select').focus();
  }, 'soft');
  function draw() {
    add.disabled = system.actions.length >= actionLimit;
    rows.replaceChildren(...system.actions.map((row,i) => h('fieldset', {class:'system-step'},
      h('legend',{},t('system.step','Úkon {n}',{n:i+1})),
      field(t('system.action','Úkon'),row,'type', update, {options:actionLabels}),
      field(t('system.authority','Kto tento úkon schvaľuje?'),row,'authority', update, {options:authorityLabels}),
      field(t('system.description','Čo sa pre človeka zmení a kto môže zasiahnuť?'),row,'description', update,
        {rows:2,attrs:{placeholder:'Napríklad pri dlhu do 300 € systém sám založí splátkový kalendár.'}}),
      button(t('system.remove','Odstrániť úkon'),async () => {
        if (Object.values(row).some(Boolean) && !await confirmAction('Odstrániť úkon?', 'Odstráni sa aj opis úkonu.','Odstrániť')) return;
        system.actions.splice(i,1);
        update();
        draw();
        add.focus();
      }, 'subtle')
    )));
  }
  draw();
  return div('guided-box system-editor',
    h('h3',{},t('system.facts','Aké úkony vykonáva systém?')),
    para(t('system.help','Pridajte napríklad hodnotenie žiadosti alebo zmenu na účte. Odosielanie správ posúdite osobitne nižšie.'),'hint'),
    field(t('system.type','Typ systému AI'),system,'kind', update,{options:kindLabels}),
    rows,add);
}
