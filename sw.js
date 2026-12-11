// Offline cache for the China edition. App files: one cache per version; Pyodide: its own cache, kept across versions.
const V = "bootcamp-cn-7043fb362a", PV = "bootcamp-pyodide-0.27.2";
const SHELL = ["./", "index.html", "py-worker.js", "manifest.json", "icon-180.png", "icon-512.png", "ref/index.html", "ref/python.html", "ref/assets/theme.css", "ref/Answers.html", "ref/Answers.pdf", "ref/loop-practice.html", "ref/record-class-practice.html", "ref/assets/practice-page-base.css", "ref/assets/practice-shared.css", "ref/assets/pseudo-practice-engine.js"], PYO = ["pyodide/pyodide.js", "pyodide/pyodide.asm.js", "pyodide/pyodide.asm.wasm", "pyodide/python_stdlib.zip", "pyodide/pyodide-lock.json"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))
    .then(() => caches.open(PV)).then(c => Promise.allSettled(PYO.map(u => c.match(u).then(h => h || c.add(u))))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("bootcamp-cn-") && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  const store = u.pathname.includes("/pyodide/") ? PV : V;
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(hit => hit || fetch(r).then(res => {
    if (res.ok && res.type === "basic") { const cp = res.clone(); caches.open(store).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => r.mode === "navigate" ? caches.match("index.html") : Response.error())));
});
