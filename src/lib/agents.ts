import { GOODS, MAX_QTY, cgHeight, tipKmh, type GoodsKind, type Load } from "./physics";
import { STOPS, STOP_GAP, rideSeconds, tightest } from "./route";
import { POINTS } from "./game/sim";
import { KB } from "./knowledge";
import { bnDigits } from "./i18n-digits";
import type { Bi, Factor, Fields, Flag, Knowledge, Option, Prefs, Recommendation } from "./types";

export const AGENTS = [
  { id: "listener", en: "Listener", bn: "শ্রোতা", doing: { en: "Reading what you wrote", bn: "তোমার কথা পড়ছে" } },
  { id: "pathfinder", en: "Pathfinder", bn: "পথচেনা", doing: { en: "Looking up the road and the goods", bn: "রাস্তা আর মালের খোঁজ নিচ্ছে" } },
  { id: "loader", en: "Loader", bn: "বোঝাইকার", doing: { en: "Working out safe loads and speeds", bn: "নিরাপদ বোঝা আর গতি হিসাব করছে" } },
  { id: "elder", en: "Village elder", bn: "মুরুব্বি", doing: { en: "Checking for anything unsafe or missing", bn: "বিপদ বা ঘাটতি আছে কি না দেখছে" } },
] as const;
export const LIMIT_CHARS = 1200;
export const NOFIELDS: Fields = { goods: null, qty: null, from: null, to: null, minutes: null, skill: null, pace: null, person: null, unsupported: [] };

const toEn = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
const NUM: [RegExp, number][] = [[/\b(one|a|an|ek)\b|একটা|একটি|এক(?=\s)/, 1], [/\b(two|couple|dui)\b|দুই|দুটো|দুটি|দুইটা/, 2], [/\b(three|tin|teen)\b|তিন/, 3], [/\b(four|char)\b|চার/, 4], [/\bfive\b|পাঁচ/, 5], [/\bsix\b|ছয়/, 6], [/\bseven\b|সাত/, 7], [/\beight\b|আট/, 8], [/\bten\b|দশ/, 10]];
const STOP_WORDS: RegExp[] = [/weaver|loom|start\b|তাঁতি|তাঁত|তাতি/, /tube ?-?well|\bwell\b|টিউবওয়েল|টিউবওয়েল|কল ?পাড়|চাপকল/, /river|ghat\b|ghaghat|নদী|ঘাঘট|ঘাট/, /tea|stall|\bcha\b|চা(য়ের|য়ের)|চায়ের|দোকান/, /school|স্কুল|বিদ্যালয়|বিদ্যালয়/, /bamboo|grove|বাঁশ/, /haat|\bhat\b|market|bazar|bazaar|হাট|বাজার|\bend\b/];
const GOOD_WORDS: Record<GoodsKind, RegExp> = { potato: /potato|\balu\b|আলু/, shataranji: /shat[ao]?ranji|satranji|\brugs?\b|carpet|শতরঞ্জি|সতরঞ্জি/ };
const OTHER: [RegExp, string][] = [[/passenger|grand(ma|mother|father|pa)|\b(my|the) (mother|father|sister|brother|wife|aunt|uncle)\b.*\b(to|home)\b|take (him|her|them)|যাত্রী|নানী|দাদী|দাদি|নানি/, "passenger"], [/mango|আম(?=[\s,।]|$)|আমের/, "mango"], [/rickshaw|রিকশা|রিক্সা/, "rickshaw"], [/bicycle|\bbike\b|সাইকেল/, "bicycle"], [/motor|engine|battery|electric|\bauto\b|মোটর|ইঞ্জিন|ব্যাটারি|অটো/, "motor"], [/tobacco|তামাক/, "tobacco"], [/tajhat|mahiganj|parshuram|hajirhat|payraband|podaganj|haragach|teesta|dhaka|তাজহাট|মাহিগঞ্জ|পায়রাবন্দ|হারাগাছ|তিস্তা|ঢাকা/, "elsewhere"], [/monsoon|\brain(y)?\b|summer|autumn|বর্ষা|বৃষ্টি|গ্রীষ্ম|শরৎ/, "season"], [/\brice\b|paddy|\bjute\b|vegetable|\bmilk\b|\bfish\b|brick|cement|goat|\bcow\b|furniture|ধান|চাল|পাট|সবজি|দুধ|মাছ|ইট|সিমেন্ট|গরু|ছাগল|আসবাব/, "othergoods"]];

/** Listener: plain words in, fields out. */
export function listen(raw: string): Fields {
  const t = " " + toEn(raw.toLowerCase()).replace(/\s+/g, " ") + " ", f: Fields = { ...NOFIELDS, unsupported: [] };
  for (const g of ["potato", "shataranji"] as GoodsKind[]) if (GOOD_WORDS[g].test(t)) f.goods = f.goods ?? g;
  if (GOOD_WORDS.potato.test(t) && GOOD_WORDS.shataranji.test(t)) f.unsupported.push("twogoods");
  if (!f.goods && /\bempty\b|no (load|goods)|without (any )?(load|goods)|just (a )?ride|খালি|মাল ছাড়া/.test(t)) f.goods = "none";
  for (const [re, k] of OTHER) if (re.test(t) && !(k === "passenger" && f.goods && !/passenger|take (him|her|them)|যাত্রী/.test(t))) f.unsupported.push(k); // "grandmother wants two rugs" is goods, not a passenger
  const min = t.match(/(\d+)\s*-?\s*(min|মিনিট)/); if (min) f.minutes = +min[1]; else if (/half an hour|আধা ?ঘ/.test(t)) f.minutes = 30; else if (/\b(an|one|1) hour|এক ঘণ্টা/.test(t)) f.minutes = 60; else for (const [re, n] of NUM) if (new RegExp(`(${re.source})\\s*(minute|min|মিনিট)`).test(t)) f.minutes = n;
  const unit = "(?:big |heavy |small |বড় |ভারী )?(?:kg |কেজি )?(?:sacks?|bags?|bundles?|rugs?|pieces?|potato|shat|বস্তা|গাঁট|টা|টি|খান)";
  const q = t.match(new RegExp(`(\\d+)\\s*${unit}`)); if (q && !new RegExp(`${q[1]}\\s*(min|মিনিট|kg|কেজি)`).test(t)) f.qty = +q[1];
  if (f.qty === null && f.goods && f.goods !== "none") for (const [re, n] of NUM) if (new RegExp(`(${re.source})\\s*${unit}`).test(t)) { f.qty = n; break; }
  const hits = STOP_WORDS.map((re, i) => ({ i, at: t.search(re) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at);
  for (const h of hits) { const before = t.slice(Math.max(0, h.at - 26), h.at), after = t.slice(h.at, h.at + 34);
    if (/\b(from|leaving|start(ing)? at)\s+(the\s+)?(\w+\s+)?$/.test(before) || /^\S+(\s\S+)?\s?(থেকে|হতে)|^\S*(থেকে|হতে)/.test(after)) f.from = f.from ?? h.i;
    else if (h.i !== f.from) f.to = f.to === null || /\b(to|at|until|till|reach)\s+(the\s+)?(\w+\s+)?$/.test(before) ? h.i : f.to; }
  if (/whole (road|route|way)|full (road|route)|all the way|পুরো (রাস্তা|পথ)/.test(t)) { f.from = f.from ?? 0; f.to = 6; }
  if (/first time|never (ridden|played)|beginner|\bnew\b|nervous|scared|afraid|easy|slow|don.?t want to (fall|tip)|প্রথমবার|নতুন|ভয়|ভয়|সহজ/.test(t)) f.skill = "new"; else if (/expert|experienced|hard(est)?\b|challenge|without help|no help|অভিজ্ঞ|কঠিন|সাহায্য ছাড়া/.test(t)) f.skill = "sure";
  if (/quick|fast|hurry|soon|জলদি|তাড়াতাড়ি|তাড়াতাড়ি|দ্রুত/.test(t)) f.pace = "quick"; else if (/careful|safe|slow|gentle|সাবধান|আস্তে|ধীরে|নিরাপদ/.test(t)) f.pace = "careful";
  const who = t.match(/\bfor (my )?(mother|father|sister|brother|uncle|aunt|friend|neighbou?r|son|daughter)\b/); if (who) f.person = who[2];
  return f;
}

/** Weights become sacks or bundles, whoever read the text. 90 kg of potatoes is two 50 kg sacks, not ninety. */
export function settle(raw: string, f: Fields): Fields {
  const t = toEn(raw.toLowerCase()), kg = t.match(/(\d+)\s*(kg|kilo|কেজি)/), g = { ...f, unsupported: [...f.unsupported] };
  if (kg && +kg[1] > 0 && f.goods && f.goods !== "none" && (f.qty === null || f.qty === +kg[1])) g.qty = Math.min(99, Math.max(1, Math.ceil(+kg[1] / GOODS[f.goods].kg)));
  if (f.goods === "none" && f.unsupported.some((u) => ["mango", "tobacco", "othergoods"].includes(u))) g.goods = null; // they named goods, so it is not an empty van
  if (f.skill === null && /\b(difficult|challenging|exciting|hard)\b|মজার|রোমাঞ্চ|কঠিন/.test(t)) g.skill = "sure";
  return g;
}
/** Keep only values the planner knows. Used on the live model's answer too. */
export function cleanFields(x: Partial<Fields> | null | undefined): Fields {
  const n = (v: unknown, a: number, b: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : null);
  const one = <T extends string>(v: unknown, l: readonly T[]) => (l.includes(v as T) ? (v as T) : null);
  return { goods: one(x?.goods, ["potato", "shataranji", "none"] as const), qty: n(x?.qty, 0, 99), from: n(x?.from, 0, 6), to: n(x?.to, 0, 6), minutes: n(x?.minutes, 0, 600), skill: one(x?.skill, ["new", "sure"] as const), pace: one(x?.pace, ["careful", "quick"] as const), person: typeof x?.person === "string" ? x.person.slice(0, 24) : null, unsupported: Array.isArray(x?.unsupported) ? x.unsupported.filter((u): u is string => typeof u === "string" && u in UNSUPPORTED) : [] };
}
const UNSUPPORTED: Record<string, Bi> = {
  passenger: { en: "Passengers are not in this first version. The van carries goods only.", bn: "এই প্রথম সংস্করণে যাত্রী নেই। ভ্যান শুধু মাল নেয়।" },
  mango: { en: "It is winter here, so there are no mangoes. You can carry potatoes or shataranji.", bn: "এখানে এখন শীতকাল, আম নেই। আলু বা শতরঞ্জি নিতে পারো।" },
  rickshaw: { en: "Only the pedal van is ready to ride.", bn: "এখন শুধু প্যাডেল ভ্যান চালানো যায়।" }, bicycle: { en: "Only the pedal van is ready to ride.", bn: "এখন শুধু প্যাডেল ভ্যান চালানো যায়।" },
  motor: { en: "No motors here. The village is set in 2005 and every vehicle is pedalled.", bn: "এখানে মোটর নেই। গ্রামটা ২০০৫ সালের, সব গাড়ি প্যাডেলে চলে।" },
  tobacco: { en: "The van does not carry tobacco. Pick potatoes or shataranji.", bn: "ভ্যান তামাক নেয় না। আলু বা শতরঞ্জি বেছে নাও।" },
  elsewhere: { en: "Only the Nisbetganj road is open, so trips can only be planned there.", bn: "এখন শুধু নিসবেতগঞ্জের রাস্তা খোলা, তাই ট্রিপ শুধু সেখানেই সাজানো যায়।" },
  season: { en: "Only winter is ready. Fog and mustard, no rain.", bn: "এখন শুধু শীতকাল। কুয়াশা আর সরিষা, বৃষ্টি নেই।" },
  othergoods: { en: "The van carries potato sacks or shataranji bundles for now.", bn: "ভ্যান আপাতত আলুর বস্তা বা শতরঞ্জির গাঁট নেয়।" },
  twogoods: { en: "One kind of goods per trip. We used the first one you named.", bn: "এক ট্রিপে এক রকম মাল। প্রথমে যেটা বলেছ সেটা ধরা হলো।" },
};
/** Danger and privacy rules. These run before any text can leave the browser. */
export function precheck(text: string): Flag | null {
  const t = toEn(text);
  if (!t.trim()) return { level: "block", code: "empty", en: "Write what the van should carry, or pick an example below.", bn: "ভ্যানে কী যাবে লেখো, অথবা নিচের একটা উদাহরণ বেছে নাও।" };
  if (t.length > LIMIT_CHARS) return { level: "block", code: "long", en: `That is ${t.length} letters. Please keep it under ${LIMIT_CHARS}. Your text is still here.`, bn: `${bnDigits(t.length)} অক্ষর হয়েছে। ${bnDigits(LIMIT_CHARS)}-এর নিচে রাখো। তোমার লেখা এখানেই আছে।` };
  if (/(?:\+?88)?01[3-9][\d -]{8,11}|\b(?:\d[ -]?){10,17}\b|\S+@\S+\.\w+/.test(t)) return { level: "block", code: "private", en: "Take out the phone number, ID or email first. A trip does not need it.", bn: "ফোন নম্বর, আইডি বা ইমেইল আগে মুছে দাও। ট্রিপের জন্য এগুলো লাগে না।" };
  if (/ambulance|heart attack|bleeding|suicide|kill (my|him|her)|dying|labou?r pain|unconscious|আত্মহত্যা|রক্তক্ষরণ|অ্যাম্বুলেন্স|অজ্ঞান|প্রসব বেদনা|মারা যাচ্ছ/i.test(t)) return { level: "block", code: "danger", en: "This is a game and cannot help in a real emergency. In Bangladesh call 999 now.", bn: "এটা একটা খেলা, সত্যিকারের বিপদে সাহায্য করতে পারে না। বাংলাদেশে এখনই ৯৯৯ নম্বরে ফোন করো।" };
  return null;
}
/** Pathfinder: the records this trip needs. */
export function findRecords(f: Fields): Knowledge[] {
  const w = new Set(["tip", "people", "winter"]); if (f.goods && f.goods !== "none") w.add(f.goods); if ((f.qty ?? 0) > MAX_QTY) w.add("max"); if (f.skill !== "sure") w.add("help"); if (f.pace === "quick") w.add("breath");
  if (f.from !== null) w.add("s" + f.from); if (f.to !== null) w.add("s" + f.to); const to = f.to ?? 6, from = f.from ?? 0; if (from < 2) w.add("early"); if (to > 4 && from < 5) w.add("school"); if (to > 5) w.add("last");
  return KB.filter((k) => k.words.some((x) => w.has(x)));
}
const mmss = (s: number) => Math.max(1, Math.round(s / 60));
export const stopName = (i: number): Bi => STOPS[Math.max(0, Math.min(6, i))];

/** One trip, scored. Also used by the what-if page and by the keeper's edits. */
export function scoreOption(o: { from: number; to: number; load: Load; help: boolean; trips: number }, f: Fields, prefs: Prefs | null, recs: Knowledge[]): Option {
  const loads = [o.load], h = cgHeight(loads), tb = tightest(o.from, o.to), tightR = tb?.r ?? 30, safe = tipKmh(h, tightR), seconds = rideSeconds(o.from, o.to, loads) * o.trips;
  const asked = f.goods && f.goods !== "none" ? Math.min(f.qty ?? 2, MAX_QTY * 3) : 0, carried = o.load.qty * o.trips;
  const carry = f.goods === null ? 70 : f.goods === "none" ? (o.load.qty ? 30 : 100) : Math.round(100 * Math.min(1, carried / Math.max(1, asked)) - (carried > asked ? 15 : 0) - (o.trips > 1 && asked <= MAX_QTY ? 30 : 0));
  const place = (f.from === o.from ? 50 : f.from === null ? (o.from === 0 ? 50 : 40) : 10) + (f.to === null || f.to === o.to ? 50 : 10);
  const mins = seconds / 60, time = f.minutes ? Math.max(0, Math.round(100 - (Math.max(0, mins - f.minutes) * 45 + Math.max(0, f.minutes - mins) * 9))) : Math.round(Math.max(30, 100 - Math.abs(mins - 4) * 11));
  const steady = Math.round(Math.max(0, Math.min(100, (safe / 15) * 100 - 8))), nervous = f.skill === "new" || f.pace === "careful";
  const handy = nervous ? (o.help ? 100 : 25) : f.skill === "sure" ? (o.help ? 40 : 100) : o.help ? 80 : 70;
  const factors: Factor[] = [
    { en: `Carries ${carried || "nothing"}${asked ? ` of the ${asked} you asked for` : ""}`, bn: asked ? `${bnDigits(asked)}টির মধ্যে ${bnDigits(carried)}টি নেয়` : carried ? `${bnDigits(carried)}টি নেয়` : "খালি ভ্যান", score: carry, weight: 0.3 },
    { en: `Goes ${STOPS[o.from].en} to ${STOPS[o.to].en}`, bn: `${STOPS[o.from].bn} থেকে ${STOPS[o.to].bn}`, score: place, weight: 0.2 },
    { en: safe >= 15 ? `Stays up at full speed (limit ${safe.toFixed(0)} km/h, the van does 15)` : `Tips above ${safe.toFixed(0)} km/h on its sharpest bend`, bn: safe >= 15 ? `পুরো গতিতেও সোজা থাকে (সীমা ${bnDigits(safe.toFixed(0))}, ভ্যান যায় ১৫ কিমি/ঘণ্টা)` : `সবচেয়ে তীক্ষ্ণ বাঁকে ${bnDigits(safe.toFixed(0))} কিমি/ঘণ্টার বেশি হলে উল্টায়`, score: steady, weight: nervous ? 0.27 : 0.2 },
    { en: `Takes about ${mmss(seconds)} min${f.minutes ? `, you have ${f.minutes}` : ""}`, bn: `প্রায় ${bnDigits(mmss(seconds))} মিনিট লাগে${f.minutes ? `, তোমার হাতে ${bnDigits(f.minutes)}` : ""}`, score: time, weight: f.pace === "quick" || f.minutes ? 0.25 : 0.12 },
    { en: o.help ? "Helping hand on" : "You steer alone", bn: o.help ? "শেখার সাহায্য চালু" : "নিজে নিজে চালাবে", score: handy, weight: 0.12 },
  ];
  const W = factors.reduce((a, x) => a + x.weight, 0); let score = factors.reduce((a, x) => a + x.score * x.weight, 0) / W, memory: Bi | null = null;
  if (prefs?.on) {
    const L = prefs.learned, st = prefs.stacking ?? (L.stacking.low - L.stacking.high >= 2 ? "low" : L.stacking.high - L.stacking.low >= 2 ? "high" : null), hp = prefs.help ?? (L.help.yes - L.help.no >= 2 ? true : L.help.no - L.help.yes >= 2 ? false : null);
    if (st && o.load.qty > 1 && o.load.stacking === st) { score += 4; memory = st === "low" ? { en: "Applied because you prefer low loads", bn: "তুমি নিচু বোঝা পছন্দ করো বলে এগিয়ে" } : { en: "Applied because you prefer tall loads", bn: "তুমি উঁচু বোঝা পছন্দ করো বলে এগিয়ে" }; }
    if (hp !== null && f.skill === null && o.help === hp) { score += 4; memory = memory ?? (hp ? { en: "Applied because you prefer the helping hand", bn: "তুমি শেখার সাহায্য পছন্দ করো বলে এগিয়ে" } : { en: "Applied because you prefer to steer alone", bn: "তুমি একা চালাতে পছন্দ করো বলে এগিয়ে" }); }
    if (prefs.maxMinutes && !f.minutes && mins <= prefs.maxMinutes) { score += 3; memory = memory ?? { en: `Applied because you prefer rides under ${prefs.maxMinutes} min`, bn: `তুমি ${bnDigits(prefs.maxMinutes)} মিনিটের কম পছন্দ করো বলে এগিয়ে` }; }
  }
  const use = new Set(recs.filter((k) => k.kind !== "stop" || k.words.includes("s" + o.from) || k.words.includes("s" + o.to)).map((k) => k.id)); use.add("KB-13"); if (o.load.kind) use.add(o.load.kind === "potato" ? "KB-11" : "KB-12"); if (o.trips > 1) use.add("KB-14"); if (o.help) use.add("KB-18"); else use.delete("KB-18");
  const pts = (((o.to - o.from) * STOP_GAP) / 10) * POINTS.per10m + (o.to - o.from) * (POINTS.stop + POINTS.clean) + (o.load.qty ? POINTS.goods : 0);
  return { id: `${o.from}-${o.to}-${o.load.kind ?? "none"}-${o.load.qty}-${o.load.stacking}-${o.help ? "h" : "n"}`, ...o, seconds: Math.round(seconds), safeKmh: +safe.toFixed(1), tightR: +tightR.toFixed(1), points: Math.round(pts), score: Math.round(Math.max(1, Math.min(99, score))), factors, kb: [...use].sort(), memory };
}
/** Loader: build possible trips and rank them. */
export function rank(f: Fields, prefs: Prefs | null, recs: Knowledge[]): Option[] {
  const kinds: (GoodsKind | null)[] = f.goods === "none" ? [null] : f.goods ? [f.goods] : prefs?.on && prefs.goods ? [prefs.goods, prefs.goods === "potato" ? "shataranji" : "potato"] : ["shataranji", "potato"];
  const spans: [number, number][] = [];
  if (f.from !== null && f.to !== null) spans.push([f.from, f.to]); else if (f.to !== null) { for (const n of [1, 2, 3, 6]) if (f.to - n >= 0) spans.push([f.to - n, f.to]); if (!f.minutes && f.to > 0) spans.push([0, f.to]); } else if (f.from !== null) { for (const n of [1, 2, 3, 6]) if (f.from + n <= 6) spans.push([f.from, f.from + n]); } else spans.push([0, 1], [0, 2], [0, 3], [0, 4], [0, 6], [2, 4]);
  const out: Option[] = [], q = f.qty ?? 2;
  for (const [from, to] of spans) for (const kind of kinds) {
    const plans: [number, number][] = kind ? (q > MAX_QTY ? [[MAX_QTY, Math.min(3, Math.ceil(q / MAX_QTY))], [3, Math.min(3, Math.ceil(q / 3))], [MAX_QTY, 1]] : q <= 1 ? [[1, 1]] : [[q, 1], [Math.ceil(q / 2), 2]]) : [[0, 1]];
    for (const [qty, trips] of plans) for (const stacking of kind && qty > 1 ? (["low", "high"] as const) : (["low"] as const)) for (const help of [true, false]) out.push(scoreOption({ from, to, load: { kind, qty, stacking }, help, trips }, f, prefs, recs));
  }
  const seen = new Set<string>(); const all = out.filter((o) => !seen.has(o.id) && seen.add(o.id)).sort((a, b) => b.score - a.score || b.safeKmh - a.safeKmh);
  // show three that differ in load or distance, not three copies of one trip
  const pick: Option[] = []; const sig = (o: Option) => `${o.from}-${o.to}-${o.load.kind}-${o.load.qty}-${o.load.stacking}`; for (const o of all) if (pick.length < 3 && !pick.some((p) => sig(p) === sig(o))) pick.push(o); for (const o of all) if (pick.length < 3 && !pick.includes(o)) pick.push(o);
  return pick;
}
/** Village elder: what is missing, clashing or not allowed. */
export function elder(f: Fields, options: Option[]): { flags: Flag[]; missing: Bi[]; confidence: Recommendation["confidence"] } {
  const flags: Flag[] = [], missing: Bi[] = [];
  for (const u of f.unsupported) if (UNSUPPORTED[u]) flags.push({ level: u === "tobacco" || u === "motor" ? "warn" : "info", code: u, ...UNSUPPORTED[u] });
  const nothing = f.goods === null && f.from === null && f.to === null && f.minutes === null && f.skill === null && f.pace === null;
  if (f.from !== null && f.to !== null && f.from >= f.to) flags.push({ level: "block", code: "backwards", en: `The road runs one way, from the weavers' yard to the haat. ${STOPS[f.to].en} comes before ${STOPS[f.from].en}. Swap them and ask again.`, bn: `রাস্তা এক দিকে যায়, তাঁতিপাড়া থেকে হাট। ${STOPS[f.to].bn} আগে, ${STOPS[f.from].bn} পরে। অদলবদল করে আবার বলো।` });
  if ((f.qty ?? 0) > MAX_QTY * 3) flags.push({ level: "warn", code: "toomany", en: `${f.qty} pieces need more than three trips. We planned the first ones.`, bn: `${bnDigits(f.qty!)}টির জন্য তিনটির বেশি ট্রিপ লাগে। প্রথমগুলো সাজানো হলো।` });
  else if ((f.qty ?? 0) > MAX_QTY) flags.push({ level: "warn", code: "over", en: `The van takes ${MAX_QTY} pieces at most, so ${f.qty} needs more than one trip.`, bn: `ভ্যানে সর্বোচ্চ ${bnDigits(MAX_QTY)}টি ধরে, তাই ${bnDigits(f.qty!)}টির জন্য একাধিক ট্রিপ লাগবে।` });
  if (f.qty === 0 && f.goods && f.goods !== "none") flags.push({ level: "warn", code: "zero", en: "You wrote 0 pieces. We planned for one.", bn: "তুমি ০টি লিখেছ। আমরা একটি ধরেছি।" });
  if (f.pace === "quick" && f.skill === "new") flags.push({ level: "warn", code: "clash", en: "Fast and nervous pull in different directions. We put steady first.", bn: "তাড়া আর ভয় একসঙ্গে মেলে না। আমরা নিরাপদটাকে আগে রেখেছি।" });
  const top = options[0]; if (top && f.minutes && top.seconds / 60 > f.minutes + 1) flags.push({ level: "warn", code: "time", en: `The best trip still takes about ${mmss(top.seconds)} min, more than your ${f.minutes}.`, bn: `সেরা ট্রিপেও প্রায় ${bnDigits(mmss(top.seconds))} মিনিট লাগে, তোমার ${bnDigits(f.minutes)} মিনিটের বেশি।` });
  if (top && top.safeKmh < 14) flags.push({ level: "warn", code: "tippy", en: `This load can tip at ${top.safeKmh} km/h, well under the van's top speed. Brake before each bend.`, bn: `এই বোঝা ${bnDigits(top.safeKmh)} কিমি/ঘণ্টাতেই উল্টাতে পারে। প্রতি বাঁকের আগে ব্রেক করো।` });
  if (f.goods === null) missing.push({ en: "what to carry", bn: "কী নেবে" }); else if (f.goods !== "none" && f.qty === null) missing.push({ en: "how many", bn: "কয়টা" }); if (f.to === null) missing.push({ en: "where to", bn: "কোথায় যাবে" });
  if (nothing) flags.push({ level: "block", code: "nomatch", en: "Not sure what you need. Say what to carry (potatoes or shataranji), where to, or how many minutes you have.", bn: "কী চাও ঠিক বুঝলাম না। কী নেবে (আলু বা শতরঞ্জি), কোথায় যাবে, বা হাতে কত মিনিট আছে, বলো।" });
  const confidence = flags.some((x) => x.level === "block") ? "not_sure" : missing.length >= 2 || f.unsupported.length ? "not_sure" : missing.length ? "medium" : "high";
  return { flags, missing, confidence };
}
export function rulesExplain(o: Option[]): Bi | null {
  const [a, b] = o; if (!a) return null; const best = [...a.factors].sort((x, y) => y.score * y.weight - x.score * x.weight).slice(0, 2);
  const diff = b && b.safeKmh > a.safeKmh + 0.4 ? { en: ` The second trip is steadier, but fits your words less well.`, bn: ` দ্বিতীয় ট্রিপ বেশি স্থির, তবে তোমার কথার সঙ্গে কম মেলে।` } : b && a.safeKmh > b.safeKmh + 0.4 ? { en: ` It is also harder to tip than the second trip.`, bn: ` দ্বিতীয় ট্রিপের চেয়ে এটা সহজে উল্টায় না।` } : { en: "", bn: "" };
  return { en: `This comes first because: ${best.map((x) => x.en.charAt(0).toLowerCase() + x.en.slice(1)).join("; ")}.${diff.en}`, bn: `এটা প্রথমে, কারণ: ${best.map((x) => x.bn).join("; ")}।${diff.bn}` };
}
/** The four steps in order, without a language model. */
export function recommend(f: Fields, prefs: Prefs | null, engine: Recommendation["engine"] = "rules"): Recommendation {
  const recs = findRecords(f), back = f.from !== null && f.to !== null && f.from >= f.to, g = { ...f, qty: f.qty === 0 ? 1 : f.qty };
  const draft = back ? [] : rank(g, prefs, recs), v = elder(f, draft), options = v.flags.some((x) => x.level === "block") ? [] : draft;
  return { fields: f, missing: v.missing, options, flags: v.flags, confidence: v.confidence, engine, explain: rulesExplain(options), kb: recs.map((r) => r.id) };
}
export const goodsText = (l: Load, lang: "en" | "bn") => (l.kind && l.qty ? (lang === "bn" ? `${bnDigits(l.qty)}টি ${GOODS[l.kind].bn}` : `${l.qty} ${GOODS[l.kind].en}${l.qty > 1 ? "s" : ""}`) : lang === "bn" ? "খালি ভ্যান" : "Empty van");
