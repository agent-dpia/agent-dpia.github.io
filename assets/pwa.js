import {phrase} from './i18n.js';
let registration = null,
  deferredInstall = null,
  lastStatus = null;
const listeners = new Set();
// A worker activated in another tab can take control while this document
// still runs the old code. Never force other tabs to reload their drafts.
let currentWorker = null;
let needsReload = false;
const notify = status => {
  lastStatus = status;
  for (const fn of listeners) fn(status);
};
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstall = event;
  document.querySelector('#install-button').hidden = false;
});
window.addEventListener('appinstalled', () => {
  deferredInstall = null;
  document.querySelector('#install-button').hidden = true;
});
export async function installApp() {
  if (!deferredInstall) return false;
  await deferredInstall.prompt();
  await deferredInstall.userChoice;
  deferredInstall = null;
  document.querySelector('#install-button').hidden = true;
  return true;
}
function messageWorker(type) {
  return new Promise((resolve, reject) => {
    const worker = navigator.serviceWorker?.controller || registration?.active;
    if (!worker) {
      resolve(null);
      return;
    }
    const channel = new MessageChannel(),
      timer = setTimeout(() => {
        channel.port1.close();
        reject(Error(phrase('Offline kontrola neodpovedá.')));
      }, 7000);
    channel.port1.onmessage = e => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(e.data);
    };
    worker.postMessage({
      type
    }, [channel.port2]);
  });
}
export function onOfflineStatus(fn) {
  listeners.add(fn);
  if (lastStatus) fn(lastStatus);
}
export async function refreshOfflineStatus() {
  try {
    const status = await messageWorker('STATUS');
    if (status) notify({
      ...status,
      update: needsReload || !!registration?.waiting
    });
    return status;
  } catch {
    notify({
      ready: false,
      error: true
    });
    return null;
  }
}
export async function activateUpdate() {
  const waiting = registration?.waiting;
  if (!waiting) return needsReload;
  // Reload only after the new worker really controls this page.
  return new Promise((resolve, reject) => {
    const finish = () => {
      clearTimeout(timer);
      navigator.serviceWorker.removeEventListener('controllerchange', finish);
      resolve(true);
    };
    const timer = setTimeout(() => {
      navigator.serviceWorker.removeEventListener('controllerchange', finish);
      reject(Error(phrase('Aktualizácia sa ešte neaktivovala. Práca zostáva uložená; skúste obnoviť stránku.')));
    }, 15000);
    navigator.serviceWorker.addEventListener('controllerchange', finish);
    waiting.postMessage({
      type: 'SKIP_WAITING'
    });
  });
}
export async function initializePWA() {
  if (!('serviceWorker' in navigator)) {
    notify({
      unsupported: true
    });
    return;
  }
  try {
    currentWorker = navigator.serviceWorker.controller;
    registration = await navigator.serviceWorker.register('./sw.js', {
      scope: './',
      updateViaCache: 'none'
    });
    const watchInstall = () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed') refreshOfflineStatus();
      });
    };
    registration.addEventListener('updatefound', watchInstall);
    watchInstall();
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      const next = navigator.serviceWorker.controller;
      if (currentWorker && currentWorker !== next && next) needsReload = true;
      currentWorker = next;
      refreshOfflineStatus();
    });
    let lastCheck = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (registration.waiting || needsReload) refreshOfflineStatus();
      else if (navigator.onLine && Date.now() - lastCheck >= 60 * 60 * 1000) {
        lastCheck = Date.now();
        registration.update().catch(() => {});
      }
    });
    navigator.serviceWorker.ready.then(() => refreshOfflineStatus());
    await refreshOfflineStatus();
  } catch {
    notify({
      error: true,
      ready: false
    });
  }
}
