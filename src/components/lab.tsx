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
      {!compact && <Sheet kind={kind} qty={qty} st={st} />}
      {!compact && <div className="noprint md:col-span-2"><h3>{t("What the planner would suggest for this load, all the way to the haat", "এই বোঝা হাটে নিতে চাইলে যা পরামর্শ দেবে")}</h3><ol className="mt-2 grid gap-2">{list.map((o, i) => <li key={o.id} className="flex flex-wrap items-baseline gap-x-4 border-b border-line py-2"><span className="display w-6 text-xl font-bold">{n(i + 1)}</span><span className="font-bold">{goodsText(o.load, lang)}{o.load.qty > 1 ? `, ${o.load.stacking === "low" ? t("low", "নিচু") : t("high", "উঁচু")}` : ""}</span><span>{stopName(o.from)[lang]} → {stopName(o.to)[lang]}</span><span>{t(`tips above ${o.safeKmh.toFixed(1)} km/h`, `${n(o.safeKmh.toFixed(1))} কিমি/ঘণ্টার বেশি হলে উল্টায়`)}</span><span className="ml-auto tabular-nums">{t("fit", "মিল")} {n(o.score)}</span></li>)}</ol></div>}
    </div>
  );
}
/** One page for a class: pupils work out the tipping speed, then test it on the road. */
function Sheet({ kind, qty, st }: { kind: GoodsKind; qty: number; st: Stacking }) {
  const t = useT(), n = useN(), { lang } = useLang(), [ans, setAns] = useState(false); const h = cgHeight([{ kind, qty, stacking: st }]), name = goodsText({ kind, qty, stacking: st }, lang);
  return <section className="border-y-2 border-ink py-4 md:col-span-2"><div className="flex flex-wrap items-center justify-between gap-3"><h3>{t("Class sheet: when does the van tip?", "ক্লাসের পাতা: ভ্যান কখন উল্টায়?")}</h3><span className="noprint flex flex-wrap gap-2"><button className="btn" aria-pressed={ans} onClick={() => setAns(!ans)}>{ans ? t("Hide answers", "উত্তর লুকাও") : t("Show answers", "উত্তর দেখাও")}</button><button className="btn" onClick={() => print()}>{t("Print this sheet", "পাতাটা ছাপাও")}</button></span></div>
    <p className="mt-2 max-w-[70ch]">{t(`Load: ${name}. The centre of gravity is ${h.toFixed(2)} m high, the rear wheels are 1.0 m apart and a/L is 0.6. Use v = √(r × g × (w/2) × (a/L) ÷ h) with g = 9.81 m/s². Multiply by 3.6 for km/h.`, `বোঝা: ${name}। ভারকেন্দ্র ${n(h.toFixed(2))} মিটার উঁচু, পেছনের দুই চাকার দূরত্ব ১.০ মিটার, a/L = ০.৬। সূত্র: v = √(r × g × (w/2) × (a/L) ÷ h), g = ৯.৮১ মি/সে²। কিমি/ঘণ্টা পেতে ৩.৬ দিয়ে গুণ করো।`)}</p>
    <div className="overflow-x-auto"><table className="tbl mt-2"><thead><tr><th>{t("Bend radius", "বাঁকের ব্যাসার্ধ")}</th><th>{t("Tipping speed", "উল্টানোর গতি")}</th><th>{t("Safe at 15 km/h?", "১৫ কিমি/ঘণ্টায় নিরাপদ?")}</th></tr></thead><tbody>{[4, 5, 8].map((r) => { const v = tipKmh(h, r); return <tr key={r}><td className="font-semibold">{n(r)} {t("m", "মি")}</td><td>{ans ? `${n(v.toFixed(1))} ${t("km/h", "কিমি/ঘণ্টা")}` : "............"}</td><td>{ans ? (v > 15 ? t("Yes", "হ্যাঁ") : t("No", "না")) : "............"}</td></tr>; })}</tbody></table></div>
    <p className="mt-2 max-w-[70ch]">{t("Then ask: what changes the answer most, the load, the height or the bend? Test it on the road. Heights and widths here are assumptions, not measurements.", "তারপর ভাবো: উত্তর সবচেয়ে বেশি বদলায় কিসে, ভার, উচ্চতা, না বাঁক? রাস্তায় চালিয়ে দেখো। এখানকার উচ্চতা আর মাপ অনুমান, মাপা নয়।")}</p></section>;
}
