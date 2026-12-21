# DPIA for processing involving agentic AI

**Source traceability.** `SYN` identifies our wording and adaptations of questions, scenarios, tests and decision aids. A citation supports the content or principle described. It does not automatically validate a specific test dataset or threshold. `LAW` denotes the applicable authentic legal act, including corrigenda. Consolidations are for documentation. `DRAFT` denotes a methodology under consultation, `GUIDE` guidance and `UNVERIFIED` missing supporting material. We assigned the `F/R/C/T/G` and `DT/DC` identifiers independently of the EDPB. `DT` maps a substantive item in the original and `DC` a physical cell. In the DOCX, `T/R/C/P` stands for table, row, physical XML cell and paragraph, counted from 1. Merged cells can make the visual column number differ. `EDPB-E para. N` refers to a paragraph of the explainer. For example, 4.1.c in the DOCX corresponds to 4.1.3 in the explainer. See the [crosswalk](05-crosswalk-a-zdrojova-stopa.md) for the exact mapping. `print p.` means the visible page number and `PDF` the page position in the file. The [register](04-register-zdrojov.md) lists materials, hashes and scope. Fill in `[COMPLETE]` and give reasons for N/A. A blank entry establishes neither low risk nor a successful test.
**Organisation’s DPIA** — Decision status [COMPLETE]. Next step and owner [COMPLETE]. Verifying sources does not authorise processing. **Details of this copy** — Organisation [COMPLETE]. Operation [COMPLETE]. Version [COMPLETE]. Date [COMPLETE]. The Slovak titles in the source are unofficial translations. Use the original DOCX numbering. The crosswalk records differences in the explainer. The information fields from the original form appear below. Our questions on agents and additional record-keeping fields are SYN. Record implementation status separately from validation results.

<a id="s-0"></a>

## 0 Overview of processing

<a id="s-0.1"></a>

### 0.1 Controllers

<a id="f01"></a>

**F01 — Responsible organisations (SYN)**

Who determines the purposes and essential means of each operation? Identify the controller, joint controllers and contact point. Include the data protection officer (DPO) if designated. Consider who actually makes decisions, including when tasks are delegated to agents.

**Record:** Organisation, identifier and contact [COMPLETE]. Main establishment and applicable supervisory arrangements [COMPLETE]. Allocation of purposes, decisions and responsibilities between joint controllers, their arrangement and the essence made available to data subjects [COMPLETE]. DPO and contact or reason for non-designation [COMPLETE]. Responsible organisational units [COMPLETE]. Representative and contact, if applicable [COMPLETE]. Any similar advisory function and contact if no DPO is designated [COMPLETE — this role does not automatically confer DPO status]. Repeat the identification for each joint controller and specify each party’s duties and tasks [COMPLETE].

**SYN:** Complete [K01 – scope and roles](09-firemny-postup-a-prilohy.md#k01) for each operation. Document the material scope under Article 2, the applicable part of Article 3 and the facts supporting it. The registered office, citizenship or server location alone cannot determine the outcome. For Article 3(2), document the Article 27 representative, written mandate and appropriate Member State or the specific Article 27(2) exception met. Include this worksheet in the completed DPIA as substantive content. **REF (LAW/SYN):** GDPR 2–3,27; EDPB-TRANSFER05, section 2, pp. 7–8.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T2/R1/C1–C2; T2/R2/C1–C2; T2/R3/C1–C2; T2/R4/C1–C2; body[27]/P24; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 0; print p. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) Art. 4(7),26,37–39; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.A, pp. 33–35; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) Art. 27 — only if the representative provisions apply.

<a id="s-0.2"></a>

### 0.2 Processors and sub-processors

<a id="f02"></a>

**F02 — Supply chain (SYN)**

Which suppliers act on instructions and which act for their own purposes? Include the model or API, hosting, tools, orchestration, memory, monitoring and sub-processors.

**Record:** Recipient → specific service or operation → actual role → country → contract or instructions → sub-processors → evidence [COMPLETE — repeat the row]. Supplier’s own training or analytics and separate role [COMPLETE]. Sequential ID for each entity and explicit description of its duties and tasks [COMPLETE].

**SYN:** Justify each role by purpose using [K01](09-firemny-postup-a-prilohy.md#k01). Assess the supplier’s own training or analytics separately. For material claims, use the [evidence classes](09-firemny-postup-a-prilohy.md#dokazy) covering observations in your own layer, service settings, contracts, relevant supplier or independent information and unknowns. Do not record an unknown internal flow as absent. **REF (LAW/GUIDE/SYN):** GDPR 4(7)–(8),26,28; EDPB-ROLES07 paras. 39–40,73–82,150–158; AEPD-AI IV.C, pp. 26–27.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T3/R1/C1–C3; R2–R4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 1; print p. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) Art. 4(8),28(1)–(4),(10),29; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.A, pp. 33–35.

<a id="s-0.3"></a>

### 0.3 Name of the processing operation

<a id="f03"></a>

**F03 — Name and links to records (SYN)**

How is the operation uniquely named and linked to the record of processing activities and deployment version?

**Record:** Operation name and ID [COMPLETE]. RoPA ID or link [COMPLETE]. Specify the boundaries of this operation beyond the service name [COMPLETE]. **Version and change history of the processing itself** [COMPLETE — separate from the DPIA version in F06].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T4/R1/C1–C2; T4/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 2; print p. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) Art. 30.

<a id="s-0.4"></a>

### 0.4 Processing schedule

<a id="f04"></a>

**F04 — Start (SYN)**

When is processing due to start, including any pilot, testing with personal data and production use?

**Record:** Phase → date → categories of data → start condition → approving role [COMPLETE].

**SYN:** Distinguish preparation using only synthetic data from tests or pilots using personal data. Neither “Analysis complete” nor “Proceed only after verifying conditions” authorises the phase to start. Record closure of conditions and authorisation of the specific phase in F55/F57 using the [decision rule](09-firemny-postup-a-prilohy.md#rozhodnutie). **REF:** GDPR 35(1),36.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T5/R1/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 3; print p. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(1),36(1).

<a id="f05"></a>

**F05 — End (SYN)**

When or under what conditions will the operation end, and what will happen to accounts, data and memory?

**Record:** End or expiry [COMPLETE]. Revoking access, erasing or returning data, legally required retention and verification [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T5/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 4; print p. 5/PDF 6; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(e),28(3)(g); [CAISI](04-register-zdrojov.md#caisi) §4.1.6, p. 22.

<a id="s-0.5"></a>

### 0.5 DPIA details

<a id="f06"></a>

**F06 — DPIA identification (SYN)**

Which DPIA version is under review and what has changed since the previous version?

**Record:** DPIA ID, version and date [COMPLETE]. Previous version and change [COMPLETE]. Document owner [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R1/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 5; print p. 5/PDF 6.

<a id="f07"></a>

**F07 — Team and decision-making (SYN)**

Who prepares the analysis, owns the risks, implements safeguards, independently checks the outcome and decides for the controller?

**Record:** Role → name or position → task → authority → availability [COMPLETE]. Separation between author and verifier for critical safeguards [COMPLETE]. The DPO advises and monitors. This role does not automatically include authority to accept risk.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 6; print pp. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) Art. 24,35(2),38,39(1)(c); [CAISI](04-register-zdrojov.md#caisi) §4.1.1, p. 20.

<a id="f08"></a>

**F08 — Methodology used (SYN)**

Which editions and internal rules underpin this DPIA, and which source limitations apply?

**Record:** Editions and departures from this package [COMPLETE]. Risks, safeguards and tests adopted and reasons for selection [COMPLETE]. Relevant outstanding audit issues [COMPLETE].

**SYN:** Use a single register for evidence and annexes to this DPIA, the [EVID register](09-firemny-postup-a-prilohy.md#evid-register), with its location, version and owner [COMPLETE]. Include material in the DPIA or a controlled annex. Each material conclusion requires current evidence covering the operation, phase, configuration and variant under consideration. Availability alone does not establish verification. **REF:** GDPR 35(7); WP248 Annex 2, p. 22.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R3/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 7; print pp. 5–6/PDF 6–7; [WP248](04-register-zdrojov.md#wp248) III.D.c, pp. 16–17; Annex 2, p. 22.

<a id="f09"></a>

**F09 — Screening for the need for a DPIA (SYN)**

Why is the DPIA mandatory or voluntary? Assess Article 35(1) and (3), applicable lists under Article 35(4) or (5), the Article 35(10) exception, sector rules and the WP248 criteria. Look beyond the label “AI”.

**Record:** Country, sector, competent authority and precise national sources checked [COMPLETE]. WP248 criteria include evaluation or scoring, significant automated decision-making, systematic monitoring, sensitive or highly personal data, large scale, matching or combining datasets, vulnerable people, innovative use and preventing the exercise of a right or use of a service or contract. For each, answer yes, no or uncertain and explain [COMPLETE]. Decision and DPO advice [COMPLETE]. Two criteria usually indicate a need for a DPIA and one may suffice. There is no mechanical legal threshold. A low residual risk estimate after planned safeguards cannot replace screening under Article 35. Distinguish screening from the later assessment of inherent risk with the initial set of safeguards. This distinction between stages is methodological (SYN).

**Original information fields in this adaptation. Repeat as needed.**

| Grounds in the original form | Relevant options and details |
| --- | --- |
| New processing under Article 35(3) | Systematic and extensive evaluation based on automated processing, including profiling, on which decisions with legal or similarly significant effects are based. Large-scale processing of Article 9(1) or 10 data. Systematic monitoring of publicly accessible areas on a large scale. For each, state yes or no, give reasons and check all legal conditions [COMPLETE]. |
| New processing under national law | Specific obligation, source and explanation [COMPLETE]. |
| WP248 criteria and other grounds | For each of the nine criteria in F09, state yes, no or uncertain and give reasons. Other grounds, including any national list, with an explanation [COMPLETE]. |
| Assessment necessary or beneficial | DPO recommendation, views of data subjects or representatives, code, standard, good practice or other grounds with explanation. Relevant choices [COMPLETE]. |
| Existing high-risk processing | Change to processing or organisational or societal context. Describe what changed and how [COMPLETE]. |

**SYN:** For Article 35(10), demonstrate all of the following together. Identify a basis under Article 6(1)(c) or (e), applicable law regulating the specific operation or set of operations, a DPIA already carried out as part of a general impact assessment when adopting that basis, and the absence of a national requirement for a separate DPIA before processing. Record the document, scope and coverage of the current deployment [COMPLETE]. A statutory task alone is insufficient. For an Article 35(5) list, show that it is current and the exact scope and conditions are met. For an earlier or joint DPIA, show how operations and high risks are similar and how this deployment differs. Do not adopt a manufacturer’s conclusion automatically. Keep reasons for deciding a DPIA is unnecessary and review them when risk changes.

**F09 and F33 apply different tests.** Meaningful human evaluation that rules out solely automated processing under Article 22(1) does not by itself rule out Article 35(3)(a). The latter covers systematic and extensive evaluation of personal aspects based on automated processing, including profiling, where decisions producing legal or similarly significant effects are based on that evaluation. It does not require exclusive automation. Reach separate conclusions on Article 35(1), the other Article 35(3) cases and any relevant Article 35(4) list. **REF (LAW/GUIDE/SYN):** GDPR 35(1),(3)–(6),(10)–(11); WP248 III.A, pp. 7–8; III.B.b/C, pp. 12–14; [K02](09-firemny-postup-a-prilohy.md#k02).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R4/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 8; print pp. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(1),(3)–(6),(10); [WP248](04-register-zdrojov.md#wp248) III.B.a, pp. 8–12, especially p. 11; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 37; print pp. 11–12/PDF 12–13.

<a id="f10"></a>

**F10 — Assessment boundaries (SYN)**

Which phases, people, systems, countries, memories and dependencies are included? What is excluded and what justifies each exclusion?

**Record:** Development, training, fine-tuning, testing, deployment, operation and decommissioning [COMPLETE]. Exclusions and follow-up DPIA [COMPLETE]. Applicability and gaps in any supplier DPIA [COMPLETE].

**SYN:** This DPIA covers a specified operation or a justified set of similar operations presenting similar high risks [SELECT AND JUSTIFY]. Use of the same product or model is insufficient. Complete the [variant matrix](09-firemny-postup-a-prilohy.md#varianty). Shared and differing conditions, evidence and the decision must cover each included variant. Address substantial differences in an annex or a separate DPIA and justify the scope. Explicitly cover the full supplier lifecycle and application of Articles 2 and 3 under K01. **REF:** GDPR 35(1),(7)(a); WP248 III.A, pp. 7–8.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R5/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 9; print pp. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(7)(a); [CNIL-AI](04-register-zdrojov.md#cnil-ai) SCOPE (see mapping in the register).

<a id="f11"></a>

**F11 — Completion and review (SYN)**

Who will confirm that the analysis is complete, when, and which events will trigger a new review?

**Record:** Completion, verifier and decision [COMPLETE]. Next internal deadline and triggers [COMPLETE — see F50]. **DPIA completion date** [COMPLETE]. **Separate date of formal validation on behalf of the organisation** [COMPLETE]. Name, position and authority of the validator [COMPLETE — do not assume the DPO performs this role].

**SYN:** Record separately the analysis completion date, the conditional decision without permission to start and the date of authorisation of the specific phase using personal data after conditions are verified. An authorised person acting for the controller performs formal validation. The DPO is not automatically the approver. **REF:** GDPR 24,35(2),38–39; [decision worksheet](09-firemny-postup-a-prilohy.md#rozhodnutie).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R6/C1–C2; T6/R7/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 10; print pp. 5–6/PDF 6–7; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(11); [WP248](04-register-zdrojov.md#wp248) III.C, pp. 13–14.

<a id="f12"></a>

**F12 — Sharing the document (SYN)**

Which parts are shared, with whom, and how are security-sensitive details protected while maintaining accountability?

**Record:** Recipient, purpose, version, scope and redactions [COMPLETE]. Public summary, if chosen [COMPLETE]. Reasons for restrictions [COMPLETE]. Original form options include no publication or sharing [COMPLETE], publication and method [COMPLETE], external sharing and method [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T6/R8/C1–C2/P1–P3; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 11; print pp. 5–6/PDF 6–7; [WP248](04-register-zdrojov.md#wp248) III.D.d, p. 18.

<a id="s-1"></a>

## 1 Systematic description of the processing

<a id="s-1.1"></a>

### 1.1 Overview of the processing

<a id="s-1.1.a"></a>

#### 1.1.a Personal data processed

<a id="f13"></a>

**F13 — Inventory of data and people (SYN)**

What personal data does the system collect, create, infer and use about users and third parties?

**Record:** Category of people and vulnerability → data or inference → source → phase → purpose → special category or Article 10 → holder or storage → recipient [COMPLETE]. Include prompts, attachments, retrieval-augmented generation (RAG), embeddings according to identifiability, outputs, memory, logs and data in tools.

**Original information fields in this adaptation. Repeat as needed.**

| Data ID | Data item | Type of data and people affected | Special category |
| --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | No or yes, with category and reason [COMPLETE] |

The original Article 9 choices cover racial or ethnic origin, political opinions, religious or philosophical beliefs, trade union membership, genetic data, biometric data for unique identification, health, sex life and sexual orientation. Select specific categories and assess Article 9(1) in full. Record Article 10 separately as a legal requirement added in this adaptation.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T7/R1/C1–C4; R2; T7/R2/C4/P1–P7; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 12; print p. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) Art. 4(1),(2),(4),9,10; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, pp. 22–27.

<a id="s-1.1.b"></a>

#### 1.1.b Purposes of processing

<a id="f14"></a>

**F14 — Specific purposes (SYN)**

What outcome should each processing operation achieve, and how does using the data contribute to it?

**Record:** Purpose ID → specific outcome → operations and data → measurable benefit → owner [COMPLETE]. Be more specific than “using AI” or “improving service”. Distinguish task execution, security audit, personalisation and training. For each row, provide **data IDs from 1.1.a and explain how they relate to the purpose** [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T8/R1/C1–C3; R2–R4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 13; print p. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(b),35(7)(a).

<a id="s-1.1.c"></a>

#### 1.1.c Secondary or compatible uses

<a id="f15"></a>

**F15 — Further uses (SYN)**

Can the agent, a person or a supplier expand the purpose, link sources or use memory for another task? Which legal rules govern each further use?

**Record:** Original and new purpose → initiator → data → legal assessment under Article 6(4) or other applicable rules → notice under Article 13(3) or 14(4) → approval before the change [COMPLETE]. An automatically discovered possibility does not confer approval. Secondary use ID, specific data IDs and conditions of new or compatible use [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T9/R1/C1–C3; R2–R4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 14; print p. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(b),6(4),13(3),14(4); [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.B/C, pp. 36–37.

<a id="s-1.1.d"></a>

#### 1.1.d Nature, scope and context of processing

<a id="f16"></a>

**F16 — Nature (SYN)**

Which operations take place and how much autonomy does the system have when planning, selecting tools, delegating and acting?

**Record:** Operations and triggers, read/write/delete/send/decide, batch or interactive processing, and the point at which a person can intervene [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R1/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 15; print p. 6/PDF 7; [GDPR](04-register-zdrojov.md#gdpr) Art. 4(2),(4); [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.E, pp. 63–67.

<a id="f17"></a>

**F17 — Scope (SYN)**

How many people and parallel agents are involved? What categories and volumes of data, frequency, duration and geographical reach are involved?

**Record:** Estimate, source and uncertainty range for each dimension [COMPLETE]. Run and retry limits and consequences of reaching them [COMPLETE].

**SYN:** Base limits on time, steps, retries, parallel tasks and operation volumes on potential harm to people. Enforce them in a trusted layer, including for child tasks, retries and fallbacks. Before testing, define a representative load, capacity to authorise, supervise and stop actions, and the fallback service needed. See T13/T14/T22. **REF:** GDPR 32(1)(b)–(d); AEPD-AI VII.F, p. 72; CAISI 4.2.3 point 4, p. 23.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R2/C1–C2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 16; print pp. 6–7/PDF 7–8; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(1).

<a id="f18"></a>

**F18 — Context (SYN)**

What choices and expectations do people have? Consider power imbalances, vulnerability, the sector and any cross-border context.

**Record:** Relationship with people, alternatives and constraints on refusal → impacts [COMPLETE]. Children, workers, patients or other affected groups [COMPLETE or give reasons for N/A]. **Cross-border processing** — yes or no, reasons and details [COMPLETE]. **Transfer to a third country or international organisation** — yes or no, reasons and details [COMPLETE]. See F35 for the analysis. Assess these questions separately.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R3/C1–C2; T10/R3/C2/P13–P15; T10/R3/C2/P16–P18; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 17; print pp. 6–7/PDF 7–8; [GDPR](04-register-zdrojov.md#gdpr) recital 75,76,90–91; [WP248](04-register-zdrojov.md#wp248) III.B.a, pp. 9–11.

<a id="s-1.2"></a>

### 1.2 Functional description

<a id="f19"></a>

**F19 — Sequence of actions and decisions (SYN)**

How does a representative task progress from input to impact, including sub-agents, refusals, fallbacks and intermediate decisions?

**Record:** Step ID → actor → input → transformation → output or effect → recipient → decision point → human role and authority → evidence [COMPLETE]. Diagram and version [COMPLETE]. For each phase, choose collection, use, storage, sharing or transfer, or erasure or disposal. Selection and explanation [COMPLETE].

**Original information fields in this adaptation. Repeat as needed.**

| ID | Phase | Type of operation | Explanation |
| --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | Collection/use/storage/sharing or transfer/erasure or disposal [COMPLETE] | [COMPLETE] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[53]/P41; T11/R1/C1–C4; R2; T11/R2/C3/P1–P5; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 18; print p. 7/PDF 8; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(7)(a),22; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, pp. 39–40.

<a id="f20"></a>

**F20 — Data flows and lifecycle (SYN)**

Where do data originate, where do they go and how are they corrected, stored and removed throughout the chain?

**Record:** Flow ID → source and destination → specific fields → purpose → role and recipient → country and remote access → storage and retention → erasure → evidence [COMPLETE]. Include inference APIs, telemetry, hooks, plug-ins, backups, indexes and tool memory. Map each flow to a phase and one or more of the five operations in F19 [COMPLETE].

**SYN:** For each significant flow, distinguish direct measurements in your layer, technical settings for the service, account or feature, contractual confirmation, relevant supplier information or independent reports, and unknown or unverifiable facts. Record scope, date and limitations in [EVID](09-firemny-postup-a-prilohy.md#dokazy). Address inference, service memory and files, telemetry, diagnostics and support, evaluation and training, backups, further recipients and remote access countries separately. Include fallback paths. A client log alone cannot prove the absence of internal copies, training or onward transfers by the provider. Carry uncertainties into F48 and assess their legal implications under Article 28 and Chapter V. **REF:** GDPR 28(1),(3)(a),(e)–(h),35(7); AEPD-AI IV.C, pp. 26–27 and V.E, p. 39; CAISI 3.6.2, pp. 17–18 and 4.2.6, p. 24.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[53]/P41; T11/R1/C1–C4; R2; T11/R2/C3/P1–P5; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 19; print p. 7/PDF 8; [GDPR](04-register-zdrojov.md#gdpr) Art. 5,28,44–49; [ICO-CFE](04-register-zdrojov.md#ico-cfe) Annex A: Tool/Tool use, Memory, Hooks, Plugins; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I10.

<a id="s-1.3"></a>

### 1.3 Means of processing, supporting assets and underlying architecture

<a id="f21"></a>

**F21 — Architecture and assets (SYN)**

Which versions of the model, orchestrator, interfaces, services and security boundaries define this deployment?

**Record:** Manifest, version, hash and storage location → model and provider → orchestration and harness → infrastructure → trust boundaries → dependencies and owner [COMPLETE]. **Link from phase in 1.2 → means or asset → explanation** [COMPLETE]. Keep the same link for F22/F23.

**SYN:** Distinguish a locally verifiable version or hash from the supplier’s name, alias or release for a remote service. Record any inability to verify the identity of remote model weights [COMPLETE if relevant]. A manifest hash cannot establish that identity. Specify what can be pinned, how changes are announced, how unannounced changes are detected and what triggers T21 or restrictions [COMPLETE]. According to risk, assess a compromised or untrusted model, plug-in, package or update and its path to personal data. Record provenance and change checks [COMPLETE]. **REF:** CAISI 1.1, p. 8 and 4.3.5, p. 26; AEPD-AI VII.F, pp. 70–71; GDPR 32,35(11).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T12/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 20; print pp. 7–8/PDF 8–9; [CAISI](04-register-zdrojov.md#caisi) §2.1, p. 10; §4.1.2–3, pp. 20–21.

<a id="f22"></a>

**F22 — Tool permissions (SYN)**

Which tool may the agent use, under which identity and on which object? Where is the permission enforced and who can change it?

**Record:** Tool ID → read/write/delete/send → permitted fields, objects, tenant and destinations → identity or token → human approval → external enforcement layer → expiry → evidence [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T12/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 20; print pp. 7–8/PDF 8–9; [GDPR](04-register-zdrojov.md#gdpr) Art. 25,32; [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.E/F, pp. 63–72; [CAISI](04-register-zdrojov.md#caisi) §2.2–4, p. 10; §3.3.1, p. 13.

<a id="f23"></a>

**F23 — Memory map (SYN)**

Which short-term, long-term and shared states do the agent and its suppliers maintain? How are they separated by person, purpose and permission?

**Record:** Memory ID → type, contents and inferences → person and purpose → access and sharing → retention period → correction, erasure and recovery → owner → evidence [COMPLETE]. Include caches and logs.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T12/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 20; print pp. 7–8/PDF 8–9; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(b)–(e),25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) IV.C, pp. 22–27; VII.D, pp. 62–63.

<a id="s-1.4"></a>

### 1.4 Compliance with approved codes of conduct

<a id="f24"></a>

**F24 — Codes (SYN)**

Does an approved code of conduct apply and how does it help demonstrate the safeguards?

**Record:** Code, version, approval, scope and evidence of compliance, or N/A with reasons [COMPLETE]. Distinguish technical reports from approved codes. Code ID [COMPLETE]. For each relevant code assess both possibilities. Is it likely to be legally mandatory, and on what specific grounds [COMPLETE]? Is it necessary or beneficial, and why [COMPLETE]? This question does not impose a duty to adopt every code.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T13/R1/C1–C3; R2; T13/R2/C3/P1,P3; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 21; print p. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(8),40.

<a id="s-2"></a>

## 2 Analysis of the processing

<a id="s-2.1"></a>

### 2.1 Lawfulness of processing

<a id="s-2.1.a"></a>

#### 2.1.a Legal basis

<a id="f25"></a>

**F25 — Legal basis by purpose (SYN)**

Which Article 6(1) basis covers each purpose and the operations in each phase, including testing, logging and use by the supplier?

**Record:** Purpose ID and phase → basis and conditions → specific legal provision or other evidence → controller → outcome [COMPLETE]. A user instruction or software licence alone cannot justify every flow.

**Original information fields in this adaptation. Repeat as needed.**

| Article 6(1) | Summary option. Check all conditions in the law |
| --- | --- |
| a | Consent |
| b | Contract or pre-contractual steps |
| c | Legal obligation |
| d | Vital interests |
| e | Public task or exercise of official authority |
| f | Legitimate interests subject to conditions |

Purpose or further use → selected option → reasons and evidence that the full condition is met [COMPLETE — repeat as needed].

**SYN:** Complete [K03 – legal bases, consent, Articles 9 and 10 and new purposes](09-firemny-postup-a-prilohy.md#k03). For Article 6(1)(b), demonstrate objective necessity for a specific contract with the data subject or steps at their request before entering into it. Mentioning AI or training in service terms is insufficient. For Article 6(1)(c) or (e), identify the law and Article 6(3) conditions. For (f), address applicability and all three parts of F26. Neither the basis chosen nor a user instruction replaces the assessment of a new purpose under Article 6(4). **REF:** GDPR 4(11),5(1)(b),6(1)–(4),7–10.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T14/R1/C1–C3; R2; T14/R2/C2/P1–P6; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 22; print p. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) Art. 6(1)–(3); [EDPS-GAI](04-register-zdrojov.md#edps-gai) §7, print pp. 18–21/PDF 19–22; thematic inspiration only.

<a id="f26"></a>

**F26 — Legitimate interests, where relied upon (SYN)**

If Article 6(1)(f) applies, what is the specific interest, why is processing necessary, how does it balance against people’s rights and what conditions must the deployment meet?

**Record:** Legitimate interests assessment (LIA), version, evidence, safeguards and objections [COMPLETE or give reasons for N/A]. Include the restriction on reliance by public authorities when performing their tasks.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T14/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 23; print p. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) Art. 6(1)(f),21.

<a id="s-2.1.b"></a>

#### 2.1.b Grounds for exceptions to the prohibition on processing

<a id="f27"></a>

**F27 — Special categories of data and criminal conviction and offence data (SYN)**

In addition to Article 6, are the Article 9 conditions for special categories met and, separately, the Article 10 conditions for data relating to criminal convictions and offences?

**Record:** Data or inference → applicable rules → specific condition or national law → safeguards → evidence [COMPLETE]. A general statement that consent has been obtained cannot cover both regimes.

**Original information fields in this adaptation. Repeat as needed.**

| Article 9(2) | Indicative option. Check all statutory conditions |
| --- | --- |
| a | Explicit consent |
| b | Employment, social security and social protection |
| c | Vital interests where consent cannot be given |
| d | Specified non-profit bodies |
| e | Data manifestly made public by the data subject |
| f | Legal claims or courts acting in their judicial capacity |
| g | Substantial public interest |
| h | Specified health or social care purposes and Article 9(3) conditions |
| i | Public health |
| j | Archiving, research or statistics under Article 89(1) |

Data ID → selected exception → all specific statutory conditions, safeguards and reasons [COMPLETE]. Ticking a box is insufficient. Assess Article 10 separately.

**SYN:** In addition to Article 6, document the specific Article 9(2) exception, its legal conditions and safeguards and, where relevant, Article 9(3) or (4) using [K03](09-firemny-postup-a-prilohy.md#k03). Finding data online or inferring them does not automatically make them data manifestly made public by the data subject under Article 9(2)(e). For Article 10, distinguish control by official authority from specific legal authorisation with appropriate safeguards. Consent alone does not satisfy Article 10. Apply the same checks to personal data used for fairness testing. For Article 22 decisions, assess Article 22(4) separately. **REF:** GDPR 6,9–10,22(4).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T15/R1/C1–C3; R2; T15/R2/C2/P1–P10; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 24; print p. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) Art. 9(1)–(4),10,22(4).

<a id="s-2.2"></a>

### 2.2 Data minimisation, retention periods and data quality

<a id="s-2.2.a"></a>

#### 2.2.a Minimising data and retention periods

<a id="f28"></a>

**F28 — Proportionate scope and retention plan (SYN)**

Why is each category, recipient, memory and retention period necessary for the specific purpose? What can be switched off, shortened or replaced?

**Record:** Data, storage or flow → necessity → less data or shorter alternative → retention trigger and period → exception → erasure and recovery → owner and evidence [COMPLETE].

**Original information fields in this adaptation. Repeat as needed.**

| Data ID from 1.1.a | Need or relevance and reasons | Recipients | Reasons for recipients | Retention period | Reasons for period |
| --- | --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T16/R1/C1; T16/R1/C2; T16/R1/C3; T16/R1/C4; T16/R1/C5; T16/R1/C6; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 25; print p. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(c),(e),25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.C/D, pp. 59–63.

<a id="s-2.2.b"></a>

#### 2.2.b Data quality

<a id="f29"></a>

**F29 — Accuracy and quality (SYN)**

Which errors in data, inferences or outputs could harm specific individuals, and how are they detected and corrected?

**Record:** Case, group and source of truth → chosen metric and predefined threshold → uncertainty → human verification → correction → T04 evidence [COMPLETE]. Specific data IDs from 1.1.a and separate reasons for the chosen requirements, metrics and thresholds [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T17/R1/C1–C3; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 26; print p. 8/PDF 9; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(d),16; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS (see mapping in the register).

<a id="s-2.3"></a>

### 2.3 Measures supporting compliance

<a id="s-2.3.a"></a>

#### 2.3.a Measures supporting compliance with the principles in Article 5(1)(a)–(f) GDPR

<a id="f30"></a>

**F30 — Demonstrating compliance with principles (SYN)**

Which safeguard demonstrates compliance with each Article 5 principle in specific flows, and what is its status?

**Record:** Principle and flow → C-ID or other safeguard → suitability and effectiveness → planned, partly implemented or implemented → separate validation result → evidence → gap → owner [COMPLETE]. Assess lawfulness and fairness even when the system functions without errors.

**Original information fields in this adaptation. Repeat as needed.**

| Principle in original table | List of measures | Suitability and effectiveness | Implementation status |
| --- | --- | --- | --- |
| Fairness | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Transparency | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Purpose limitation | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Data minimisation | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Accuracy | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Storage limitation | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Integrity and confidentiality | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Accountability under Article 5(2) | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |

Section 2.1 covers lawfulness separately. Article 5(2) provides the basis for accountability, although the original heading refers to Article 5(1)(a)–(f). Record validation, T-ID and EVID for each measure separately [COMPLETE].

**SYN:** Use [INFO-01/T26](09-firemny-postup-a-prilohy.md#info-01) and the [rights matrix/T03](09-firemny-postup-a-prilohy.md#k05) to show coverage of transparency and rights. Successful security tests cannot replace this evidence. Carry references and gaps into EVID and G01/G05. **REF:** GDPR 7,12–22,35(7); WP248 Annex 2, p. 22.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T18/R1/C1–C4; T18/R2/C1–C4; T18/R3/C1–C4; T18/R4/C1–C4; T18/R5/C1–C4; T18/R6/C1–C4; T18/R7/C1–C4; T18/R8/C1–C4; T18/R9/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 27; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1),(2).

<a id="s-2.3.b"></a>

#### 2.3.b Measures supporting the exercise of data subjects’ rights

<a id="f31"></a>

**F31 — Clear information (SYN)**

What will people learn about purposes, sources, recipients, memory, retention periods, rights and relevant automated decision-making? When and where?

**Record:** Group and direct or indirect collection → notice, version, channel and timing → exception and reasons → comprehension test and evidence [COMPLETE]. Assess Article 13(3) or 14(4) separately for each new purpose.

**Original information fields in this adaptation. Repeat as needed.**

| Right or group in original form | Measures and reference | Suitability and effectiveness | Implementation status |
| --- | --- | --- | --- |
| Information, Articles 12–14 | F31 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Access and portability, Articles 15, 20 | F32 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Rectification and erasure, Articles 16, 17, 19 | F32 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Objection and restriction, Articles 18, 19, 21 | F32 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Solely automated decisions, Article 22 | F33 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |

**SYN:** Complete [K04 and INFO-01](09-firemny-postup-a-prilohy.md#k04) for each group, including third parties. The worksheet includes an Article 13/14 checklist, deadlines, conditional exceptions and the [T26](03-katalog-opatreni-a-testov.md#t26) accessibility and comprehension protocol. A chatbot alert alone is insufficient as a full notice. Specify text, version, group, channel, timing and evidence [COMPLETE]. For relevant Article 22 decisions, include an explanation of what actually happened under F33/K06. **REF:** GDPR 12–15; CJEU-C203 paras. 58–66,69–76 and operative part; ICO-TOOL I50,I64 for practical inspiration only.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T19/R1/C1–C4; T19/R2/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 28; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 12–14; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.B, p. 36; [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I50,I64.

<a id="f32"></a>

**F32 — Exercising rights throughout the chain (SYN)**

How can someone exercise each applicable right, and how are the resulting changes applied to memory, outputs, indexes and recipients?

**Record:** Right and conditions → channel and proportionate identity checks → owner and deadline → internal and supplier steps → exception and legal reasons → T03 evidence [COMPLETE]. Cover Articles 12 and 15–21. Assess the conditions for portability and erasure before assuming they apply.

**SYN:** For each right, complete [K05 – legal conditions and exercise of rights matrix](09-firemny-postup-a-prilohy.md#k05) or cite the precise location in a current internal policy with equivalent content. Reach separate conclusions on Articles 11/12, 15, 16/17, 18/19, 20 and 21. For Article 23 restrictions, identify the specific legislative measure. Give legal and factual reasons for N/A. A supplier’s contractual or technical inability alone cannot justify an exception. T03 must cover all applicable cases, including objection, conditional portability and withdrawal of consent under F36. **REF:** GDPR 11–12,15–21,23,28(3)(e).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T19/R1/C1–C4; T19/R3/C1–C4; T19/R4/C1–C4; T19/R5/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 28; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 11,12,15–21; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.E, pp. 38–39.

<a id="f33"></a>

**F33 — Separate Article 22 assessment (SYN)**

At each decision point, is the decision based solely on automated processing and does it produce legal or similarly significant effects? If so, which Article 22(2) exception and safeguards apply and are met? If not, what supports this finding?

**Record:** Decision and effects → automation throughout the workflow → actual human authority, competence and time to change the outcome → Article 22(1) yes or no and evidence → Articles 22(2), 22(3) and 22(4) as applicable → information under Articles 13(2)(f), 14(2)(g) and 15(1)(h) → T05 [COMPLETE]. Assess any security confirmation of an action separately. The source cites recital 71 in the version corrected in 2018.

**SYN:** Complete the full [K06 decision record](09-firemny-postup-a-prilohy.md#k06). If Article 22(1) applies, the general prohibition is lifted only if an Article 22(2) exception is met. These cover necessity for entering into or performing a contract between the data subject and controller, specific authorisation by Union or Member State law with safeguards, or explicit consent. Do not wait for an objection. Article 6(1)(f) alone is no exception under Article 22(2). For Article 22(2)(a) or (c), ensure at least the rights to obtain human intervention by the controller, express a point of view and contest the decision under Article 22(3). For (b), apply the safeguards in the relevant law. For Article 9(1) data, demonstrate Article 9(2)(a) or (g) and suitable measures under Article 22(4) separately. Another Article 9(2) exception alone is insufficient. Apply G01 if the exception or safeguards are missing.

T05 distinguishes meaningful human review before an effect occurs from subsequent safeguards for a permitted automated decision. Provide a practical explanation of the actual procedure, data used, their influence on the specific result, its significance and envisaged consequences. Record supplier evidence and a sample [COMPLETE]. Do not have a model invent reasons after the fact. Trade secrets or other people’s data cannot justify blanket withholding. In a relevant dispute, make protected information available to the competent authority or court to balance rights. This does not require the entire algorithm or internal reasoning. Complete F09 separately even if the answer to Article 22(1) is “no”. **REF:** GDPR 22(1)–(4),13(2)(f),14(2)(g),15(1)(h),35(3)(a); WP251 ch. IV, pp. 19–21,25–26; CJEU-C203 paras. 58–66,69–76 and operative part.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T19/R1/C1–C4; T19/R6/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 28; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 22(1)–(4); recital 71; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, pp. 39–40; [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) block 1, recital 71, fifth and sixth sentences; OJ p. 2/PDF 1.

<a id="s-2.3.c"></a>

#### 2.3.c Measures supporting compliance with other GDPR requirements

<a id="f36"></a>

**F36 — Consent and other contextual conditions (SYN)**

If relying on consent, how do you demonstrate validity and withdrawal? Which additional national or sector-specific rules apply?

**Record:** Purpose and conditions under Article 7 and, where applicable, Article 8 → validity, withdrawal and evidence [COMPLETE]. Specific national requirements under Articles 9(4), 10, 35(4)/(5), 36(5) and sector law [COMPLETE with precise verified sources or N/A].

**Original information fields in this adaptation. Repeat as needed.**

| Original requirement in sequence | Measures and reference | Suitability and effectiveness | Implementation status |
| --- | --- | --- | --- |
| Giving and withdrawing consent, Article 7 | F36 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Relationships with processors, Article 28 | F34 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |
| Transfers, Chapter V | F35 [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |

**SYN:** Document a freely given, specific, informed and unambiguous indication of wishes. Cover evidence under Article 7(1), distinguishability under 7(2), information and equally easy withdrawal under 7(3), conditionality under 7(4), and consequences of refusal or withdrawal. See [K03](09-firemny-postup-a-prilohy.md#k03). Check Article 8 only where applicable, using the specific national age threshold. Processing children’s data alone does not trigger it. Assess Articles 23, 88, 89 and other national or sector-specific provisions for the actual country, sector and purpose. Give the exact source and date or justify N/A. The form’s language does not determine applicable national law. **REF:** GDPR 4(11),7–10,23,88–89; [K01/K03](09-firemny-postup-a-prilohy.md#k01).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T20/R1/C1–C4; T20/R2/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 29; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 7,8,9(4),10,35(4)–(5),36(5).

<a id="f34"></a>

**F34 — Instructions and processor contracts (SYN)**

Does the contract reflect actual flows and cover all Article 28 requirements, including assistance with rights, DPIAs, incidents and termination?

**Record:** Entity, contract and version → instructions → sub-processor authorisations and changes → confidentiality and security → assistance → audits and information → return or erasure → departures → T01 evidence [COMPLETE].

**SYN:** Complete the full Article 28 check in [K07](09-firemny-postup-a-prilohy.md#k07). Cover sufficient guarantees, a binding written arrangement specifying subject matter, duration, nature, purpose, data, data subjects, rights and obligations, Article 28(3)(a)–(h), immediate notice of instructions the processor considers unlawful, authorisation of the sub-processing chain, changes and opportunity to object, and the same obligations and liability under Article 28(4). A contract to process on instructions does not authorise the supplier’s own training. Distinguish client-side measurements from supplier claims as in F20. **REF:** GDPR 28(1)–(4),(9)–(10); EDPB-ROLES07 paras. 73–82,150–158.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T20/R1/C1–C4; T20/R3/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 29; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 28(1)–(4),(9),29.

<a id="f35"></a>

**F35 — Transfers to third countries (SYN)**

Which flow or disclosure requires assessment under Chapter V, and which mechanism and associated safeguards will be used?

**Only where the certification route is chosen.** For transfers relying on an approved certification mechanism under Article 46(2)(f), also document the binding and enforceable commitments of the controller or processor in the third country to apply appropriate safeguards, including data subjects’ rights. For entities outside the scope of the Regulation under Article 3, specifically verify commitments through contractual or other legally binding instruments under Article 42(2) as corrected in the source language. Which instrument, parties, scope and evidence demonstrate compliance? A certificate alone is insufficient. Technical attestation, CAS or ordinary ISO/SOC evidence alone cannot establish this legal mechanism. If another valid transfer route applies, mark this item N/A and document the conditions of that route.

**Record:** Flow, recipient and country including support and onward recipients → Article 44 legal assessment → Article 45/46/47 mechanism or applicable Article 49 derogation and conditions → evidence of effectiveness and contracts → remaining risks [COMPLETE]. Data centre location alone does not cover all access. **Conditional check where the above route applies** — legal instrument, parties, scope and commitments including data subjects’ rights → legal assessment of enforceability → evidence matching the recipient and actual flow [COMPLETE or give reasons for N/A].

**SYN:** Complete [K08 – Chapter V](09-firemny-postup-a-prilohy.md#k08) for each flow. Identify exporter, importer, roles, disclosure to another party including remote access, countries and onward transfers. The GDPR applying to the importer does not itself exclude Chapter V. For movement without another party, justify the legal conclusion and separately address security outside the EEA. Under Article 45, identify the current decision, its scope and coverage of the recipient. Under Articles 46/47, document the instrument, parties, flows, effective rights and remedies, relevant third-country law and practice, public authority access and necessary supplementary measures and evidence. Signing alone cannot establish effectiveness. Under Article 49, identify the specific derogation and all conditions. Avoid blanket reliance on it for regular operational transfers. For explicit consent, cover risks from the absence of adequacy or safeguards. For last-resort reliance on Article 49(1), second subparagraph, address all additional conditions, notification to the authority and information to the individual. Assign responsibility for keeping this current and specify the suspension trigger [COMPLETE]. If necessary protection cannot be ensured, prevent the affected transfer from starting or suspend it under G01. This method imposes no universal SCC, uniform TIA or certification requirement. The original conditional Article 42(2)/46(2)(f) check above remains. **REF:** GDPR 44–49; EDPB-TRANSFER05 section 2, pp. 7–10; EDPB-TRANSFER01 paras. 28–34,48–49.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T10/R3/C2/P16–P18; T20/R1/C1–C4; T20/R4/C1–C4; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 29; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 44–49; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.I, p. 45; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) Art. 42(2), print/PDF 38; Art. 46(2)(f), print/PDF 43; [GDPR-CORR-2021](04-register-zdrojov.md#gdpr-corr-2021) sole Slovak block, Art. 42(2), last sentence; OJ p. 35/PDF 1.

<a id="s-2.3.d"></a>

#### 2.3.d Measures supporting data protection by design and by default

<a id="f37"></a>

**F37 — Design and defaults (SYN)**

How do design and defaults limit data volume, extent of processing, retention, accessibility, memory and autonomy to what is needed?

**Record:** Design choice or default → purpose → reasons → enforcement outside the agent → C-ID/T-ID → status and evidence [COMPLETE].

**Original information fields in this adaptation. Repeat as needed.**

| Requirement | Measures | Suitability and effectiveness | Implementation status |
| --- | --- | --- | --- |
| Article 25 | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T21/R1/C1–C4; R2–R3; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 30; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 25; [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.H, pp. 44–45.

<a id="s-2.3.e"></a>

#### 2.3.e Measures supporting security of processing

<a id="f38"></a>

**F38 — Security appropriate to risk (SYN)**

How do you ensure confidentiality, integrity, availability, resilience and recovery, and regularly check the effectiveness of safeguards?

**Record:** Risk to people → required security objective → C-ID/T-ID → status → test result and limits → evidence and owner [COMPLETE]. Justify isolation and restrictions for this deployment. C23 is not universally required.

**Original information fields in this adaptation. Repeat as needed.**

| Requirement | Measures | Suitability and effectiveness | Implementation status |
| --- | --- | --- | --- |
| Article 32 | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |

**SYN:** Use the [common test protocol](09-firemny-postup-a-prilohy.md#test-protokol). For R24, distinguish [T25 – model memorisation](03-katalog-opatreni-a-testov.md#t25) from T18 for RAG and memory. For availability tests T13/T14/T22, set capacity and recovery limits in advance based on harm to people, then measure recovery time and data loss. Never invent results. Record untested or inconclusive critical cases under G03. **REF:** GDPR 32(1)(b)–(d),35(7); CAISI 4.2.3, p. 23.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T22/R1/C1–C4; R2–R3; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 31; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 32(1)–(4); [CAISI](04-register-zdrojov.md#caisi) §1.1, pp. 6–8; §4.3, pp. 25–26.

<a id="f39"></a>

**F39 — Incidents and recovery (SYN)**

How will you detect an incident, stop its effects and assess obligations following a personal data breach?

**Record:** Detection → owner and containment → evidence → assessment under Articles 33 and 34 including deadlines and exceptions → documentation → remediation → conditions for resumption [COMPLETE]. A blocked attempt is not automatically a reportable breach.

**SYN:** Distinguish new requests, child tasks, external queues, actions already accepted and completed or irreversible effects. Stopping cannot guarantee retrieval of data already sent or rollback. Record the recipient’s confirmed state, remaining effects and remedies in T13/F48. Use [K09](09-firemny-postup-a-prilohy.md#k09) to record detection and when the controller became aware of the breach. The processor notifies the controller without undue delay. Unless the breach is unlikely to pose a risk to rights and freedoms, the controller notifies the supervisory authority without undue delay and, where feasible, within 72 hours of awareness. Document reasons for non-notification or delay and any information supplied in stages. Where high risk is likely, inform the person without undue delay under Article 34, assessing Article 34(3) and any alternative communication precisely. Document each breach under Article 33(5). Articles 33, 34 and 36 use different thresholds. Do not routinely wait for the investigation to end. **REF:** GDPR 4(12),33–34; AEPD-AI VII.E, p. 66; CAISI 4.1.4–6, pp. 21–22,4.2.5–6, p. 24.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T22/R1/C1–C4; R2–R3; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 31; print p. 9/PDF 10; [GDPR](04-register-zdrojov.md#gdpr) Art. 4(12),33,34; [CAISI](04-register-zdrojov.md#caisi) §4.1.4–6, pp. 21–22.

<a id="s-3"></a>

## 3 Necessity and proportionality considerations

<a id="s-3.1"></a>

### 3.1 Impact of processing on data subjects’ rights and freedoms

<a id="f40"></a>

**F40 — Effects of the proposed design (SYN)**

What interference with rights and freedoms occurs even when the system works exactly as designed? Assess the extent of monitoring, inferences, power relations, unequal effects and freedom of choice.

**Record:** Type N scenarios from the catalogue or your own → people and data → permitted mechanism → interference or harm → affected right → evidence and uncertainty [COMPLETE]. Transfer all relevant scenarios to 4.1.c. Explicitly distinguish **the threat inherent in the design, how it materialises and the risk source**. Complete the five-column register below.

**Original information fields in this adaptation. Repeat as needed.**

| ID | Threat | How it materialises | Risk source | Impact on rights and freedoms |
| --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T23/R1/C1–C5; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 32; print p. 10/PDF 11; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(7)(b),(c); recital 75,90–91; [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS (see mapping in the register).

<a id="s-3.2"></a>

### 3.2 Assessing necessity of processing

<a id="f41"></a>

**F41 — Effectiveness and less intrusive alternatives (SYN)**

Can the processing achieve its specific purpose and is the chosen extent necessary? Which equally effective, less intrusive alternative did you examine?

**Record:** Purpose → evidence of effectiveness → alternative without AI, without agent autonomy, with less data or using a local query → comparability of results → reasons for the choice and uncertainty → T06 [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T24/R1/C1; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 33; print p. 10/PDF 11; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(c),35(7)(b); [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I32.

<a id="s-3.3"></a>

### 3.3 Assessing proportionality of processing

<a id="f42"></a>

**F42 — Proportionality of the interference (SYN)**

Once necessity is established, are the benefits demonstrable and proportionate to the interference with rights and freedoms? Which forms of interference remain unacceptable even with a technically secure solution?

**Record:** Benefits and beneficiaries → interference and people affected → vulnerability and expectations → safeguards and alternatives → reasons for proportionality or redesign → decision-maker [COMPLETE]. Neither commercial benefit nor low cyber risk replaces legal assessment.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T25/R1/C1; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 34; print pp. 10–11/PDF 11–12; [GDPR](04-register-zdrojov.md#gdpr) Art. 5,35(7)(b); recital 75,90–91.

<a id="s-4"></a>

## 4 Risk assessment and management

<a id="s-4.1"></a>

### 4.1 Risk assessment and management

<a id="s-4.1.a"></a>

#### 4.1.a Impacts on rights and freedoms arising from non-standard, accidental, unlawful or abnormal events

<a id="f43"></a>

**F43 — Deviations and threats (SYN)**

Which errors, attacks, mistakes or supplier failures could lead to unauthorised access, unwanted changes, loss of data or other harm to people?

**Record:** Type U scenarios → source and event → data and people → effect → right or freedom → existing boundaries → uncertainty [COMPLETE]. Include tools, memory, sub-agents and permitted APIs. Carry these into 4.1.c alongside type N. Distinguish **the threat, how it materialises and the risk source** explicitly. The register below has five logical columns despite the original merged heading.

**Original information fields in this adaptation. Repeat as needed.**

| ID | Threat | How it materialises | Risk source | Impact on rights and freedoms |
| --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[108]/P81; T26/R1/C1–C4; R2/C1–C5; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 35; print p. 11/PDF 12; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(7)(c),32(2); [CAISI](04-register-zdrojov.md#caisi) §4.3.1–3, p. 25.

<a id="s-4.1.b"></a>

#### 4.1.b Method

<a id="f44"></a>

**F44 — Method approved in advance (SYN)**

How do you assess likelihood, severity and uncertainty? Who determines which risks are unacceptable without obscuring extreme impacts?

**Record:** Method, version and time horizon → level descriptions → evidence standards → vulnerability and cumulative effects → decision rules and owner [COMPLETE]. You may use qualitative levels of low, medium, high and critical with local definitions. This is a SYN suggestion, with no binding scale. Never average away a very severe impact because likelihood is low. Record separately the risk metrics [COMPLETE], prioritisation method [COMPLETE], acceptance levels [COMPLETE] and reference and version of any established method used [COMPLETE].

**SYN:** Before assessment, choose either an approved internal method with name, version, reference, full definitions and rules [COMPLETE] or the adapted and formally adopted [optional SYN-M1 reference model](09-firemny-postup-a-prilohy.md#syn-m1) with Z/P definitions and rules for uncertainty, prioritisation and acceptance. Record adoption, time horizon, contextual examples and authorised role [COMPLETE]. The matrix cannot determine the Article 36 legal threshold. Assess lawfulness and necessity separately. **REF:** GDPR 35–36; WP248 III.D.c and III.E; EDPB-NEWS.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T27/R1/C1/P1; T27/R1/C1/P2; T27/R1/C1/P3; T27/R1/C1/P4; T27/R1/C1/P6; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 36; print p. 11/PDF 12; [GDPR](04-register-zdrojov.md#gdpr) recital 76; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 38 and note 9; print p. 12/PDF 13; [CNIL-PIA3](04-register-zdrojov.md#cnil-pia3) §1.5–1.6, print pp. 4–6/PDF 9–11.

<a id="s-4.1.c"></a>

#### 4.1.c Assessment of inherent risk

<a id="f45"></a>

**F45 — Initially planned safeguards (SYN)**

Which precisely defined initial set of safeguards is included in the inherent risk assessment, and what is its status?

**Record:** Baseline ID and version → C-ID or other safeguard → planned, partly implemented or implemented → separate validation result → assumptions → evidence or missing evidence [COMPLETE]. The baseline is a design assumption. Verify implementation separately.

**SYN:** For this phase, identify critical safeguards and give reasons. A safeguard is critical if lawfulness, necessary protection of people or a material assumption underlying acceptance of risk cannot be justified without it. Record prevention, detection or response and how the safeguard reduces the cause or harm. Keep planning, implementation and validation separate. For required tests, use the [protocol](09-firemny-postup-a-prilohy.md#test-protokol) and record the result and EVID-ID. If a critical safeguard is unsubstantiated, G03 blocks the start. **REF:** GDPR 35(7)(d),32; EDPB-E 27,41–44; CAISI 4.3.3, p. 25.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T28/R1/C1–C7; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 37; print pp. 11–12/PDF 12–13; [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 27,41; print p. 9,12/PDF 10,13.

<a id="f46"></a>

**F46 — Combined inherent risk register (SYN)**

What is the inherent risk for each scenario from both 3.1 and 4.1.a given this initial set of planned safeguards?

**Record:** Complete the common register below. Record likelihood, severity, outcome, uncertainty and reasons for each scenario. Address unacceptable risks before starting. An empty estimate cannot establish low risk. **Factors modifying the estimate** for each scenario and their effect [COMPLETE]. **Risk level and acceptance decision** recorded separately [COMPLETE]. Optional visualisation or link [COMPLETE or N/A].

**Original information fields in this adaptation. Repeat as needed.**

| ID | Scenario from 3.1 or 4.1.a | Likelihood | Severity | Modifying factors | Risk level | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**SYN:** Keep one authoritative set of local risk records here or in a controlled annex [COMPLETE with location, version and owner]. Complete the following record once per local scenario of either type N or U. F46/F48 summaries and catalogue 02 use its ID, version, date and current conclusion. Keep only relevance and a reference in the catalogue to avoid conflicting assessments. Reflect changes to evidence or safeguards in the record, residual risk summary and decision. **REF:** GDPR 35(7); [single record](09-firemny-postup-a-prilohy.md#rizikova-karta).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[114]/P85; T28/R1/C1–C7; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 37,38,39,40; print pp. 11–12/PDF 12–13; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(7)(c); [WP248](04-register-zdrojov.md#wp248) III.D.c; Annex 2, p. 22; [CNIL-PIA1](04-register-zdrojov.md#cnil-pia1) §3, print pp. 6–7/PDF 8–9.

**Repeatable risk record – SYN.** Copy for each scenario from 3.1 **and** 4.1.a. Adapt the catalogue suggestion to the actual operation. It establishes neither occurrence nor a particular level of risk.

| Field | Details |
| --- | --- |
| Local ID / catalogue / type / source section | [COMPLETE] / R-ID or your own / N or U / 3.1 or 4.1.a |
| People, data, purpose and decisive flow | [COMPLETE] |
| Specific cause or event and consequence for a right or freedom | [COMPLETE — separate technical consequences from harm to a person] |
| Initial set of safeguards / baseline version / status | [COMPLETE — C-ID and planned/partly implemented/implemented, with validation separate] |
| Inherent severity and reasons | [COMPLETE — impacts, duration, reversibility, vulnerability and cumulative effects] |
| Inherent likelihood, time horizon and reasons | [COMPLETE — opportunities for access, frequency, assumptions and evidence] |
| Modifying factors / inherent level / acceptance / uncertainty | [COMPLETE — no automatic reduction for an unexplained planned safeguard] |
| Legal conditions and G-ID | [COMPLETE — a numerical score cannot remedy a legal deficiency] |
| Additional safeguards / owner / deadline / privacy side effects | [COMPLETE] |
| T-ID / predefined criterion / configuration / test scope | [COMPLETE] |
| Result / EVID-ID / date / independent verifier | [COMPLETE — pass, fail, not performed or inconclusive] |
| Residual severity and likelihood / reasons / uncertainty | [COMPLETE — specify projected or verified status] |
| Does high risk remain? / F56 and G04 | [COMPLETE — yes, no or uncertain, with reasons and next steps] |
| Risk owner / decision-maker / decision / date | [COMPLETE — record the controller’s decision and response to DPO advice separately] |
| Monitoring / review deadline / trigger / condition for resumption | [COMPLETE] |

**REF (SYN):** EDPB-E paras. 32,35–44 (print pp. 10–13/PDF 11–14); GDPR 35(7),36; WP248 Annex 2, p. 22; CAISI §4.3.4–5, p. 26. **Inherent** here means the estimate with the initial set of planned safeguards under EDPB-E 37. **Residual** is the revised estimate after additional safeguards under 42–43. Projections do not establish validation.

<a id="s-4.2"></a>

### 4.2 Action plan

<a id="s-4.2.a"></a>

#### 4.2.a Additional mitigating measures

<a id="f47"></a>

**F47 — Additional safeguards (SYN)**

Which additional technical, organisational or legal measures address each scenario, and why are they suitable and effective?

**Record:** R-ID → additional C-ID and description → effect on specific cause or impact → implementation → T-ID → evidence → new side effects on rights → owner and deadline [COMPLETE]. Implementation status in the original form — planned / partly implemented / implemented [COMPLETE]. **Validate effectiveness separately** — result, T-ID and EVID [COMPLETE].

**Original information fields in this adaptation. Repeat as needed.**

| ID | Measure and type | Risks from 4.1.c | Suitability and effectiveness | Implementation status |
| --- | --- | --- | --- | --- |
| [COMPLETE] | Technical/legal or contractual/organisational with description [COMPLETE] | [COMPLETE] | [COMPLETE] | planned/partly implemented/implemented [COMPLETE] |

**SYN:** For this phase, identify critical safeguards and give reasons. A safeguard is critical if lawfulness, necessary protection of people or a material assumption underlying acceptance of risk cannot be justified without it. Record prevention, detection or response and how the safeguard reduces the cause or harm. Keep planning, implementation and validation separate. For required tests, use the [protocol](09-firemny-postup-a-prilohy.md#test-protokol) and record the result and EVID-ID. If a critical safeguard is unsubstantiated, G03 blocks the start. **REF:** GDPR 35(7)(d),32; EDPB-E 27,41–44; CAISI 4.3.3, p. 25.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[119]/P89; T29/R1/C1–C5; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 41; print p. 12/PDF 13; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(7)(d),25,32.

<a id="s-4.2.b"></a>

#### 4.2.b Assessment of residual risk

<a id="f48"></a>

**F48 — Residual risk and limits of evidence (SYN)**

What risk remains after additional safeguards? Is the estimate a projection or is it supported by implementation and validation of the specific configuration?

**Record:** R-ID → additional safeguards → verified or projected status → severity, likelihood and uncertainty → evidence and limitations → high risk yes, no or uncertain with legal reasons → decision [COMPLETE]. Apply G04. Internal acceptance alone cannot resolve high unmitigated risk. **Residual risk level** [COMPLETE]. **Acceptance and its legal limits under G04** [COMPLETE].

**Original information fields in this adaptation. Repeat as needed.**

| ID | Reassessed scenario | Additional safeguards | Residual likelihood | Severity | Risk level | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] | [COMPLETE] |

**SYN:** Base the finding on high residual risk on specific harm, severity, likelihood, uncertainty, vulnerability, extent and duration, and demonstrated effectiveness of necessary safeguards. Risk appetite or a green score alone is insufficient. For “uncertain”, identify missing evidence and decide whether the conditions can reasonably be demonstrated without it. A material gap in lawfulness or necessary mitigation keeps the affected phase on hold under G01/G03. Uncertainty is neither automatically high nor low. The summary draws on the single current F46 record, its version and date. A projected estimate still needs validation. **REF:** GDPR 35(7),36; WP248 pp. 14–15,18–19; [decision rule](09-firemny-postup-a-prilohy.md#rozhodnutie).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T30/R1/C1–C7; R2; [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 42,43; print pp. 12–13/PDF 13–14; [GDPR](04-register-zdrojov.md#gdpr) Art. 36(1); [WP248](04-register-zdrojov.md#wp248) III.E, pp. 18–19.

<a id="s-4.2.c"></a>

#### 4.2.c Plan

<a id="f49"></a>

**F49 — Implementation plan (SYN)**

Who implements each safeguard, when, with what evidence, and who confirms that conditions are met before processing?

**Record:** Action ID → R-ID/C-ID → owner → deadline → dependency → status → T-ID and criterion → evidence → verifier → date → start condition [COMPLETE — repeat the row]. Separate link to a detailed external plan or annexes [COMPLETE or N/A].

**SYN:** For this phase, identify critical safeguards and give reasons. A safeguard is critical if lawfulness, necessary protection of people or a material assumption underlying acceptance of risk cannot be justified without it. Record prevention, detection or response and how the safeguard reduces the cause or harm. Keep planning, implementation and validation separate. For required tests, use the [protocol](09-firemny-postup-a-prilohy.md#test-protokol) and record the result and EVID-ID. If a critical safeguard is unsubstantiated, G03 blocks the start. **REF:** GDPR 35(7)(d),32; EDPB-E 27,41–44; CAISI 4.3.3, p. 25.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[125]/P93; T31/R1/C1/P1; T31/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 44; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 32(1)(d),35(7)(d); [CNIL-PIA2](04-register-zdrojov.md#cnil-pia2) §4.1, print pp. 21–24/PDF 22–25; [CNIL-PIA1](04-register-zdrojov.md#cnil-pia1) §4, print p. 8/PDF 10.

<a id="f50"></a>

**F50 — Lifecycle and retesting (SYN)**

Which changes or monitoring results will trigger suspension, retesting, DPIA review and a new decision?

**Record:** Model, harness, tool, permission, purpose, memory, retention, data, group of people, supplier, country, incident or new vulnerability → trigger → owner → scope of retest or review → condition for resumption [COMPLETE]. Periodic risk-based review date [COMPLETE]. External reference for monitoring, review and update details [COMPLETE or N/A].

**SYN:** Triggers also include remote behaviour or policy changes under an unchanged alias, altered supplier claims, retention or access and signs of a compromised component. Map signal → owner → restriction or suspension → T21 retest scope → renewed F48/G/F57 [COMPLETE]. A local hash cannot establish the identity of remote model weights. **REF:** GDPR 24(1),35(11); CAISI 1.1, p. 8 and 4.3.5, p. 26; AEPD-AI VII.F, pp. 70–71.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[125]/P93; T31/R1/C1/P1; T31/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 44; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 24(1),35(11); [CAISI](04-register-zdrojov.md#caisi) §4.3.4–5, p. 26.

<a id="s-5"></a>

## 5 Involvement of stakeholders

<a id="s-5.1"></a>

### 5.1 Advice of the data protection officer (DPO)

<a id="f51"></a>

**F51 — DPO advice (SYN)**

If a DPO has been designated, when were they involved and what advice did they give on methodology, necessity, risks, safeguards and the decision?

**Record:** DPO, date and version of advice → recommendations and reservations → evidence available to the DPO [COMPLETE]. If no DPO was designated, state the facts and relevant legal assessment.

**SYN:** Document timely DPO involvement, available information and resources and monitoring of the DPIA. The DPO must be free from conflicts of interest and instructions on what their professional conclusions should be. Record practical arrangements for independence and conflicts [COMPLETE]. Record the controller’s decision and F52 response separately. If no DPO was designated but a similar advisory function exists under F01, include that function’s views, conclusions and recommendations as requested by the original EDPB field. This neither confers DPO status nor fulfils any duty to designate a DPO under Article 37 or applicable law. **REF:** GDPR 35(2),38(1)–(3),(6),39(1)(c); WP248 pp. 14–15; EDPB-T T32/R1/C1/P1; EDPB-E 45.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T32/R1/C1/P1; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 45; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(2),38,39(1)(c); [WP248](04-register-zdrojov.md#wp248) III.D.b, pp. 14–15.

<a id="f52"></a>

**F52 — Controller’s response (SYN)**

How did the controller respond to each recommendation from the DPO and justify any disagreement?

**Record:** Recommendation → accepted, partly accepted or rejected → reasons → change made and evidence → decision-maker and date [COMPLETE]. The controller remains accountable after receiving DPO advice.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T32/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 46; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 24,35(2); [WP248](04-register-zdrojov.md#wp248) III.D.b, p. 15.

<a id="s-5.2"></a>

### 5.2 Views of data subjects or their representatives

<a id="f53"></a>

**F53 — Appropriateness of seeking views (SYN)**

Is it appropriate to seek the views of data subjects or their representatives? How will you account for diversity and vulnerability among groups?

**Record:** Group or representative → method, timing and scope → protection of interests and security → views obtained or specific reasons why consultation would be inappropriate or impossible [COMPLETE]. Seeking views is distinct from relying on consent as a legal basis.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T33/R1/C1/P1; T33/R1/C1/P2; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 47; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(9); [WP248](04-register-zdrojov.md#wp248) III.D.b, p. 15.

<a id="f54"></a>

**F54 — Evaluating views (SYN)**

How did the views shape the design and what reasons were given for reaching a different decision?

**Record:** View or problem → response → adjustment → evidence → unresolved point and reasons [COMPLETE].

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T33/R1/C1/P1; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 48; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 35(9); [WP248](04-register-zdrojov.md#wp248) III.D.b, p. 15.

<a id="s-6"></a>

## 6 Conclusion and decision

<a id="f55"></a>

**F55 — Decision conditions (SYN)**

What is the outcome of G01–G06 and which conditions must be met before processing starts or resumes?

**Record:** Outcome — abandon or redesign, prior consultation, proceed, or proceed only after verifying conditions. Owner, evidence and deadline for each condition [COMPLETE]. The controller makes the decision independently of the test or supplier.

**SYN:** Complete the [common decision rule and G closure record](09-firemny-postup-a-prilohy.md#rozhodnutie). For each of G01–G06 record applicability (yes, no or uncertain), result (clear, blocked or unsubstantiated), scope, phase, current evidence, owner, date and closure condition. N/A requires factual and legal grounds. Missing information or outdated law cannot justify N/A. “Proceed” applies only to the specified phase and configuration with no applicable obstacle or unsubstantiated condition. “Proceed only after verifying conditions” does not authorise starting that phase with personal data. Analysis complete / conditional decision without permission to start / specific phase authorised [SELECT]. Assess F48 uncertainty on its merits. No internal exception can override G04. **REF:** GDPR 24,35–36; WP248 Annex 2, p. 22. Status labels are SYN.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T34/R1/C1/P2; T34/R1/C1/P4–P6; T34/R1/C1/P7; T34/R1/C1/P9; T34/R1/C1/P11–P13; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 49; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 24,35,36; [WP248](04-register-zdrojov.md#wp248) III.E, pp. 18–19.

**Decision conditions – SYN.** Record status, evidence, owner and means of closure. Tests supplement the legal assessment.

| ID / topic | Trigger | Procedure | Status / evidence / owner | Source |
| --- | --- | --- | --- | --- |
| <a id="g01"></a>G01 — Lawfulness and legal conditions | Missing valid purpose, legal basis, applicable Article 9/10/22 condition, instruction, contract or transfer safeguard required for this processing. **Additional check** — only for the Article 46(2)(f) certification route, missing binding and enforceable recipient commitments. For entities outside Article 3, check specifically for missing commitments or instruments under corrected Article 42(2). | Redesign or do not start the affected processing. Neither scores nor tests replace a missing legal condition. | [COMPLETE] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 5,6,9,10,22,28,44–49; [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 22–31; print pp. 8–9/PDF 9–10; [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) Art. 42(2), print/PDF 38; Art. 46(2)(f), print/PDF 43; [GDPR-CORR-2021](04-register-zdrojov.md#gdpr-corr-2021) sole Slovak block, Art. 42(2), last sentence; OJ p. 35/PDF 1. |
| <a id="g02"></a>G02 — Necessity and proportionality | Necessity or proportionality of the chosen interference has not been demonstrated. | Change the scope or design, choose a proportionate alternative or abandon the proposal. | [COMPLETE] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(c),35(7)(b); [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 33–34; print pp. 10–11/PDF 11–12. |
| <a id="g03"></a>G03 — Implementation and effectiveness of necessary safeguards | A critical safeguard is merely planned, a test failed, was omitted, was inconclusive or unobservable, or the evidence does not cover the current configuration and variant. | Require implementation and verification before starting or resuming. Mark the estimate as projected and update the risk. | [COMPLETE] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 32(1)(d),35(7)(d); [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 27,41–44; print pp. 9,12–13/PDF 10,13–14. |
| <a id="g04"></a>G04 — High residual risk without sufficient mitigation | The DPIA shows high risk the controller cannot sufficiently mitigate, or Article 36(5) applies. | Follow Article 36 before processing. Start only after resolving prior consultation and taking account of the authority’s advice or action and other legal conditions. Internal sign-off cannot resolve this risk. | [COMPLETE] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 36(1)–(3),(5); [WP248](04-register-zdrojov.md#wp248) III.E, pp. 18–19. |
| <a id="g05"></a>G05 — Completeness of the DPIA and involvement of people | Missing mandatory Article 35(7) content, necessary information or rights documentation, advice from a designated DPO, or assessment of whether to seek people’s views and how to respond. | Do not close this DPIA or authorise a dependent phase until required content is supplied. Record gaps, reasons and responses. Seek views where appropriate. This creates no general consent requirement. | [COMPLETE] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 35(2),(7),(9); [WP248](04-register-zdrojov.md#wp248) III.D.b, pp. 14–15; Annex 2, p. 22. |
| <a id="g06"></a>G06 — Valid scope and lifecycle | The operation has changed beyond the approved scope, remote behaviour or conditions changed even under the same alias, or an agreed trigger or expiry passed without assessment. | Assess changed risk, repeat affected tests and revisit the DPIA where needed. Resume critical actions only when conditions are met. | [COMPLETE] | **REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 24(1),35(11); [CAISI](04-register-zdrojov.md#caisi) §4.3.4–5, p. 26. |

<a id="f56"></a>

**F56 — Prior consultation (SYN)**

Does high risk remain that the controller cannot sufficiently mitigate? Does Article 36(1) or the specific Article 36(5) procedure apply?

**Record:** Conclusion and reasons [COMPLETE]. If yes, document the competent authority, submission and date, information under Article 36(3)(a)–(f) (responsibilities, purposes and means, safeguards, DPO contact, DPIA, further information requested), response from the authority, how it was addressed and status before starting [COMPLETE]. Consultation confers neither general certification of compliance nor automatic authorisation. If national law requires prior authorisation under Article 36(5), document the precise rules and how they are met [COMPLETE]. Distinguish this specific regime from ordinary Article 36(1) consultation.

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) T34/R1/C1/P4–P6; T34/R1/C1/P7; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 49; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 36(1)–(3),(5); [WP248](04-register-zdrojov.md#wp248) III.E, pp. 18–19.

<a id="f57"></a>

**F57 — Reasons and signature (SYN)**

Who decided for the controller on this specific version of the operation, based on what evidence and subject to which limits?

**Record:** Decision, reasons and configuration version → outstanding issues → authority, name, position, date and signature → validity and review trigger → annexes [COMPLETE]. We require reasons as a SYN audit measure even though the explainer treats them as optional.

**SYN:** The decision covers phase, operation, variants and configuration [COMPLETE]. Authoritative set of risk records and EVID register with version [COMPLETE]. Closure of all applicable G checks and critical pre-start conditions with person, date and evidence [COMPLETE]. Person authorised to confirm fulfilment and permitted start date [COMPLETE or explicitly state that starting is not authorised]. Record internal approval of the methodology, completion of analysis and authorisation of processing separately. **REF:** GDPR 5(2),24,35–36; [decision](09-firemny-postup-a-prilohy.md#rozhodnutie).

**REF (SYN):** [EDPB-T](04-register-zdrojov.md#edpb-t) body[136]/P100; T35/R1/C1; [EDPB-E](04-register-zdrojov.md#edpb-e) para. 50; print p. 13/PDF 14; [GDPR](04-register-zdrojov.md#gdpr) Art. 5(2),24.
