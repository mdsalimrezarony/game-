import { VAN, cgHeight, tipKmh, tipLimit, type Load } from "./physics";

/** Route 1, Nisbetganj. The line is invented; the place is real. */
export const ROUTE_LEN = 1500;
export const STOP_GAP = 250;
export const LEAD = 60; // road drawn before the start and after the last stop
export interface Bend { s: number; len: number; deg: number }
/** Positive degrees turn right. */
export const BENDS: Bend[] = [
  { s: 70, len: 50, deg: 40 }, { s: 150, len: 45, deg: -55 }, { s: 205, len: 36, deg: 45 },
  { s: 290, len: 36, deg: -60 }, { s: 350, len: 30, deg: 65 }, { s: 420, len: 26, deg: -50 },
  { s: 540, len: 26, deg: 60 }, { s: 590, len: 24, deg: -70 }, { s: 650, len: 22, deg: 50 }, { s: 700, len: 20, deg: -45 },
  { s: 790, len: 20, deg: 65 }, { s: 835, len: 20, deg: -75 }, { s: 900, len: 20, deg: 60 }, { s: 960, len: 18, deg: -55 },
  { s: 1035, len: 17, deg: 70 }, { s: 1075, len: 17, deg: -80 }, { s: 1120, len: 18, deg: 70 }, { s: 1180, len: 16, deg: -65 },
  { s: 1285, len: 15, deg: 75 }, { s: 1320, len: 15, deg: -85 }, { s: 1365, len: 16, deg: 70 }, { s: 1410, len: 14, deg: -70 }, { s: 1445, len: 14, deg: 60 },
];
export const bendRadius = (b: Bend) => b.len / (2 * Math.abs(b.deg) * (Math.PI / 180));

export interface Structure { s: number; len: number; kind: "culvert" | "bridge"; hw: number }
export const STRUCTURES: Structure[] = [
  { s: 470, len: 8, kind: "culvert", hw: 1.5 },
  { s: 932, len: 8, kind: "culvert", hw: 1.42 },
  { s: 1212, len: 18, kind: "bridge", hw: 1.32 },
];
/** Places where the bank has broken away on one side. side: 1 right, -1 left. */
export const BITES = [
  { s: 330, len: 7, side: 1, depth: 0.3 }, { s: 625, len: 7, side: -1, depth: 0.35 }, { s: 760, len: 8, side: 1, depth: 0.35 },
  { s: 1010, len: 7, side: -1, depth: 0.35 }, { s: 1150, len: 8, side: 1, depth: 0.35 }, { s: 1348, len: 7, side: -1, depth: 0.32 },
];

export const STOPS = [
  { i: 0, s: 0, en: "Weavers' yard", bn: "তাঁতিপাড়া" },
  { i: 1, s: 250, en: "Tube well", bn: "টিউবওয়েল পাড়" },
  { i: 2, s: 500, en: "River bank", bn: "নদীর পাড়" },
  { i: 3, s: 750, en: "Tea stall", bn: "চায়ের দোকান" },
  { i: 4, s: 1000, en: "Primary school", bn: "প্রাথমিক বিদ্যালয়" },
  { i: 5, s: 1250, en: "Bamboo grove", bn: "বাঁশঝাড়" },
  { i: 6, s: 1500, en: "Weekly haat", bn: "সাপ্তাহিক হাট" },
] as const;

const N = ROUTE_LEN + 2 * LEAD;
const X = new Float64Array(N + 1), Z = new Float64Array(N + 1), TH = new Float64Array(N + 1);
export function curvature(s: number): number {
  for (const b of BENDS) if (s > b.s && s < b.s + b.len) {
    const k = (2 * b.deg * Math.PI) / 180 / b.len;
    return k * 0.5 * (1 - Math.cos((2 * Math.PI * (s - b.s)) / b.len));
  }
  return 0;
}
(() => {
  const sub = 10;
  let x = 0, z = LEAD, th = 0;
  for (let i = 0; i <= N; i++) {
    X[i] = x; Z[i] = z; TH[i] = th;
    for (let j = 0; j < sub; j++) { const s = i - LEAD + (j + 0.5) / sub; th += curvature(s) / sub; x += Math.sin(th) / sub; z -= Math.cos(th) / sub; }
  }
})();
/** Centre line at distance s. Forward is (sin th, -cos th); right is (cos th, sin th). */
export function centre(s: number) {
  const f = Math.min(N - 1e-6, Math.max(0, s + LEAD)), i = Math.floor(f), u = f - i;
  return { x: X[i] + (X[i + 1] - X[i]) * u, z: Z[i] + (Z[i + 1] - Z[i]) * u, th: TH[i] + (TH[i + 1] - TH[i]) * u };
}
export function place(s: number, d: number) { const c = centre(s); return { x: c.x + Math.cos(c.th) * d, z: c.z + Math.sin(c.th) * d, th: c.th }; }
export function distToRoad(x: number, z: number, step = 3) {
  let m = 1e9;
  for (let i = 0; i <= N; i += step) { const a = X[i] - x, b = Z[i] - z, q = a * a + b * b; if (q < m) m = q; }
  return Math.sqrt(m);
}
const ease = (u: number) => u * u * (3 - 2 * u);
/** Half width of firm road on one side (1 right, -1 left), in metres. */
export function halfWidth(s: number, side: number): number {
  const p = Math.min(1, Math.max(0, s / ROUTE_LEN));
  let w = 1.95 - 0.5 * p;
  for (const q of STRUCTURES) { const e = 4; if (s > q.s - e && s < q.s + q.len + e) { const u = Math.min(1, Math.min(s - q.s + e, q.s + q.len + e - s) / e); w += (Math.min(w, q.hw) - w) * ease(u); } }
  for (const b of BITES) if (b.side === side && s > b.s && s < b.s + b.len) w -= b.depth * Math.sin((Math.PI * (s - b.s)) / b.len);
  return w;
}
export const structureAt = (s: number) => STRUCTURES.find((q) => s >= q.s && s <= q.s + q.len);

/** Tightest bend between two stops. */
export function tightest(from: number, to: number): { bend: Bend; r: number } | null {
  let best: { bend: Bend; r: number } | null = null;
  for (const b of BENDS) if (b.s >= from * STOP_GAP - 1 && b.s < to * STOP_GAP) { const r = bendRadius(b); if (!best || r < best.r) best = { bend: b, r }; }
  return best;
}
/** Careful riding time in seconds, slowing for each bend to 80% of its tipping speed. */
export function rideSeconds(from: number, to: number, loads: Load[]): number {
  const lim = tipLimit(cgHeight(loads)); let t = 8;
  for (let s = from * STOP_GAP; s < to * STOP_GAP; s += 2) {
    const k = Math.abs(curvature(s)); const v = Math.min((VAN.topKmh / 3.6) * 0.86, k > 1e-4 ? 0.8 * Math.sqrt(lim / k) : 9);
    t += 2 / v;
  }
  return t;
}
export const safeKmh = (loads: Load[], from: number, to: number) => { const t = tightest(from, to); return t ? tipKmh(cgHeight(loads), t.r) : 99; };
