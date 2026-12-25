"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Ride } from "@/components/ride";
import { Rug } from "@/components/rug";
import { FallChart } from "@/components/fall";
import { today, validDay } from "@/lib/day";
import { useLang, useN, useT } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { EMPTY } from "@/lib/physics";
import { chosen, adviceFor, nextTrip, END } from "@/lib/logic";
import { goodsText, stopName } from "@/lib/agents";
import type { RideConfig, RideResult } from "@/lib/game/sim";

export function Play() {
  const st = useStore(), { s } = st, t = useT(), n = useN(), { lang } = useLang();
  const [mode, setMode] = useState<"menu" | "ride" | "end">("menu"), [cfg, setCfg] = useState<RideConfig>({ from: 0, to: 6, load: EMPTY, help: true, jobs: true }), [watch, setWatch] = useState(false), [tripId, setTrip] = useState<string | null>(null), [res, setRes] = useState<RideResult | null>(null), [key, setKey] = useState(0), [half, setHalf] = useState<"full" | "last" | "day" | "from">("full"), [start, setStart] = useState(0), [day, setDay] = useState(""), [beat, setBeat] = useState(0), [copied, setCopied] = useState("");
  const trip = s?.trips.find((x) => x.id === tripId), opt = trip && chosen(trip);
  useEffect(() => { const q = new URLSearchParams(location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q.get("trip")) setTrip(q.get("trip")); const dq = q.get("day"); setDay(validDay(dq) ? dq : today()); const sq = Math.floor(Number(q.get("start"))); if (sq > 0 && sq < 6) { setStart(sq); setHalf("from"); } if (dq) { setHalf("day"); const b = Math.floor(Number(q.get("beat"))); if (b > 0 && b < 5000) setBeat(b); } if (q.get("watch")) { const from = Math.max(0, Math.min(5, Math.floor(Number(q.get("from"))) || 0)); setCfg((c) => ({ ...c, from, help: false })); setWatch(true); setMode("ride"); } }, []);
  if (!s) return <div className="grid h-[70vh] place-items-center"><h1>{t("Ride the Nisbetganj road", "নিসবেতগঞ্জের রাস্তায় চালাও")}</h1></div>;
  const ready = s.trips.filter((x) => x.riderId === s.riderId && (x.status === "approved" || x.status === "failed")), rideable = trip && ["approved", "failed", "riding"].includes(trip.status), best = Math.max(0, ...s.runs.filter((r) => r.riderId === s.riderId).map((r) => r.points));
  const go = (c: RideConfig, id: string | null) => { if (id) { const x = s.trips.find((q) => q.id === id); if (x?.status !== "riding") { const o = st.do({ t: "start", id }, false); if (o.err) return; } } setTrip(id); setCfg(c); setWatch(false); setRes(null); setKey((k) => k + 1); setMode("ride"); window.scrollTo(0, 0); };
  const goTrip = (id: string) => { const x = s.trips.find((q) => q.id === id), o = x && chosen(x); if (o) go({ from: o.from, to: o.to, load: o.load, help: o.help, jobs: false }, id); };
  const free = (help = cfg.help) => go({ from: half === "last" ? 4 : half === "from" ? start : 0, to: 6, load: EMPTY, help, jobs: true, ...(half === "day" ? { day } : {}) }, null);
  const lastFall = cfg.day ? 0 : s.runs.filter((r) => r.riderId === s.riderId && !r.day && ["tipped", "left_road", "hit_wall", "hit_person", "hit_animal"].includes(r.end)).sort((a, b) => b.at.localeCompare(a.at))[0]?.endS ?? 0;
  const dayBest = Math.max(0, ...s.runs.filter((r) => r.riderId === s.riderId && r.day === day).map((r) => r.points));
  if (mode === "ride") return <><h1 className="sr-only">{t("Ride the Nisbetganj road", "নিসবেতগঞ্জের রাস্তায় চালাও")}</h1><Ride key={key} cfg={cfg} watch={watch} lastFall={lastFall} lines={s.lines.filter((l) => l.status === "checked").map((l) => l.text)} onExit={() => { setMode("menu"); setWatch(false); }} onEnd={(r) => { if (watch) { setMode("menu"); setWatch(false); return; } st.do({ t: "ride", result: { ...r, trace: undefined }, tripId }, true); setRes(r); setMode("end"); }} /></>;
  if (mode === "end" && res) {
    const won = res.end === "arrived", total = res.to - res.from;
    return (
      <div className="wrap py-6 sm:py-10">
        <div className="grid items-start gap-8 md:grid-cols-[auto_1fr]">
          <div className="mx-auto w-40 sm:w-52 md:order-first"><Rug segments={res.segments} total={total} className="w-full drop-shadow" /></div>
          <div className="order-first md:order-none">
            <h1>{END[res.end][lang]}</h1>
            <p className="mt-2 text-lg">{won ? t("People at the stop help you unload.", "থামার জায়গায় লোকে মাল নামাতে হাত লাগায়।") : ["tipped", "left_road", "hit_wall"].includes(res.end) ? t("Nobody is hurt. Villagers help you lift the van.", "কেউ ব্যথা পায়নি। গ্রামের মানুষ ভ্যান তুলতে সাহায্য করছে।") : t("Nobody is hurt. You stopped to talk.", "কেউ ব্যথা পায়নি। একটু থেমে কথা হলো।")} {adviceFor(res)[lang]}</p>
            <p className="display mt-4 text-5xl font-extrabold tabular-nums">{n(res.points)} <span className="text-2xl">{res.points === 1 ? t("point", "পয়েন্ট") : t("points", "পয়েন্ট")}</span></p>
            {res.points >= best && best > 0 && <p className="mt-1 font-bold text-[#7a1620]">{t("Your best ride so far.", "এ পর্যন্ত তোমার সেরা রাইড।")}</p>}
            {res.day && <p className="mt-1 font-bold">{beat ? (res.points > beat ? t(`You beat ${beat} points on this road.`, `এই রাস্তায় ${n(beat)} পয়েন্ট পেরিয়ে গেছ।`) : t(`${beat - res.points + 1} more points to beat your friend.`, `বন্ধুকে হারাতে আরও ${n(beat - res.points + 1)} পয়েন্ট।`)) : t(`The road of ${res.day}`, `${n(res.day)} তারিখের রাস্তা`)}</p>}
            <dl className="mt-3 grid max-w-md grid-cols-[1fr_auto] gap-x-6 border-y border-line py-2">{([[t("Distance", "দূরত্ব"), `${n(res.distance)} ${t("m", "মি")}`, Math.floor(res.distance / 10)], [t("Stops reached", "কটা জায়গায় পৌঁছেছ"), n(res.stops), res.stops * 50], [t("Goods delivered", "মাল পৌঁছেছে"), n(res.delivered), res.delivered * 60], [t("Gave way", "পথ ছেড়েছ"), n(res.gaveWay), res.gaveWay * 15], [t("Stops with clean wheels", "কিনারা না ছুঁয়ে"), n(res.cleanStops), res.cleanStops * 25]] as [string, string, number][]).map(([a, b, p]) => <div key={a} className="contents"><dt>{a}: <b>{b}</b></dt><dd className="text-right font-bold tabular-nums">+{n(p)}</dd></div>)}</dl>
            <p className="mt-3 max-w-md text-[.95rem]">{t("Your ride wove this rug. A band for every 250 m, diamonds where your wheels stayed off the edge.", "তোমার রাইড এই শতরঞ্জি বুনেছে। প্রতি ২৫০ মিটারে এক সারি, চাকা কিনারায় না লাগলে রুইতন নকশা।")}</p>
            <div className="mt-5 flex flex-wrap gap-3"><button autoFocus className="btn btn-main" onClick={() => (trip && trip.status === "failed" ? goTrip(trip.id) : go({ ...cfg, load: cfg.load, jobs: true, ...(trip ? { from: 0, to: 6, load: EMPTY } : {}) }, null))}>{trip?.status === "failed" ? t("Ride this trip again", "এই ট্রিপ আবার চালাও") : t("Play again", "আবার খেলো")}</button><SaveRug />{res.day && <button className="btn" onClick={() => { const u = `${location.origin}/play?day=${res.day}&beat=${Math.max(res.points, 1)}`; const done = () => setCopied(t("Link copied. Whoever opens it gets this same road.", "লিংক কপি হয়েছে। যে খুলবে সে এই একই রাস্তা পাবে।")); if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, () => setCopied(u)); else setCopied(u); }}>{t("Challenge a friend", "বন্ধুকে ডাকো")}</button>}<button className="btn" onClick={() => setMode("menu")}>{t("Change the ride", "রাইড বদলাও")}</button>{trip && <Link className="btn" href="/app">{t("Back to my trips", "আমার ট্রিপে ফেরো")}</Link>}</div>{copied && <p className="mt-2 break-all font-semibold" role="status">{copied}</p>}
            {res.end !== "stopped" && !res.day && <div className="mt-6 max-w-md border-l-[6px] border-mustard bg-white p-4"><h2 className="!text-xl">{t("A next trip that fits this ride", "এই রাইডের পর মানানসই ট্রিপ")}</h2><p className="mt-1">“{nextTrip(res)[lang]}”</p><Link className="btn mt-3" href={`/app?ask=${encodeURIComponent(nextTrip(res)[lang])}`}>{t("Ask for this trip", "এই ট্রিপটা চাও")}</Link></div>}
            <FallChart r={res} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="wrap py-6 sm:py-10">
      <h1>{t("Ride the Nisbetganj road", "নিসবেতগঞ্জের রাস্তায় চালাও")}</h1>
      <p className="mt-2 max-w-[60ch] text-lg">{t("Pedal to the haat without leaving the road. Slow down before bends, ring for people and animals.", "রাস্তা থেকে না নেমে হাট পর্যন্ত চালাও। বাঁকের আগে আস্তে, মানুষ আর পশু দেখলে ঘণ্টা।")}</p>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="panel p-5">
          {rideable && opt ? <>
            <h2>{t(`Trip ${trip.id} is ready`, `ট্রিপ ${n(trip.id)} তৈরি`)}</h2><p className="mt-1 text-lg">{goodsText(opt.load, lang)}, {stopName(opt.from)[lang]} → {stopName(opt.to)[lang]}</p><p className="mt-1">{t(`This load tips at ${opt.safeKmh} km/h on the sharpest bend.`, `সবচেয়ে তীক্ষ্ণ বাঁকে এই বোঝা ${n(opt.safeKmh)} কিমি/ঘণ্টায় উল্টায়।`)}</p>
            <button className="btn btn-main mt-4 w-full text-xl sm:w-auto" onClick={() => goTrip(trip.id)}>{t("Start this trip", "এই ট্রিপ শুরু করো")}</button><button className="btn btn-quiet mt-4" onClick={() => setTrip(null)}>{t("Free ride instead", "এমনি চালাতে চাই")}</button>
          </> : <>
            <button className="btn btn-main w-full text-xl sm:w-auto sm:px-10" onClick={() => free()}>{t("Start riding", "চালানো শুরু")}</button>
            <fieldset className="mt-5"><legend className="font-bold">{t("Helping hand", "শেখার সাহায্য")}</legend><div className="mt-1 grid gap-2 sm:grid-cols-2">{[[true, t("On: steers a little, slows for people", "চালু: একটু ধরে দেয়, মানুষ দেখলে আস্তে হয়")], [false, t("Off: the road is all yours", "বন্ধ: পুরোটা তোমার হাতে")]].map(([v, l]) => <label key={String(v)} className={`flex min-h-12 items-center gap-2 rounded border-2 px-3 ${cfg.help === v ? "border-ink bg-[#fff3cc]" : "border-line"}`}><input type="radio" name="help" className="h-5 w-5 accent-[#10342f]" checked={cfg.help === v} onChange={() => setCfg({ ...cfg, help: v as boolean })} />{l}</label>)}</div></fieldset>
            <fieldset className="mt-4"><legend className="font-bold">{t("Which part of the road", "রাস্তার কোন অংশ")}</legend><div className="mt-1 grid gap-2 sm:grid-cols-2">{[["full", t("Whole road, 1.5 km", "পুরো রাস্তা, ১.৫ কিমি")], ["last", t("Hard end, last 500 m", "কঠিন শেষ ৫০০ মিটার")], ["day", t("Today’s road, same for everyone", "আজকের রাস্তা, সবার জন্য এক")], ...(start ? [["from", t(`From ${stopName(start).en}`, `${stopName(start).bn} থেকে`)]] : [])].map(([v, l]) => <label key={v} className={`flex min-h-12 items-center gap-2 rounded border-2 px-3 ${half === v ? "border-ink bg-[#fff3cc]" : "border-line"}`}><input type="radio" name="part" className="h-5 w-5 accent-[#10342f]" checked={half === v} onChange={() => setHalf(v as "full" | "last" | "day" | "from")} />{l}</label>)}</div>{half === "day" && <p className="mt-2 font-semibold">{t(`The road of ${day}. `, `${n(day)} তারিখের রাস্তা। `)}{beat > 0 ? t(`A friend scored ${beat}. Can you ride it better?`, `এক বন্ধু ${n(beat)} পেয়েছে। তুমি পারবে?`) : dayBest ? t(`Your best on it: ${dayBest}.`, `এতে তোমার সেরা: ${n(dayBest)}।`) : t("People, animals and goods stand in new places each day.", "মানুষ, পশু আর মাল রোজ নতুন জায়গায় থাকে।")}</p>}</fieldset>
          </>}
        </div>
        <div>
          <h2>{t("Controls", "কীভাবে চালাবে")}</h2>
          <table className="tbl mt-2"><tbody>{[[t("Pedal", "প্যাডেল"), "W / ↑", t("Hold the right button", "ডান দিকের বোতাম ধরে রাখো")], [t("Steer", "ঘোরাও"), "A D / ← →", t("Left slider", "বাঁ দিকের স্লাইডার")], [t("Brake", "ব্রেক"), "S / ↓", t("Brake button", "ব্রেক বোতাম")], [t("Bell", "ঘণ্টা"), "Space", t("Bell button", "ঘণ্টা বোতাম")]].map((r) => <tr key={r[0]}><td className="font-bold">{r[0]}</td><td className="hidden whitespace-nowrap md:table-cell">{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
          <button className="btn btn-quiet mt-2 px-0" onClick={() => { setCfg({ from: 0, to: 6, load: EMPTY, help: false, jobs: true }); setWatch(true); setKey((k) => k + 1); setMode("ride"); }}>{t("Watch a careful rider first", "আগে সাবধানী চালককে দেখো")}</button>
          {ready.length > 0 && !rideable && <div className="mt-4"><h3>{t("Your trips, ready to ride", "তোমার তৈরি ট্রিপ")}</h3>{ready.map((x) => { const o = chosen(x)!; return <button key={x.id} className="btn mt-2 w-full justify-between text-left" onClick={() => setTrip(x.id)}><span>{goodsText(o.load, lang)}, {stopName(o.to)[lang]}</span><span>{n(x.id)}</span></button>; })}</div>}
        </div>
      </div>
    </div>
  );
}
function SaveRug() { const t = useT(); return <button className="btn" onClick={() => { const e = document.querySelector("main svg[role=img]"); if (!e) return; const c = e.cloneNode(true) as SVGElement; c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.removeAttribute("class"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([c.outerHTML], { type: "image/svg+xml" })); a.download = "my-shataranji.svg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }}>{t("Keep the rug", "শতরঞ্জি রেখে দাও")}</button>; }
