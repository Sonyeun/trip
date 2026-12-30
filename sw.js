// 사이트 파일만 저장해서 인터넷이 끊겨도 일정과 후보를 볼 수 있게 한다. 지도 배경은 저장하지 않는다.
const C = "ourtrip-44", F = ["./", "index.html", "style.css", "config.js", "store.js", "app.js", "lib/leaflet.js", "lib/leaflet.css", "lib/firebase-app-compat.js", "lib/firebase-firestore-compat.js", "manifest.webmanifest", "icon.svg", "icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("ourtrip-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // 잠긴 사진은 이름이 바뀌지 않는 한 내용도 같으니, 한 번 받으면 다시 받지 않는다.
  if (/\/(img|doc)\//.test(e.request.url)) return e.respondWith(caches.open("trip-img").then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
