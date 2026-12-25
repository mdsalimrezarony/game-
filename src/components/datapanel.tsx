"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useN, useT } from "@/lib/i18n";
import { exportRider, userName } from "@/lib/logic";
import { download } from "./ui";
export function DataPanel() {
  const st = useStore(), { s } = st, t = useT(), n = useN(); const [sure, setSure] = useState(false); if (!s) return <p>{t("Loading…", "আনা হচ্ছে…")}</p>;
  const size = Math.round(JSON.stringify(s).length / 1024), mine = s.trips.filter((x) => x.riderId === s.riderId).length, runs = s.runs.filter((x) => x.riderId === s.riderId).length;
  return <div className="rounded-md border-2 border-ink bg-white p-5"><p className="text-lg">{t(`This browser holds ${size} KB for the whole demo. ${userName(s, s.riderId)} has ${mine} trips and ${runs} rides.`, `পুরো ডেমোর জন্য এই ব্রাউজারে ${n(size)} কিলোবাইট আছে। ${userName(s, s.riderId, "bn")}-এর ${n(mine)}টি ট্রিপ, ${n(runs)}টি রাইড।`)}</p>
    <div className="mt-3 flex flex-wrap gap-3"><button className="btn btn-main" onClick={() => { download("my-hamar-rasta-data.json", JSON.stringify(exportRider(s), null, 2), "application/json"); st.say({ en: "Your copy is in Downloads.", bn: "তোমার কপি ডাউনলোডে আছে।" }); }}>{t("Download my data", "আমার তথ্য নামাও")}</button>{!sure ? <button className="btn" onClick={() => setSure(true)}>{t("Delete my data", "আমার তথ্য মুছো")}</button> : <span className="flex flex-wrap items-center gap-2 rounded bg-[#fff1ef] p-2"><b>{t("This cannot be undone. Delete?", "আর ফেরানো যাবে না। মুছব?")}</b><button className="btn !border-red !bg-red !text-white" onClick={() => { st.do({ t: "wipe" }); setSure(false); }}>{t("Yes, delete for good", "হ্যাঁ, চিরতরে মুছো")}</button><button className="btn" onClick={() => setSure(false)}>{t("Keep it", "থাক")}</button></span>}<button className="btn" onClick={st.reset}>{t("Reset demo data", "ডেমো তথ্য আগের মতো করো")}</button></div></div>;
}
