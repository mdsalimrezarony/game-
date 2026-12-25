// Keeps the game playable without a connection after the first visit. The AI route is never cached.
const C = "hamar-rasta-v1", PAGES = ["/", "/play", "/app", "/admin"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => Promise.allSettled(PAGES.map((p) => c.add(p))))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("hamar-rasta-") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  if (u.pathname.startsWith("/_next/static/")) { e.respondWith(caches.match(e.request).then((h) => h || fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; }))); return; }
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(u.pathname, k)); } return r; }).catch(async () => (await caches.match(u.pathname)) || (await caches.match("/play")) || Response.error())); }
});
