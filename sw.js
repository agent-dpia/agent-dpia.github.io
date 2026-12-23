/* Only bundled static URLs are cached. User data is never read by this worker. */
// update_cache.py replaces this marker from a canonical digest of the core.
const RELEASE = 'v0.3.3-beta-a0abc033024f0457';
const PREFIX = 'dpia-pracovna:' + encodeURIComponent(self.registration.scope) + ':';
let manifestPromise;
const getManifest = () => manifestPromise || (manifestPromise = fetch(new URL('./data/offline.json', self.registration.scope), {
  cache: 'no-store'
}).then(r => {
  if (!r.ok) throw Error('Chýba offline manifest');
  return r.json();
}).then(manifest => {
  if (manifest.version !== RELEASE) throw Error('Verzia offline manifestu sa nezhoduje s workerom.');
  return manifest;
}));
const absolute = path => new URL(path, self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil((async () => {
  const manifest = await getManifest(),
    cache = await caches.open(PREFIX + manifest.version);
  try {
    // Bypass the HTTP cache: stable asset URLs can otherwise refill a new
    // release cache with old bytes even when sw.js and its marker changed.
    await cache.addAll(manifest.core.map(path => new Request(absolute(path), {
      cache: 'reload'
    })));
    await cache.put(absolute('./data/offline.json'), new Response(JSON.stringify(manifest), {
      headers: {
        'Content-Type': 'application/json'
      }
    }));
  } catch (error) {
    await caches.delete(PREFIX + manifest.version);
    throw error;
  }
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const manifest = await installedManifest();
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== PREFIX + manifest.version) await caches.delete(name);
  await self.clients.claim();
})()));
// The installed worker keeps its own manifest offline. Network is only needed
// during install; active copies also recover it from their own versioned cache.
async function installedManifest() {
  if (manifestPromise) {
    try {
      return await manifestPromise;
    } catch {
      manifestPromise = null;
    }
  }
  // An old active worker must never adopt the cache of a newer waiting worker.
  const response = await (await caches.open(PREFIX + RELEASE)).match(absolute('./data/offline.json'));
  if (response) {
    const manifest = await response.json();
    if (manifest.version !== RELEASE) throw Error('Nesúhlasí verzia lokálnej offline sady.');
    manifestPromise = Promise.resolve(manifest);
    return manifest;
  }
  return getManifest();
}
self.addEventListener('fetch', event => {
  const req = event.request,
    url = new URL(req.url);
  // Navigation Requests may retain a fragment although HTTP never sends it.
  // Cache identity belongs to the static URL, independent of the hash route.
  url.hash = '';
  // Only the two supported language entry points share our static shell.
  if (req.mode === 'navigate' && /^\?lang=(en|sk)$/.test(url.search) &&
      [absolute('./'), absolute('./index.html')].includes(url.origin + url.pathname)) url.search = '';
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope) || url.search) return;
  event.respondWith((async () => {
    const manifest = await installedManifest();
    const core = new Set(manifest.core.map(absolute)),
      material = new Set(manifest.materials.map(absolute));
    const cache = await caches.open(PREFIX + manifest.version);
    const isKnown = core.has(url.href) || material.has(url.href) || url.href === absolute('./data/offline.json');
    // Hash navigation needs no generic navigation fallback. In particular,
    // README, licenses and other ordinary files must keep their actual content.
    if (!isKnown) return fetch(req);
    const existing = await cache.match(url.href);
    if (existing && req.cache !== 'reload') return existing;
    try {
      const response = await fetch(req);
      if (response.ok && response.status === 200 && response.type === 'basic') {
        await cache.put(url.href, response.clone());
      }
      return response;
    } catch (error) {
      if (existing) return existing;
      throw error;
    }
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data?.type === 'STATUS') event.waitUntil((async () => {
    try {
      const manifest = await installedManifest(),
        cache = await caches.open(PREFIX + manifest.version);
      const cached = (await cache.keys()).map(r => r.url),
        known = new Set(cached);
      const ready = manifest.core.every(path => known.has(absolute(path)));
      event.ports[0]?.postMessage({
        ready,
        version: manifest.version,
        coreCount: manifest.core.length,
        cached
      });
    } catch {
      event.ports[0]?.postMessage({
        ready: false,
        error: true
      });
    }
  })());
});
