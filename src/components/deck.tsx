"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useN, useT } from "@/lib/i18n";
export interface Slide { h: string; bn: string; body: ReactNode; dark?: boolean; src?: [string, string][] }
export function Deck({ title, bn, slides }: { title: string; bn: string; slides: Slide[] }) {
  const [i, setI] = useState(0), t = useT(), n = useN(), box = useRef<HTMLDivElement>(null), go = (d: number) => setI((x) => Math.max(0, Math.min(slides.length - 1, x + d)));
  useEffect(() => { const k = (e: KeyboardEvent) => { if (["ArrowRight", "PageDown"].includes(e.key)) go(1); else if (["ArrowLeft", "PageUp"].includes(e.key)) go(-1); else if (e.key === "Home") setI(0); else if (e.key === "End") setI(slides.length - 1); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = slides[i];
  return <div className="mx-auto max-w-[1240px] px-2 py-3 sm:px-4"><h1 className="sr-only">{t(title, bn)}</h1>
    <div ref={box} className={`relative flex min-h-[calc(100dvh-148px)] flex-col overflow-hidden rounded-md border-2 border-ink ${s.dark ? "on-dark bg-pond text-white" : "bg-white"}`} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} aria-live="polite"><div className="weave shrink-0" aria-hidden /><div key={i} className="pop flex flex-1 flex-col justify-center gap-5 p-5 sm:p-10"><h2 className="max-w-[26ch] !text-[clamp(1.7rem,4.4vw,3rem)]">{t(s.h, s.bn)}</h2><div className="text-[1.05rem] sm:text-xl">{s.body}</div></div>{s.src && <p className={`px-5 pb-3 text-sm sm:px-10 ${s.dark ? "text-white/85" : "text-[#3c4f49]"}`}>{t("Sources", "সূত্র")}: {s.src.map(([l, h], k) => <span key={h}>{k ? ", " : ""}<a className="underline" href={h} target="_blank" rel="noreferrer">{l}</a></span>)}</p>}</div>
    <div className="mt-2 flex items-center justify-between gap-3"><button className="btn" onClick={() => go(-1)} disabled={!i}>{t("Previous", "আগেরটা")}</button><span className="flex items-center gap-3 font-bold tabular-nums"><span className="hidden gap-1 sm:flex" aria-hidden>{slides.map((_, k) => <button key={k} tabIndex={-1} onClick={() => setI(k)} className={`h-3 w-3 rotate-45 border border-ink ${k <= i ? "bg-mustard" : "bg-white"}`} />)}</span>{n(i + 1)} / {n(slides.length)}</span><button className="btn btn-main" onClick={() => go(1)} disabled={i === slides.length - 1}>{t("Next", "পরেরটা")}</button></div></div>;
}
