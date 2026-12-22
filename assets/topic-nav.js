import {h} from './ui.js';
import {div,icon,head,jump,para} from './components.js';
import {language} from './i18n.js';
import {groups,stepInfo} from './simple-plan.js';
import {adaptiveItems,activeKinds} from './adaptive.js';
import {progressCode,stateLabel} from './answer-progress.js';
import {topics,topicFor,topicStatus,topicLabel,mainFor} from './topics.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const topicName=t=>topicLabel(t,language.ui);
const topicNumber=t=>topics.indexOf(t)+1;
const title=t=>t.question[language.ui==='en'?1:0];
const numberBadge=(t,status)=>h('span',{class:'topic-number'},status.finished?icon('check'):topicNumber(t));
const topicText=(t,status)=>topicName(t)+' · '+status.assessed+'/'+t.steps.length+
  (status.outstanding?say(' · otvorené doplnenia ',' · open details ')+status.outstanding:'');

export function topicRail(p,n) {
  const panel=h('nav',{class:'topic-rail','aria-label':say('Témy posúdenia','Assessment topics')});
  const entries=topics.map(t=>{
    const current=t===topicFor(n);
    const link=jump('','simple/'+t.steps[0],'topic-jump');
    const parts=div('topic-parts');
    if(current) {
      link.setAttribute('aria-current','step');
      for(const step of t.steps) {
        const part=jump([h('span'),stepInfo(step,language.ui).title],'simple/'+step,'topic-part');
        if(step===n)part.setAttribute('aria-current','page');
        parts.append(part);
      }
    }
    const row=div('topic-row',link,current?parts:null);
    panel.append(row);
    return {t,row,link,parts};
  });
  // Repaint in place, keeping keyboard focus and the user's position.
  function refresh() {
    const details=adaptiveItems(p,language.ui);
    for(const {t,link,row,parts} of entries) {
      const status=topicStatus(p,t,details);
      row.classList.toggle('is-finished',status.finished);
      link.replaceChildren(numberBadge(t,status),h('span',{},topicName(t)));
      link.title=topicText(t,status);
      link.setAttribute('href','#'+status.target);
      Array.from(parts.children).forEach((el,i)=>{
        const state=progressCode(p,mainFor(t.steps[i]));
        el.dataset.progress=state;
        el.firstChild.replaceChildren(['assessed','na'].includes(state)?icon('check'):state==='waiting'?icon('clock'):'');
        el.title=stateLabel(state,language.ui);
      });
    }
  }
  refresh();
  return {panel,refresh};
}
export function topicHeader(n,state) {
  const t=topicFor(n),pos=topicNumber(t);
  const label=say('Téma '+pos+' zo 6','Topic '+pos+' of 6');
  const pick=jump(say('Všetky témy','All topics'),'simple/list','textlink','list');
  pick.id='simple-pick';
  const segments=div('topic-segments',topics.map((item,i)=>h('span',{class:i<pos?'is-current':''})));
  segments.setAttribute('aria-hidden','true');
  return div('topic-heading',div('simple-bar',div('simple-location',h('strong',{},label),
    h('span',{},topicName(t)),state),pick),segments,
    div('topic-question',stepInfo(n,language.ui).title+' · '+(t.steps.indexOf(n)+1)+say(' z ',' of ')+t.steps.length));
}

export function topicMap(p) {
  const details=adaptiveItems(p,language.ui);
  const blocks=topics.map(t=>{
    const status=topicStatus(p,t,details);
    const links=t.steps.map(n=>{
      const items=details.filter(item=>item.step===n);
      const active=items.filter(item=>activeKinds.includes(item.kind)).length;
      const waiting=items.filter(item=>item.kind==='waiting').length;
      const state=progressCode(p,mainFor(n));
      const addressed=['assessed','na'].includes(state);
      const mark=addressed?'check':state==='waiting'?'clock':state==='ready'?'edit':'';
      const link=jump([h('span',{class:'simple-number'},mark?icon(mark):null),
        div('',h('strong',{},stepInfo(n,language.ui).title),
          h('small',{},stateLabel(state,language.ui),
            active?say(' · Na kontrolu ',' · To review ')+active:'',
            waiting?say(' · Čaká ',' · Waiting ')+waiting:'')),icon('chevron')],'simple/'+n,'simple-row');
      link.dataset.progress=state;
      link.title=say('Krok ','Step ')+n;
      if(addressed)link.classList.add('addressed');
      return link;
    });
    return h('section',{class:'topic-section'+(status.finished?' is-finished':''),'data-topic':topicNumber(t)},
      div('topic-map-label',numberBadge(t,status),div('',h('h2',{},title(t)),
        jump(say('Otvoriť tému','Open topic'),status.target,'textlink topic-open','arrow'))),
      div('topic-map-parts',links));
  });
  const done=groups.filter(([key])=>['assessed','na'].includes(progressCode(p,key))).length;
  return div('simple-map',head(say('Šesť tém posúdenia','Six assessment topics'),p.name),
    div('simple-bar',h('strong',{},say('Posúdené alebo odôvodnene vylúčené hlavné otázky','Main questions assessed or excluded with reasons')+' · '+done+' / 16'),
      jump(say('Skontrolovať DPIA','Review DPIA'),'simple/review','link-button primary','checked')),
    para(say('Začnite ľubovoľnou témou alebo otvorte konkrétnu otázku. Pri kontrole uvidíte aj doplnenia a chýbajúce podklady.',
      'Start with any topic or open an individual question. The review also covers outstanding details and evidence.'),'hint'),
    div('topic-map-list',blocks),
    div('actions',jump(say('Všetky otázky','All questions'),'topics','textlink','list'),
      jump(say('Odborný prehľad','Expert overview'),'expert','textlink','guide')));
}
