import {dpoConflict} from './dpo-status.js';
import {h,field,modal} from './ui.js';
import {action,div,fold,jump,para,choice} from './components.js';
import {language} from './i18n.js';
import {approvalQuestion,approvalMismatch,significantDecision,exceptionOptions,exceptionGap} from './legal-review.js';
const say=(sk,en)=>language.ui==='en'?en:sk;
const law=(article)=>h('a',{href:'https://eur-lex.europa.eu/eli/reg/2016/679/oj/'+say('slk','eng')+'#art_'+article,
  target:'_blank',rel:'noreferrer noopener'},say('GDPR · čl. ','GDPR · Article ')+article);

export function automationPanel(p,id,edit) {
  const panel=div('basis-help legal-automation');
  const g=p.guide;
  const entry=g?.automation||{basis:'',conditions:'',distinction:''};
  const alert=para('','hint');
  const gap=para('','hint');
  gap.setAttribute('aria-live','polite');
  const touch=()=>{g.automation=entry;edit();refresh();};
  const reason=field(say('Ktorý úkon človek schvaľuje a kto rozhoduje o výsledku?','Which action is approved and who decides the outcome?'),
    entry,'distinction',touch,{rows:2,attrs:{'data-approval':'reason'}});
  const section=div('legal-exception',
    field(say('Výnimka podľa čl. 22 ods. 2','Exception under Article 22(2)'),entry,'basis',touch,
      {options:exceptionOptions(language.ui),attrs:{'data-approval':'exception'}}),
    field(say('Pre ktoré rozhodnutie, na akom podklade a s akými zárukami?','For which decision, on what evidence and with which safeguards?'),
      entry,'conditions',touch,{rows:3,attrs:{'data-approval':'conditions'}}),
    para(say('Doložte podmienky výnimky, možnosti zásahu človeka, vyjadrenia názoru a napadnutia rozhodnutia. Pri osobitných kategóriách preverte aj ods. 4.',
      'Document the conditions, human intervention, the opportunity to express a view and contest the decision. For special categories check paragraph 4 too.'),'hint'),law('22'),gap);
  const related=jump(say('Prejsť na posúdenie účinku v kroku 9','Review the effects in step 9'),'simple/9/F33');
  const refresh=()=>{
    const mismatch=approvalMismatch(p), applicable=significantDecision(p);
    panel.hidden=id==='F19'?(!mismatch || !!entry.distinction.trim()):!applicable && !entry.basis && !entry.conditions && !entry.distinction;
    alert.textContent=mismatch?approvalQuestion(language.ui):!applicable?say('Overte starší zápis vzhľadom na aktuálne odpovede.',
      'Check the previous entry against your current answers.'):'';
    alert.hidden=!alert.textContent;
    reason.hidden=!mismatch&&!entry.distinction;
    section.hidden=!applicable&&!entry.basis&&!entry.conditions;
    gap.textContent=exceptionGap(p,language.ui);
    gap.hidden=!gap.textContent;
  };
  panel.append(alert,...(id==='F19'?[related]:[reason,section]));
  refresh();
  return {panel,refresh};
}

export function dpoHelp(ctx,watch){
  const {p}=ctx, a=p.fields.F51;
  const explanation=say('Ak ste DPO neurčili, najprv preverte povinnosť podľa čl. 37 GDPR a miestneho práva. Ak povinnosť trvá alebo ju ešte preverujete, ponechajte bod otvorený.',
    'If there is no DPO, first check Article 37 GDPR and national law. If appointment is required or still being checked, keep this item open.');
  const describe=async()=>{
    const input={reason:a.reason};
    const msg=para('','hint');
    msg.setAttribute('role','alert');
    const why=field(say('Prečo sa povinnosť neuplatňuje? Čo ste overili?','Why is appointment not required? What did you check?'),input,'reason',()=>{},{rows:3});
    const ok=await modal(say('Zodpovednú osobu nemáme','We have no DPO'),div('basis-writing',para(explanation),why,msg),
      finish=>[action(say('Zrušiť','Cancel'),()=>finish(false),'soft'),action(say('Potvrdiť po preverení','Confirm after review'),()=>{
        if(!input.reason.trim()){msg.textContent=say('Doplňte dôvod.','Give a reason.');why.querySelector('textarea').focus();return;}
        finish(true);
      },'primary')]);
    if(!ok)return;
    a.reason=input.reason.trim();
    a.status='na';
    if(p.guide.signals)delete p.guide.signals.F51;
    watch();
    ctx.render();
  };
  return div('basis-help dpo-help',para(explanation,'hint'),law('37'),
    action(say('Zodpovednú osobu nemáme','We have no DPO'),()=>{
      if(dpoConflict(p,true)){
        ctx.notice(say('Najprv preverte už uvedenú radu alebo otvorenú úlohu. Prípadné vylúčenie odôvodnite v podrobnom formulári.',
          'Review the existing advice or open task first. Explain any exclusion in the detailed form.'));
        return;
      }
      return describe();
    },'soft'));
}

const hints={
  F01:['Ktoré útvary zodpovedajú za spracúvanie? Podľa okolností uveďte hlavnú prevádzkareň a zástupcu v EÚ.',
    'Which units are responsible? Where relevant, identify the main establishment and the representative in the EU.'],
  F03:['Ak sa postup zmenil, uveďte dátum, dotknuté operácie a predchádzajúcu verziu spracúvania. Verziu samotnej DPIA zapíšete osobitne.',
    'If the process changed, record the date, operations affected and previous version of the processing. Record the DPIA version separately.'],
  F18:['Sú zapojené prevádzkarne vo viacerých členských štátoch? Pri jednej prevádzkarni preskúmajte aj podstatný alebo pravdepodobný podstatný vplyv na ľudí vo viacerých štátoch EÚ. Prenosy mimo EHP posúďte osobitne.',
    'Are establishments in several Member States involved? For a single establishment, consider substantial or likely substantial effects on individuals in more than one Member State. Assess transfers outside the EEA separately.'],
  F20:['Ak máte diagram tokov údajov, uveďte jeho názov a verziu v podkladoch.','If you have a data flow diagram, reference its name and version under evidence.'],
  F24:['Ak sa opierate o kódex, prečo je záväzný alebo užitočný a ako overíte jeho platnosť a dodržiavanie?',
    'If you rely on a code, why is it binding or useful and how do you check that it is current and followed?'],
  F29:['Podľa čoho zistíte, že údaje sú dostatočne presné? Ak používate metriku, uveďte hranicu, pri ktorej zasiahnete.',
    'How do you check that data are sufficiently accurate? If you use a metric, state when you intervene.'],
  F31:['Podľa zdroja údajov preverte najmä právny základ, prenosy, právo podať sťažnosť a prípadnú výnimku z informovania.',
    'Depending on the source, check the legal basis, transfers, the right to complain and any exception to providing information.'],
  F44:['Ako porovnáte riziká pre ľudí? Popíšte použité stupnice, poradie riešenia a hranice prijateľnosti alebo odkážte na schválenú metódu.',
    'How will you compare risks to people? Describe the scales, prioritisation and acceptance thresholds or link to the approved method.']
};

export function coverageHelp(p,id,area,edit){
  if(hints[id]){
    const inside=[para(say(...hints[id]))];
    if(id==='F18')inside.push(law('4'));
    if(id==='F31')inside.push(law('13'),' · ',law('14'),jump(say('Kontrolný zoznam informácií','Notice checklist'),'worksheets/k04/F31'));
    if(id==='F44')inside.push(jump(say('Pravidlá hodnotenia','Assessment criteria'),'worksheets/syn-m1/F44'));
    return fold(say('Čo ešte preveriť?','What else should I check?'),...inside);
  }
  if(id==='F30'){
    const list=div('principles-review');
    const refresh=()=>{
      const rows=say(['Zákonnosť, spravodlivosť a transparentnosť','Obmedzenie účelu','Minimalizácia a správnosť','Minimalizácia uchovávania','Integrita, dôvernosť a zodpovednosť'],
        ['Lawfulness, fairness and transparency','Purpose limitation','Minimisation and accuracy','Storage limitation','Integrity, confidentiality and accountability']);
      const left=rows.filter((_,i)=>!p.fields.F30.choices.includes('F30-0'+(i+1)));
      list.replaceChildren(...left.map(x=>para(x,'hint')));
    };
    refresh();
    const panel=fold(say('Prekontrolovať zásady','Review principles'),para(say('Porovnajte neoznačené skupiny s odpoveďami a podkladmi. Pokryté zásady netreba vypisovať znovu.',
      'Compare unselected groups against your answers and evidence. No need to retype principles already covered.')),list,law('5'));
    panel.addEventListener('toggle',refresh);
    panel.refreshReview=refresh;
    return panel;
  }
  if(id!=='F27')return null;
  const categories=say(['Rasový alebo etnický pôvod','Politické názory','Náboženské alebo filozofické presvedčenie','Členstvo v odboroch','Genetické údaje','Biometrické údaje na individuálnu identifikáciu','Údaje o zdraví','Sexuálny život alebo sexuálna orientácia'],
    ['Racial or ethnic origin','Political opinions','Religious or philosophical beliefs','Trade union membership','Genetic data','Biometric data for unique identification','Health data','Sex life or sexual orientation']);
  const terms=say(['Výslovný súhlas','Pracovné právo a sociálne zabezpečenie alebo ochrana','Životne dôležité záujmy pri neschopnosti dať súhlas','Oprávnená činnosť vymedzenej neziskovej organizácie','Údaje preukázateľne zverejnené dotknutou osobou','Právne nároky alebo súdy pri výkone súdnej právomoci','Významný verejný záujem','Zdravotná alebo sociálna starostlivosť','Verejné zdravie','Archivácia vo verejnom záujme, výskum alebo štatistika'],
    ['Explicit consent','Employment, social security or protection','Vital interests where consent cannot be given','Legitimate activities of a qualifying non-profit body','Manifestly made public by the individual','Legal claims or courts acting in their judicial capacity','Substantial public interest','Health or social care','Public health','Archiving in the public interest, research or statistics']);
  const inputs=div('special-options');
  const note=para('','hint');
  note.setAttribute('role','status');
  const categoriesList=categories.map(item=>choice(item,false,()=>{}));
  const options=terms.map((v,i)=>'9(2)('+String.fromCharCode(97+i)+') · '+v);
  const select=h('select',{'aria-label':say('Podmienka čl. 9 ods. 2','Article 9(2) condition')},
    h('option',{value:''},say('Vyberte podmienku','Choose a condition')),options.map(v=>h('option',{value:v},v)));
  inputs.append(...categoriesList,select,action(say('Pridať k odpovedi','Append to answer'),()=>{
    const selected=categories.filter((_,i)=>categoriesList[i].querySelector('input').checked);
    if(!selected.length||!select.value){note.textContent=say('Vyberte údaje aj podmienku.','Choose both the data and the condition.');return;}
    const entry=selected.join(', ')+' · '+select.value;
    const value=[area.value.trimEnd(),entry].filter(Boolean).join('\n\n');
    if(value.length>area.maxLength){note.textContent=say('Skráťte odpoveď.','Shorten the answer.');return;}
    if(!area.value.includes(entry)){area.value=p.fields.F27.text=value;edit();}
    inputs.querySelectorAll('input').forEach(el=>el.checked=false);
    select.value='';
    note.textContent=say('Doplňte účel, odôvodnenie a záruky.','Add the purpose, reasoning and safeguards.');
    area.focus();
  },'soft'),note);
  return fold(say('Osobitné kategórie a podmienky čl. 9','Special categories and Article 9 conditions'),
    para(say('Pre každý účel overte presné podmienky a záruky v čl. 9 ods. 2 až 4 popri právnom základe podľa čl. 6. Výber je len pomôcka.',
      'For each purpose verify the conditions and safeguards under Article 9(2)–(4) alongside the Article 6 basis. These are prompts only.')),law('9'),inputs);
}
