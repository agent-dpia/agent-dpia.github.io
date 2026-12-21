// Messages are local data. Locale preferences never select a jurisdiction or alter source IDs.
import en from './locales/en.js';
export const releasedLocales = Object.freeze({ui: Object.freeze(['sk']), report: Object.freeze(['sk'])});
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
      // The inline Slovak source is the safe fallback while a pack is in development.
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
      new Intl.DateTimeFormat(language[channel], options).format(new Date(value)),
    formatNumber: (value, channel = 'ui', options) =>
      new Intl.NumberFormat(language[channel], options).format(value),
    lower: value => value.toLocaleLowerCase(language.ui)
  });
}
export const {t, tr, formatDate, formatNumber, language, lower} = createLocalizer();

// Exports may be visible in shared folders. Omit customer/project names by default.
export function exportName(kind, extension, date = new Date()) {
  const stamp = [date.getFullYear(), date.getMonth()+1, date.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
  return 'dpia-' + kind + '-' + stamp + '.' + extension;
}
