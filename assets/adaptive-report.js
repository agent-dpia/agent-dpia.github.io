// The same rules drive the interactive review and the exports. Compute a
// read-only projection in the report language. Only the audit prints the
// complete rule trace, including old confirmations and unanswered branches.
import {tr} from './i18n.js';
import {questions} from './guide.js';
import {signalAnswers} from './follow-ups.js';
import {adaptiveItems,kindLabel,openKinds,RULE_VERSION} from './adaptive.js';
import {prompts,sharedFor} from './reuse.js';
import {stale} from './adaptive-state.js';

const label=(sk,en)=>tr.locale==='en'?en:sk;
const join=(...items)=>items.filter(Boolean).join(' · ');
const plain=s=>s?.trim().replace(/\s+/gu,' ') || '';
const step=n=>label('Krok ','Step ')+n;

export function followUps(p) {
  const items=adaptiveItems(p,tr.locale);
  const byId=new Map(items.map(item=>[item.id,item]));
  const bucket=kind=>items.filter(item=>item.kind===kind);
  const open=openKinds.map(kind=>({kind,title:kindLabel(kind,tr.locale),rows:bucket(kind)}))
    .filter(group=>group.rows.length);
  const counts=join(...open.map(group=>group.title+' ('+group.rows.length+')'));
  return {items,byId,open,counts};
}

function questionFor(item) {
  // While applicability is unknown, resolve the trigger first. Do not send
  // a reviewer into the detailed questionnaire before its prerequisites.
  if (item.kind==='verify') {
    const cue=item.cues.find(c=>!c.answer || c.answer==='unsure');
    if (cue) return cue.question;
  }
  if (item.kind==='waiting' && !item.tasks.some(task=>!task.done)) {
    const unclear=item.cues.find(c=>c.answer==='unsure');
    return join(unclear?.question || item.prompt || questions[item.id][0],item.reason);
  }
  if (item.kind==='waiting' || item.kind==='review' || item.kind==='exclude')
    return join(questions[item.id][0],item.reason);
  return item.prompt || questions[item.id][0];
}

export function firstFollowUp(follow) {
  const first=follow.open.find(g=>!['waiting','later'].includes(g.kind));
  if (!first) return '';
  const row=first.rows[0];
  return join(step(row.step),first.title,questionFor(row));
}

// Deferred details remain counted and can be found by step. An individual
// task or exception must remain visible even if the related branch is closed.
export function followUpList({follow,refs,esc,add,withTasks}) {
  for (const {kind,title,rows} of follow.open) {
    const prefix='**'+title+' · '+rows.length+'**';
    if (kind==='later') {
      const byStep=new Map(), dependencies=[];
      for (const row of rows) {
        if (!row.deferred) {
          dependencies.push('- '+esc(join(refs.get(row.id),step(row.step),plain(row.prompt))));
          continue;
        }
        if (!byStep.has(row.step)) byStep.set(row.step,new Set());
        byStep.get(row.step).add(refs.get(row.id));
      }
      const items=Array.from(byStep,([n,sections])=>step(n)+' ('+[...sections].join(', ')+')');
      add(prefix+'\n\n'+label(
        'Po doplnení súvisiacich krokov sa rozsah otázok prehodnotí. Tieto položky ostávajú otvorené.',
        'The scope will be reviewed after the related steps. These items remain open.')+
        (items.length?'  \n'+items.join(' · '):''));
      if (dependencies.length) add(dependencies.join('\n'));
      continue;
    }
    const items=rows.map(row=>{
      const line=join(refs.get(row.id),step(row.step),plain(questionFor(row)));
      return withTasks(row.id,'- '+esc(line));
    });
    add(prefix+'\n\n'+items.join('\n'));
  }
}

export function auditIntro(follow) {
  return '**'+join(label('Pravidlá sprievodcu','Guide rules'),RULE_VERSION,
    label('Doplňujúce otázky','Additional questions')+' · '+follow.items.length)+'**\n\n'+
    label('Pri každej doplňujúcej otázke je uvedený krok a dôvod jej zobrazenia alebo odloženia. Odkazy označujú položky, ktoré pravidlo zohľadňuje. Ich obsah treba overiť. Návrh vylúčenia zostáva otvorený až do odôvodneného potvrdenia. Záznam zmien zahŕňa iba udalosti uložené v tomto posúdení.',
      'Each additional question lists its step and the reason it is shown or deferred. Links identify the fields used by the rule. Check their contents separately. A proposed exclusion stays open until confirmed with reasons. The history covers only events saved in this assessment.');
}

const actionName=action=>({
  assess:label('Posúdenie','Assessment'),
  exclude:label('Vylúčenie','Exclusion'),
  reopen:label('Znovu otvorené','Reopened'),
  change:label('Zmena','Change'),
  context:label('Prvé doplnenie podkladu po potvrdení','First supporting entry after confirmation'),
  link:label('Prepojenie úlohy','Task linked'),
  unlink:label('Odpojenie úlohy','Task unlinked'),
  cite:label('Prepojenie údaja','Detail linked'),
  uncite:label('Odpojenie údaja','Detail unlinked')
})[action];

const cueAnswer=cue=>signalAnswers[cue.answer]?.[tr.locale==='en'?1:0] || label('Bez odpovede','Unanswered');
export const recordedCues=row=>row?.cues.filter(c=>c.answer).map(c=>join(c.question,cueAnswer(c))).join('\n') || '';

// Excerpts offered in the editor are hints, not answers. Export only a
// structured detail from its owner or a link the user has chosen. Never
// replace an expired link with an unreviewed value from a different scope.
export function reusedDetails(row,{p,sections,answer='',audit=false}) {
  if (!row) return '';
  const excluded=p.fields[row.id].status==='na';
  if (excluded && !audit) return '';
  const seen=new Set(), lines=[];
  const source=id=>audit?id:id!==row.id && sections.get(id) && label('Časť ','Section ')+sections.get(id);
  const links=row.linked || [];
  const linked=new Set(links.map(l=>l.key));
  // Only after confirming the role summary can its structured owners stand
  // for a factual answer. Screening authors never become DPIA authors here.
  const roles=row.id==='F07' && row.kind==='done' && row.ready ?
    row.facts.filter(f=>f.key==='decision:actor' ||
      /^risk:[^:]+:owner$|^control:[^:]+:implementation$/.test(f.key)) : [];
  // An exclusion must not present retained inputs as current. Keep them in
  // the audit so a reviewer can check the reason against the original data.
  const shared=excluded ? sharedFor(p,row.id,tr.locale,true) : row.shared || [];
  for (const fact of [...shared,...roles]) {
    const text=plain(fact.value);
    if (!text || linked.has(fact.key) || (!audit && plain(answer)===text)) continue;
    const title=join(excluded && label('Údaj pri vylúčenej položke','Retained with the exclusion'),
      fact.label,source(fact.source),audit && fact.key,fact.value);
    if (seen.has(title)) continue;
    seen.add(title);
    lines.push(title);
  }
  for (const link of links) {
    // Keep source, scope and date for the audit even if the answer already
    // quotes the original. In the DPIA use a section reference for copies.
    const value=plain(link.value);
    const original=p.fields[link.source];
    const repeated=link.whole && ['review','scope','conditions'].some(k=>
      link.key==='decision:'+k && value===plain(p.decision[k]));
    const quoted=value && (value===plain(answer) || repeated ||
      original?.status!=='na' && value===plain(original?.text));
    const active=link.valid && !excluded && !stale(p,row.id) && row.kind!=='review';
    const state=excluded ? label('Prepojenie pri vylúčenej položke','Link retained with the exclusion') :
      active ? label('Prepojený údaj','Linked detail') :
      label('Prepojenie na nové posúdenie','Link awaiting reassessment');
    const stored=audit && p.guide?.reuse?.refs[row.id]?.find(r=>r.key===link.key);
    const coverage=link.covers?.map(k=>prompts[k][tr.locale==='en'?2:1]).join(', ');
    const line=join(state,source(link.source),link.valid && link.label,link.scope,coverage,
      (audit || (active && !quoted)) && link.value,audit && link.key,audit && link.at,
      stored && stored.value!==link.value && join(label('Pri prepojení','At linking'),stored.lang,stored.value));
    if (!seen.has(line)) lines.push(line);
    seen.add(line);
  }
  return lines.join('\n');
}

// Keep assessed text, source links and original input in the normal field
// entry. Place its route, sources and dated history beside it to prevent
// repeating a separate 41-question catalogue in the annex.
export function auditRoute(row,{p,esc,pin,f}) {
  if (!row) return '';
  const text=(...values)=>esc(join(...values.map(plain)));
  const seen=new Set();
  const lines=[
    join(label('Pravidlo','Rule')+' '+RULE_VERSION+' / '+row.id,
      step(row.step),kindLabel(row.kind,tr.locale)),
    row.kind==='na' ? label('Dôvod vylúčenia je uvedený pri odpovedi.', 'See the recorded reason for this exclusion.') :
      text(row.reason)
  ];
  if (row.basis && row.reason!==row.basis && !row.deferred)
    lines.push(text(label('Dôvod odporúčania sprievodcu','Guide rationale'),row.basis));
  const origins=[];
  for (const id of row.sources) {
    const source=f(id);
    if (!source || id===row.id || seen.has(id)) continue;
    seen.add(id);
    origins.push(pin(source.source,id));
  }
  if (origins.length) lines.push(join(row.evidence ?
    label('Podklady na kontrolu v súvisiacich položkách','Check the evidence in related fields') :
    label('Súvisiace položky','Related fields'),origins.join(', ')));
  for (const cue of row.cues) lines.push(text(cue.question,cueAnswer(cue)));
  const reused=reusedDetails(row,{p,audit:true});
  if (reused) lines.push(esc(reused).replaceAll('\n','  \n'));
  for (const task of row.tasks) {
    const number=p.guide?.tasks.findIndex(t=>t.id===task.id);
    if (number>=0) lines.push(text((task.done ? label('Vybavená úloha','Completed task') :
      label('Otvorená úloha','Open task'))+' '+(number+1),task.field));
  }
  for (const [i,event] of row.history.entries()) {
    // If a task still has the same wording, its numbered entry preserves the
    // original text. Keep the historical wording for deleted or edited tasks.
    let reason=event.reason;
    const raw=p.guide?.routing?.[row.id]?.history?.[i];
    if (event.action==='cite' && raw) {
      const current=p.guide.reuse?.refs[row.id]?.filter(ref=>raw.sources.includes(ref.source) &&
        raw.reason===[ref.scope,ref.value].filter(Boolean).join(' · '));
      if (current?.length===1) reason=join(current[0].source,current[0].key);
    }
    if (['link','unlink'].includes(event.action)) {
      const matches=p.guide?.tasks.filter(task=>raw?.reason===task.question &&
        (raw.sources.includes(task.field) || !task.field)) || [];
      if (matches.length===1)
        reason=join(label('Úloha ','Task ')+(p.guide.tasks.indexOf(matches[0])+1),matches[0].field);
    }
    lines.push(text(event.at,actionName(event.action),reason,
      event.version && label('Pravidlá ','Rules ')+event.version));
  }
  return lines.filter(Boolean).join('  \n');
}
