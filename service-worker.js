/* Wiki trintukas – service worker: leidžia įdiegti žaidimą kaip programėlę.
   Žaidimo failai imami iš tinklo (kad atnaujinimai iš GitHub atsirastų iškart), o be interneto – iš išsaugotos kopijos.
   Vikipedijos užklausos (kitas domenas) neliečiamos. */
var CACHE = "wikitrintukas-v2";
var FILES = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  /* cache: "no-cache" – naršyklė visada paklausia GitHub, ar yra naujesnė versija (kitaip iki 10 min. rodytų seną) */
  e.respondWith(fetch(req, { cache: "no-cache" }).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) { return hit || caches.match("./index.html"); });
  }));
});
