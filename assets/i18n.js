// Messages are local data. Locale preferences never select a jurisdiction or alter source IDs.
import en from './locales/en.js';
import wording from './locales/en-messages.js';
export const releasedLocales = Object.freeze({ui: Object.freeze(['sk','en']), report: Object.freeze(['sk','en'])});
const canonical = tag => Intl.getCanonicalLocales(tag)[0];
function message(pack, key, fallback) {
  return pack && Object.hasOwn(pack, key) ? pack[key] : fallback;
}
export function createLocalizer({ui = 'sk', report = 'sk', packs = {en}} = {}) {
  const language = Object.freeze({ui: canonical(ui), report: canonical(report)});
  function translate(channel) {
    const tag = language[channel], base = new Intl.Locale(tag).language;
    const plurals = new Intl.PluralRules(tag);
    const localize = (key, fallback, args = {}) => {
      // Named messages support runtime values and category-specific plurals.
      let template = message(packs[tag], key, message(packs[base], key, fallback));
      if (typeof template === 'object') template = template[plurals.select(args.count)] ?? template.other;
      if (typeof template !== 'string') throw Error('Missing translation: ' + key);
      return template.replace(/\{(\w+)\}/g, (original, name) =>
        Object.hasOwn(args, name) ? String(args[name]) : original);
    };
    return Object.freeze(Object.assign(localize, {locale: base}));
  }
  return Object.freeze({
    language,
    t: translate('ui'),
    tr: translate('report'),
    formatDate: (value, channel = 'ui', options) =>
      new Intl.DateTimeFormat(language[channel] === 'en' ? 'en-IE' : language[channel], options).format(new Date(value)),
    formatNumber: (value, channel = 'ui', options) =>
      new Intl.NumberFormat(language[channel], options).format(value),
    lower: value => value.toLocaleLowerCase(language.ui)
  });
}

// The language selector only changes presentation. It never writes to a case.
// Rebuild static label tables in module dependency order when the locale changes.
const labels = [];
const packs = {en: wording};
let current = createLocalizer();
export let {t, tr, formatDate, formatNumber, language, lower} = current;
export let followsUI = true;
export function bindLabels(refresh) {
  labels.push(refresh);
  refresh();
}
// Only application-owned strings go through this lookup. User input is never translated.
export function phrase(source, locale = t.locale) {
  return message(packs[locale], source, source);
}
// Recognise an exact built-in value from an older record. Never search or
// replace words in an answer, title, historical snapshot or task.
export function isDefaultText(value, original) {
  return original !== undefined && releasedLocales.ui.some(tag => phrase(original, tag) === value);
}
function display(translator) {
  t = translator;
  for (const refresh of labels) refresh();
}
export function setLanguages(ui, report = '') {
  if (!releasedLocales.ui.includes(ui) || (report && !releasedLocales.report.includes(report)))
    throw RangeError('Unsupported language');
  current = createLocalizer({ui, report: report || ui});
  followsUI = !report;
  ({tr, formatDate, formatNumber, language, lower} = current);
  display(current.t);
}
// Calendar fields have no time zone. Keep the entered day even west of UTC.
// Leave free-form dates, timestamps and unrecognised values untouched.
export function calendarDate(value, translate = t) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const day = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(day.valueOf()) || !day.toISOString().startsWith(value)) return value;
  const tag = translate.locale || t.locale;
  return new Intl.DateTimeFormat(tag === 'en' ? 'en-IE' : tag, {dateStyle:'long', timeZone:'UTC'}).format(day);
}

// All report construction is synchronous, including the review and audit annex.
// Restore the interface tables before returning, even on validation errors.
export function inReport(render) {
  if (t.locale === tr.locale) return render();
  const previous = t;
  try {
    display(tr);
    return render();
  } finally {
    display(previous);
  }
}
export const materialRoot = (locale = t.locale) => locale === 'en' ? 'podklady-en/' : 'podklady/';


// Exports may be visible in shared folders. Omit customer/project names by default.
export function exportName(kind, extension, date = new Date()) {
  const stamp = [date.getFullYear(), date.getMonth()+1, date.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
  return 'dpia-' + kind + '-' + stamp + '.' + extension;
}
