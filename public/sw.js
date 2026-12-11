const CACHE_NAME = "cakeroven-public-v6";
const APP_SHELL = ["/", "/offline", "/manifest.json", "/icons/icon.svg"];
const PUBLIC_PAGES = new Set(["/", "/menu", "/cakes", "/explore-cafe", "/our-story", "/party-hall", "/rewards", "/reviews"]);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("cakeroven-") && key !== CACHE_NAME).map((key) => caches.delete(key)),
  )));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.headers.has("authorization")) return;

  if (request.mode === "navigate") {
    // Always use the current server HTML. Caching document manifests can pair
    // an old page with a newer Next build and make every JS/CSS chunk 404.
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      return (PUBLIC_PAGES.has(url.pathname) && await cache.match(request))
        || await cache.match("/offline")
        || Response.error();
    }));
    return;
  }

  // Next build chunks must never be cached by this worker. A new dev/build
  // manifest can otherwise be paired with old chunks and blank the whole UI.
  const isPublicStatic = url.pathname.startsWith("/images/")
    || url.pathname.startsWith("/icons/")
    || url.pathname === "/manifest.json";
  if (!isPublicStatic) return;

  event.respondWith(caches.open(CACHE_NAME).then(async (cache) => {
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  }).catch(() => fetch(request)));
});
