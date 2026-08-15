import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Older installs shipped an app-shell service worker that can serve stale/empty
// HTML in standalone (installed app) mode. Purge any worker + caches on boot.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => Promise.allSettled(registrations.map((r) => r.unregister())))
      .then(async () => {
        if (!("caches" in window)) return;
        const keys = await caches.keys();
        await Promise.allSettled(keys.map((key) => caches.delete(key)));
      })
      .catch(() => {
        /* non-fatal */
      });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
