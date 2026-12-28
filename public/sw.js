const CACHE_NAME = "cakeroven-public-v9";
const APP_SHELL = ["/", "/offline", "/manifest.json", "/icons/icon.svg", "/icons/icon-192.png", "/apple-touch-icon.png", "/audio/admin-order-alarm.wav"];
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
    || url.pathname.startsWith("/audio/")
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

self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    let payload = {
      type: "NEW_ORDER",
      title: "New Cake Roven Order",
      body: "A new customer order is waiting for confirmation in Admin.",
      url: "/admin?tab=orders",
    };

    try {
      if (event.data) {
        payload = { ...payload, ...event.data.json() };
      }
    } catch {
      // Fall back to default payload if push body is non-JSON.
    }

    const adminClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of adminClients) {
      if (client.url.includes("/admin")) {
        client.postMessage({
          type: payload.type === "ORDERS_CLEARED" ? "ADMIN_ORDERS_CLEARED" : "ADMIN_NEW_ORDER_PUSH",
          orderId: payload.orderId || null,
        });
      }
    }

    if (payload.type === "ORDERS_CLEARED") {
      const existing = await self.registration.getNotifications({ tag: "cakeroven-pending-order" });
      for (const note of existing) note.close();
      return;
    }

    await self.registration.showNotification(payload.title || "New Cake Roven Order", {
      body: payload.body || "Tap to accept or reject this order.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: "cakeroven-pending-order",
      silent: false,
      renotify: true,
      requireInteraction: true,
      vibrate: [800, 150, 800, 150, 800, 150, 900],
      actions: [
        { action: "open-admin", title: "Open Order Details" },
      ],
      data: {
        url: payload.url || (payload.orderId ? `/admin?tab=orders&orderId=${encodeURIComponent(payload.orderId)}` : "/admin?tab=orders"),
        orderId: payload.orderId || null,
        // Browsers decide whether a system notification makes sound. Keep the
        // alert explicitly non-silent and expose the intent for diagnostics.
        soundRequested: true,
      },
    });
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/admin?tab=orders";
  const orderId = (event.notification.data && event.notification.data.orderId) || null;

  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windowClients) {
      if (client.url.includes("/admin") && "focus" in client) {
        await client.focus();
        client.postMessage({ type: "ADMIN_OPEN_ORDERS", orderId });
        return;
      }
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  })());
});
