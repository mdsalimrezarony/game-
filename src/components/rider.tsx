"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useSay } from "@/lib/say";
import { useLang, useN, useT } from "@/lib/i18n";
import { chosen, END, newPrefs, STATUS, userName } from "@/lib/logic";
import { goodsText, stopName } from "@/lib/agents";
import type { Prefs, TripStatus } from "@/lib/types";
import { Ask } from "./ask";
import { Lab } from "./lab";
import { Rug } from "./rug";
import { Status, Tabs, useWhen } from "./ui";

export function RiderApp() {
  const st = useStore(), { s } = st, t = useT(), n = useN(), { lang } = useLang(); const [tab, setTab] = useState("ask");
  useEffect(() => { const q = new URLSearchParams(location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setTab(q); }, []);
  const ready = !!s; useEffect(() => { if (ready) st.do({ t: "role", role: "rider" }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  if (!s) return <div className="wrap py-8"><h1>{t("Plan a trip", "ট্রিপ সাজাও")}</h1></div>;
  const mine = s.trips.filter((x) => x.riderId === s.riderId), go = mine.filter((x) => x.status === "approved");
  return (
    <div className="wrap py-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2"><div><h1>{t("Plan a trip", "ট্রিপ সাজাও")}</h1><p className="mt-1">{t(`Riding as ${userName(s, s.riderId)}.`, `চালক: ${userName(s, s.riderId, "bn")}।`)} <OwnButton /></p></div>
        {go.length > 0 && tab !== "trips" && <Link className="btn btn-dark" href={`/play?trip=${go[0].id}`}>{t(`Trip ${go[0].id} is approved. Ride it`, `ট্রিপ ${n(go[0].id)} অনুমোদিত। চালাও`)}</Link>}</div>
      <div className="mt-4"><Tabs label={t("Rider pages", "চালকের পাতা")} at={tab} set={setTab} tabs={[["ask", t("Ask", "চাও")], ["trips", t(`My trips (${mine.length})`, `আমার ট্রিপ (${n(mine.length)})`)], ["rugs", t("My rugs", "আমার শতরঞ্জি")], ["lab", t("Will it tip?", "উল্টাবে কি?")], ["memory", t("What I like", "আমার পছন্দ")]]} /></div>
      <div role="tabpanel" aria-labelledby={"tab-" + tab}>{tab === "ask" ? <Ask key={s.riderId} /> : tab === "trips" ? <Trips /> : tab === "rugs" ? <Rugs /> : tab === "lab" ? <div className="mt-6"><Lab /></div> : <Memory key={s.riderId} />}</div>
    </div>
  );
}
function OwnButton() {
  const st = useStore(), s = st.s!, t = useT(), { lang } = useLang(); const [open, setOpen] = useState(false), [name, setName] = useState(""), [skill, setSkill] = useState<"new" | "sure">("new"), [min, setMin] = useState(""), [err, setErr] = useState("");
  return <>
    <button className="min-h-11 font-bold text-indigo underline underline-offset-4" aria-expanded={open} onClick={() => setOpen(!open)}>{t("Use my own situation", "নিজের মতো শুরু করো")}</button>
    {open && <form className="panel pop mt-2 grid max-w-xl gap-3 p-4" onSubmit={(e) => { e.preventDefault(); const o = st.do({ t: "own", name, skill, maxMinutes: min.trim() ? Number(min) : null }); if (o.err) setErr(o.err[lang]); else setOpen(false); }}>
      <div><label className="font-bold" htmlFor="own-n">{t("1. What should we call you?", "১. তোমাকে কী নামে ডাকব?")}</label><input id="own-n" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Any made-up name", "যেকোনো বানানো নাম")} /></div>
      <fieldset><legend className="font-bold">{t("2. Have you ridden here before?", "২. আগে চালিয়েছ?")}</legend><div className="flex flex-wrap gap-x-5">{([["new", t("No, go easy", "না, সহজ চাই")], ["sure", t("Yes, I am sure of myself", "হ্যাঁ, আমি পাকা")]] as const).map(([v, l]) => <label key={v} className="flex min-h-11 items-center gap-2"><input type="radio" className="h-5 w-5 accent-[#10342f]" name="own-s" checked={skill === v} onChange={() => setSkill(v)} />{l}</label>)}</div></fieldset>
      <div><label className="font-bold" htmlFor="own-m">{t("3. Longest ride you want, in minutes (you can leave this empty)", "৩. সবচেয়ে বেশি কত মিনিট চালাবে (খালি রাখা যায়)")}</label><input id="own-m" className="field max-w-32" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} /></div>
      {err && <p className="font-semibold text-red" role="alert">{err}</p>}<div className="flex gap-2"><button className="btn btn-main">{t("Start my board", "আমার বোর্ড শুরু করো")}</button><button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>{t("Not now", "এখন না")}</button></div>
    </form>}
    {s.users.find((u) => u.id === s.riderId)?.own && <button className="ml-3 min-h-11 underline" onClick={() => st.do({ t: "rider", id: "U-1" })}>{t("Back to the demo rider", "ডেমো চালকে ফেরো")}</button>}
  </>;
}
function Trips() {
  const st = useStore(), s = st.s!, t = useT(), n = useN(), { lang } = useLang(), when = useWhen(), say = useSay(); const [q, setQ] = useState(""), [f, setF] = useState<TripStatus | "all">("all"); const mine = s.trips.filter((x) => x.riderId === s.riderId);
  const list = mine.filter((x) => { const o = chosen(x); return (f === "all" || x.status === f) && (!q.trim() || `${x.id} ${x.text} ${o ? goodsText(o.load, "en") + goodsText(o.load, "bn") + stopName(o.to).en + stopName(o.to).bn : ""}`.toLowerCase().includes(q.trim().toLowerCase())); });
  if (!mine.length) return <Empty text={t("No trips yet. Say what the van should do and your first one will land here.", "এখনও ট্রিপ নেই। ভ্যান কী করবে বলো, প্রথমটা এখানে আসবে।")} />;
  return <div className="mt-5"><div className="flex flex-wrap gap-3"><div className="min-w-0 flex-1 basis-56"><label htmlFor="tq" className="font-bold">{t("Search my trips", "আমার ট্রিপে খোঁজো")}</label><input id="tq" className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("potato, haat, T-106…", "আলু, হাট, T-106…")} /></div><div><label htmlFor="tf" className="font-bold">{t("Show", "দেখাও")}</label><select id="tf" className="field" value={f} onChange={(e) => setF(e.target.value as TripStatus)}><option value="all">{t("All", "সব")}</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[lang]}</option>)}</select></div></div>
    {!list.length && <p className="mt-5">{t("No trip matches that. Try fewer words or choose All.", "এমন ট্রিপ নেই। কম শব্দ দাও বা সব বেছে নাও।")}</p>}
    <ul className="mt-4 grid gap-3">{list.map((x) => { const o = chosen(x), last = x.approvals.at(-1); return <li key={x.id} className="panel grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><span className="font-bold">{n(x.id)}</span><Status s={x.status} /><span className="text-sm text-[#4b5f59]">{when(x.updatedAt)}</span></div><p className="display mt-1 text-lg font-bold">{o ? `${goodsText(o.load, lang)}, ${stopName(o.from)[lang]} → ${stopName(o.to)[lang]}` : say(x.text)}</p>{last && <p className="text-[.95rem]">{t("Keeper", "রক্ষক")}: {say(last.why)}</p>}</div>
      <div className="flex flex-wrap gap-2">{(x.status === "approved" || x.status === "failed") && <Link className="btn btn-main" href={`/play?trip=${x.id}`}>{x.status === "failed" ? t("Ride again", "আবার চালাও") : t("Ride", "চালাও")}</Link>}{(x.status === "requested" || x.status === "approved") && <button className="btn" onClick={() => st.do({ t: "cancel", id: x.id }, false, x.status === "requested" ? { t: "ask", id: x.id } : undefined)}>{t("Cancel", "বাতিল")}</button>}{(x.status === "rejected" || x.status === "cancelled") && o && <button className="btn" onClick={() => st.do({ t: "ask", id: x.id })}>{t("Ask again", "আবার চাও")}</button>}</div></li>; })}</ul></div>;
}
function Rugs() {
  const { s } = useStore(), t = useT(), n = useN(), { lang } = useLang(), when = useWhen(), runs = s!.runs.filter((r) => r.riderId === s!.riderId);
  if (!runs.length) return <Empty text={t("No rugs yet. Every ride weaves one.", "এখনও শতরঞ্জি নেই। প্রতি রাইডে একটা বোনা হয়।")} />;
  return <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">{runs.map((r) => <li key={r.id}><Rug segments={r.segments} total={r.to - r.from} className="h-56 w-full" /><p className="display mt-2 text-xl font-bold">{n(r.points)} {t("points", "পয়েন্ট")}</p><p className="leading-snug">{n(r.distance)} {t("m", "মি")}. {END[r.end][lang]}.</p><p className="text-sm text-[#4b5f59]">{when(r.at)}</p></li>)}</ul>;
}
function Memory() {
  const st = useStore(), s = st.s!, t = useT(), n = useN(), p = s.prefs[s.riderId] ?? newPrefs(), save = (x: Partial<Prefs>) => st.do({ t: "prefs", prefs: { ...p, ...x } }); const [min, setMin] = useState(p.maxMinutes ? String(p.maxMinutes) : ""), [err, setErr] = useState("");
  const sel = (id: string, l: string, v: string, o: [string, string][], on: (x: string) => void) => <div><label htmlFor={id} className="font-bold">{l}</label><select id={id} className="field" value={v} disabled={!p.on} onChange={(e) => on(e.target.value)}>{o.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></div>; const any = t("No preference", "যেকোনোটা");
  return <div className="mt-6 max-w-2xl"><p>{t("These choices move matching trips up a little. They never hide a trip.", "এই পছন্দ মিলে যাওয়া ট্রিপ একটু এগিয়ে দেয়। কোনো ট্রিপ লুকায় না।")}</p>
    <label className="mt-3 flex min-h-12 items-center gap-3 text-lg font-bold"><input type="checkbox" className="h-6 w-6 accent-[#10342f]" checked={p.on} onChange={(e) => save({ on: e.target.checked })} />{t("Remember what I like", "আমার পছন্দ মনে রাখো")}</label>
    <div className="mt-3 grid gap-4 sm:grid-cols-2">{sel("m-s", t("Stacking", "সাজানো"), p.stacking ?? "", [["", any], ["low", t("Low and steady", "নিচু, স্থির")], ["high", t("Tall", "উঁচু")]], (x) => save({ stacking: (x || null) as Prefs["stacking"] }))}{sel("m-h", t("Helping hand", "শেখার সাহায্য"), p.help === null ? "" : String(p.help), [["", any], ["true", t("On", "চালু")], ["false", t("Off", "বন্ধ")]], (x) => save({ help: x ? x === "true" : null }))}{sel("m-g", t("Goods", "মাল"), p.goods ?? "", [["", any], ["potato", t("Potato sacks", "আলুর বস্তা")], ["shataranji", t("Shataranji bundles", "শতরঞ্জির গাঁট")]], (x) => save({ goods: (x || null) as Prefs["goods"] }))}
      <div><label htmlFor="m-m" className="font-bold">{t("Longest ride, minutes", "সবচেয়ে বেশি কত মিনিট")}</label><div className="flex gap-2"><input id="m-m" className="field" inputMode="numeric" disabled={!p.on} value={min} onChange={(e) => setMin(e.target.value)} /><button className="btn" disabled={!p.on} onClick={() => { const v = min.trim() ? Number(min) : null; if (v !== null && (!Number.isFinite(v) || v < 1 || v > 120)) return setErr(t("Write a number from 1 to 120, or leave it empty.", "১ থেকে ১২০-এর মধ্যে লেখো, নয়তো খালি রাখো।")); setErr(""); save({ maxMinutes: v }); }}>{t("Save", "রাখো")}</button></div>{err && <p className="font-semibold text-red" role="alert">{err}</p>}</div></div>
    <p className="mt-5"><b>{t("Learned from your past trips:", "আগের ট্রিপ থেকে শেখা:")}</b> {t(`low loads ${p.learned.stacking.low}, tall loads ${p.learned.stacking.high}, helping hand on ${p.learned.help.yes}, off ${p.learned.help.no}.`, `নিচু বোঝা ${n(p.learned.stacking.low)}, উঁচু ${n(p.learned.stacking.high)}, সাহায্য চালু ${n(p.learned.help.yes)}, বন্ধ ${n(p.learned.help.no)}।`)}</p><button className="btn mt-3" onClick={() => { st.do({ t: "forget" }); setMin(""); }}>{t("Forget all of this", "সব ভুলে যাও")}</button></div>;
}
const Empty = ({ text }: { text: string }) => <p className="mt-8 max-w-md text-lg">{text}</p>;
