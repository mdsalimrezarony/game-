"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Sim, autopilot, isAnimal, type Input, type RideConfig, type RideResult, type SegmentLog } from "@/lib/game/sim";
import type { Scene3D } from "@/lib/game/scene";
import { RideSound } from "@/lib/game/audio";
import { BENDS, STOPS, bendRadius } from "@/lib/route";
import { tipKmh } from "@/lib/physics";
import { useLang, useN, useT } from "@/lib/i18n";
import type { Bi } from "@/lib/types";

interface Hud { kmh: number; tip: number | null; bend: { dir: number; gap: number } | null; ratio: number; breath: number; points: number; dist: number; segs: SegmentLog[]; near: "load" | "drop" | null; edge: boolean; kg: number; tired: boolean; nextStop: number; ahead: "person" | "animal" | null }
const readHud = (s: Sim): Hud => {
  const b = BENDS.find((q) => q.s + q.len * 0.6 > s.s && q.s - s.s < 45 && bendRadius(q) < 20);
  const n = STOPS.find((q) => q.s > s.s);
  return { kmh: s.kmh, tip: b ? tipKmh(s.h, bendRadius(b)) : null, bend: b ? { dir: Math.sign(b.deg), gap: Math.max(0, b.s - s.s) } : null, ratio: s.ratio, breath: s.stamina, points: s.points, dist: s.distance, segs: s.segments.map((x) => ({ ...x })), near: s.near, edge: s.over > -0.1, kg: s.kg, tired: s.tired, nextStop: n ? n.s - s.s : 0, ahead: (() => { const f = s.folk.find((q) => !q.passed && !q.warned && q.s - s.s > 1 && q.s - s.s < 24); return f ? (isAnimal(f.kind) ? "animal" : "person") : null; })() };
};

export function Ride({ cfg, watch = false, lines = [], lastFall = 0, onEnd, onExit }: { lastFall?: number; cfg: RideConfig; watch?: boolean; lines?: string[]; onEnd: (r: RideResult) => void; onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), inp = useRef<Input>({ steer: 0, pedal: false, brake: false, bell: false }), keys = useRef(new Set<string>()), slide = useRef(0), paused = useRef(false), sound = useRef<RideSound | null>(null), simRef = useRef<Sim | null>(null);
  const t = useT(), n = useN(), { lang } = useLang(); const [hud, setHud] = useState<Hud | null>(null); const [note, setNote] = useState<{ id: number; b: Bi; tone: "good" | "say" | "warn" } | null>(null); const [pause, setPause] = useState(false); const [muted, setMuted] = useState(false); const [fail, setFail] = useState(false); const [knob, setKnob] = useState(0); const endCb = useRef(onEnd); useEffect(() => { endCb.current = onEnd; });
  const setP = useCallback((p: boolean) => { paused.current = p; setPause(p); sound.current?.mute(p); }, []);
  useEffect(() => {
    const sim = new Sim(cfg); simRef.current = sim; let raf = 0, last = 0, acc = 0, hudT = 0, ended = false, dead = false, slowN = 0, frames = 0, noteId = 0, sayT = -20, flag = !watch && lastFall > cfg.from * 250 + 20 && lastFall < cfg.to * 250 - 5 ? lastFall : 0, wasEdge = false, awake: WakeLockSentinel | null = null, scene: Scene3D | null = null; const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const say = (b: Bi, tone: "good" | "say" | "warn") => setNote({ id: ++noteId, b, tone });
    const cv = canvas.current!, bx = box.current!; const ro = new ResizeObserver(() => scene?.resize(bx.clientWidth, bx.clientHeight));
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (paused.current || !scene) return;
      frames++; if (frames > 20 && frames < 220 && dt > 0.03) slowN++; if (frames === 220 && slowN > 90 && scene.quality === "high") { scene.setQuality("low"); scene.resize(bx.clientWidth, bx.clientHeight); }
      const k = keys.current, i = inp.current; const ks = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0); i.steer = ks || slide.current;
      acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; sim.step(1 / 60, watch ? autopilot(sim) : { ...i, pedal: i.pedal || k.has("w") || k.has("arrowup"), brake: i.brake || k.has("s") || k.has("arrowdown") }); i.bell = false; }
      for (const e of sim.events.splice(0)) {
        if (e.k === "bell") sound.current?.bell(); else if (e.k === "stop") { sound.current?.good(); const st = STOPS[e.i]; say({ en: `${st.en}. +${e.pts}${e.clean ? ", wheels never touched the edge" : ""}`, bn: `${st.bn}। +${e.pts}${e.clean ? ", চাকা কিনারায় লাগেনি" : ""}` }, "good"); }
        else if (e.k === "goods") { sound.current?.good(); say({ en: `Goods delivered. +${e.pts}`, bn: `মাল পৌঁছেছে। +${e.pts}` }, "good"); } else if (e.k === "loaded") say({ en: "Loaded. The van sits higher now, so take bends slower.", bn: "মাল উঠেছে। ভ্যান এখন উঁচু, বাঁকে আরও আস্তে।" }, "warn");
        else if (e.k === "giveway") { if (lines.length && sim.time - sayT > 14) { sayT = sim.time; const l = lines[Math.floor(sim.time) % lines.length]; say({ en: `“${l}” +${e.pts}`, bn: `“${l}” +${e.pts}` }, "say"); } else say({ en: `You gave way. +${e.pts}`, bn: `পথ ছেড়ে দিলে। +${e.pts}` }, "good"); }
        else if (e.k === "eased" && !watch) say({ en: "The helping hand eases off now. Steer into the bends.", bn: "সাহায্য এখন কমল। বাঁকে নিজে ঘোরাও।" }, "warn");
        else if (e.k === "tired") say({ en: "Out of breath. Stop pedalling for a moment.", bn: "দম ফুরিয়েছে। একটু প্যাডেল থামাও।" }, "warn"); else if (e.k === "end" && sim.done !== "arrived") { sound.current?.fall(); if (!watch) navigator.vibrate?.(140); }
      }
      if (flag && sim.s > flag + 1 && !sim.done) { flag = 0; say({ en: "You passed the place where your last ride ended.", bn: "গতবার যেখানে রাইড শেষ হয়েছিল, সেটা পেরোলে।" }, "good"); }
      const edge = !watch && sim.over > -0.1; if (edge && !wasEdge) navigator.vibrate?.(45); wasEdge = edge;
      scene.frame(sim, dt); sound.current?.tick(sim); hudT += dt; if (hudT > 0.1) { hudT = 0; setHud(readHud(sim)); }
      if (sim.done && !ended && sim.sinceEnd > (sim.done === "arrived" ? 1 : ["tipped", "left_road", "hit_wall"].includes(sim.done) ? 4.4 : 0.8)) { ended = true; endCb.current(sim.result()); }
    };
    const stayAwake = () => { if (!watch && !document.hidden) navigator.wakeLock?.request("screen").then((l) => { if (dead) l.release(); else awake = l; }).catch(() => {}); }; stayAwake();
    if (!watch) { try { sound.current = new RideSound(); sound.current.resume(); } catch {} }
    import("@/lib/game/scene").then((m) => { if (dead) return; try { const small = Math.min(screen.width, screen.height) < 500 && (navigator.hardwareConcurrency ?? 4) <= 4; scene = new m.Scene3D(cv, small ? "low" : "high"); scene.still = still; if (flag) scene.markFall(flag); scene.resize(bx.clientWidth, bx.clientHeight); ro.observe(bx); raf = requestAnimationFrame(loop); } catch { setFail(true); } }).catch(() => setFail(true));
    const KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "];
    const kd = (e: KeyboardEvent) => { const key = e.key.toLowerCase(); if (key === "p" || key === "escape") { setP(!paused.current); return; } if (!KEYS.includes(key) || (paused.current && key === " ")) return; e.preventDefault(); if (key === " ") { if (!e.repeat) inp.current.bell = true; } else keys.current.add(key); };
    const ku = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase()); const held = keys.current; const blur = () => held.clear(); const vis = () => { if (document.hidden && !sim.done) setP(true); stayAwake(); };
    addEventListener("keydown", kd); addEventListener("keyup", ku); addEventListener("blur", blur); document.addEventListener("visibilitychange", vis);
    return () => { dead = true; awake?.release().catch(() => {}); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", blur); document.removeEventListener("visibilitychange", vis); sound.current?.close(); sound.current = null; scene?.dispose(); held.clear(); };
    // a ride keeps the settings it started with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (!note) return; const id = setTimeout(() => setNote(null), 2800); return () => clearTimeout(id); }, [note]);
  const hold = (k: "pedal" | "brake") => ({ onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); inp.current[k] = true; }, onPointerUp: () => { inp.current[k] = false; }, onPointerCancel: () => { inp.current[k] = false; }, onLostPointerCapture: () => { inp.current[k] = false; }, onContextMenu: (e: React.MouseEvent) => e.preventDefault() });
  const steer = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(), v = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); slide.current = Math.sign(v) * Math.abs(v) ** 1.3; setKnob(v); };
  const free = () => { slide.current = 0; setKnob(0); }; const pad = "select-none touch-none rounded-lg border-2 border-white/80 bg-pond/75 font-bold text-white active:bg-mustard active:text-ink";
  const h = hud, danger = h ? Math.min(1, h.ratio) : 0, fast = !!h?.tip && h.kmh > h.tip * 0.92;
  return (
    <div ref={box} className="on-dark relative h-[calc(100dvh-56px)] min-h-[420px] w-full side:fixed side:inset-0 side:z-50 side:h-dvh side:min-h-0 overflow-hidden bg-[#cfdad7] select-none">
      <canvas ref={canvas} className="block h-full w-full touch-none" aria-label={t("The village road, seen from behind the van", "ভ্যানের পেছন থেকে গ্রামের রাস্তা")} role="img" />
      {!h && !fail && <div className="absolute inset-0 grid place-items-center bg-pond text-white"><p className="display text-2xl font-bold">{t("Laying out the village…", "গ্রাম সাজানো হচ্ছে…")}</p></div>}
      {fail && <div className="absolute inset-0 grid place-items-center bg-pond p-6 text-center text-white"><div><p className="display text-2xl font-bold">{t("This browser cannot show 3D.", "এই ব্রাউজার 3D দেখাতে পারে না।")}</p><p className="mt-2">{t("Turn on hardware acceleration, or open the page in Chrome or Firefox.", "হার্ডওয়্যার অ্যাক্সিলারেশন চালু করো, অথবা Chrome বা Firefox-এ খোলো।")}</p><button className="btn mt-4" onClick={onExit}>{t("Go back", "ফিরে যাও")}</button></div></div>}
      {h && <>
        <div className="absolute inset-x-2 top-2 flex items-start gap-2 sm:inset-x-4 sm:top-3">
          <div className="rounded-md bg-pond/85 px-3 py-1.5 text-white"><p className="display text-2xl font-extrabold leading-none tabular-nums">{n(h.points)}</p><p className="text-sm">{n(Math.round(h.dist))} {t("m", "মি")}</p></div>
          <div className="flex h-11 flex-1 items-stretch gap-[3px] overflow-hidden rounded-md bg-pond/85 p-1.5 sm:max-w-sm" role="img" aria-label={t(`Rug: ${h.segs.filter((s) => s.reached).length} bands woven`, `শতরঞ্জি: ${n(h.segs.filter((s) => s.reached).length)} সারি বোনা`)}>
            {Array.from({ length: cfg.to - cfg.from }, (_, i) => { const g = h.segs[i], on = g?.reached, w = on ? 1 : g && i === h.segs.length - 1 ? 1 - Math.min(1, h.nextStop / 250) : 0; return <div key={i} className="relative flex-1 overflow-hidden rounded-[2px] bg-white/20"><div className="absolute inset-y-0 left-0" style={{ width: `${w * 100}%`, background: on && g.clean ? `repeating-conic-gradient(from 45deg at 50% 50%, #f2b90f 0 25%, ${i % 2 ? "#1f4a86" : "#a81f2b"} 0 50%) 0 0/16px 16px` : i % 2 ? "#4b7cc0" : "#cf4a54" }} /></div>; })}
          </div>
          {watch && <><span className="hidden rounded-md bg-pond/85 px-3 py-2.5 font-semibold text-white md:block">{t("Watching a careful rider", "সাবধানী চালক দেখছ")}</span><button className="min-h-11 whitespace-nowrap rounded-md bg-mustard px-3 font-bold text-ink" onClick={onExit}>{t("Ride it yourself", "নিজে চালাও")}</button></>}
          <button className="min-h-11 rounded-md bg-pond/85 px-3 font-bold text-white" onClick={() => setP(!pause)} aria-pressed={pause}>{t("Pause", "থামাও")}</button>
        </div>
        {h.bend && h.tip && !pause && (
          <div className={`absolute left-1/2 top-16 flex -translate-x-1/2 items-center gap-3 rounded-md border-2 border-ink px-3 py-1 sm:top-[72px] ${fast ? "bg-red text-white" : "bg-mustard text-ink"}`}>
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden style={{ transform: h.bend.dir < 0 ? "scaleX(-1)" : undefined }}><path d="M8 27V15q0-7 8-7h6" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M20 1.5 28.5 8 20 14.5Z" fill="currentColor" /></svg>
            <p className="whitespace-nowrap font-bold leading-tight">{h.bend.gap > 1 ? t(`Bend in ${Math.round(h.bend.gap)} m`, `${n(Math.round(h.bend.gap))} মিটারে বাঁক`) : t("In the bend", "বাঁকের ভেতর")}<br /><span className="font-semibold">{h.tip > 17 ? t("wide and easy", "চওড়া, সহজ") : t(`tips at ${h.tip.toFixed(0)} km/h`, `${n(h.tip.toFixed(0))} কিমিতে উল্টায়`)}</span></p>
          </div>
        )}
        {note && !pause && <div key={note.id} className={`pop absolute left-1/2 top-[31%] w-max max-w-[86vw] -translate-x-1/2 rounded-md px-4 py-2 text-center text-lg font-bold ${note.tone === "good" ? "bg-white text-ink" : note.tone === "say" ? "border-2 border-ink bg-white text-ink" : "bg-ink text-white"}`} role="status">{lang === "bn" ? n(note.b.bn) : note.b.en}</div>}
        {h.ahead && !h.near && !watch && !pause && <p className="absolute bottom-[214px] side:bottom-[68px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-ink bg-white px-4 py-2 font-bold text-ink mouse:bottom-32">{h.ahead === "animal" ? t("Animal ahead. Ring and slow down", "সামনে পশু। ঘণ্টা দাও, আস্তে চলো") : t("Someone ahead. Ring the bell", "সামনে মানুষ। ঘণ্টা দাও")}<span className="hidden mouse:inline"> ({t("Space", "Space")})</span></p>}
        {h.near && !pause && <p className="absolute bottom-[214px] side:bottom-[68px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-4 py-2 font-bold text-ink mouse:bottom-32">{h.near === "load" ? t("Goods here. Slow right down to load.", "এখানে মাল আছে। তুলতে একদম আস্তে করো।") : t("Slow right down to unload.", "নামাতে একদম আস্তে করো।")}</p>}
        <div className="absolute bottom-[148px] left-2 right-2 side:bottom-2 side:left-[206px] side:right-[162px] side:justify-center flex items-end justify-between gap-2 mouse:bottom-4 mouse:left-4 mouse:right-4">
          <div className="flex items-center gap-3 rounded-md bg-pond/85 px-3 py-1.5 text-white">
            <p className="display w-[76px] text-3xl font-extrabold leading-none tabular-nums">{n(h.kmh.toFixed(0))}<span className="ml-1 text-sm font-semibold">{t("km/h", "কিমি")}</span></p>
            <svg width="66" height="44" viewBox="0 0 66 44" role="img" aria-label={t(`Lean ${Math.round(danger * 100)} percent of tipping`, `কাত ${n(Math.round(danger * 100))} শতাংশ`)}><path d="M8 38A26 26 0 0 1 58 38" fill="none" stroke="#ffffff55" strokeWidth="5" /><path d="M8 38A26 26 0 0 1 58 38" fill="none" stroke={danger > 0.85 ? "#ff6b5e" : danger > 0.6 ? "#f2b90f" : "#9fd3b4"} strokeWidth="5" strokeDasharray={`${danger * 78} 100`} /><g transform={`rotate(${danger * 24} 33 36)`}><rect x="22" y="25" width="22" height="4" fill="#fff" /><circle cx="25" cy="34" r="4" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="41" cy="34" r="4" fill="none" stroke="#fff" strokeWidth="2" /></g></svg>
          </div>
          <div className="w-32 rounded-md bg-pond/85 px-3 py-1.5 text-white side:w-24 mouse:w-44"><div className="flex justify-between text-sm font-semibold"><span>{t("Breath", "দম")}</span>{h.kg > 0 && <span>{n(h.kg)} {t("kg", "কেজি")}</span>}</div><div className="mt-1 h-2.5 rounded-sm bg-white/25"><div className={`h-full rounded-sm ${h.breath < 0.25 ? "bg-[#ff8a7e]" : "bg-[#9fd3b4]"}`} style={{ width: `${h.breath * 100}%` }} /></div></div>
        </div>
        {h.edge && !pause && !simDone(h) && <p className="absolute bottom-[262px] side:bottom-[116px] left-1/2 -translate-x-1/2 rounded bg-red px-3 py-1 font-bold text-white mouse:bottom-20">{t("Wheel at the edge", "চাকা কিনারায়")}</p>}
        {!watch && <div className="absolute inset-x-2 bottom-2 flex items-end justify-between gap-3 mouse:hidden">
          <div className="relative h-[72px] min-w-0 flex-1 touch-none side:w-[190px] side:flex-none md:max-w-sm rounded-lg border-2 border-white/80 bg-pond/75" role="slider" aria-label={t("Steer", "ঘোরাও")} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(knob * 100)} tabIndex={0} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); steer(e); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e); }} onPointerUp={free} onPointerCancel={free}>
            <span className="absolute inset-y-0 left-2 grid place-items-center text-xl text-white" aria-hidden>◀</span><span className="absolute inset-y-0 right-2 grid place-items-center text-xl text-white" aria-hidden>▶</span><span className="absolute top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-mustard" style={{ left: `${50 + knob * 36}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-2"><button className={`${pad} h-14 w-[68px]`} onPointerDown={() => { inp.current.bell = true; }}>{t("Bell", "ঘণ্টা")}</button><button className={`${pad} h-14 w-[68px]`} {...hold("brake")}>{t("Brake", "ব্রেক")}</button><button className={`${pad} col-span-2 h-[72px] text-xl`} {...hold("pedal")}>{t("Pedal", "প্যাডেল")}</button></div>
        </div>}
        {!watch && h.dist < 12 && !h.near && !h.ahead && !pause && <p className="absolute bottom-[214px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-4 py-2 font-bold text-ink side:bottom-[68px] mouse:hidden">{h.kmh < 1 ? t("Hold Pedal to start", "শুরু করতে প্যাডেল ধরে রাখো") : t("Slide left or right to steer", "ঘোরাতে ডানে-বাঁয়ে টানো")}</p>}
        {!watch && h.dist < 25 && <p className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-pond/85 px-4 py-2 font-semibold text-white mouse:block">{t("W or ↑ pedal · A D or ← → steer · S or ↓ brake · Space bell", "W বা ↑ প্যাডেল · A D বা ← → ঘোরাও · S বা ↓ ব্রেক · Space ঘণ্টা")}</p>}
        {pause && <div className="absolute inset-0 grid place-items-center bg-ink/70 p-4"><div className="panel w-full max-w-sm p-5 text-ink"><h2>{t("Resting at the roadside", "রাস্তার পাশে জিরাচ্ছ")}</h2><div className="mt-4 grid gap-2"><button autoFocus className="btn btn-main" onClick={() => setP(false)}>{t("Keep riding", "চালিয়ে যাও")}</button><button className="btn" onClick={() => { const m = !muted; setMuted(m); if (sound.current) { sound.current.musicOn = !m; } }} aria-pressed={muted}>{muted ? t("Turn music on", "সুর চালু করো") : t("Turn music off", "সুর বন্ধ করো")}</button><button className="btn" onClick={() => { if (watch) onExit(); else { simRef.current?.stopRide(); setP(false); } }}>{t("End this ride", "রাইড শেষ করো")}</button></div></div></div>}
      </>}
    </div>
  );
}
const simDone = (h: Hud) => h.kmh === 0 && h.dist > 5;
/** The home page shows the real game, ridden by the careful rider. */
export function LiveRoad({ className = "" }: { className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null), bx = useRef<HTMLDivElement>(null); const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0, dead = false, scene: Scene3D | null = null, last = 0, seen = true, frames = 0, slow = 0; let sim = new Sim({ from: 0, to: 6, load: { kind: "shataranji", qty: 3, stacking: "low" }, help: false, jobs: false }); sim.s = 6; sim.v = 2.5; const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ro = new ResizeObserver(() => { scene?.resize(bx.current!.clientWidth, bx.current!.clientHeight); if (still) scene?.frame(sim, 0.016, "attract"); }), io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; });
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if (!seen || document.hidden || !scene) { last = now; return; } const dt = Math.min(0.06, (now - last) / 1000 || 0.016); last = now; frames++; if (dt > 0.03) slow++; if (frames === 150 && slow > 70) { scene.setQuality("low"); scene.resize(bx.current!.clientWidth, bx.current!.clientHeight); } for (let a = dt; a > 0; a -= 1 / 60) sim.step(Math.min(a, 1 / 60), autopilot(sim)); sim.events.length = 0; if (sim.done && sim.sinceEnd > 2) { sim = new Sim(sim.cfg); sim.s = 6; } scene.frame(sim, dt, "attract"); };
    const start = () => import("@/lib/game/scene").then((m) => { if (dead) return; try { scene = new m.Scene3D(cv.current!, screen.width < 800 ? "low" : "high"); scene.still = still; ro.observe(bx.current!); io.observe(bx.current!); setOn(true); if (!still) raf = requestAnimationFrame(loop); } catch {} }).catch(() => {});
    const id = setTimeout(start, 120); return () => { dead = true; clearTimeout(id); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); scene?.dispose(); };
  }, []);
  return <div ref={bx} className={`overflow-hidden bg-[linear-gradient(#a9c4cd,#dde4dd_48%,#c9b13c_52%,#8f9a4a)] ${className}`}><canvas ref={cv} className={`block h-full w-full transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} aria-hidden /></div>;
}
