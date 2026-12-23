// Routing for the short guide. A cue is a user statement about this assessment.
// It never supplies a substantive answer, a legal finding or an exclusion.
import {workplaceCheck,workplaceQuestion,workplaceNote,sensitiveScope,specialDataNote} from './jurisdiction.js';
import {offenceCue,offenceCriteria} from './screen-advice.js';
import {platformDuties} from './platform-work.js';
import {mode,hasType,hasCapability} from './profile.js';
import {hasDecisionResponse} from './decision-gap.js';
import {dpoConflict} from './dpo-status.js';
import {recordGap} from './record-gap.js';
import {suggestions} from './simple-reuse.js';
import {signalText} from './follow-ups.js';
import {hasSupplier} from './supplier.js';

const prompts = {
  secondary:['F15','Môže niekto použiť údaje aj na iný účel, napríklad na tréning, prepájanie zdrojov alebo inú úlohu?',
    'Could anyone reuse data for another purpose, such as training, linking sources or a different task?'],
  tools:['F22','Môže AI použiť iný systém alebo nástroj, hoci len na čítanie?',
    'Can the AI access another system or tool, even just to read data?'],
  special:['F27','Môžu vstupy, voľný text alebo odvodené údaje obsahovať osobitné kategórie údajov, napríklad údaje o zdraví?',
    'Could inputs, free text or inferences include special categories of data, such as health information?'],
  criminal:['F27','Môžu sa vyskytnúť údaje o uznaní viny za trestné činy a priestupky alebo o súvisiacich bezpečnostných opatreniach?',
    'Could there be data about criminal convictions, offences (including possible administrative offences) or related security measures?'],
  hosting:['F02','Môže sa k údajom dostať externý hosting, technická podpora alebo iná organizácia v reťazci?',
    'Could an external host, support team or another organisation in the chain access the data?'],
  processor:['F34','Spracúva niektorá ďalšia organizácia údaje v mene prevádzkovateľa podľa jeho pokynov?',
    'Does any other organisation process data on behalf of the controller under its instructions?'],
  memory:['F23','Zostanú údaje dostupné aj po skončení úlohy, napríklad v pamäti, indexe alebo záznamoch služby?',
    'Can data still be accessed after the task, for example in memory, an index or service logs?'],
  outside:['F35','Môžu sa údaje pri ktoromkoľvek toku dostať mimo EHP alebo k medzinárodnej organizácii vrátane podpory, záloh a ďalších príjemcov?',
    'Could any flow reach someone outside the EEA or an international organisation, including via support, backups or further recipients?'],
  consent:['F36','Opiera sa niektorý účel o súhlas?',
    'Does any purpose rely on consent?'],
  sector:['F36','Platia v niektorej z dotknutých krajín alebo v odvetví aj osobitné pravidlá?',
    'Do any of the countries or sectors involved have additional rules?'],
  effect:['F33','Má niektoré rozhodnutie právny alebo podobne významný vplyv na človeka?',
    'Does any decision have a legal or similarly significant effect on a person?'],
  automated:['F33','Môže niektoré také rozhodnutie nadobudnúť účinok bez toho, aby ho človek skutočne posúdil a mohol zmeniť?',
    'Can any such decision take effect without a person genuinely reviewing it and being able to change it?'],
  views:['F54','Máte už názory dotknutých ľudí alebo ich zástupcov?',
    'Have you received views from the people affected or their representatives?'],
  sharing:['F12','Dostane niekto mimo organizácie posúdenie alebo jeho časť?',
    'Will anyone outside the organisation receive all or part of this assessment?'],
  code:['F24','Vzťahuje sa na túto operáciu schválený kódex správania, ku ktorému sa organizácia zaviazala?',
    'Does an approved code of conduct that the organisation has signed up to cover this operation?']
};

export const cueFields = Object.freeze(Object.fromEntries(Object.entries(prompts).map(([key,[id]])=>[key,id])));
export const cueKeys = Object.freeze(Object.keys(cueFields));
const commonCues={
  secondary:['Môže niekto údaje opäť použiť napríklad na inú úlohu alebo na prepájanie zdrojov?',
    'Could anyone reuse data, for example for another task or to link data sources?'],
  tools:['Dá sa pri spracúvaní pristupovať aj k iným systémom, hoci len na čítanie?',
    'Does the process involve accessing another system, even just to read data?'],
  memory:['Ostanú po skončení činnosti záznamy, kópie alebo zálohy?',
    'Will any records, copies or backups remain after processing?']
};
export function cueQuestion(key,lang='sk',p=null) {
  const i=lang==='en'?1:0;
  if(p && (['none','unknown'].includes(mode(p)) || key==='tools' && mode(p)==='ai') && Object.hasOwn(commonCues,key))
    return commonCues[key][i];
  return prompts[key]?.[i+1] || '';
}

const joined = (...parts) => parts.filter(Boolean).join(' · ');
const lines = (...parts) => [...new Set(parts.flat().filter(Boolean))].join('\n');
const present = value => Boolean(value?.trim());
const unknown = value => !value || value==='unknown';

export function ruleFor(p,id,lang='sk') {
  const say = (sk,en) => lang==='en' ? en : sk;
  const layer=mode(p);
  const common=['none','unknown'].includes(layer);
  const agent=['agent','legacy'].includes(layer);
  const camera=hasType(p,'camera');
  const g=p.guide || {}, fields=p.fields || {}, d=p.decision || {};
  const actions=p.system?.actions || [], flows=g.facts?.flows || [], purposes=p.purposes || [];
  const controls=p.controls || [], risks=p.risks || [];
  const screen=p.screening || {};
  const criterion=key=>screen.criteria?.[key]?.answer;
  const legal=key=>screen.legal?.[key]?.answer;
  const picked=(key,...numbers)=>fields[key]?.status!=='na' && numbers.some(n=>fields[key]?.choices?.includes(key+'-'+String(n).padStart(2,'0')));
  const note=key=>fields[key]?.status!=='na' && fields[key]?.text?.trim();
  const signal=key=>fields[key]?.status!=='na' ? g.signals?.[key] || '' : '';
  const signalInfo=key=>signal(key) && signalText(p,key,lang);
  const a=g.cues || {};
  const catalog=(...refs)=>risks.some(r=>refs.includes(r.sourceId)) || controls.some(c=>refs.includes(c.sourceId));
  const evidenceFor=()=>fields[id] && fields[id].status!=='na' ?
    lines(suggestions(p,id,lang).map(item=>joined(item.label,item.text))) : '';
  // Narrow the follow-up after the broad signal. Keep the two scopes separate.
  function questionFor(key) {
    if(key==='special' && hasType(p,'biometric')) return say(
      'Používate biometrické údaje na jedinečnú identifikáciu osoby alebo iné osobitné kategórie údajov?',
      'Do you use biometric data for unique identification or any other special categories of data?');
    if(key==='special' && signal('F13')==='no' && common) return say(
      'Môžu záznamy, prílohy alebo odvodené údaje predsa len odhaliť osobitné kategórie údajov?',
      'Could records, attachments or inferred information still reveal special categories of data?');
    if(key==='special' && signal('F13')==='no') return say(
      'Aj keď bežné údaje nie sú citlivé, môžu prílohy, voľný text alebo závery AI odhaliť osobitné kategórie údajov?',
      'Even if routine data is not sensitive, could attachments, free text or AI inferences reveal special categories of data?');
    if(key==='outside' && signal('F20')==='no') return say(
      'Preverte aj podporu, zálohy a ďalších príjemcov. Je pri niektorom toku možný prenos mimo EHP alebo medzinárodnej organizácii?',
      'Check support, backups and onward recipients too. Could any flow reach a country outside the EEA or an international organisation?');
    if(key==='hosting' && signal('F01')==='no') return say(
      'Môže mať aj pri vlastnej prevádzke prístup k údajom externý správca, hosting, podpora alebo ďalší dodávateľ?',
      'Even for an in-house service, could an external administrator, host, support team or other supplier have access?');
    return cueQuestion(key,lang,p);
  }
  function show(kind,reason,prompt,evidence='',keys=[]) {
    // Keep previously answered prompts available even when the pathway changes.
    const cues=cueKeys.filter(k=>cueFields[k]===id && (keys.includes(k) || a[k]))
      .map(key=>({key,question:questionFor(key),answer:a[key] || ''}));
    return {kind,reason,prompt,evidence:evidence || '',cues};
  }
  const ask=(skWhy,enWhy,sk,en,evidence=evidenceFor())=>show('ask',say(skWhy,enWhy),say(sk,en),evidence);
  const check=(keys,why,prompt,evidence='',waiting=false)=>show(waiting?'waiting':'verify',why,prompt,evidence,keys);
  const exclude=(sk,en,evidence='')=>show('exclude',say(sk,en),say(
    'Skontrolujte dôvod a uveďte, o čo sa opiera.', 'Review the reason and identify its supporting evidence.'),evidence);
  const conflict=(why,prompt,evidence='',keys=[])=>({
    ...show('ask',say('Preverte rozdiel v odpovediach. ','Check the inconsistent answers. ')+why,prompt,evidence,keys),
    conflict:true
  });
  const purposeNames=rows=>lines(rows.map(row=>joined(say('Účel ','Purpose ')+(purposes.indexOf(row)+1),row.name,row.phase)));
  const cards=(g.suppliers||[]).filter(hasSupplier);
  const suppliers = cards.length>0 || picked('F02',1,2,3,4,5) || picked('F14',5) || picked('F21',5) ||
    picked('F34',1,2,3,4,5,6) || catalog('R08');
  const possibleSupplier = picked('F20',2,4) || catalog('C17');
  const noSupplier = signal('F01')==='no' && a.hosting==='no' && !suppliers && !possibleSupplier &&
    !['yes','unsure'].includes(a.processor);
  const confirmedProcessors = picked('F02',5) || picked('F34',1,2,3,4,5);
  const failed = controls.some(c=>c.validation==='fail') ||
    actions.some(row=>row.details?.tests?.some(test=>test.status==='fail'));

  switch (id) {
    case 'F10':
      return ask('Rozsah určuje, na ktoré použitia sa bude záver vzťahovať.',
        'Scope determines which uses the conclusion covers.',
        'Ktoré fázy, osoby, systémy, krajiny a úložiská posudzujete spoločne? Čo vynechávate a prečo?',
        'Which phases, people, systems, countries and stores are assessed together? What is out of scope and why?',
        lines(screen.operation && joined(say('Opis zo screeningu','Screening description'),screen.operation),
          screen.countries?.map(c=>joined(c.country,c.scope)) || [],
          purposeNames(purposes),d.scope && joined(say('Rozsah rozhodnutia','Decision scope'),d.scope)));

    case 'F15': {
      const flags=cards.some(s=>s.facts.training.answer==='yes') || picked('F14',2,3,4,5) || picked('F02',4) || picked('F15',1,2,3,4) ||
        ['yes','open'].includes(criterion('matching')) || catalog('R03','R08');
      const why=say('Použitie údajov na ďalšiu úlohu môže zmeniť pôvodný účel.',
        'Reusing data for another task may change the original purpose.');
      const prompt=say('Kto môže údaje opäť použiť, na čo a za akých podmienok? Rozlíšte účely firmy a dodávateľov.',
        'Who may reuse the data, for what and under which conditions? Separate your purposes from those of suppliers.');
      if (a.secondary==='no' && flags) return conflict(
        say('V záznamoch sa objavuje ďalšie použitie alebo prepájanie údajov.',
          'The records raise a question about reuse or linking of data.'),prompt,purposeNames(purposes));
      if (a.secondary==='yes' || flags) return show('ask',why,prompt,purposeNames(purposes));
      if (a.secondary==='no' && common) return exclude('Podľa odpovede sa pri žiadnom účele nepočíta s ďalším použitím údajov.',
        'Your answer rules out further use of the data across all purposes.');
      if (a.secondary==='no') return exclude('Pri žiadnom účele sa podľa odpovede údaje nepoužijú na inú úlohu ani na tréning.',
        'Your answer rules out reuse for another task or training across all purposes.');
      return check(['secondary'],why,prompt,'',a.secondary==='unsure');
    }

    case 'F16':
      if (camera && common) return ask('Živý obraz a záznam umožňujú rôzne zásahy do súkromia.',
        'Live viewing and recording affect privacy in different ways.',
        'Kde a kedy sa sníma obraz alebo zvuk? Rozlíšte živé sledovanie, nahrávanie, prezeranie a export.',
        'Where and when are images or audio captured? Distinguish live monitoring, recording, playback and export.');
      if (!agent) return ask('Pri každom kroku môže mať prístup k údajom iná osoba.',
        'Different people may have access at each stage.',
        'Čo sa deje s údajmi a kto koná pri každom kroku? Rozlíšte ručný postup, automatické pravidlá a kontrolu človekom.',
        'What happens to the data and who acts at each step? Separate manual work, automated rules and human review.');
      if (layer==='agent' && !hasCapability(p,'plan')) return ask('Rozsah prístupu závisí od povolených úkonov.',
        'The scope of access depends on the permitted actions.',
        'Ktoré údaje môže systém vyhľadať a čo s nimi smie robiť? Čo zostáva na človeku?',
        'What data can the system retrieve and how may it use it? What is left for a person to do?');
      return ask('Aj pri ľudskej kontrole výstupu môže systém sám vyberať zdroje alebo ďalšie kroky.',
        'Even with human review of the output, the system may choose sources or subsequent steps.',
        'Ktoré kroky volí AI, čo smie delegovať a o čom rozhoduje človek?',
        'Which steps can the AI choose, what can it delegate and what does a person decide?');

    case 'F21':
      if(common) return ask('Zmena miesta spracúvania alebo prepojenia môže ovplyvniť prístup k údajom.',
        'Changing where data is processed or how systems connect can affect access.',
        'Kde sú údaje na papieri alebo elektronicky? Uveďte priestory, úložiská, zariadenia, služby a prepojenia podľa potreby.',
        'Where are paper or electronic records held? Include premises, storage, devices, services and connections as applicable.');
      return ask('Po zmene modelu alebo prepojenia sa môže zmeniť aj prístup k údajom.',
        'A change in model or connection can change who has access to data.',
        'Uveďte verzie služieb, ich rozhrania a hranice prístupu. Môžete odkázať na overenú schému.',
        'Identify service versions, interfaces and access boundaries. You can refer to a verified diagram.');

    case 'F22': {
      const linked=actions.some(row=>['read','write','finance','contract','delete'].includes(row.type) ||
        present(row.details?.tool) || ['read','write','send','delete','other'].includes(row.details?.permission));
      const known=layer==='agent' || linked || g.send==='agent' || picked('F19',3) || picked('F21',3) ||
        picked('F22',1,2,3,4,5,6,7,8,9,10) || signal('F19')==='yes' || catalog('C08','C20','R12','R19');
      const why=say('Aj prístup iba na čítanie môže odhaliť údaje inej osoby.',
        'Even read-only access could expose another person’s data.');
      if (!agent) return show('ask',why,camera && common ?
        say('Kto smie sledovať obraz, prehrať záznam, vytvoriť kópiu alebo meniť nastavenia kamier? Kto práva udeľuje a odoberá?',
          'Who can watch live images, play recordings, export footage or change camera settings? Who grants and revokes access?') :
        say('Kto smie čítať, meniť, kopírovať alebo odovzdávať ktoré údaje? Ako sa prístup udeľuje, kontroluje a odoberá?',
          'Who may read, change, copy or disclose each kind of data? How is access granted, checked and revoked?'),evidenceFor());
      const detail=layer==='agent' && hasCapability(p,'read') && !hasCapability(p,'act') ?
        say('Pod akou identitou a ku ktorým záznamom má nástroj prístup? Ako overíte, že smie iba čítať a prístup sa dá odobrať?',
          'Which identity and records can the tool use? How do you verify that it can only read and access can be revoked?') :
        say('Pod akou identitou a ku ktorým záznamom má nástroj prístup? Kde sa oprávnenia vynucujú a kto ich môže zmeniť?',
        'Which identity does each tool use and which records can it access? Where are permissions enforced and who can change them?');
      const evidence=lines(evidenceFor(),actions.map(row=>joined(row.description,row.details?.permission==='read' &&
        say('Len čítanie','Read only'),row.details?.tool)),controls.filter(c=>c.sourceId==='C08').map(c=>c.title));
      if (a.tools==='no' && known) return conflict(
        say('Úkony alebo podklady poukazujú na možný prístup k systému napriek zápornému výberu.',
          'Actions or records suggest possible system access despite the negative answer.'),detail,evidence);
      if (known || a.tools==='yes') return show('ask',why,detail,evidence);
      if (a.tools==='no' && signal('F19')!=='unsure' && !actions.some(row=>row.details?.permission==='unknown' || row.authority==='unknown'))
        return exclude('Podľa odpovede AI nemá prístup k ďalšiemu nástroju ani systému, a to ani na čítanie.',
          'According to your answer, the AI cannot access other tools or systems, even for reading.');
      return check(['tools'],why,detail,evidence,a.tools==='unsure' || a.tools==='no');
    }

    case 'F17':
      return ask('Aj menší pilot potrebuje opis rozsahu. Počet požiadaviek sa môže líšiť od počtu ľudí.',
        'Even a small pilot needs a description of its scale. Request counts may differ from the number of people.',
        'Koľkých ľudí a akého objemu údajov sa to týka, v ktorých krajinách, ako často a ako dlho?',
        'How many people, how much data, in which countries, how often and for how long?',
        lines(evidenceFor(),screen.sector && joined(say('Kontext zo screeningu','Screening context'),screen.sector)));

    case 'F18':
      return ask('Ľudia v rôznych situáciách nemusia mať rovnakú možnosť odmietnuť použitie systému.',
        'People in different circumstances may not have the same ability to refuse use of the system.',
        'Čo jednotlivé skupiny očakávajú a akú majú voľbu? Koho môže znevýhodniť závislosť od služby alebo organizácie?',
        'What does each group expect and what choice do they have? Who could be disadvantaged by dependence on the service or organisation?',
        lines(evidenceFor(),screen.criteria?.vulnerable?.reason));

    case 'F27': {
      const special=picked('F27',1,2,4,5,6) || picked('F33',6);
      const criminal=picked('F27',3);
      const flag=picked('F13',6) || legal('b')==='yes';
      const sensitive=signal('F13')==='yes' || ['yes','open'].includes(criterion('sensitive'));
      const source=lines(signalInfo('F13'),screen.criteria?.sensitive?.reason,screen.legal?.b?.reason);
      const why=sensitiveScope(p)?specialDataNote(p,lang):say('Citlivý obsah správy môže byť širší pojem. Osobitné kategórie a údaje podľa čl. 10 vrátane možných priestupkov preverte samostatne.',
        'A private message can cover many things. Check special categories and criminal offence data separately.');
      const details=joined(
        (special || a.special==='yes') && say('Ktoré osobitné kategórie sa vyskytnú a aká výnimka a podmienky sa uplatnia?',
          'Which special categories are involved and which exception and conditions apply?'),
        (criminal || a.criminal==='yes') && say('Ktorý orgán verejnej moci kontroluje spracúvanie údajov podľa čl. 10 vrátane priestupkov alebo ktorý predpis ho povoľuje s primeranými zárukami?',
          'Which official authority controls processing of criminal offence data or which law authorises it with appropriate safeguards?')) ||
        say('Overte aj voľný text, prílohy a informácie, ktoré môže systém odvodiť.',
          'Check free text, attachments and information the system can infer.');
      const keys=[!special && 'special',!criminal && 'criminal'].filter(Boolean);
      const bothNo=a.special==='no' && a.criminal==='no';
      if ((special && a.special==='no') || (criminal && a.criminal==='no') ||
          (bothNo && flag) ||
          (signal('F13')==='no' && (special || criminal || flag || a.special==='yes' || a.criminal==='yes')))
        return conflict(why,details,source,keys);
      // Financial records and private messages may trigger the screening
      // criterion without constituting special category or criminal data.
      if(!criminal && a.criminal!=='yes' && offenceCue(p))return show('ask',offenceCriteria(lang),
        say('Môžu záznamy obsahovať priestupky v pôsobnosti čl. 10? Vysvetlite posúdenie aj pri vylúčení. Ak sa článok uplatní, uveďte kontrolu orgánom verejnej moci alebo zákonné povolenie a záruky.',
          'Could the records concern offences covered by Article 10? Explain the assessment even if you rule it out. If applicable, document official control or legal authorisation and safeguards.'),source,keys);
      if (bothNo && (sensitiveScope(p) || sensitive || legal('b')==='open' || g.facts?.sensitive==='open'))
        return show('ask',why,say('Aké citlivé informácie ste preverili a prečo nepatria ani do jednej skupiny?',
          'What sensitive information did you check and why does neither category apply?'),source);
      if (bothNo && signal('F13')!=='unsure')
        return exclude('Po kontrole oboch skupín údajov ste ich výskyt vylúčili vrátane vstupov a odvodených údajov.',
          'You ruled out both kinds of data, including in inputs and inferences.',source);
      if (special || criminal || a.special==='yes' || a.criminal==='yes' || picked('F13',6))
        return show('ask',why,details,source,keys);
      if(sensitiveScope(p) && signal('F13')==='no') return show('ask',why,
        say('Vysvetlite, ktoré údaje a účely ste preverili a prečo sa čl. 9 neuplatní. Ak sa uplatní, opravte odpoveď v kroku 3.',
          'Describe the data and purposes checked and why Article 9 does not apply. If it applies, correct the step 3 answer.'),source,keys);
      return check(keys,why,details,source,[a.special,a.criminal].includes('unsure') || (bothNo && signal('F13')==='unsure'));
    }

    case 'F02': {
      const source=lines(signalInfo('F01'),note('F01'));
      const why=common?say('Prevádzka, údržba, podpora a zálohovanie môžu zapájať rôzne organizácie.',
        'Operations, maintenance, support and backups may involve different organisations.') :
        say('Pri spracúvaní údajov môžu mať odlišné úlohy dodávateľ modelu, hosting aj podpora.',
        'The model provider, host and support service may have different roles when processing data.');
      const detail=say('Kto vstupuje do spracúvania pri každom účele? Rozlíšte konanie na pokyn, vlastné účely a ďalších dodávateľov.',
        'Who takes part in processing for each purpose? Identify who acts on instructions, any independent purposes and further suppliers.');
      if (signal('F01')==='no' && (suppliers || a.hosting==='yes' || a.processor==='yes') ||
          a.hosting==='no' && cards.some(s=>s.facts.support.answer==='yes' || s.facts.onward.answer==='yes'))
        return conflict(say('Pri zápornej odpovedi sa inde uvádza ďalšia služba alebo možný prístup.',
          'Another service or possible access was indicated despite a negative answer.'),detail,source,['hosting']);
      if (possibleSupplier && signal('F01')==='no' && a.hosting==='no')
        return show('ask',why,say('Ako ste overili, že aj prevádzka, podpora a zálohy ostávajú pod internou správou?',
          'How did you verify that operations, support and backups remain internal?'),source);
      if (noSupplier) return exclude('Spracúvanie je podľa odpovedí interné. Vylúčili ste aj prístup externého hostingu a podpory.',
        'Your answers indicate internal processing and rule out access by external hosting and support providers.',source);
      if (signal('F01')==='yes' || suppliers || a.hosting==='yes' || a.processor==='yes')
        return show('ask',why,detail,source);
      return check(['hosting'],why,detail,source,a.hosting==='unsure' || a.processor==='unsure' ||
        (a.hosting==='no' && signal('F01')!=='no'));
    }

    case 'F07':
      return ask('Osoba, ktorá navrhne opatrenie, ho nemusí overovať alebo rozhodovať o štarte.',
        'The person proposing a safeguard may differ from the person testing it or deciding on launch.',
        'Kto pripraví analýzu, kto zodpovedá za riziká a opatrenia, kto nezávisle overí výsledky a kto rozhodne? Doplňte chýbajúce roly.',
        'Who prepares the assessment, owns risks and safeguards, verifies results independently and makes the decision? Fill in any missing roles.',
        lines(evidenceFor(),risks.map(r=>r.owner && joined(say('Riziko','Risk'),r.title,r.owner)),
          controls.map(c=>c.owner && joined(say('Opatrenie','Safeguard'),c.title,c.owner)),
          controls.map(c=>c.verifier && joined(say('Overenie','Verification'),c.title,c.verifier)),
          d.actor && joined(say('Rozhodnutie','Decision'),d.actor)));

    case 'F34': {
      const source=lines(signalInfo('F01'),note('F02'));
      const why=say('Rozsah zmluvnej kontroly závisí od skutočnej úlohy každej organizácie.',
        'The contract review depends on the actual role of each organisation.');
      const detail=say('Kde sú doložené pokyny a náležitosti zmluvy vrátane ďalších sprostredkovateľov, pomoci pri právach a výmazu?',
        'Where are instructions and contract terms documented, including sub-processors, assistance with rights and erasure?');
      if (noSupplier) return exclude('Vylúčili ste externé spracúvanie aj prístup hostingu a podpory. Overte rozsah všetkých činností.',
        'You ruled out external processing, hosting access and support access. Check that this covers all operations.',source);
      if ((confirmedProcessors && a.processor==='no') || (signal('F01')==='no' && (a.processor==='yes' || confirmedProcessors)))
        return conflict(say('Overte, ktorá organizácia koná na pokyn.',
          'Verify which organisation acts on instructions.'),detail,source,['processor']);
      if (confirmedProcessors || a.processor==='yes') return show('ask',why,detail,source);
      if (a.processor==='no' && signal('F01')==='yes' && fields.F02?.status==='answered' &&
          (note('F02') || fields.F02?.reason?.trim()) && a.hosting!=='unsure')
        return exclude('Podľa overeného rozdelenia úloh žiadna ďalšia organizácia nekoná ako sprostredkovateľ.',
          'The reviewed allocation of roles indicates that no other organisation acts as a processor.',source);
      if (a.processor==='no') return show('later',why,say('Najprv overte a zaznamenajte úlohy všetkých dodávateľov.',
        'First check and record the roles of all suppliers.'),source);
      if (!a.processor && !suppliers && signal('F01')!=='yes' && a.hosting!=='yes')
        return show('later',why,say('Najprv overte, kto má prístup k údajom vrátane hostingu a podpory.',
          'First check who can access data, including hosting and support.'),source);
      return check(['processor'],why,detail,source,a.processor==='unsure');
    }

    case 'F23': {
      const flags=cards.some(s=>s.facts.retention.answer==='yes' || s.facts.backups.answer==='yes') ||
        picked('F13',4) || picked('F20',3) || picked('F21',4) || picked('F23',2,3,4) ||
        picked('F43',4) || catalog('R02','R14','R18','C18');
      const why=camera && common ? say('Po výmaze pôvodného záznamu môžu zostať exportované úseky alebo zálohy.',
        'Exported clips or backups may remain after the original recording is deleted.') : say('Údaje z jednej úlohy môžu byť dostupné aj počas ďalšej alebo inému človeku.',
        'Data from one task may be available in another task or to someone else.');
      const detail=camera && common ? say('Kde zostanú kópie záznamu, kto ich môže zobraziť a kedy sa vymažú?',
        'Where are copies of footage kept, who can view them and when are they deleted?') : say('Čo si systém alebo dodávateľ uchová, na ako dlho a ako oddelí ľudí, účely a prístupy?',
        'What will the system or provider retain, for how long and how will it separate people, purposes and access?');
      if (a.memory==='no' && flags) return conflict(
        say('Uviedli ste už uložené údaje alebo prevádzkové záznamy.',
          'Existing records mention stored data or logs.'),detail);
      if (flags || a.memory==='yes') return show('ask',why,detail);
      // A negative answer rules out persistent memory only, not a session or live access.
      if (a.memory==='no' && camera && common) return ask('Uviedli ste, že záznamy nezostávajú.',
        'You indicated that footage is not retained.','Kto vidí živý obraz a ako overíte, že nevznikajú kópie?',
        'Who can see the live feed and how do you check that no copies are made?','');
      if (a.memory==='no') return show('ask',say('Potvrdili ste, že po úlohe údaje nezostanú.',
        'You indicated that data does not persist after a task.'),say('Kto vidí údaje počas úlohy a ako overíte ich odstránenie po jej skončení?',
        'Who can see data during the task and how do you check that it is cleared afterwards?'));
      return check(['memory'],why,detail,'',a.memory==='unsure');
    }

    case 'F28':
      return ask('Aj pri krátkej úlohe môže vzniknúť viac kópií s rôznymi lehotami výmazu.',
        'Even a short task may create several copies with different deletion schedules.',
        'Prečo je každý údaj, príjemca a lehota potrebná? Čo môžete vypnúť, skrátiť alebo vymazať aj zo záloh?',
        'Why is each data item, recipient and retention period needed? What can you disable, shorten or delete, including from backups?',
        lines(evidenceFor(),note('F20'),(g.tasks || []).filter(t=>t.field==='F20' && !t.done).map(t=>joined(t.owner,t.question))));

    case 'F35': {
      const outside=signal('F20'), external=signal('F01');
      const abroad=cards.some(s=>['outside','both'].includes(s.facts.region.answer));
      const unknownRoute=flows.some(row=>!present(row.country) || !present(row.recipient)) || picked('F35',6) ||
        cards.some(s=>['','unsure','other'].includes(s.facts.region.answer));
      const concern=abroad || picked('F35',2,3,4,5) || catalog('R16');
      const evidence=lines(signalInfo('F01'),signalInfo('F20'),evidenceFor());
      const why=external==='yes' || suppliers || a.hosting==='yes' ?
        say('Sídlo dodávateľa a umiestnenie servera ešte nehovoria, odkiaľ má prístup podpora.',
          'Supplier and server locations alone do not tell you where support staff access data.') :
        say('Pri každom toku treba poznať príjemcu a miesto prístupu vrátane vzdialenej podpory.',
          'For each flow, identify the recipient and where access takes place, including remote support.');
      const detail=say('Pri ktorom sprístupnení ide o prenos? Uveďte príjemcu, krajinu a pri relevantnom prenose mechanizmus a záruky.',
        'Which disclosures constitute a transfer? Identify each recipient and country and, for relevant transfers, the mechanism and safeguards.');
      const clarify=say('Overte všetkých príjemcov, krajiny a prístupy podpory vrátane ďalších dodávateľov.',
        'Check all recipients, countries and support access, including onward providers.');
      // The short signal covers the EEA boundary only. An international
      // organisation may still be a recipient even if access is in the EEA.
      if (outside==='yes' && a.outside==='no' || abroad && (outside==='no' || a.outside==='no'))
        return conflict(why,detail,evidence,['outside']);
      if (outside==='yes' || a.outside==='yes' || concern) return show('ask',why,detail,evidence);
      if (outside==='no' && a.outside==='no' && !unknownRoute && external!=='unsure' && a.hosting!=='unsure')
        return exclude('Pri všetkých tokoch ste vylúčili aj vzdialený prístup alebo ďalší prenos mimo EHP a prenos medzinárodnej organizácii.',
          'For all flows you ruled out remote access or onward transfers outside the EEA and transfers to international organisations.',evidence);
      if (outside==='unsure' && !a.outside) return show('waiting',why,clarify,evidence);
      return check(['outside'],why,clarify,evidence,a.outside==='unsure' ||
        (a.outside==='no' && (outside!=='no' || unknownRoute || external==='unsure' || a.hosting==='unsure')));
    }

    case 'F26': {
      const interest=purposes.filter(row=>row.basis==='f');
      const undecided=purposes.filter(row=>!['a','b','c','d','e','f'].includes(row.basis));
      const known=interest.length>0 || picked('F25',6) || picked('F26',1,2,3,4,5);
      const signalF=signal('F25');
      const evidence=lines(signalInfo('F25'),purposeNames(interest),undecided.length &&
        joined(say('Neurčený základ','Basis unresolved'),purposeNames(undecided)));
      const why=say('Každý účel môže mať vlastný právny základ.',
        'Each purpose can have a different legal basis.');
      const details=say('Len pri účeloch s oprávneným záujmom posúďte konkrétny záujem, nevyhnutnosť, vyváženie s právami ľudí a záruky.',
        'Only for purposes relying on legitimate interests, assess the specific interest, necessity, balance with people’s rights and safeguards.');
      if (signalF==='no' && known) return conflict(say('Medzi zvolenými možnosťami alebo účelmi sa uvádza oprávnený záujem.',
        'The selected options or purposes indicate legitimate interests.'),details,evidence);
      if (known || signalF==='yes') {
        const ready=interest.length && !undecided.length && signalF!=='unsure' &&
          interest.every(row=>[row.interest,row.necessity,row.balance].every(present));
        return show(ready?'confirm':'ask',why,ready ?
          say('Overte odôvodnenie pri každom dotknutom účele.', 'Review the reasoning for each relevant purpose.') :
          details+(undecided.length?say(' Pri ďalších účeloch ešte overte právny základ.',' Verify the basis for the other purposes too.'):''),
          lines(evidence,interest.map(row=>joined(row.name,row.interest,row.necessity,row.balance))));
      }
      if (!undecided.length && fields.F25?.status==='answered' && signalF!=='unsure' &&
          (purposes.length || signalF==='no' && note('F25')))
        return exclude('Podľa posúdenia sa žiadny z uvedených účelov neopiera o oprávnený záujem.',
          'The assessment indicates that none of the listed purposes relies on legitimate interests.',
          lines(signalInfo('F25'),purposeNames(purposes),note('F25')));
      return show(signalF==='unsure' || undecided.length?'waiting':'later',why,
        say('V kroku 7 najprv overte právny základ pre každý účel vrátane testovania.',
          'First check the legal basis of each purpose, including testing, in step 7.'),evidence);
    }

    case 'F36': {
      const byConsent=purposes.filter(row=>row.basis==='a');
      const consent=byConsent.length>0 || picked('F25',1) || picked('F32',6) || picked('F36',1,2,3);
      const context=picked('F36',4,5) || legal('extra')==='yes' || legal('law')==='yes';
      const source=lines(purposeNames(byConsent),screen.countries?.map(c=>c.country) || [],screen.sector);
      const why=say('Súhlas a miestne alebo odvetvové pravidlá treba preveriť oddelene.',
        'Check consent separately from national and sector rules.');
      const keys=[!consent && 'consent',!context && 'sector'].filter(Boolean);
      const useConsent=consent || a.consent==='yes', useContext=context || a.sector==='yes';
      const detail=joined(useConsent && say('Pri ktorých účeloch sa súhlas používa a ako zabezpečíte jeho platnosť, preukázanie a odvolanie?',
        'Which purposes rely on consent and how can you show it is valid and can be withdrawn?'),
        useContext && say('Ktoré pravidlá krajiny alebo odvetvia sa uplatnia a ako ich splníte?',
          'Which national or sector rules apply and how will you meet them?')) ||
        say('Z čoho vychádza záver pre každú krajinu a účel?', 'What supports the conclusion for each country and purpose?');
      if ((consent && a.consent==='no') || (context && a.sector==='no'))
        return conflict(why,detail,source,keys);
      if (useConsent || useContext) return show('ask',why,detail,source,keys);
      if (a.consent==='no' && a.sector==='no') return show('ask',why,detail,source);
      return check(keys,why,detail,source,a.consent==='unsure' || a.sector==='unsure');
    }

    case 'F42':
      return ask('Porovnajte prínos aj s možnosťami, ktoré menej zasahujú do súkromia.',
        'Compare the benefits with options that intrude less on privacy.',
        'Čím je prínos doložený, je primeraný zásahu do práv ľudí a kde je hranica neprijateľného zásahu?',
        'What demonstrates the benefit, is it proportionate to the impact on people’s rights and what would be unacceptable?');

    case 'F40':
      return ask('Aj správny výsledok môže ľudí pripraviť o súkromie alebo možnosť voľby.',
        'Even a correct outcome can affect privacy or freedom of choice.',
        'Ako môže samotné používanie systému ovplyvniť jednotlivé skupiny ľudí, ich voľbu a rovnaké zaobchádzanie?',
        'How might normal use affect each group, their choices and equal treatment?');

    case 'F31':
      return ask('Ak získate údaje od niekoho iného, dotknutí ľudia nemusia o spracúvaní vedieť.',
        'People whose data you receive from someone else may be unaware of the processing.',
        'Čo sa každá skupina dozvie o použití údajov, kedy a ako? Pri výnimke doložte jej dôvod.',
        'What will each group learn about how data is used, when and how? Document the grounds for any exception.');

    case 'F33': {
      const high=criterion('decision')==='yes' || legal('a')==='yes' || picked('F33',2,4,6) || catalog('R04');
      const auto=picked('F33',1) || g.checks?.includes('only') ||
        actions.some(row=>row.authority==='automatic' || ['none','after'].includes(row.details?.timing));
      const source=lines(evidenceFor(),screen.legal?.a?.reason,actions.map(row=>joined(row.description,row.details?.operator)));
      const why=say('Pri každom rozhodnutí overte jeho následok a reálnu možnosť človeka zasiahnuť pred účinkom.',
        'For each decision, check its effects and whether someone can genuinely intervene before it takes effect.');
      const full=say('Pri ktorých rozhodnutiach sa uplatní článok 22? Overte výnimku, podmienky a záruky vrátane možnosti napadnúť výsledok.',
        'Which decisions fall under Article 22? Check the exception, conditions and safeguards, including how to challenge the result.');
      const brief=say('Čím preukážete, že rozhodnutie nemá taký účinok alebo že človek pred účinkom skutočne posúdi a môže zmeniť výsledok?',
        'What shows there is no such effect or that a human genuinely reviews and can change the outcome before it takes effect?');
      if ((high && a.effect==='no') || (a.automated==='yes' && a.effect==='no') ||
          (a.automated==='no' && (picked('F33',1) || g.checks?.includes('only'))))
        return conflict(why,brief,source,['effect','automated']);
      if (a.effect==='no' || a.automated==='no' && (high || a.effect==='yes')) return show('ask',why,brief,source);
      if ((high || a.effect==='yes') && a.automated==='yes') return show('ask',why,full,source);
      if (high || a.effect==='yes') return check(['automated'],why,full,source,a.automated==='unsure');
      const screened=!hasType(p,'decision') && !hasCapability(p,'score') && criterion('decision')==='no' && legal('a')==='no' && !auto && !a.effect &&
        !picked('F16',4) && !picked('F22',4) && p.system?.kind!=='classifier' && !actions.some(row=>
          ['classify','finance','contract'].includes(row.type));
      if (screened && (present(screen.criteria.decision.reason) || present(screen.legal.a.reason)))
        return show('ask',why,say('Platí zdôvodnenie zo screeningu pre každý rozhodovací bod? Uveďte, ako ste to overili.',
          'Does the screening rationale hold for every decision point? Record how you checked it.'),source,['effect']);
      return check(['effect'],why,brief,source,a.effect==='unsure');
    }

    case 'F29':
      return ask('Chyba vo vstupe alebo vo výstupe môže zasiahnuť aj inú osobu.',
        'An error in the input or output can also harm someone else.',
        'Ako odhalíte zámenu alebo nepresný výsledok a opravíte údaje aj u príjemcov?',
        'How will you detect a mix-up or inaccurate result and correct the data with recipients too?',
        lines(note('F32'),risks.filter(r=>['R13','R15','R17'].includes(r.sourceId)).map(r=>r.title)));

    case 'F37':
      if (!agent) return ask('Plánované obmedzenie ešte nemusí platiť pri prvom použití.',
        'A planned restriction may not be enabled by default.',
        'Ako predvolene obmedzíte rozsah zberu, dobu uchovania a prístup? Ako tieto nastavenia overíte?',
        'How will you limit collection, retention and access by default? How will you verify the settings?',
        lines(note('F22'),note('F23'),note('F38'),controls.map(c=>c.title)));
      return ask('Plánované obmedzenie ešte nemusí platiť pri prvom použití.',
        'A planned restriction may not yet be enabled by default.',
        'Čo je predvolene obmedzené pri prístupe, množstve údajov, pamäti a samostatnosti AI? Ako to overíte?',
        'What limits apply by default to access, data volume, memory and AI autonomy? How will you verify them?',
        lines(note('F22'),note('F23'),note('F38'),controls.map(c=>c.title)));

    case 'F39':
      return ask('Pri incidente musí byť jasné, kto a kedy zasiahne.',
        'During an incident people need to know who acts and when.',
        'Kto odhalí incident, obmedzí škodu, posúdi oznamovanie a overí bezpečnú obnovu?',
        'Who detects the incident, limits harm, assesses notification duties and verifies safe recovery?',
        lines(note('F38'),controls.filter(c=>c.validation==='fail').map(c=>joined(c.title,c.results))));

    case 'F44':
      return ask('Rovnaké pravidlá a obdobie pomôžu porovnať riziká bez zakrytia vážnej ujmy.',
        'Consistent criteria and time horizons help compare risks without overlooking severe harm.',
        'Kto a kedy schválil metódu? Ako hodnotíte neistotu a prípady, keď aj málo pravdepodobná ujma môže byť neprijateľná?',
        'Who approved the method and when? How do you handle uncertainty and cases where even unlikely harm may be unacceptable?');

    case 'F45':
      return ask('Pri porovnávaní rizík treba vedieť, s akou ochranou už prvý odhad počíta.',
        'To compare risks, identify which safeguards were already assumed in the first estimate.',
        'Ktoré opatrenia sú vo východiskovom odhade pri jednotlivých rizikách? Uveďte ich stav a konkrétne nastavenia.',
        'Which safeguards are included in each initial estimate? Identify their status and configuration.',
        lines(evidenceFor(),note('F38')));

    case 'F46': {
      const why=say('Pri každom scenári treba poznať možnú ujmu a jej odhad pred ďalšími opatreniami.',
        'Each scenario needs a description of the harm and an estimate before further safeguards.');
      if (!risks.length) return show('later',why,say('Najprv pridajte riziko v kroku 11.',
        'First record a risk in step 11.'));
      const gap=recordGap(p,'F43',lang);
      const ready=!gap && risks.every(r=>![r.inherentSeverity,r.inherentLikelihood,r.inherentLevel].some(unknown));
      const level={low:say('Nízke','Low'),medium:say('Stredné','Medium'),high:say('Vysoké','High'),
        critical:say('Kritické','Critical'),unknown:say('Nemožno určiť','Undetermined')};
      return show(ready?'confirm':'ask',why,gap || (ready ?
        say('Pokrývajú odhady aj ujmu pri bežnom fungovaní a všetky zistené odchýlky? Overte obdobie a východiskovú ochranu.',
          'Do the estimates cover harm in normal use and all identified failures? Check the time horizon and baseline safeguards.') :
        say('Ktoré podklady chýbajú na odhad závažnosti a pravdepodobnosti pri jednotlivých rizikách?',
          'What evidence is missing to estimate severity and likelihood for each risk?')),
        lines(risks.map(r=>joined(r.title,level[r.inherentLevel],r.inherentReason,r.horizon,r.baseline))));
    }

    case 'F48': {
      const evidence=evidenceFor();
      const why=say('Odhad budúceho zníženia rizika treba odlíšiť od účinku, ktorý potvrdila skúška.',
        'Distinguish a projected reduction in risk from an effect supported by testing.');
      if (failed) return show('ask',say('Niektorá skúška zlyhala. Predchádzajúci odhad nemusí platiť.',
        'A test failed. The earlier estimate may no longer hold.'),say('Aké riziko zostáva po zlyhaní a čo treba napraviť alebo vyskúšať pred novým posúdením?',
        'What risk remains after the failure and what must be fixed or tested before reassessment?'),evidence);
      if (!risks.length || !controls.length) return show('later',why,
        say('Najprv skontrolujte riziká a priradené opatrenia v krokoch 11 a 12.',
          'First check the risks and linked safeguards in steps 11 and 12.'),evidence);
      const open=controls.some(c=>c.validation!=='pass' || c.state!=='implemented' || !present(c.results)) ||
        actions.some(row=>row.details?.tests?.some(test=>test.status!=='pass'));
      if (open) return show('waiting',why,say('Uveďte neistoty a prípadný predpoklad. Po skúške skontrolujte dôkaz, konfiguráciu a nový odhad.',
        'Record uncertainties and any projection. After testing, check the evidence, configuration and revised estimate.'),evidence);
      const ready=risks.every(r=>r.residualBasis==='validated' && present(r.residualReason) &&
        ![r.residualLevel,r.residualLikelihood,r.residualSeverity].some(unknown) && ['yes','no'].includes(r.legalHigh)) &&
        !recordGap(p,'F47',lang);
      return show(ready?'confirm':'ask',why,say('Aké riziko pre ľudí zostáva v overenej konfigurácii? Uveďte obmedzenia dôkazov a preverte aj krok 15.',
        'What risk to people remains in the tested configuration? Identify the limits of the evidence and revisit step 15.'),evidence);
    }

    case 'F49': {
      const why=say('Termín zavedenia opatrenia nemusí byť termínom jeho overenia.',
        'The implementation deadline and test date may differ.');
      if (!controls.length) return show('later',why,say('Najprv pridajte opatrenie v kroku 12.',
        'First add a safeguard in step 12.'));
      const evidence=lines(controls.map(c=>joined(c.title,c.owner && joined(say('Zavedenie','Implementation'),c.owner,c.deadline),
        c.verifier && joined(say('Overenie','Verification'),c.verifier),c.criterion,c.evidence)));
      const missing=controls.some(c=>!present(c.owner) || !present(c.deadline));
      const verify=controls.some(c=>!present(c.verifier) || !present(c.evidence));
      const prompt=missing?say('Kto zavedie každé opatrenie, dokedy a kto pred spustením overí splnenie podmienok?',
        'Who will implement each safeguard, by when and who will verify the conditions before launch?') :
        verify?say('Kto pred spustením overí výsledok, kedy a akým dôkazom ho doloží?',
          'Who will verify the result before launch, when and with what evidence?') :
        say('Ako overíte splnenie podmienok pred spustením a kto bude ďalej sledovať účinnosť?',
          'How will you verify the conditions before launch and who will monitor ongoing effectiveness?');
      return show('ask',why,prompt,evidence);
    }

    case 'F30':
      return ask('Jedno opatrenie môže podporiť viacero zásad. Pri niektorých tokoch však môžu dôkazy chýbať.',
        'A safeguard may support several principles. Some data flows may still lack evidence.',
        'Ktoré opatrenia a dôkazy pri každom toku preukazujú zásady ochrany údajov? Kde ešte chýbajú?',
        'Which safeguards and evidence demonstrate the data protection principles for each flow? What gaps remain?',
        lines(controls.map(c=>joined(c.title,c.evidence)),(p.evidence || []).map(e=>joined(e.code,e.content))));

    case 'F52': {
      const evidence=lines(note('F51') && joined(say('Stanovisko','Advice'),note('F51')),evidenceFor());
      const why=say('Zodpovedná osoba radí. Za reakciu na odporúčania zodpovedá prevádzkovateľ.',
        'The DPO advises. The controller is responsible for responding to the recommendations.');
      const prompt=say('Ako prevádzkovateľ reagoval na jednotlivé odporúčania? Doložte dôvody odlišného postupu.',
        'How did the controller respond to each recommendation? Document reasons for any departure.');
      if (fields.F51?.status==='na' && fields.F51.reason.trim()) {
        const source=lines(fields.F51.reason,screen.dpo,evidence);
        if (dpoConflict(p)) return conflict(say(
          'Radu zodpovednej osoby ste vylúčili, ale v záznamoch je zmienka o rade, reakcii alebo otvorenej úlohe.',
          'You excluded DPO advice, but the records indicate advice, a response or an unresolved task.'),
          say('V kroku 13 zosúlaďte odpovede s podkladmi.','Reconcile the answers with the records in step 13.'),source);
        if (g.context?.review?.F51?.length) return show('waiting',why,say(
          'Najprv preverte dôvod vylúčenia rady zodpovednej osoby v kroku 13.',
          'First review the reason for excluding DPO advice in step 13.'),source);
        return exclude('Pri rade zodpovednej osoby ste vysvetlili, prečo sa vás netýka. Prevádzkovateľ preto nemá odporúčania, na ktoré by reagoval.',
          'You explained why DPO advice does not apply. There are no DPO recommendations for the controller to respond to.',source);
      }
      if (hasDecisionResponse(p)) {
        if (['no','unsure'].includes(signal('F51'))) return conflict(
          say('V rozhodnutí je záznam o stanovisku, jeho získanie však nebolo potvrdené.',
            'The decision mentions advice but receipt of the advice is unconfirmed.'),prompt,evidence);
        return show('confirm',why,prompt,evidence);
      }
      if (signal('F51')==='no' || signal('F51')==='unsure' || (!note('F51') && signal('F51')!=='yes'))
        return show(signal('F51')?'waiting':'later',why,say('Overte, či máte stanovisko, alebo vysvetlite, prečo sa v tomto prípade nevyžadovalo.',
          'Check whether advice was received or explain why it was not required in this case.'),evidence);
      return show('ask',why,prompt,evidence);
    }

    case 'F53':
      if(screen.platform==='yes'){
        const prompt=say(
          'Kedy a ako ste pred spracúvaním vyžiadali názory pracujúcich aj ich zástupcov? Ako ste zástupcom bezpečne poskytli posúdenie?',
          'Before processing, when and how did you seek the views of people performing platform work and their representatives? How did you securely provide the assessment to the representatives?');
        const source=lines(note('F18'),screen.criteria?.vulnerable?.reason);
        if(picked('F53',4)||fields.F53?.status==='na')return conflict(say(
          'Pri potvrdenej platformovej práci je vyžiadanie stanovísk povinné. Ak ste nedostali odpoveď, zachyťte to osobitne.',
          'For confirmed platform work, seeking views is mandatory. Record any lack of replies separately.'),prompt,source);
        return show('ask',platformDuties(screen,lang),prompt,source);
      }
      if(workplaceCheck(p))return show('ask',workplaceNote(lang),say(
        'Ako získate názory ľudí alebo ich zástupcov, prípadne prečo ich neoslovíte? ',
        'How will you seek people’s views or those of their representatives, or why will you not do so? ')+workplaceQuestion(lang),
        lines(note('F18'),screen.criteria?.vulnerable?.reason));
      return ask('Názory ľudí môžu odhaliť dôsledky, ktoré tím pri návrhu prehliadol.',
        'People’s views may reveal effects the design team overlooked.',
        'Je vhodné osloviť dotknutých ľudí alebo ich zástupcov? Ako ich bezpečne zapojíte, prípadne prečo ich neoslovíte?',
        'Is it appropriate to consult affected people or their representatives? How will you involve them safely, or why will you not seek their views?',
        lines(note('F18'),screen.criteria?.vulnerable?.reason));

    case 'F54': {
      const source=note('F53') || fields.F53?.reason?.trim() || '';
      if(screen.platform==='yes')return show('ask',say(
        'Smernica (EÚ) 2024/2831, čl. 8 · Rozlíšte oslovenie oboch skupín a ich skutočné odpovede.',
        'Directive (EU) 2024/2831, Article 8 · Distinguish requesting views from both groups from the replies received.'),
        say('Čo uviedli pracujúci a čo ich zástupcovia? Ak nikto neodpovedal, uveďte priebeh oslovenia a ďalší postup. Ako sa názory premietli do zmien?',
          'What did the people performing platform work and their representatives each say? If no one replied, record the attempts and next steps. What changed in response?'),source);
      const why=say('Vyhodnotiť možno až získané názory.', 'Views can be evaluated once they have been received.');
      const detail=say('Čo sa vďaka spätnej väzbe zmenilo a prečo ste sa prípadne rozhodli inak?',
        'What changed following the feedback and why did you depart from any views?');
      const noViews=picked('F53',4);
      const feedback=picked('F53',1,2) || picked('F54',1,2,3,4);
      if (noViews && (feedback || a.views==='yes')) return conflict(
        say('Záznam o nezískaní názorov sa líši od zvoleného postupu.',
          'The record of not seeking views differs from the selected approach.'),detail,source);
      if (a.views==='yes' || picked('F54',1,2,3,4)) return show('ask',why,detail,source);
      if (noViews && source && fields.F53?.status==='answered' && a.views!=='unsure')
        return exclude('Pri posúdení vhodnosti ste zdôvodnili, prečo sa názory nezískali.',
          'Your consultation assessment explains why views were not obtained.',source);
      if (!feedback && (!source || noViews) && !a.views) return show('later',why,
        say('Najprv posúďte, či je vhodné získať názory dotknutých ľudí.',
          'First assess whether it is appropriate to seek the views of the people affected.'),source);
      return check(['views'],why,a.views==='no' ? say('Po získaní názorov sa sem vráťte. Ak ich nezískate, odôvodnite to pri posúdení vhodnosti.',
        'Return when you receive feedback. If views are not sought, record why in the consultation assessment.') : detail,
        source,['no','unsure'].includes(a.views));
    }

    case 'F04':
      return ask('Čas rozhodnutia o projekte a začiatok spracúvania údajov môžu byť rôzne.',
        'The project decision date may differ from the start of processing.',
        'Kedy sa v každej fáze začnú používať osobné údaje? Pri neurčenom termíne uveďte podmienky a kto ich potvrdí.',
        'When will each phase first use personal data? If dates are unknown, specify the conditions and who will confirm them.',
        lines(d.scope,d.conditions));

    case 'F05':
      return ask('Účty a kópie údajov môžu zostať aktívne aj po skončení pilotu alebo služby.',
        'Accounts and data copies may persist after a pilot or service ends.',
        'Kedy sa jednotlivé fázy skončia a ako zabezpečíte odobratie prístupu, výmaz alebo vrátenie údajov aj z kópií a záloh?',
        'When will each phase end and how will you revoke access, erase or return data, including copies and backups?',
        lines(note('F28'),flows.map(row=>joined(row.system,row.retention))));

    case 'F06':
      return ask('Verzia služby a verzia posúdenia sa môžu líšiť.',
        'The service and the assessment may have different versions.',
        picked('F06',1) && !picked('F06',2,3,4) ? 'Ktorú verziu posúdenia preverujete a k akému dátumu?' :
          'Uveďte verziu a dátum posúdenia. Pri revízii doplňte, čo sa zmenilo.',
        picked('F06',1) && !picked('F06',2,3,4) ? 'Which assessment version and date are you reviewing?' :
          'Record the assessment version and date. For a revision, include what changed.',
        lines(note('F03'),fields.F03?.refs,p.createdAt && joined(say('Založenie záznamu','Record created'),p.createdAt.slice(0,10))));

    case 'F08': {
      // Read the edition attached to the assessment by sourceBinding. A
      // version number identifies the template, never the controller’s method.
      const [,methodology,asOf]=JSON.parse(p.binding?.semanticSnapshot || '[]');
      return ask('Posúdenie má zachytiť použitú metodiku aj jej obmedzenia.',
        'The assessment should identify the method used and its limitations.',
        'Overte vydanie metodiky v zdrojoch. Aké interné pravidlá, výhrady alebo odchýlky sa uplatnili?',
        'Check the methodology edition in the sources. Which internal rules, caveats or deviations applied?',
        lines(joined(methodology && say('Metodika šablóny ','Template methodology ')+methodology,
          asOf && say('Stav právnych zdrojov k ','Legal sources as of ')+asOf),note('F44'),risks.map(r=>r.method)));
    }

    case 'F12': {
      const why=say('Prístup k technickým podrobnostiam závisí od príjemcu.',
        'Access to technical details depends on the recipient.');
      const external=picked('F12',2,3), internal=picked('F12',4);
      const prompt=say('Kto dostane ktoré časti a ako ochránite citlivé podrobnosti pri zdieľaní?',
        'Who will receive which sections and how will you protect sensitive details when sharing?');
      if ((external && (internal || a.sharing==='no')) || (internal && a.sharing==='yes'))
        return conflict(why,prompt);
      if (internal || a.sharing==='no') return show('ask',why,
        say('Kto má v organizácii prístup k posúdeniu a jeho technickým prílohám?',
          'Who inside the organisation can access the assessment and technical schedules?'));
      if (external || a.sharing==='yes') return show('ask',why,prompt);
      return check(['sharing'],why,prompt,'',a.sharing==='unsure');
    }

    case 'F24': {
      const why=say('Schválený kódex môže podporiť posúdenie v rozsahu svojej pôsobnosti.',
        'An approved code may support the assessment within its scope.');
      const prompt=say('O ktorý kódex ide, na ktoré operácie sa vzťahuje a čím doložíte jeho dodržiavanie?',
        'Which code applies, which operations does it cover and what evidence demonstrates adherence?');
      const yes=picked('F24',1,2);
      if ((yes && (a.code==='no' || picked('F24',4))) || (picked('F24',4) && a.code==='yes'))
        return conflict(why,prompt);
      if (yes || a.code==='yes') return show('ask',why,prompt);
      if (a.code==='no' && !picked('F24',3)) return exclude('Podľa odpovede sa na túto operáciu nevzťahuje schválený kódex, ku ktorému sa organizácia zaviazala.',
        'Your answer indicates that no approved code adopted by the organisation covers this operation.');
      return check(['code'],why,prompt,'',a.code==='unsure' || picked('F24',3));
    }

    case 'F55': {
      const gates=Object.values(p.gates || {});
      const ready=gates.length===6 && gates.every(row=>row.result && present(row.reason));
      const open=gates.filter(row=>!row.result || row.result!=='clear' || !present(row.reason));
      const reasons=lines(gates.map(row=>joined(row.phase,row.reason,row.condition)),d.conditions);
      const high=risks.some(r=>r.legalHigh==='yes' || r.legalHigh==='uncertain');
      return show(ready?'confirm':'ask',failed ?
        say('Skúška odhalila problém. Preverte dotknutú fázu a podmienky pred ďalším rozhodnutím.',
          'Testing identified a problem. Recheck the affected phase and conditions before another decision.') :
        high || signal('F56')==='no' ? say('Záver o riziku alebo potrebe konzultácie vyžaduje kontrolu.',
          'Review the conclusion about risk or the need for consultation.') :
        say('Každú fázu treba posúdiť podľa jej vlastných podmienok.',
          'Each phase needs to be assessed against its own conditions.'),
        open.length?say('Skontrolujte šesť podmienok spustenia. Kto vyrieši otvorené body a aké dôkazy budú potrebné?',
          'Review the six launch checks. Who will resolve open items and what evidence is needed?') :
          say('Overte rozsah a odôvodnenie všetkých šiestich výsledkov.',
            'Review the scope and reasoning of all six outcomes.'),reasons);
    }

    case 'F11':
      return ask('Po doplnení podkladov alebo zmene podmienok môže byť potrebná nová revízia.',
        'New evidence or a change in conditions may require a fresh review.',
        'Kto potvrdí úplnosť posúdenia, kedy ho preverí a pri akej zmene ho znovu otvorí?',
        'Who will confirm completeness, when will they review the assessment and which changes will trigger a new review?');

    case 'F50':
      return ask('Nová verzia, zmena oprávnenia alebo výsledok skúšky môžu zmeniť pôvodné riziko.',
        'A new version, a permission change or a test result may alter the original risk.',
        'Čo bude podnetom na pozastavenie alebo nové skúšky? Kto rozhodne o obnovení po kontrole?',
        'What will trigger a pause or new tests? Who will decide whether to resume after review?',
        lines(evidenceFor(),d.review,risks.map(r=>joined(r.monitoring,r.review))));

    default: return show('ask','','');
  }
}
