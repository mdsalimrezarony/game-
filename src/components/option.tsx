"use client";
import { goodsText, stopName } from "@/lib/agents";
import { kbById } from "@/lib/knowledge";
import { useLang, useN, useT } from "@/lib/i18n";
import type { Option, Recommendation } from "@/lib/types";
import { RouteMap, Why } from "./ui";

export function OptionCard({ o, rank, picked, onPick, open }: { o: Option; rank: number; picked: boolean; onPick?: () => void; open?: boolean }) {
  const t = useT(), n = useN(), { lang } = useLang(), top = rank === 1, mins = Math.max(1, Math.round(o.seconds / 60));
  return (
    <div className={`rounded-md border-2 bg-white ${picked ? "border-ink shadow-[5px_5px_0_var(--mustard)]" : "border-line"} min-w-0`}>
      <button type="button" onClick={onPick} disabled={!onPick} aria-pressed={picked} className="block w-full !cursor-pointer p-3 text-left !opacity-100 sm:p-4">
        <span className="flex items-start justify-between gap-3"><span><span className="text-[.95rem] font-semibold text-[#4b5f59]">{top ? t("Best fit", "সবচেয়ে মানানসই") : t(`Choice ${rank}`, `পছন্দ ${n(rank)}`)}</span><span className={`display block font-bold leading-tight ${top ? "text-2xl" : "text-xl"}`}>{goodsText(o.load, lang)}, {stopName(o.from)[lang]} → {stopName(o.to)[lang]}</span></span><span className={`mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink ${picked ? "bg-mustard" : "bg-white"}`} aria-hidden>{picked ? "✓" : ""}</span></span>
        {top && <span className="mt-2 block"><RouteMap from={o.from} to={o.to} small /></span>}
        <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1"><span><b>{n(mins)}</b> {t("min", "মিনিট")}</span><span className={o.safeKmh < 15 ? "font-semibold text-[#7f1420]" : ""}>{o.safeKmh < 15 ? t(`tips above ${o.safeKmh.toFixed(0)} km/h`, `${n(o.safeKmh.toFixed(0))} কিমি/ঘণ্টার বেশি হলে উল্টায়`) : t("steady at full speed", "পুরো গতিতেও স্থির")}</span>{o.load.qty > 1 && <span>{o.load.stacking === "low" ? t("stacked low", "নিচু করে সাজানো") : t("stacked high", "উঁচু করে সাজানো")}</span>}<span>{o.help ? t("helping hand on", "সাহায্য চালু") : t("no help", "সাহায্য ছাড়া")}</span>{o.trips > 1 && <span>{t(`${o.trips} trips, this is the first`, `${n(o.trips)} ট্রিপ, এটা প্রথমটা`)}</span>}</span>
        {o.memory && <span className="mt-1 block font-semibold text-indigo">{o.memory[lang]}</span>}
      </button>
      <div className="border-t border-line px-3 sm:px-4"><Why label={t("Why this?", "এটা কেন?")} open={open}><ul className="grid gap-2">{o.factors.map((f) => <li key={f.en} className="grid grid-cols-[minmax(0,1fr)_64px_30px] sm:grid-cols-[minmax(0,1fr)_92px_34px] items-center gap-2"><span>{f[lang]}</span><span className="h-2.5 rounded-sm bg-[#dbe4e0]" aria-hidden><span className="block h-full rounded-sm bg-indigo" style={{ width: `${f.score}%` }} /></span><span className="text-right tabular-nums">{n(f.score)}</span></li>)}</ul><p className="mt-2 text-[.95rem]">{t(`Overall fit ${o.score} of 100. About ${o.points} points if you arrive clean.`, `মোট মিল ১০০-তে ${n(o.score)}। কিনারা না ছুঁয়ে পৌঁছালে প্রায় ${n(o.points)} পয়েন্ট।`)}</p><KbList ids={o.kb} /></Why></div>
    </div>
  );
}
export function KbList({ ids }: { ids: string[] }) { const { lang } = useLang(), t = useT(); return <div className="mt-2 text-[.93rem]"><p className="font-bold">{t("Records used", "যে তথ্য কাজে লেগেছে")}</p><ul>{ids.map((i) => { const k = kbById(i); return k && <li key={i} className="mt-1"><span className="font-semibold">{i}, {k.title[lang]}.</span> {k.body[lang]} <span className="text-[#4b5f59]">({k.basis === "Assumption" ? t("assumption", "অনুমান") : k.basis === "Design value" ? t("design value", "খেলার মান") : k.url ? <a className="underline" href={k.url} rel="noreferrer" target="_blank">{t("source", "সূত্র")}</a> : t("challenge brief", "মূল নির্দেশনা")})</span></li>; })}</ul></div>; }
export function EngineTag({ rec }: { rec: Pick<Recommendation, "engine"> }) { const t = useT(); return <span className={`tag ${rec.engine === "live" ? "bg-[#dce8f7] text-[#153a6b]" : "bg-white text-[#43544f]"}`}>{rec.engine === "live" ? t("Live AI model", "লাইভ এআই মডেল") : t("Backup rules (no AI model)", "ব্যাকআপ নিয়ম (এআই মডেল নয়)")}</span>; }
export function Confidence({ c }: { c: Recommendation["confidence"] }) { const t = useT(); return <span className={`tag ${c === "high" ? "bg-[#d9f0e2] text-[#0d4a2e]" : c === "medium" ? "bg-[#fff0bf] text-[#5a4300]" : "bg-[#fbe0dd] text-[#7f1420]"}`}>{c === "high" ? t("Sure", "নিশ্চিত") : c === "medium" ? t("Fairly sure", "মোটামুটি নিশ্চিত") : t("Not sure", "নিশ্চিত নই")}</span>; }
export function Flags({ rec }: { rec: Recommendation }) { const { lang } = useLang(); return rec.flags.length ? <ul className="grid gap-2">{rec.flags.map((f) => <li key={f.code} className={`flex gap-3 rounded border-l-[6px] bg-white p-3 ${f.level === "block" ? "border-red" : f.level === "warn" ? "border-mustard" : "border-indigo"}`}>{f[lang]}</li>)}</ul> : null; }
