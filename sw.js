// Service Worker: يخزّن الصفحة لتعمل بدون إنترنت
const CACHE = "tq-app-v1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "index.html"]).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co")) return; // البيانات يديرها التطبيق نفسه
  // الخطوط: من الكاش أولاً
  if (url.hostname.includes("googleapis.com") || url.hostname.includes("gstatic.com")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; }).catch(() => hit))
    );
    return;
  }
  if (url.origin !== location.origin) return;
  // الصفحة: الإنترنت أولاً (لتصلك التحديثات)، ثم الكاش عند عدم وجود إنترنت
  e.respondWith(
    fetch(req).then((r) => {
      if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); }
      return r;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match(req.mode === "navigate" ? "./" : req)))
  );
});
