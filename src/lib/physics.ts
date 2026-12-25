/** One tipping model for the game and for the trip planner. Section 7 of the challenge. */
export const G = 9.81;
export const VAN = { track: 1.0, wheelbase: 1.6, rearShare: 0.6, baseMass: 130, baseHeight: 0.7, topKmh: 15 };

export type GoodsKind = "potato" | "shataranji";
export type Stacking = "low" | "high";
export interface Load { kind: GoodsKind | null; qty: number; stacking: Stacking }
export const EMPTY: Load = { kind: null, qty: 0, stacking: "low" };
/** Assumed weights and heights. No measured pedal van was found. */
export const GOODS: Record<GoodsKind, { kg: number; low: number; high: number; en: string; bn: string }> = {
  potato: { kg: 50, low: 1.05, high: 1.35, en: "potato sack", bn: "আলুর বস্তা" },
  shataranji: { kg: 25, low: 1.0, high: 1.3, en: "shataranji bundle", bn: "শতরঞ্জির গাঁট" },
};
export const MAX_QTY = 4;

export const loadKg = (l: Load) => (l.kind ? GOODS[l.kind].kg * l.qty : 0);
/** Height of the shared centre of gravity, in metres. */
export function cgHeight(loads: Load[]): number {
  let m = VAN.baseMass, mh = VAN.baseMass * VAN.baseHeight;
  for (const l of loads) if (l.kind) { const kg = loadKg(l); m += kg; mh += kg * GOODS[l.kind][l.stacking]; }
  return mh / m;
}
/** Sideways acceleration (m/s²) at which the inner wheel lifts: g × (w/2) × (a/L) / h */
export const tipLimit = (h: number, rearShare = VAN.rearShare, track = VAN.track) => (G * (track / 2) * rearShare) / h;
/** Speed in km/h at which a van with height h tips on a bend of radius r. */
export const tipKmh = (h: number, r: number, rearShare = VAN.rearShare, track = VAN.track) => Math.sqrt(tipLimit(h, rearShare, track) * r) * 3.6;
