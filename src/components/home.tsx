"use client";
import Link from "next/link";
import { useLang, useT } from "@/lib/i18n";
import { LiveRoad } from "./ride";
import { Rug } from "./rug";
import { Lab } from "./lab";
import { RouteMap } from "./ui";
import { MORE } from "./shell";
import { EXAMPLES } from "./ask";

const RUG = [{ clean: true, gaveWay: 2, goods: 0, reached: true }, { clean: true, gaveWay: 0, goods: 1, reached: true }, { clean: false, gaveWay: 3, goods: 0, reached: true }, { clean: true, gaveWay: 1, goods: 1, reached: true }, { clean: true, gaveWay: 4, goods: 0, reached: true }, { clean: true, gaveWay: 0, goods: 0, reached: false }];
export function Home() {
  const t = useT(), { lang } = useLang(); const src = (href: string, l: string) => <a className="text-indigo underline" href={href} target="_blank" rel="noreferrer">{l}</a>;
  return <>
    <section className="relative md:h-[calc(100dvh-56px)] md:max-h-[820px] md:min-h-[560px]">
      <LiveRoad className="h-[37dvh] min-h-[240px] w-full md:absolute md:inset-0 md:h-full" />
      <div className="on-dark relative z-10 bg-pond text-white md:absolute md:left-[max(24px,calc(50vw-570px))] md:top-1/2 md:w-[500px] md:-translate-y-1/2 md:rounded-md md:border-2 md:border-ink">
        <div className="weave md:rounded-t" aria-hidden />
        <div className="p-5 md:p-8">
          <h1>{t("Pedal a van through rural Rangpur", "রংপুরের গ্রামে ভ্যান চালাও")}</h1>
          <p className="mt-3 text-lg leading-snug">{t("Say where the van should go, in your own words. Then ride it there yourself, down a road barely wider than the wheels.", "ভ্যান কোথায় যাবে, নিজের কথায় বলো। তারপর নিজেই চালিয়ে নাও, চাকার চেয়ে সামান্য চওড়া রাস্তা ধরে।")}</p>
          <div className="mt-5 flex flex-wrap gap-3"><Link className="btn btn-main px-7 text-xl" href="/play">{t("Ride now", "এখনই চালাও")}</Link><Link className="btn" href="/app?try=1">{t("Try it in 60 seconds", "৬০ সেকেন্ডে দেখো")}</Link></div>
          <p className="mt-3 text-white/85">{t("Free, in the browser. No sign-up, no ads.", "ফ্রি, ব্রাউজারেই চলে। সাইন আপ নেই, বিজ্ঞাপন নেই।")}</p>
        </div>
      </div>
    </section>

    <section className="wrap pt-14">
      <h2 className="max-w-[24ch] !text-[clamp(1.7rem,4vw,2.6rem)]">{t("You ask, the keeper checks, you ride", "তুমি চাও, রক্ষক দেখেন, তুমি চালাও")}</h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div><p className="display text-xl font-bold">{t("1. Say it your way", "১. নিজের মতো বলো")}</p><Link href="/app?try=1" className="mt-2 block rounded-md rounded-bl-none border-2 border-ink bg-white p-4 text-lg leading-snug hover:bg-[#fff3cc]">“{EXAMPLES[0][lang]}”</Link><p className="mt-2">{t("Bangla or English, spoken-style. No forms.", "বাংলা বা ইংরেজি, মুখের ভাষায়। ফর্ম নেই।")}</p></div>
        <div><p className="display text-xl font-bold">{t("2. See which trip is safe", "২. কোন ট্রিপ নিরাপদ দেখো")}</p><div className="mt-2 rounded-md border-2 border-ink bg-white p-4"><p className="display text-lg font-bold">{t("2 potato sacks, stacked low", "২ বস্তা আলু, নিচু করে")}</p><RouteMap from={1} to={4} small /><p>{t("Steady at full speed as far as the school. Four sacks stacked high to the haat would tip at 13 km/h.", "স্কুল পর্যন্ত পুরো গতিতেও স্থির। চার বস্তা উঁচু করে হাটে নিলে ১৩ কিমি/ঘণ্টাতেই উল্টাবে।")}</p></div><p className="mt-2">{t("A person approves before the van leaves.", "ভ্যান ছাড়ার আগে একজন মানুষ অনুমোদন দেন।")}</p></div>
        <div><p className="display text-xl font-bold">{t("3. Ride, and keep the rug", "৩. চালাও, শতরঞ্জি রাখো")}</p><div className="mt-2 flex gap-4"><Rug segments={RUG} className="h-52 w-36 shrink-0" /><p>{t("Each ride weaves a shataranji, the rug Nisbetganj is known for. One band every 250 m. Diamonds mean your wheels never touched the edge.", "প্রতি রাইডে একটা শতরঞ্জি বোনা হয়, নিসবেতগঞ্জ যার জন্য পরিচিত। প্রতি ২৫০ মিটারে এক সারি। রুইতন মানে চাকা কিনারা ছোঁয়নি।")}</p></div></div>
      </div>
    </section>

    <section className="mt-16 border-y-2 border-ink bg-white py-12"><div className="wrap"><h2 className="!text-[clamp(1.7rem,4vw,2.6rem)]">{t("Will it tip? Try the load yourself", "উল্টাবে কি? নিজেই দেখো")}</h2><p className="mb-6 mt-1 max-w-[62ch]">{t("The planner and the road use this same rule. What tips here tips in the ride.", "পরিকল্পনা আর রাস্তা একই নিয়মে চলে। এখানে যা উল্টায়, রাইডেও তা উল্টায়।")}</p><Lab compact /></div></section>

    <section className="wrap pt-14"><h2 className="max-w-[26ch] !text-[clamp(1.7rem,4vw,2.6rem)]">{t("A village most games drive past", "যে গ্রামকে বেশির ভাগ গেম এড়িয়ে যায়")}</h2>
      <div className="mt-6 grid gap-8 md:grid-cols-[1.3fr_1fr_1fr]">
        <div><p className="display text-6xl font-extrabold text-red">{t("30%", "৩০%")}</p><p className="mt-1">{t("of people still use the Rangpur language, says a study cited by The Daily Star Bangla in February 2026. Some students say they are mocked for speaking it.", "মানুষ এখনও রংপুরের ভাষা ব্যবহার করেন, গবেষণার বরাতে জানিয়েছে ডেইলি স্টার বাংলা, ফেব্রুয়ারি ২০২৬। কিছু শিক্ষার্থী বলে, এই ভাষায় কথা বললে ঠাট্টা শুনতে হয়।")} {src("https://bangla.thedailystar.net/news/bangladesh/news-3900481", t("Source", "সূত্র"))}</p></div>
        <div><p className="display text-6xl font-extrabold text-indigo">{t("26%", "২৬%")}</p><p className="mt-1">{t("of rural residents use a smartphone, against 41% in cities (GSMA, 2024). So the game must run on a cheap phone.", "গ্রামের মানুষ স্মার্টফোন ব্যবহার করেন, শহরে ৪১% (GSMA, ২০২৪)। তাই গেমটা সস্তা ফোনে চলতে হবে।")} {src("https://www.tbsnews.net/node/1013061", t("Source", "সূত্র"))}</p></div>
        <div><p className="display text-6xl font-extrabold text-pond">{t("100,000+", "১ লাখ+")}</p><p className="mt-1">{t("plays in two days for Baper Rasta, a Dhaka street game scored by damage. People do want games about here.", "বার খেলা হয়েছে দুই দিনে, ঢাকার রাস্তার গেম বাপের রাস্তা। সেখানে ক্ষতি করলে পয়েন্ট। নিজের জায়গার গেম মানুষ চায়।")} {src("https://www.dhakatribune.com/feature/423646/baper-rasta-a-game-that-mirrors-dhaka%E2%80%99s-road", t("Source", "সূত্র"))}</p></div>
      </div></section>

    <section className="wrap pt-14"><h2>{t("The road, start to finish", "রাস্তা, শুরু থেকে শেষ")}</h2><div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label={t("Road map", "রাস্তার মানচিত্র")}><div className="min-w-[640px]"><RouteMap /></div></div><p className="mt-1 max-w-[70ch]">{t("1.5 km, six stops, 23 bends. The first are wide. The one at 1,320 m turns on a five-metre radius. Black marks are two culverts and a bamboo bridge.", "১.৫ কিমি, ছয়টি থামা, ২৩টি বাঁক। প্রথমগুলো চওড়া। ১৩২০ মিটারের বাঁকের ব্যাসার্ধ পাঁচ মিটার। কালো দাগ দুটো কালভার্ট আর একটা বাঁশের সাঁকো।")}</p></section>

    <section className="wrap pt-14"><h2>{t("Everything on this site", "এই সাইটে যা আছে")}</h2><div className="mt-4 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"><div><p className="font-bold">{t("Play", "খেলা")}</p>{[["/play", "Ride", "চালাও"], ["/app", "Plan a trip", "ট্রিপ সাজাও"], ["/admin", "Stand desk", "স্ট্যান্ড ডেস্ক"]].map(([h, a, b]) => <Link key={h} href={h} className="flex min-h-11 items-center border-b border-line text-lg text-indigo hover:bg-white">{t(a, b)}</Link>)}</div>{MORE.map(([en, bn, links]) => <div key={en}><p className="font-bold">{t(en, bn)}</p>{links.map(([h, a, b]) => <Link key={h} href={h} className="flex min-h-11 items-center border-b border-line text-lg text-indigo hover:bg-white">{t(a, b)}</Link>)}</div>)}</div></section>
  </>;
}
