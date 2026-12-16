import { Marked } from './vendor/marked.esm.js';
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
const APP_BASE = new URL('../', import.meta.url);
const MATERIAL_BASE = new URL('podklady/', APP_BASE);
const sourceNames = new Set();
export function configureSources(materials) {
  sourceNames.clear();
  for (const m of materials) sourceNames.add(m.path);
}
// Markdown may only link to an allowlisted bundled file, a local fragment, or
// a user-activated http(s) destination. Images and raw HTML never become nodes.
export function safeLink(raw, sourcePath = '') {
  try {
    const sourceBase = raw.startsWith('podklady/') ? APP_BASE : new URL(sourcePath || 'dpia-agenticka-ai/01-dpia-sablona.md', MATERIAL_BASE);
    const url = new URL(raw, sourceBase);
    if (raw.startsWith('#')) return sourcePath ? {
      href: '#library/' + encodeURIComponent(sourcePath) + '/' + encodeURIComponent(raw.slice(1)),
      local: true
    } : {
      href: raw,
      local: true
    };
    if (url.origin === APP_BASE.origin && url.pathname.startsWith(MATERIAL_BASE.pathname)) {
      const path = decodeURIComponent(url.pathname.slice(MATERIAL_BASE.pathname.length));
      if (!sourceNames.has(path)) return null;
      if (path.endsWith('.md')) return {
        href: '#library/' + encodeURIComponent(path) + (url.hash ? '/' + encodeURIComponent(url.hash.slice(1)) : ''),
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
export function renderMarkdown(markdown, sourcePath = '') {
  const parser = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      html({
        text
      }) {
        const anchor = text.trim().match(/^<a id="([a-z0-9._-]+)"><\/a>$/i);
        return anchor ? `<span id="source-${anchor[1]}"></span>` : escapeHTML(text);
      },
      image({
        text
      }) {
        return `<span class="blocked-image">[obrázok: ${escapeHTML(text || 'nezobrazený')}]</span>`;
      },
      link({
        href,
        tokens,
        text
      }) {
        const target = safeLink(href, sourcePath);
        const label = tokens ? this.parser.parseInline(tokens) : escapeHTML(text);
        if (!target) return label;
        return `<a href="${escapeHTML(target.href)}"${target.local ? '' : ' target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"'}>${label}</a>`;
      }
    }
  });
  return parser.parse(markdown);
}
