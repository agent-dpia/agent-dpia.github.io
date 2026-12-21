import {phrase, t} from './i18n.js';
import { div, para, jump, callout } from './components.js';
import { h } from './ui.js';
import { recordName } from './report.js';
import { riskState, controlState, estimate } from './assessment.js';
import { checks } from './guide.js';

// The cards are views of saved records, never editable copies inside F46/F48.
export function riskOverview(p, s) {
  const panel = div('risk-overview', h('h3',{},t('overview.title',phrase('Riziká pre ľudí'))));
  if (!p.risks.length) {
    panel.append(para(t('overview.empty',phrase('Ešte ste nepridali žiadne riziko.'))));
    return panel;
  }
  const flags = checks(p);
  const controls = new Map(p.controls.map(c=>[c.id,c]));
  const evidence = new Map(p.evidence.map(e=>[e.id,e]));
  const edges = new Map();
  for (const {from,to} of p.guide?.links || []) {
    if (!edges.has(from)) edges.set(from,[]);
    edges.get(from).push(to);
  }
  const row = (label,text) => div('overview-item',h('dt',{},label),h('dd',{},text));
  for (const [i,r] of p.risks.entries()) {
    const linked = (edges.get(r.id) || []).map(id=>controls.get(id)).filter(Boolean);
    const proof = new Set([r,...linked].flatMap(record=>[
      record.evidence.trim(),...(edges.get(record.id) || []).filter(id=>evidence.has(id)).map(id=>recordName(evidence.get(id),s))
    ]).filter(Boolean));
    const alerts = flags.filter(issue => issue.riskIds?.includes(r.id));
    const level = estimate(r,'inherent');
    const before = !r.inherentLevel ? t('overview.open',phrase('Treba posúdiť')) :
      (level.pending ? t('overview.pending',phrase('Nepotvrdený odhad')) + ' · ' : '') + level.value;
    panel.append(h('article',{},h('h4',{},(r.title.trim() || r.sourceId ? recordName(r,s) : t('overview.unnamed',phrase('Riziko {n}'),{n:i+1}))),
      ...alerts.map(issue => callout(div('', para(issue.message),
        jump(t.locale==='en'?'Review this record':'Preveriť záznam',issue.route,'textlink','arrow')),true)),
      para(r.harm.trim() || t('overview.noHarm',phrase('Opíšte ujmu človeka'))),
      h('dl',{},
        row(t('overview.before',phrase('Pred ďalšími opatreniami')),before),
        row(t('overview.controls',phrase('Opatrenia a skúšky')),linked.length ?
          linked.map(c => para(recordName(c,s)+' · '+controlState(c))) : t('overview.link',phrase('Treba priradiť opatrenie'))),
        row(t('overview.after',phrase('Po opatreniach')),riskState(r, flags)),
        row(t('overview.evidence',phrase('Podklady')),[...proof].join(' · ') || t('overview.noEvidence',phrase('Podklady treba doplniť'))),
        row(t('overview.owner',phrase('Zodpovedá')),r.owner.trim() || t('overview.ownerNeeded',phrase('Určte zodpovednú osobu')))),
      jump(t('overview.edit',phrase('Upraviť riziko')),'risks/'+i,'textlink','arrow')));
  }
  return panel;
}
