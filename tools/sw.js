// Service worker. tools/pwa.mjs fills in the version and the two lists after each build.
const VERSION = '__VERSION__', CORE = __CORE__, REST = __REST__;
const NAME = `smartbuy-${VERSION}`;
// The slip reader is fetched the first time a slip is read, and kept across versions.
const READER = 'reader-tesseract-7';

// The code, fonts and icons are fetched before the app counts as installed, so it always opens without a connection.
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Pictures that didn't change move to the new version instead of being downloaded again.
    const now = await caches.open(NAME), keep = new Set(REST);
    for (const old of (await caches.keys()).filter((k) => k.startsWith('smartbuy-') && k !== NAME)) {
      const was = await caches.open(old);
      for (const r of await was.keys()) { const p = new URL(r.url).pathname; if (keep.has(p)) { const hit = await was.match(r); if (hit) await now.put(p, hit); } }
      await caches.delete(old);
    }
    await self.clients.claim();
  })());
});
// The app asks for this when it has nothing else to do, and not on a data saver connection.
self.addEventListener('message', (e) => {
  if (e.data !== 'rest') return;
  e.waitUntil((async () => { const c = await caches.open(NAME); for (const p of REST) if (!(await c.match(p))) await c.add(p).catch(() => {}); })());
});
const late = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms));
self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') {
    // A new version when the network answers in time, the kept one otherwise.
    e.respondWith((async () => {
      const kept = await (await caches.open(NAME)).match('/index.html');
      try { const r = await Promise.race([fetch(request), late(kept ? 3000 : 30000)]); return r.ok || !kept ? r : kept; } catch { return kept ?? Response.error(); }
    })());
    return;
  }
  if (url.pathname.startsWith('/ocr/')) {
    e.respondWith((async () => { const c = await caches.open(READER), hit = await c.match(url.pathname); if (hit) return hit; const r = await fetch(request); if (r.ok && r.status === 200) c.put(url.pathname, r.clone()); return r; })());
    return;
  }
  if (!CORE.includes(url.pathname) && !REST.includes(url.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), hit = await c.match(url.pathname);
    if (hit) return hit;
    const r = await fetch(request);
    if (r.ok && r.status === 200) c.put(url.pathname, r.clone());
    return r;
  })());
});
