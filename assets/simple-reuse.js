// Read-only excerpts. The editor previews the text and owns the explicit insert.
// Never use a whole report projection here: it can include defaults or findings.
const limit = 1200;
const normal = value => value.normalize('NFC').replace(/\s+/gu,' ').trim().toLowerCase();
const empty = /^(?:n\s*\/?\s*a|not applicable|neuplatňuje sa|netýka sa(?: tohto prípadu)?|nevzťahuje sa|tbd|todo|unknown|neviem|zatiaľ neviem|na overenie|treba preveriť|ešte preverujeme|to be checked|to be verified|pending|yes|no|áno|nie|approved|schválené|go|no[- ]?go|pass|fail)[.!]?$/iu;
function clean(value) {
  if (typeof value !== 'string' || !/[\p{L}\p{N}]/u.test(value) || empty.test(normal(value))) return '';
  return value.trim();
}

export function suggestions(p, id, lang = 'sk') {
  const target = p?.fields?.[id];
  if (!target || target.status === 'na') return [];
  const say = (sk,en) => lang === 'en' ? en : sk;
  const usable = key => p.fields[key]?.status !== 'na';
  const screen = usable('F09') ? p.screening : null;
  const actions = usable('F19') ? p.system?.actions || [] : [];
  const flows = usable('F20') ? p.guide?.facts?.flows || [] : [];
  const purposes = usable('F14') ? [...(p.purposes || []), p.guide?.purpose].filter(Boolean) : [];
  const risks = p.risks || [], controls = p.controls || [];
  const offers = [];
  const seen = [normal(target.text || '')];

  const join = (...values) => values.map(clean).filter(Boolean).join(' · ');
  const part = (sk,en,value) => clean(value) && say(sk,en) + ' – ' + clean(value);
  // Keep the context with the excerpt. A name or title alone isn't an answer.
  const row = (context,...facts) => facts.some(clean) && join(context,...facts);
  function offer(from,sk,en,lines) {
    if (offers.length === 3) return;
    const chunks = new Map();
    for (const line of lines) {
      const value = clean(line);
      if (!value) continue;
      const key = normal(value);
      if (seen.some(text=>text.includes(key)) || chunks.has(key)) continue;
      chunks.set(key,value);
    }
    // Omit an oversized group rather than dropping caveats or failed tests.
    const text = [...chunks.values()].join('\n');
    if (!text || text.length > limit) return;
    seen.push(normal(text));
    offers.push({from, label:say(sk,en), text});
  }
  function prior(key,sk,en) {
    if (usable(key)) offer(key,sk,en,[p.fields[key]?.text]);
  }
  function criterion(key,sk,en) {
    const item = screen?.criteria?.[key];
    if (item?.answer === 'yes' || item?.answer === 'no')
      offer('screening',sk,en,[item.reason]);
  }
  switch (id) {
    case 'F01':
      offer('screening','Prevádzkovateľ zo screeningu','Controller from screening',[screen?.controller]);
      break;
    case 'F07':
      offer('screening','Autor screeningu','Screening author',[part('Autor screeningu','Screening author',screen?.author)]);
      break;
    case 'F11':
      offer('decision','Revízia podľa rozhodnutia','Review in the decision record',[p.decision?.review]);
      offer('risks','Revízie jednotlivých rizík','Risk reviews',risks.map(r=>row(r.title,r.monitoring,r.review)));
      offer('screening','Revízia screeningu','Screening review',[part('Revízia screeningu','Screening review',screen?.review)]);
      break;
    case 'F13':
      offer('actions','Ľudia dotknutí úkonmi','People affected by actions',actions.map(a=>a.details?.people));
      offer('purposes','Údaje pri jednotlivých účeloch','Data by purpose',purposes.map(v=>row(v.name || v.result,v.data)));
      offer('flows','Údaje v jednotlivých tokoch','Data by flow',flows.map(f=>row(f.source,f.data)));
      break;
    case 'F14':
      if (purposes.some(v=>normal(v.name || v.result || '') === normal(screen?.operation || ''))) break;
      offer('screening','Opis operácie zo screeningu','Processing description from screening',[screen?.operation]);
      break;
    case 'F16':
      prior('F19','Ako systém postupuje','How the system works');
      offer('actions','Opisy úkonov','Action descriptions',actions.map(a=>a.description));
      break;
    case 'F17':
      criterion('scale','Rozsah zo screeningu','Scale from screening');
      break;
    case 'F18':
      offer('screening','Odvetvie zo screeningu','Sector from screening',[screen?.sector]);
      if (!offers.length) criterion('vulnerable','Postavenie ľudí v screeningu','People’s circumstances from screening');
      break;
    case 'F20':
      prior('F19','Priebeh jednej úlohy','A typical task');
      break;
    case 'F21':
      offer('flows','Systémy v tokoch údajov','Systems in data flows',flows.map(f=>f.system));
      offer('actions','Nástroje pri úkonoch','Tools used for actions',actions.map(a=>a.details?.tool));
      break;
    case 'F22':
      offer('actions','Obmedzenia pri úkonoch','Limits on actions',actions.map(({details:d})=>
        row(d?.tool,d?.scope,part('Vynútenie','Enforcement',d?.enforcement))));
      break;
    case 'F28':
      offer('flows','Uchovanie a výmaz v tokoch','Retention and erasure in data flows',
        flows.map(f=>row(join(f.system,f.data),f.retention)));
      offer('purposes','Potreba údajov podľa účelu','Why data is needed by purpose',
        purposes.map(v=>row(join(v.name || v.result,v.data),v.why)));
      prior('F23','Pamäť systému','System memory');
      break;
    case 'F31':
      prior('F32','Postup pri uplatnení práv','How people exercise their rights');
      break;
    case 'F33':
      offer('actions','Možnosti zásahu človeka','Human intervention',actions.map(a=>row(a.description,a.details?.operator)));
      criterion('decision','Vplyv rozhodovania zo screeningu','Impact of decisions from screening');
      break;
    case 'F35':
      offer('flows','Krajiny v tokoch údajov','Countries in data flows',
        flows.map(f=>row(join(f.system,f.recipient),f.country)));
      break;
    case 'F38':
      prior('F22','Oprávnenia systému','System permissions');
      break;
    case 'F40':
    case 'F43': {
      const type = id === 'F40' ? 'N' : 'U';
      offer('risks','Zaznamenané scenáre ujmy','Recorded harm scenarios',
        risks.filter(r=>r.type === type).map(r=>row(r.title,r.cause,r.harm)));
      break;
    }
    case 'F41':
      offer('purposes','Nevyhnutnosť pri jednotlivých účeloch','Necessity by purpose',
        purposes.map(v=>row(v.name || v.result,v.why, v.basis === 'f' && usable('F26') && v.necessity)));
      break;
    case 'F42':
      prior('F41','Posúdené alternatívy','Alternatives considered');
      break;
    case 'F44':
      offer('risks','Metódy pri jednotlivých rizikách','Methods by risk',risks.map(r=>row(r.title,r.method,r.horizon)));
      break;
    case 'F45':
      offer('risks','Východisková ochrana pri rizikách','Baseline safeguards by risk',
        risks.map(r=>row(r.title,r.baseline,r.initialControls)));
      break;
    case 'F46':
      offer('risks','Dôvody prvotných odhadov','Reasons for initial estimates',risks.map(r=>row(r.title,r.inherentReason)));
      break;
    case 'F47':
      offer('risks','Dodatočné opatrenia pri rizikách','Additional safeguards by risk',risks.map(r=>row(r.title,r.additionalControls)));
      offer('controls','Opisy opatrení','Safeguard descriptions',controls.map(c=>row(c.title,c.description)));
      break;
    case 'F48':
      offer('risks','Rozsah a neistoty odhadov','Scope and uncertainty of estimates',
        risks.map(r=>row(r.title,r.residualScope,r.residualReason)));
      offer('tests','Výsledky a limity skúšok','Test results and limits',controls.map(c=>
        row(c.title,part('Výsledky','Results',c.results),part('Limity','Limits',c.limits))));
      offer('actions','Skúšky jednotlivých úkonov','Tests of individual actions',actions.flatMap(a=>
        (a.details?.tests || []).map(t=>row(join(a.description,t.name),part('Skutočný výsledok','Actual result',t.actual)))));
      break;
    case 'F49':
      offer('controls','Vlastníci a termíny opatrení','Safeguard owners and deadlines',controls.map(c=>
        row(c.title,part('Zodpovedá','Owner',c.owner),part('Termín','Due',c.deadline),part('Náprava','Remediation',c.remediation))));
      offer('risks','Termíny pri rizikách','Deadlines by risk',risks.map(r=>row(r.title,r.deadline)));
      break;
    case 'F50':
      offer('tests','Opakovanie skúšok opatrení','Safeguard retesting',controls.map(c=>row(c.title,c.review,c.retest)));
      break;
    case 'F51':
      offer('screening','Záznam o rade pri screeningu','Advice recorded at screening',
        [part('Pri screeningu','At screening',screen?.dpo)]);
      break;
    case 'F52':
      offer('risks','Reakcie na radu pri rizikách','Responses to advice by risk',risks.map(r=>row(r.title,r.dpo)));
      offer('decision','Rada a reakcia v rozhodnutí','Advice and response in the decision record',[p.decision?.dpo]);
      break;
  }
  return offers;
}
