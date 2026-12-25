"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { useLang, useN, useT } from "@/lib/i18n";
import { useWhen } from "./ui";
export function Bell() {
  const { s, do: run } = useStore(), t = useT(), n = useN(), { lang } = useLang(), when = useWhen(), path = usePathname(); const [open, setOpen] = useState(false); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false), c = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false); addEventListener("keydown", k); addEventListener("mousedown", c); return () => { removeEventListener("keydown", k); removeEventListener("mousedown", c); }; }, [open]);
  if (!s) return <span className="w-11" />;
  const role = path.startsWith("/admin") ? "keeper" : "rider", list = s.notices.filter((x) => x.to === role && (role === "keeper" || !x.userId || x.userId === s.riderId)), un = list.filter((x) => !x.read).length;
  return (
    <div ref={box} className="relative">
      <button className="relative grid min-h-11 min-w-11 place-items-center rounded hover:bg-white/10" aria-expanded={open} aria-label={t(`Messages for the ${role}, ${un} new`, `${role === "keeper" ? "রক্ষকের" : "চালকের"} খবর, ${n(un)}টি নতুন`)} onClick={() => { setOpen(!open); }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 17h16c-2-2-2-3-2-7a6 6 0 0 0-12 0c0 4 0 5-2 7Zm6 3h4" strokeLinejoin="round" strokeLinecap="round" /></svg>
        {un > 0 && <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-mustard px-1 text-xs font-bold text-ink">{n(un)}</span>}
      </button>
      {open && <div className="fixed inset-x-2 top-14 z-50 max-h-[70vh] overflow-auto rounded border-2 border-ink bg-white p-3 text-ink shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96">
        <div className="flex items-center justify-between gap-2"><p className="display text-lg font-bold">{role === "keeper" ? t("News for the keeper", "রক্ষকের খবর") : t("News for the rider", "চালকের খবর")}</p>{un > 0 && <button className="min-h-11 font-semibold text-indigo underline" onClick={() => run({ t: "read", role }, true)}>{t("Mark all as read", "সব পড়া হয়েছে")}</button>}</div>
        {!list.length && <p className="py-3">{t("Nothing yet. News about your trips lands here.", "এখনও কিছু নেই। ট্রিপের খবর এখানে আসবে।")}</p>}
        <ul>{list.slice(0, 20).map((x) => <li key={x.id} className={`border-t border-line py-2 ${x.read ? "" : "font-semibold"}`}>{x.tripId ? <Link className="hover:underline" href={role === "keeper" ? `/admin?trip=${x.tripId}` : `/app?tab=trips`} onClick={() => setOpen(false)}>{x[lang]}</Link> : x[lang]}<span className="block text-sm font-normal text-[#4b5f59]">{when(x.at)}</span></li>)}</ul>
      </div>}
    </div>
  );
}
