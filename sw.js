// アプリ本体だけをキャッシュする。API(Spotify)通信は常にネットワークへ。
const CACHE = "classical-v6";
const FILES = ["./", "index.html", "app.js", "auth.js", "config.js", "names.js", "parse.js", "query.js", "search.js", "spotify.js", "musicbrainz.js", "openopus.js", "style.css", "manifest.webmanifest", "icons/icon.svg"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.searchParams.has("code")) return;
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});
