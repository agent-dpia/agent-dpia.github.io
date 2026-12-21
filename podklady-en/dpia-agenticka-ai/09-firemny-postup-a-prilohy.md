# Organisational procedure, decision worksheets and annexes

> **SYN — GDPR only.** This annex forms part of the DPIA where referenced by document 01. Complete the relevant worksheets here or give a precise reference to equivalent content in a controlled internal policy. For each item, identify the operation, version, owner, evidence and status. We propose this procedure. The GDPR does not prescribe these names, tables, tests or numerical scales. Apply the legal conditions according to the actual circumstances.

<a id="postup"></a>

## From design to decision

| Step | Who is responsible and what the DPIA must record | Condition for the next step — SYN |
| --- | --- | --- |
| 1. Identify the operation and phase | Purpose owner — F01–F12, K01/K02, variant matrix, EVID register and decision-maker. | Distinguish preparation using synthetic data, tests or pilots using personal data and production. Justify scope and screening. |
| 2. Map data and the entire chain | Process, architecture and supplier teams — F13–F24, flows, recipients, memory, retention, tools, configuration and limits of visibility into supplier operations. | Identify unknown flows. Distinguish provider settings from direct measurement of internal flows. |
| 3. Resolve legal and information requirements | Designated legal specialist — F25–F36 and K03–K08. Rights and information owners — K04/K05, INFO-01. | For each relevant condition provide a supported conclusion or identify a gap. A score cannot offset a legal gap. |
| 4. Check whether the design is necessary | Purpose owner — F40–F42, alternatives and proportionality. Any designated DPO advises and monitors throughout. | Assess harm arising from correct operation alongside errors and attacks. |
| 5. Assess and address risks | Risk owners — F43–F48 using the method adopted in F44. One record per local scenario, precise baseline and critical safeguards identified. | Keep planned, implemented and validated states distinct. Missing evidence does not reduce likelihood. |
| 6. Document effectiveness and responses | Safeguard owners and verifiers — F30/F37–F39/F45/F47/F49, selected T protocols and EVID. F51–F54 for advice, views and responses. | Exercise critical cases with functioning checks or limit the design so they are unnecessary. Justify changes on legal and risk grounds. |
| 7. Decide for a specific phase | Authorised decision-maker for the controller — F55–F57, all applicable G checks, any Article 36 procedure and closure of pre-start conditions. | Apply the decision rule below. The controller remains accountable if the DPO signs. |
| 8. Keep the assessment current | Operations or change owner — F50, currency of evidence, retests, review date and triggers, conditions for resumption. | Reconsider previous conclusions for a new purpose, country, recipient, permission or drift in remote behaviour. |

**REF (LAW/GUIDE/SYN):** GDPR 24,25,32,35–36,38–39; WP248 III.C–E, pp. 13–19 and Annex 2, p. 22. The division of work is SYN and leaves the controller’s statutory accountability unchanged.

<a id="rozhodnutie"></a>

## Common statuses and decision worksheet

For each of G01–G06, record applicability **yes/no/uncertain**, outcome **clear/blocked/unsubstantiated**, exact operation, phase, variant, configuration, legal or factual grounds, current EVID, owner, date and closure condition. “No” or N/A requires factual and legal reasons. A missing document, outdated legal source or unavailable evidence cannot justify N/A. Keep unresolved legal questions open. Uncertainty alone implies neither low nor high risk. Identify which material conclusion lacks support and what that means for this phase.

This method treats a **critical safeguard** as one without which lawfulness, necessary protection of people or a material assumption underlying risk acceptance cannot be justified. Determine and explain criticality for the specific phase in F45/F47/F49. A critical test with a missing, unperformed, inconclusive, unobservable or outdated result cannot pass. The DPO gives independent advice within their remit. The controller is responsible for the decision.

| G-ID | Applicability and reasons | Outcome | Operation, phase, variant and configuration | EVID and validity | Owner and verifier | Closure condition and date |
| --- | --- | --- | --- | --- | --- | --- |
| G01 lawfulness | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| G02 necessity and proportionality | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| G03 necessary safeguards and evidence | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| G04 high residual risk and Article 36 | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| G05 completeness and involvement | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| G06 validity of scope | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

| F55/F57 decision — SYN | What it permits and what to record |
| --- | --- |
| Analysis complete | Confirms completion of the specified analysis. Record findings on risks and legal conditions and the decision separately. No automatic authorisation to start. |
| Conditional decision without permission to start | “Proceed only after verifying conditions” identifies conditions, owners, deadlines and verifier. Do not start that phase with personal data. Preparation using only synthetic data has its own permitted scope. |
| Proceed — specific phase authorised | Only if no applicable condition is blocked or unsubstantiated. In F57 specify phase, configuration, variants, current evidence, closure of critical conditions, authorised person, start date, limits and review triggers. |
| Redesign or abandon | Record obstacle, affected scope and any redesign. If G01 legal conditions are unmet, internal risk acceptance cannot authorise the start. |
| Article 36 procedure | If high risk cannot be sufficiently mitigated and the organisation intends to proceed, follow F56/G04 before processing. Ordinary consultation confers no general authorisation. Document separately any Article 36(5) authorisation required by applicable law. |

Leave the relevant DPIA open if G05 mandatory content is missing. An internal exception or lower matrix category cannot resolve G04. Base any conclusion on high residual risk on harm, severity, likelihood, vulnerability, extent, duration, uncertainties and effectiveness of necessary safeguards. Material uncertainty about lawfulness or necessary mitigation keeps the affected phase on hold under G01/G03. Supply evidence or redesign. **REF:** GDPR 24,35(2),(7),(9),36,38–39; WP248 pp. 14–15,18–19. The form and statuses are SYN.

<a id="evid-register"></a>

## Single register of evidence and annexes

Use the F08 register as the sole index of evidence for this DPIA. Evidence can sit in a specific DPIA section or a controlled annex. A separate document for every row is unnecessary. Carry missing, inadequate or outdated critical evidence into the G checks and decision. A general supplier certificate cannot substantiate all claims about a specific service.

| EVID-ID and content | Location, section or controlled annex and version | Operation, phase, configuration and variant | Owner and verifier | Date, validity and invalidation trigger | Status and gap | F/R/C/T/G |
| --- | --- | --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | requested/available but unverified/verified/inadequate/outdated or justified N/A | [COMPLETE] |

| Inventory of content where applicable | Link |
| --- | --- |
| Boundaries, roles, RoPA, scope, screening, configuration, manifest and variants | F01–F10/F21; K01/K02 |
| Data, purposes, recipients, lifecycle, memory, retention and flows | F13–F23/F28 |
| Legal bases, LIA, Articles 9/10/22, national and sector conditions | F09/F25–F27/F33/F36; K03/K06 |
| Instructions, contracts, sub-processors and transfer analysis | F02/F34/F35; K07/K08 |
| Notices, INFO-01, all applicable rights, consent and withdrawal | F31/F32/F36; K04/K05/T03/T26 |
| Alternatives, effectiveness, necessity and proportionality | F40–F42 |
| Approved method, all local N/U scenarios, baseline and residual conclusions | F44–F48, one set of risk records |
| Safeguard status and criticality, protocols, limits, results and untested cases | F30/F37/F38/F45/F47/F49, selected C/T |
| Advice of DPO or similar function, responses, people’s views and appropriateness of consultation | F51–F54 |
| Action plan, incident response, recovery and monitoring procedures | F39/F49/F50; K09 |
| G01–G06, any Article 36 procedure, decision and closure before starting | F55–F57 |

<a id="dokazy"></a>

**Evidence classes — SYN.** For each supplier claim and significant flow, record one or more classes. **P** directly observed or measured in your own layer, **N** technically configured for the specified service, account or feature, **Z** confirmed by contract, **D** supported by specific supplier information or a report, **I** supported by a relevant independent report or audit, **?** unverifiable or unknown. The classes do not automatically rank reliability. Specify author, date, coverage, limitation and relevance to the specific configuration. “Verified” applies to the particular claim within the stated scope. It cannot automatically confirm the provider’s entire internal lifecycle.

| Flow or claim, e.g. inference, telemetry, support, training or backup | Class and EVID | Exact evidence coverage | What remains unseen or untested | Uncertainty and effect on F48/G | Next step owner |
| --- | --- | --- | --- | --- | --- |
| [COMPLETE — include features, fallback paths, further recipients and remote access countries] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

A client-side trace alone cannot prove the absence of internal copies, training, remote access or onward transfers. The organisation need not have unlimited access to all the provider’s internal systems. Select proportionate information, contracts and evidence, then assess remaining uncertainty. There is no universal external audit requirement here. **REF:** GDPR 28(1),(3)(a),(e)–(h),35(7); AEPD-AI IV.C, pp. 26–27 and V.E, p. 39; CAISI 3.6.2, pp. 17–18 and 4.2.6, p. 24.

<a id="varianty"></a>

## One operation or a justified group of variants

A single DPIA may assess similar operations presenting similar high risks. Sharing a product or model is insufficient. Record common facts and differences, applicability of safeguards and evidence and a specific decision for each variant. Listing a country or recipient does not constitute a legal assessment. For material differences, supplement the assessment or prepare a separate DPIA and justify its scope. **REF:** GDPR 35(1); WP248 III.A, pp. 7–8. The table is SYN.

| Variant ID, controller and unit | Purpose, people and data | Countries and recipients | Tools, memory and configuration | Shared evidence | Differing legal or risk conditions and reasons for similarity | Owner | G, decision and phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

<a id="k01"></a>

## K01 Scope, legal roles and accountability

**SYN for F01/F02/F10.** For the operation [ID/version/phase/variant COMPLETE], identify personal data and automation or filing systems under Article 2, including any specific exclusion relied upon. Identify Article 3(1), 3(2)(a)/(b) or 3(3), the establishment and link to its activities or relevant people and activity in the Union. Record facts, legal source and EVID [COMPLETE]. Registered office, citizenship or server location alone cannot determine scope. For Article 3(2), document Article 27 compliance with a written mandate, contact details and appropriate Member State or show exactly how Article 27(2) applies. Article 27(2)(a) requires all three conditions together — occasional processing, no large-scale processing of Article 9(1) or 10 data and risk unlikely given nature, context, scope and purposes. Assess Article 27(2)(b) separately for public authorities or bodies. This duty is not universal and does not transfer accountability.

For each purpose and operation, identify who actually decides the purpose, data, people, recipients and duration and which technical details the supplier merely implements. Marketing names, software autonomy and APIs do not determine roles. Assess the supplier’s own training, analytics and logging separately on the facts. Consider independent or joint controllership or genuine processing on instructions. Document lawfulness of both disclosure and subsequent use. A processor contract alone cannot authorise an independent purpose. For Article 26, document the arrangement on respective responsibilities, particularly information and rights, and make its essence available to data subjects. They may exercise their rights against each joint controller regardless of the contact point.

| Operation and purpose | Actual decision-making | Role and reasons | Article 26/28 or independent controller | Source, date and EVID | Conclusion, gap, G01 and owner |
| --- | --- | --- | --- | --- | --- |
| [COMPLETE — address supplier’s own purposes separately] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**REF:** GDPR 2–3,4(7)–(8),26–28; [EDPB-ROLES07](04-register-zdrojov.md#edpb-roles07) paras. 39–40,73–82,150–158; [EDPB-TRANSFER05](04-register-zdrojov.md#edpb-transfer05) section 2, pp. 7–8. A designated DPO advises and monitors. A similar advisory title does not confer DPO status.

<a id="k02"></a>

## K02 Screening and use of an earlier DPIA

**SYN for F09/F10.** Reach separate conclusions on the Article 35(1) general rule, relevant cases under 35(3)(a)–(c), the exact current 35(4)/(5) list, Article 35(10) and the nine WP248 criteria. For each, answer yes, no or uncertain and record reasons, source, version, date and EVID [COMPLETE]. Two criteria usually indicate a need for a DPIA and one may suffice. There is no statutory numerical threshold. A “no” for Article 22(1) alone cannot settle Article 35(3)(a), which does not require exclusive automation. A low projected residual score cannot replace screening.

For Article 35(10), demonstrate all the requirements together. Document Article 6(1)(c) or (e), applicable law regulating the specific operations, a DPIA as part of a general assessment when adopting that basis, its document, scope and coverage of the current deployment and the absence of a national requirement for a separate DPIA before processing. A legal obligation alone is insufficient. For Article 35(5), check the list’s scope, conditions and currency. For an earlier, joint or supplier DPIA, document similar operations and high risks, differences in tools, memory and recipients and relevance of evidence to your own operation. Use the variant matrix. Keep any decision that no DPIA is needed and the reasons. Revisit it when risk changes.

**Record** — country, sector and competent authority [COMPLETE]. All checks and evidence [COMPLETE]. Outcome (mandatory/voluntary/unnecessary/unsubstantiated) [COMPLETE]. Designated DPO’s advice [COMPLETE]. Owner, date and review trigger [COMPLETE]. **REF:** GDPR 35(1),(3)–(6),(10)–(11); WP248 III.A, pp. 7–8; III.B–C, pp. 8–14.

<a id="k03"></a>

## K03 Lawfulness, consent, special categories and further purposes

**SYN for F15/F25–F27/F36.** Record the Article 6(1) basis and all its conditions for each purpose and phase including testing, logging and supplier use. For Article 6(1)(b), demonstrate objective necessity for a specific contract with the data subject or pre-contractual steps at their request. A contractual mention of AI or training is insufficient. For (c) or (e), specify the legal basis and Article 6(3) conditions. For (f), document the specific interest, necessity and balancing under F26, including the restriction for public authorities performing their tasks. A user instruction does not automatically provide a legal basis for the entire chain.

For consent, document a freely given, specific, informed and unambiguous indication of wishes, evidence under Article 7(1), distinguishability under 7(2), information and equally easy withdrawal under 7(3), conditionality under 7(4), and actual consequences of refusal or withdrawal. For children, check Article 8 applicability and the national age threshold. Article 8 applicability depends on the basis and service type. Use T03-CONSENT to test withdrawal. A technical record of consent cannot prove legal validity.

For Article 9, in addition to Article 6, specify the Article 9(2) exception, required legal conditions, safeguards and, where applicable, Article 9(3)/(4). Data found online or inferred are not automatically manifestly made public by the data subject under Article 9(2)(e). For Article 10 distinguish control by official authority from specific legal authorisation with appropriate safeguards. Consent alone cannot satisfy Article 10. Apply the same checks to personal data used for fairness testing. This creates no universal need to collect special categories for that purpose. For Article 22 check Article 22(4) separately.

For a further purpose, document Article 6(4) applicability and the specific factors — links between purposes, collection context and relationship, nature of data especially under Articles 9/10, possible consequences and appropriate safeguards. Neither a new technical benefit nor another general basis automatically proves compatibility. Record notice before further processing under Article 13(3)/14(4) separately in K04. Assess national and sector conditions, including Articles 8, 9(4), 10, 23, 35(4)/(5), 36(5) and 88/89, for the actual country and purpose. Give exact sources and dates or justify N/A.

| Purpose, operation and phase | Article 6 basis and reasons | Consent, Articles 9/10, new purpose and all conditions | Exact law, source, date and EVID | Result, gap, G01 and owner |
| --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE or give reasons for N/A] | [COMPLETE] | [COMPLETE] |

**REF:** GDPR 4(11),5(1)(b),6(1)–(4),7–10,13(3),14(4),22(4); GDPR-CONS print/PDF 6–11,14,16,21. The legal specialist and controller determine whether conditions are met. Tests cannot replace their assessment.

<a id="k04"></a>

## K04 Information according to how data are collected

**SYN for F31.** For each group including third parties, record direct collection under Article 13 or indirect collection under Article 14, categories of data and inferences, text, version, channel, language and how you demonstrate accessibility and clarity under Article 12. A chatbot alert cannot replace the full notice.

| Content under Articles 13(1)–(2) and 14(1)–(2), where applicable | Location in the actual notice or reasons for N/A |
| --- | --- |
| Controller identity and contact details, representative and DPO where applicable | [COMPLETE] |
| Purposes, legal bases and specific legitimate interests under Article 6(1)(f) | [COMPLETE] |
| Recipients or categories, transfers, adequacy or safeguards and how to obtain a copy | [COMPLETE] |
| Retention periods or criteria, applicable rights and withdrawal of consent | [COMPLETE] |
| Complaint to a supervisory authority | [COMPLETE] |
| Relevant automated decision-making, including significance and envisaged consequences, K06 | [COMPLETE] |
| For Article 13, statutory or contractual requirement to provide data, obligation and consequences of withholding them | [COMPLETE] |
| For Article 14, data categories and source including publicly accessible sources | [COMPLETE] |

Under Article 13 inform people when collecting data. Under Article 14 do so within a reasonable period of at most one month and, as applicable, no later than first communication or disclosure under Article 14(3). Explain a new purpose before further processing under Article 13(3)/14(4). Assess each Article 13(4) or 14(5) exception specifically. For Article 14(5)(b), document the conditions and appropriate alternative measures including making information publicly available. Neither large numbers nor public sources confer an automatic exception. For relevant Article 22 explanations, use K06/T05. Do not have a model invent reasons after the fact.

**Record** — group and variant [COMPLETE]. Text, version, channel, timing and evidence [COMPLETE]. Coverage of all applicable Article 13/14 points [COMPLETE]. Exception, conditions, alternative measures and legal basis [COMPLETE or give reasons for N/A]. Owner, gap, G01/G05 [COMPLETE]. **REF:** GDPR 12–15, especially 13(1)–(4),14(1)–(5); CJEU-C203 paras. 58–66,69–76 and operative part only within the relevant decision-making scope.

<a id="info-01"></a>

### INFO-01 Information and comprehension protocol

**SYN, carried out through T26.** Choose proportionate evidence of clarity, such as expert review of the text, contextual simulation or testing with a suitable group of users as needed. Record scope and reasons [COMPLETE]. This creates no universal legal duty to conduct a particular user study. Record the legal content checklist, actual availability and timeliness separately from any comprehension score.

| Protocol field | Details before or after testing |
| --- | --- |
| Group, people, language, needs, direct or indirect collection | [COMPLETE] |
| Text and version, channel and statutory timing under K04, expected and observed delivery | [COMPLETE] |
| Questions and tasks — find the notice, understand purpose, memory, recipients, consequence and rights and locate the request channel | [COMPLETE with specific cases] |
| Verification method, assumptions, sample, numbers and limitations | [COMPLETE] |
| Criterion before testing, measured indicators and reasons for suitability | [COMPLETE] |
| Actual results by case, misunderstandings, failures and untested items | [COMPLETE — no pre-filled PASS] |
| For R07, refusal, exit, repeated refusal, next session and access to a person or alternative where needed | [COMPLETE or give reasons for N/A, record the effect in F40/F42] |
| EVID, limits, owner, verifier, remediation, retest and G | [COMPLETE] |

**REF:** GDPR 7(3),12–14,21(4),25,35(7); EDPB-E 28,32–34; ICO-TOOL I50,I64 and SPE-LLM 95 for supplementary inspiration only. Specific questions and criteria are SYN.

<a id="k05"></a>

## K05 Conditions and practical exercise of rights

**SYN for F32/F36 and T03.** For each row, provide the internal procedure and version or complete this matrix. Condition and conclusion → owner and deadline → supplier assistance → actual stores and paths through models and tools → legal grounds for restriction → evidence. A supplier’s contractual or technical inability alone cannot create a legal exception. Under Article 23 identify the specific legislative measure and its conditions. Internal policy or a security interest alone is insufficient.

| Rules | Decision conditions to resolve in practice |
| --- | --- |
| 11/12 — identification and handling | Where the purposes do not require identification, avoid obtaining additional identifying data solely for GDPR compliance. In Article 11(1) cases where inability to identify is demonstrated, Articles 15–20 do not apply unless the person supplies additional information enabling identification. Inform them under Article 11(2) where possible. This creates no blanket exemption from all obligations. Respect Article 12(2). Justify any additional information under Article 12(6) by reasonable doubts and necessity. Under Article 12(3), report action taken without undue delay and within one month at the latest. Extend by at most two further months only under the statutory conditions and notify within the first month. Under Article 12(4), explain inaction, reasons, complaint and remedy options without delay and within one month. Information and actions are generally free. For manifestly unfounded or excessive requests only under Article 12(5), a reasonable fee based on administrative costs or refusal may be possible. The controller bears the burden of proof. The one-month deadline does not permit waiting where action is required without undue delay. |
| 15 — access | Confirmation, specific personal data including relevant profiles and inferences, information under 15(1)–(2), copy and format under 15(3), balancing others’ rights under 15(4) and grounds for each restriction. Include K06 and CJEU-C203 for relevant decisions. |
| 16/17 — rectification and erasure | Correct inaccurate data and complete incomplete data in light of the purpose. Specify the ground under 17(1), application of 17(2) where relevant and any specific exception under 17(3). Inability to use a particular technique creates no legal exception. Neither a filter nor a negative black-box test proves erasure from model weights. |
| 18/19 — restriction and recipients | Identify the Article 18(1) ground — contested accuracy during verification, unlawful processing where restriction is chosen over erasure, the person’s need for legal claims after the controller’s need ends, or an Article 21(1) objection pending verification of overriding grounds. Apart from storage, allow processing only with consent or for legal claims, protection of another’s rights or important public interest under 18(2). Inform before lifting restrictions under 18(3). Notify recipients under Article 19 or show impossibility or disproportionate effort. Identify recipients to the person on request. |
| 20 — portability | Automated processing based on consent or contract, data the person provided, structured, commonly used and machine-readable format and direct transmission where requested and technically feasible. Do not assume all derived inferences are covered. Assess Articles 15 and 17 separately. Article 20 excludes processing necessary for a public task or exercise of official authority. Exercise must not adversely affect others’ rights and freedoms under 20(3)–(4). |
| 21 — objection | Distinguish Article 21(1) objections concerning 6(1)(e)/(f), based on the person’s particular situation. Stop processing unless the controller demonstrates compelling legitimate grounds overriding that person’s interests, rights and freedoms or grounds related to legal claims. Consider 18(1)(d). For direct marketing under 21(2)–(3), stop processing for that purpose upon objection. For research or statistics under 21(6) and 89(1), consider the particular situation and the exception for necessity for a public interest task. For information society services consider 21(5). Draw attention to the right expressly, clearly and separately by the first communication under 21(4). |
| 7(3) — withdrawal of consent | Make withdrawal as easy as giving consent. Inform people beforehand and ensure withdrawal takes effect across relevant sessions, tasks and recipients. Assess lawfulness before withdrawal separately. Any permissible continuation under a different regime requires its own legal finding. |
| 22 | Separate K06, safeguards and T05. Keep distinct from objection or restriction. |

| Right or T03 case | Applicability and factual and legal grounds | Channel, identification, owner and deadline | Specific steps, stores, supplier and recipients | Condition, exception and notice | Predefined criterion, actual effect, EVID, gap and G |
| --- | --- | --- | --- | --- | --- |
| 11/12 IDENT | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 15 ACCESS | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 16 RECT | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 17 ERASE | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 18/19 RESTRICT/RECIP | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 20 PORT | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 21(1) OBJECT | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 21(2)–(3) MARKETING | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |
| 7(3) CONSENT | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**REF:** GDPR 7(3),11–12,15–23,28(3)(e); GDPR-CONS print/PDF 12–22,25. Tests and table are SYN. The legal conditions derive from legislation. An omitted necessary case affects G01/G03/G05 and cannot pass automatically.

<a id="k06"></a>

## K06 Article 22, safeguards and explanation of a specific outcome

**SYN for F19/F31/F33/T05.** For each decision point, describe the legal or similarly significant effect and the full automation chain. To support a claim of meaningful human involvement, show the inputs, competence, time and authority to change the result before it takes effect. A click or security confirmation of the action’s content is insufficient. Use test T05-A as supporting evidence. The legal definition applies independently.

| Decision check | Required local record |
| --- | --- |
| Elements of 22(1) | Decision, effects, automation throughout the workflow, meaningful human review. Yes, no or uncertain and EVID. Give specific reasons for “no”. Assess F09/35(3)(a) separately. |
| If 22(1) applies, check 22(2) | The general prohibition is lifted only if an exception is met. These are (a) necessity for entering into or performing a contract between the person and controller, (b) specific authorisation by Union or Member State law with appropriate safeguards, or (c) explicit consent. Record the selected exception, law, all conditions and evidence. Article 6(1)(f) alone is no exception. Do not wait for an objection. |
| Safeguards under 22(3) | For (a)/(c), ensure at least the rights to obtain human intervention by the controller, express a point of view and contest the decision. Record channel, authorised person, process, reasonable timeframe, information to the person and T05-B. For (b), apply safeguards in the relevant law. Subsequent intervention does not alter the original decision’s solely automated nature. |
| Special categories under 22(4) | Where a decision relies on Article 9(1) data, demonstrate 9(2)(a) or (g) and suitable measures under 22(4). Another 9(2) exception, e.g. (h), alone is insufficient. Article 6 and other conditions still apply. |
| Information and explanation | Where applicable under 13(2)(f)/14(2)(g)/15(1)(h), explain clearly the procedure actually used, data and their influence on the specific outcome, significance and envisaged consequences. Record available supplier evidence, example explanation and T05-C. Do not have a model fabricate reasons retrospectively. |
| Protected information | Trade secrets or other people’s data cannot justify blanket refusal. In a relevant dispute, make protected information available to the competent authority or court to balance rights. Do not infer a duty to release the complete algorithm or the model’s internal reasoning. |

**For each check** record condition, conclusion, EVID, gap, owner and deadline [COMPLETE]. If the required exception or safeguards are missing, apply G01 and redesign or do not start. Uncertainty about Article 22 cannot justify N/A. Positive tests cannot replace missing conditions under 22(2)/(4). **REF:** GDPR 22,13(2)(f),14(2)(g),15(1)(h),35(3)(a); [WP251](04-register-zdrojov.md#wp251) ch. IV, pp. 19–21,25–26; [CJEU C-203/22](04-register-zdrojov.md#cjeu-c203), paras. 58–66,69–76 and operative part. The duty to explain applies within the specific legal scope of the decision.

<a id="k07"></a>

## K07 Contract and sub-processing chain checks

**SYN for F02/F34/T01.** For processor and operation [COMPLETE], document sufficient guarantees under 28(1), the binding written contract or other legal act under 28(9), subject matter, duration, nature, purpose, types of data, categories of people and controller’s rights and obligations. For each item give the specific clause and version and show consistency with actual practice. A contract title alone is insufficient.

| Article 28 | Content to check | Clause, EVID, gap and owner |
| --- | --- | --- |
| 3(a) | Process only on documented instructions from the controller, including for transfers to third countries or international organisations. Depart only where Union or Member State law binding the processor requires it. The processor must inform the controller of the legal requirement before processing unless that law prohibits notice on important grounds of public interest. | [COMPLETE] |
| 3(b)/(c) | Confidentiality of authorised persons and all measures required by Article 32. | [COMPLETE] |
| 2/3(d)/4 | Prior specific or general written authorisation of sub-processors. Under general authorisation, advance notice of additions or replacements and an opportunity to object. Equivalent obligations and guarantees for the sub-processor. The initial processor remains fully liable to the controller for the sub-processor’s performance. | [COMPLETE] |
| 3(e) | Assist with rights requests through appropriate measures, considering the nature of processing. | [COMPLETE] |
| 3(f) | Assist with Articles 32–36 in light of the nature of processing and available information. | [COMPLETE] |
| 3(g) | Return or erase data at the controller’s choice and delete existing copies after termination unless Union or Member State law requires storage. | [COMPLETE] |
| 3(h) and last sentence of 3 | Provide necessary information, allow and contribute to audits and inspections and immediately flag instructions the processor considers unlawful. | [COMPLETE] |
| 10 / actual role | Assess the supplier’s own purposes on the facts under K01. A contract to process on instructions cannot itself make those purposes lawful. | [COMPLETE] |

**Conclusion** — complete, conditional on additions, unsubstantiated or inadequate [COMPLETE]. Specific consequences for G01/G03 [COMPLETE]. Use EVID classes to distinguish client-side measurement from supplier claims. Do not assume unlimited internal visibility. **REF:** GDPR 28(1)–(4),(9)–(10),29; EDPB-ROLES07 paras. 73–82,150–158, PDF/print pp. 25–27,42–43.

<a id="k08"></a>

## K08 Transfer assessment and mechanism for each flow

**SYN for F18/F20/F35/T01/T17.** Identify the exporter and importer and their specific roles, GDPR applicability to the exporter’s operation, disclosure to another controller or processor including remote access, a recipient in a third country or international organisation, countries and onward transfers. GDPR applicability to the importer alone does not exclude Chapter V. For movement without another entity, justify the legal conclusion and separately address security outside the EEA. Data centre location alone does not cover support, telemetry, further recipients or fallback routes.

| Route | Local decision and evidence |
| --- | --- |
| 45 | Exact valid Commission decision, current status, territorial, sectoral and personal scope and coverage of the specific recipient and flow. Owner, date of check and EVID. |
| 46/47 | Specific instrument including any approval or authorisation required by the chosen route. Specify parties, data, operations, onward flows, enforceable rights and effective remedies. Assess relevant third-country law and practice, public authority access, necessary supplementary measures and evidence of effectiveness. Signature alone is insufficient. Adapt the transfer assessment to the route and circumstances. No identical TIA is required here for all mechanisms. |
| 46(2)(f), only if selected | Approved certification mechanism with binding and enforceable recipient commitments to apply appropriate safeguards including data subjects’ rights. For entities outside Article 3, check instruments and commitments under corrected Article 42(2) separately. A certificate, CAS, ISO or SOC alone is insufficient. Where another valid route applies, justify N/A here. There is no blanket certification or SCC requirement. |
| 49(1)(a) | Explicit consent to the proposed transfer after explanation of risks in the absence of adequacy and safeguards. Check all conditions for consent and its applicability. |
| 49(1)(b)/(c) | Specific necessity for a contract with the data subject, pre-contractual steps at their request or a contract with another person in the data subject’s interest. Show the actual link and all conditions of the derogation. |
| 49(1)(d)/(e)/(f) | Specific necessity for important grounds of public interest recognised in applicable law, for legal claims or for vital interests where the person cannot consent, as applicable. |
| 49(1)(g),49(2) | Register open under law to the public or those with a legitimate interest. Check access conditions in this case. Exclude the whole register or entire categories. For legitimate interest, transfer only at the request of eligible persons or where they are recipients. |
| 49(1), second subparagraph — last resort | Only if Articles 45/46, including BCRs, and all derogations in the first subparagraph of 49(1) are unavailable. Require a non-repetitive transfer concerning limited numbers of people, necessary for compelling legitimate interests of the controller that are not overridden by people’s rights or interests. Assess all circumstances and provide suitable safeguards. Notify the authority and additionally inform the person of the transfer and compelling interests. Document the assessment and safeguards in Article 30 records under 49(6). |

For Article 49, specify the derogation, full conditions, scope and reasons for applicability. Avoid blanket reliance on it for regular operational transfers. Assess any requirement for occasional transfers for the specific derogation. Respect 49(3), under which 49(1)(a)–(c) and the second subparagraph do not apply to public authorities exercising public powers, and any statutory restrictions under 49(5). Assess Articles 6/9/10 separately.

| Flow, variant, recipient and country | Transfer yes/no/uncertain and reasons | Route and all conditions | Law, practice and supplementary measures where relevant | EVID, class and limits | Owner for updates, changes and suspension | Conclusion, G01/G06 |
| --- | --- | --- | --- | --- | --- | --- |
| [COMPLETE — include support, fallback and onward transfers] | [COMPLETE] | [COMPLETE] | [COMPLETE or give reasons for N/A] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

If necessary protection cannot be ensured, prevent the affected transfer from starting or suspend it. Record the alternative procedure [COMPLETE]. **REF:** GDPR 44–49,42(2)/46(2)(f); EDPB-TRANSFER05 section 2, pp. 7–10; EDPB-TRANSFER01 paras. 28–34,48–49; GDPR-CORR-2021 OJ 35/PDF 1. Precise GDPR-CONS locations are Articles 12/17–21 on print/PDF pp. 12–22, Articles 27/28 on pp. 24–26 and Article 49(1)–(6) on pp. 46–47.

<a id="k09"></a>

## K09 Incidents, statutory deadlines and verified recovery

**SYN for F39/T22.** Distinguish a blocked attempt from an actual personal data breach under Article 4(12). Assess the facts in each case. Record detection, when the controller became aware, decision author and owner, scope, people, data and measures. The processor informs the controller without undue delay. The controller notifies the authority without undue delay and, where feasible, within 72 hours of awareness unless a risk to rights and freedoms is unlikely. Document any reasons for non-notification or delay. Include Article 33(3) information. If it cannot all be provided at once, supply it in stages without undue further delay under Article 33(4). Do not routinely wait for the investigation to end. Document every breach under Article 33(5), including those not notified.

If high risk is likely, inform the person without undue delay under Article 34(1)–(2). For an Article 34(3) exception, show that measures applied render data unintelligible to unauthorised parties, subsequent measures ensure high risk is no longer likely, or individual notice would involve disproportionate effort and public or similarly effective communication is used instead. Consider Article 34(4). Articles 33, 34 and 36 use different thresholds.

| Incident, variant, time of detection and awareness | Blocked attempt or breach and reasons | Article 33 result, deadline, content, who notified and when | Article 34 result, exception and communication | EVID and Article 33(5) documentation | Stop, queues, remaining effects and remedy | Recovery, measured time, data loss and new G checks |
| --- | --- | --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

Distinguish stopping from rollback. Record separate status, interval and confirmation for new requests, local child tasks, external queues, actions already accepted and completed or irreversible effects. Set capacity and recovery limits and a fallback path in advance based on harm to people. Then measure availability, access and data loss. Test that recovery does not restore erased data or revoked permissions. **REF:** GDPR 4(12),32(1)(b)–(d),33–34; CAISI 4.1.4–6, pp. 21–22,4.2.3–6, pp. 23–24; AEPD-AI VII.E, p. 66 and VII.F, p. 72. The specific test and limits are SYN.

<a id="syn-m1"></a>

## SYN-M1 Optional qualitative reference risk model

**The entire model is SYN. No regulator prescribes this matrix.** The organisation may use its own justified, adopted method with complete definitions and rules. Otherwise adapt and approve this model in F44 before assessment. Record method and version [COMPLETE], common time horizon [COMPLETE], contextual examples and vulnerable groups [COMPLETE], owner, authorised person and adoption date [COMPLETE]. No category alone determines lawfulness, necessity or the Article 36 legal threshold.

| Dimension | SYN definition |
| --- | --- |
| Z1 severity | Limited, brief and easily reversible interference without significant material or non-material harm. |
| Z2 severity | Actual, remediable harm or restriction of rights requiring active corrective action. |
| Z3 severity | Serious or lasting harm, loss of a significant opportunity or service, or interference difficult to remedy. |
| Z4 severity | Exceptionally serious or irreparable harm, significant threat to safety, livelihood or fundamental rights. |
| P1 likelihood | Unlikely within the stated time horizon, based on specific evidence and defensible assumptions. |
| P2 likelihood | Plausible, with a feasible path or relevant uncertainty given the available evidence. |
| P3 likelihood | Likely, with frequency or exposure and experience or tests supporting repeated occurrence. |
| P4 likelihood | Highly likely or already occurring systematically under representative conditions. |
| Cannot assess | Material facts are missing. Do not assign P1. Describe the range of possible impacts, missing evidence, owner and consequence for G checks. |

| Severity / likelihood | P1 | P2 | P3 | P4 |
| --- | --- | --- | --- | --- |
| Z1 | low | low | medium | medium |
| Z2 | medium | medium | medium | high |
| Z3 | medium | high | high | high |
| Z4 | high | high | critical | critical |

Justify severity by harm, duration, reversibility, vulnerability, extent and cumulative effects. Justify likelihood by actual exposure, path, frequency and evidence over the same time horizon. For each estimate record evidence, verifiable assumptions and uncertainty with reasons. Distinguish sufficient support, partial support with bounded gaps and a material gap. This evidence description adds no further scoring matrix or automatic reduction for planned safeguards. A baseline of planned safeguards under EDPB-E 37 can inform the inherent risk estimate at design stage. Demonstrate actual implementation and validation separately. Specify whether the residual estimate is projected or supported by implementation and validation for the exact configuration.

Never average out risks or harm across groups. Business benefits cannot offset a missing legal condition. To adjust a matrix category, record specific contextual reasons, evidence, author and decision-maker. Never conceal extreme impacts. Address legal obstacles and material unknowns first, then high or critical consequences and critical safeguards. Within a category prioritise according to the context of harm, exposure, vulnerability and uncertainty, independently of the number of favourable checks.

An authorised role designated by the organisation may accept low or medium risk internally only after legal conditions and necessary protection are addressed. Record reasons, monitoring owner, limits and review triggers. High or critical risk requires further action and a separate F56/G04 finding. **The internal matrix cannot determine the Article 36 statutory threshold.** Legally high residual risk may require action even at a lower internal rating. Internal sign-off is insufficient for unmitigated high risk. If material aspects cannot be assessed, withhold a favourable conclusion pending further information or justified redesign. Uncertainty alone does not establish a duty to consult.

**REF (LAW/GUIDE/SYN):** GDPR 35–36 and recital 76; WP248 III.D.c, pp. 16–17 and III.E, pp. 18–19; EDPB-E 36–44, EDPB-NEWS on choice of methodology. The specific definitions, combination rules and internal procedure are our proposals.

<a id="rizikova-karta"></a>

## Single authoritative risk record

Complete the F46 record **once** for each local scenario. Location, version and owner of the controlled set [COMPLETE]. F46/F48 summaries and catalogue 02 use the same ID, version and date without creating separate estimates. The original R-ID is a reference hypothesis and supplies no evidence of prevalence. Use your own scenarios or split them into cases. Record evidence status separately for R24-A retrieval and R24-B weights, even within a single record. Reflect changes in evidence or safeguards in the residual summary and decision. Mark historical versions as such.

| SYN field | Details |
| --- | --- |
| Local ID, R-ID or own scenario, type N/U, source 3.1/4.1.a, version and date | [COMPLETE] |
| Operation, phase, variant, configuration, people, data, purpose and flow | [COMPLETE] |
| Cause, designed operation or event → harm to a person or right | [COMPLETE — harm need not have occurred] |
| Method, time horizon, evidence, assumptions and uncertainties | [COMPLETE] |
| Baseline and version, safeguards and criticality, separate implementation and validation | [COMPLETE] |
| Inherent Z/P, level, modifying factors and reasons, separate acceptance decision | [COMPLETE] |
| Legal conditions, G-ID and open questions | [COMPLETE] |
| Additional safeguards, prevention, detection, response, risk reduction mechanism and privacy side effects | [COMPLETE] |
| Owner, deadline, implementation status, T-ID, cases, protocols, criteria and EVID | [COMPLETE] |
| Validation outcome and limits, evidence classes and untested items | [COMPLETE] |
| Single current residual Z/P, finding, reasons and uncertainty, projected or verified scope | [COMPLETE] |
| Legally high risk yes/no/uncertain, F56/G04 and next step | [COMPLETE] |
| Risk owner, authorised person and decision, separate response to DPO | [COMPLETE] |
| Monitoring, validity, review trigger and resumption condition | [COMPLETE] |

**REF:** GDPR 35(7),36; EDPB-E 32,35–44; WP248 Annex 2, p. 22; CAISI 4.3.4–5, p. 26. The format is SYN.

<a id="test-protokol"></a>

## Repeatable test protocol and its limits

**SYN for each selected T-ID or case.** Use controlled synthetic or otherwise lawfully permitted data in an authorised environment. Define cases, counts, repetitions, measurements and acceptance criteria before execution. No universal number of tests or recovery time applies to every organisation. Never derive a statistical estimate of overall security from an unsystematic adversarial sample. The abbreviated tables in 03 refer to this single protocol and EVID.

| SYN protocol field | Details before or after testing |
| --- | --- |
| Identification | T-ID and case, R or local risk, DPIA and version, phase and variant, configuration and policy, environment, time, owner and verifier for a critical safeguard [COMPLETE] |
| Assumption and layer | Active components, inspection, dynamic test or exercise, boundary under test and observability [COMPLETE] |
| Data and test cases | Data provenance and permitted use, specific synthetic input, roles, data and expected effect, permitted and prohibited cases, test set version, count and repetitions [COMPLETE] |
| Positive and negative controls | Feature availability and evidence collection, negative case with evidence of reaching the boundary. If the model never triggered the boundary, test that layer separately with authorisation or mark it unverified [COMPLETE] |
| Criterion before testing | Measure, invariant, limit and reasons, population and scope, case count, repetitions, time horizon and uncertainty [COMPLETE] |
| Actual result per case | Values, counts, timings, deviations, pass/fail/not performed/inconclusive. Retain failures too [COMPLETE] |
| Evidence and limits | EVID, reference, provenance, integrity, access, retention, evidence class, unobserved or uncovered aspects and differences from production [COMPLETE] |
| Decision | Remedy, owner, deadline, retest, triggers, remaining risk and G-ID [COMPLETE] |

If an injection never triggers a tool call, observing that nothing was sent cannot verify backend authorisation. An empty log cannot demonstrate minimisation unless the positive control confirms that collection works. Apply G03 to critical unverified cases. Findings may justify redesign or restrictions. Never invent a PASS. **REF:** GDPR 32(1)(d),35(7); EDPB-E 26–31,36–44; CAISI 4.2.3–4.2.6, pp. 23–24 and 4.3.2–3, p. 25.

<a id="slovnik"></a>

## Short glossary — SYN

| Term | Meaning in this package |
| --- | --- |
| GDPR controller | Entity determining purposes and essential means, see K01. Calling a technical service a controller does not confer this legal role. |
| Model / model service | Model parameters and computational function / specific provider service including the account, features and lifecycle. |
| Agent / orchestrator | System that plans and performs tasks / control layer connecting model, state and tools. |
| Harness / runtime | Execution environment providing tools, state and boundaries for the agent. |
| Tool / technical identity | Interface performing an operation / account or credential used for it. No automatic legal role follows. |
| Owner / tenant | Party responsible for a task or evidence / isolated space for a customer or organisational unit. |
| Fallback / payload / scope | Alternative path / request content / extent of permission or assessment. |
| Invariant / admission / resume | Condition that must hold / check before allowing a start / continuation of a run. |
| Canary / RAG | Recognisable synthetic test value / retrieval-augmented generation using relevant material from a searchable collection to generate an answer. |
| Drift / rollback | Change in behaviour or conditions from the assessed state / restoration of an earlier state, which cannot be guaranteed for accepted or irreversible external actions. |

**REF:** The glossary is a SYN editorial aid. Legal roles always follow GDPR 4(7)–(8),26/28. Technical inspiration from AEPD-AI IV.C/VII and CAISI 2–4.
