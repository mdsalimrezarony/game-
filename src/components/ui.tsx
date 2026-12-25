"use client";
import { useId, type ReactNode } from "react";
import { ROUTE_LEN, STOPS, STRUCTURES, centre } from "@/lib/route";
import { tipKmh } from "@/lib/physics";
import { STATUS } from "@/lib/logic";
import type { TripStatus } from "@/lib/types";
import { useLang, useN, useT } from "@/lib/i18n";

const TONE: Record<TripStatus, string> = { requested: "bg-[#fff0bf] text-[#5a4300]", approved: "bg-[#d9f0e2] text-[#0d4a2e]", rejected: "bg-[#fbe0dd] text-[#7f1420]", riding: "bg-[#dce8f7] text-[#153a6b]", delivered: "bg-pond text-white", failed: "bg-[#f3e3d6] text-[#6a3a1a]", cancelled: "bg-[#e7ecea] text-[#43544f]" };
export function Status({ s }: { s: TripStatus }) { const { lang } = useLang(); return <span className={`tag whitespace-nowrap border-transparent ${TONE[s]}`}>{STATUS[s][lang]}</span>; }

export function Tabs({ tabs, at, set, label }: { tabs: [string, string][]; at: string; set: (k: string) => void; label: string }) {
  const move = (d: number) => { const i = tabs.findIndex((x) => x[0] === at), k = tabs[(i + d + tabs.length) % tabs.length][0]; set(k); document.getElementById("tab-" + k)?.focus(); };
  return <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b-2 border-ink [scrollbar-width:none]" onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>{tabs.map(([k, l]) => <button key={k} id={"tab-" + k} role="tab" aria-selected={at === k} tabIndex={at === k ? 0 : -1} onClick={(e) => { set(k); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" }); }} className={`min-h-11 shrink-0 whitespace-nowrap rounded-t px-4 font-bold ${at === k ? "bg-ink text-white" : "hover:bg-white"}`}>{l}</button>)}</div>;
}

/* The road from above, turned so it reads left to right. */
const PTS = Array.from({ length: ROUTE_LEN / 5 + 1 }, (_, i) => { const c = centre(i * 5); return { x: -c.z, y: c.x }; });
const X0 = Math.min(...PTS.map((p) => p.x)), X1 = Math.max(...PTS.map((p) => p.x)), Y0 = Math.min(...PTS.map((p) => p.y)), Y1 = Math.max(...PTS.map((p) => p.y));
const map = (s: number) => { const p = PTS[Math.max(0, Math.min(PTS.length - 1, Math.round(s / 5)))]; return { x: 26 + ((p.x - X0) / (X1 - X0)) * 748, y: 40 + ((p.y - Y0) / (Y1 - Y0)) * 80 }; };
const line = (a: number, b: number) => { let d = ""; for (let s = a; s <= b; s += 5) { const p = map(s); d += `${d ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; } return d; };
export function RouteMap({ from, to, marks = [], small }: { from?: number; to?: number; marks?: { s: number; kind: string }[]; small?: boolean }) {
  const { lang } = useLang(), t = useT(), n = useN(), a = from ?? 0, b = to ?? 6;
  return (
    <svg viewBox={small ? "0 24 800 112" : "0 0 800 160"} className="w-full" role="img" aria-label={t(`Road map from ${STOPS[a].en} to ${STOPS[b].en}`, `মানচিত্র: ${STOPS[a].bn} থেকে ${STOPS[b].bn}`)}>
      <path d={line(330, 760)} transform="translate(0,-24)" stroke="#a9c7cf" strokeWidth="13" fill="none" strokeLinecap="round" opacity=".75" />
      <path d={line(0, 1500)} stroke="#b9a37f" strokeWidth={small ? 9 : 7} fill="none" strokeLinejoin="round" />
      <path d={line(a * 250, b * 250)} stroke="#a81f2b" strokeWidth={small ? 9 : 7} fill="none" strokeLinejoin="round" />
      {!small && STRUCTURES.map((q) => { const p = map(q.s + 4); return <rect key={q.s} x={p.x - 4} y={p.y - 8} width="8" height="16" fill="#14231f" />; })}
      {marks.map((m, i) => { const p = map(m.s); return <g key={i} transform={`translate(${p.x} ${p.y})`}><circle r="9" fill={m.kind === "tipped" ? "#a81f2b" : "#1f4a86"} opacity=".8" stroke="#fff" /></g>; })}
      {STOPS.map((q) => { const p = map(q.s), on = q.i >= a && q.i <= b, up = q.i % 2 === 0; return <g key={q.i}><path d={`M${p.x} ${p.y - 10}l10 10-10 10-10-10Z`} fill={on ? "#f2b90f" : "#fff"} stroke="#14231f" strokeWidth="2.5" />{!small && <text x={Math.max(62, Math.min(744, p.x))} y={up ? 18 : 152} textAnchor="middle" fontSize="17" fontWeight="600" fill="#14231f">{n(q[lang])}</text>}</g>; })}
    </svg>
  );
}

/** The van from behind on a bend, leaning by how close it is to tipping. */
export function VanTip({ kmh, r, h, qty, high, kind }: { kmh: number; r: number; h: number; qty: number; high: boolean; kind: "potato" | "shataranji" }) {
  const id = useId(), lim = tipKmh(h, r), ratio = (kmh / lim) ** 2, ang = ratio > 1 ? 78 : ratio * 11, t = useT(), over = ratio > 1;
  const rows = high ? Array.from({ length: qty }, (_, i) => [0, i]) : Array.from({ length: qty }, (_, i) => (i < 3 ? [i - (Math.min(3, qty) - 1) / 2, 0] : [0, 1]));
  return (
    <svg viewBox="0 0 320 210" className="w-full" role="img" aria-label={over ? t("The van tips over", "ভ্যান উল্টে যায়") : t("The van stays upright", "ভ্যান সোজা থাকে")}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bcd3da" /><stop offset="1" stopColor="#e6e8dc" /></linearGradient></defs><rect width="320" height="210" fill={`url(#${id})`} /><path d="M0 160H50L78 168H242L270 160H320V210H0Z" fill="#c8ae35" /><path d="M66 168H254L290 210H30Z" fill="#b98f60" />
      <g style={{ transform: `rotate(${ang}deg)`, transformOrigin: "214px 168px", transition: "transform .35s ease-out" }}>
        <g stroke="#14231f" strokeWidth="5" fill="none"><ellipse cx="108" cy="142" rx="6" ry="26" /><ellipse cx="212" cy="142" rx="6" ry="26" /></g><path d="M108 142H212" stroke="#444" strokeWidth="4" /><rect x="98" y="104" width="124" height="13" fill="#1f4a86" /><rect x="98" y="99" width="124" height="6" fill="#a9743f" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${108 + i * 21} 105l5.500 5.500-5.500 5.500-5.500-5.500Z`} fill="#f2b90f" />)}
        {rows.map(([c, y], i) => kind === "potato" ? <rect key={i} x={142 + c * 39} y={77 - y * 22} width="37" height="21" rx="9" fill="#c7a873" stroke="#7a5f35" strokeWidth="2" /> : <g key={i}><circle cx={160 + c * 27} cy={87 - y * 23} r="12" fill={i % 2 ? "#1f4a86" : "#a81f2b"} stroke="#14231f" strokeWidth="1.500" /><circle cx={160 + c * 27} cy={87 - y * 23} r="6" fill="none" stroke="#f2b90f" strokeWidth="2.500" /></g>)}
      </g>
      <text x="10" y="24" fontSize="16" fontWeight="700" fill="#14231f">{t("Turning this way", "এদিকে ঘুরছে")}</text><path d="M58 40H16m0 0 10-7m-10 7 10 7" stroke="#14231f" strokeWidth="3" fill="none" />
    </svg>
  );
}
export function Why({ label, children, open }: { label: string; children: ReactNode; open?: boolean }) { return <details open={open} className="group"><summary className="inline-flex min-h-11 list-none items-center gap-2 font-bold text-indigo underline underline-offset-4"><span className="transition-transform group-open:rotate-90" aria-hidden>▸</span>{label}</summary><div className="pb-2">{children}</div></details>; }
export function download(name: string, text: string, type: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([type.includes("csv") ? "\ufeff" + text : text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
export function useWhen() { const { lang } = useLang(); return (iso: string) => new Date(iso).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); }
