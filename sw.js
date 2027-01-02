const CACHE = "hub-v106";
const FILES = ["./", "index.html", "manifest.webmanifest", "fonts/dm-sans-regular.woff2", "fonts/dm-sans-bold.woff2", "fonts/fraunces-regular.woff2", "apps/wish-orange.jpg", "apps/yoga.png", "apps/garden.png", "cyber-quest/assets/icon-192.png",
  "icons/icon-192.png", "icons/icon-512.png", "icons/favicon-64.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("hub-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/leaf-advisor/")) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
