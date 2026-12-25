"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import { KB } from "@/lib/knowledge";
import { STOPS } from "@/lib/route";
import { useLang, useN, useT } from "@/lib/i18n";
import { RouteMap } from "./ui";
/** The road stop by stop: a picture from the ride itself, what is there, and a way to practise from that point. */
export function StopTour() {
  const t = useT(), n = useN(), { lang } = useLang(), [i, set] = useState(0), q = STOPS[i], k = KB[i];
  return <div className="mt-4 grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
    <img src={`/shots/stop-${i}.jpg`} width={720} height={404} loading="lazy" alt={t(`The road at ${q.en}, from the ride`, `${q.bn}, রাইড থেকে নেওয়া ছবি`)} className="aspect-[720/404] w-full rounded-md border-2 border-ink object-cover" />
    <div className="min-w-0"><RouteMap from={Math.max(0, i - 1)} to={i} small />
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t("Choose a stop", "একটা থামা বেছে নাও")}>{STOPS.map((x) => <button key={x.i} aria-pressed={x.i === i} onClick={() => set(x.i)} className={`min-h-11 rounded border-2 px-3 font-semibold ${x.i === i ? "border-ink bg-[#f2b90f]" : "border-line bg-white hover:border-ink"}`}>{x[lang]}</button>)}</div>
      <div aria-live="polite" className="mt-4"><p className="display text-2xl font-bold">{q[lang]}, {n(q.s.toLocaleString("en"))} {t("m", "মি")}</p><p className="mt-1 text-lg">{k.body[lang]}</p></div>
      {i < 6 && <Link className="btn mt-3" href={`/play?start=${i}`}>{i ? t("Practise from here", "এখান থেকে চালাও") : t("Ride from the start", "শুরু থেকে চালাও")}</Link>}
    </div></div>;
}
