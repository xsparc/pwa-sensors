const CACHE = `pwa-sensors-v3-${self.registration.scope}`;
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./src/app.js",
  "./src/motion.js",
  "./level/",
  "./level/style.css",
  "./level/src/app.js",
  "./level/src/level.js",
  "./icon.svg",
  "./manifest.webmanifest",
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (event) => {
  if (
    event.request.method !== "GET" ||
    new URL(event.request.url).origin !== self.location.origin
  )
    return;
  event.respondWith(
    caches
      .open(CACHE)
      .then(
        async (cache) =>
          (await cache.match(event.request)) || fetch(event.request),
      ),
  );
});
