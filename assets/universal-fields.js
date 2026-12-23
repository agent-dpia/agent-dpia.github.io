// Editorial scope adaptations (SYN). The registered editions, field IDs, source
// paths, EDPB item map, worksheet keys and saved user content never change here.
// An operation using automation can still raise F33 regardless of the AI scope.
import {mode} from './profile.js';

const neutralTitles = {
  F27:['Osobitné kategórie a údaje podľa čl. 10 vrátane priestupkov','Special categories and Article 10 data including offences'],
  F19:['Postup a rozhodovanie','Process and decisions'],
  F21:['Prostriedky a aktíva','Resources and assets'],
  F22:['Prístup a oprávnenia','Access and permissions'],
  F23:['Úložiská a kópie','Storage and copies']
};
const commonQuestions = {
  F27:['Máte popri právnom základe podľa čl. 6 aj podmienku podľa čl. 9 pre osobitné kategórie? Osobitne posúďte čl. 10 pri údajoch o uznaní viny za trestné činy a priestupky a o súvisiacich bezpečnostných opatreniach.',
    'Alongside an Article 6 lawful basis, do you have an Article 9 condition for special categories? Assess Article 10 separately for criminal convictions, offences and related security measures.'],
  F01:['Kto určuje účel a podstatné prostriedky každej operácie v praxi? Uveďte prevádzkovateľa, prípadných spoločných prevádzkovateľov, kontaktné miesto a zodpovednú osobu, ak bola určená.',
    'Who actually determines the purpose and essential means of each operation? Identify the controller, any joint controllers, the contact point and the data protection officer if appointed.'],
  F15:['Môže niekto vrátane dodávateľa prepojiť zdroje alebo použiť údaje na ďalší účel? Ako posúdite zákonnosť každého ďalšieho použitia?',
    'Can anyone, including a supplier, combine sources or reuse data for another purpose? How will you assess the lawfulness of each further use?'],
  F16:['Ktoré úkony zahŕňa spracúvanie? Čo vykonáva človek a čo prebieha automaticky? Kto o jednotlivých úkonoch rozhoduje?',
    'Which operations does the processing involve? Which steps are manual or automated, and who decides what happens at each step?'],
  F17:['Koľkých ľudí a akých kategórií a objemu údajov sa spracúvanie týka? Ako často, ako dlho a na akom území prebieha?',
    'How many people are affected? What categories and volume of data are involved? How frequent, long and geographically extensive is the processing?'],
  F19:['Ako prebieha jeden bežný prípad od získania údajov až po dôsledok pre človeka? Zahrňte aj čiastkové rozhodnutia, odmietnutia a náhradný postup.',
    'How does a typical case progress from collection to the effect on a person? Include intermediate decisions, refusals and fallback procedures.'],
  F22:['Kto smie ktoré údaje vidieť, zmeniť, vymazať či poslať ďalej? Ako sa obmedzenie v praxi vynúti a kto môže prístup udeliť alebo odobrať?',
    'Who can view, change, erase or share which data? How are these limits enforced in practice and who can grant or revoke access?'],
  F37:['Ako už pri návrhu a v predvolených nastaveniach obmedzíte množstvo údajov, rozsah spracúvania, dobu uchovania a dostupnosť na nevyhnutnú mieru?',
    'How will you limit data volume, extent of processing, retention and accessibility to what is necessary by design and by default?']
};
const neutralQuestions = {
  F02:['Ktorí dodávatelia alebo ďalšie organizácie sa môžu dostať k údajom? Kto koná podľa pokynov a kto sleduje vlastný účel? Zahrňte aj servis, podporu a ďalších sprostredkovateľov.',
    'Which suppliers or other organisations can access the data? Who acts on instructions and who has an independent purpose? Include maintenance, support and sub-processors.'],
  F05:['Kedy alebo za akých podmienok sa spracúvanie skončí? Čo bude s prístupmi, údajmi a ich kópiami?',
    'When or under what conditions will processing end? What will happen to access rights, data and copies?'],
  F09:['Prečo je DPIA povinná alebo dobrovoľná? Zohľadnite čl. 35 ods. 1 a 3, príslušné zoznamy podľa ods. 4 a 5, prípadnú výnimku podľa ods. 10, sektorové pravidlá a kritériá WP248.',
    'Why is a DPIA compulsory or voluntary? Consider Article 35(1) and (3), applicable lists under (4) and (5), any exception under (10), sector rules and the WP248 criteria.'],
  F10:['Ktoré fázy, osoby, systémy, úložiská, krajiny a súvisiace služby zahŕňate? Čo ste vylúčili a prečo?',
    'Which stages, people, systems, stores, countries and dependent services are included? What have you excluded and why?'],
  F13:['O ktorých ľuďoch získavate, vytvárate, odvodzujete alebo používate osobné údaje? Zahrňte aj ďalšie osoby, ktorých údaje sa v záznamoch môžu objaviť.',
    'Whose data do you collect, create, infer or use? Include other people who may appear in the records.'],
  F21:['Ktorí ľudia, zariadenia, spisy, aplikácie a služby sa v jednotlivých fázach používajú? Ako sú prepojené, oddelené a chránené?',
    'Which people, equipment, files, applications and services are involved at each stage? How are they connected, separated and protected?'],
  F23:['Kde u vás a u dodávateľov zostávajú dočasné alebo dlhodobé záznamy, kópie a zálohy? Ako ich oddeľujete podľa osôb, účelov a oprávnení?',
    'Where do you and your suppliers keep temporary or longer-term records, copies and backups? How are they separated by individual, purpose and access rights?'],
  F28:['Prečo je pre daný účel potrebná každá kategória údajov, každý príjemca, úložisko a doba uchovania? Čo možno obmedziť, skrátiť alebo nahradiť?',
    'Why is each data category, recipient, storage location and retention period needed for its purpose? What could you limit, shorten or replace?'],
  F31:['Kedy, kde a ako sa človek dozvie o účeloch, zdrojoch, príjemcoch, uchovávaní, právach a prípadnom automatizovanom rozhodovaní?',
    'When, where and how are people told about the purposes, sources, recipients, retention, rights and any automated decision-making?'],
  F32:['Ako môže človek uplatniť každé z príslušných práv? Ako zabezpečíte vybavenie žiadosti vo všetkých záznamoch, kópiách a u príjemcov?',
    'How can people exercise each applicable right? How will you carry the request through to all records, copies and recipients?']
};
const aiQuestions = {
  F02:['Kto na pokyn alebo na vlastný účel spracúva údaje pri použití modelu, prevádzke služby, uchovávaní a podpore? Zahrňte aj ďalších sprostredkovateľov.',
    'Who processes data on instructions or for their own purpose when running the model, hosting the service, storing records or providing support? Include sub-processors.'],
  F21:['Ktorá verzia modelu, služby, rozhraní a bezpečnostných nastavení sa používa? Ako sa dá overiť a ako sa zistí zmena?',
    'Which versions of the model, service, interfaces and security settings are used? How can they be verified and changes detected?'],
  F23:['Ktoré vstupy, výstupy a prevádzkové záznamy si uchováte vy a ktoré dodávateľ? Ako ich oddeľujete podľa ľudí, účelu a prístupových práv?',
    'Which inputs, outputs and service records do you and your suppliers retain? How are they separated by person, purpose and access rights?']
};

// A neutral choice describes only the applicable part of the corresponding
// original option. A choice with no such part is withheld unless selected.
const sharedOptions = {
  'F13-06':['Osobitné kategórie údajov alebo údaje podľa čl. 10 vrátane priestupkov','Special categories of data or Article 10 data including offences'],
  'F27-03':['Čl. 10 vrátane priestupkov · kontrola orgánom verejnej moci alebo zákonné povolenie so zárukami','Article 10 including offences · official control or legal authorisation with safeguards'],
  'F19-01':['Začiatok prípadu a posúdenie vstupu','Start of the case and review of the input'],
  'F19-02':null,
  'F19-03':['Použitie zariadenia alebo služby','Use of equipment or services'],
  'F21-02':['Prevádzkové prostredie','Operating environment'],
  'F21-03':['Rozhrania a prístupové účty','Interfaces and service accounts'],
  'F41-04':['Menší rozsah automatizácie alebo ručný postup','Less automation or a manual process']
};
const neutralOptions = {
  'F02-01':['Dodávateľ rozhrania na výmenu údajov','Supplier of a data exchange interface'],
  'F02-03':['Dodávateľ úložiska alebo dohľadu','Storage or monitoring provider'],
  'F10-03':['Návrh alebo vývoj','Design or development'],
  'F13-01':['Vstupné údaje','Input data'],
  'F13-02':['Prílohy alebo podkladové dokumenty','Attachments or source documents'],
  'F13-03':['Výstupy a odvodené údaje','Outputs and derived data'],
  'F13-04':['Uložené údaje alebo prevádzkové záznamy','Stored data or activity logs'],
  'F14-04':null, 'F20-02':null,
  'F20-03':['Uloženie alebo evidencia prístupov','Storage or access logging'],
  'F21-01':null,
  'F21-04':['Úložiská alebo archívy','Storage or archives'],
  'F23-01':['Dočasné údaje pri spracovaní','Temporary data during processing'],
  'F23-02':['Dlhodobé záznamy','Long-term records'],
  'F23-03':null,
  'F23-04':['Dočasné kópie alebo prevádzkové záznamy','Temporary copies or service logs'],
  'F27-04':['Odvodené údaje s citlivým obsahom','Sensitive information inferred from other data'],
  'F28-02':['Obmedzenie kópií alebo prevádzkových záznamov','Limiting copies or logs'],
  'F29-02':['Kontrola odvodených údajov a výstupov','Checks on derived data and outputs'],
  'F41-03':['Menej údajov alebo kratšie uchovanie','Less data or shorter retention'],
  'F43-04':['Strata záznamov alebo nedostatočné oddelenie','Loss of records or inadequate separation'],
  'F50-03':['Zmena nastavení','Change to configuration']
};

// Replace specific blocks in the versioned source. Preserve the surrounding
// information tables, legal qualifications, links and numbered source items.
function fieldBlocks(en,ai) {
  const syn='**SYN** · ';
  const record=msg=>syn+msg+(en?' [COMPLETE]':' [DOPLNIŤ]');
  const fields={
    F16:{2:record(en?'Step → trigger → person or service responsible → operation (e.g. read, change, send, decide) → frequency or batch → opportunity for human intervention.'
      :'Krok → podnet → zodpovedná osoba alebo služba → úkon (napr. čítanie, zmena, odoslanie, rozhodnutie) → frekvencia alebo dávka → možnosť zásahu človeka.')},
    F17:{
      2:record(en?'Estimate each dimension and record the source and uncertainty. Note any limits on volume and frequency and the consequences of exceeding them.'
        :'Pri každom rozmere uveďte odhad, zdroj a neistotu. Zaznamenajte prípadné limity objemu alebo frekvencie a vplyv ich prekročenia.'),
      3:syn+(en?'Relate capacity and continuity requirements to the effects of delay or failure on individuals. Before testing, specify a representative workload, monitoring and recovery arrangements. **REF** GDPR 32(1)(b)–(d).'
        :'Kapacitu a dostupnosť služby posúďte podľa dôsledkov meškania či výpadku pre ľudí. Pred skúškou stanovte bežnú záťaž, spôsob dohľadu a podmienky obnovy. **REF** GDPR 32(1)(b)–(d).')},
    F21:{2:record(en?'Link each phase in 1.2 to the means or assets used and explain the link. Include version or date, settings, dependencies, suppliers, trust boundaries, evidence and owner. Keep the link for F22 and F23.'
      :'Ku každej fáze z 1.2 priraďte použitý prostriedok alebo aktívum a vysvetlite súvislosť. Uveďte verziu alebo dátum, nastavenia, závislosti, dodávateľov, hranice dôvery, dôkazy a vlastníka. Zachovajte väzbu na F22 a F23.')},
    F22:{2:record(en?'Role, account or key holder → records, fields and locations → permitted actions and recipients → approval → how access is restricted and checked → expiry or revocation → evidence.'
      :'Rola, účet alebo držiteľ kľúča → záznamy, polia a miesta → povolené úkony a príjemcovia → schválenie → obmedzenie a kontrola prístupu → ukončenie alebo odobratie → dôkaz.')},
    F23:{2:record(en?'Storage location or copy → contents, person and purpose → access and sharing → retention → correction, deletion and recovery → owner and evidence. Include temporary records and backups.'
      :'Úložisko alebo kópia → obsah, osoba a účel → prístup a zdieľanie → uchovanie → oprava, výmaz a obnova → vlastník a dôkaz. Zahrňte aj dočasné záznamy a zálohy.')},
    F37:{2:record(en?'Design choice or default → purpose and reasons → where and how the limit is enforced → safeguard and test identifiers → status and evidence.'
      :'Voľba návrhu alebo predvolené nastavenie → účel a odôvodnenie → miesto a spôsob vynútenia obmedzenia → označenie opatrenia a skúšky → stav a dôkaz.')},
    F41:{2:record(en?'Purpose → evidence of effectiveness → less intrusive alternative, such as fewer records, local processing or a manual review → comparable results → reasons for selection and uncertainty → T06.'
      :'Účel → dôkaz účinnosti → šetrnejšia alternatíva, napr. menej záznamov, miestne spracúvanie alebo ručné posúdenie → porovnateľnosť výsledkov → odôvodnenie výberu a neistota → T06.')},
    F43:{2:record(en?'Type U scenarios → source and event → data and people → effect → right or freedom → existing limits → uncertainty. Include errors in access, storage and disclosure. Carry these into 4.1.c alongside type N. Distinguish the threat, how it materialises and its source in the five-column register.'
      :'Scenáre typu U → zdroj a udalosť → údaje a osoby → účinok → právo alebo sloboda → existujúce obmedzenia → neistota. Zahrňte chyby pri prístupe, uchovaní a sprístupnení. Preneste do 4.1.c spolu s typom N. V päťstĺpcovom registri rozlíšte hrozbu, spôsob jej realizácie a zdroj rizika.')},
    F50:{2:record(en?'Changes to purpose, people, systems, settings, rights of access, retention, suppliers, countries, incidents or new weaknesses → trigger → owner → scope of retest and review → conditions to resume. Specify periodic review dates and link to ongoing monitoring.'
      :'Zmena účelu, osôb, systémov, nastavení, prístupov, uchovávania, dodávateľov, krajín, incident alebo nová slabina → spúšťač → vlastník → rozsah skúšky a revízie → podmienky obnovy. Určte termíny pravidelných revízií a odkážte na priebežné sledovanie.')}
  };
  if(ai) return fields;
  fields.F21[3]=syn+(en?'Record how transport, storage and access are protected. Distinguish what you verified from supplier statements. Review the origin of components, how changes will be detected and when to restrict use or reassess. **REF** GDPR 32, 35(11).'
    :'Popíšte ochranu pri prenose, uložení a prístupe. Oddeľte vlastné overenie od tvrdení dodávateľa. Preverte pôvod súčastí, spôsob zistenia zmien a podmienky obmedzenia používania alebo revízie. **REF** GDPR 32, 35(11).');
  fields.F50[3]=syn+(en?'Review risks when behaviour, supplier commitments or access change, even if the product name stays the same. Assign an owner to assess whether to restrict or suspend use, repeat checks and revisit F48, G and F57. **REF** GDPR 24(1), 35(11).'
    :'Preverte riziká aj pri zmene fungovania, záväzkov dodávateľa či prístupov bez zmeny názvu produktu. Určte, kto posúdi obmedzenie alebo pozastavenie, zopakuje kontroly a preverí F48, G a F57. **REF** GDPR 24(1), 35(11).');
  return {...fields,
    F02:{
      2:record(en?'Organisation and ID → service and operations → actual role and responsibilities by purpose → country → contract and instructions → sub-processors → evidence.'
        :'Organizácia a ID → služba a operácie → skutočná rola a povinnosti podľa účelu → štát → zmluva a pokyny → ďalší sprostredkovatelia → dôkazy.'),
      3:syn+(en?'Explain roles in [K01](09-firemny-postup-a-prilohy.md#k01). Assess a supplier’s own uses separately. Classify [evidence](09-firemny-postup-a-prilohy.md#dokazy) as observation, settings, contract, supplier or independent information, or unknown. Flag unverified flows. **REF** GDPR 4(7)–(8), 26, 28 · EDPB-ROLES07 §§39–40, 73–82, 150–158.'
        :'Odôvodnite roly v [K01](09-firemny-postup-a-prilohy.md#k01). Vlastné účely dodávateľa posúďte osobitne. Rozlíšte [dôkazy](09-firemny-postup-a-prilohy.md#dokazy) z pozorovania, nastavení, zmluvy, dodávateľských či nezávislých podkladov. Vyznačte neoverené toky. **REF** GDPR 4(7)–(8), 26, 28 · EDPB-ROLES07 ods. 39–40, 73–82, 150–158.')},
    F10:{
      2:record(en?'Identify the stages from preparation, testing and operation to closure. Record exclusions, related assessments and any limitations in supplier assessments.'
        :'Vymedzte fázy prípravy, skúšok, prevádzky a ukončenia. Uveďte výluky, nadväzujúce posúdenia a medzery v posúdeniach dodávateľov.'),
      3:syn+(en?'Specify one operation or justify grouping similar operations with similar high risks. Complete the [variant matrix](09-firemny-postup-a-prilohy.md#varianty) including commonalities, differences, evidence and decisions for each variant. Address substantial differences in an annex or separate DPIA. Cover supplier activities throughout and Articles 2 and 3 under K01. **REF** GDPR 35(1), (7)(a) · WP248 III.A, pp. 7–8.'
        :'Určte jednu operáciu alebo zdôvodnite spojenie podobných operácií s podobnými vysokými rizikami. V [matici variantov](09-firemny-postup-a-prilohy.md#varianty) porovnajte spoločné podmienky, rozdiely, dôkazy a rozhodnutia pre každý variant. Významné odlišnosti posúďte v prílohe alebo samostatnej DPIA. Pokryte činnosti dodávateľov v celom cykle a čl. 2 a 3 podľa K01. **REF** GDPR 35(1), (7)(a) · WP248 III.A, s. 7–8.')},
    F13:{2:record(en?'Group and vulnerability → data including derived information → source → phase → purpose → special category or Article 10 → holder and storage → recipient. Include copies, attachments, records of activity and data about bystanders.'
      :'Skupina a zraniteľnosť → údaj vrátane odvodených informácií → zdroj → fáza → účel → osobitná kategória alebo čl. 10 → držiteľ a úložisko → príjemca. Zahrňte aj kópie, prílohy, prevádzkové záznamy a údaje nezúčastnených osôb.')},
    F14:{2:record(en?'Purpose ID → specific result → operations and data identifiers from 1.1.a → justification for each link → measurable benefit → owner. Distinguish service delivery from auditing, personalisation or any further use.'
      :'ID účelu → konkrétny výsledok → operácie a ID údajov z 1.1.a → odôvodnenie každej väzby → merateľný prínos → vlastník. Rozlíšte poskytnutie služby, audit, personalizáciu a prípadné ďalšie použitia.')},
    F20:{
      2:record(en?'Flow ID → source and destination → specific data → purpose → role and recipient → country and remote access → storage and retention → deletion → evidence. Link each flow to a phase and one or more of the five operation types in F19.'
        :'ID toku → zdroj a cieľ → konkrétne údaje → účel → rola a príjemca → štát a vzdialený prístup → uloženie a uchovanie → výmaz → dôkaz. Ku každému toku priraďte fázu a jeden alebo viac z piatich druhov operácií z F19.'),
      3:syn+(en?'Include records, copies, support, diagnostics, backups and onward disclosures. Record observations, configuration, contracts, supplier or independent reports and unknowns separately in [EVID](09-firemny-postup-a-prilohy.md#dokazy), with dates, scope and limitations. Local checks cannot establish whether a supplier keeps other copies. Reflect uncertainty in F48 and assess Article 28 and Chapter V separately. **REF** GDPR 28(1), (3)(a),(e)–(h), 35(7).'
        :'Zahrňte záznamy, kópie, podporu, diagnostiku, zálohy a ďalšie sprístupňovanie. V [EVID](09-firemny-postup-a-prilohy.md#dokazy) odlíšte pozorovania, nastavenia, zmluvy, správy dodávateľa či nezávislého overovateľa a neznáme skutočnosti. Uveďte dátumy, rozsah a limity. Miestna kontrola nepreukazuje stav kópií u dodávateľa. Neistotu preneste do F48 a osobitne posúďte čl. 28 a kapitolu V. **REF** GDPR 28(1), (3)(a),(e)–(h), 35(7).')},
    F38:{
      2:record(en?'Risk to people → protection objective → safeguard and test IDs → status → result and limits of testing → evidence and owner. Justify the measures in the actual context.'
        :'Riziko pre ľudí → cieľ ochrany → identifikátory opatrenia a skúšky → stav → výsledok a limity skúšky → dôkaz a vlastník. Zdôvodnite výber podľa konkrétnych okolností.'),
      5:syn+(en?'Use the [test protocol](09-firemny-postup-a-prilohy.md#test-protokol). Set recovery limits based on harm to people before testing. Measure time to restore access and any loss of data. Track untested or unclear critical safeguards under G03. **REF** GDPR 32(1)(b)–(d), 35(7).'
        :'Použite [protokol skúšky](09-firemny-postup-a-prilohy.md#test-protokol). Pred skúškou určte limity obnovy podľa možnej ujmy ľuďom. Zmerajte čas obnovenia prístupu a prípadnú stratu údajov. Neoverené alebo nejasné kritické opatrenia zaznamenajte v G03. **REF** GDPR 32(1)(b)–(d), 35(7).')}
  };
}

// Preserve complete source citations for each applicable authority, including
// everything following a citation up to the next linked authority. The full
// original bibliography remains available via the unchanged source links.
const agentReferences=new Set(['CAISI','ICO-CFE']);
const modelReferences=new Set(['AEPD-AI','CNIL-AI','SPE-LLM','EDPS-GAI','ICO-TOOL']);
function references(value,ai) {
  return value.split(/; (?=\[[A-Z0-9-]+\]\(04-register-zdrojov\.md#)/u)
    .filter(part=>{
      const key=part.match(/^\[([A-Z0-9-]+)\]/u)?.[1];
      return !agentReferences.has(key) && (ai || !modelReferences.has(key));
    }).join('; ').replace(/; CAISI\s*§?4\.3\.4–5,\s*(?:s\.|p\.)\s*26\./gu,'.');
}

// Preserve the legal conditions around these scope-specific examples.
function qualify(id,text,en,ai){
  if(['F45','F47','F49'].includes(id))return text.replace(/; CAISI 4\.3\.3,\s*(?:s\.|p\.)\s*25\./u,'.');
  if(id==='F55')return text.replace(/; \[CAISI\]\(04-register-zdrojov\.md#caisi\) §4\.3\.4–5,\s*(?:s\.|p\.)\s*26\./u,'.')
    .replace('remote behaviour or conditions changed even under the same alias','a supplier changed the service or its terms')
    .replace('zmenilo sa vzdialené správanie/podmienky aj pri rovnakom aliasi','dodávateľ zmenil službu alebo podmienky');
  if(id==='F39'){
    const remainder=text.indexOf(en?'Use [K09]':'Podľa [K09]');
    if(remainder>=0) return (en
      ?'**SYN** · Record how to contain further disclosures and confirm with recipients what happened to data already sent. Account for remaining effects and remedies in F48. '
      :'**SYN** · Opíšte, ako obmedzíte ďalšie sprístupňovanie a ako s príjemcami overíte stav už odoslaných údajov. Zvyšné účinky a nápravu zaznamenajte vo F48. ')+
      text.slice(remainder).split('; AEPD-AI')[0]+'.';
  }
  if(ai){
    if(id==='F20')return en?text.replace('Include inference APIs, telemetry, hooks, plug-ins, backups, indexes and tool memory.',
      'Include requests to the model, outputs, service logs, backups and any data retained by the provider.')
      :text.replace('Zahrňte inference API, telemetriu, hook/plugin, zálohu, index a nástrojovú pamäť.',
        'Zahrňte požiadavky na model, výstupy, prevádzkové záznamy, zálohy a údaje ponechané u dodávateľa.');
    return text;
  }
  switch(id){
    case 'F25': return en?text.replace('Mentioning AI or training in service terms is insufficient.','Demonstrate why the processing is necessary even if covered in the service terms.')
      :text.replace('uvedenie AI/tréningu v podmienkach služby nestačí','samotná zmienka o spracúvaní v podmienkach služby nestačí');
    case 'F31': return (en?text.replace('A chatbot alert alone is insufficient as a full notice.','Check that the full notice is accessible.')
      :text.replace('Upozornenie chatbota samo nie je úplným informačným textom.','Overte dostupnosť úplného informačného textu.'))
      .replace(/; ICO-TOOL I50,I64 [^.]+\./u,'.');
    case 'F33': return en?text.replace('Do not have a model invent reasons after the fact.','Check that the reasons can be demonstrated.')
      :text.replace('Nevymýšľajte dodatočne odôvodnenie modelom.','Overte, že dôvody sa dajú doložiť.');
    case 'F34': return en?text.replace('A contract to process on instructions does not authorise the supplier’s own training.','Assess the supplier’s independent purposes separately.')
      :text.replace('Zmluva na pokyn neoprávňuje vlastný tréning.','Vlastné účely dodávateľa posúďte osobitne.');
    default:return text;
  }
}
function generalCard(id,txt,en,ai) {
  if(id==='k09'){
    if(txt.startsWith(en?'Distinguish stopping from rollback':'Stop odlíšte od rollback'))
      return en?'**SYN** · Record any lasting effects of the incident and available remedies. Set recovery limits and a fallback procedure in view of the potential harm to people. Test access, time to recover and loss of data. Verify that restoration does not reinstate erased data or revoked rights. **REF** GDPR 4(12), 32(1)(b)–(d), 33–34.'
        :'**SYN** · Zaznamenajte pretrvávajúce účinky incidentu a možnú nápravu. Podľa ujmy ľuďom určte limity obnovy a náhradný postup. Vyskúšajte prístup, čas obnovy a stratu údajov. Overte, že obnova nevráti vymazané údaje ani odobraté oprávnenia. **REF** GDPR 4(12), 32(1)(b)–(d), 33–34.';
    return en?txt.replace('Stop, queues, remaining effects and remedy','Containment, remaining effects and remedy')
      :txt.replace('Stop/fronty/zvyšné účinky a náprava','Obmedzenie následkov, zvyšné účinky a náprava');
  }
  if(id==='test-protokol'){
    if(txt.startsWith(en?'| Positive and negative controls':'| Pozitívna a negatívna kontrola'))
      return en?'| Positive and negative controls | Confirm a permitted action works and the check produces evidence. In the negative case show that the restriction was actually tested or mark it unverified [COMPLETE] |'
        :'| Pozitívna a negatívna kontrola | Overte, že povolený úkon funguje a vzniká dôkaz. Pri zamietnutí overte skutočné uplatnenie obmedzenia alebo označte výsledok ako neoverený [DOPLNIŤ] |';
    if(txt.startsWith(en?'If an injection':'Ak injection'))
      return en?'**SYN** · Missing logs alone do not prove an action was prevented. If a critical safeguard could not be verified, record the gap in G03 and assess whether to restrict or redesign processing. **REF** GDPR 32(1)(d), 35(7) · EDPB-E 26–31, 36–44.'
        :'**SYN** · Samotná neprítomnosť záznamu nepreukazuje, že sa úkon zablokoval. Neoverené kritické opatrenie uveďte v G03 a preverte obmedzenie alebo zmenu návrhu. **REF** GDPR 32(1)(d), 35(7) · EDPB-E 26–31, 36–44.';
  }
  if(id==='slovnik'){
    if(/^\| (Agent |Harness |Drift |Canary |Fallback |Invariant )/u.test(txt))return null;
    if(!ai && /^\| (Model |Tool |Nástroj )/u.test(txt))return null;
    if(txt.startsWith('**REF'))return en?'**REF** · SYN. For legal roles see GDPR 4(7)–(8), 26, 28.'
      :'**REF** · SYN. Právne roly posúďte podľa GDPR 4(7)–(8), 26, 28.';
  }
  if(id==='postup' && txt.startsWith('8. ')) return en
    ? '8. Keep the assessment current | Record the owner, review date and triggers, evidence, retests and criteria to resume under F50. | Reassess changes to purposes, countries, recipients, permissions or services.'
    : '8. Udržiavať platnosť | Zaznamenajte vlastníka, termín a spúšťače revízie, podklady, nové skúšky a podmienky obnovenia podľa F50. | Znovu posúďte zmenu účelu, krajiny, príjemcu, oprávnenia či služby.';
  if(ai)return txt;
  switch(id){
    case 'postup': return txt.startsWith('2. ') ? (en
      ? '2. Map the processing chain | Use F13–F24 to record flows, recipients, storage, retention, access and the limits of available supplier information. | Identify unknown flows separately from confirmed settings.'
      : '2. Zmapovať celý postup | Vo F13–F24 uveďte toky, príjemcov, uloženie, uchovávanie, prístupy a hranice informácií od dodávateľa. | Odlíšte neznáme toky od overených nastavení.') : txt;
    case 'evid-register':return en?txt.replace('memory, retention and flows','storage, retention and flows')
      :txt.replace('pamäť/retencia/toky','uloženie/uchovávanie/toky');
    case 'dokazy':
      if(txt.startsWith(en?'A client-side trace':'Klientský trace'))return en
        ?'**SYN** · Assess copies, further uses, support access and onward transfers at suppliers. Record the scope of your checks, the evidence available and what remains uncertain. **REF** GDPR 28(1), (3)(a),(e)–(h), 35(7).'
        :'**SYN** · Preverte kópie, ďalšie použitia, prístup podpory a následné prenosy u dodávateľov. Uveďte rozsah kontroly, dostupné dôkazy aj zostávajúcu neistotu. **REF** GDPR 28(1), (3)(a),(e)–(h), 35(7).';
      return en?txt.replace('Flow or claim, e.g. inference, telemetry, support, training or backup','Flow or claim, e.g. storage, support or backup')
        :txt.replace('Tok/tvrdenie, napr. inference/telemetria/podpora/tréning/záloha','Tok alebo tvrdenie, napr. uloženie, podpora alebo záloha');
    case 'varianty':return en?txt.replace('Sharing a product or model is insufficient.','Check similarity even where the same product is used.').replace('Tools, memory and configuration','Means, storage and settings')
      :txt.replace('rovnaký výrobok/model nepostačuje','podobnosť preverte aj pri rovnakom výrobku').replace('Nástroje/pamäť/konfigurácia','Prostriedky, úložiská a nastavenia');
    case 'k01':return en?txt.replace('Marketing names, software autonomy and APIs do not determine roles. Assess the supplier’s own training, analytics and logging separately on the facts.','Examine the reality of any separate uses by the supplier, such as analytics and record keeping.')
      :txt.replace('Marketingový názov, autonómia softvéru alebo API neurčujú rolu. Vlastný tréning/analytiku/logovanie dodávateľa','Vlastné použitie údajov dodávateľom, napríklad na analýzu alebo evidenciu,');
    case 'k02':return en?txt.replace('differences in tools, memory and recipients','differences in means, storage and recipients')
      :txt.replace('rozdiely nástrojov/pamäte/príjemcov','rozdiely v prostriedkoch, uchovávaní a príjemcoch');
    case 'k03':return en?txt.replace('A contractual mention of AI or training is insufficient.','Check necessity even where the contract mentions processing.')
      :txt.replace('zmluvná zmienka o AI/tréningu nestačí','samotná zmienka o spracúvaní v zmluve nestačí');
    case 'k04':return en?txt.replace('A chatbot alert cannot replace the full notice.','Make the full notice accessible.').replace('Do not have a model invent reasons after the fact.','Give documented reasons.')
      :txt.replace('Upozornenie chatbota nie je náhradou celého informačného textu.','Zabezpečte dostupnosť úplného informačného textu.').replace('K06/T05, nie dodatočne vymyslené odôvodnenie modelom.','K06/T05 a preukázateľné dôvody.');
    case 'info-01':return (en?txt.replace('purpose, memory, recipients','purpose, retention, recipients')
      :txt.replace('účel/pamäť/príjemcov','účel/uchovávanie/príjemcov')).replace(/; ICO-TOOL I50,I64 [^.]+\./u,'.');
    case 'k05':return en?txt.replace('actual stores and paths through models and tools','actual storage locations and recipients')
      .replace('Neither a filter nor a negative black-box test proves erasure from model weights.','Check erasure at the relevant storage locations, including copies.')
      :txt.replace('skutočné úložiská/modelové/nástrojové cesty','skutočné úložiská a príjemcovia')
        .replace('Filter alebo negatívny blackbox test nedokazuje výmaz z váh.','Overte výmaz v príslušných úložiskách vrátane kópií.');
    case 'k06':return en?txt.replace('Do not have a model fabricate reasons retrospectively.','Document the reasons actually used.').replace(' or the model’s internal reasoning','')
      :txt.replace('Nevytvárať dodatočné fiktívne odôvodnenie modelom.','Doložiť skutočné dôvody.').replace(' alebo interné uvažovanie modelu','');
    case 'rizikova-karta':return (en?txt.replace('Record evidence status separately for R24-A retrieval and R24-B weights, even within a single record.','Assess the evidence for each case separately.')
      :txt.replace('R24-A retrieval a R24-B váhy majú oddelené dôkazové stavy, aj keď sú na jednej karte.','Posúďte podklady pre každú vetvu osobitne.')).replace(/; CAISI 4\.3\.4–5,\s*(?:s\.|p\.)\s*26\./u,'.');
    default:return txt;
  }
}

const cache=new WeakMap();
function prepare(s,en,ai){
  const locale=en?1:0;
  const blocks=fieldBlocks(en,ai);
  const title=f=>neutralTitles[f.id]?.[locale]??f.title;
  const questions=ai?aiQuestions:neutralQuestions;
  const optionMap=ai?sharedOptions:{...sharedOptions,...neutralOptions};
  const fields=s.fields.map(f=>{
    const question=(commonQuestions[f.id]??questions[f.id])?.[locale]??f.question;
    const refs=f.refs.map(row=>references(row,ai));
    const markdown=f.markdown.split('\n\n').map((para,i)=>{
      if(i===0)return '**'+f.id+' — '+title(f)+' (SYN)**';
      if(i===1)return question;
      const ref=f.refs.indexOf(para);
      if(ref>=0)return refs[ref];
      return blocks[f.id]?.[i]??qualify(f.id,para,en,ai);
    }).join('\n\n');
    const options=f.options.flatMap(o=>{
      const label=optionMap[o.id];
      return label===null?[]:[{...o,label:label?.[locale]??o.label,universal:true}];
    });
    return {...f,universal:true,title:title(f),question,markdown,refs,options};
  });
  const sheets=w=>{
    const adapt=text=>generalCard(w.id,text,en,ai);
    const markdown=w.markdown.split('\n').map(line=>{
      // These two process rows are also individual worksheet prompts.
      if(w.id==='postup' && /^\| [28]\. /u.test(line))
        return '| '+adapt(line.slice(2,-2))+' |';
      return adapt(line);
    }).filter(line=>line!==null).join('\n');
    if(!w.prompts)return {...w,markdown};
    const prompts=w.prompts.map(item=>({...item,label:adapt(item.label)}));
    const tables=w.tables.map(item=>({...item,headers:item.headers.map(adapt)}));
    return {...w,markdown,prompts,tables};
  };
  const preamble=(en?'# Data protection impact assessment':'# Posúdenie vplyvu na ochranu osobných údajov')+
    s.preamble.slice(s.preamble.indexOf('\n')).replace(en?'Our questions on agents':'naše agentické otázky',
      en?'Our questions adapted to this processing':'naše otázky upravené podľa rozsahu spracúvania');
  return {fields,preamble,worksheets:s.worksheets.map(sheets),sections09:s.sections09.map(sheets)};
}

export function scopedFields(p,s,lang){
  const scope=mode(p);
  if(scope==='legacy'||scope==='agent')return s;
  const ai=scope==='ai', en=lang==='en';
  // Cache only static editorial text, never answers or profile data.
  if(!cache.has(s))cache.set(s,new Map());
  const editions=cache.get(s), key=(ai?'ai':'core')+(en?'en':'sk');
  if(!editions.has(key))editions.set(key,prepare(s,en,ai));
  const view=editions.get(key);
  const fields=view.fields.map((f,i)=>{
    const original=s.fields[i];
    if(f.options.length===original.options.length)return f;
    // Keep an earlier out-of-scope selection visible until the user removes
    // it. This also keeps its original meaning and ID in the audit export.
    const retained=original.options.filter(o=>p.fields?.[f.id]?.choices?.includes(o.id) &&
      !f.options.some(x=>x.id===o.id));
    if(!retained.length)return f;
    const label=en?'Earlier scope, review — ':'Skorší rozsah, skontrolujte — ';
    return {...f,options:[...f.options,...retained.map(o=>({...o,label:label+o.label,universal:true}))]};
  });
  return {...s,...view,fields};
}
