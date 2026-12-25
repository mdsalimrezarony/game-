"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AGENTS, LIMIT_CHARS, goodsText, listen, precheck, recommend, settle } from "@/lib/agents";
import { REASON, liveExplain, liveRead } from "@/lib/live";
import { STOPS } from "@/lib/route";
import { useStore } from "@/lib/store";
import { useLang, useN, useT } from "@/lib/i18n";
import type { Bi, Recommendation } from "@/lib/types";
import { Confidence, EngineTag, Flags, OptionCard } from "./option";
import { Status } from "./ui";

export const EXAMPLES: Bi[] = [
  { en: "Two potato sacks from the tube well to the school. It is my first time, so keep it easy.", bn: "টিউবওয়েল থেকে স্কুলে দুই বস্তা আলু। আমার প্রথমবার, সহজ রাখো।" },
  { en: "3 shataranji bundles to the haat, I have 8 minutes", bn: "হাটে ৩ গাঁট শতরঞ্জি নেব, হাতে ৮ মিনিট" },
  { en: "Empty van, whole road, no help. Make it hard.", bn: "খালি ভ্যান, পুরো রাস্তা, সাহায্য ছাড়া। কঠিন চাই।" },
];
export function Ask() {
  const st = useStore(), s = st.s!, t = useT(), n = useN(), { lang } = useLang(); const [text, setText] = useState(""), [err, setErr] = useState<Bi | null>(null), [step, setStep] = useState(-1), [rec, setRec] = useState<Recommendation | null>(null), [pick, setPick] = useState(""), [note, setNote] = useState<Bi | null>(null), [sent, setSent] = useState<string | null>(null), [explain, setExplain] = useState<string | null>(null); const box = useRef<HTMLDivElement>(null), job = useRef(0), ta = useRef<HTMLTextAreaElement>(null);
  const go = async (raw: string) => {
    const f = precheck(raw); setErr(f && { en: f.en, bn: f.bn }); if (f) { ta.current?.focus(); return; } const id = ++job.current; setRec(null); setSent(null); setNote(null); setExplain(null); setStep(0); const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let fields = listen(raw), engine: Recommendation["engine"] = "rules";
    if (s.live) { const r = await liveRead(raw); if (id !== job.current) return; const empty = (f: typeof fields) => f.goods === null && f.from === null && f.to === null && f.minutes === null && f.skill === null && f.pace === null; if ("f" in r && !(empty(r.f) && !empty(fields))) { engine = "live"; const bad = [...new Set([...r.f.unsupported, ...fields.unsupported.filter((u) => u === "tobacco" || u === "motor")])]; fields = { ...r.f, to: r.f.to ?? (fields.to !== r.f.from ? fields.to : null), unsupported: bad }; /* the rules fill a stop the model left blank */ } else setNote("reason" in r ? REASON[r.reason] ?? REASON.other : REASON.other); } else await wait(260);
    fields = settle(raw, fields);
    for (const i of [1, 2, 3]) { if (id !== job.current) return; setStep(i); await wait(230); }
    if (id !== job.current) return; const out = recommend(fields, s.prefs[s.riderId] ?? null, engine); setRec(out); setPick(out.options[0]?.id ?? ""); setStep(4); setTimeout(() => box.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60);
    if (engine === "live" && out.options.length > 1) { const x = await liveExplain(out.options, lang); if (id === job.current && x && !/[0-9০-৯]|\b(two|three|four|five|six|seven|eight|nine|ten) (min|kilo|km)/i.test(x)) setExplain(x); }
  };
  const started = useRef(false);
  useEffect(() => { if (started.current) return; started.current = true; const q = new URLSearchParams(location.search); const ask = q.get("ask"); if (ask) { setText(ask.slice(0, 300)); ta.current?.focus(); return; } if (q.get("try")) { const e = EXAMPLES[0][lang];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(e); void go(e); }
    // runs once, for the guided example
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const trip = sent ? s.trips.find((x) => x.id === sent) : null, busy = step >= 0 && step < 4, F = rec?.fields;
  const send = () => { const o = st.do({ t: "send", text, rec: explain ? { ...rec!, explain: { en: explain, bn: explain } } : rec!, chosen: pick }); if (o.id) { setSent(o.id); window.scrollTo({ top: 0 }); } };
  if (trip) return (
    <div className="panel mt-6 p-5 sm:p-7" role="status"><div className="flex flex-wrap items-center gap-3"><h2>{t(`Trip ${trip.id} is with the keeper`, `ট্রিপ ${n(trip.id)} রক্ষকের কাছে`)}</h2><Status s={trip.status} /></div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-3">{[[true, t("You asked", "তুমি চেয়েছ")], [trip.status !== "requested", t("The keeper checks the load", "রক্ষক বোঝা দেখে দেন")], [["riding", "delivered", "failed"].includes(trip.status), t("You ride it", "তুমি চালাও")]].map(([d, l], i) => <li key={i} className={`flex min-h-12 items-center gap-2 border-t-4 pt-2 font-semibold ${d ? "border-pond" : "border-line text-[#4b5f59]"}`}><span className={`h-4 w-4 rotate-45 ${d ? "bg-mustard" : "bg-line"}`} />{l}</li>)}</ol>
      <p className="mt-4 max-w-[60ch]">{trip.status === "requested" ? t("In this demo you can play the keeper too. Open the stand desk and approve your own trip.", "এই ডেমোতে তুমিই রক্ষক হতে পারো। স্ট্যান্ড ডেস্ক খুলে নিজের ট্রিপ অনুমোদন করো।") : trip.status === "approved" ? t("The van is loaded and ready.", "ভ্যানে মাল তোলা, তৈরি।") : ""}</p>
      <div className="mt-4 flex flex-wrap gap-3">{trip.status === "requested" && <><Link className="btn btn-main" href={`/admin?trip=${trip.id}`}>{t("Be the keeper and check it", "রক্ষক হয়ে দেখে দাও")}</Link><button className="btn" onClick={() => { st.do({ t: "cancel", id: trip.id }); setSent(null); }}>{t("Cancel this trip", "ট্রিপ বাতিল করো")}</button></>}{trip.status === "approved" && <Link className="btn btn-main" href={`/play?trip=${trip.id}`}>{t("Ride it now", "এখনই চালাও")}</Link>}<button className="btn btn-quiet" onClick={() => { setSent(null); setRec(null); setStep(-1); setText(""); }}>{t("Ask for another trip", "আরেকটা ট্রিপ চাও")}</button></div>
    </div>
  );
  return (
    <div className="mt-5">
      <form onSubmit={(e) => { e.preventDefault(); void go(text); }}>
        <label htmlFor="ask" className="display text-xl font-bold">{t("What should the van do?", "ভ্যান কী করবে?")}</label>
        <textarea ref={ta} id="ask" className={`field mt-1 min-h-[92px] text-lg ${err ? "!border-red" : ""}`} value={text} onChange={(e) => { setText(e.target.value); if (err) setErr(null); }} aria-invalid={!!err} aria-describedby="ask-err ask-note" placeholder={t("Say it your own way, in English or Bangla", "নিজের মতো করে লেখো, বাংলা বা ইংরেজিতে")} />
        <p id="ask-err" className="font-semibold text-red" role="alert">{err?.[lang]}{text.length > LIMIT_CHARS - 200 && !err ? ` ${n(text.length)}/${n(LIMIT_CHARS)}` : ""}</p>
        <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">{EXAMPLES.map((e) => <button type="button" key={e.en} className="min-h-11 w-[250px] shrink-0 rounded border border-[#7d918b] bg-white px-3 py-1 text-left leading-snug hover:bg-[#fff3cc] sm:w-auto" onClick={() => { setText(e[lang]); setErr(null); void go(e[lang]); }}>{e[lang]}</button>)}</div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2"><button className="btn btn-main px-8" disabled={busy}>{busy ? t("Working on it…", "দেখছি…") : t("Find trips", "ট্রিপ খোঁজো")}</button><label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5 accent-[#10342f]" checked={!s.live} onChange={(e) => st.do({ t: "live", on: !e.target.checked }, true)} />{t("Use backup rules only", "শুধু ব্যাকআপ নিয়ম ব্যবহার করো")}</label></div>
        <p id="ask-note" className="mt-2 max-w-[75ch] text-[.93rem] text-[#3c4f49]">{s.live ? t("Your text goes to Google's Gemini API to be read. Google may use free-tier text to improve its products, so do not write real names, numbers or addresses.", "তোমার লেখা পড়ার জন্য গুগলের Gemini API-তে যায়। ফ্রি স্তরের লেখা গুগল নিজের পণ্য উন্নত করতে ব্যবহার করতে পারে, তাই আসল নাম, নম্বর বা ঠিকানা লিখো না।") : t("Your text stays in this browser. Simple rules read it, not an AI model.", "তোমার লেখা এই ব্রাউজারেই থাকে। এআই মডেল নয়, সাধারণ নিয়ম এটা পড়ে।")}</p>
      </form>
      {step >= 0 && <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4" aria-label={t("Progress", "অগ্রগতি")}>{AGENTS.map((a, i) => <li key={a.id} className={`border-t-4 pt-1 ${step > i ? "border-pond" : step === i ? "border-mustard" : "border-line"}`}><b>{a[lang]}</b><span className="block text-[.93rem] leading-snug">{step > i ? t("Done", "শেষ") : a.doing[lang]}</span></li>)}</ol>}
      <div ref={box} className="scroll-mt-20" aria-live="polite">{rec && <div className="pop mt-5">
        <div className="flex flex-wrap items-center gap-2"><h2 className="mr-2">{rec.options.length ? t("Trips that fit", "মানানসই ট্রিপ") : t("No trip yet", "এখনও ট্রিপ নেই")}</h2><Confidence c={rec.confidence} /><EngineTag rec={rec} /></div>
        {note && <p className="mt-1">{note[lang]}</p>}
        {F && <p className="mt-2"><b>{t("I understood:", "যা বুঝলাম:")}</b> {[F.goods && F.goods !== "none" ? (F.qty ? goodsText({ kind: F.goods, qty: F.qty, stacking: "low" }, lang) : F.goods === "potato" ? t("potato sacks", "আলুর বস্তা") : t("shataranji bundles", "শতরঞ্জির গাঁট")) : F.goods === "none" ? t("empty van", "খালি ভ্যান") : null, F.from !== null ? t(`from ${STOPS[F.from].en}`, `${STOPS[F.from].bn} থেকে`) : null, F.to !== null ? t(`to ${STOPS[F.to].en}`, `${STOPS[F.to].bn} পর্যন্ত`) : null, F.minutes ? t(`${F.minutes} minutes`, `${n(F.minutes)} মিনিট`) : null, F.skill === "new" ? t("new or careful rider", "নতুন বা সাবধানী চালক") : F.skill === "sure" ? t("confident rider", "পাকা চালক") : null, F.person && /[ঀ-৿]/.test(F.person) === (lang === "bn") ? t(`for ${F.person}`, `${F.person}-এর জন্য`) : null].filter(Boolean).join(", ") || t("nothing I can use yet", "কাজে লাগার মতো কিছু পাইনি")}{t(".", "।")} {rec.missing.length > 0 && rec.options.length > 0 && t(`You did not say ${rec.missing.map((m) => m.en).join(" or ")}, so I guessed.`, `${rec.missing.map((m) => m.bn).join(" আর ")} বলোনি, তাই ধরে নিয়েছি।`)}</p>}
        <div className="mt-3"><Flags rec={rec} /></div>
        {rec.options.length > 0 && <>
          <p className="mt-3 max-w-[70ch] text-lg">{explain ?? rec.explain?.[lang]}</p>
          <div className="mt-4 grid items-start gap-4 grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"><OptionCard o={rec.options[0]} rank={1} picked={pick === rec.options[0].id} onPick={() => setPick(rec.options[0].id)} /><div className="grid gap-4">{rec.options.slice(1).map((o, i) => <OptionCard key={o.id} o={o} rank={i + 2} picked={pick === o.id} onPick={() => setPick(o.id)} />)}</div></div>
          <div className="sticky bottom-0 z-20 -mx-4 mt-5 flex flex-wrap items-center gap-3 border-t-2 border-ink bg-fog px-4 py-3 sm:mx-0"><button className="btn btn-main flex-1 sm:flex-none sm:px-8" onClick={send}>{t("Send to the keeper", "রক্ষকের কাছে পাঠাও")}</button><p className="hidden text-[.95rem] sm:block">{t("Nothing leaves the stand until a person approves it. You can cancel any time before that.", "মানুষ অনুমোদন না করলে কিছুই স্ট্যান্ড ছাড়ে না। তার আগে যেকোনো সময় বাতিল করতে পারো।")}</p></div>
        </>}
      </div>}</div>
    </div>
  );
}
