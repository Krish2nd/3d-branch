import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// Needed to install the app and to open it offline. Dev builds have no sw.js.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    // Ask the browser to keep our caches put between visits (granted for
    // installed/engaged apps; harmless where ignored).
    navigator.storage?.persist?.().catch(() => undefined);
    // If this page was loaded under an existing worker, a further
    // controllerchange means a NEW release took over while we were open:
    // reload once so it shows immediately instead of lingering until the
    // app is fully closed and reopened. First install (no controller at
    // load) is skipped — that page is already fresh.
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    });
    navigator.serviceWorker
      .register("./sw.js")
      // update() beats the browser's 24-hour throttle on checking for a new
      // worker. Recheck whenever the app comes back to the foreground and
      // periodically while it stays open, so a fresh deploy reaches an
      // already-open copy too, not just the next launch.
      .then((registration) => {
        const check = () => registration.update().catch(() => undefined);
        check();
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden) check();
        });
        setInterval(() => {
          if (!document.hidden) check();
        }, 10 * 60 * 1000);
      })
      .catch(() => undefined);
  });
}

// Keep sheets and text fields above the on-screen keyboard.
const viewport = window.visualViewport;
if (viewport) {
  const update = () => {
    const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    document.documentElement.style.setProperty("--kb", `${viewport.scale > 1.01 ? 0 : Math.round(covered)}px`);
  };
  viewport.addEventListener("resize", update);
  viewport.addEventListener("scroll", update);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
