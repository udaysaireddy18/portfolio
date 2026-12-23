// Keeps the essential pages readable offline. Admin, API calls and anything that is not a GET are never touched.
const V = "fifth-v1", PAGES = "pages-" + V, FILES = "files-" + V, MAX = 160, ESSENTIAL = ["/professional", "/", "/identity", "/projects", "/labs", "/terminal", "/offline.html"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(PAGES).then((c) => Promise.allSettled(ESSENTIAL.map((u) => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => !n.endsWith(V)).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
async function trim(n) { const c = await caches.open(n), k = await c.keys(); for (const r of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(r); }
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/admin") || u.pathname.startsWith("/api/") || r.headers.has("range")) return;
  // Hashed build files and self-hosted models never change, so the saved copy is used first.
  if (/^\/(_next\/static|mediapipe|vendor|icons|certificates|photography)\//.test(u.pathname)) { e.respondWith(caches.open(FILES).then(async (c) => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok && Number(res.headers.get("content-length") ?? 0) < 4e6) { void c.put(r, res.clone()).then(() => trim(FILES)); } return res; })); return; }
  if (r.mode === "navigate") { e.respondWith(fetch(r).then((res) => { if (res.ok && !res.redirected) { const copy = res.clone(); void caches.open(PAGES).then((c) => c.put(u.pathname, copy)).then(() => trim(PAGES)); } return res; }).catch(async () => (await caches.match(u.pathname)) ?? (await caches.match("/offline.html")) ?? Response.error())); return; }
  // Client-side navigation data: when it fails, Next falls back to a full page load, which the rule above serves.
});
