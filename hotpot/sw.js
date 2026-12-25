const CACHE = "hotpot-v1";
const FILES = ["./", "art.js", "recipe.js", "scene.js", "app.js", "stove.webp", "table.webp", "manifest.webmanifest", "icons/icon-192.png", "icons/favicon-64.png", "../icons/icon-192.png", "../fonts/dm-sans-regular.woff2", "../fonts/dm-sans-bold.woff2", "../fonts/fraunces-regular.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("hotpot-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
