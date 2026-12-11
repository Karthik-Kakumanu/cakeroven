"use client";

import { useEffect } from "react";

const RECOVERY_KEY = "cakeroven:chunk-recovery";
const RECOVERY_WINDOW_MS = 60_000;

function recoverOnce(reason: string) {
  try {
    const previous = Number(sessionStorage.getItem(RECOVERY_KEY) || 0);
    if (Date.now() - previous < RECOVERY_WINDOW_MS) {
      console.error("Cake Roven asset mismatch remains after the controlled recovery attempt.", reason);
      return;
    }
    sessionStorage.setItem(RECOVERY_KEY, String(Date.now()));
  } catch {
    return;
  }
  console.warn("Cake Roven detected a stale CSS/JavaScript resource and is refreshing once.", reason);
  window.location.reload();
}

export function ChunkLoadRecovery() {
  useEffect(() => {
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const message = String(event.reason?.message || event.reason || "");
      if (/ChunkLoadError|Loading chunk|CSS_CHUNK_LOAD_FAILED|_next\/static/i.test(message)) recoverOnce(message);
    };
    const onResourceError = (event: Event) => {
      const target = event.target as HTMLScriptElement | HTMLLinkElement | null;
      const resource = target instanceof HTMLScriptElement ? target.src : target instanceof HTMLLinkElement ? target.href : "";
      if (resource.includes("/_next/static/")) recoverOnce(resource);
    };
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("error", onResourceError, true);
    return () => {
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("error", onResourceError, true);
    };
  }, []);
  return null;
}
