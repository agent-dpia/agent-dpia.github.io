// Optional, path-scoped interface state only. Saving a DPIA must never
// depend on either kind of web storage being available.
import {language} from './i18n.js';
import {h} from './ui.js';
import {div,icon,longDate} from './components.js';

const say=(sk,en)=>language.ui==='en'?en:sk;
const scope=new URL('../',import.meta.url).pathname;
const resumeKey='agentdpia:resume:'+scope;
const backupKey=id=>'agentdpia:export:'+scope+':'+id;
const week=7*24*60*60*1000;

function editor(route) {
  // Report pages require a fresh selection after reload.
  return /^(simple|guide|fields|worksheets|risks|controls|evidence|gates|todo|review|overview|topics|expert)(\/[a-zA-Z0-9._-]+){0,4}$/.test(route) ||
    /^screening\/[1-5]$/.test(route);
}
export function keepPosition(active,route) {
  try {
    if(active && editor(route) && route.length<256)
      sessionStorage.setItem(resumeKey,JSON.stringify({id:active.id,route}));
    else sessionStorage.removeItem(resumeKey);
  } catch { /* No tab storage. The next reload returns to the list. */ }
}
export function reloadProject(projects,route) {
  if(!editor(route) || performance.getEntriesByType?.('navigation')[0]?.type!=='reload') return null;
  try {
    const item=JSON.parse(sessionStorage.getItem(resumeKey));
    if(item?.route===route) {
      const match=projects.find(p=>p.id===item.id);
      if(match && (!match.screenOnly || route.startsWith('screening/'))) return structuredClone(match);
    }
  } catch { /* Fall back to the home page. */ }
  return null;
}

// A download click is observable. Whether the user saved the file is not.
export function markExports(batch) {
  const at=String(Date.now());
  for(const p of batch) {
    try { localStorage.setItem(backupKey(p.id),at); } catch { /* Best effort only. */ }
  }
}
export function forgetExport(id) {
  try { localStorage.removeItem(backupKey(id)); } catch {}
}
function exportStatus(project) {
  let at=0;
  try { at=Number(localStorage.getItem(backupKey(project.id))); } catch {}
  const now=Date.now();
  if(!Number.isSafeInteger(at) || at<1 || at>now) at=0;
  return {at,due:now-(at||Date.parse(project.createdAt))>=week};
}
export function exportStamp(p) {
  const {at,due}=exportStatus(p);
  const title=at?say('Posledná žiadosť o export JSON','Last JSON export requested')+' · '+longDate(new Date(at).toISOString()):
    say('Bez záznamu o exporte JSON','No JSON export recorded');
  const reminder=due?say(' · Je čas na zálohu',' · Back up now'):'';
  return h('p',{class:'meta export-stamp'+(due?' overdue':''),'data-export-stamp':p.id},title+reminder);
}
export function refreshStamps(projects) {
  const rows=new Map(projects.map(p=>[p.id,p]));
  for(const el of document.querySelectorAll('[data-export-stamp]')) {
    const p=rows.get(el.dataset.exportStamp);
    if(p) el.replaceWith(exportStamp(p));
  }
}
export function backupDue(p) {
  return !!p && exportStatus(p).due;
}
export function safariWarning() {
  const safari=/Safari\//.test(navigator.userAgent) &&
    !/Chrome\/|Chromium\/|CriOS\/|FxiOS\/|Edg|OPR\/|OPiOS\/|Android/.test(navigator.userAgent);
  if(!safari || navigator.standalone || matchMedia('(display-mode: standalone)').matches) return null;
  return div('safari-warning',icon('alert'),div('',
    h('strong',{},say('Zálohujte si prácu v Safari. ','Back up your work in Safari. ')),
    say('Po siedmich dňoch používania Safari bez interakcie s touto stránkou môže prehliadač odstrániť miestne údaje. Pred prestávkou si stiahnite zálohu JSON. ',
        'After seven days of using Safari without interacting with this site, the browser may remove local data. Download a JSON backup before taking a break. '),
    h('a',{href:'https://webkit.org/tracking-prevention/',target:'_blank',rel:'noopener noreferrer'},say('Pravidlá WebKit','WebKit policy'))));
}
