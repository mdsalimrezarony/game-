"use client";
import { useMemo, useState } from "react";
import { GOODS, cgHeight, tipKmh, type GoodsKind, type Stacking } from "@/lib/physics";
import { goodsText, rank, NOFIELDS, findRecords, stopName } from "@/lib/agents";
import { BENDS, bendRadius } from "@/lib/route";
import { useLang, useN, useT } from "@/lib/i18n";
import { VanTip } from "./ui";
/** What-if: the same numbers the game and the planner use. */
export function Lab({ compact }: { compact?: boolean }) {
  const t = useT(), n = useN(), { lang } = useLang(); const [kind, setKind] = useState<GoodsKind>("potato"), [qty, setQty] = useState(3), [st, setSt] = useState<Stacking>("low"), [kmh, setKmh] = useState(13), [r, setR] = useState(5);
  const h = cgHeight([{ kind, qty, stacking: st }]), lim = tipKmh(h, r), over = kmh > lim, risky = BENDS.filter((b) => tipKmh(h, bendRadius(b)) < 15).length;
  const list = useMemo(() => { const f = { ...NOFIELDS, goods: qty ? kind : ("none" as const), qty: qty || null, to: 6, pace: st === "low" ? ("careful" as const) : null }; return rank(f, null, findRecords(f)); }, [kind, qty, st]);
  const range = (id: string, label: string, v: number, set: (x: number) => void, min: number, max: number, step: number, unit: string) => <div><label htmlFor={id} className="flex justify-between font-bold"><span>{label}</span><span className="tabular-nums">{n(v)} {unit}</span></label><input id={id} type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} className="h-11 w-full accent-[#a81f2b]" /></div>;
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <div className="overflow-hidden rounded-md border-2 border-ink bg-white"><VanTip kmh={kmh} r={r} h={h} qty={qty} high={st === "high"} kind={kind} /><p className={`display px-4 py-3 text-xl font-bold ${over ? "bg-red text-white" : "bg-pond text-white"}`} role="status">{over ? t(`Tips over. The limit here is ${lim.toFixed(1)} km/h.`, `উল্টে যাবে। এখানে সীমা ${n(lim.toFixed(1))} কিমি/ঘণ্টা।`) : t(`Stays up. It would tip at ${lim.toFixed(1)} km/h.`, `সোজা থাকবে। ${n(lim.toFixed(1))} কিমি/ঘণ্টায় উল্টাবে।`)}</p></div>
      <div className="grid gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Goods", "মাল")}>{(["potato", "shataranji"] as GoodsKind[]).map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`btn ${kind === k ? "btn-dark" : ""}`}>{lang === "bn" ? GOODS[k].bn : k === "potato" ? "Potato sacks" : "Shataranji bundles"}</button>)}</div>
        {range("lab-q", t("How many", "কয়টা"), qty, setQty, 0, 4, 1, "")}
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Stacking", "সাজানো")}>{(["low", "high"] as Stacking[]).map((k) => <button key={k} aria-pressed={st === k} onClick={() => setSt(k)} className={`btn ${st === k ? "btn-dark" : ""}`}>{k === "low" ? t("Stack low", "নিচু করে") : t("Stack high", "উঁচু করে")}</button>)}</div>
        {range("lab-v", t("Speed", "গতি"), kmh, setKmh, 4, 15, 0.5, t("km/h", "কিমি/ঘণ্টা"))}
        {range("lab-r", t("Bend radius", "বাঁকের ব্যাসার্ধ"), r, setR, 4, 20, 0.5, t("m", "মি"))}
        <p><b>{n(risky)}</b> {t(`of ${BENDS.length} bends on the road can tip this load at full speed.`, `টি বাঁকে (মোট ${n(BENDS.length)}) পুরো গতিতে এই বোঝা উল্টাতে পারে।`)}</p>
      </div>
      {!compact && <div className="md:col-span-2"><h3>{t("What the planner would suggest for this load, all the way to the haat", "এই বোঝা হাটে নিতে চাইলে যা পরামর্শ দেবে")}</h3><ol className="mt-2 grid gap-2">{list.map((o, i) => <li key={o.id} className="flex flex-wrap items-baseline gap-x-4 border-b border-line py-2"><span className="display w-6 text-xl font-bold">{n(i + 1)}</span><span className="font-bold">{goodsText(o.load, lang)}{o.load.qty > 1 ? `, ${o.load.stacking === "low" ? t("low", "নিচু") : t("high", "উঁচু")}` : ""}</span><span>{stopName(o.from)[lang]} → {stopName(o.to)[lang]}</span><span>{t(`tips above ${o.safeKmh.toFixed(1)} km/h`, `${n(o.safeKmh.toFixed(1))} কিমি/ঘণ্টার বেশি হলে উল্টায়`)}</span><span className="ml-auto tabular-nums">{t("fit", "মিল")} {n(o.score)}</span></li>)}</ol></div>}
    </div>
  );
}
