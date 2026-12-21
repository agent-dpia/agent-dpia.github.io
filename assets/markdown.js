import {phrase, materialRoot, language} from './i18n.js';
import { Marked } from './vendor/marked.esm.js';
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
const APP_BASE = new URL('../', import.meta.url);
const roots = ['sk','en'].map(code => new URL(materialRoot(code), APP_BASE));
const sourceNames = new Set();
export function configureSources(materials) {
  sourceNames.clear();
  for (const m of materials) sourceNames.add(m.path);
}
// Markdown may only link to an allowlisted bundled file, a local fragment, or
// a user-activated http(s) destination. Images and raw HTML never become nodes.
// Preserve the language of cited documents when the report and UI differ.
function readerLink(path, anchor, locale) {
  const pin = locale !== language.ui;
  return '#library/' + encodeURIComponent(path) +
    (anchor || pin ? '/' + encodeURIComponent(anchor) : '') + (pin ? '/' + locale : '');
}
export function safeLink(raw, sourcePath = '', locale = language.ui) {
  try {
    const sourceBase = /^podklady(?:-en)?\//.test(raw) ? APP_BASE : new URL(materialRoot(locale) + (sourcePath || 'dpia-agenticka-ai/01-dpia-sablona.md'), APP_BASE);
    const url = new URL(raw, sourceBase);
    if (raw.startsWith('#')) return sourcePath ? {
      href: readerLink(sourcePath, raw.slice(1), locale),
      local: true
    } : {
      href: raw,
      local: true
    };
    const root = roots.find(base => url.pathname.startsWith(base.pathname));
    if (url.origin === APP_BASE.origin && root) {
      const path = decodeURIComponent(url.pathname.slice(root.pathname.length));
      if (!sourceNames.has(path)) return null;
      if (path.endsWith('.md')) return {
        href: readerLink(path, url.hash.slice(1), root === roots[1] ? 'en' : 'sk'),
        local: true
      };
      return {
        href: url.href,
        local: false
      };
    }
    if (['https:', 'http:'].includes(url.protocol) && url.origin !== APP_BASE.origin) return {
      href: url.href,
      local: false
    };
  } catch {}
  return null;
}
export function renderMarkdown(markdown, sourcePath = '', locale = language.ui) {
  const parser = new Marked({
    gfm: true,
    breaks: false,
    // Recognise paired source markers before Marked splits them into tags.
    // These occur both on their own and at the start of table cells.
    extensions: sourceNames.has(sourcePath) ? [{
      name:'sourceAnchor', level:'inline',
      tokenizer(src) {
        const match = /^<a id="([a-z0-9._-]+)"><\/a>/i.exec(src);
        if (match) return {type:'sourceAnchor', raw:match[0], anchor:match[1]};
      },
      renderer({anchor}) {
        return '<span class="source-anchor" id="source-' + anchor + '"></span>';
      }
    }] : [],
    renderer: {
      html({text}) {
        return escapeHTML(text);
      },
      image({
        text
      }) {
        return `${phrase("<span class=\"blocked-image\">[obrázok: ")}${escapeHTML(text || phrase('nezobrazený'))}]</span>`;
      },
      link({
        href,
        tokens,
        text
      }) {
        const target = safeLink(href, sourcePath, locale);
        const label = tokens ? this.parser.parseInline(tokens) : escapeHTML(text);
        if (!target) return label;
        return `<a href="${escapeHTML(target.href)}"${target.local ? '' : ' target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"'}>${label}</a>`;
      }
    }
  });
  return parser.parse(markdown);
}
