// Live projections, never inferred answers. A source key identifies the same
// fact in either language and in every place that consumes it. Entries without
// a persistent row ID are one ordered collection, never a link to row n.
import {mode,hasType,hasCapability} from './profile.js';
import {createLocalizer} from './i18n.js';
import {catalogName} from './catalog-names.js';

const skTitle=createLocalizer({ui:'sk'}).t, enTitle=createLocalizer({ui:'en'}).t;
const empty=/^(?:n\s*\/\s*a|tbd|todo|unknown|unsure|neviem|zatiaľ neviem|na overenie|overiť|pending|to be checked|to be verified|not applicable|neuplatňuje sa|yes|no|áno|nie|go|no[- ]?go|pass|fail)[.!]?$/iu;
const text=v=>typeof v==='string' && /[\p{L}\p{N}]/u.test(v) && !empty.test(v.trim()) ? v.trim() : '';
const join=(...values)=>values.filter(Boolean).join(' · ');
const part=(name,value)=>text(value) && name+' – '+text(value);
function title(row,lang,p) {
  const name=text(row.title);
  if (!name || !row.sourceId) return name;
  const sk=catalogName(row.sourceId,skTitle,p), en=catalogName(row.sourceId,enTitle,p);
  return name===sk || name===en ? (lang==='en'?en:sk) : name;
}

export {title as knownTitle, text as substantiveText};

export function knownFor(p,id,lang='sk') {
  const fields=p.fields||{}, guide=p.guide||{};
  const layer=mode(p),agent=['legacy','agent'].includes(layer);
  const say=(sk,en)=>lang==='en'?en:sk;
  const allowed=source=>fields[source]?.status!=='na';
  const screen=allowed('F09') && p.screening || {};
  const decision=allowed('F57') && p.decision || {};
  const controls=allowed('F47') && p.controls || [];
  const risks=allowed('F43') && p.risks || [];
  const purposes=allowed('F14') && p.purposes || [];
  const actions=allowed('F19') && p.system?.actions || [];
  const flows=allowed('F20') && guide.facts?.flows || [];
  const facts=[];
  const add=(source,key,label,raw)=>{
    const value=text(raw);
    // Keep an oversized group at its source instead of omitting caveats.
    if(!value || !allowed(source) || value.length>30000) return;
    const stale=guide.routing?.[source]?.stale;
    const pending=fields[source]?.status==='waiting';
    const qualifier=stale?say('na opätovnú kontrolu','recheck'):
      pending?say('čaká na podklady','awaiting information'):'';
    facts.push({source,key,label:join(label,qualifier),value});
  };
  const result=(mode,sk,en)=>facts.length?{facts,mode,prompt:say(sk,en)}:null;
  const note=(source,sk,en)=>{
    const draft=fields[source]?.status==='working';
    add(source,'field:'+source,join(say(sk,en),draft && say('návrh','draft')),fields[source]?.text);
  };
  const people=()=>note('F13','Dotknuté osoby a údaje','People and data');
  const procedure=()=>note('F19','Postup systému','System workflow');
  const supplier=()=>note('F01','Prevádzkovateľ a zapojené služby','Controller and services involved');
  const protection=()=>note('F38','Opis ochrany údajov','Data protection arrangements');
  const rights=()=>note('F32','Postup pri žiadostiach','Handling requests');
  const review=()=>add('F57','decision:review',say('Revízia podľa rozhodnutia','Review in the decision record'),decision.review);
  const scope=()=>add('F57','decision:scope',say('Rozsah rozhodnutia','Decision scope'),decision.scope);
  const conditions=()=>add('F57','decision:conditions',say('Podmienky rozhodnutia','Conditions in the decision record'),decision.conditions);
  const countries=()=>add('F09','screening:countries',say('Krajiny v screeningu','Countries in the screening'),
    (screen.countries||[]).map(c=>join(text(c.country),text(c.scope))).filter(Boolean).join('\n'));
  const sector=()=>add('F09','screening:sector',say('Kontext zo screeningu','Screening context'),screen.sector);
  function criterion(name,sk,en,entry=screen.criteria?.[name]) {
    if(!entry?.answer) return;
    add('F09','screening:'+name,join(say(sk,en),entry.answer==='open' && say('otvorené','open')),entry.reason);
  }
  function flowList() {
    const lines=flows.map((f,i)=>{
      const value=join(part(say('Zdroj','Source'),f.source),part(say('Údaje','Data'),f.data),
        part(say('Účel','Purpose'),f.purpose),part(say('Systém','System'),f.system),
        part(say('Príjemca','Recipient'),f.recipient),part(say('Krajina','Country'),f.country),
        part(say('Uchovanie','Retention'),f.retention));
      return value && join(say('Tok ','Flow ')+(i+1),value);
    });
    add('F20','flows:list',say('Zaznamenané toky','Recorded flows'),lines.filter(Boolean).join('\n'));
    if(!lines.some(Boolean)) note('F20','Cesta údajov','Data flow');
  }
  function byPurpose() {
    note('F14','Účel spracúvania','Purpose of processing');
    if(!purposes.length) add('F14','purpose:guide',say('Cieľ služby','Service objective'),guide.purpose?.result);
    purposes.forEach((v,i)=>{
      const label=say('Účel ','Purpose ')+(i+1);
      add('F14','purpose:'+v.id+':purpose',label,join(text(v.name),part(say('Fáza','Phase'),v.phase),
        part(say('Ľudia','People'),v.people),part(say('Údaje','Data'),v.data)));
    });
  }
  function actionsList() {
    const authority={
      proposal:say('iba návrh','proposal only'),
      approval:say('človek schvaľuje každý úkon','human approval for each action'),
      automatic:say('samostatný úkon','automatic action'),
      unknown:say('samostatnosť sa preveruje','autonomy under review')
    };
    const permission={
      read:say('len čítanie','read only'),draft:say('príprava návrhu','drafting'),
      classify:say('triedenie alebo bodovanie','classification or scoring'),
      write:say('zápis alebo zmena','write or edit'),send:say('odosielanie','sending'),
      delete:say('výmaz','erasure'),other:say('iné alebo kombinované','other or combined'),
      none:say('bez prístupu k nástroju','no tool access'),
      unknown:say('ešte sa preveruje','under review')
    };
    const timing={
      before:say('pred účinkom','before it takes effect'),after:say('až po vykonaní','only afterwards'),
      both:say('pred aj po vykonaní','before and after'),none:say('zásah nie je možný','no intervention possible')
    };
    const lines=actions.map((a,i)=>{
      const d=a.details||{};
      const row=join(text(a.description),authority[a.authority],part(say('Nástroj','Tool'),d.tool),
        part(say('Oprávnenie','Permission'),permission[d.permission]),
        part(say('Obmedzenia','Limits'),d.scope),part(say('Vynútenie','Enforcement'),d.enforcement),
        part(say('Zásah','Intervention'),timing[d.timing]),part(say('Kto a ako','Who and how'),d.operator));
      return row && join(say('Úkon ','Action ')+(i+1),row);
    });
    add('F19','actions:list',say('Úkony systému','System actions'),lines.filter(Boolean).join('\n'));
  }
  function riskFacts(key,sk,en,read) {
    risks.forEach((r,i)=>{
      add('F43','risk:'+r.id+':'+key,join(say(sk,en)+' '+(i+1),title(r,lang,p),text(r.phase),text(r.scope)),read(r));
    });
  }
  function safeguard(c,i,key,label,value) {
    const name=join(say('Opatrenie ','Safeguard ')+(i+1),title(c,lang,p),text(c.scope));
    add('F47','control:'+c.id+':'+key,join(name,label),value);
  }
  function owners(c,i){
    safeguard(c,i,'implementation',say('zavedenie','implementation'),
      join(text(c.owner),part(say('Termín zavedenia','Implementation due'),c.deadline)));
    safeguard(c,i,'verifier',say('overuje','verifier'),c.verifier);
  }
  function test(c,i) {
    const state={
      implemented:say('zavedené','implemented'),partial:say('čiastočne zavedené','partly implemented'),
      planned:say('plánované','planned')
    };
    const outcome={
      notdone:say('skúška sa nevykonala','not tested'),fail:say('skúška zlyhala','test failed'),
      unclear:say('nejednoznačné','inconclusive'),unobservable:say('nepozorovateľné','not observable'),
      outdated:say('neaktuálne','outdated'),pass:say('úspech v uvedenom rozsahu','passed within the recorded scope')
    };
    if(!c.state && !c.validation && ![c.date,c.results,c.evidence,c.limits].some(text)) return;
    safeguard(c,i,'test',say('stav a skúška','status and test'),join(
      state[c.state] || say('stav zavedenia neurčený','implementation status unknown'),
      outcome[c.validation] || say('bez záveru skúšky','test outcome unknown'),
      part(say('Dátum skúšky','Test date'),c.date),text(c.results),
      part(say('Podklad','Evidence'),c.evidence),part(say('Limity','Limits'),c.limits)));
  }
  function cycle() {
    review();
    riskFacts('review','Sledovanie rizika','Risk monitoring',r=>join(text(r.monitoring),text(r.review)));
  }

  switch(id) {
    case 'F10':
      add('F09','screening:operation',say('Opis zo screeningu','Screening description'),screen.operation);
      countries();
      sector();
      if(!text(screen.operation)) {byPurpose();people();procedure();}
      else if(purposes.length) byPurpose();
      scope();
      return result('detail','Čo ešte patrí do posúdenia vrátane úložísk? Vysvetlite hranice a dôvody vylúčení.',
        'What else is in scope, including storage? Explain the boundaries and the reasons for any exclusions.');

    case 'F16':
      procedure();
      actionsList();
      if (!agent || layer==='agent' && !hasCapability(p,'plan')) return result('detail',
        'Kto získava, prezerá, mení alebo odovzdáva údaje? Odlíšte automatické kroky od činností ľudí.',
        'Who collects, views, changes or discloses data? Distinguish automated steps from what people do.');
      return result('detail','Kde môže AI zvoliť ďalší krok, nástroj alebo delegovať úlohu? Doplňte chýbajúce hranice zásahu človeka.',
        'Where can the AI choose the next step, select a tool or delegate? Fill in any gaps about human intervention.');

    case 'F17':
      criterion('scale','Rozsah zo screeningu','Scale in the screening');
      countries();
      sector();
      if(!facts.length) people();
      return result('detail','Porovnajte počet ľudí a počet požiadaviek. Doplňte chýbajúce odhady, trvanie, objem, frekvenciu, krajiny a súbežné úlohy, ak sú relevantné.',
        'Distinguish people from requests. Fill gaps in the estimates, duration, volume, frequency, countries and concurrent tasks where relevant.');

    case 'F18':
      people();
      criterion('vulnerable','Postavenie ľudí v screeningu','People’s circumstances in the screening');
      sector();
      return result('judgment','Aké očakávania a možnosti voľby má každá skupina? Koho môže znevýhodniť závislosť od služby?',
        'What might each group expect and what choices do they have? Who could be disadvantaged by relying on the service?');

    case 'F02':
      supplier();
      flowList();
      purposes.forEach((v,i)=>add('F14','purpose:'+v.id+':role',
        join(say('Rola pri účele ','Role for purpose ')+(i+1),text(v.name),text(v.phase)),v.role));
      return result('detail','Pri ktorých službách ešte nie je jasné, kto koná na pokyn, na vlastný účel alebo zapája ďalšie firmy?',
        'For which services is it still unclear who acts on instructions, for their own purposes or through other providers?');

    case 'F07': {
      riskFacts('owner','Zodpovedá za riziko','Risk owner',r=>r.owner);
      controls.forEach(owners);
      add('F57','decision:actor',say('Rozhoduje za prevádzkovateľa','Decision maker for the controller'),decision.actor);
      add('F09','screening:author',say('Autor screeningu','Screening author'),screen.author);
      const pending=controls.some(c=>!text(c.owner) || !text(c.verifier));
      const extra=pending ? say(' Chýbajúce roly sa dopĺňajú raz pri opatrení v kroku 12.',
        ' Enter any missing safeguard roles once in step 12.') : '';
      const named=text(guide.reuse?.values?.analyst);
      return result('detail',(named?'Overte rozdelenie rolí a nezávislosť kontroly.':
        'Kto pripravuje túto DPIA? Overte aj rozdelenie rolí a nezávislosť kontroly.')+extra,
        (named?'Review the division of roles and independence of verification.':
        'Who prepares this DPIA? Check the division of roles and independence of verification.')+extra);
    }

    case 'F34':
      note('F02','Rozdelenie rolí','Roles of the parties');
      supplier();
      flowList();
      return result('check','Kto porovná zmluvu so skutočnými tokmi a kde bude výsledok? Pri každom sprostredkovateľovi preverte pokyny, ďalších dodávateľov, pomoc a výmaz.',
        'Who will check the contract against actual data flows and record the outcome? For each processor check instructions, sub-processors, assistance and erasure.');

    case 'F26': {
      const covered=allowed('F25') ? purposes.filter(v=>v.basis==='f') : [];
      if(!covered.length && !purposes.length) note('F25','Právny základ podľa kroku 7','Legal basis in step 7');
      for(const row of covered) {
        const name=join(say('Účel ','Purpose ')+(purposes.indexOf(row)+1),text(row.name),text(row.phase));
        add('F25','purpose:'+row.id+':interest',name,join(text(row.reason),
          part(say('Záujem','Interest'),row.interest),part(say('Nevyhnutnosť','Necessity'),row.necessity),
          part(say('Vyváženie','Balancing'),row.balance),part(say('Podklad','Evidence'),row.source)));
      }
      const gaps=[
        (!covered.length || covered.some(v=>!text(v.interest))) && say('konkrétny záujem','specific interest'),
        (!covered.length || covered.some(v=>!text(v.necessity))) && say('nevyhnutnosť a alternatívy','necessity and alternatives'),
        (!covered.length || covered.some(v=>!text(v.balance))) && say('vyváženie práv a záruky','balancing of rights and safeguards')
      ].filter(Boolean).join(', ');
      const pending=purposes.some(v=>!['a','b','c','d','e','f'].includes(v.basis))?
        say(' Pri ďalších účeloch ešte overte právny základ.',' Check the outstanding legal bases for other purposes.'):'';
      if(!gaps) return result('judgment','Skontrolujte posúdenie oprávneného záujmu pri každom dotknutom účele a jeho podklady.'+pending,
        'Review the legitimate interests assessment and supporting material for each relevant purpose.'+pending);
      return result('judgment','Ak sa pri účele uplatní oprávnený záujem, doplňte len chýbajúce časti ('+gaps+').'+pending,
        'For each purpose relying on legitimate interests, complete only the missing parts ('+gaps+').'+pending);
    }

    case 'F42':
      note('F41','Posúdené alternatívy','Alternatives considered');
      byPurpose();
      return result('judgment','Čím je prínos oproti alternatívam doložený? Je primeraný dopadu na ľudí a kde je hranica neprijateľného zásahu?',
        'What demonstrates the benefit over alternatives? Is it proportionate to the impact on people, and what would be unacceptable?');

    case 'F31':
      people();
      byPurpose();
      flowList();
      rights();
      return result('detail','Kedy, kde a ako sa o použití údajov dozvie každá skupina? Pripojte text informácie a preverte jeho obsah alebo odôvodnite výnimku.',
        'When, where and how is each group informed? Attach the notice and check its contents, or justify the exception.');

    case 'F33':
      criterion('decision','Rozhodovanie v screeningu','Decision-making in the screening');
      criterion('legal-a','Posúdenie účinkov v screeningu','Assessment of effects in the screening',screen.legal?.a);
      actionsList();
      if(!facts.length) procedure();
      return result('judgment','Čo pri každom rozhodnutí dokladá jeho účinok a možnosť človeka zmeniť výsledok včas? Pri uplatnení článku 22 overte výnimku a záruky.',
        'For each decision, what shows its effect and whether a person can change it in time? If Article 22 applies, check the exception and safeguards.');

    case 'F29':
      rights();
      riskFacts('error','Možné príčiny a dôsledky','Possible causes and consequences',r=>
        ['R13','R15','R17'].includes(r.sourceId) && join(text(r.cause),text(r.harm)));
      return result('detail','Ako odhalíte chybu ešte pred použitím výsledku? Ak už bola informácia odovzdaná, ako sa opraví aj u príjemcov?',
        'How will you detect a mistake before the result is used? If already shared, how will the information be corrected with recipients?');

    case 'F53':
      people();
      criterion('vulnerable','Postavenie ľudí v screeningu','People’s circumstances in the screening');
      note('F18','Očakávania a možnosti voľby','Expectations and choices');
      return result('judgment','Je vhodné osloviť ľudí alebo ich zástupcov? Ako zapojíte rôzne skupiny, prípadne z akého dôvodu ich neoslovíte?',
        'Should people or their representatives be consulted? How will you involve different groups, or why would you not seek their views?');

    case 'F22':
      procedure();
      actionsList();
      controls.forEach((c,i)=>{
        if(c.sourceId!=='C08' && !actions.some(row=>row.details?.controlIds?.includes(c.id))) return;
        test(c,i);
        safeguard(c,i,'limits',say('opis obmedzení','description of restrictions'),join(
          text(c.description),part(say('Konfigurácia','Configuration'),c.configuration)));
      });
      if (!agent) return hasType(p,'camera')?result('detail',
        'Kto má prístup k živému obrazu, prehrávaniu a exportu? Ako tieto práva udeľujete, overujete a odoberáte?',
        'Who has access to live viewing, playback and export? How do you grant, check and revoke those permissions?') :
        result('detail','Kto má aký prístup k jednotlivým záznamom? Ako prístup povoľujete, kontrolujete a odoberáte?',
          'Who has what access to each record? How is access granted, checked and revoked?');
      if (layer==='agent' && hasCapability(p,'read') && !hasCapability(p,'act')) return result('detail',
        'Pod akou identitou a ku ktorým záznamom má nástroj prístup? Ako overíte, že smie iba čítať a prístup sa dá odobrať?',
        'Which identity and records can the tool use? How do you verify that it can only read and access can be revoked?');
      return result('detail','Pod akou identitou agent pristupuje k záznamom? Doplňte chýbajúce hranice prístupu, miesto vynútenia a kto môže prístup meniť.',
        'Which identity does the agent use? Fill gaps in record access, where it is enforced and who can change it.');

    case 'F37':
      protection();
      note('F22','Prístupové práva','Access permissions');
      note('F23','Uložené údaje','Stored data');
      controls.forEach(test);
      if (!agent) return result('check','Čo predvolene obmedzuje množstvo údajov, ich uchovávanie a prístup? Ako ste to overili?',
        'What limits data volume, retention and access by default? How did you check?');
      return result('check','Ktoré obmedzenia prístupu, objemu, uchovávania, pamäte a samostatnosti naozaj platia predvolene? Ako ste to overili?',
        'Which limits on access, volume, retention, memory and autonomy actually apply by default? How did you check?');

    case 'F39':
      protection();
      note('F50','Pozastavenie a obnova','Suspension and recovery');
      return result('detail','Kto zistí incident, zastaví jeho účinky, posúdi oznamovanie a overí bezpečnú obnovu? Môžete pripojiť existujúci postup.',
        'Who detects an incident, contains its effects, assesses notification and checks safe recovery? You can attach an existing procedure.');

    case 'F45':
      protection();
      note('F37','Predvolené obmedzenia','Default restrictions');
      riskFacts('baseline','Východisková ochrana pri riziku','Baseline protection for risk',r=>
        join(text(r.baseline),part(say('Pôvodný plán','Initial plan'),r.initialControls),
          part(say('Skutočný stav','Actual status'),r.initialState),part(say('Overenie','Validation'),r.validation)));
      return result('check','Ktoré opatrenia už reálne platili pri každom východiskovom odhade a v akej konfigurácii? Oddeľte plány od existujúcej ochrany.',
        'Which safeguards were in place for each initial estimate, and in which configuration? Separate plans from existing protection.');

    case 'F28':
      note('F23','Uložené údaje a kópie','Stored data and copies');
      note('F20','Toky a uchovávanie údajov','Flows and retention');
      flowList();
      note('F13','Skupiny ľudí a údaje','People and data');
      return result('detail',
        'Čo pri každom toku ešte možno obmedziť alebo vymazať? Zdôvodnite zostávajúce údaje, príjemcov a lehoty vrátane záloh.',
        'What else can be minimised or erased for each flow? Justify the remaining data, recipients and retention periods, including backups.');

    case 'F48':
      riskFacts('residual','Neistota a zostávajúce riziko','Uncertainty and residual risk',r=>text(r.residualReason));
      controls.forEach(test);
      // The risk rule owns the next question, particularly after a failed test.
      return facts.length?{facts,mode:'judgment',prompt:''}:null;

    case 'F49': {
      controls.forEach((c,i)=>{
        owners(c,i);
        safeguard(c,i,'criterion',say('kritérium úspechu','success criterion'),c.criterion);
        test(c,i);
      });
      const missing=controls.find(c=>[c.owner,c.deadline,c.verifier,c.criterion].some(v=>!text(v)));
      if(missing) {
        const gaps=[
          !text(missing.owner) && say('zodpovednosť za zavedenie','implementation owner'),
          !text(missing.deadline) && say('termín zavedenia','implementation due date'),
          !text(missing.verifier) && say('overovateľa','verifier'),
          !text(missing.criterion) && say('kritérium úspechu','success criterion')
        ].filter(Boolean).join(', ');
        const index=controls.indexOf(missing)+1;
        return result('detail','Opatrenie '+index+' · Doplňte '+gaps+'.','Safeguard '+index+' · Add the missing '+gaps+'.');
      }
      return result('check','Preverte plán skúšky alebo už doložený výsledok pri každom opatrení. Kto potvrdí splnenie podmienok?',
        'Check the test plan or recorded result for each safeguard. Who will confirm the conditions are met?');
    }

    case 'F30':
      flowList();
      controls.forEach(test);
      return result('judgment','Pri ktorom toku dokladá opatrenie konkrétnu zásadu? Označte, kde ešte chýba ochrana alebo dôkaz.',
        'Which flow and principle does each safeguard support? Identify any gaps in protection or evidence.');

    case 'F44':
      riskFacts('method','Metóda pri riziku','Method for risk',r=>
        join(text(r.method),part(say('Obdobie odhadu','Assessment horizon'),r.horizon),text(r.assumptions)));
      return result('judgment','Kto a kedy potvrdil metódu? Ako sa zohľadnila neistota a veľmi vážny dopad aj pri malej pravdepodobnosti?',
        'Who endorsed the method and when? How did you address uncertainty and severe impacts even at low probability?');

    case 'F06': {
      note('F03','Identifikácia služby','Service identifier');
      add('F03','record:reference',say('Odkaz na záznam','Record reference'),fields.F03?.refs);
      const first=fields.F06?.choices?.includes('F06-01') && fields.F06.choices.length===1;
      return result('detail',first?'Ktorú verziu samotnej DPIA posudzujete a k akému dátumu?':
        'Uveďte verziu a dátum samotnej DPIA. Čo sa pri revízii zmenilo?',
        first?'Which version of the DPIA itself are you assessing, and on what date?':
        'Give the version and date of the DPIA itself. What changed in this revision, if any?');
    }

    case 'F08': {
      const [,methodology,asOf]=JSON.parse(p.binding?.semanticSnapshot||'[]');
      add('F08','template:edition',say('Použitá šablóna','Template in use'),
        join(part(say('Metodika','Methodology'),methodology),part(say('Stav právnych zdrojov k','Legal sources as of'),asOf)));
      note('F44','Posúdenie metódy','Method review');
      return result('check','Ktoré interné pravidlá, odchýlky alebo výhrady v zdrojoch sa uplatnili?',
        'Which internal rules, departures or source limitations apply?');
    }

    case 'F04':
      scope();
      conditions();
      return result('detail','Kedy sa v každej fáze začnú používať osobné údaje? Pri neurčenom dátume preverte podmienky a kto ich potvrdí.',
        'When will each phase first use personal data? For any date still open, check the conditions and who will confirm them.');

    case 'F55': {
      conditions();
      controls.forEach(test);
      const gates=Object.values(p.gates||{});
      const missing=gates.filter(g=>!g.result || !text(g.reason)).length;
      const lead=gates.length===6 && missing ? say('Chýba výsledok alebo dôvod pri '+missing+' zo 6 podmienok. ',
        'An outcome or reason is missing for '+missing+' of 6 checks. '):'';
      return result('judgment',lead+'Ktoré podmienky sú splnené pre danú fázu? Kto doloží ostatné a čím?',
        lead+'Which conditions are met for this phase? Who will provide the outstanding evidence and what is needed?');
    }

    case 'F11':
      cycle();
      add('F09','screening:review',say('Revízia screeningu','Screening review'),screen.review);
      return result('check','Kto a kedy potvrdí úplnosť DPIA? Pri ktorých uvedených zmenách ju znovu otvoríte?',
        'Who will confirm the DPIA is complete and when? Which recorded events should trigger a new review?');

    case 'F50':
      cycle();
      controls.forEach((c,i)=>{
        safeguard(c,i,'retest',say('opakovaná skúška a kontrola','retesting and review'),join(text(c.retest),text(c.review)));
        if(c.validation==='fail') test(c,i);
      });
      return result('judgment','Kedy službu pozastavíte, zopakujete skúšku alebo otvoríte revíziu? Kto rozhodne o obnovení?',
        'When will you pause the service, retest or reopen the assessment? Who decides whether to resume?');

    default: return null;
  }
}
