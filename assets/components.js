import { formatDate, t } from './i18n.js';
import {
  h,
  button,
  link
} from './ui.js';
const icons = {
  chat: 'M6 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-6 4v-4a3 3 0 0 1-2-3V7a3 3 0 0 1 3-3ZM8 9h8M8 13h5',
  add: 'M12 5v14M5 12h14',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  chevron: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  doc: 'M5 3a1 1 0 0 1 1-1h8l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM14 2v6h5M9 12h6m-6 4h6',
  guide: 'M3 5q4-3 9 0 5-3 9 0v15q-4-3-9 0-5-3-9 0ZM12 5v15',
  folder: 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
  check: 'm5 12 4 4 10-10',
  checked: 'M21 12a9 9 0 1 1-9-9q2 0 4 1m-8 7 4 4 9-10',
  list: 'M10 6h11M10 12h11M10 18h11M3 5l1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2Zm1 0V7a5 5 0 0 1 10 0v3m-5 5v2',
  shield: 'M12 2 3.8 5v6q0 7 8.2 11 8.2-4 8.2-11V5Zm-4 10 3 3 5-6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  upload: 'M12 16V4m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  printer: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6Zm11-3h1',
  tool: 'M4 6h5m5 0h6M4 12h10m5 0h1M4 18h3m5 0h8M9 4h4v4H9Zm5 6h4v4h-4Zm-7 6h4v4H7Z',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
  edit: 'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',
  file: 'M9 4h6m-6 0V2h6v4H9ZM7 4H5v17h14V4h-2M8 11h8m-8 4h6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  more: 'M5 12h.2M12 12h.2M19 12h.2',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21q0-7 8-7t8 7',
  send: 'M21 3 3 10l8 3 3 8ZM11 13 21 3',
  copy: 'M9 9h11v12H9zM15 6V3H4v12h2',
  pin: 'M12 22v-7M7 3h10l-1 7 3 5H5l3-5Z',
  alert: 'M12 3 2 20h20ZM12 9v4m0 3v.3'
};
export function icon(name) {
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg'),
    path = document.createElementNS(ns, 'path');
  for (const [k, v] of Object.entries({
      viewBox: '0 0 24 24',
      width: 20,
      height: 20,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': name === 'more' ? 3.5 : 1.75,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      class: 'ico'
    })) svg.setAttribute(k, v);
  path.setAttribute('d', icons[name] || icons.doc);
  svg.append(path);
  return svg;
}
export function action(title, fn, cls = '', glyph) {
  const b = button(title, fn, cls);
  if (glyph) b.prepend(icon(glyph));
  return b
}
export function jump(title, route, cls = 'textlink', glyph) {
  const a = link(title, route, cls);
  if (glyph) a.prepend(icon(glyph));
  return a
}
export const div = (cls, ...kids) => h('div', {
  class: cls
}, kids);
export const para = (text, cls = '') => h('p', {
  class: cls
}, text);
export const head = (title, desc) => div('page-title', h('h1', {}, title), desc ? para(desc, 'lead') : null);
export const fold = (title, ...body) => h('details', {
  class: 'fold'
}, h('summary', {}, title, icon('down')), div('fold-body', body));
export function sharingNotice() {
  return t.locale === 'en'
    ? 'Selecting redaction records your intent only. The app does not automatically remove names, contacts or descriptions of security weaknesses. Review the entire file before sharing. JSON backups are unencrypted and intended for recovery.'
    : 'Voľba redakcie iba zaznamená zámer. Súbor môže obsahovať mená, kontakty a opisy bezpečnostných slabín. Aplikácia ich automaticky neodstráni. Pred zdieľaním skontrolujte celý súbor. Záloha JSON je nešifrovaná a slúži na obnovu.';
}
export function callout(text, warning = false) {
  return div('callout' + (warning ? ' amber' : ''), icon(warning ? 'alert' : 'info'), div('', text));
}
export function choice(title, checked, fn, type = 'checkbox', name = '', value = '') {
  const input = h('input', {
    type,
    name,
    value,
    checked,
    onchange: () => fn(input.checked)
  });
  return h('label', {
    class: 'pick'
  }, input, h('span', {}, title));
}
export const longDate = value => formatDate(value,'ui', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});
