"use client";
import type { RideResult, TracePoint } from "@/lib/game/sim";
import { useN, useT } from "@/lib/i18n";
/** The last seconds of the ride, so the end is never a mystery. */
export function FallChart({ r }: { r: RideResult }) {
  const t = useT(), n = useN(), d = r.trace; if (!d || d.length < 6 || !["tipped", "left_road"].includes(r.end)) return null;
  const tip = r.end === "tipped", W = 420, H = 150, L = 8, B = 118, max = tip ? 26 : Math.max(60, ...d.map((p) => p.room)), X = (i: number) => L + (i / (d.length - 1)) * (W - 2 * L), Y = (v: number) => B - (Math.max(0, Math.min(max, v)) / max) * (B - 12);
  const line = (f: (p: TracePoint) => number) => d.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(f(p)).toFixed(1)}`).join(""), secs = ((d.length - 1) * 0.2).toFixed(0);
  const cross = tip ? d.findIndex((p) => p.kmh > p.lim) : d.findIndex((p) => p.room <= 0), late = cross >= 0 ? ((d.length - 1 - cross) * 0.2).toFixed(1) : null;
  const said = tip ? (late && Number(late) >= 0.3 ? t(`You passed the tipping speed ${late} seconds before the van went over.`, `ভ্যান ওল্টানোর ${n(late)} সেকেন্ড আগে তুমি সীমা পেরিয়েছিলে।`) : t("You turned so sharply that the van went over at once.", "এত জোরে ঘুরেছ যে ভ্যান সঙ্গে সঙ্গে উল্টে গেছে।")) : t(`The wheel had ${Math.max(0, Math.round(d[0].room))} cm to spare ${secs} seconds before the end.`, `শেষ হওয়ার ${n(secs)} সেকেন্ড আগে চাকার পাশে ${n(Math.max(0, Math.round(d[0].room)))} সেমি জায়গা ছিল।`);
  return <figure className="mt-5 max-w-md"><figcaption><h2 className="!text-xl">{t("What happened", "কী হয়েছিল")}</h2><p>{said}</p></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full border-2 border-ink bg-white" role="img" aria-label={said}>
      {tip ? <><path d={`${line((p) => p.lim)}L${X(d.length - 1)} 0L${L} 0Z`} fill="#f6d3cf" /><path d={line((p) => p.lim)} fill="none" stroke="#a81f2b" strokeWidth="2.5" strokeDasharray="7 4" /><path d={line((p) => p.kmh)} fill="none" stroke="#10342f" strokeWidth="4" /><text x={L + 6} y={38} fontSize="14" fontWeight="700" fill="#7f1420">{t("van tips above this line", "এই দাগের ওপরে ভ্যান উল্টায়")}</text><text x={W - L - 6} y={B - 8} textAnchor="end" fontSize="14" fontWeight="700" fill="#10342f">{t("your speed", "তোমার গতি")}</text></>
        : <><path d={`${line((p) => p.room)}L${X(d.length - 1)} ${B}L${L} ${B}Z`} fill="#dcebe3" /><path d={line((p) => p.room)} fill="none" stroke="#10342f" strokeWidth="4" /><text x={L + 6} y={B - 10} fontSize="14" fontWeight="700" fill="#10342f">{t("road left beside the wheel", "চাকার পাশে বাকি রাস্তা")}</text></>}
      <path d={`M${L} ${B}H${W - L}`} stroke="#14231f" strokeWidth="2" /><text x={L} y={H - 12} fontSize="13" fill="#14231f">{t(`${secs} s before`, `${n(secs)} সেকেন্ড আগে`)}</text><text x={W - L} y={H - 12} fontSize="13" textAnchor="end" fill="#14231f">{t("the end", "শেষ")}</text></svg></figure>;
}
