import {rememberUse} from './context-ledger.js';
import {launchConditions} from './admin-conditions.js';
import {evidenceReviewPanel} from './decision-review-panel.js';
import {getDecisionReview} from './decision-review.js';
import {language} from './i18n.js';
import {h, field} from './ui.js';
import {div, action, jump, para, callout, fold} from './components.js';
import {decisionEnums} from './definitions.js';
import {checkProject, LIMITS} from './model.js';
import {makeTask} from './workspace.js';
import {decisionConflict, syncDecisionChoice} from './decision-gap.js';

const say = (sk,en) => language.ui === 'en' ? en : sk;

// Reuse the checks behind the full decision editor. Keep the highest priority
// prompts visible without replicating the entire register in this step.
function warningsFor(p, s) {
  const issues = checkProject(p,s);
  const items = [];
  const add = issue => {
    if (issue && !items.some(x=>x.path===issue.path)) items.push(issue);
  };
  add(issues.find(x=>x.path==='decision.conflict'));
  add(issues.find(x=>x.kind==='failed') || issues.find(x=>x.severity==='blocker'));
  add(issues.find(x=>x.path.endsWith('.high') && x.route==='guide/F56') ||
    issues.find(x=>x.path.endsWith('.high')));
  if (Object.values(p.gates).some(g=>g.result==='blocked')) {
    add({path:'gate',message:say('Zaznamenali ste prekážku spustenia. Preverte ju s prevádzkovateľom.',
      'A recorded obstacle prevents launch. Review it with the controller.'),route:'gates'});
  }
  return items;
}

export function inlineDecision(ctx,onUpdate=ctx.changed) {
  const {p,s}=ctx, d=p.decision, note=p.fields.F57;
  const panel=h('section',{class:'inline-decision','aria-labelledby':'decision-title'});
  const heading=h('h2',{id:'decision-title'},say('Rozhodnutie prevádzkovateľa','Controller’s decision'));
  const detail=div('decision-entry'), notes=div('decision-notices');
  const feedback=div('decision-feedback');
  feedback.setAttribute('role','status');

  const task = p.guide?.tasks.find(t=>t.field==='F57'&&!t.done);
  const request = action(task ? say('Upraviť úlohu','Edit task') : say('Vyžiadať rozhodnutie','Request a decision'),
    async()=>{
      const question=say('Kto za prevádzkovateľa rozhodne o spustení tejto fázy, dokedy a na základe ktorých podkladov?',
        'Who will decide on this phase for the controller, by when and on what evidence?');
      if (await makeTask(ctx,'F57',question,'','stay')) ctx.render();
    },'soft','clock');
  request.id='decision-task';
  const ask=div('decision-pending',
    para(task ? say('Úloha zostáva otvorená, kým ju po overení neuzavriete.',
      'The task stays open until you verify the answer and close it.') :
      say('Ak sa ešte nerozhodlo, uložte si úlohu. Aplikácia ju nikomu neodošle.',
        'If a decision is pending, save a local task. The app does not send it to anyone.'),'hint'),
    task ? jump(say('Skontrolovať úlohu','Review task'),'todo/task/'+task.id,'textlink','clock') : request);

  const choices={...decisionEnums.state, '':say('Rozhodnutie zatiaľ neevidujeme','No decision recorded yet')};
  const select=field(say('Čo prevádzkovateľ rozhodol?','What did the controller decide?'),d,'state',
    ()=>change('state'),{options:choices,id:'decision-state',attrs:{'data-key':'state'}});
  const links=div('decision-links',
    jump(say('Skontrolovať podmienky spustenia','Review launch conditions'),'gates','textlink','checked'),
    jump(say('Predchádzajúca konzultácia','Prior consultation'),'simple/15','textlink','back'));
  const controls={};
  function input(k,sk,en,small=false,attrs={}) {
    const row=field(say(sk,en),d,k,()=>change(k),{id:'decision-'+k,rows:2,small,
      attrs:{'data-key':k,...attrs}});
    controls[k]=row.querySelector('input,textarea');
    return row;
  }

  function paint() {
    // When a recorded state is cleared keep the user's other entries visible
    // and editable. Do not lose earlier supporting text.
    detail.hidden=!d.state && !Object.keys(controls).some(key=>d[key]?.trim());
    ask.hidden=!!d.state&&!task;
    notes.replaceChildren();
    const review=getDecisionReview(p,language.ui);
    if(review.consultation) notes.append(callout(review.consultation,true));
    if (note.choices.length) {
      const fieldDef=s.fields.find(f=>f.id==='F57');
      const earlier=fieldDef.options.filter(o=>note.choices.includes(o.id)).map(o=>o.label);
      const old=div('decision-old',
        para(say('Skorší výber v odpovedi','Earlier answer')+' · '+earlier.join(' / ')),
        para(say('Zmenou rozhodnutia nahradíte skorší výber. Text poznámky zostane zachovaný.',
          'Changing the decision replaces the earlier selection. Your note is kept.'),'hint'));
      if (d.state && decisionConflict(p)) old.append(action(
        say('Ponechať zaznamenané rozhodnutie a odstrániť starý výber',
          'Keep the recorded decision and remove the earlier selection'),
        ()=>change('state'),'soft'));
      notes.append(old);
    }
    const warnings=warningsFor(p,s);
    if (warnings.length) notes.append(div('decision-alerts',...warnings.map(issue=>
      callout(issue.route==='gates' ? issue.message : jump(issue.message,issue.route,'textlink','chevron'),true))));
    if (d.state==='phase') notes.append(para(say(
      'Tento záznam sám osebe nepovoľuje spustenie. S prevádzkovateľom skontrolujte otvorené body aj rozsah povolenej fázy.',
      'This record does not authorise launch. Check all outstanding items and the exact scope of the authorised phase with the controller.'),'hint'));
  }

  function change(k) {
    if (k==='state') syncDecisionChoice(p);
    else if (!['na','waiting'].includes(note.status)) note.status='working';
    feedback.replaceChildren();
    onUpdate();
    if (k==='state' || d.state==='phase') paint();
  }

  // Explicit append only, preserving existing words and the original source.
  function reuse(key,source,label,prefix='') {
    const text=source.text.trim();
    if (!text || source.status==='na' || d[key].includes(text)) return null;
    const add=action(say('Pripojiť text','Append text'),()=>{
      const current=source.text.trim();
      if (!current || current!==text || source.status==='na') return updateOffers();
      if (!d[key].includes(current)) {
        const next=[d[key].trimEnd(),prefix+current].filter(Boolean).join('\n');
        if (next.length>LIMITS.text) {
          feedback.replaceChildren(callout(say('Pred pridaním skráťte text.','Shorten the text before adding it.'),true));
          return;
        }
        const field=source===p.fields.F51?'F51':source===p.fields.F03?'F03':'';
        if(field && !rememberUse(p,'F57',[{source:field,key:'field:'+field,value:current}],language.ui)) {
          feedback.replaceChildren(callout(say('História je plná. Doplňte odpoveď ručne.','History is full. Write your answer directly.'),true));
          return;
        }
        controls[key].value=d[key]=next;
        change(key);
      }
      updateOffers();
      controls[key].focus();
    },'soft decision-use','add');
    add.dataset.from=source===note?'F57':source===p.fields.F03?'F03':source===p.fields.F51?'F51':'F52';
    return fold(label,para(text,'prose'),add);
  }
  const scopeReuse=div('decision-offers'), adviceReuse=div('decision-offers');
  function updateOffers() {
    scopeReuse.replaceChildren();
    adviceReuse.replaceChildren();
    const scope=reuse('scope',note,say('Použiť poznámku z tohto kroku','Reuse this step’s note'));
    if (scope) scopeReuse.append(scope);
    if(p.fields.F03.status==='answered' && !p.guide?.context?.review.F03) {
      const version=reuse('scope',p.fields.F03,say('Použiť označenie služby a verzie','Reuse service name and version'));
      if(version) scopeReuse.append(version);
    }
    for (const [id,label,tag] of [
      ['F51',say('Využiť radu zodpovednej osoby','Reuse the DPO’s advice'),say('Rada DPO','DPO advice')],
      ['F52',say('Využiť reakciu prevádzkovateľa','Reuse the controller’s response'),say('Reakcia prevádzkovateľa','Controller response')]
    ]) {
      const offer=reuse('dpo',p.fields[id],label,tag+' · ');
      if (offer) adviceReuse.append(offer);
    }
  }

  // The detailed form accepts free-form dates. Keep older non-ISO dates visible.
  const iso=!d.date || h('input',{type:'date',value:d.date}).value===d.date;
  detail.append(
    input('scope','Ktorej fázy a verzie sa rozhodnutie týka? Môže sa začať a kedy?',
      'Which phase and version does the decision cover? May it begin, and when?'),
    scopeReuse,
    div('decision-people',
      input('actor','Kto rozhodol?','Who decided?',true),
      input('date','Dátum rozhodnutia','Decision date',true,iso?{type:'date',min:'0001-01-01',max:'9999-12-31'}:{})),
    input('authority','V akej funkcii a s akým oprávnením?','In what capacity and with what authority?',true),
    input('conditions','Čo treba splniť pred začiatkom, kto to zabezpečí a dokedy?',
      'What must happen before launch, who is responsible and by when?'),
    input('dpo','Čo odporučila zodpovedná osoba a ako prevádzkovateľ reagoval?',
      'What did the DPO advise and how did the controller respond?'),
    adviceReuse,
    input('review','Kedy rozhodnutie prehodnotíte? Ktorá zmena vyvolá skoršiu kontrolu?',
      'When will you review the decision? What would trigger an earlier review?'));
  panel.append(heading,para(say(
    'Zapíšte iba skutočné rozhodnutie. Tento záznam sa použije v DPIA, podklade pre vedenie aj akčnom pláne.',
    'Record only an actual decision. This entry is shared by the DPIA, decision brief and action plan.'),'hint'),
    links,notes,evidenceReviewPanel(ctx),launchConditions(ctx,()=>{onUpdate();paint();}),select,ask,detail,feedback);
  paint();
  updateOffers();
  queueMicrotask(()=>{
    const source=panel.closest('.simple-editor')?.querySelector('#simple-text');
    source?.addEventListener('input',updateOffers);
    for (const k of ['scope','dpo']) controls[k].addEventListener('input',updateOffers);
  });
  return panel;
}
