import type { Fields, Option } from "./types";
import { cleanFields, goodsText, stopName } from "./agents";
/** Every call to the live model goes through the one server route. Any problem returns null and the rules take over. */
async function call(body: object): Promise<{ data: Record<string, unknown>; model: string } | { reason: string }> {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8500);
  try { const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: c.signal }); const j = await r.json(); return j.ok ? { data: j.data, model: j.model } : { reason: String(j.reason) }; } catch { return { reason: "offline" }; } finally { clearTimeout(t); }
}
export async function liveRead(text: string): Promise<{ f: Fields } | { reason: string }> { const r = await call({ task: "read", text }); return "data" in r ? { f: cleanFields(r.data as Partial<Fields>) } : r; }
export async function liveExplain(o: Option[], lang: "en" | "bn"): Promise<string | null> {
  const [a, b] = o; const differs = !b ? "there is no second trip" : b.load.stacking !== a.load.stacking && b.load.qty > 1 ? (b.load.stacking === "high" ? "the second is stacked higher, so it tips more easily" : "the second is stacked lower, so it is steadier") : b.trips > a.trips ? "the second splits the goods into more trips" : b.to - b.from < a.to - a.from ? "the second is shorter, so it earns fewer points" : b.to - b.from > a.to - a.from ? "the second is longer, so it earns more points but takes more time" : b.load.kind !== a.load.kind ? "the second carries different goods" : b.help !== a.help ? (b.help ? "the second has the helping hand on, so it steers a little for you" : "the second has the helping hand off, so you steer alone") : "the second is almost the same";
  const facts = { language: lang, howTheSecondDiffers: differs, trips: o.map((x, i) => ({ place: i + 1, load: goodsText(x.load, "en"), stack: x.load.stacking, from: stopName(x.from).en, to: stopName(x.to).en, minutes: Math.round(x.seconds / 60), tipsAboveKmh: x.safeKmh, helpingHand: x.help, numberOfTrips: x.trips })) };
  const r = await call({ task: "explain", lang, facts }); return "data" in r ? String(r.data.text) : null;
}
export async function liveDraft(facts: object, lang: "en" | "bn"): Promise<string | null> { const r = await call({ task: "draft", lang, facts }); return "data" in r ? String(r.data.text) : null; }
export const REASON: Record<string, { en: string; bn: string }> = {
  rate: { en: "The live model is busy, so the backup rules did this one.", bn: "লাইভ মডেল ব্যস্ত, তাই এবার ব্যাকআপ নিয়ম কাজ করেছে।" }, nokey: { en: "The live model is not connected, so the backup rules did this one.", bn: "লাইভ মডেল যুক্ত নেই, তাই ব্যাকআপ নিয়ম কাজ করেছে।" }, other: { en: "The live model did not answer in time, so the backup rules did this one.", bn: "লাইভ মডেল সময়মতো সাড়া দেয়নি, তাই ব্যাকআপ নিয়ম কাজ করেছে।" },
};
