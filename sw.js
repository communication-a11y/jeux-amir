// Garde l'application disponible hors ligne. La version change à chaque nouvelle leçon.
var CACHE = "amir-202612200047";
var FICHIERS = ["./", "index.html", "style.css", "app.js", "donnees.js", "sons.js", "manifest.webmanifest",
  "icone-192.png", "icone-512.png", "fonts/andika-400.woff2", "fonts/andika-700.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Réseau d'abord (pour recevoir les nouvelles leçons), cache si pas de connexion.
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  // « no-cache » : on redemande toujours au serveur s'il y a du neuf, sans se fier au cache HTTP du navigateur (10 min sur GitHub Pages).
  var req = e.request;
  try { if (new URL(req.url).origin === location.origin) req = new Request(req.url, { cache: "no-cache", credentials: "same-origin" }); } catch (err) {}
  e.respondWith(fetch(req).then(function (r) {
    var copie = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copie); }); return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
