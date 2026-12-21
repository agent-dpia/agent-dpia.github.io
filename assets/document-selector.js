import {t} from './i18n.js';
import {div, jump, para, icon} from './components.js';
import {h} from './ui.js';
import {overviewFacts} from './overview.js';

const say = (sk,en) => t.locale === 'en' ? en : sk;
export function documentSelector(p,mode,names) {
  const {open, pending, blockers, stop} = overviewFacts(p);
  const variants = {
    brief: ['person',say('Pre vedenie','For management'),
      say('Rozhodnutie, čo ho ohrozuje, kto má čo urobiť a kedy sa vec znova otvorí. Dlhé odpovede sú skrátené.',
        'Decision, outstanding concerns, owners and next review. Long responses are excerpted.')],
    dpia: ['doc',say('Pre odbornú kontrolu','For review'),
      say('Posúdenie v štruktúre EDPB, vecné prílohy a záznamy vrátane dôvodov zo screeningu, ak bol vyplnený. Podrobná auditná stopa je samostatne.',
        'Assessment in EDPB order with supporting schedules, records and any screening reasons. The detailed audit trail is separate.')],
    plan: ['list',say('Pre realizačný tím','For the project team'),
      say('Úlohy, potrebné zmeny, kontroly a opakované skúšky so zodpovednosťou a termínmi. Na odoslanie otázok jednému kolegovi použite časť Na overenie.',
        'Tasks, remedies, checks and retests with owners and dates. To prepare questions for one person, use To verify.')],
    audit: ['guide',say('Pre audit','For audit'),
      say('Identifikátory a zdrojové väzby, odborné záznamy, kontroly a história zmien. Obsahuje aj podrobné interné údaje.',
        'Identifiers and sources, supporting records, checks and change history. Includes internal details.')],
    full: ['doc',say('Iba hlavná časť','Main assessment only'),
      say('Hlavná časť bez vecných príloh a podrobného zdôvodnenia jednotlivých kritérií screeningu.',
        'Main body without supporting schedules or the detailed reasons for each screening criterion.')],
    summary: ['doc',say('Rozšírené zhrnutie','Extended summary'),
      say('Podrobnejšie zhrnutie s rizikami a opatreniami. Neobsahuje všetky prílohy.',
        'Longer summary with risks and safeguards. Some supporting records are excluded.')],
    all: ['folder',names.all,say('Rozšírené zhrnutie, hlavná časť, vecné prílohy a auditná stopa v jednom súbore.',
      'Extended summary, main assessment, supporting schedules and audit trail in a single file.')]
  };
  const make = key => {
    const [glyph,description] = variants[key];
    const main = ['brief','dpia','plan','audit'].includes(key);
    const link = jump(main ? [icon(glyph),div('',h('strong',{},names[key]),h('small',{'aria-hidden':'true'},description))] :
      description, 'document/'+key,main?'output-card':'textlink');
    if (mode===key) link.setAttribute('aria-current','page');
    return link;
  };
  return div('documents',
    h('nav',{class:'output-grid','aria-label':say('Výstupy','Outputs')},['brief','dpia','plan','audit'].map(make)),
    div('output-detail',para(variants[mode][2]),
      div('more-formats', h('span',{},say('Ďalšie možnosti','Other formats')),['full','summary','all'].map(make))),
    jump([icon('list'),h('span',{},say('Otvorené otázky','Open guide questions')+' · '+open.length),
      h('span',{},say('Úlohy','Open tasks')+' · '+pending.length),h('span',{},say('Kritické upozornenia','Critical alerts')+' · '+blockers.length),
      h('span',{},say('Zaznamenané prekážky','Recorded obstacles')+' · '+stop),icon('chevron')],'topics',
      'output-status'+(blockers.length || stop ? ' attention':'')));
}
