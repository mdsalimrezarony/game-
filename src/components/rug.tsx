"use client";
import type { SegmentLog } from "@/lib/game/sim";
const C = { red: "#a81f2b", blue: "#1f4a86", gold: "#f2b90f", white: "#eef1ea", green: "#1d6b4a" };
/** One woven band for every 250 m. Clean stops weave diamonds, edge touches leave a plain stripe, goods add a gold bar, giving way adds small knots. */
export function Rug({ segments, total = 6, className = "", label }: { segments: SegmentLog[]; total?: number; className?: string; label?: string }) {
  const W = 200, B = 44, H = total * B + 24; const done = segments.filter((s) => s.reached).length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={label ?? `Shataranji with ${done} of ${total} bands woven`}>
      {Array.from({ length: 25 }, (_, i) => <line key={i} x1={8 + i * 7.67} x2={8 + i * 7.67 + ((i * 37) % 5) - 2} y1={2} y2={H - 2} stroke="#b7b09a" strokeWidth="1.4" />)}
      {segments.slice(0, total).map((g, i) => {
        if (!g.reached) { const n = 5; return <g key={i}>{Array.from({ length: n }, (_, k) => <path key={k} d={`M8 ${H - 14 - i * B - k * 3} H${150 - k * 26 + ((k * 17) % 9)}`} stroke={i % 2 ? C.blue : C.red} strokeWidth="2.4" />)}</g>; }
        const y = H - 12 - (i + 1) * B, base = i % 2 ? C.blue : C.red, alt = i % 2 ? C.gold : C.white;
        return (
          <g key={i}>
            <rect x="8" y={y} width={W - 16} height={B} fill={base} />
            <rect x="8" y={y} width={W - 16} height="4" fill={g.goods ? C.gold : C.white} /><rect x="8" y={y + B - 4} width={W - 16} height="4" fill={g.goods ? C.gold : C.white} />
            {g.clean ? Array.from({ length: 6 }, (_, k) => <g key={k} transform={`translate(${23 + k * 30.8} ${y + B / 2})`}><path d="M0-15 15 0 0 15-15 0Z" fill={alt} /><path d="M0-8 8 0 0 8-8 0Z" fill={i % 2 ? C.red : C.blue} /><path d="M0-3 3 0 0 3-3 0Z" fill={C.gold} /></g>) : <><rect x="8" y={y + 13} width={W - 16} height="5" fill={C.green} /><rect x="8" y={y + 26} width={W - 16} height="5" fill={C.green} /></>}
            {Array.from({ length: Math.min(5, g.gaveWay) }, (_, k) => <path key={k} transform={`translate(${38.5 + k * 30.8} ${y + 9})`} d="M0-4 4 0 0 4-4 0Z" fill={C.gold} />)}
          </g>
        );
      })}
      {Array.from({ length: 13 }, (_, i) => <g key={i} stroke="#d8d2bd" strokeWidth="2"><line x1={10 + i * 15} x2={9 + i * 15} y1="0" y2="11" /><line x1={10 + i * 15} x2={11 + i * 15} y1={H - 11} y2={H} /></g>)}
    </svg>
  );
}
