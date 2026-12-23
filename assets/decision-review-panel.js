import {language} from './i18n.js';
import {field} from './ui.js';
import {action,div,jump,para,fold,callout} from './components.js';
import {getDecisionReview,consultationChoices,ensureReview,recordReview,subjectList} from './decision-review.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
export function consultationPanel(p,edit) {
  const high=p.risks.filter(r=>r.legalHigh==='yes');
  const current=p.guide.decisionReview?.route;
  const panel=div('consultation-review');
  const note=div('consultation-note');
  note.setAttribute('role','status');
  const render=()=>{
    const review=getDecisionReview(p,language.ui);
    note.replaceChildren();
    if(review.reason)note.append(callout(review.reason,true));
    if(review.consultation)note.append(callout(review.consultation,true));
  };
  panel.append(note);
  if(high.length || current) {
    const values={route:current||''};
    const options=consultationChoices(language.ui);
    if(!high.length) options['']=say('Skorší postup nahrádza nové posúdenie','New assessment replaces the earlier action');
    panel.append(
      ...high.map(r=>para(say('Zostáva vysoké riziko','High risk remains')+' · '+(r.title.trim()||r.harm.trim()||String(p.risks.indexOf(r)+1)))),
      field(say('Ako bude prevádzkovateľ postupovať?','What will the controller do?'),values,'route',()=>{
        ensureReview(p).route=values.route;
        edit();
        render();
      },{options,id:'consultation-action'}),
      para(say('V odpovedi nižšie uveďte dôvod, príslušné riziká a ďalšie kroky. Ak už konzultácia prebehla, uveďte dátum, výsledok a spôsob zohľadnenia stanoviska úradu.',
        'Explain your reasons, the risks involved and next steps below. If you have consulted, give the date, outcome and how you addressed the authority’s response.'),'hint'));
  }
  if(high.length || !p.risks.length || current || p.risks.some(r=>!r.legalHigh || r.legalHigh==='uncertain'))
    panel.append(jump(say('Skontrolovať riziká a opatrenia','Review risks and safeguards'),'simple/12','textlink','back'));
  render();
  return {panel,render};
}

export function evidenceReviewPanel(ctx) {
  const {p,s}=ctx;
  const review=getDecisionReview(p,language.ui);
  const panel=div('evidence-review');
  const last=p.guide?.decisionReview?.history?.at(-1);
  if(last)panel.append(fold(say('Posledná kontrola po zmene','Latest review after a change'),
    para(last.at.slice(0,10)+' · '+subjectList(last.flags,language.ui),'hint'),para(last.note,'prose')));
  if(!review.reason) return panel;
  panel.append(callout(review.reason,true));
  const names=s.gates.filter(g=>review.gateNotes[g.id]).map(g=>g.title);
  if(names.length)panel.append(para(names.join(' · '),'hint'));
  if(review.riskIds.size || review.controlIds.size)
    panel.append(para(say('Počet rizík na kontrolu','Risks to review')+' · '+review.riskIds.size+
      say(' / opatrenia na kontrolu',' / safeguards to review')+' · '+review.controlIds.size),
      jump(say('Overiť skúšky a riziká','Review tests and risks'),'simple/12','textlink','back'));
  if(review.critical){
    panel.append(para(say('Najprv vyriešte kritické zistenia a doložte účinnosť opatrení.',
      'Resolve the critical findings and document effectiveness first.')));
    return panel;
  }
  const draft={note:p.guide.decisionReview?.draft||''};
  const reason=field(say('Kto preveril platnosť pre aktuálnu fázu, čo zistil a kde sú doložené skúšky?',
    'Who checked applicability to this phase, what did they find and where are the tests documented?'),draft,'note',()=>{
    ensureReview(p).draft=draft.note;
    ctx.changed();
  },{rows:3});
  const message=para('');
  message.setAttribute('role','status');
  const confirm=action(say('Zaznamenať kontrolu','Record review'),()=>{
    if(!recordReview(p,draft.note)) {
      message.textContent=!draft.note.trim()?say('Uveďte výsledok kontroly a podklady.','Record your findings and evidence.') :
        say('Kontrolu nemožno uložiť. Preverte zistenia a kapacitu histórie.','Cannot save. Review findings and history capacity.');
      return;
    }
    ctx.changed();
    ctx.render();
  },'soft','checked');
  panel.append(fold(say('Ako uzavrieť kontrolu po zmene','Complete the review after changes'),
    para(say('Najprv opravte dotknuté záznamy. Potvrďte kontrolu až po overení aktuálnosti všetkých dotknutých skúšok, odhadov a rozhodnutí. Zápis zostane v auditnej prílohe. Sám nepovoľuje spustenie.',
      'Correct affected records first. Record the review only after checking all affected tests, estimates and decisions for the current scope. This note remains in the audit annex and does not authorise launch.')),
    reason,message,confirm));
  return panel;
}
