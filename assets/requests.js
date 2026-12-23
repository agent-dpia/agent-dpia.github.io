// Request drafts stay local. Only the displayed, editable text leaves this view on the user's command.
import {workplaceCheck,workplaceQuestion} from './jurisdiction.js';
import {t, exportName, calendarDate} from './i18n.js';
import {sameRole} from './defaults.js';
import {flowKeys} from './assessment.js';
import {h, field, button, download, modal} from './ui.js';
import {action, div, para} from './components.js';

const say = (sk, en) => t.locale === 'en' ? en : sk;
const short = value => value.trim().replace(/\s+/gu, ' ').slice(0, 100);
const unknown = value => !value || value === 'open';

export function requestFor(p, id) {
  if (id === 'F09' && p.screening) {
    const rows = p.screening.countries.flatMap(c => {
      const both = !c.source.trim() || !c.date || (c.required === 'yes' && c.excluded === 'yes');
      const lists = [];
      if (both || unknown(c.required)) lists.push(say('povinná DPIA podľa čl. 35 ods. 4', 'DPIA required under Article 35(4)'));
      if (both || unknown(c.excluded)) lists.push(say('prípadné výnimky podľa čl. 35 ods. 5', 'any exclusions under Article 35(5)'));
      if (!lists.length) return [];
      const area = short(c.country) || short(c.authority) || say('Príslušný štát','Relevant country');
      return [area + ' — ' + lists.join(', ')];
    });
    if (rows.length) return say('Overte zoznamy pre našu operáciu. ', 'Check the lists for our processing. ') +
      rows.join('\n') + '\n' + say(
        'Pri každom uveďte presnú položku, podmienky, zdroj, dátum a odôvodnenie.',
        'For each, give the relevant entry, conditions, source, date and reasons.');
  }
  if(id==='F53' && workplaceCheck(p))return workplaceQuestion(t.locale);
  if (id !== 'F20') return '';
  const rows = (p.guide?.facts?.flows || []).flatMap((row, i) => {
    const missing = Object.entries(flowKeys).filter(([key]) => !row[key].trim()).map(([,label]) => label);
    if (!missing.length) return [];
    const system = short(row.system);
    const heading = say('Krok ', 'Step ') + (i + 1) + (system ? ' · ' + system : '');
    if (!row.retention.trim()) missing.push(say(
      'Rozlíšte vstupy, odpovede, prevádzkové záznamy a zálohy. Ako overíte ich výmaz?',
      'Please cover inputs, replies, logs and backups separately. How do you verify erasure?'));
    if (!row.country.trim()) missing.push(say('Zahrňte aj vzdialený prístup podpory.', 'Include remote access by support staff.'));
    return [heading + ' — ' + missing.join(' ')];
  });
  return rows.join('\n');
}

export function questionGroups(tasks) {
  const groups = [];
  for (const task of tasks) {
    if (task.done || !task.question.trim()) continue;
    const owner = task.owner.trim();
    const group = groups.find(x => sameRole(x.owner, owner));
    if (group) group.rows.push(task);
    else groups.push({owner, rows:[task]});
  }
  return groups;
}

export function requestBundle(rows) {
  return rows.map(({question, due}, i) =>
    (i + 1) + '. ' + question.trim() + (due ? '\n' + say('Termín odpovede', 'Please reply by') + ' · ' + calendarDate(due) : '')
  ).join('\n\n');
}

export function requestPanel(ctx) {
  const groups = questionGroups(ctx.p.guide.tasks);
  if (!groups.length) return null;
  const target = {key: ''};
  const items = Object.fromEntries(groups.map(({owner,rows}, i) => [String(i+1),
    (owner || say('Bez priradenia','Unassigned')) + ' (' + rows.length + ')']));
  const instructions = say(
    'Vyberte jedného adresáta. Náhľad obsahuje iba otvorené otázky a termíny. Názov projektu, odpovede a prílohy sa nepridávajú.',
    'Choose one recipient. The preview includes open questions and deadlines only. Project names, replies and attachments are excluded.');
  const preview = action(say('Skontrolovať otázky','Review questions'), async () => {
    if (!target.key) return;
    // Re-read after inline edits. Never use a stale grouping to select a recipient.
    const owner = groups[Number(target.key)-1].owner;
    const rows = questionGroups(ctx.p.guide.tasks).find(group => sameRole(group.owner, owner))?.rows;
    if (!rows) return ctx.render();
    const draft = {text:requestBundle(rows)};
    const area = field(say('Text na zdieľanie','Text to share'), draft, 'text', () => {}, {
      rows:10, attrs:{maxlength:Math.max(draft.text.length,30000)}
    });
    const warning = para(say(
      'Skontrolujte adresáta a odstráňte citlivé údaje. Úpravy v náhľade nezmenia uložené úlohy. Aplikácia nič neodosiela.',
      'Check the recipient and remove sensitive details. Edits here leave saved tasks unchanged. Nothing is sent automatically.'),'hint');
    const status = h('p',{role:'status'});
    await modal(say('Náhľad pre ', 'Preview for ') + (owner || say('nepriradené úlohy','unassigned tasks')),
      div('',warning,area,status),finish => [
        button(say('Zavrieť','Close'),()=>finish(false)),
        button(say('Uložiť ako TXT','Save as TXT'),()=>{
          if (draft.text.trim()) download(draft.text,exportName('questions','txt'),'text/plain;charset=utf-8');
        },'soft'),
        button(say('Kopírovať otázky','Copy questions'),async()=>{
          if (!draft.text.trim()) return;
          try {
            await navigator.clipboard.writeText(draft.text);
            status.textContent=say('Otázky sú v schránke.','Questions copied.');
          } catch {
            area.querySelector('textarea').select();
            status.textContent=say('Použite kopírovanie v zariadení.','Use your device’s copy command.');
          }
        },'primary')]);
  }, 'soft','copy');
  preview.disabled=true;
  const picker = field(say('Adresát otázok','Recipient'),target,'key',()=>{preview.disabled=!target.key;},{
    id:'request-recipient', options:{'':say('Vyberte adresáta','Choose a recipient')}
  });
  // An explicit choice is required, even for one group.
  const select = picker.querySelector('select');
  select.append(
    ...Object.entries(items).map(([v,label])=>h('option',{value:v},label)));
  select.value='';
  return div('sheet request-panel',h('h2',{},say('Pripraviť otázky podľa adresáta','Prepare questions by recipient')),
    para(instructions,'hint'),div('request-picker',picker,preview));
}
