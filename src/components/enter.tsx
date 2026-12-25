"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { useLang, useN, useT } from "@/lib/i18n";
import { chosen, userName } from "@/lib/logic";
import { goodsText, stopName } from "@/lib/agents";
import { Status } from "./ui";
export function Enter({ role }: { role: "rider" | "keeper" }) {
  const { s, do: run } = useStore(), t = useT(), n = useN(), { lang } = useLang(), R = role === "rider"; const list = s ? (R ? s.trips.filter((x) => x.riderId === "U-1") : s.trips.filter((x) => x.status === "requested")).slice(0, 4) : [];
  return <div className="wrap py-8"><h1>{R ? t("Enter as a rider", "চালক হয়ে ঢোকো") : t("Enter as the stand keeper", "স্ট্যান্ড রক্ষক হয়ে ঢোকো")}</h1><p className="mt-2 max-w-[60ch] text-lg">{R ? t("You are Moyna. You ask for trips in your own words, then pedal them.", "তুমি ময়না। নিজের কথায় ট্রিপ চাও, তারপর চালাও।") : t("You are Keeper Nuru. Riders wait for your yes before a loaded van leaves.", "তুমি রক্ষক নুরু। মাল নিয়ে ভ্যান ছাড়ার আগে চালকরা তোমার সম্মতির অপেক্ষা করে।")}</p>
    <div className="mt-5 flex flex-wrap gap-3">{R ? <><Link className="btn btn-main text-xl" href="/app" onClick={() => run({ t: "rider", id: "U-1" }, true)}>{t("Go to my trips", "আমার ট্রিপে যাও")}</Link><Link className="btn" href="/play" onClick={() => run({ t: "rider", id: "U-1" }, true)}>{t("Just ride", "শুধু চালাও")}</Link></> : <Link className="btn btn-main text-xl" href="/admin" onClick={() => run({ t: "role", role: "keeper" }, true)}>{t("Open the stand desk", "স্ট্যান্ড ডেস্ক খোলো")}</Link>}</div>
    <h2 className="mt-9">{R ? t("Moyna's trips right now", "ময়নার এখনকার ট্রিপ") : t("Waiting for you", "তোমার অপেক্ষায়")}</h2><ul className="mt-2 max-w-3xl">{list.map((x) => { const o = chosen(x); return <li key={x.id}><Link href={R ? "/app?tab=trips" : `/admin?trip=${x.id}`} className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-2 hover:bg-white"><b>{n(x.id)}</b><span className="flex-1 basis-60">{!R && s && <b>{userName(s, x.riderId, lang)}: </b>}{o ? `${goodsText(o.load, lang)}, ${stopName(o.from)[lang]} → ${stopName(o.to)[lang]}` : x.text}</span><Status s={x.status} /></Link></li>; })}</ul>
    <p className="mt-6 max-w-[60ch]">{t("There is no password. Changing roles is part of the demo and is not real login security.", "পাসওয়ার্ড নেই। ভূমিকা বদলানো ডেমোর অংশ, আসল লগইন নিরাপত্তা নয়।")}</p></div>;
}
