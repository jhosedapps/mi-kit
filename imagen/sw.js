// Guarda la app en el dispositivo para que funcione sin internet.
// Si cambias algún archivo, sube el número de versión para que se actualice.
const VERSION = "kit-imagen-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "imagetracer.js", "icon-192.png", "icon-512.png", "privacidad.html", "tess/tesseract.min.js", "tess/worker.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && /\/tess\//.test(e.request.url)) { const c = res.clone(); caches.open(VERSION).then(ca => ca.put(e.request, c)); }
    return res;
  })));
});
