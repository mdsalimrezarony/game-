import { STOPS } from "./route";
import { MAX_QTY, type Load } from "./physics";
import type { RideResult } from "./game/sim";
import { findRecords, goodsText, listen, recommend, scoreOption, stopName } from "./agents";
import { bnDigits } from "./i18n-digits";
import { NEXT, type AuditEvent, type Bi, type Line, type Option, type Prefs, type Recommendation, type Role, type Run, type State, type Trip, type TripStatus } from "./types";

export const STATUS: Record<TripStatus, Bi> = {
  requested: { en: "Waiting for the keeper", bn: "রক্ষকের অপেক্ষায়" }, approved: { en: "Ready to ride", bn: "চালানোর জন্য তৈরি" }, rejected: { en: "Turned down", bn: "ফেরত দেওয়া" }, riding: { en: "On the road", bn: "রাস্তায়" }, delivered: { en: "Delivered", bn: "পৌঁছে গেছে" }, failed: { en: "Did not arrive", bn: "পৌঁছায়নি" }, cancelled: { en: "Cancelled", bn: "বাতিল" },
};
export const newPrefs = (): Prefs => ({ on: true, stacking: null, help: null, maxMinutes: null, goods: null, learned: { stacking: { low: 0, high: 0 }, help: { yes: 0, no: 0 } } });
export type Action =
  | { t: "send"; text: string; rec: Recommendation; chosen: string; anyway?: boolean }
  | { t: "approve"; id: string; why?: string } | { t: "reject"; id: string; why: string } | { t: "edit"; id: string; load: Load; help: boolean; why: string }
  | { t: "cancel"; id: string } | { t: "ask"; id: string } | { t: "undo"; id: string } | { t: "start"; id: string }
  | { t: "ride"; result: RideResult; tripId: string | null } | { t: "role"; role: Role } | { t: "rider"; id: string } | { t: "own"; name: string; skill: "new" | "sure"; maxMinutes: number | null }
  | { t: "prefs"; prefs: Prefs } | { t: "forget" } | { t: "live"; on: boolean } | { t: "read"; role: Role }
  | { t: "draft"; tripId: string; text: string; engine: "live" | "rules" } | { t: "msg"; id: string; status: "sent" | "discarded"; text: string } | { t: "line"; id: string; status: Line["status"] } | { t: "wipe" };
export type Outcome = { s: State; ok?: Bi; err?: Bi; id?: string };
const err = (s: State, en: string, bn: string): Outcome => ({ s, err: { en, bn } });
export const userName = (s: State, id: string, lang: "en" | "bn" = "en") => s.users.find((u) => u.id === id)?.name[lang] ?? id;
export const chosen = (t: Trip): Option | undefined => t.rec.options.find((o) => o.id === t.chosen) ?? t.rec.options[0];
const brief = (o?: Option) => (o ? `${goodsText(o.load, "en")}, ${o.load.stacking} stack, ${stopName(o.from).en} to ${stopName(o.to).en}${o.help ? ", helping hand" : ""}` : "-");

/** Every change to the shared store goes through here, so every change can be logged. */
export function act(s0: State, a: Action, now = new Date().toISOString()): Outcome {
  const s: State = { ...s0 }; const nid = (p: string) => `${p}-${++s.seq}`;
  const me = s.role === "keeper" ? s.keeperId : s.riderId;
  const log = (action: string, target: string, why: string, before: string, after: string, who = me, role: AuditEvent["role"] = s.role) => { s.audit = [{ id: nid("A"), at: now, who, role, action, target, why, before, after }, ...s.audit].slice(0, 400); };
  const tell = (to: Role, tripId: string | null, en: string, bn: string, userId?: string) => { s.notices = [{ id: nid("N"), to, userId, tripId, en, bn, at: now, read: false }, ...s.notices].slice(0, 200); };
  const trip = (id: string) => s.trips.find((x) => x.id === id);
  const put = (t: Trip) => { s.trips = s.trips.map((x) => (x.id === t.id ? { ...t, updatedAt: now } : x)); };
  const move = (t: Trip, to: TripStatus): Trip | null => (NEXT[t.status].includes(to) ? { ...t, status: to } : null);
  switch (a.t) {
    case "send": {
      const o = a.rec.options.find((x) => x.id === a.chosen); if (!o) return err(s0, "Pick one of the trips first.", "আগে একটা ট্রিপ বেছে নাও।");
      if (!a.anyway && s.trips.some((x) => x.riderId === s.riderId && x.status === "requested" && x.chosen === o.id && x.text.trim() === a.text.trim())) return err(s0, "You already sent this trip. The keeper has it.", "এই ট্রিপ আগেই পাঠিয়েছ। রক্ষকের কাছে আছে।");
      const id = nid("T"); const n = s.trips.length;
      s.trips = [{ id, riderId: s.riderId, text: a.text.slice(0, 1200), rec: a.rec, chosen: o.id, status: "requested", slot: `${String(7 + (n % 10)).padStart(2, "0")}:${n % 2 ? "30" : "00"}`, approvals: [], runIds: [], createdAt: now, updatedAt: now }, ...s.trips];
      const p = s.prefs[s.riderId] ?? newPrefs(); if (p.on) { const L = { stacking: { ...p.learned.stacking }, help: { ...p.learned.help } }; if (o.load.qty > 1) L.stacking[o.load.stacking]++; L.help[o.help ? "yes" : "no"]++; s.prefs = { ...s.prefs, [s.riderId]: { ...p, learned: L } }; }
      log("sent a trip", id, a.text.slice(0, 120), "-", `requested: ${brief(o)}`, s.riderId, "rider"); tell("keeper", id, `${userName(s, s.riderId)} sent trip ${id}. Please check it.`, `${userName(s, s.riderId, "bn")} ট্রিপ ${bnDigits(id)} পাঠিয়েছে। দেখে দাও।`); tell("rider", id, `Trip ${id} is with the stand keeper.`, `ট্রিপ ${bnDigits(id)} স্ট্যান্ড রক্ষকের কাছে গেছে।`, s.riderId);
      return { s, id, ok: { en: `Sent. Trip ${id} is waiting for the stand keeper.`, bn: `পাঠানো হয়েছে। ট্রিপ ${bnDigits(id)} রক্ষকের অপেক্ষায়।` } };
    }
    case "approve": case "reject": {
      const t = trip(a.id); if (!t) return err(s0, "That trip is no longer here.", "ট্রিপটা আর নেই।"); const yes = a.t === "approve";
      if (t.status !== "requested") return err(s0, `Trip ${t.id} is already: ${STATUS[t.status].en.toLowerCase()}. Nothing changed.`, `ট্রিপ ${bnDigits(t.id)} আগেই: ${STATUS[t.status].bn}। কিছু বদলায়নি।`);
      if (!yes && !a.why.trim()) return err(s0, "Write a short reason, so the rider knows what to change.", "ছোট করে কারণ লেখো, যাতে চালক জানে কী বদলাতে হবে।");
      if (yes && !chosen(t)) return err(s0, "This request has no trip to approve. Turn it down with a reason.", "এই অনুরোধে অনুমোদনের মতো ট্রিপ নেই। কারণ লিখে ফেরত দাও।");
      const u = move(t, yes ? "approved" : "rejected")!; const why = a.why?.trim() || "Looks fine"; put({ ...u, approvals: [...t.approvals, { by: s.keeperId, at: now, decision: yes ? "approved" : "rejected", why }] });
      log(yes ? "approved a trip" : "turned a trip down", t.id, why, t.status, yes ? "approved" : "rejected", s.keeperId, "keeper");
      if (yes) tell("rider", t.id, `Trip ${t.id} is approved. The van is ready.`, `ট্রিপ ${bnDigits(t.id)} অনুমোদন হয়েছে। ভ্যান তৈরি।`, t.riderId); else tell("rider", t.id, `Trip ${t.id} was turned down: ${why}`, `ট্রিপ ${bnDigits(t.id)} ফেরত এসেছে: ${why}`, t.riderId);
      tell("keeper", t.id, `You ${yes ? "approved" : "turned down"} ${t.id}.`, `তুমি ${bnDigits(t.id)} ${yes ? "অনুমোদন করেছ" : "ফেরত দিয়েছ"}।`);
      return { s, id: t.id, ok: yes ? { en: `Approved. ${userName(s, t.riderId)} has been told the van is ready.`, bn: `অনুমোদন হয়েছে। ${userName(s, t.riderId, "bn")}-কে জানানো হয়েছে।` } : { en: "Turned down. The rider can see your reason.", bn: "ফেরত দেওয়া হয়েছে। চালক কারণটা দেখতে পাবে।" } };
    }
    case "undo": {
      const t = trip(a.id); if (!t || !["approved", "rejected"].includes(t.status) || t.runIds.length) return err(s0, "Too late to undo. The van has left.", "আর ফেরানো যাবে না। ভ্যান বেরিয়ে গেছে।");
      put({ ...t, status: "requested" }); log("took back a decision", t.id, "Undo", t.status, "requested", s.keeperId, "keeper"); tell("rider", t.id, `Trip ${t.id} is being checked again.`, `ট্রিপ ${bnDigits(t.id)} আবার দেখা হচ্ছে।`, t.riderId); return { s, ok: { en: "Undone. The trip is waiting again.", bn: "ফেরানো হয়েছে। ট্রিপ আবার অপেক্ষায়।" } };
    }
    case "edit": {
      const t = trip(a.id), o = t && chosen(t); if (!t || !o) return err(s0, "That trip is no longer here.", "ট্রিপটা আর নেই।"); if (t.status !== "requested") return err(s0, "Only a waiting trip can be changed.", "শুধু অপেক্ষায় থাকা ট্রিপ বদলানো যায়।");
      if (!Number.isInteger(a.load.qty) || a.load.qty < 0 || a.load.qty > MAX_QTY) return err(s0, `Choose 0 to ${MAX_QTY} pieces.`, `০ থেকে ${bnDigits(MAX_QTY)}টি বেছে নাও।`);
      const load: Load = a.load.qty ? { ...a.load, kind: a.load.kind ?? "potato" } : { kind: null, qty: 0, stacking: "low" }; const n = scoreOption({ from: o.from, to: o.to, load, help: a.help, trips: 1 }, t.rec.fields, s.prefs[t.riderId] ?? null, findRecords(t.rec.fields));
      if (n.id === o.id) return err(s0, "Nothing was changed.", "কিছু বদলানো হয়নি।"); const why = a.why.trim() || "Safer load"; put({ ...t, chosen: n.id, rec: { ...t.rec, options: [n, ...t.rec.options.filter((x) => x.id !== n.id)] }, approvals: [...t.approvals, { by: s.keeperId, at: now, decision: "edited", why }] });
      log("changed a trip", t.id, why, brief(o), brief(n), s.keeperId, "keeper"); tell("rider", t.id, `The keeper changed trip ${t.id}: ${goodsText(load, "en")}.`, `রক্ষক ট্রিপ ${bnDigits(t.id)} বদলেছে: ${goodsText(load, "bn")}।`, t.riderId); return { s, ok: { en: "Changed. It still needs your approval.", bn: "বদলানো হয়েছে। এখনও তোমার অনুমোদন লাগবে।" } };
    }
    case "cancel": case "ask": case "start": {
      const t = trip(a.id); if (!t) return err(s0, "That trip is no longer here.", "ট্রিপটা আর নেই।"); const to: TripStatus = a.t === "cancel" ? "cancelled" : a.t === "ask" ? "requested" : "riding"; const u = move(t, to);
      if (!u) return a.t === "start" && t.status === "requested" ? err(s0, "The keeper has not approved this trip yet.", "রক্ষক এখনও এই ট্রিপ অনুমোদন করেননি।") : err(s0, `Trip ${t.id} is ${STATUS[t.status].en.toLowerCase()}, so this cannot be done.`, `ট্রিপ ${bnDigits(t.id)} এখন: ${STATUS[t.status].bn}। এটা করা যাবে না।`);
      put(u); log(a.t === "cancel" ? "cancelled a trip" : a.t === "ask" ? "asked again" : "left the stand", t.id, a.t === "start" ? "Approved trip" : "Rider's choice", t.status, to, t.riderId, "rider"); if (a.t !== "start") tell("keeper", t.id, `${userName(s, t.riderId)} ${a.t === "cancel" ? "cancelled" : "asked again for"} trip ${t.id}.`, `${userName(s, t.riderId, "bn")} ট্রিপ ${bnDigits(t.id)} ${a.t === "cancel" ? "বাতিল করেছে" : "আবার চেয়েছে"}।`);
      return { s, ok: a.t === "cancel" ? { en: "Cancelled. You can ask for it again.", bn: "বাতিল হয়েছে। চাইলে আবার চাইতে পারো।" } : a.t === "ask" ? { en: "Sent to the keeper again.", bn: "আবার রক্ষকের কাছে গেছে।" } : undefined };
    }
    case "ride": {
      const id = nid("R"), t = a.tripId ? trip(a.tripId) : undefined, run: Run = { ...a.result, id, riderId: t?.riderId ?? s.riderId, tripId: a.tripId, at: now }; s.runs = [run, ...s.runs].slice(0, 200); const won = run.end === "arrived";
      if (t && t.status === "riding") { put({ ...t, status: won ? "delivered" : "failed", runIds: [...t.runIds, id] }); log(won ? "delivered a trip" : "did not arrive", t.id, END[run.end].en, "riding", won ? "delivered" : "failed", t.riderId, "rider"); tell("keeper", t.id, won ? `Trip ${t.id} arrived with ${run.points} points.` : `Trip ${t.id} stopped at ${run.endS} m: ${END[run.end].en}`, won ? `ট্রিপ ${bnDigits(t.id)} পৌঁছেছে, ${bnDigits(run.points)} পয়েন্ট।` : `ট্রিপ ${bnDigits(t.id)} ${bnDigits(run.endS)} মিটারে থেমেছে: ${END[run.end].bn}`); tell("rider", t.id, won ? `You delivered ${t.id}. Your rug is saved.` : `${t.id} did not arrive. You can ride it again.`, won ? `${bnDigits(t.id)} পৌঁছে দিয়েছ। তোমার শতরঞ্জি রাখা আছে।` : `${bnDigits(t.id)} পৌঁছায়নি। আবার চালাতে পারো।`, s.riderId); }
      else log("finished a free ride", id, END[run.end].en, "-", `${run.distance} m, ${run.points} points`, s.riderId, "rider");
      return { s, id };
    }
    case "role": s.role = a.role; return { s };
    case "rider": s.riderId = a.id; s.role = "rider"; return { s };
    case "own": {
      const nm = a.name.trim().slice(0, 24); if (!nm) return err(s0, "Write any name you like. It does not have to be real.", "যেকোনো একটা নাম লেখো। আসল নাম লাগবে না।"); if (a.maxMinutes !== null && (!Number.isFinite(a.maxMinutes) || a.maxMinutes < 1 || a.maxMinutes > 120)) return err(s0, "Minutes must be between 1 and 120.", "মিনিট ১ থেকে ১২০-এর মধ্যে হতে হবে।");
      const id = nid("U"); s.users = [...s.users, { id, name: { en: nm, bn: nm }, role: "rider", skill: a.skill, maxMinutes: a.maxMinutes, own: true, createdAt: now }]; s.prefs = { ...s.prefs, [id]: { ...newPrefs(), help: a.skill === "new" ? true : null, stacking: a.skill === "new" ? "low" : null, maxMinutes: a.maxMinutes } }; s.riderId = id; s.role = "rider"; log("started a new board", id, "Own situation", "-", `${a.skill}, ${a.maxMinutes ?? "any"} min`, id, "rider"); return { s, id, ok: { en: `Welcome, ${nm}. This board is yours and starts empty.`, bn: `এসো, ${nm}। এই বোর্ড তোমার, একদম খালি।` } };
    }
    case "prefs": log("changed what is remembered", s.riderId, "Rider's choice", JSON.stringify(short(s.prefs[s.riderId])), JSON.stringify(short(a.prefs)), s.riderId, "rider"); s.prefs = { ...s.prefs, [s.riderId]: a.prefs }; return { s, ok: { en: "Saved. New trips will use this.", bn: "রাখা হয়েছে। নতুন ট্রিপে কাজে লাগবে।" } };
    case "forget": s.prefs = { ...s.prefs, [s.riderId]: newPrefs() }; log("deleted what was remembered", s.riderId, "Rider's choice", "saved", "empty", s.riderId, "rider"); return { s, ok: { en: "Forgotten. Trips are ranked without past choices.", bn: "ভুলে গেছি। আগের পছন্দ ছাড়াই ট্রিপ সাজানো হবে।" } };
    case "live": s.live = a.on; log(a.on ? "turned the live model on" : "turned the live model off", "settings", "User's choice", String(s0.live), String(a.on)); return { s };
    case "read": s.notices = s.notices.map((n) => (n.to === a.role && (a.role === "keeper" || !n.userId || n.userId === s.riderId) ? { ...n, read: true } : n)); return { s };
    case "draft": { const id = nid("M"); if (!a.text.trim()) return err(s0, "The message is empty.", "বার্তা খালি।"); s.messages = [{ id, tripId: a.tripId, text: a.text, status: "draft", engine: a.engine, at: now }, ...s.messages]; log("drafted a message", a.tripId, a.engine === "live" ? "Live AI model" : "Backup rules", "-", "draft"); return { s, id }; }
    case "msg": { const m = s.messages.find((x) => x.id === a.id); if (!m) return err(s0, "That message is no longer here.", "বার্তাটা আর নেই।"); if (m.status !== "draft") return err(s0, "This message was already handled.", "এই বার্তার কাজ আগেই শেষ।"); if (a.status === "sent" && !a.text.trim()) return err(s0, "Write something before sending.", "পাঠানোর আগে কিছু লেখো।"); s.messages = s.messages.map((x) => (x.id === a.id ? { ...x, status: a.status, text: a.text } : x)); log(a.status === "sent" ? "approved a message" : "threw a message away", m.tripId, "Checked by a person", "draft", a.status); const t = trip(m.tripId); if (a.status === "sent" && t) tell("rider", t.id, `Message about ${t.id}: ${a.text}`, `${bnDigits(t.id)} নিয়ে বার্তা: ${a.text}`, t.riderId); return { s, ok: a.status === "sent" ? { en: "Sent inside this demo. No real message left your browser.", bn: "এই ডেমোর ভেতরে পাঠানো হয়েছে। আসল কোনো বার্তা যায়নি।" } : { en: "Thrown away.", bn: "ফেলে দেওয়া হয়েছে।" } }; }
    case "line": { const l = s.lines.find((x) => x.id === a.id); if (!l) return err(s0, "Not found.", "পাওয়া যায়নি।"); s.lines = s.lines.map((x) => (x.id === a.id ? { ...x, status: a.status } : x)); log("reviewed a village line", l.id, l.text, l.status, a.status, s.keeperId, "keeper"); return { s, ok: a.status === "checked" ? { en: "Villagers may now say this in the ride.", bn: "এখন থেকে রাস্তায় লোকে এটা বলবে।" } : { en: "Villagers will not say this.", bn: "রাস্তায় এটা শোনা যাবে না।" } }; }
    case "wipe": { const id = s.riderId, own = s.users.find((u) => u.id === id); const ids = new Set(s.trips.filter((t) => t.riderId === id).map((t) => t.id)); s.trips = s.trips.filter((t) => t.riderId !== id); s.runs = s.runs.filter((r) => r.riderId !== id); s.messages = s.messages.filter((m) => !ids.has(m.tripId)); s.notices = s.notices.filter((n) => n.userId !== id && !(n.tripId && ids.has(n.tripId))); s.audit = s.audit.filter((x) => x.who !== id && !ids.has(x.target) && x.target !== id); const p = { ...s.prefs }; delete p[id]; s.prefs = p; if (own?.own) { s.users = s.users.filter((u) => u.id !== id); s.riderId = "U-1"; } log("deleted a rider's data", "data", "Asked by the rider", "-", "removed", "system", "system"); return { s, ok: { en: "Deleted for good: trips, rides, messages, preferences and log lines of this rider.", bn: "চিরতরে মুছে গেছে: এই চালকের ট্রিপ, রাইড, বার্তা, পছন্দ আর খাতার লেখা।" } }; }
  }
}
const short = (p?: Prefs) => (p ? { on: p.on, stacking: p.stacking, help: p.help, maxMinutes: p.maxMinutes, goods: p.goods } : {});
export const END: Record<RideResult["end"], Bi> = {
  arrived: { en: "You arrived", bn: "পৌঁছে গেছ" }, left_road: { en: "A wheel went over the edge", bn: "চাকা কিনারা থেকে নেমে গেছে" }, tipped: { en: "The van tipped on a bend", bn: "বাঁকে ভ্যান উল্টে গেছে" }, hit_wall: { en: "The van hit the culvert wall", bn: "ভ্যান কালভার্টের দেয়ালে লেগেছে" }, hit_person: { en: "Too close to someone on the road", bn: "রাস্তার মানুষের বেশি কাছে চলে গেছ" }, hit_animal: { en: "Too close to an animal on the road", bn: "রাস্তার পশুর বেশি কাছে চলে গেছ" }, stopped: { en: "You stopped the ride", bn: "তুমি রাইড থামিয়েছ" },
};
/** What to ask for next, from how the last ride went. Written as a request the planner can read. */
export function nextTrip(r: RideResult): Bi {
  if (r.end === "arrived" || r.end === "stopped") return r.help ? { en: "3 shataranji bundles from the weavers' yard to the haat, without help", bn: "তাঁতিপাড়া থেকে হাটে ৩ গাঁট শতরঞ্জি, সাহায্য ছাড়া" } : { en: "4 potato sacks from the weavers' yard to the haat, without help", bn: "তাঁতিপাড়া থেকে হাটে ৪ বস্তা আলু, সাহায্য ছাড়া" };
  const i = Math.max(0, Math.min(5, Math.floor(r.endS / 250))), a = STOPS[i], b = STOPS[i + 1];
  return { en: `1 shataranji bundle from the ${a.en.toLowerCase()} to the ${b.en.toLowerCase()}. I fell there, so keep it easy.`, bn: `${a.bn} থেকে ${b.bn} পর্যন্ত ১ গাঁট শতরঞ্জি। ওখানে পড়ে গেছি, সহজ রাখো।` };
}
export const adviceFor = (r: RideResult): Bi => r.end === "tipped" ? { en: "Brake before the bend, not in it. A lower load also helps.", bn: "বাঁকের ভেতরে নয়, আগে ব্রেক করো। বোঝা নিচু রাখলেও সুবিধা।" } : r.end === "left_road" ? { en: "Look at the far edge and steer in small touches.", bn: "দূরের কিনারা দেখো, অল্প অল্প করে ঘোরাও।" } : r.end === "hit_wall" ? { en: "Line up with the middle before a culvert.", bn: "কালভার্টের আগে মাঝখানে চলে এসো।" } : r.end === "hit_person" ? { en: "Ring early. People step aside after a moment.", bn: "আগে থেকে ঘণ্টা দাও। একটু পর মানুষ সরে যায়।" } : r.end === "hit_animal" ? { en: "Animals are slow to move. Ring, then slow right down.", bn: "পশু আস্তে সরে। ঘণ্টা দিয়ে একদম আস্তে করো।" } : r.end === "arrived" ? { en: "Try it without the helping hand, or with a heavier load.", bn: "এবার সাহায্য ছাড়া বা ভারী বোঝা নিয়ে চালাও।" } : { en: "The road is still there.", bn: "রাস্তা তো আছেই।" };

/* ---------- risk alerts ---------- */
export interface Alert { id: string; level: "high" | "watch"; tripId: string | null; title: Bi; why: Bi }
export function alerts(s: State): Alert[] {
  const out: Alert[] = [];
  for (const t of s.trips) {
    const o = chosen(t), open = t.status === "requested" || t.status === "approved"; if (!open) continue;
    if (!o) { out.push({ id: "x" + t.id, level: "high", tripId: t.id, title: { en: `${t.id} cannot go as asked`, bn: `${bnDigits(t.id)} যেভাবে চেয়েছে সেভাবে যাবে না` }, why: t.rec.flags[0] ?? { en: "No trip fits.", bn: "কোনো ট্রিপ মেলে না।" } }); continue; }
    if (o.safeKmh < 14) out.push({ id: "t" + t.id, level: "high", tripId: t.id, title: { en: `${t.id} can tip at ${o.safeKmh} km/h`, bn: `${bnDigits(t.id)} ${bnDigits(o.safeKmh)} কিমি/ঘণ্টায় উল্টাতে পারে` }, why: { en: `${goodsText(o.load, "en")} stacked ${o.load.stacking}, on a ${o.tightR} m bend. The van can reach 15 km/h.`, bn: `${goodsText(o.load, "bn")} ${o.load.stacking === "high" ? "উঁচু" : "নিচু"} করে, ${bnDigits(o.tightR)} মিটারের বাঁকে। ভ্যান ১৫ কিমি/ঘণ্টা পর্যন্ত যায়।` } });
    const twin = s.trips.find((x) => x.id < t.id && x.slot === t.slot && (x.status === "requested" || x.status === "approved")); if (twin) out.push({ id: "s" + t.id, level: "watch", tripId: t.id, title: { en: `${t.id} and ${twin.id} leave together at ${t.slot}`, bn: `${bnDigits(t.id)} আর ${bnDigits(twin.id)} একসঙ্গে ${bnDigits(t.slot)}-এ বের হবে` }, why: { en: "Two vans cannot pass on the bamboo bridge.", bn: "বাঁশের সাঁকোতে দুই ভ্যান পাশাপাশি যেতে পারে না।" } });
  }
  const bad = s.runs.filter((r) => !["arrived", "stopped"].includes(r.end)), by = new Map<number, number>(); bad.forEach((r) => by.set(Math.floor(r.endS / 250), (by.get(Math.floor(r.endS / 250)) ?? 0) + 1));
  for (const [k, n] of by) if (n >= 3) out.push({ id: "b" + k, level: "watch", tripId: null, title: { en: `${n} rides ended between ${k * 250} and ${k * 250 + 250} m`, bn: `${bnDigits(k * 250)} থেকে ${bnDigits(k * 250 + 250)} মিটারে ${bnDigits(n)}টি রাইড শেষ হয়েছে` }, why: { en: "More rides end here than anywhere else. Suggest low loads on this part.", bn: "অন্য জায়গার চেয়ে এখানে বেশি রাইড শেষ হয়। এই অংশে নিচু বোঝা ভালো।" } });
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "high" ? -1 : 1));
}
export function draftMessage(s: State, t: Trip, lang: "en" | "bn"): string {
  const o = chosen(t); const n = userName(s, t.riderId, lang); if (!o) return lang === "bn" ? `${n}, এই ট্রিপ এভাবে যাবে না। ${t.rec.flags[0]?.bn ?? ""}` : `${n}, this trip cannot go as asked. ${t.rec.flags[0]?.en ?? ""}`;
  return lang === "bn" ? `${n}, ${bnDigits(t.slot)}-এ ${stopName(o.from).bn} থেকে বের হবে। সঙ্গে ${goodsText(o.load, "bn")}। তীক্ষ্ণ বাঁকে ${bnDigits(Math.floor(o.safeKmh * 0.85))} কিমি/ঘণ্টার নিচে থেকো। সাবধানে যেও।` : `${n}, leave ${stopName(o.from).en} at ${t.slot} with ${goodsText(o.load, "en").toLowerCase()}. Stay under ${Math.floor(o.safeKmh * 0.85)} km/h on the sharp bends. Ride safe.`;
}

/* ---------- seed ---------- */
export function seed(now = Date.now()): State {
  const at = (h: number) => new Date(now - h * 3600e3).toISOString(); const U = (id: string, en: string, bn: string, skill: "new" | "sure", role: Role = "rider") => ({ id, name: { en, bn }, role, skill, maxMinutes: null, createdAt: at(400) });
  const users = [U("U-1", "Moyna", "ময়না", "new"), U("U-2", "Kalam", "কালাম", "sure"), U("U-3", "Jorina", "জরিনা", "new"), U("U-4", "Habib", "হাবিব", "sure"), U("U-5", "Shefali", "শেফালী", "sure"), U("K-1", "Keeper Nuru", "রক্ষক নুরু", "sure", "keeper")];
  const s: State = { v: 1, seq: 200, role: "rider", riderId: "U-1", keeperId: "K-1", live: true, users, trips: [], runs: [], notices: [], audit: [], messages: [], prefs: { "U-1": { ...newPrefs(), stacking: "low" }, "U-2": newPrefs() }, lines: [
    { id: "L-1", text: "হামার গ্রামোত আইসেন।", meaning: "Come to our village.", status: "waiting" }, { id: "L-2", text: "আস্তে যান বাহে!", meaning: "Go slowly, friend!", status: "waiting" }, { id: "L-3", text: "কোটে যাইমেন?", meaning: "Where will you go?", status: "waiting" }, { id: "L-4", text: "সাবধানে যান।", meaning: "Go carefully. (Standard Bangla)", status: "checked" }, { id: "L-5", text: "ঘণ্টা দেন, গরু আছে!", meaning: "Ring the bell, there is a cow! (Standard Bangla)", status: "checked" },
  ] };
  const T: [string, string, TripStatus, number, string, Partial<Load>?][] = [
    ["U-3", "Two potato sacks from the tube well to the tea stall, I am new so please keep it easy", "requested", 0.3, "10:00"], ["U-4", "4 potato sacks to the haat, fast, no help needed", "requested", 0.6, "10:30", { stacking: "high" }], ["U-2", "শতরঞ্জির ৩টা গাঁট হাটে নিতে হবে, হাতে ৮ মিনিট", "requested", 0.9, "11:00"], ["U-5", "Take my grandmother and 2 bundles to the school", "requested", 1.2, "11:30"], ["U-2", "Potatoes from the haat to the river bank", "requested", 1.6, "12:00"],
    ["U-1", "2 shataranji bundles to the river bank, first time riding", "approved", 2, "09:00"], ["U-5", "3 rugs from the school to the haat", "approved", 2.4, "09:30"], ["U-4", "Empty van, whole road, no help", "approved", 3, "08:30"],
    ["U-1", "One potato sack to the tube well, slow and easy", "delivered", 5, "07:30"], ["U-2", "2 sacks from the river bank to the bamboo grove", "delivered", 6, "08:00"], ["U-3", "শতরঞ্জি ১টা, টিউবওয়েল পর্যন্ত, আমি নতুন", "delivered", 7, "07:00"], ["U-5", "4 bundles to the tea stall", "delivered", 9, "08:30"], ["U-4", "Three potato sacks to the haat, no help", "delivered", 26, "07:30"], ["U-2", "Empty ride to the school in 6 minutes", "delivered", 28, "09:00"], ["U-5", "2 rugs from the tea stall to the haat", "delivered", 30, "10:00"], ["U-1", "2 potato sacks to the river bank, careful", "delivered", 31, "08:00"],
    ["U-4", "4 sacks to the haat, quick, no help", "failed", 8, "09:00", { stacking: "high" }], ["U-2", "3 sacks from the school to the haat, hurry", "failed", 27, "11:00"], ["U-3", "Two bundles whole road, no help", "failed", 33, "09:30"],
    ["U-4", "6 potato sacks in one go to the haat", "rejected", 10, "10:00"], ["U-5", "Take tobacco to the market", "rejected", 34, "12:30"], ["U-3", "4 potato sacks, first time, to the haat", "rejected", 36, "11:30"],
    ["U-1", "2 rugs to the school", "cancelled", 35, "13:00"], ["U-2", "Potatoes to the tea stall in 3 minutes", "cancelled", 50, "12:00"], ["U-5", "1 bundle from the river bank to the school", "cancelled", 52, "14:00"], ["U-3", "One rug to the tube well", "requested", 1.9, "12:30"],
  ];
  const seg = (n: number, bad: number, end: number): RideResult["segments"] => Array.from({ length: n }, (_, i) => ({ clean: i !== bad, gaveWay: (i * 7 + n) % 3, goods: i === n - 1 && end ? 1 : 0, reached: i < n - 1 || !!end }));
  T.forEach(([rid, text, status, h, slot, over], i) => {
    const id = `T-${101 + i}`, rec = recommend(listen(text), s.prefs[rid] ?? null); let pick = rec.options[0];
    if (over && pick) { const n = scoreOption({ from: pick.from, to: pick.to, load: { ...pick.load, ...over }, help: false, trips: 1 }, rec.fields, null, findRecords(rec.fields)); rec.options = [...rec.options.filter((o) => o.id !== n.id).slice(0, 2), n]; pick = n; }
    const t: Trip = { id, riderId: rid, text, rec, chosen: pick?.id ?? "", status, slot, approvals: [], runIds: [], createdAt: at(h + 0.4), updatedAt: at(h) }; const ok = !["requested", "rejected", "cancelled"].includes(status);
    s.audit.push({ id: `A-${i * 3 + 1}`, at: at(h + 0.4), who: rid, role: "rider", action: "sent a trip", target: id, why: text, before: "-", after: `requested: ${brief(pick)}` });
    if (ok || status === "rejected") { const why = ok ? "Load and time look fine" : i === 20 ? "The van does not carry tobacco" : i === 19 ? "Four pieces at most. Please split it" : "Too heavy for a first ride. Try two sacks"; t.approvals.push({ by: "K-1", at: at(h + 0.2), decision: ok ? "approved" : "rejected", why }); s.audit.push({ id: `A-${i * 3 + 2}`, at: at(h + 0.2), who: "K-1", role: "keeper", action: ok ? "approved a trip" : "turned a trip down", target: id, why, before: "requested", after: ok ? "approved" : "rejected" }); }
    if ((status === "delivered" || status === "failed") && pick) { const won = status === "delivered", n = pick.to - pick.from, bad = i % 3 === 0 ? -1 : i % n, segs = seg(n, bad, won ? 1 : 0), gave = segs.reduce((a, x) => a + x.gaveWay, 0), cl = segs.filter((x) => x.clean && x.reached).length, stops = won ? n : n - 1, dist = won ? n * 250 : n * 250 - 110 - (i % 4) * 20, rid2 = `R-${101 + i}`; s.runs.push({ id: rid2, riderId: rid, tripId: id, at: at(h), distance: dist, endS: pick.from * 250 + dist, seconds: Math.round(pick.seconds * (won ? 1.1 : 0.8)), points: Math.floor(dist / 10) + stops * 50 + cl * 25 + gave * 15 + (won ? 60 : 0), end: won ? "arrived" : i % 2 ? "tipped" : "left_road", stops, delivered: won ? 1 : 0, gaveWay: gave, cleanStops: cl, segments: segs, help: pick.help, from: pick.from, to: pick.to }); t.runIds = [rid2]; s.audit.push({ id: `A-${i * 3 + 3}`, at: at(h), who: rid, role: "rider", action: won ? "delivered a trip" : "did not arrive", target: id, why: won ? "You arrived" : i % 2 ? "The van tipped on a bend" : "A wheel went over the edge", before: "riding", after: status }); }
    s.trips.push(t);
  });
  s.audit.sort((a, b) => b.at.localeCompare(a.at)); s.runs.sort((a, b) => b.at.localeCompare(a.at));
  s.notices = [{ id: "N-1", to: "rider", userId: "U-1", tripId: "T-106", en: "Trip T-106 is approved. The van is ready.", bn: "ট্রিপ T-১০৬ অনুমোদন হয়েছে। ভ্যান তৈরি।", at: at(2), read: false }, { id: "N-2", to: "keeper", tripId: "T-101", en: "Jorina sent trip T-101. Please check it.", bn: "জরিনা ট্রিপ T-১০১ পাঠিয়েছে। দেখে দাও।", at: at(0.7), read: false }, { id: "N-3", to: "keeper", tripId: "T-102", en: "Habib sent trip T-102. Please check it.", bn: "হাবিব ট্রিপ T-১০২ পাঠিয়েছে। দেখে দাও।", at: at(1), read: false }];
  s.messages = [{ id: "M-1", tripId: "T-107", text: draftMessage(s, s.trips[6], "en"), status: "draft", engine: "rules", at: at(1) }];
  return s;
}
/** Accept only a store that has the right shape. Anything else is replaced by the demo data. */
export function readStore(raw: string | null): { s: State; broken: boolean } {
  if (!raw) return { s: seed(), broken: false };
  try { const x = JSON.parse(raw) as State; const lists = ["users", "trips", "runs", "notices", "audit", "messages", "lines"] as const;
    if (x?.v !== 1 || lists.some((k) => !Array.isArray(x[k])) || typeof x.prefs !== "object" || !x.prefs || !x.users.some((u) => u?.id === x.riderId && u?.name?.en) || x.trips.some((t) => !t?.id || !t.rec || !Array.isArray(t.rec.options) || !(t.status in NEXT) || !Array.isArray(t.approvals)) || x.runs.some((r) => !Array.isArray(r?.segments))) throw 0; return { s: x, broken: false }; } catch { return { s: seed(), broken: true }; }
}
export const exportRider = (s: State) => { const id = s.riderId, trips = s.trips.filter((t) => t.riderId === id), ids = new Set(trips.map((t) => t.id)); return { exportedAt: new Date().toISOString(), user: s.users.find((u) => u.id === id), trips, runs: s.runs.filter((r) => r.riderId === id), preferences: s.prefs[id] ?? null, messages: s.messages.filter((m) => ids.has(m.tripId)), notices: s.notices.filter((n) => n.userId === id), log: s.audit.filter((a) => a.who === id || ids.has(a.target)) }; };
export const csv = (rows: (string | number)[][]) => rows.map((r) => r.map((c) => { let v = String(c ?? ""); if (/^[=+\-@\t]/.test(v) && Number.isNaN(Number(v))) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(",")).join("\r\n");
