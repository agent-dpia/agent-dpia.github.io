import {appLabel} from './version.js';
import {language, followsUI, setLanguages, t} from './i18n.js';
import {h} from './ui.js';

const storageKey = 'agentdpia:languages:' + new URL('../', import.meta.url).pathname;
const supported = code => code === 'sk' || code === 'en';
export function readLanguages() {
  const request = new URL(location.href).searchParams.get('lang');
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  if (supported(request)) {
    setLanguages(request, supported(saved?.report) ? saved.report : '');
    if (!location.hash.startsWith('#library/')) saveLanguages();
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  } else if (supported(saved?.ui)) {
    setLanguages(saved.ui, supported(saved.report) ? saved.report : '');
  }
}
export function saveLanguages() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ui:language.ui, report:followsUI ? '' : language.report}));
  } catch { /* The current session still works if browser preferences are blocked. */ }
}
export function localiseShell() {
  const en = language.ui === 'en';
  document.documentElement.lang = language.ui;
  document.querySelector('.skip-link').textContent = en ? 'Skip to content' : 'Preskočiť na obsah';
  document.querySelector('.brand').setAttribute('aria-label',en ? 'AgentDPIA – my assessments' : 'AgentDPIA – moje posúdenia');
  document.querySelector('#navigation').setAttribute('aria-label',en ? 'Open assessment' : 'Otvorené posúdenie');
  const footer = document.querySelectorAll('footer .footline:last-child a');
  footer[0].textContent = en ? 'Data protection and installation' : 'Ochrana dát a inštalácia';
  footer[1].href = en ? './licence.html' : './licencia.html';
  footer[1].textContent = (en ? 'Licences and attribution' : 'Licencie a pôvod') + ' · Tomáš Mičo';
  document.querySelector('#install-button').textContent = en ? 'Install app' : 'Nainštalovať aplikáciu';
  document.querySelector('#offline-state').textContent = en ? 'Preparing offline files…' : 'Pripravujem offline režim…';
  document.querySelector('meta[name="description"]').content = en ?
    appLabel+' — a GDPR impact assessment guide for processing with or without AI. Answers stay in this browser.' :
    appLabel+' — sprievodca prípravou DPIA podľa GDPR pre spracúvanie s AI aj bez nej. Odpovede ostávajú v tomto prehliadači.';
  document.querySelector('link[rel="manifest"]').href = en ? './manifest.en.webmanifest' : './manifest.webmanifest';
}
function picker(channel, onChange, compact = false) {
  const ui = channel === 'ui', en = t.locale === 'en';
  const label = ui ? (en ? 'Interface language' : 'Jazyk rozhrania') :
    (en ? 'Document language' : 'Jazyk dokumentu');
  const control = h('select', {
    id: compact ? 'ui-language' : ui ? 'settings-language' : 'report-language',
    'aria-label': label, title: label, class:compact ? 'locale-short' : 'locale-choice',
    onchange: async () => {
      const code = control.value;
      control.disabled = true;
      try {
        await onChange(ui ? code : language.ui, ui ? (followsUI ? '' : language.report) : code);
      } finally {
        control.disabled = false;
        control.value = !ui && followsUI ? '' : language[channel];
      }
    }
  });
  if (!ui) control.append(h('option', {value:''}, en ? 'Same as interface' : 'Podľa rozhrania'));
  for (const [value,name] of [['sk','Slovenčina'],['en','English']]) {
    control.append(h('option',{value,lang:value},compact ? value.toUpperCase() : name));
  }
  control.value = !ui && followsUI ? '' : language[channel];
  return compact ? control : h('label', {class:'locale-field'}, label, control);
}
export const uiPicker = onChange => picker('ui', onChange, true);
export function languageSettings(onChange, settings = false) {
  const en = language.ui === 'en';
  return h('section', {class:'language-settings no-print'},
    settings ? picker('ui', onChange) : null, picker('report', onChange),
    h('p', {class:'hint'}, en ?
      'Your own text stays as entered. Language does not select a country or its rules.' :
      'Vlastný text zostáva v pôvodnom jazyku. Výber jazyka neurčuje štát ani jeho pravidlá.'));
}
