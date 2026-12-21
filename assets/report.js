import {
  answerStates,
  riskFields,
  riskEnums,
  controlFields,
  controlEnums,
  evidenceFields,
  evidenceEnums,
  evidenceClasses,
  gateFields,
  gateEnums,
  decisionFields,
  decisionEnums
} from './definitions.js';
import {
  questions,
  topics,
  fieldText,
  complete,
  extraText,
  linked,
  plainTitle,
  selection
} from './guide.js';

import {
  estimate,
  controlState,
  riskState,
  factsGap
} from './assessment.js';

function initialText(r) {
  const {
    name,
    value,
    message,
    pending
  } = estimate(r, 'inherent');
  return name + ' · ' + (r.inherentLevel ? (pending ? 'Nepotvrdený odhad · ' : '') + value : 'treba doplniť') +
    (message ? '\n\n' + message : '');
}
export const reportNames = {
  summary: 'Zhrnutie',
  full: 'Úplné posúdenie',
  audit: 'Auditná príloha',
  all: 'Celý dokument'
};
export const recordName = (x, s) => x.title || x.code || s.controls.find(c => c.id === x.sourceId)?.title || s.risks.find(r => r.id === x
  .sourceId)?.title || x.content?.slice(0, 100) || 'Záznam bez názvu';
const pin = (path, label = 'Zdroj') => '[' + label + '](podklady/' + path + ')';
const status = (p, id) => p.fields[id].status === 'na' ? 'Vylúčené z posúdenia' : complete(p, id) ? '' : 'Na doplnenie';
const base = 'dpia-agenticka-ai/';
const line = (label, val) => val ? '**' + label + '**\n\n' + val + '\n\n' : '';

function show(record, defs, enums, esc) {
  return Object.entries(defs).filter(([k]) => record[k]?.trim()).map(([k, label]) => '**' + label + '** · ' + esc(enums[k]?.[record[k]] ||
    record[k])).join('\n\n');
}

function shorten(t) {
  return t.length > 430 ? t.slice(0, 428) + '…' : t
}
export function generateReport(p, s, mode, issues, esc) {
  const g = p.guide,
    parts = [];
  const f = id => s.fields.find(item => item.id === id);
  const text = id => {
    const a = p.fields[id],
      item = f(id),
      answer = fieldText(p, item),
      picks = selection(item, a);
    if (!picks.length || a.status === 'na') return answer;
    const caption = id === 'F16' ? 'Činnosti' : complete(p, id) ? 'Vybrané možnosti' : 'Na preverenie';
    return [answer, caption + ' · ' + picks.join(' · ')].filter(Boolean).join('\n\n');
  };
  const records = [...p.risks, ...p.controls, ...p.evidence];
  const tasks = g?.tasks.filter(t => !t.done) || [],
    warnings = issues.filter(x => x.path.endsWith('.conflict') || x.path.endsWith('.high') || x.path.endsWith('.protection') || x.path
      .endsWith('.excluded') || x.path.startsWith('changes.'))
    .sort((a, b) => Number(b.path === 'decision.conflict') - Number(a.path === 'decision.conflict'));
  const title = mode === 'audit' ? 'Auditná príloha' : mode === 'summary' ? 'Zhrnutie posúdenia' :
    'Posúdenie vplyvu na ochranu osobných údajov';
  const names = x => esc(recordName(x, s));
  const links = id => linked(p, id).map(x => (x.classes ? 'Podklad · ' : x.harm !== undefined ? 'Riziko · ' : 'Opatrenie · ') + names(x))
    .join(' / ');
  const add = value => {
    if (value?.trim()) parts.push(value.trim())
  };
  const head = (id, label) => {
    const a = (id === 'F25' && p.fields[id].status !== 'na' ? [fieldText(p, f(id)), selection(f(id), p.fields[id]).join(' · ')].filter(
      Boolean).join('\n\n') : fieldText(p, f(id))) || text(id);
    const gap = factsGap(p, id);
    const caution = gap && p.fields[id].status !== 'na' ? gap : '';
    if (a || p.fields[id].choices.length) add(line(label + (complete(p, id) ? '' : ' · na doplnenie'),
      [esc(shorten(a)), caution].filter(Boolean).join('\n\n')));
  };
  const recordTitle = record => names(record) + (record.code && record.title ? ' · ' + esc(record.code) : '');
  add('# ' + esc(p.name));
  add('**' + title + '** · ' + new Date(p.updatedAt).toLocaleDateString('sk-SK') + ' · ' + (issues.length ? 'Otvorené body na posúdenie' :
    'Na odbornú kontrolu'));
  if (mode !== 'audit') {
    add('Stav dokumentu vyjadruje úplnosť záznamov. Posúdenie aj rozhodnutie o konkrétnej fáze patria prevádzkovateľovi.');
    if (warnings.length) add(line('Vyžaduje pozornosť', warnings.slice(0, 6).map(x => '- ' + esc(x.message)).join('\n') + (warnings.length >
      6 ? '\n- Ďalšie otvorené body sú uvedené v auditnej prílohe.' : '')));
  }
  if (mode === 'summary' || mode === 'all') {
    if (mode === 'all') add('## Zhrnutie pre rozhodnutie');
    add(line('Stav rozhodnutia', p.decision.state ? 'Záznam prevádzkovateľa · ' + decisionEnums.state[p.decision.state] :
      'Rozhodnutie prevádzkovateľa zatiaľ nie je zaznamenané.'));
    if (p.decision.scope) add(line('Rozsah rozhodnutia', esc(p.decision.scope)));
    head('F10', 'Rozsah posúdenia');
    head('F14', 'Účel spracúvania');
    head('F19', 'Úloha agenta a zásah človeka');
    head('F13', 'Dotknuté osoby a údaje');
    head('F09', 'Potreba posúdenia');
    head('F25', 'Právny základ');
    head('F27', 'Citlivé údaje');
    head('F41', 'Posúdené alternatívy');
    head('F42', 'Primeranosť');
    if (!p.risks.length) add('**Riziká pre ľudí** · Konkrétne scenáre ešte treba posúdiť.');
    for (const r of p.risks) {
      const cs = linked(p, r.id).filter(x => x.state !== undefined && x.validation !== undefined);
      const points = [esc(shorten(r.harm || 'Chýba opis ujmy.')),
        cs.length ? cs.map(c => names(c) + ' · ' + controlState(c)).join('\n\n') : 'Priradenie opatrení treba preveriť.',
        riskState(r, issues), r.owner && 'Zodpovedá · ' + esc(r.owner)
      ];
      if (r.residualReason) points.push(esc(shorten(r.residualReason)));
      add(line(recordTitle(r), points.filter(Boolean).join('\n\n')));
    }
    head('F48', 'Zostávajúce riziká a neistoty');
    head('F56', 'Predchádzajúca konzultácia');
    head('F57', 'Dôvody rozhodnutia');
    add(line('Podmienky a termíny', esc(p.decision.conditions)));
    add(line('Ďalšia kontrola', esc(p.decision.review)));
    const todo = tasks.slice(0, 4).map(t => '- ' + esc([t.question, t.owner, t.due].filter(Boolean).join(' · '))).join('\n');
    if (todo) add(line('Úlohy na overenie', todo));
    const open = topics.filter(t => t.ids.some(id => questions[id] && !complete(p, id))).map(t => t.name);
    if (open.length) add('**Rozpracované témy** · ' + open.join(', ') + '.');
    if (issues.length) add('Pred rozhodnutím skontrolujte otvorené otázky, podklady a podmienky v úplnom posúdení a auditnej prílohe.');
  }
  if (mode === 'full' || mode === 'all') {
    for (const node of s.nodes) {
      add('#'.repeat(node.level) + ' ' + node.title);
      const missing = [];
      for (const id of node.fields) {
        const val = text(id),
          st = status(p, id);
        if (val) add(line(plainTitle(f(id)) + (st ? ' · ' + st : ''), esc(val)));
        if (['F03', 'F06'].includes(id) && p.fields[id].refs.trim()) add(line(id === 'F03' ? 'Evidencia' : 'Dátum alebo podklad', esc(p
          .fields[id].refs)));
        if (links(id)) add(links(id));
        if (!val || !complete(p, id)) missing.push(p.fields[id].status !== 'na' && factsGap(p, id) || questions[id][0]);
        if (id === 'F46')
          for (const r of p.risks) {
            add(line(recordTitle(r), [r.cause, r.harm, r.baseline && 'Východisková ochrana · ' + r.baseline, initialText(r), r
              .inherentReason, r.owner ? 'Za posúdenie zodpovedá ' + r.owner : ''
            ].filter(Boolean).map(esc).join('\n\n')));
          }
        if (id === 'F47')
          for (const c of p.controls) {
            add(line(recordTitle(c), [c.description, c.reason, 'Zavedenie · ' + controlEnums.state[c.state], 'Výsledok skúšky · ' +
              controlEnums.validation[c.validation], c.criterion && 'Kritérium · ' + c.criterion, c.results, c.limits, c.owner &&
              'Zodpovedá · ' + c.owner, c.deadline && 'Termín · ' + c.deadline,
              ...linked(p, c.id).map(x => (x.classes ? 'Podklad · ' : 'Riziko · ') + recordName(x, s))
            ].filter(Boolean).map(esc).join('\n\n')));
          }
        if (id === 'F48')
          for (const r of p.risks) add(line(recordTitle(r), [riskState(r, issues), estimate(r, 'residual').message, r.residualReason, r
            .legalHighReason, r.review
          ].filter(Boolean).map(esc).join('\n\n')));
        if (id === 'F57') {
          for (const gate of s.gates) {
            const data = p.gates[gate.id];
            add('**' + gate.title + '** · ' + gateEnums.result[data.result] + (data.reason ? ' · ' + esc(data.reason) : ''));
            add(links(gate.id))
          }
          add(line('Rozhodnutie prevádzkovateľa', show(p.decision, decisionFields, decisionEnums, esc) ||
            'Treba zaznamenať rozhodnutie a podmienky pre konkrétnu fázu.'));
          add(links('decision'));
          for (const t of tasks) add('**Na overenie** · ' + esc([t.question, t.owner, t.due].filter(Boolean).join(' · ')));
        }
      }
      if (missing.length) add('**Doplniť** · ' + missing.join(' '));
    }
  }
  if (mode === 'audit' || mode === 'all') {
    add('## Auditná príloha');
    add('Posúdenie vplyvu na ochranu osobných údajov — vlastné záznamy používateľa.');
    add('Verzia metodiky ' + s.methodology + ' · zdrojový stav ' + s.legalSourceStatus + ' · záznam ' + esc(p.id) + ' · revízia ' + p
      .revision + ' · ' + esc(p.updatedAt));
    add(
      'SYN znamená autorskú adaptáciu alebo príklad, REF označuje zdroj. Otázky sprievodcu sú zjednodušené formulácie pôvodných položiek. Zvolené pomôcky samy osebe nepotvrdzujú skutkový ani právny záver.'
      );
    add('Podklady · ' + pin(base + '04-register-zdrojov.md', 'Register zdrojov') + ' · ' + pin(base + '05-crosswalk-a-zdrojova-stopa.md',
      'Mapa položiek') + ' · ' + pin(base + '07-inventar-originalu-edpb.md', 'Inventár EDPB'));
    add(
      'Porovnanie odhadov používa voliteľnú stupnicu SYN-M1 v [prílohe 09](podklady/dpia-agenticka-ai/09-firemny-postup-a-prilohy.md#syn-m1). Výsledok neurčuje právny záver.');
    add('### Otvorené body');
    if (issues.length) {
      add('Nevyplnené alebo neuzavreté položky sú zoskupené podľa témy. Vecnú správnosť a účinnosť opatrení musí preskúmať človek.');
      for (const t of topics) {
        const pending = t.ids.filter(id => questions[id] && !complete(p, id));
        if (pending.length) add('**' + t.name + '** · ' + pending.join(', '));
      }
      const other = new Map();
      for (const issue of issues) {
        const [type, id] = issue.path.split('.');
        if (type === 'fields' || warnings.some(w => w.path === issue.path)) continue;
        const label = ({
          worksheets: 'Doplňujúce karty',
          dispositions: 'Posúdenie scenárov',
          risks: 'Riziká',
          controls: 'Opatrenia a skúšky',
          evidence: 'Podklady',
          gates: 'Podmienky rozhodnutia',
          decision: 'Rozhodnutie',
          tasks: 'Úlohy',
          changes: 'Zmeny'
        })[type] || 'Skontrolovať';
        if (!other.has(label)) other.set(label, new Set());
        other.get(label).add(type === 'worksheets' || type === 'dispositions' || type === 'gates' ? id : issue.message);
      }
      for (const [key, items] of other) add(line(key, [...items].map(esc).join(' · ')));
      for (const warning of warnings)
        if (!['tasks', 'changes'].includes(warning.path.split('.')[0])) add('**Preveriť** · ' + esc(warning.message));
    } else add('Kontrola vyplnenia nenašla medzery. Výsledok nepotvrdzuje súlad ani povolenie začať.');
    for (const t of g?.tasks || []) add(line(t.done ? 'Vybavená úloha' : 'Otvorená úloha', esc([t.field, t.question, t.owner, t.due, t
      .reply
    ].filter(Boolean).join(' · '))));
    for (const x of g?.changes || []) add(line('Zmena · ' + x.field + ' · ' + x.date, esc([x.message, 'Pred zmenou', x.previous, x
      .resolution ? 'Výsledok kontroly · ' + x.resolution : 'Na nové posúdenie'
    ].join('\n\n'))));
    add('### Odpovede a zdroje');
    for (const item of s.fields) {
      const a = p.fields[item.id];
      add('**' + item.id + ' — ' + item.title + ' (SYN)** · ' + (complete(p, item.id) ? answerStates[a.status] : 'Na doplnenie') + ' · ' +
        pin(item.source) + ' · ' + item.dt.join(
          ', '));
      add(questions[item.id][0]);
      add(line('Vybrané pomôcky', a.choices.map(id => esc(item.options.find(o => o.id === id).label)).join(' · ')));
      add(line('Údaje zo sprievodcu', esc(extraText(p, item.id))));
      if (item.id === 'F19' && g?.send === 'unknown') add('Oprávnenie na odoslanie · zatiaľ neznáme.');
      add(line('Odpoveď', esc(a.text)));
      add(line('Odôvodnenie', esc(a.reason)));
      add(line('Podklady', esc(a.refs)));
      add(links(item.id));
      add(item.refs.join('\n\n').replaceAll('](04-register-zdrojov.md', '](podklady/' + base + '04-register-zdrojov.md'));
    }
    add('## Karty a prílohy 09');
    for (const w of s.worksheets) {
      const a = p.worksheets[w.id];
      add('### ' + w.title);
      add(pin(w.source) + ' · ' + answerStates[a.status]);
      add(links(w.id));
      add(show(a, {
        reason: 'Odôvodnenie',
        text: 'Záver',
        refs: 'Podklady'
      }, {}, esc));
      for (const k of w.prompts)
        if (a.prompts[k.id].trim()) add(line(esc(k.label), esc(a.prompts[k.id])));
      for (const table of w.tables)
        for (const [i, row] of a.tables[table.id].entries()) {
          add('**' + esc(table.label) + ' · ' + (i + 1) + '**');
          row.values.forEach((v, j) => {
            if (v.trim()) add(line(esc(table.headers[j]), esc(v)))
          });
        }
    }
    add('## Výber rizík');
    for (const r of s.risks) {
      const d = p.dispositions[r.id];
      add('**' + r.id + ' ' + r.title + '** · ' + ({
        '': 'Otvorené',
        yes: 'Relevantné',
        no: 'Vylúčené',
        uncertain: 'Neisté'
      })[d.status] + ' · ' + pin(r.source) + (d.reason ? '\n\n' + esc(d.reason) : ''));
    }
    for (const [label, arr, fields, enums] of [
        ['Riziká pre ľudí', p.risks, riskFields, riskEnums],
        ['Opatrenia a skúšky', p.controls, controlFields, controlEnums],
        ['Register podkladov', p.evidence, evidenceFields, evidenceEnums]
      ]) {
      add('## ' + label);
      if (!arr.length) add('Bez pridaných záznamov.');
      for (const r of arr) {
        add('### ' + recordTitle(r));
        add('Označenie · ' + esc(r.id));
        const src = [...s.controls, ...s.risks].find(x => x.id === r.sourceId);
        if (src) {
          add(pin(src.source, src.id) + (src.testId ? ' · ' + pin(src.source.split('#')[0] + '#' + src.testId.toLowerCase(), src.testId) :
            ''));
          add(src.refs.join('\n\n').replaceAll('](04-register-zdrojov.md', '](podklady/' + base + '04-register-zdrojov.md'))
        }
        add(show(r, fields, enums, esc));
        if (r.classes?.length) add('Druh podkladu · ' + r.classes.map(k => evidenceClasses[k]).join(' · '));
        for (const l of g?.links || [])
          if (l.from === r.id || l.to === r.id) {
            const id = l.from === r.id ? l.to : l.from,
              x = records.find(item => item.id === id);
            add('Prepojenie · ' + (x ? names(x) + ' · ' : '') + esc(id));
          }
      }
    }
    add('## Podmienky rozhodnutia');
    add(pin(base + '09-firemny-postup-a-prilohy.md#rozhodnutie', 'Metodika rozhodovania'));
    for (const gate of s.gates) {
      add('### ' + gate.id + ' ' + gate.title);
      add(show(p.gates[gate.id], gateFields, gateEnums, esc) || 'Na posúdenie.');
      add(links(gate.id))
    }
    add('## Rozhodnutie prevádzkovateľa');
    add(links('decision'));
    add(show(p.decision, decisionFields, decisionEnums, esc) || 'Rozhodnutie ešte nebolo zaznamenané.');
    add(
      'Odkazy na podklady sú relatívne k súborom aplikácie. Externé dôkazy uchovávajte osobitne. Tento dokument neslúži na obnovenie údajov v aplikácii.'
      );
  }
  return parts.join('\n\n') + '\n';
}
