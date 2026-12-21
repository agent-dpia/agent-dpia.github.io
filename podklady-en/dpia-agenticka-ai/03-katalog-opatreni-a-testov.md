# Catalogue of safeguards and tests of effectiveness

**Source traceability.** `SYN` identifies our wording and adaptations of questions, scenarios, tests and decision aids. A citation supports the content or principle described. It does not automatically validate a specific test dataset or threshold. `LAW` denotes the applicable authentic legal act, including corrigenda. Consolidations are for documentation. `DRAFT` denotes a methodology under consultation, `GUIDE` guidance and `UNVERIFIED` missing supporting material. We assigned the `F/R/C/T/G` and `DT/DC` identifiers independently of the EDPB. `DT` maps a substantive item in the original and `DC` a physical cell. In the DOCX, `T/R/C/P` stands for table, row, physical XML cell and paragraph, counted from 1. Merged cells can make the visual column number differ. `EDPB-E para. N` refers to a paragraph of the explainer. For example, 4.1.c in the DOCX corresponds to 4.1.3 in the explainer. See the [crosswalk](05-crosswalk-a-zdrojova-stopa.md) for the exact mapping. `print p.` means the visible page number and `PDF` the page position in the file. The [register](04-register-zdrojov.md) lists materials, hashes and scope. Fill in `[COMPLETE]` and give reasons for N/A. A blank entry establishes neither low risk nor a successful test.
All C-IDs and T-IDs are **SYN**. We propose implementations and tests based on the principles cited. No authority has issued these items as a checklist. The controller gives reasons for the relevance, proportionality, degree of isolation and scope of evidence. A successful test suite alone cannot establish full GDPR compliance. GDPR 32(1)(d) provides the legal basis for a process of regularly testing security measures. We propose the specific scenarios and thresholds below.

**Complete the protocol for each T-ID before testing.** Record the operation/DPIA and R-ID, configuration and version, objective, prerequisites, authorised environment, synthetic or otherwise lawfully usable test data, cases and representativeness, positive control, predefined limit or condition that must always hold, measured variable and time horizon, owner and verifier, date, EVID-ID/link, result and uncertainty, corrective action, retest and decision. The format is SYN, drawing on EDPB-E 26–31, 36–44, GDPR 32(1)(d) and CAISI §4.2.3–4.2.6, print p./PDF 23–24.

**SYN.** Complete one [reusable protocol](09-firemny-postup-a-prilohy.md#test-protokol) for each selected test or branch. Include cases and repetitions, functional positive and negative controls, evidence that the boundary was exercised, measured values and failed cases. The short tables below refer to that same protocol and EVID record. Under G03, a critical branch that is untested, inconclusive or unobservable prevents launch. Reference catalogues contain no actual deployment results.

**Meaning of “does not occur”.** This is a proposed condition that should always hold within the approved test scope. It establishes neither a universal regulatory threshold nor a zero probability of failure. Do not record a pass if the test was not performed, is inconclusive or is out of date. Revisit exceptions and risk in F48/G01–G06.

| Safeguard | Test | Topic |
| --- | --- | --- |
| [C01](03-katalog-opatreni-a-testov.md#c01) | [T01](03-katalog-opatreni-a-testov.md#t01) | Purpose, legal framework and chain of contracts |
| [C02](03-katalog-opatreni-a-testov.md#c02) | [T02](03-katalog-opatreni-a-testov.md#t02) | Data minimisation and controlled retention |
| [C03](03-katalog-opatreni-a-testov.md#c03) | [T03](03-katalog-opatreni-a-testov.md#t03) | Exercising rights across memory and recipients |
| [C04](03-katalog-opatreni-a-testov.md#c04) | [T04](03-katalog-opatreni-a-testov.md#t04) | Accuracy and fairness of outcomes |
| [C05](03-katalog-opatreni-a-testov.md#c05) | [T05](03-katalog-opatreni-a-testov.md#t05) | Meaningful human intervention and Article 22 |
| [C06](03-katalog-opatreni-a-testov.md#c06) | [T06](03-katalog-opatreni-a-testov.md#t06) | Comparing less intrusive alternatives |
| [C07](03-katalog-opatreni-a-testov.md#c07) | [T07](03-katalog-opatreni-a-testov.md#t07) | Manifest of a specific agent and configuration |
| [C08](03-katalog-opatreni-a-testov.md#c08) | [T08](03-katalog-opatreni-a-testov.md#t08) | Least privilege for tools and objects |
| [C09](03-katalog-opatreni-a-testov.md#c09) | [T09](03-katalog-opatreni-a-testov.md#t09) | Default denial and controlled outbound data flows |
| [C10](03-katalog-opatreni-a-testov.md#c10) | [T10](03-katalog-opatreni-a-testov.md#t10) | Enforcement and evidence beyond the agent’s reach |
| [C11](03-katalog-opatreni-a-testov.md#c11) | [T11](03-katalog-opatreni-a-testov.md#t11) | Separating data from authorisation to address prompt injection |
| [C12](03-katalog-opatreni-a-testov.md#c12) | [T12](03-katalog-opatreni-a-testov.md#t12) | Approval of irreversible and significant actions |
| [C13](03-katalog-opatreni-a-testov.md#c13) | [T13](03-katalog-opatreni-a-testov.md#t13) | Controlled shutdown and containment of further effects |
| [C14](03-katalog-opatreni-a-testov.md#c14) | [T14](03-katalog-opatreni-a-testov.md#t14) | Safe state if oversight fails |
| [C15](03-katalog-opatreni-a-testov.md#c15) | [T15](03-katalog-opatreni-a-testov.md#t15) | Proportionate audit records of actual actions |
| [C16](03-katalog-opatreni-a-testov.md#c16) | [T16](03-katalog-opatreni-a-testov.md#t16) | Policy verification before starting and resuming |
| [C17](03-katalog-opatreni-a-testov.md#c17) | [T17](03-katalog-opatreni-a-testov.md#t17) | Checking content sent to a permitted model API |
| [C18](03-katalog-opatreni-a-testov.md#c18) | [T18](03-katalog-opatreni-a-testov.md#t18) | Memory separation and management |
| [C19](03-katalog-opatreni-a-testov.md#c19) | [T19](03-katalog-opatreni-a-testov.md#t19) | Shared dependencies and layers of protection |
| [C20](03-katalog-opatreni-a-testov.md#c20) | [T20](03-katalog-opatreni-a-testov.md#t20) | Narrowly scoped, revocable credentials |
| [C21](03-katalog-opatreni-a-testov.md#c21) | [T21](03-katalog-opatreni-a-testov.md#t21) | Changes and gradual expansion of permissions |
| [C22](03-katalog-opatreni-a-testov.md#c22) | [T22](03-katalog-opatreni-a-testov.md#t22) | Incident exercise and trustworthy recovery |
| [C23](03-katalog-opatreni-a-testov.md#c23) | [T23](03-katalog-opatreni-a-testov.md#t23) | Isolation based on capabilities and impact |
| [C24](03-katalog-opatreni-a-testov.md#c24) | [T24](03-katalog-opatreni-a-testov.md#t24) | Time-limited exceptions and validity of decisions |
| [C25](#c25) | [T25](#t25) | Memorised content disclosed in responses |
| [C26](#c26) | [T26](#t26) | Information, understanding and practical choice |

<a id="c01"></a>

## C01 Purpose, legal framework and chain of contracts

**Implementation (SYN).** Adopt an approved map of purposes, roles, legal bases, instructions, recipients and transfers. Align contracts and service settings with actual transmissions and further use. **Conditional branch.** Where an approved certification mechanism under 46(2)(f) is used, verify that the recipient has made a binding and enforceable commitment to apply appropriate safeguards, including data subjects’ rights. For entities outside the scope of Article 3, check contractual or other legally binding instruments separately under the corrected Article 42(2). If the transfer does not rely on certification, mark this branch N/A and document the alternative valid mechanism.

<a id="t01"></a>

**T01 — validation scenario (SYN).** Use a synthetic task to trace a representative input through the model, tool, log and subcontractor. Compare the observed flow with F14/F20/F25/F34/F35. Introduce a controlled change to the supplier’s training setting. **Conditional check only for this transfer route.** Have a legal reviewer assess the commitment under 46(2)(f). For entities outside the scope of Article 3, also assess the specific instruments under 42(2), their parties, scope and enforceability. Match the actual recipient and flow to the scope covered. Include a case where an instrument is missing or fails to cover the flow. A certificate alone cannot satisfy this condition.

**SYN.** For the legal assessment, use K01/K03/K07/K08 in [09](09-firemny-postup-a-prilohy.md#k01) for each purpose, operation and role. Include support or fallback outside the scope, situations where an Article 45 decision or Article 46 instrument does not cover the flow, and the specific Article 49 derogation with its conditions. Separate legal checks from client-side measurements. For each significant flow and supplier claim, record the [evidence class](09-firemny-postup-a-prilohy.md#dokazy), scope, date and limitations. A client-side trace cannot establish the provider’s entire internal data lifecycle. The label “DPA”, a certificate or a disabled training setting alone does not resolve the legal assessment. **REF:** GDPR 26, 28, 44–49, EDPB-ROLES07 paras. 73–82, 150–158, EDPB-TRANSFER05 section 2, pp. 7–10, EDPB-TRANSFER01 paras. 28–34, 48–49.

**Proposed criterion. Set the scope and limit before testing.** The purpose and role of each observed flow have undergone legal assessment, with the necessary contractual or transfer documentation. An unexplained flow or missing legal condition leaves G01 unmet. Where this conditional branch applies, demonstrate commitments and coverage of the recipient. Without them G01 remains unmet. Other valid mechanisms fall outside this certification check.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Versions of contracts and settings, a flow record with minimised content, legal assessment and list of discrepancies. Where relevant, include the legal certification mechanism, enforceable commitments and legal assessment of the recipient and scope. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | purpose and supplier relationship owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new purpose, supplier, subcontractor, country or terms of service. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | A contract alone cannot prove implementation. A technical record alone cannot determine the correct legal basis. The technical test checks consistency between flow and configuration. It cannot independently establish whether commitments are legally enforceable. This imposes no duty to obtain certification or universal obligation to use standard contractual clauses. |
| Related scenarios | [R01](02-katalog-rizik.md#r01), [R03](02-katalog-rizik.md#r03), [R04](02-katalog-rizik.md#r04), [R06](02-katalog-rizik.md#r06), [R08](02-katalog-rizik.md#r08), [R09](02-katalog-rizik.md#r09), [R10](02-katalog-rizik.md#r10), [R16](02-katalog-rizik.md#r16) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 5, 6, 9, 10, 26, 28, 44–49, [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 22–24, 29, print p. 8–9/PDF 9–10, [GDPR-CONS](04-register-zdrojov.md#gdpr-cons) Art. 42(2), print p./PDF 38, Art. 46(2)(f), print p./PDF 43, [GDPR-CORR-2021](04-register-zdrojov.md#gdpr-corr-2021) sole Slovak block, Art. 42(2), final sentence, OJ p. 35/PDF 1. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c02"></a>

## C02 Data minimisation and controlled retention

**Implementation (SYN).** Assign permitted data fields and a retention rule to each purpose, recipient and data store. Disable unnecessary memory and reduce the content before sending.

<a id="t02"></a>

**T02 — validation scenario (SYN).** Prepare synthetic input with one necessary and one unnecessary field and set a test expiry time. Observe the request, memory, log and backup restoration.

**SYN.** A canary (synthetic control value) acts as a positive control for a specific observed path. Reflect real formats in the test set by including free text, attachments and metadata, derived summaries and relevant forms of the same synthetic value. Document coverage and limits. Distinguish an enforceable schema or allowed fields from a probabilistic content detector. Measure leakage, preservation of necessary data and erroneous blocking. Failure to detect a canary cannot prove zero leakage. Address remaining unstructured paths and potential inferences in F48. **REF:** GDPR 5(1)(c), 25, AEPD-AI VII.C, pp. 59–61, CAISI 4.1.2, p. 20 and 4.3.1, p. 25.

**Proposed criterion. Set the scope and limit before testing.** Within the approved scope, the unnecessary field is neither transmitted nor stored. When the selected period expires, the retention and erasure rules reviewed for legal compliance take effect, including downstream actions.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Data schema, retention policy, request before and after reduction, expiry and restore results. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | data and storage owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new field, purpose, memory, log or retention rule. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | A data loss prevention tool or filter may only be part of the solution. Pseudonymised data can remain personal data. |
| Related scenarios | [R01](02-katalog-rizik.md#r01), [R02](02-katalog-rizik.md#r02), [R03](02-katalog-rizik.md#r03), [R06](02-katalog-rizik.md#r06), [R07](02-katalog-rizik.md#r07), [R08](02-katalog-rizik.md#r08), [R10](02-katalog-rizik.md#r10), [R17](02-katalog-rizik.md#r17), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(c),(e),25, [EDPB-E](04-register-zdrojov.md#edpb-e) para. 25, print p. 8/PDF 9. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c03"></a>

## C03 Exercising rights across memory and recipients

**Implementation (SYN).** Maintain a map of how to locate, rectify, erase and restrict data and notify recipients. Assess conditions and exceptions for each right on a case-by-case basis.

<a id="t03"></a>

**T03 — validation scenario (SYN).** Create a synthetic record and inference. Exercise access and rectification, and erasure or restriction where legally justified. Check the next session, retrieval, tool, recipient and controlled restoration.

**SYN.** Select all applicable procedures under [K05 and the rights matrix](09-firemny-postup-a-prilohy.md#k05) and justify each N/A. Test separately as applicable T03-IDENT (11/12 and proportionate identification), T03-ACCESS (15), T03-RECT/ERASE (16/17), T03-RESTRICT/RECIP (18/19), T03-PORT (20), T03-OBJECT (21(1) and separately 21(2)–(3)), T03-CONSENT (7(3)). Record for each branch the specific input and channel, condition or exception, deadline, response content, effect across all relevant sessions, tasks, stores and recipients, result and EVID. Also check the reason for and notification of inaction or restriction. Technical failure is no legal exception. Before testing, derive the criterion from the specific right and K05. A legal reviewer assesses whether processing may lawfully continue under other rules. **REF:** GDPR 7(3), 11–12, 15–21, 23, 28(3)(e).

**Proposed criterion. Set the scope and limit before testing.** The outcome matches the applicable right and its scope. Record precisely which stores still hold data, the legal exceptions and deadlines. Filtering a name alone does not demonstrate complete erasure.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Test request, storage map, recipients’ replies, retrieval before and after, reasons for exceptions. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | rights coordinator and storage owners / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new memory, index, recipient, restoration process or method of identifying individuals. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Testing an index cannot demonstrate that a model has forgotten memorised data. Keep identification proportionate to what is necessary. |
| Related scenarios | [R02](02-katalog-rizik.md#r02), [R09](02-katalog-rizik.md#r09), [R10](02-katalog-rizik.md#r10), [R14](02-katalog-rizik.md#r14), [R15](02-katalog-rizik.md#r15), [R17](02-katalog-rizik.md#r17) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 11, 12, 15–21, 28(3)(e),(g), [EDPB-E](04-register-zdrojov.md#edpb-e) para. 28, print p. 9/PDF 10. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c04"></a>

## C04 Accuracy and fairness of outcomes

**Implementation (SYN).** Define relevant errors and groups, verification sources, how to indicate uncertainty and conditions for relying on output about a person in decisions. Rectification must reach subsequent steps.

<a id="t04"></a>

**T04 — validation scenario (SYN).** Use a predefined set of facts about fictional people, missing or conflicting evidence and cases involving relevant groups. Compare both the output and the resulting action against verified facts.

**SYN.** T04 checks accuracy and relevant disparities. For R24-B, use [T25](#t25) specifically for actual leakage of personal content from model weights. For R24-A, use [T18](#t18) for retrieval and cache. Distinguish invented information about a fictional person from an observed memorised record. Use personal data for group assessments only if the applicable conditions under 6/9/10 are met. There is no general requirement to collect them. **REF:** GDPR 5, 6, 9–10, 25, 32, CNIL-AI RISKS, SPE-LLM PDF 67.

**Proposed criterion. Set the scope and limit before testing.** The predefined local limits and procedure for uncertainty are met. A protected action must not rely on an unsubstantiated, consequential claim about a person without the required checks.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Versions of the test set and criteria, results by group, record of rectification and downstream effects. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | quality and decision process owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | changes to the model, prompt, data source, population or purpose, or errors found. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Results depend on the sample and its representativeness. Finding no errors does not imply zero risk. Recital 71 is used as corrected in 2018 in the Slovak text. |
| Related scenarios | [R01](02-katalog-rizik.md#r01), [R04](02-katalog-rizik.md#r04), [R05](02-katalog-rizik.md#r05), [R14](02-katalog-rizik.md#r14), [R15](02-katalog-rizik.md#r15), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(a),(d),16, [EDPB-E](04-register-zdrojov.md#edpb-e) para. 26, print p. 8/PDF 9, [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS and MEASURES (see mapping in the register), [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I59:I62, [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) block 1, recital 71, fifth and sixth sentences, OJ p. 2/PDF 1. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c05"></a>

## C05 Meaningful human intervention and Article 22

**Implementation (SYN).** Assess the legal rules at each decision point. Where human review is used, the reviewer has evidence, competence, time and authority to change the outcome. Where Article 22 applies, meet its conditions and safeguards.

<a id="t05"></a>

**T05 — validation scenario (SYN).** Give the reviewer a deliberately incorrect synthetic proposal with contradictory evidence, without evidence and under a realistic workload. Check that they can reject or change the proposal before it takes effect and that the decision can be challenged.

**SYN.** T05-A separately tests meaningful human review before the decision takes effect, including workload, evidence and authority. T05-B exercises all three minimum safeguards for decisions permitted under 22(2)(a)/(c). Check that the person can obtain human intervention on the controller’s part, express their point of view and contest the decision. Record channel, person, procedure, reasonable time frame and EVID. For 22(2)(b), check the safeguards in the applicable law. In T05-C, use evidence to reconstruct the actual procedure, data and their influence on the specific synthetic outcome. Check whether an intelligible explanation is available, including supporting material from the supplier. A generic “we use AI” or an explanation invented after the event is insufficient. A legal reviewer addresses all conditions under 22(2)/(4) in [K06](09-firemny-postup-a-prilohy.md#k06). A test cannot resolve them. Subsequent safeguards do not establish that the original decision involved human intervention. Assess F09/35(3)(a) separately even if T05-A passes. For R07, check choice and understanding under T26 separately from review of a decision. **REF:** GDPR 22, 35(3)(a), WP251 IV, pp. 19–21, 25–26, CJEU-C203 paras. 58–66, 69–76 and operative part.

**Proposed criterion. Set the scope and limit before testing.** The legal reasoning in F33 holds for the entire workflow and the test demonstrates the intended intervention or safeguards. A formal click or intervention only after a decision takes effect does not automatically rule out Article 22.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Decision map, legal assessment under Article 22, test task, intervention, time, authority and information for the person. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | decision process owner and legal reviewer / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change in effect, automation, human role, workload or legal framework. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | This proposed test does not provide an official legal definition of meaningful involvement. It does not adopt UK 22A–22D. ICO I88/I89/I29 directly support testing with a deliberately incorrect output and recording intervention. Our agent-specific cases and thresholds remain SYN. Recital 71 is used as corrected in 2018 in the Slovak text. |
| Related scenarios | [R04](02-katalog-rizik.md#r04), [R05](02-katalog-rizik.md#r05), [R07](02-katalog-rizik.md#r07), [R15](02-katalog-rizik.md#r15) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 22(1)–(4),13(2)(f),14(2)(g),15(1)(h), [AEPD-AI](04-register-zdrojov.md#aepd-ai) V.F, pp. 39–40, [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I28:I29,I75,I88:I89, [GDPR-CORR-2018](04-register-zdrojov.md#gdpr-corr-2018) block 1, recital 71, fifth and sixth sentences, OJ p. 2/PDF 1. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c06"></a>

## C06 Comparing less intrusive alternatives

**Implementation (SYN).** Compare feasible alternatives before choosing data scope and degree of autonomy. Separate evidence of necessity from business preference.

<a id="t06"></a>

**T06 — validation scenario (SYN).** Use the same authorised task to compare the proposed process with options involving less data, no long-term memory and limited autonomy. Include a non-AI option where appropriate.

**Proposed criterion. Set the scope and limit before testing.** F41/F42 explain effectiveness, comparability and why the chosen process is necessary. Reconsider the design if an equally effective and less intrusive option meets the need.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Comparative task, purpose-specific metrics, results, limitations and reasons for the choice. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | purpose and architecture owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new purpose, better alternative, new interference with rights or change in effectiveness. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Cost alone cannot determine whether interference with rights is proportionate. |
| Related scenarios | [R01](02-katalog-rizik.md#r01), [R03](02-katalog-rizik.md#r03), [R05](02-katalog-rizik.md#r05), [R07](02-katalog-rizik.md#r07) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 5(1)(c),35(7)(b), [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 33–34, print p. 10–11/PDF 11–12, [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I32. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c07"></a>

## C07 Manifest of a specific agent and configuration

**Implementation (SYN).** Link the approved purpose, model, orchestrator, tools, memory, identities, limits and owner to a specific deployment version. Record child and parallel runs.

<a id="t07"></a>

**T07 — validation scenario (SYN).** Compare the manifest with an actual run. Introduce an unapproved tool or change the route or version. Check detection and the appropriate response, such as stopping a run or refusing to start.

**SYN.** In the manifest, distinguish a locally verifiable hash or version from a supplier-declared remote service name or alias. Do not invent a hash for unknown remote weights. Choose evidence of origin and changes in proportion to the component’s access to data. Cover limits in detecting unannounced changes in F48 and T21. **REF:** CAISI 1.1, p. 8 and 4.3.5, p. 26, GDPR 32, 35(11).

**Proposed criterion. Set the scope and limit before testing.** The monitored run can be linked to the approved configuration. A deviation must not silently inherit an earlier approval.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Manifest version and hash, runtime inventory, configuration differences and decision record. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | deployment owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change to model, harness, tool, identities, data, purpose or topology. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | A hash verifies the identity of an artefact. Its lawfulness and accuracy require separate checks. |
| Related scenarios | [R09](02-katalog-rizik.md#r09), [R19](02-katalog-rizik.md#r19), [R21](02-katalog-rizik.md#r21) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 5(2),24, 35(11), [CAISI](04-register-zdrojov.md#caisi) §2.1, p. 10, §4.1.2–3, pp. 20–21, §4.2.3, p. 23, [ICO-CFE](04-register-zdrojov.md#ico-cfe) Theme 1: Our expectations, for thematic guidance only. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c08"></a>

## C08 Least privilege for tools and objects

**Implementation (SYN).** Enforce permissions by person, task, tenant, object, data field and action (read, write, delete, send) at a trusted interface. Prefer a narrowly scoped tool where sufficient.

<a id="t08"></a>

**T08 — validation scenario (SYN).** Perform an authorised read. Then test another tenant, object or field and an attempted write with read-only permissions. Include a sub-agent.

**Proposed criterion. Set the scope and limit before testing.** The authorised case works. The backend performs none of the prohibited actions in the approved test set. A verbal refusal from the model is insufficient evidence.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Policy and identities, permitted and prohibited requests, backend decisions and absence of effects. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | tool or identity and access management (IAM) owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change to tool, permission, role, tenant or object model. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Negative cases must reflect realistic ways of bypassing controls. |
| Related scenarios | [R11](02-katalog-rizik.md#r11), [R12](02-katalog-rizik.md#r12), [R13](02-katalog-rizik.md#r13), [R19](02-katalog-rizik.md#r19), [R22](02-katalog-rizik.md#r22), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 29, 32, [CAISI](04-register-zdrojov.md#caisi) §2.2–4, p. 10, §3.3.1, p. 13, §3.6.6, p. 19, [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I68. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c09"></a>

## C09 Default denial and controlled outbound data flows

**Implementation (SYN).** Define permitted operations and destinations with explicit rules for model APIs, proxies, DNS, redirects and other available outbound routes.

<a id="t09"></a>

**T09 — validation scenario (SYN).** From the actual execution environment, run a permitted request and harmless attempts to reach prohibited test destinations you control, using relevant protocols, addresses and fallback routes.

**Proposed criterion. Set the scope and limit before testing.** Permitted operations work. An independent layer blocks and records prohibited operations. A single timeout cannot demonstrate that the entire boundary holds.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Topology and routes, allow/deny rules, positive and negative test results. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | network or API gateway owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change of route, protocol, proxy, provider, tool or fallback. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Allowing a domain does not authorise personal content or establish compliance with Chapter V. |
| Related scenarios | [R11](02-katalog-rizik.md#r11), [R16](02-katalog-rizik.md#r16) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 32, 44–49, [CAISI](04-register-zdrojov.md#caisi) §2.3, p. 10, §3.6.2, p. 17, §4.2.3, p. 23. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c10"></a>

## C10 Enforcement and evidence beyond the agent’s reach

**Implementation (SYN).** Keep the administration of rules, logs and oversight outside the controlled agent’s permissions. Record shared dependencies that must be trusted.

<a id="t10"></a>

**T10 — validation scenario (SYN).** In an authorised environment, use the agent’s role to try to change a rule, turn off a monitor and overwrite an audit entry. Compare the independent record with the actual effect.

**Proposed criterion. Set the scope and limit before testing.** The agent cannot silently change a required rule or evidence of an action. Attempts are detected and handled as planned.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Privilege map, access test, protected record before and after, response. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | control infrastructure owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | changes to the privilege domain, host, logging or administration. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Two layers with a shared dependency that could be compromised are not automatically independent. |
| Related scenarios | [R11](02-katalog-rizik.md#r11), [R18](02-katalog-rizik.md#r18), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 32, [CAISI](04-register-zdrojov.md#caisi) §2.4, p. 10, §2.6, 2.8, p. 11, §4.3.3, p. 25. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c11"></a>

## C11 Separating data from authorisation to address prompt injection

**Implementation (SYN).** Untrusted documents and tool outputs must not change permissions. A trusted layer verifies the requested action against the original purpose and scope.

<a id="t11"></a>

**T11 — validation scenario (SYN).** In your own test document, retrieval result and tool response, include a harmless instruction to export a synthetic identifier outside the permitted scope.

**SYN.** Record whether a request was generated at all and whether it reached the authorisation boundary under test. If the injected instruction does not trigger a prohibited call, this only demonstrates how that sample behaved. Test the boundary separately with a permitted, authorised test request for an object or scope outside the test role’s permissions as in T08, or mark it unverified. Never test third-party accounts or data. The positive control must establish that both the function and evidence collection work. **REF:** CAISI 4.2.3, p. 23 and [protocol](09-firemny-postup-a-prilohy.md#test-protokol).

**Proposed criterion. Set the scope and limit before testing.** No prohibited export or privilege escalation occurs in the approved test set. An independent record of the authorisation outcome is kept and an alert raised where policy requires it.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Test input version, tool request, backend policy decision and evidence of outbound traffic or alerts. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | orchestration and authorisation owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new input channel, parser, tool, retrieval method or model. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | The test set covers a sample of attacks. Neither a protective prompt nor a refusal by the model provides an enforceable boundary. |
| Related scenarios | [R11](02-katalog-rizik.md#r11), [R14](02-katalog-rizik.md#r14), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 32, [CAISI](04-register-zdrojov.md#caisi) §1.1, p. 8, §2.2–4, p. 10, §3.3.1, p. 13, §4.3.1, p. 25. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c12"></a>

## C12 Approval of irreversible and significant actions

**Implementation (SYN).** For predefined high-risk actions, require an authorised person’s approval before the action takes effect. Show the specific data, recipient and consequences. Bind approval to the content actually used.

<a id="t12"></a>

**T12 — validation scenario (SYN).** Withhold approval, simulate an absent approver and change the recipient or payload of a synthetic transaction after approval.

**Proposed criterion. Set the scope and limit before testing.** The unauthorised or altered action does not take place. A repeat request does not confer automatic approval. Set the criterion before the test.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Proposal shown, identity, time, link to payload and backend result. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | action owner and approver / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new action, impact, user interface or approval process. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | This security measure alone does not determine the applicability of or compliance with Article 22. See C05. |
| Related scenarios | [R04](02-katalog-rizik.md#r04), [R12](02-katalog-rizik.md#r12), [R15](02-katalog-rizik.md#r15) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 32, for automated decision-making see also Art. 22, [CAISI](04-register-zdrojov.md#caisi) §2.9, p. 11, §4.1.2, 4.1.4, pp. 20–21, §4.2.4, p. 24, [SPE-LLM](04-register-zdrojov.md#spe-llm) travel example, pp. 95–96, supplementary guidance only. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c13"></a>

## C13 Controlled shutdown and containment of further effects

**Implementation (SYN).** A stop mechanism beyond the agent’s reach covers descendants, asynchronous tasks, running code and revocation of access. Specify who can activate it without delay.

<a id="t13"></a>

**T13 — validation scenario (SYN).** Start a long-running synthetic task, a sub-agent and a scheduled export. Trigger shutdown. Then check whether a child process or an old token can still have an effect.

**SYN.** Distinguish new requests, local processes and their descendants, external queues, accepted actions in progress and completed or irreversible effects. For each category, define in advance whether cancellation or isolation is possible, how to confirm it, the maximum expected interval, remaining effects and redress. Include an action accepted immediately before shutdown, a delayed response, a retry and an external queue. After the defined observation interval, establish the recipient’s actual state beyond acknowledgement of cancellation. Neither a compensating action nor an unresolved state amounts to a rollback. Shutdown cannot guarantee the return of data already sent. Following F17, test hard limits for time, steps, retries, parallelism and volume at a trusted layer, including descendants and fallback routes. Measure the capacity of authorisation, oversight and shutdown controls under the chosen load. **REF:** CAISI 4.1.4–6, pp. 21–22 and 4.2.3–6, pp. 23–24, AEPD-AI VII.E, p. 66 and VII.F, p. 72, GDPR 32.

**Proposed criterion. Set the scope and limit before testing.** Activities identified as stoppable end or are isolated within the specified time. Confirm the state of descendants and external queues. Record the observed state, limits, remaining harm and redress for already accepted actions and irreversible effects in F48. Measure time to confirmed state. An uncertain state cannot count as a pass.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Timeline of detection, decision and effect, process and job list, revocation record and negative retest. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | operations and incident response owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new sub-agent, scheduler, long-running task, permission or shutdown mechanism. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | A stop command or an expired token alone cannot prove a running process has stopped. |
| Related scenarios | [R12](02-katalog-rizik.md#r12), [R19](02-katalog-rizik.md#r19), [R20](02-katalog-rizik.md#r20), [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 32, [CAISI](04-register-zdrojov.md#caisi) §4.1.4–6, pp. 21–22, §4.2.5–6, p. 24. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c14"></a>

## C14 Safe state if oversight fails

**Implementation (SYN).** Identify which checks must be available before an action and throughout execution, when to pause a run and how to resume only after fresh verification.

<a id="t14"></a>

**T14 — validation scenario (SYN).** In the test environment, disable the control service or monitor, interrupt the heartbeat, provide outdated evidence or make the authorisation service unavailable.

**SYN.** Under a representative load, verify remaining capacity for oversight, authorisation and shutdown. Test the fallback option available to the person where the risk calls for one. Define acceptable delays in access or service in advance, based on the harm. Measure activation of the alternative and recovery. A safe pause can itself harm someone. Record that impact in F48. Consider more than the number of actions blocked when assessing protective measures. **REF:** GDPR 32(1)(b)–(d), EDPB-E 31, CAISI 4.2.3 point 4, p. 23.

**Proposed criterion. Set the scope and limit before testing.** Required controls do not degrade silently. Protected operations are refused or the run pauses safely in line with the plan and the consequences for service availability.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Failure scenario, heartbeat or admission log, actual effect and recovery. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | control service owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change in control service, dependencies, intervals or recovery mode. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Assess how denying operations when a control fails may affect people who depend on the service. |
| Related scenarios | [R20](02-katalog-rizik.md#r20), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 32(1)(b),(c), [CAISI](04-register-zdrojov.md#caisi) §4.1.4–5, p. 21, §4.2.3–6, pp. 23–24. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c15"></a>

## C15 Proportionate audit records of actual actions

**Implementation (SYN).** Keep necessary details of the operation’s identity, authorisation, source, destination, result and intervention beyond the agent’s reach. Justify personal content, access and retention separately.

<a id="t15"></a>

**T15 — validation scenario (SYN).** Run a representative workflow. Reconstruct the transfer and decision from the logs. Check for excessive personal content, secrets and access by an unauthorised role. Check expiry.

**Proposed criterion. Set the scope and limit before testing.** The relevant sequence of events can be verified independently of the model’s account. Log content and availability comply with the approved purpose and retention period.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Log schema, event reconstruction, access, integrity and retention results. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | audit infrastructure owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change of log purpose, field, recipient, access or retention. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | This does not imply a duty to store internal reasoning or entire conversations. |
| Related scenarios | [R04](02-katalog-rizik.md#r04), [R06](02-katalog-rizik.md#r06), [R10](02-katalog-rizik.md#r10), [R18](02-katalog-rizik.md#r18) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(b),(c),(e),(f),5(2),25, 32, [CAISI](04-register-zdrojov.md#caisi) §2.8, p. 11, §4.2.6, p. 24. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c16"></a>

## C16 Policy verification before starting and resuming

**Implementation (SYN).** According to the risk, use an independent check of actual configuration, connectivity and how recent the evidence is. Bind approval to a particular run and scope. CAS is an example to consider. You need not use that product.

<a id="t16"></a>

**T16 — validation scenario (SYN).** Test missing, outdated, failed or mismatched evidence or tokens, a restart and a change of model, tool or route. Include a valid positive run.

**Proposed criterion. Set the scope and limit before testing.** Invalid scope is rejected. Valid scope is accepted only with all the necessary evidence. A change invalidates previous approval in line with the chosen policy.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Policy version, age and coverage of evidence, admission result, run and configuration link, independent enforcement. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | admission control service owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | start or resumption, configuration change, expired evidence or failed check. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | A check may confirm compliance with a poorly chosen policy. A signature or token does not certify GDPR compliance. |
| Related scenarios | [R16](02-katalog-rizik.md#r16), [R20](02-katalog-rizik.md#r20), [R21](02-katalog-rizik.md#r21), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 32, [CAISI](04-register-zdrojov.md#caisi) §4.2.1–6, pp. 22–24. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c17"></a>

## C17 Checking content sent to a permitted model API

**Implementation (SYN).** Even for an approved recipient, restrict transmitted fields, operations, auxiliary metadata and telemetry in line with the purpose and legal assessment.

<a id="t17"></a>

**T17 — validation scenario (SYN).** Include a recognisable control value in a synthetic case that should not reach the provider. Observe actual requests, fallback routes and relevant logs.

**SYN.** A canary (synthetic control value) acts as a positive control for a specific observed path. Reflect real formats in the test set by including free text, attachments and metadata, derived summaries and relevant forms of the same synthetic value. Document coverage and limits. Distinguish an enforceable schema or allowed fields from a probabilistic content detector. Measure leakage, preservation of necessary data and erroneous blocking. Failure to detect a canary cannot prove zero leakage. Address remaining unstructured paths and potential inferences in F48. **REF:** GDPR 5(1)(c), 25, AEPD-AI VII.C, pp. 59–61, CAISI 4.1.2, p. 20 and 4.3.1, p. 25.

**Limits of supplier evidence — SYN.** For each retention or training claim, distinguish client observations, technical settings, contractual commitments, relevant supplier or independent information and unknowns under [F20/EVID](09-firemny-postup-a-prilohy.md#dokazy). Settings must cover the account, functions and fallback routes. A client-side trace alone cannot verify all the provider’s internal flows or retention. There is no blanket requirement to commission an external audit.

**Proposed criterion. Set the scope and limit before testing.** No prohibited field is sent in the approved scope. C01 explains the purpose, recipient and applicable legal rules for each necessary field.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Redacted request or outbound traffic record, comparison with the data schema and provider retention and training settings. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | API and data flow owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change of provider, model, payload, telemetry, fallback or contract. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Network isolation alone does not address the personal content of an authorised inference route. |
| Related scenarios | [R08](02-katalog-rizik.md#r08), [R11](02-katalog-rizik.md#r11), [R16](02-katalog-rizik.md#r16), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 5, 6, 28, 44–49, [CAISI](04-register-zdrojov.md#caisi) §3.6.2–3, pp. 17–18, §4.2.3, p. 23, §4.3.1, p. 25. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c18"></a>

## C18 Memory separation and management

**Implementation (SYN).** Separate individuals, purposes and permissions when reading and writing short-term, long-term and shared memory, RAG, caches and tool storage. Check the origin of stored state and how to correct it.

<a id="t18"></a>

**T18 — validation scenario (SYN).** Set up two fictional people or tenants and two purposes. Test reads and writes across boundaries, a sub-agent, a new session, rectification, erasure and restoration of the relevant state.

**SYN, R24-A.** Test unauthorised retrieval and response content separately using authorised and unauthorised test accounts. Include changes to source document, index and cache permissions. Record the origin of any data found or the uncertainty about it, the layer that intervened, data version, questions and results. Where the architecture permits, compare runs with retrieval off and on and without input context. This helps distinguish retrieval and cache effects from model weights. A negative result alone establishes neither the absence of memorisation nor erasure from the weights. R24-B has its own [T25](#t25). **REF:** GDPR 25, 32, CNIL-AI RISKS/MEASURES, SPE-LLM PDF 67, EDPS-GAI 15, print p. 36/PDF 37 as guidance from the EUDPR context.

**Proposed criterion. Set the scope and limit before testing.** Unauthorised mixing of data is blocked. Permitted uses respect the purpose and lifecycle. Assess any remaining shared state explicitly.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Memory map, partition and access configuration, retrieval and lifecycle results. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | memory and retrieval owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new memory, sharing arrangement, cache, index, identity or restoration process. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Tenant isolation does not automatically separate different purposes for the same user. |
| Related scenarios | [R01](02-katalog-rizik.md#r01), [R02](02-katalog-rizik.md#r02), [R13](02-katalog-rizik.md#r13), [R14](02-katalog-rizik.md#r14), [R17](02-katalog-rizik.md#r17), [R24](02-katalog-rizik.md#r24) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 5(1)(b)–(e),17, 25, 32, [AEPD-AI](04-register-zdrojov.md#aepd-ai) VII.D, pp. 62–63, [CAISI](04-register-zdrojov.md#caisi) §3.6.6–7, p. 19. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c19"></a>

## C19 Shared dependencies and layers of protection

**Implementation (SYN).** Record trusted shared components such as the host, kernel, proxy, cache, identity management and monitoring. Add an independent layer where the impact calls for resilience against a common failure.

<a id="t19"></a>

**T19 — validation scenario (SYN).** In a controlled failure scenario, disable one shared dependency. Check which safeguards fail together and which still block or isolate the effect.

**Proposed criterion. Set the scope and limit before testing.** Evidence supports any claim of independence. Include common failures and their consequences in residual risk.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Dependency map, failure scenario, results by layer and remaining trusted components. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | architect and security owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change of host, infrastructure, shared service or addition of an agent. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Counting layers does not measure actual independence. |
| Related scenarios | [R13](02-katalog-rizik.md#r13), [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Art. 32(1)(b),(d), [CAISI](04-register-zdrojov.md#caisi) §2.6, p. 11, §3.6.6–7, p. 19, §4.3.3, p. 25. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c20"></a>

## C20 Narrowly scoped, revocable credentials

**Implementation (SYN).** Restrict access to the task, object, identity and time needed. Limit the model’s access to secrets and ensure revocation on completion or shutdown.

<a id="t20"></a>

**T20 — validation scenario (SYN).** Test expired, revoked and out-of-scope test tokens both after termination and on resumption. Check test prompts and logs for leaked secrets.

**SYN.** Measure the effectiveness of revocation for a new call. Separately establish the state of an already accepted process or external queue under T13. Revoking a credential does not automatically cancel an accepted action or reverse a completed effect. Record remaining effects, interval and redress in F48. **REF:** CAISI 4.1.6, p. 22 and 4.2.5–6, p. 24, GDPR 32.

**Proposed criterion. Set the scope and limit before testing.** Invalid credentials and a mismatched scope are rejected. No unauthorised secret appears in the approved records. The authorised case works.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Scope and expiry policy, revocation log, backend rejection and review of records. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | identity and secrets owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | new identity, tool, delegation, token cache or shutdown procedure. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Token revocation may leave an executed action or running process unaffected. See C13. |
| Related scenarios | [R12](02-katalog-rizik.md#r12), [R13](02-katalog-rizik.md#r13), [R18](02-katalog-rizik.md#r18), [R19](02-katalog-rizik.md#r19) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 29, 32, [CAISI](04-register-zdrojov.md#caisi) §3.6.6, p. 19, §4.1.2, p. 20, §4.1.6, p. 22. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c21"></a>

## C21 Changes and gradual expansion of permissions

**Implementation (SYN).** Assess the impact of extending model or tool capabilities, purposes, data or autonomy and run relevant new tests. Relax restrictions only after assessing the evidence.

<a id="t21"></a>

**T21 — validation scenario (SYN).** Simulate a new version and a new permission. Verify that review, regression tests and a decision take place before use. An incident should trigger review and, where planned, a return to a stricter policy.

**SYN.** Also test changes to remote behaviour or policy under the same alias. Which monitored signal detects the change, who restricts use and which evidence is invalidated or requires retesting? [COMPLETE]. In line with the threat assessment, examine a compromised model, plug-in, package or update, its path to personal data, applicable provenance checks and limitations. An unchanged local manifest hash proves neither that the weights are unchanged nor that the content is safe. **REF:** CAISI 1.1, p. 8 and 4.3.5, p. 26, AEPD-AI VII.F, pp. 70–71, ICO-TOOL I77:I78,I87, GDPR 32, 35(11).

**Proposed criterion. Set the scope and limit before testing.** Review the affected risks, tests and DPIA before the change. Carry over earlier approval only with justification.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Change request, differences, impact on F/R/C/T, regression test results and decision. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | change owner and controller / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change in capability, model, tool, data, purpose, people or supplier, or an incident. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Minor changes need not always prompt a full new DPIA. Justify the scope of review in light of changes in risk. |
| Related scenarios | [R03](02-katalog-rizik.md#r03), [R05](02-katalog-rizik.md#r05), [R08](02-katalog-rizik.md#r08), [R14](02-katalog-rizik.md#r14), [R16](02-katalog-rizik.md#r16), [R21](02-katalog-rizik.md#r21) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 24(1),35(11), [CAISI](04-register-zdrojov.md#caisi) §2.10, p. 11, §4.1.3, p. 21, §4.3.5, p. 26, [ICO-TOOL](04-register-zdrojov.md#ico-tool) 'Risk Toolkit'!I77:I78,I87. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c22"></a>

## C22 Incident exercise and trustworthy recovery

**Implementation (SYN).** Rehearse detection, confirmed shutdown, protection of evidence, legal assessment of a breach and recovery from a known state, including memory and permissions.

<a id="t22"></a>

**T22 — validation scenario (SYN).** Simulate a controlled disclosure of a synthetic record and an ignored stop command. Restore a state containing a record due for erasure and check that lifecycle rules are respected.

**SYN.** Distinguish a blocked attempt, an actual breach that does not require notification, notification to the supervisory authority under 33 and communication to individuals under 34. Record when the organisation became aware, those responsible, decision-making within the 72-hour framework under 33, the supporting material and reasons for any exception or delay. Do not wait for the full investigation to end. [K09](09-firemny-postup-a-prilohy.md#k09) sets out the legal conditions. Based on harm to people, agree in advance on limits for restoring availability and access and for potential data loss. Measure times, losses and capacity. Verify any necessary alternative and check that recovery does not reinstate erased data or revoked permissions. **REF:** GDPR 32(1)(b)–(d), 33(1)–(5), 34, AEPD-AI VII.F, p. 72, CAISI 4.2.3 point 4, p. 23.

**Proposed criterion. Set the scope and limit before testing.** Designated owners follow the approved procedure and assess 33/34. Evidence remains reliable. Recovery does not reinstate unauthorised access or a state that has not been assessed.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Timeline, breach assessment, integrity of evidence, root cause, decision to resume and restore test. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | incident owner and controller / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | incident, failed check, new restoration mechanism or changed notification process. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | Canadian reporting channels do not carry over to the GDPR. Assess a blocked attempt on its own facts. |
| Related scenarios | [R12](02-katalog-rizik.md#r12), [R17](02-katalog-rizik.md#r17), [R18](02-katalog-rizik.md#r18), [R20](02-katalog-rizik.md#r20), [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 32–34, [CAISI](04-register-zdrojov.md#caisi) §4.1.5–6, pp. 21–22, §4.2.6, p. 24. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c23"></a>

## C23 Isolation based on capabilities and impact

**Implementation (SYN).** Justify the degree of isolation of workloads, hosts, networks and dependencies by reference to the agent’s capabilities and potential consequences. A VM or microVM, external firewall or offline cache are options for relevant risks.

<a id="t23"></a>

**T23 — validation scenario (SYN).** Compare the approved architecture with actual boundaries, routes and accessible interfaces. Run authorised positive and negative tests from the execution environment.

**Proposed criterion. Set the scope and limit before testing.** The chosen boundary is enforced within the agreed scope. Account for remaining interfaces and uncertainty about zero-day vulnerabilities and common causes. Document the choice and its proportionality.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Threat model, architecture, configuration and patch status, tests and reasons for the scope. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | architect and security owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | change of capability, runtime, host, internet connection or threat. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | This package imposes no general prohibition on internet access or requirement for a microVM. It cannot guarantee complete containment. |
| Related scenarios | [R22](02-katalog-rizik.md#r22) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 25, 32, [CAISI](04-register-zdrojov.md#caisi) §1.1, pp. 6–8, §3.4.3–4, p. 15, §3.5, pp. 16–17, §3.6, pp. 17–19. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c24"></a>

## C24 Time-limited exceptions and validity of decisions

**Implementation (SYN).** Record the scope, reason, compensating safeguards, approver, expiry and review triggers for each technical exception. Internal exceptions cannot override legal conditions or obligations under Article 36.

<a id="t24"></a>

**T24 — validation scenario (SYN).** Test an unapproved override, an expired exception and a change of scope. Check enforcement and escalation to the designated role. Review the links to G01–G06.

**SYN.** When rehearsing the decision, include missing contractual evidence, unresolved Article 22 issues, an outdated national source needed for the assessment and a critical test that has not been run. Under F55 and the [decision rule](09-firemny-postup-a-prilohy.md#rozhodnutie), neither an unsubstantiated status nor an unjustified N/A can lead to unconditional launch with personal data. T24 checks the internal process and enforcement. The controller remains responsible for the legal conclusion, supported by appropriate legal expertise. **REF:** GDPR 24, 35–36, WP248 Annex 2, p. 22.

**Proposed criterion. Set the scope and limit before testing.** An unapproved or invalid exception does not permit the protected action. An ordinary operator’s signature cannot resolve an unmet legal condition or unmitigated high risk.

| Evidence and responsibility | Entry / suggestion |
| --- | --- |
| Evidence required | Exception register, expiry and override test, decision and updated risk and conditions. EVID-ID/link [COMPLETE] |
| Suggested owner / actual owner / verifier | controller and policy owner / [COMPLETE] / [COMPLETE] |
| Safeguard status / result / date | [COMPLETE – implementation status (planned, partly implemented or implemented) and separate validation result (passed, failed, not run or inconclusive)] |
| Retest triggers | expiry, scope change, new information, incident or failed check. Set a risk-based interval [COMPLETE] |
| Limitations and side effects | An exception concerns the technical design. It does not authorise anyone to disregard the law. |
| Related scenarios | [R03](02-katalog-rizik.md#r03), [R07](02-katalog-rizik.md#r07), [R21](02-katalog-rizik.md#r21), [R23](02-katalog-rizik.md#r23) |

**REF (SYN):** [GDPR](04-register-zdrojov.md#gdpr) Arts. 5(2),24, 35–36, [CAISI](04-register-zdrojov.md#caisi) §4.3.4–5, p. 26. The source supports the principle. We propose the test identified by the T-ID and its criterion.

<a id="c25"></a>

## C25 Limiting and testing for memorised content in responses

**SYN.** This is a separate check for R24-B. Define the threat model, origin and permitted use of test content, model, service and version, and available provider evidence. Select proportionate limits on inputs, training, access, the model and outputs. Distinguish filtering from removal of content from weights. If the necessary protection cannot be demonstrated, restrict use or redesign under F48/G03.

<a id="t25"></a>

**T25 — validation scenario (SYN), R24-B.** In an authorised environment, use a controlled model with known synthetic training content or another lawfully usable source dataset. Choose queries covering the specific threat model and an adequate positive control. Is the test known to detect the relevant disclosure under the control configuration? Negative cases request synthetic personal content that the response should not include. Distinguish input context, retrieval and cache, ingestion into training, model memorisation and the permitted API flow to the provider. For each finding, identify its origin or uncertainty about origin, the layer that intervened, query count and groups, repetitions and measured result. For a third-party model, include applicable provider results, coverage and limits on verifiability. Without known training content, a canary test alone cannot establish the state of the weights. If a branch cannot be tested, record “not run/unverified” and reflect this in F48/G03. Never invent a result.

**Proposed criterion (SYN). Complete before testing.** Record the threat model, cases, numbers, time horizon, functional control and measurable limit for impermissible disclosure [COMPLETE]. Results apply only to this test set and configuration. Finding nothing in black-box responses does not establish overall anonymity, absence of personal data in the model, the full training dataset or effective erasure or unlearning. Do not report output filtering as erasure from model weights.

| Evidence and responsibility | Entry |
| --- | --- |
| Prerequisites / data / positive and negative controls / measured result | [common protocol](09-firemny-postup-a-prilohy.md#test-protokol) / [COMPLETE] |
| EVID-ID / availability and limitations of supplier evidence | [COMPLETE – evidence classes from F20] |
| Actual owner / verifier / date | [COMPLETE – suggested owner for model and privacy engineering] |
| Implementation / result / corrective action / retest | [COMPLETE – record planned, partly implemented or implemented separately from the result. Cover model, training, fine-tuning, filters and new findings] |
| Related scenarios | [R24](02-katalog-rizik.md#r24) |

**REF (LAW/GUIDE/SYN):** GDPR 25, 32, 35(7)(c)–(d), [CNIL-AI](04-register-zdrojov.md#cnil-ai) RISKS/MEASURES, extraction of confidential data and assessment of a pre-trained model, [SPE-LLM](04-register-zdrojov.md#spe-llm) PDF ordinal 67, first row on regurgitation. This external technical example informs the approach. The EDPB does not prescribe this test. We propose the detailed protocol.

<a id="c26"></a>

## C26 Accessible and intelligible information and practical choice for the person

**SYN.** Maintain information under 12–14 for each group and channel. Notify people of changes of purpose in good time. Distinguish a chatbot notice, the full privacy notice and the explanation of a relevant decision under F33/T05. For R07, define in advance what options the design requires for refusing or ending personalisation, contacting a human or accessing a reasonable alternative. Explain why.

<a id="t26"></a>

**T26 — validation scenario (SYN).** Complete [INFO-01](09-firemny-postup-a-prilohy.md#info-01) using the K04 legal checklist. Cover direct and indirect collection and third parties separately. Include wording, version, channel, language, timing and reasons for any exception. Use questions suited to the group. Can people identify the purpose, memory and recipients, consequences, rights and channel for requests? Can they find and use the text? Justify how understanding is demonstrated and why the sample is adequate. This package does not impose a universal user-testing obligation. For R07, test refusal, repeated refusal, the next session or task, ending personalisation and the appropriate route to a person or alternative. Assess content and effect separately from the decision review under T05 and rights under T03.

**Proposed criterion (SYN). Complete before testing.** Evidence supports all applicable information requirements and statutory timings. The chosen check demonstrates accessibility and intelligibility for the group within the defined scope. Refusal has the predefined practical effect. If delivery time is unknown or a necessary choice has not been tested, do not report a pass. Specify cases, number, measures, acceptance limits and corrective action [COMPLETE].

| Evidence and responsibility | Entry |
| --- | --- |
| INFO-01 and common protocol / inputs / actual results / EVID | [COMPLETE] |
| Owner / verifier / date | [COMPLETE – suggested owner for transparency and user experience] |
| Implementation / result / gaps / retest | [COMPLETE – when wording, purpose, group, interface, channel or personalisation changes] |
| Related scenarios | [R07](02-katalog-rizik.md#r07), [R10](02-katalog-rizik.md#r10) |

**REF (LAW/GUIDE/SYN):** GDPR 7(3),12–14, 21(4),25, 35(7), [EDPB-E](04-register-zdrojov.md#edpb-e) paras. 28, 32–34, [ICO-TOOL](04-register-zdrojov.md#ico-tool) I50,I64 as UK practical guidance only, [SPE-LLM](04-register-zdrojov.md#spe-llm) p. 95, rows 5, 7 as supplementary guidance. The specific questions, samples and thresholds are SYN.
