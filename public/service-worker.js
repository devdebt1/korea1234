// One-release cleanup worker for older installed Hallyu+ apps.
// It removes old app-shell caches and unregisters itself so the app loads fresh.
function isAppShellCache(name) {
  const workboxCache = /(^|-)precache-v\d+-|(^|-)runtime-|(^|-)googleAnalytics-/.test(name);
  const hallyuCache = /hallyu|bloxwave|vite|app-shell|precache|runtime/i.test(name);
  return (workboxCache || hallyuCache) && name.endsWith(self.registration.scope);
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cacheNames = await caches.keys();
        const staleCaches = cacheNames.filter(isAppShellCache);
        await Promise.allSettled(staleCaches.map((name) => caches.delete(name)));
        await self.clients.claim();
        const clients = await self.clients.matchAll({ type: "window" });
        await Promise.allSettled(clients.map((client) => client.navigate(client.url)));
      } finally {
        await self.registration.unregister();
      }
    })(),
  );
});