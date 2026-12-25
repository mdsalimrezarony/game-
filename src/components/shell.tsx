"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLang, useT } from "@/lib/i18n";
import { Bell } from "@/components/bell";
import { Offline } from "@/components/offline";

export const MAIN = [
  ["/play", "Ride", "চালাও"],
  ["/app", "Plan a trip", "ট্রিপ সাজাও"],
  ["/admin", "Stand desk", "স্ট্যান্ড ডেস্ক"],
] as const;
export const MORE = [
  ["Try a role", "ভূমিকা নিয়ে দেখো", [["/demo-user", "Enter as a rider", "চালক হয়ে ঢোকো"], ["/demo-admin", "Enter as the stand keeper", "স্ট্যান্ড রক্ষক হয়ে ঢোকো"]]],
  ["Trust", "ভরসা", [["/data", "Your data", "তোমার তথ্য"], ["/security", "Safety", "নিরাপত্তা"], ["/audit", "Activity log", "কাজের খাতা"]]],
  ["About the project", "প্রকল্প", [["/docs", "Guide and research", "নির্দেশিকা ও গবেষণা"], ["/architecture", "How it works", "কীভাবে কাজ করে"], ["/presentation", "Presentation", "উপস্থাপনা"], ["/pitchdeck", "Pitch deck", "পিচ ডেক"], ["/prompt", "The brief", "মূল নির্দেশনা"]]],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { lang, setLang } = useLang();
  const t = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const c = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    addEventListener("keydown", k); addEventListener("mousedown", c);
    return () => { removeEventListener("keydown", k); removeEventListener("mousedown", c); };
  }, [open]);
  const item = (h: string) => `inline-flex items-center min-h-11 px-3 rounded font-semibold whitespace-nowrap ${path === h ? "bg-mustard text-ink" : "text-white hover:bg-white/10"}`;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t("Skip to content", "মূল অংশে যাও")}</a>
      <header className="on-dark sticky top-0 z-40 bg-pond text-white">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-1 px-2 sm:px-4">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 px-1" aria-label={t("Hamar Rasta home", "হামার রাস্তা, প্রথম পাতা")}>
            <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden><path d="M32 2 62 32 32 62 2 32Z" fill="#a81f2b" /><path d="M32 14 50 32 32 50 14 32Z" fill="#f2b90f" /><path d="M32 25 39 32 32 39 25 32Z" fill="#1f4a86" /></svg>
            <span className="display text-xl font-extrabold leading-none">{t("Hamar Rasta", "হামার রাস্তা")}</span>
          </Link>
          <nav aria-label={t("Main", "প্রধান")} className="hidden md:flex md:gap-1">
            {MAIN.map(([h, en, bn]) => <Link key={h} href={h} className={item(h)} aria-current={path === h ? "page" : undefined}>{t(en, bn)}</Link>)}
          </nav>
          <Offline />
          <Bell />
          <button className="min-h-11 min-w-11 rounded px-2 font-semibold hover:bg-white/10" onClick={() => setLang(lang === "en" ? "bn" : "en")} aria-label={lang === "en" ? "বাংলায় দেখো" : "Switch to English"}>{lang === "en" ? "বাংলা" : "English"}</button>
          <div ref={box} className="relative">
            <button className="min-h-11 rounded px-3 font-semibold hover:bg-white/10" aria-expanded={open} aria-controls="more" onClick={() => setOpen(!open)}>{t("Menu", "মেনু")}</button>
            {open && (
              <div id="more" className="absolute right-0 top-12 max-h-[80vh] w-72 overflow-auto rounded border-2 border-ink bg-white p-2 text-ink shadow-lg">
                <div className="md:hidden">{MAIN.map(([h, en, bn]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded px-3 text-lg font-bold hover:bg-fog">{t(en, bn)}</Link>)}</div>
                {MORE.map(([en, bn, links]) => (
                  <div key={en} className="border-t border-line pt-2 mt-2 first:border-0 first:mt-0">
                    <p className="px-3 text-sm text-[#4b5f59]">{t(en, bn)}</p>
                    {links.map(([h, a, b]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded px-3 font-semibold hover:bg-fog" aria-current={path === h ? "page" : undefined}>{t(a, b)}</Link>)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>
      <main id="main" className="min-h-[70vh]">{children}</main>
      {path !== "/play" && (
        <footer className="on-dark mt-16 bg-pond text-white">
          <div className="weave" aria-hidden />
          <div className="wrap grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
            <div><p className="display text-xl font-bold">{t("Hamar Rasta", "হামার রাস্তা")}</p><p className="mt-1 text-white/85">{t("A village road, a pedal van, your own pace. All people and trips here are invented.", "গ্রামের রাস্তা, প্যাডেল ভ্যান, নিজের গতি। এখানকার সব মানুষ ও ট্রিপ কাল্পনিক।")}</p></div>
            {MORE.map(([en, bn, links]) => <div key={en}><p className="text-white/75">{t(en, bn)}</p>{links.map(([h, a, b]) => <Link key={h} href={h} className="flex min-h-11 items-center font-semibold hover:underline">{t(a, b)}</Link>)}</div>)}
          </div>
        </footer>
      )}
    </>
  );
}
