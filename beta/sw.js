const CACHE_NAME = "ugd-sampanahan-v1";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./ranap.html",
  "./edukasi.html",
  "./poster.html",
  "./petugas.html",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  // Jangan intercept request ke Firestore / Google Apps Script / API luar
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        const clone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return networkRes;
      })
      .catch(() =>
        caches.match(event.request).then((cachedRes) => {
          return cachedRes || caches.match("./index.html");
        })
      )
  );
});
