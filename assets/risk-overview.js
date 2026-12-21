import { t } from './i18n.js';
import { div, para, jump } from './components.js';
import { h } from './ui.js';
import { recordName } from './report.js';
import { riskState, controlState, estimate } from './assessment.js';
import { checks } from './guide.js';

// The cards are views of saved records, never editable copies inside F46/F48.
export function riskOverview(p, s) {
  const panel = div('risk-overview', h('h3',{},t('overview.title','Riziká pre ľudí')));
  if (!p.risks.length) {
    panel.append(para(t('overview.empty','Ešte ste nepridali žiadne riziko.')));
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
    const level = estimate(r,'inherent');
    const before = !r.inherentLevel ? t('overview.open','Treba posúdiť') :
      (level.pending ? t('overview.pending','Nepotvrdený odhad') + ' · ' : '') + level.value;
    panel.append(h('article',{},h('h4',{},r.title.trim() || (r.sourceId ? recordName(r,s) : t('overview.unnamed','Riziko {n}',{n:i+1}))),
      para(r.harm.trim() || t('overview.noHarm','Opíšte ujmu človeka')),
      h('dl',{},
        row(t('overview.before','Pred ďalšími opatreniami'),before),
        row(t('overview.controls','Opatrenia a skúšky'),linked.length ?
          linked.map(c => para(recordName(c,s)+' · '+controlState(c))) : t('overview.link','Treba priradiť opatrenie')),
        row(t('overview.after','Po opatreniach'),riskState(r, flags)),
        row(t('overview.evidence','Podklady'),[...proof].join(' · ') || t('overview.noEvidence','Podklady treba doplniť')),
        row(t('overview.owner','Zodpovedá'),r.owner.trim() || t('overview.ownerNeeded','Určte zodpovednú osobu'))),
      jump(t('overview.edit','Upraviť riziko'),'risks/'+i,'textlink','arrow')));
  }
  return panel;
}
