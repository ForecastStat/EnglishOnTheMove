// English on the Move: funziona anche offline dopo la prima apertura.
// Quando aggiorni l'app, cambia il numero di versione qui sotto.
const CACHE = "eotm-v7";
const FILES = [
  "./", "index.html", "scopri.html", "privacy.html", "manifest.webmanifest", "og-image.png",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
  "fonts/archivo-latin-600-normal.woff2", "fonts/fraunces-latin-600-normal.woff2", "fonts/fraunces-latin-800-normal.woff2", "fonts/archivo-latin-800-normal.woff2",
  "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Rete prima (così gli aggiornamenti arrivano subito), copia in cache se offline.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("index.html")))
  );
});
