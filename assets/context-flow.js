// Optional drafting aid for F19. These choices do not answer the separate
// authority question and do not assign permissions or change a case record.
import {activityOptions} from './context-activities.js';
export const flowKeys=Object.freeze(['trigger','source','action','review','fallback']);

// The person investigating a clip and the supervisor authorising an export
// may both have roles in the same incident.
export const singleChoice=(key,profile)=>key==='fallback'||(key==='review' && profile!=='camera');
const option=(id,skLabel,enLabel,skSentence,enSentence,authority)=>({
  id,labels:[skLabel,enLabel],sentences:[skSentence,enSentence],authority
});
const row=(sk,en,...options)=>({titles:[sk,en],options});
const request=option('request','Požiadavka používateľa','User request',
  'Používateľ zadá požiadavku.','A user submits a request.');
const message=option('message','Prichádzajúci e-mail','Incoming email',
  'Spracovanie sa začne prijatím e-mailu.','An incoming email starts the task.');
const ticket=option('ticket','Nová požiadavka v systéme','New support ticket',
  'Úlohu spustí nová požiadavka v systéme podpory.','A new support ticket starts the task.');
const form=option('form','Odoslanie formulára','Submitted form',
  'Používateľ odošle formulár.','A user submits a form.');
const documents=option('documents','Interné dokumenty','Internal documents',
  'AI čerpá z interných dokumentov.','The AI uses internal documents.');
const attachment=option('attachment','Priložený súbor','Attached file',
  'AI číta obsah priloženého súboru.','The AI reads the attached file.');
const crm=option('crm','Zákaznícka databáza (CRM)','Customer database (CRM)',
  'AI čerpá údaje zo zákazníckej databázy.','The AI reads the customer database.');
const search=option('search','Vyhľadá informácie','Look up information',
  'AI vyhľadá informácie k požiadavke.','The AI looks up information relevant to the request.');
const summary=option('summary','Zhrnie obsah','Summarise the content',
  'AI pripraví stručné zhrnutie.','The AI prepares a short summary.');
const change=option('change','Upraví záznam','Update a record',
  'AI upraví záznam v systéme.','The AI updates a record in the system.');
const approval=option('approval','Pracovník musí schváliť výsledok','Staff approval required',
  'Pred použitím musí výsledok schváliť pracovník.','A staff member must approve the result before use.','human');
const lead=option('lead','Vedúci tímu musí schváliť výsledok','Team lead approval required',
  'Výsledok možno použiť až po schválení vedúcim tímu.','The team lead must approve the result before use.','human');
const send=option('send','AI odošle odpoveď bez kontroly','AI sends the reply without review',
  'AI odošle odpoveď bez predchádzajúcej kontroly človekom.','The AI sends the reply without human review.','auto');
const automatic=option('automatic','AI vykoná zmenu bez schválenia','AI makes the change without approval',
  'AI vykoná zmenu bez predchádzajúceho schválenia človekom.','The AI applies the change without human approval.','auto');
const display=option('display','Priame zobrazenie bez kontroly','Direct display without review',
  'Používateľ vidí výsledok bez predchádzajúcej kontroly človekom.','The user sees the result without prior human review.');
const handoff=option('handoff','Úlohu prevezme pracovník','A staff member takes over',
  'Ak sa úlohu nepodarí dokončiť, prevezme ju pracovník.','If the task cannot be completed, a staff member takes over.');
const stop=option('stop','Spracúvanie sa zastaví','Processing stops',
  'Pri chybe sa spracúvanie zastaví.','Processing stops if an error occurs.');
const retry=option('retry','Systém skúsi úlohu zopakovať','The system retries the task',
  'Po neúspešnom pokuse systém úlohu zopakuje.','The system retries the task if it fails.');

const common={
  trigger:row('Čo spustí úlohu?','What starts the task?',request,message,form),
  source:row('Odkiaľ AI získa informácie?','Where does the AI get the information?',
    option('input','Text od používateľa','Text entered by the user',
      'AI pracuje s textom od používateľa.','The AI uses text supplied by the user.'),
    documents,attachment),
  action:row('Čo AI urobí?','What does the AI do?',search,summary,change),
  review:row('Kto skontroluje výsledok alebo vykoná zmenu?','Who reviews the result or makes a change?',
    approval,lead,display,automatic),
  fallback:row('Čo sa stane, ak sa úloha nepodarí?','What happens if the task fails?',handoff,stop,retry)
};

const profiles={
  process:{
    trigger:row('Ako sa činnosť začne?', 'How does the activity begin?', request, form,
      option('regular','Pravidelný termín','Scheduled date',
        'Činnosť sa vykonáva pravidelne podľa harmonogramu.','The activity follows a recurring schedule.')),
    source:row('Odkiaľ pochádzajú údaje?', 'Where does the data come from?',
      option('direct','Od dotknutej osoby','Directly from the person',
        'Osoba poskytne svoje údaje priamo.','People supply their data directly.'),
      option('record','Z evidencie organizácie','From internal records',
        'Pracovník vyhľadá podklad v evidencii organizácie.','A member of staff retrieves an internal record.'),
      option('device','Zo zariadenia','From a device',
        'Zdrojom údajov je pripojené zariadenie.','A connected device provides the data.')),
    action:row('Čo sa s údajmi deje?', 'What happens to the data?',
      option('enter','Zápis do evidencie','Registration',
        'Pracovník zapíše potrebné údaje do evidencie.','A member of staff registers the details needed.'),
      option('compare','Kontrola podľa pravidiel','Checks against rules',
        'Systém porovná záznam s určenými pravidlami.','The system checks the record against defined rules.'),
      option('consult','Nahliadnutie do spisu','Reviewing a file',
        'Poverená osoba nahliadne do spisu.','An authorised person reviews the file.')),
    review:row('Kto alebo čo ovplyvní výsledok?', 'Who or what affects the outcome?',
      option('human','Rozhodne človek','A person decides',
        'Pracovník preskúma podklady a rozhodne o ďalšom postupe.','A staff member reviews the evidence and decides what to do next.','human'),
      option('rules','Samostatné rozhodnutie podľa pravidiel','Automated decision under fixed rules',
        'Systém rozhodne podľa pravidiel bez predchádzajúceho posúdenia človekom.',
        'The system decides under fixed rules without prior human review.'),
      option('record','Iba evidencia','Record-keeping only',
        'Záznam slúži len na evidenciu.','The entry is kept for record-keeping only.')),
    fallback:row('Čo ak sa vyskytne problém?', 'What if a problem arises?',handoff,stop,
      option('correct','Preverenie a oprava','Investigation and correction',
        'Pri nezrovnalosti zodpovedný tím preverí zdroj a zabezpečí opravu.','If information conflicts, the responsible team checks the source and arranges a correction.'))
  },
  camera:{
    trigger:row('Kedy sa priestor sníma?', 'When is the area monitored?',
      option('always','Nepretržite','At all times','Kamery snímajú priestor nepretržite.','Cameras monitor the area continuously.'),
      option('night','Mimo prevádzkových hodín','Outside opening hours',
        'Kamery sa zapínajú mimo prevádzkových hodín.','Cameras switch on outside opening hours.'),
      option('movement','Pri pohybe','On movement',
        'Snímanie sa spúšťa pri pohybe.','Movement triggers image capture.')),
    source:row('Čo je v zábere?', 'What is in view?',
      option('gate','Vstup do areálu','Site entrance',
        'Jedna kamera sníma vstup do areálu.','One camera covers the site entrance.'),
      option('dock','Nakladacia rampa','Loading bay',
        'Jedna kamera sníma nakladaciu rampu.','One camera covers the loading bay.'),
      option('road','Časť verejného priestoru','Part of a public space',
        'V zábere je aj časť verejného priestoru.','Part of a public space is also in view.')),
    action:row('Čo sa deje s obrazom alebo zvukom?', 'What happens to images or audio?',
      option('live','Živý obraz','Live viewing','Služba na vrátnici vidí živý obraz.','Gate staff can see a live feed.'),
      option('record','Miestny záznam','Local recording',
        'Obraz sa ukladá do miestneho rekordéra.','Footage is saved to a local recorder.'),
      option('silent','Bez zvuku','No audio','Zachytávanie zvuku je vypnuté.','Audio capture is disabled.')),
    review:row('Kto môže obraz použiť a kedy?', 'Who may use the images and when?',
      option('incident','Pri nahlásenom incidente','After a reported incident',
        'Poverený pracovník vyhľadá iba úsek súvisiaci s nahláseným incidentom.',
        'An authorised employee retrieves only the segment relevant to a reported incident.'),
      option('export','Schválenie exportu','Export approval',
        'Kópiu môže pracovník vytvoriť až po schválení vedúcim.',
        'Staff may make a copy only after approval by a supervisor.','human'),
      option('guard','Iba služba na vrátnici','Gate staff only',
        'Živý obraz sleduje iba služba na vrátnici.','Only gate staff view the live feed.')),
    fallback:row('Čo v prípade poruchy alebo nesprávneho záberu?', 'What if there is a fault or the view is too wide?',
      option('pause','Pozastavenie snímania','Suspend monitoring',
        'Pri nesprávnom zábere sa príslušná kamera odstaví až do opravy a kontroly.',
        'A camera with an incorrect view is disabled until fixed and checked.'),
      option('notify','Nahlásenie poruchy','Report a fault',
        'Pri výpadku pracovník nahlási poruchu správcovi.','If the feed fails, a staff member reports the fault to the administrator.'))
  },
  hiring:{
    trigger:row('Ako sa začne hodnotenie?','What starts the assessment?',
      option('application','Prihláška na miesto','Job application',
        'Uchádzač odošle prihlášku cez náborový portál.','An applicant applies through the recruitment portal.'),
      option('review','Pokyn náborára','Recruiter request',
        'Náborár spustí hodnotenie prihlášok.','A recruiter starts the application review.'),
      option('cycle','Pravidelné hodnotenie','Scheduled assessment',
        'Vedúci otvorí pravidelné hodnotenie zamestnancov.','A manager starts a scheduled employee assessment.')),
    source:row('Aké podklady AI použije?','What information does the AI use?',
      option('cv','Životopis','CV',
        'AI číta životopis uchádzača.','The AI reads the applicant’s CV.'),
      option('criteria','Požiadavky na pozíciu','Job requirements',
        'AI použije požiadavky pre dané pracovné miesto.','The AI uses the requirements for the vacancy.'),
      option('records','Záznamy o práci','Work records',
        'AI pracuje so záznamami o práci zamestnanca.','The AI uses the employee’s work records.')),
    action:row('Ako AI hodnotí ľudí?','How does the AI assess people?',
      option('score','Skóre od 0 do 100','Score from 0 to 100',
        'AI pridelí skóre od 0 do 100.','The AI assigns a score from 0 to 100.'),
      option('rank','Poradie podľa kritérií','Ranking against criteria',
        'AI zoradí ľudí podľa zvolených kritérií.','The AI ranks people against selected criteria.'),
      option('match','Porovnanie s požiadavkami','Comparison with requirements',
        'AI označí splnené a chýbajúce požiadavky.','The AI highlights requirements met and gaps.')),
    review:row('Kto rozhodne o výsledku?','Who decides the outcome?',
      option('recruiter','Výber náborárom','Recruiter selection',
        'Náborár overí podklady a môže zmeniť výsledok pred rozhodnutím o postupe.',
        'A recruiter checks the evidence and can override the result before deciding who advances.','human'),
      option('reject','Automatické vyradenie pod 40 bodov','Automatic rejection below 40',
        'Pri skóre pod 40 systém automaticky zamietne žiadosť bez kontroly človekom.',
        'Below 40, the system rejects the application without human review.','auto'),lead),
    fallback:row('Čo ak sa hodnotenie nepodarí?','What if the assessment fails?',handoff,stop,retry)
  },
  'F14-06':{
    trigger:row('Ako sa začne vyhľadávanie?','What starts the search?',
      option('topic','Kolega vyberie tému','A colleague selects a topic',
        'Kolega vyberie tému, ku ktorej hľadá kontakt.','A colleague selects a topic to find a contact.'),
      option('question','Otázka v internom chate','Question in an internal chat',
        'Pracovník položí otázku v internom chate.','A staff member asks a question in the internal chat.'),
      option('keywords','Zadanie kľúčových slov','Search keywords',
        'Používateľ zadá kľúčové slová.','The user enters search keywords.')),
    source:row('Kde AI vyhľadáva?','Where does the AI search?',
      option('directory','Interný adresár zamestnancov','Internal staff directory',
        'AI vyhľadáva v internom adresári zamestnancov.','The AI searches the internal staff directory.'),
      option('tags','Zoznam tém a tímov','List of topics and teams',
        'AI porovná tému so zoznamom tém a tímov.','The AI checks the topic against a list of topics and teams.'),
      documents),
    action:row('Čo má AI nájsť alebo pripraviť?','What should the AI find or prepare?',
      option('contact','Schválené pracovné kontakty','Approved work contact details',
        'AI vyhľadá schválené pracovné kontaktné údaje.','The AI finds approved work contact details.'),
      option('team','Tím pre danú tému','Team responsible for the topic',
        'AI vyhľadá tím, ktorý sa téme venuje.','The AI finds the team responsible for the topic.'),
      summary),
    review:row('Ako sa výsledok dostane k používateľovi?','How does the user receive the result?',
      display,approval,lead),
    fallback:row('Čo ak AI nič nenájde?','What happens if there is no match?',
      option('mailbox','Zobrazí sa adresa tímovej schránky','Show the team mailbox address',
        'Ak sa nenájde zhoda, systém zobrazí adresu tímovej schránky.','If there is no match, the system shows the team mailbox address.'),
      option('switchboard','Zobrazí sa číslo ústredne','Show the switchboard number',
        'Ak sa nenájde zhoda, systém zobrazí číslo ústredne.','If there is no match, the system shows the switchboard number.'),
      handoff,stop)
  },
  'F14-07':{
    trigger:row('Ako zákazník požiada o pomoc?','How does the customer ask for help?',
      option('email','E-mail o zásielke','Email about a parcel',
        'Zákazník sa e-mailom opýta na zásielku.','A customer emails a question about a parcel.'),
      option('account','Správa po prihlásení do účtu','Message from a signed-in account',
        'Zákazník pošle správu po prihlásení do účtu.','The customer sends a message from their signed-in account.'),
      option('chat','Správa v chate','Chat message',
        'Zákazník napíše do chatu.','A customer sends a chat message.'),ticket),
    source:row('Kde AI hľadá podklady k odpovedi?','Where does the AI look for information for the reply?',
      option('orders','Stav objednávky v e-shope','Order status in the online shop',
        'AI vyhľadá stav objednávky v systéme e-shopu.','The AI checks the order status in the shop’s order system.'),
      crm,documents),
    action:row('Ako AI vybaví požiadavku?','How does the AI handle the request?',
      option('draft','Pripraví návrh odpovede','Draft a customer reply',
        'AI pripraví návrh odpovede pre zákazníka.','The AI drafts a reply to the customer.'),
      search,change),
    review:row('Kto skontroluje alebo odošle odpoveď?','Who reviews or sends the reply?',
      option('staff','Pracovník skontroluje a odošle odpoveď','Support staff review and send the reply',
        'Odpoveď vždy skontroluje a odošle pracovník podpory.','A support agent always reviews and sends the reply.','human'),
      lead,send)
  },
  'F14-08':{
    trigger:row('Ako príde požiadavka?','How does the request arrive?',ticket,message,form),
    source:row('Z čoho AI vychádza pri triedení?','What does the AI use to sort requests?',
      option('content','Text požiadavky','Request text',
        'AI prečíta text požiadavky.','The AI reads the request.'),
      option('rules','Pravidlá triedenia','Routing rules',
        'AI používa pravidlá triedenia požiadaviek.','The AI uses the routing rules.'),attachment,crm),
    action:row('Čo AI navrhne alebo vykoná?','What does the AI suggest or do?',
      option('category','Navrhne kategóriu','Suggest a category',
        'AI navrhne kategóriu požiadavky.','The AI suggests a category for the request.'),
      option('priority','Navrhne poradie vybavenia','Suggest a priority',
        'AI navrhne, v akom poradí vybaviť požiadavky.','The AI suggests the order for handling requests.'),
      option('assign','Priradí požiadavku tímu','Assign the request to a team',
        'AI priradí požiadavku príslušnému tímu.','The AI assigns the request to a team.')),
    review:row('Kto rozhodne o zaradení?','Who decides how to route the request?',
      option('dispatcher','Pracovník potvrdí zaradenie','A staff member confirms the routing',
        'Zaradenie požiadavky musí potvrdiť pracovník.','A staff member must confirm how to route the request.','human'),
      lead,automatic)
  },
  'F14-09':{
    trigger:row('Čo spustí prípravu dokumentu?','What starts work on the document?',
      request,form,option('upload','Nahratie súboru','File upload',
        'Používateľ nahrá súbor.','A user uploads a file.')),
    source:row('Ktoré podklady AI použije?','What materials does the AI use?',
      option('template','Vyplnená predloha','Completed template',
        'AI použije údaje z vyplnenej predlohy.','The AI uses data from a completed template.'),
      attachment,documents),
    action:row('Čo AI pripraví?','What does the AI prepare?',
      option('document','Návrh dokumentu','Draft document',
        'AI pripraví návrh dokumentu.','The AI prepares a draft document.'),
      summary,option('revision','Návrhy úprav','Suggested edits',
        'AI navrhne úpravy textu.','The AI suggests edits to the text.')),
    review:row('Kto rozhodne o použití dokumentu?','Who decides whether to use the document?',
      approval,lead,option('publish','AI zverejní dokument bez schválenia','AI publishes without approval',
        'AI zverejní dokument bez schválenia človekom.','The AI publishes the document without human approval.','auto'))
  },
  'F14-10':{
    trigger:row('Kedy sa začne plánovanie?','When does planning start?',
      option('meeting','Žiadosť o stretnutie','Meeting request',
        'Pracovník požiada o stretnutie.','A staff member requests a meeting.'),
      option('task','Nová úloha','New assignment',
        'Plánovanie spustí nová úloha.','A new assignment starts the planning process.'),
      option('interval','Pravidelný termín','Scheduled interval',
        'Plánovanie sa spúšťa v pravidelných intervaloch.','Planning starts at regular intervals.')),
    source:row('Z čoho AI pripravuje plán?','What does the AI use for planning?',
      option('calendar','Voľné termíny v kalendári','Available calendar slots',
        'AI skontroluje voľné termíny v kalendári.','The AI checks available calendar slots.'),
      option('roster','Rozpis služieb','Shift roster',
        'AI číta rozpis služieb.','The AI reads the shift roster.'),
      option('tasks','Zoznam úloh','Task list',
        'AI použije zoznam úloh.','The AI uses the task list.')),
    action:row('Čo AI navrhne?','What does the AI suggest?',
      option('slot','Termín stretnutia','Meeting time',
        'AI navrhne termín stretnutia.','The AI suggests a meeting time.'),
      option('plan','Rozdelenie úloh','Task allocation',
        'AI navrhne rozdelenie úloh.','The AI suggests how to allocate tasks.'),
      option('shifts','Rozpis zmien','Shift schedule',
        'AI navrhne rozpis pracovných zmien.','The AI suggests a shift schedule.')),
    review:row('Kto schváli plán alebo odošle pozvánku?','Who approves the plan or sends the invitation?',
      option('organiser','Organizátor schváli termín a odošle pozvánku','Organiser approves the time and sends the invitation',
        'Organizátor schváli termín a odošle pozvánku.','The organiser approves the time and sends the invitation.','human'),
      lead,option('invite','AI odošle pozvánku bez kontroly','AI sends the invitation without review',
        'AI odošle pozvánku bez kontroly človekom.','The AI sends the invitation without human review.','auto'))
  }
};

export function flowRows(profile,lang='sk') {
  const local=lang==='en'?1:0;
  const overrides=typeof profile==='string' && Object.hasOwn(profiles,profile)?profiles[profile]:{};
  return flowKeys.map(key=>{
    const {titles,options}=overrides[key]??common[key];
    // Keep every declared option available to the backup validator, even
    // after a change of scope. The editor filters them in availableRows.
    const choices=profile==='process'?[...activityOptions(key),...options]:options;
    return {key,title:titles[local],options:choices.map(({id,labels,sentences,authority,activity})=>({
      id,label:labels[local],sentence:sentences[local],...(authority?{authority}:{}),...(activity?{activity}:{})
    }))};
  });
}

export function composeFlow(profile,answers,lang='sk') {
  const clauses=[];
  for(const {key,options} of flowRows(profile,lang)){
    const answer=answers?.[key];
    const ids=Array.isArray(answer?.ids)?new Set(answer.ids):new Set();
    if(ids.size<=1 || !singleChoice(key,profile)){
      for(const item of options) if(ids.has(item.id)) clauses.push(item.sentence);
    }
    if(typeof answer?.text==='string' && answer.text.trim()) clauses.push(answer.text.trim());
  }
  return clauses.join(' ');
}
