// Läuft auf dem Handy im Hintergrund und hält das ganze Spiel bereit, damit es auch ohne Internet startet.
// Beim Bauen setzt vite.config.js hier die Liste aller Dateien mit ihrem Fingerabdruck ein. Geändertes wird neu geholt, der Rest bleibt.
const LISTE = __LISTE__, LAGER = 'maerchenfarm', ORT = self.registration.scope;
const schluessel = (n) => `${ORT}${n}?stand=${LISTE[n]}`;
async function hole(n) {
  const a = await fetch(ORT + n, { cache: 'no-cache' });
  if (!a.ok || (!n.endsWith('.html') && (a.headers.get('content-type') || '').includes('text/html'))) throw new Error('nicht da: ' + n);
  return a.redirected ? new Response(await a.blob(), { headers: a.headers }) : a;
}
// Bricht das Laden ab, bleibt das schon Geholte liegen und beim nächsten Öffnen geht es dort weiter.
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const l = await caches.open(LAGER), da = new Set((await l.keys()).map((r) => r.url)), offen = Object.keys(LISTE).filter((n) => !da.has(encodeURI(schluessel(n))) && !da.has(schluessel(n)));
  await Promise.all(Array.from({ length: 6 }, async () => { for (let n; (n = offen.shift());) await l.put(schluessel(n), await hole(n)); }));
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const l = await caches.open(LAGER), gut = new Set(Object.keys(LISTE).map((n) => new URL(schluessel(n)).href));
  for (const r of await l.keys()) if (!gut.has(r.url)) await l.delete(r);
})()));
self.addEventListener('message', (e) => { if (e.data === 'wechseln') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(ORT)) return;
  const n = e.request.mode === 'navigate' ? 'index.html' : decodeURI(u.origin + u.pathname).slice(ORT.length); if (!(n in LISTE)) return;
  e.respondWith((async () => {
    const l = await caches.open(LAGER), da = await l.match(schluessel(n)); if (da) return da;
    return fetch(e.request);
  })());
});
