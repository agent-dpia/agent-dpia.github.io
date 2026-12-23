# AgentDPIA 0.3.4 beta

[Slovensky](README.md) · [English user guide](README.en.md)

AgentDPIA guides you through a data protection impact assessment (DPIA) under the GDPR for manual and automated processing, including AI systems and agents. It runs in your browser and works offline after the first complete load. No account, data storage server or AI service key is needed.

For the English interface, append `?lang=en` to the app address, for example `https://example.org/agentdpia/?lang=en`. Select the interface language in **Settings**. The document follows the interface language by default. You can choose a different document language in **Settings** or **Document**. Switching language leaves your own answers, evidence and project names unchanged. JSON backups retain the original Slovak template wording as internal metadata to verify the identity of questions and choices. For an English document, use Markdown or print to PDF.

AgentDPIA supports GDPR assessments. Check prohibitions and risk classification under the EU AI Act (EU) 2024/1689 separately. This independent project and its outputs are neither official tools nor opinions of the Slovak data protection authority, the EDPB or any other authority.

**Use fictional data to test this beta.**

## Assessment scope

If you rule out sensitive data during screening and then select health data in step 3, compare both answers. Correct the inconsistent choice and review the linked answers, reasons and conclusion. This warning can also appear after restoring a backup. The app preserves your earlier decision for review. It compares specific selections. Check your narrative separately.

In step 7, record the specific legal provision and its connection to the purpose for both a legal obligation and a public task. Selecting a legal basis does not establish that its conditions have been met.

Name the operation and choose any relevant areas. Indicate whether AI is involved. Areas can overlap. Your choices tailor the prompts, examples, risk scenarios and suggested tests. They do not determine any legal conclusion. Check significant decisions separately, including those based on fixed rules without AI.

- For ordinary CCTV choose **CCTV and video surveillance** and **No**. Check camera angles, retention, access and secondary use. The relevant questions and audit annex link to EDPB Guidelines 3/2019. The scenarios and tests are editorial examples.
- For AI, identify the known functions, including read-only access. If unsure, continue and check the scope with the process owner or supplier.
- Use **Scope** to change your selection, including after screening. Existing answers are retained. Review earlier choices, opinions, risks and the decision before relying on them. Older records keep their previous mode until you explicitly set their scope.
- The catalogue and completeness checks follow the same scope. Add any further risks. The full original methodology, including AI examples, is available under **Sources**. Adapted prompts, labels and scenarios are editorial wording with the original identifiers. Check the history and supporting files before sharing.
- You can use the optional AI interview even for processing without AI. You select the scope when accepting the draft.

## When the tool flags an answer

- Check related answers together as you first enter information. Earlier confirmations, contradictions or changed evidence may require a separate check. Restoring a backup keeps outstanding reviews.
- In step 7, record the three parts of the legitimate interests assessment or reference an existing document, its scope and outcome. Distinguish purposes in the table when there are several. Completing a field does not establish that the cited law applies.
- In step 9, distinguish approving an action from having a real opportunity to intervene before a decision takes effect. For solely automated decisions with significant effects, check the exception and safeguards.
- If no DPO has been appointed, check whether one is required and record why in step 13. Keep the question open if you are awaiting the appointed DPO’s advice.
- In steps 15 and 16, compare the assessment of risks with the proposed next action. Changes to permissions, a provider or a test may affect earlier findings. The original record remains visible. Confirming a review does not turn a failed test into a pass.
- For platform work, check the definition, place of work and systems used by the platform. Follow up any description-based prompt with an explicit assessment. National guidance depends on the country recorded during screening, the date and the circumstances. The interface language does not determine the applicable law.

All 12 areas offer examples of purposes and workflows. As you work through the 16 steps, use only examples that fit your processing. For instance, if you select **No** for sensitive data in a fingerprint attendance system, check whether the fingerprint uniquely identifies someone. Correct your answer or give your reasons, cite a specific source and confirm the review in screening. Leave the point open if unsure. In step 3 of the full DPIA, check the special categories follow-up too.

If the description mentions a criminal records check, screening prompts you to consider [GDPR Article 10](https://eur-lex.europa.eu/eli/reg/2016/679/2016-05-04/eng/pdf#page=11). The keyword hint does not change your answers or the outcome. Check what the text means in context.

Enter countries according to the competent authorities. For CCTV, employee monitoring, GPS or biometrics, you can fill in a missing country directly from step 13 and return to your draft answer. The interface language does not set jurisdiction. When relevant to a Slovak workplace, you can add a task in step 13 to check employee monitoring. Address it in section 5.2 separately from seeking views under GDPR Article 35(9).

Distinguish the source for a principle, the authors’ suggested risk or test and your own evidence of effectiveness. If the same person implements and checks a safeguard, consider a second reviewer or explain how you ensure impartiality.

## Working through the six topics

Select a topic or any of the 16 main questions in **Overview**. The guide covers purpose and operation, people and data, lawfulness and rights, risks and safeguards, consultations, then the decision and review. The original step numbers remain in Help and the action plan. Follow the data journey in the second topic and check the reason for the assessment in the third. You can also start with a separate screening.

- **Confirm and continue** checks the current answer and moves to the next available main question. **Come back later** leaves edited text as a draft. **I need information** lets you save a task. When you confirm a follow-up you can go to the next open item in the same topic. Waiting items remain available in the overview and final review.
- In **Responsibility**, add one card per supplier service and specify its scope. Record location, retention, backups, training, support access and other suppliers. In **To verify**, enter a reply and select **Review supplier reply**. Choose the service and only the facts supported by the response. Close the task and assess the legal implications separately. Recheck facts after a reply changes.
- In **Risks and safeguards**, select a risk to review or edit the original assessment, linked safeguards, tests, evidence, remedy and remaining risk. In **To verify** you can create or link a task from a commitment.
- In the last topic, open **Assessment details**. Insert suggestions for the revision, date and methodology individually. Check exceptions and departures. Record a separate finding and reason for each of the six launch checks. If another check has exactly the same scope, you can copy those details. Findings stay separate.

If selections are still in the draft when you leave a question, check the preview of the full answer. Add the selections, continue without them or return to editing. Insert any selections you want to keep before closing the browser.

In step 7, assess the legal basis for each purpose. For legitimate interests, you can separately record the specific interest, necessity and the balancing of rights. Review the draft and support it with evidence. Record the methodology edition separately from the app version.

## Help with the purpose and the task

1. Choose what you use personal data for or describe the purpose in your own words. Record additional uses separately. When several purposes apply, choose which one to illustrate. This only changes the writing aid.
2. Check the fictional example before using it. In the next step you can build a task description from five parts or write it directly. The suggested wording, questions and examples are editorial aids. They do not determine permissions, risk, the legal basis or the outcome of the assessment.
3. Insert, edit and confirm each answer separately. Changing choices or language does not rewrite an inserted answer. Review it after any change. Drafts are saved per purpose in the browser and in unencrypted JSON backups. Clear unwanted drafts before sharing a backup.

## Using an earlier answer

- Check where each suggestion came from. Select a whole item or highlight an excerpt. You can also select suggested wording. Preview your choices, insert them and add the details of your case. If the source changes, the guide flags related answers for review and keeps your wording.
- In step 11, choose a relevant scenario and edit it. In step 12, you can link a safeguard with a proposed test and success criterion. Record the outcome and evidence after testing. You can also use the full catalogue or create your own entry.
- Assess the legal basis, necessity, risk ratings, advice and decision separately. Suggested sentences are examples written by the authors. The audit annex records the origin of inserted text.
- **Check the history before sharing.** The audit annex and unencrypted JSON backup retain the original excerpts even after you edit or remove them from an answer.

## How follow-up questions work

Each of the 16 steps can highlight one relevant follow-up below the main question. Expand **More related questions** to see the rest. Each item explains why it appears and links to the underlying material. The rules use your choices and records locally. Review the wording yourself.

- Check existing information before confirming it. The guide never confirms it for you.
- If you are unsure, you can link one task to several questions. Review each answer when your colleague replies.
- A suggested exclusion takes effect when you confirm it with a reason. Changes to supporting information reopen related conclusions for review. The audit and backup preserve the history.
- **Review DPIA** groups all 41 follow-ups by status, including deferred items. The main step count only measures progress through the guide.

## Reuse existing information

Where records already exist, check the source. Select **Use this entry** to link the whole entry or a selected excerpt. Choose or enter its scope. For scale estimates from screening, tick only the details actually covered by the excerpt. Fill any gaps. Revisit affected assessments after a source changes. The audit keeps the earlier excerpt even after you unlink it.

Enter the verifier, planned test date and expected record on the specific safeguard in step 12. Record actual results and evidence after testing. The verifier also appears in the list of roles in step 4.

The final review shows what you can do now, what you are waiting for and what comes next. Critical safeguards with outstanding checks appear directly in the review. Expand **All questions, tasks and detailed checks** to see deferred items too. Counts overlap because a topic can require both information and review.

## Prepare a DPIA with your own AI

1. [Open the interview page](https://agent-dpia.github.io/?lang=en#ai). Select **Copy prompt** and paste it into a new chat in an approved tool. If the assistant cannot open the public link, attach the [English guide](ai/guide-en.md). It includes field mappings and source references.
2. Describe a case without identifying real people. The assistant should ask one question at a time and distinguish your statements, document references, proposals, assumptions and questions. Say when you are unsure. Correct the summary before asking for the file.
3. Return to the interview page. Choose the file from your chat or paste its JSON text. Review the sources and destinations, edit mistakes and select only the items you want to keep. Filtering preserves selections in other groups. **Create new DPIA** saves the draft in this browser. Until then, reloading discards the preview.
4. Review the screening first, then purposes, actions, rights, risks and safeguards. Find assumptions and questions under team tasks. Complete legal assessments, tests, opinions and decisions yourself. Save a separate JSON backup to continue later.

The prompt contains a public guide link and no local answers. Your external provider processes what you share under its own terms. Keep backups, personal information, secrets and credentials out of the chat. The built-in example also works without a chat. Check claims against the actual source documents yourself.

The [agentdpia-interview v1 format](ai/interview.schema.json) is separate from backups. The limit is 512 KiB and 200 items. Try the [fictional sample](ai/example-en.json). The app also checks for duplicate keys, cross-item links and aggregate limits. When editing the guide, run `node scripts/build_interview_guides.mjs` and then `python3 scripts/update_cache.py`.

## Do I need a DPIA?

If you are still deciding whether your organisation needs a DPIA, choose **Do I need a DPIA?** on the home page. Give the screening a name and go through the five steps. The record stays in this browser.

1. Describe who will process the data, why and who will be affected.
2. Consider all nine [WP248 rev.01](https://ec.europa.eu/newsroom/article29/items/611236/en/) criteria. Give a reason for each answer or leave it open for review.
3. Check [Article 35 GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng). If earlier facts rule out a specific case under paragraph 3, open the supporting answer to see your reasoning. Confirm the proposed links together or review each separately. A change to a linked fact reopens the affected case. Consider the overall risk to people, the conditions for any exception and whether an earlier assessment covers your operation.
4. Add each relevant country or supervisory authority. Record the exact source, date and result of your check. The app does not look up national lists for you.
5. Read **AgentDPIA guidance** and the reasons. A specific legal ground can indicate a mandatory DPIA. A combination of risk indicators may warrant a DPIA even without a confirmed duty. Missing or conflicting facts lead to targeted checks. A finding that no mandatory ground has been identified does not authorise processing.

The guidance is an editorial aid based on Article 35 GDPR and WP248 rev.01, sections III.B.a–b. It uses selected answers. It does not interpret free text, inspect attachments or verify legal sources. Two indicators usually point towards a DPIA. One alone may be enough. Review any Article 35(10) exception and the scope of any Article 35(5) list separately. Record the controller’s own conclusion, reasoning, advice from the data protection officer (DPO) or an explanation, responsibility and review arrangements. Revisit the conclusion if the underlying facts change.

Print the **Result**, save it as PDF or download it as Markdown, including any open items. Save a JSON backup to continue working later. **Continue to full DPIA** expands the same record. Choose which details to copy into draft answers. Nothing is selected in advance. You can compare the controller details with screening and explain a difference in the guide. To retain the original state, back it up or duplicate it first. Your answers remain in the section on the need for a DPIA and in expert worksheet K02. You can also access the screening result from the full DPIA document. The guide distinguishes completeness of the record, the legal conclusion on whether a DPIA is needed and the decision to begin processing.

If you select No nine times, check your answers against the description and confirm the review, including when you reopen an older record. Local keyword hints do not determine the result. If you change an answer, review or edit the original reason. At step 5 of the full DPIA you can leave screening open and continue.

For recruitment, choose the option for selecting or assessing people. Check timely human intervention and compare outcomes across groups. Suggested scenarios and tests are editorial examples. Revisit screening, affected answers and the decision brief if the purpose, people or workflow change. Alerts preserve the original assessment. The supplementary register in **Sources** and the audit annex distinguishes national references from the common methodology.

## Your first assessment

1. Try **View example**. An online shop complaint illustrates what changes when a person or an agent sends a message. The example is not saved.
2. Select **Start a new DPIA** and enter a name. Manual entry starts with blank answers. Describe one specific task, whom it helps and why it needs the data.
3. In **Guide**, work through six topics with 16 key questions. Use your own words, expand common choices and read examples. Under **Reuse a previous answer**, review the suggested text. It is appended only when you choose to add it. Choose **Yes**, **No** or **Unsure** in the short prompts to highlight relevant follow-ups. The app does not infer answers from free text. Other details are available below the main question. Both the detailed editor and the short guide use the same record. **Method and source** opens the original supporting material.
4. If information is missing, choose **I need information** or **I don’t know yet** in a follow-up. Find the question, assignee and due date under **To verify**. Select a recipient and review their open questions. Drafts may include service names, countries and your own wording. Remove sensitive details before copying or saving as TXT. The app does not send the questions. Record the result and update the corresponding answer after checking. **Not applicable** requires a reason. Skipped questions stay open.
5. Consider harm to people even when the system works as intended. For each specific harm, identify a safeguard, an owner, how you will test it and supporting evidence. Distinguish planned safeguards, actual implementation and verified results. Review the other scenarios and add your own.
6. In **Document**, choose the **Decision brief** for management, **DPIA with supporting schedules** for review including screening reasons, **Action plan** for work by owner or **Audit annex** for references, checks and changes. You can also choose the main assessment only, the extended summary or the entire document. The brief shows assessment progress, DPO advice, the controller’s response, the decision and outstanding actions. Long opinions and conditions may require more than one page. Check the scope and any external evidence before sharing. From a paragraph in the full assessment you can jump to an answer, edit it and return. Download the selected sections as Markdown or print them. To create a PDF, choose the save-to-file option in the print dialogue. Turn off browser headers and footers if needed.
7. Before sharing, check outstanding issues, sources, annexes and the decision record. Save a separate **JSON backup** to continue working in the app.

You can copy the sector from screening into the processing context. Describe the scope separately. If you start a required DPIA while criteria remain open, revisit them before completion. Check the legal basis for every purpose. For each action, confirm which safeguards linked to the risk apply to this action. Test them separately.

The preview opens bundled sources offline. Downloaded Markdown links to the relevant section of the selected language edition on the public AgentDPIA site. Links identify the source revision and exclude your answers. On a new device you need an internet connection to open them for the first time.

## Purposes and AI actions

Start by copying the introductory description or adding a purpose. For each purpose give a separate reason for using the data, a legal basis and evidence. When relying on legitimate interests, consider the specific interest, necessity and alternatives, and the balance with people’s rights. The same records appear in the guide, expert worksheet K03 and the document. Your additional notes remain separate.

For each action, select the purposes it serves. Record permissions, how they are enforced, when a person can intervene and how to remedy errors. Use **Risks, safeguards and tests** to revisit the action after adding risks and safeguards. Link a specific test to its safeguard and evidence. Compare the expected effect with the observed result. Linking records to an action still leaves you to connect the risk to its safeguard and assess effectiveness.

## Finding your way around

- In step **11**, record a risk and describe the harm. In step **12**, link a safeguard, assign an owner and deadline and define a test and success criteria. Distinguish the projected risk from verified test results. In step **16**, record the controller’s actual decision, scope, conditions and next review. A note alone remains a draft. All outputs draw on the same records. The DPIA groups open questions after the conclusion.
- **All topics** shows the status of each key question. You can leave a draft ready for assessment or mark it as waiting for information. Empty questions and justified exclusions have separate statuses. Screening has its own completeness checks. Confirm details separately. **Review DPIA** also shows open questions, worksheets, tasks, risks, safeguards, tests and decision checks. Even at 16 out of 16, review the applicable details, supporting records and controller’s decision. The app never excludes a question or authorises processing automatically.
- **To verify** suggests next steps and questions for colleagues. When closing a task, you can review and append the result to your original text. Confirm the answer in the guide afterwards. If a data flow is incomplete, create a task and continue. You can fill in the details later.
- Start each risk and safeguard with a short description. For each risk, assess severity and likelihood before and after safeguards. Confirm the suggested level or choose another. **To verify** lists missing ratings and safeguards without a linked risk. The document summary also compares risks. The scale in annex 09 is optional guidance. Explain departures and assess high risk to people separately.
- Link each relevant action to a risk, safeguard and evidence. Indicate whether the safeguard is essential for the phase. Record failures, remedies, owners, deadlines and retests. A verified test report can document a failure.
- The app compares structured entries and their links. Review free text and external evidence yourself. If evidence changes, revisit the earlier estimate, remaining risk and Article 36 assessment. An alert leaves your assessment and the controller’s decision intact.
- The examples and short explanations are the authors’ guidance for the corresponding questions and scenarios. See the detailed materials and audit annex for the original procedure and references.

## Data and backups

On first use the browser automatically stores app files and reference materials for offline use. Clearing site data can remove your records too. Back them up first.

Before importing, look for **AgentDPIA 0.3.4 beta** in the footer. The JSON backup records this release as `"appVersion": "0.3.4-beta"`. The `version` field identifies the backup format. The methodology has its own edition number, 0.4. Keep a copy of the original file.

Your DPIAs stay in the local storage associated with this browser, profile and app address. The app does not transmit them to the author, a server or a remote model. It includes no analytics. The author acquires no access to answers or rights to your DPIAs through the app. When you visit the app on GitHub Pages, GitHub logs [the visitor’s IP address](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) for security. The app asks the browser to disable spell checking in text fields. Also check the settings of your browser, keyboard and extensions. Opening an external source takes you to the publisher’s site.

**The app does not encrypt browser storage or exports.** Protect your device, profile, clipboard and downloads. Standard export filenames include the date and omit the assessment name. Files can contain sensitive data and descriptions of weaknesses. Check the entire file before sharing. Only enter what you need. The evidence register records descriptions and storage locations. Keep attachments separately. A browser can erase local data, especially in private browsing or when storage is cleared.

- For one DPIA, choose **Document → JSON backup**. For all assessments, choose **My DPIAs → Back up all DPIAs**. If another tab saved a newer version, an individual backup includes the newer saved record and a warning appears. Reopen the record before editing. Save any draft in the tab where you wrote it first.
- Choose **Restore from backup** to restore your work. The app checks the file and creates new copies after you confirm. The limit is 100 assessments and 20 MiB per file. For a larger backup, download and restore all offered parts.
- Import supports compatible formats 2–7 that use the same methodology and question identifiers, including older backups without an app version. If a backup uses a newer format or contains unsupported fields from a newer release, save your work, connect to the internet and update the app. Keep the original file and do not clear site data. For an invalid file, check that you have a complete JSON backup.
- If saving fails, **keep the tab open and avoid opening another copy** until you save or export the draft. Changes in conflicting tabs are not merged automatically. The emergency export of an incompatible or oversized original record supports separate recovery with technical assistance.
- Pages on the same origin may share access to storage. Separate paths alone cannot isolate sensitive information. Check the entire web origin, who administers it and your browser extensions.

Reloading an editor in the same tab reopens your step. The tab remembers the record ID and route. The date beside a record is the last local JSON download request. Check that the file was actually saved. The app cannot verify this. A reminder appears seven days after creation or the last export.

Safari may remove local data after seven days of browser use without interaction with this site. A home screen web app has a specific exemption from this limit. See [WebKit’s policy](https://webkit.org/tracking-prevention/). Back up your work before taking a break or updating. When the update banner appears, finish edits in all tabs and select **Save and update**.

## GitHub Pages

1. **Before updating**, back up all DPIAs on the original site as JSON. Keep the backup outside the public repository. Retain the same address, path and browser profile. Finish edits in other tabs before switching.
2. Unpack the archive. Place the **contents** in the directory published through Pages, including `index.html`, `sw.js`, `.nojekyll`, `.gitignore` and all subdirectories. Update all application files together. Keep private exports, client materials and the original ZIP out of the repository.
3. For an initial deployment from the root of the main branch, go to **Settings → Pages → Build and deployment** and select **Deploy from a branch → main → / (root)**. Keep the existing source for a working deployment. The app supports both a site root and a project path. No build is required.
4. Open the published HTTPS address. If you see the old interface, apply the available update under **Data protection and installation**. Alternatively, save your work, close every app tab and window and reopen the app online. Do not clear site data.
5. Check for **AgentDPIA 0.3.4 beta** and **Ready offline** in the footer. Open your original DPIA. If it is listed, skip reimporting the backup. When moving to another address, restore from the file.
6. Test with fictitious data, reload the page, try a backup and reopen the app offline. Installation on the home screen or desktop depends on the browser.

For a local trial, run the following command in the root directory and open `http://127.0.0.1:8080/?lang=en` in a browser. Opening a file directly via `file://` does not provide web app mode.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

## Methodology and limits

The [methodology](podklady-en/dpia-agenticka-ai/00-sprievodca.md) includes 45 sections of the EDPB template, 57 questions, nine organisational worksheets, 24 risk scenarios, 26 proposed safeguards with tests and six decision criteria. See the [source register](podklady-en/dpia-agenticka-ai/04-register-zdrojov.md), [crosswalk](podklady-en/dpia-agenticka-ai/05-crosswalk-a-zdrojova-stopa.md) and [EDPB inventory](podklady-en/dpia-agenticka-ai/07-inventar-originalu-edpb.md) for the origins and limitations of each item.

The methodology records source status as at **2 December 2026**. The materials list the EDPB template and explainer v1.0 as consultation documents. Before use, check current law, applicable national lists and the circumstances of your deployment. Language selection never determines jurisdiction. The register identifies the specific language editions originally checked, including the Slovak GDPR corrigenda. Check the texts applicable to your assessment. The simplified questions, examples and scenario ordering rules are the authors’ aids. In the detailed materials SYN identifies an adaptation by the authors, REF a source reference and EVID your own evidence records.

The guide flags missing details, selected inconsistencies and changes to key answers. Rule-based checks cannot assess the truth of free text, completeness of all relevant context, effectiveness of safeguards or lawfulness of processing. The change log covers selected changes to answers. It provides neither a full version history nor an electronic signature. Before a significant change, create a copy and a backup.

Tailor each DPIA to its deployment and arrange expert review. The controller makes the decision. Where the conditions of Article 36(1) GDPR are met, the controller must consult the supervisory authority before processing. Completing a form does not authorise processing. The app covers DPIAs under the GDPR.

## Licences and attribution

**Tomáš Mičo**. Original code is licensed under [MIT](LICENSE), original content under [CC BY 4.0 with additional permission for your DPIAs](LICENSE-CONTENT.en.md). The original sources, local fonts and Marked library retain their [respective terms](THIRD-PARTY-NOTICES.en.md). See the [licence summary](licence.html).

## Languages and assessments

The guide and documents are available in English and Slovak. `assets/i18n.js` handles interface and document languages separately. When adding a language in `assets/locales/`, preserve identifiers, links, variables and users’ original answers. Check grammatical forms, dates, previews, printing and backups. Release each language only after checking coverage and obtaining expert review.

In `assets/project.js` the system type and actions are shared deployment facts. Each module creates its own answers, evaluates them under its own rules and builds its own document. The DPIA module includes standalone screening. Any further assessment type should have a separate scale, decision and evidence. Test the module in isolation and in combination with others, including recovery from a backup.

## Changes and checks

Modules and styles are in `assets/`, schemas and options in `data/`, and source materials in `podklady/` and `podklady-en/`. When changing a question or option, check data compatibility. Always refresh the offline manifest after changing published files. The tests require Node.js, Python with Playwright and Chromium. Set `DPIA_CHROMIUM` to specify a browser executable if needed. The tests run their own local server and use temporary data.

```sh
python3 scripts/verify_sources.py
python3 scripts/update_cache.py
node tests/all.test.mjs
python3 tests/run_browser_tests.py
```

For deliberate changes to methodology inputs, run `python3 scripts/generate_schema.py` and `python3 scripts/generate_schema.py --lang en` first and check the mapping. Regenerating icons requires Pillow. Hosting the app on Pages requires no additional packages.
