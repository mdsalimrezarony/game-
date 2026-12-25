"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
/** Registers the offline copy and says so calmly when the connection drops. */
export function Offline() {
  const t = useT(), [off, setOff] = useState(false);
  useEffect(() => {
    const f = () => setOff(!navigator.onLine); f(); addEventListener("online", f); addEventListener("offline", f);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then(() => { const store = () => { const urls = performance.getEntriesByType("resource").map((r) => r.name).filter((x) => x.includes("/_next/static/")); void caches.open("hamar-rasta-v1").then((c) => Promise.allSettled(urls.map(async (x) => { if (!(await c.match(x))) await c.add(x); }))); }; setTimeout(() => import("@/lib/game/scene").then(() => setTimeout(store, 500)).catch(() => {}), 2500); }).catch(() => {});
    return () => { removeEventListener("online", f); removeEventListener("offline", f); };
  }, []);
  return off ? <span className="rounded bg-white px-2 py-0.5 text-sm font-bold text-ink">{t("Offline, still works", "অফলাইন, তবু চলে")}</span> : null;
}
