import { EMPTY, MAX_QTY, VAN, cgHeight, loadKg, tipLimit, type GoodsKind, type Load, type Stacking } from "../physics";
import { rng } from "../day";
import { ROUTE_LEN, STOPS, STOP_GAP, STRUCTURES, curvature, halfWidth, structureAt } from "../route";

export const POINTS = { per10m: 1, stop: 50, goods: 60, giveWay: 15, clean: 25 };
export type EndReason = "arrived" | "left_road" | "tipped" | "hit_wall" | "hit_person" | "hit_animal" | "stopped";
export interface Input { steer: number; pedal: boolean; brake: boolean; bell: boolean }
export interface RideConfig { from: number; to: number; load: Load; help: boolean; jobs: boolean; day?: string }
export interface TracePoint { kmh: number; lim: number; room: number }
export interface Job { id: string; kind: GoodsKind; qty: number; stacking: Stacking; pickS: number; drop: number; state: "waiting" | "on" | "done" }
export type FolkKind = "farmer" | "child" | "woman" | "cow" | "goat" | "duck" | "cart";
export interface Folk { id: number; kind: FolkKind; s: number; d: number; vs: number; r: number; home: number; phase: number; aside: number; warned: boolean; slowed: boolean; passed: boolean; col: number }
export interface SegmentLog { clean: boolean; gaveWay: number; goods: number; reached: boolean }
export type SimEvent = { k: "stop"; i: number; pts: number; clean: boolean } | { k: "giveway" | "goods" | "loaded" | "bell" | "end" | "tired" | "bump" | "eased"; pts?: number; kind?: GoodsKind };
export interface RideResult { distance: number; points: number; end: EndReason; endS: number; seconds: number; stops: number; delivered: number; gaveWay: number; cleanStops: number; segments: SegmentLog[]; help: boolean; from: number; to: number; day?: string; trace?: TracePoint[] }

const TOP = VAN.topKmh / 3.6;
const ANIMAL: FolkKind[] = ["cow", "goat", "duck"];
export const isAnimal = (k: FolkKind) => ANIMAL.includes(k);

const FOLK: [FolkKind, number, number, number][] = [
  // kind, s, d, speed along the road (negative comes towards you)
  ["farmer", 115, 1.0, 0.8], ["duck", 185, -1.2, 0], ["child", 268, -1.0, -0.7], ["child", 270, -1.3, -0.7], ["cow", 395, 0.6, 0], ["woman", 520, 1.35, 0],
  ["goat", 575, -0.7, 0], ["farmer", 640, 0.9, -0.8], ["cart", 730, -0.9, -0.5], ["child", 980, 0.9, 0.6], ["child", 984, 1.1, 0.6], ["child", 1016, -0.8, -0.6],
  ["cow", 1105, -0.5, 0], ["duck", 1165, 0.9, 0], ["farmer", 1265, -0.8, 0.7], ["goat", 1395, 0.6, 0], ["woman", 1470, -1.2, 0], ["farmer", 1482, 1.0, -0.6],
];
const RADIUS: Record<FolkKind, number> = { farmer: 0.25, child: 0.22, woman: 0.3, cow: 0.55, goat: 0.3, duck: 0.25, cart: 0.7 };

export class Sim {
  s: number; d = 0; eps = 0; v = 0; delta = 0; lift = 0; stamina = 1; time = 0; crank = 0; steerIn = 0;
  points = 0; startS: number; endS: number; done: EndReason | null = null; sinceEnd = 0; side = 1;
  jobs: Job[]; folk: Folk[]; carried: Load; segments: SegmentLog[] = []; events: SimEvent[] = [];
  ratio = 0; over = -1; dwell = 0; bellT = -9; tired = false; near: "load" | "drop" | null = null; private eased = false; private metres = 0; trace: TracePoint[] = []; private traceT = 0; delivered = 0; gaveWay = 0; cleanStops = 0; stopsReached = 0;

  constructor(public cfg: RideConfig) {
    this.startS = cfg.from * STOP_GAP; this.endS = Math.min(ROUTE_LEN, cfg.to * STOP_GAP); this.s = this.startS;
    this.carried = cfg.load.kind ? { ...cfg.load, qty: Math.min(MAX_QTY, cfg.load.qty) } : EMPTY;
    this.jobs = cfg.jobs ? [
      { id: "g1", kind: "potato", qty: 2, stacking: "low", pickS: 128, drop: 2, state: "waiting" },
      { id: "g2", kind: "shataranji", qty: 2, stacking: "low", pickS: 565, drop: 3, state: "waiting" },
      { id: "g3", kind: "potato", qty: 3, stacking: "low", pickS: 812, drop: 5, state: "waiting" },
      { id: "g4", kind: "shataranji", qty: 3, stacking: "low", pickS: 1268, drop: 6, state: "waiting" },
    ] : [];
    this.folk = FOLK.filter((f) => f[1] > this.startS + 12 && f[1] < this.endS + 25).map(([kind, s, d, vs], id) => ({ id, kind, s, d, vs, home: d, r: RADIUS[kind], phase: id * 1.7, aside: 0, warned: false, slowed: false, passed: false, col: id % 6 }));
    if (cfg.day) { // move the day's people, animals and goods, the same way for everyone
      const r = rng(cfg.day);
      for (const f of this.folk) { f.s += (r() - 0.5) * 44; if (r() < 0.5) { f.home = -f.home; f.d = f.home; } f.col = Math.floor(r() * 6); }
      for (const j of this.jobs) { j.pickS += (r() - 0.5) * 50; j.kind = r() < 0.5 ? "potato" : "shataranji"; j.qty = 1 + Math.floor(r() * 3); }
    }
    this.segments.push({ clean: true, gaveWay: 0, goods: 0, reached: false });
  }
  loads(): Load[] { return [this.carried, ...this.jobs.filter((j) => j.state === "on").map((j) => ({ kind: j.kind, qty: j.qty, stacking: j.stacking }))]; }
  get kg() { return this.loads().reduce((a, l) => a + loadKg(l), 0); }
  get h() { return cgHeight(this.loads()); }
  get kmh() { return this.v * 3.6; }
  get distance() { return Math.max(0, this.s - this.startS); }
  private seg() { return this.segments[this.segments.length - 1]; }
  private finish(r: EndReason) { if (this.done) return; this.done = r; this.events.push({ k: "end" }); }
  stopRide() { this.finish("stopped"); }

  step(dt: number, inp: Input) {
    this.time += dt;
    if (this.done) { this.sinceEnd += dt; this.v = Math.max(0, this.v - 5 * dt); if (this.done === "arrived") this.move(dt, 0); return; }
    // steering
    const want = Math.max(-1, Math.min(1, inp.steer)), rate = Math.abs(want) < Math.abs(this.steerIn) || want * this.steerIn < 0 ? 4.2 : 2.1;
    this.steerIn += Math.max(-rate * dt, Math.min(rate * dt, want - this.steerIn));
    const max = (26 - 7 * Math.min(1, this.v / TOP)) * (Math.PI / 180);
    let target = this.steerIn * max;
    if (this.cfg.help) {
      const grip = this.distance < 250 ? 1 : 0.6; if (grip < 1 && !this.eased) { this.eased = true; this.events.push({ k: "eased" }); } // firm to the first stop, then the rider must steer too
      const look = this.s + 0.9 + this.v * 0.35;
      const ff = Math.atan(VAN.wheelbase * curvature(look)) - (Math.abs(want) < 0.1 ? this.eps * 0.55 + this.d * 0.07 : this.eps * 0.15);
      target = Math.max(-max, Math.min(max, target * 0.8 + ff * 0.92 * grip));
    }
    this.delta += Math.max(-1.6 * dt, Math.min(1.6 * dt, target - this.delta));
    // pedalling, breath and brakes
    const limit = tipLimit(this.h);
    const sprint = inp.pedal && this.v > TOP * 0.82;
    this.stamina = Math.max(0, Math.min(1, this.stamina + dt * (sprint ? -0.022 : inp.pedal ? 0.004 : this.v < 0.4 ? 0.16 : 0.045)));
    if (this.stamina < 0.02 && !this.tired) { this.tired = true; this.events.push({ k: "tired" }); }
    if (this.stamina > 0.3) this.tired = false;
    let top = TOP * (this.tired ? 0.62 : 1);
    if (this.cfg.help) for (let a = 0; a < 9; a += 1.5) { const k = Math.abs(curvature(this.s + a)); if (k > 0.02) top = Math.min(top, Math.max(1.8, 0.82 * Math.sqrt(limit / k))); }
    let ease = 1.1;
    if (this.cfg.help) for (const f of this.folk) { const gap = f.s - this.s; if (f.passed || gap < -0.6 || gap > 13 || Math.abs(f.d - this.d) > 0.75 + f.r) continue; top = Math.min(top, gap < 3.6 ? 0.35 : 0.35 + (gap - 3.6) * 0.34); ease = 2.6; } // the helping hand also slows for people and animals in the way
    let acc = -0.28 - 0.02 * this.v * this.v;
    if (inp.brake) acc = -2.7;
    else if (inp.pedal) acc = this.v < top ? (1.35 * (1 - (this.v / (top * 1.04)) ** 3)) / (1 + this.kg / 420) : -ease;
    this.v = Math.max(0, this.v + acc * dt);
    if (inp.bell && this.time - this.bellT > 0.35) { this.bellT = this.time; this.events.push({ k: "bell" }); }
    this.move(dt, 1);
    if (this.done) return;
    // tipping: v² / r against g (w/2)(a/L)/h
    const lat = (this.v * this.v * Math.tan(this.delta)) / VAN.wheelbase;
    const rough = this.s > 500 ? 0.06 * Math.sin(this.s * 2.3) * Math.sin(this.s * 0.71) * (this.v / TOP) : 0;
    this.ratio = Math.abs(lat) / limit + (Math.abs(lat) > 0.5 ? rough : 0);
    this.traceT += dt; if (this.traceT >= 0.2) { this.traceT = 0; const bend = Math.abs(Math.tan(this.delta)) / VAN.wheelbase; this.trace.push({ kmh: this.kmh, lim: Math.min(40, 3.6 * Math.sqrt(limit / Math.max(0.005, bend))), room: Math.round(-this.over * 100) }); if (this.trace.length > 31) this.trace.shift(); }
    if (this.ratio > 1) { this.side = lat > 0 ? -1 : 1; this.lift += dt * (1.8 + 14 * (this.ratio - 1)); } else this.lift = Math.max(0, this.lift - dt * 3 * (1.1 - this.ratio));
    if (this.lift >= 1) return this.finish("tipped");
    this.edges(dt); if (this.done) return;
    this.people(dt, inp); if (this.done) return;
    this.goods(dt);
    // distance and stops
    const m = Math.floor(this.distance / 10); if (m > this.metres) { this.points += (m - this.metres) * POINTS.per10m; this.metres = m; }
    const next = STOPS[this.cfg.from + this.segments.length];
    if (next && this.s >= next.s) {
      const g = this.seg(); g.reached = true; this.stopsReached++;
      const pts = POINTS.stop + (g.clean ? POINTS.clean : 0); if (g.clean) this.cleanStops++;
      this.points += pts; this.events.push({ k: "stop", i: next.i, pts, clean: g.clean });
      if (next.s >= this.endS) { this.dropAll(); this.finish("arrived"); return; }
      this.segments.push({ clean: true, gaveWay: 0, goods: 0, reached: false });
    }
  }
  private move(dt: number, turn: number) {
    const k = curvature(this.s), sd = (this.v * Math.cos(this.eps)) / Math.max(0.3, 1 - this.d * k);
    this.s += sd * dt; this.d += this.v * Math.sin(this.eps) * dt;
    if (turn) this.eps += ((this.v * Math.tan(this.delta)) / VAN.wheelbase - k * sd) * dt;
    this.eps = Math.max(-1.2, Math.min(1.2, this.eps)); this.crank += this.v * dt * 1.5;
    if (this.s < this.startS - 6) this.s = this.startS - 6;
  }
  private edges(dt: number) {
    const sd = this.d >= 0 ? 1 : -1, w = halfWidth(this.s, sd), front = halfWidth(this.s + VAN.wheelbase, sd);
    const df = this.d + Math.sin(this.eps) * VAN.wheelbase;
    this.over = Math.max(Math.abs(this.d) + VAN.track / 2 - w, df * sd - 0.12 - front);
    if (this.over > -0.1) this.seg().clean = false;
    const st = structureAt(this.s + 0.9);
    if (st && this.over > 0) {
      if (st.kind === "culvert") { if (this.v > 1.5) { this.side = sd; return this.finish("hit_wall"); } this.d = sd * (w - VAN.track / 2); this.eps *= 0.4; this.v *= 0.9; return; }
    }
    if (this.over > 0) { this.v *= 1 - 1.2 * dt; this.d += sd * 0.25 * dt; }
    if (this.over > 0.17) { this.side = sd; this.finish("left_road"); }
  }
  private people(dt: number, inp: Input) {
    const rang = this.time - this.bellT < 0.1;
    for (const f of this.folk) {
      const gap = f.s - this.s;
      if (rang && gap > -2 && gap < 24) f.warned = true;
      const animal = isAnimal(f.kind), near = gap < 26 && gap > -4;
      if (f.warned || (f.kind === "cart" && gap < 16)) f.aside = Math.min(1, f.aside + dt * (animal ? 0.4 : f.kind === "cart" ? 0.35 : 0.75));
      if (near || f.vs) {
        f.s += f.vs * dt * (f.aside > 0.3 ? 0.3 : 1);
        const side = (animal ? (this.d > 0 ? -1 : 1) : Math.sign(f.home) || 1);
        const out = side * (halfWidth(f.s, side) + (f.kind === "cart" ? 0.25 : 0.4));
        const roam = f.kind === "cow" || f.kind === "goat" ? f.home + Math.sin(this.time * 0.35 + f.phase) * 0.9 : f.kind === "duck" ? Math.sin(this.time * 0.25 + f.phase) * 1.7 : f.home;
        const goal = roam + (out - roam) * f.aside, sp = (animal ? 0.75 : 1.1) * dt;
        f.d += Math.max(-sp, Math.min(sp, goal - f.d));
      }
      if (f.passed) continue;
      if (gap < 9 && gap > 0 && this.v < 6.5 / 3.6) f.slowed = true;
      if (gap < 2 + f.r && gap > -0.5 - f.r && Math.abs(f.d - (this.d + Math.sin(this.eps) * Math.max(0, gap))) < 0.42 + f.r) {
        if (this.v - f.vs < 1.0) { this.v = Math.max(0, Math.min(this.v, 0.15)); f.warned = true; f.slowed = true; if (inp.pedal) this.events.push({ k: "bump" }); }
        else return this.finish(animal ? "hit_animal" : "hit_person");
      }
      if (gap < -1.6) { f.passed = true; if (f.warned || f.slowed) { this.points += POINTS.giveWay; this.gaveWay++; this.seg().gaveWay++; this.events.push({ k: "giveway", pts: POINTS.giveWay }); } }
    }
  }
  private give(j: { kind: GoodsKind }) { this.points += POINTS.goods; this.delivered++; this.seg().goods++; this.events.push({ k: "goods", pts: POINTS.goods, kind: j.kind }); }
  private dropAll() {
    if (this.carried.kind && this.carried.qty) { this.give({ kind: this.carried.kind }); this.carried = EMPTY; }
    for (const j of this.jobs) if (j.state === "on") { j.state = "done"; this.give(j); }
  }
  private goods(dt: number) {
    this.near = null;
    const pick = this.jobs.find((j) => j.state === "waiting" && Math.abs(this.s + 0.5 - j.pickS) < 5);
    const stop = STOPS.find((q) => Math.abs(this.s - q.s) < 7);
    const drop = stop && this.jobs.find((j) => j.state === "on" && j.drop <= stop.i);
    if (pick) this.near = "load"; else if (drop) this.near = "drop";
    if (this.near && this.kmh < 5) this.dwell += dt; else this.dwell = 0;
    if (this.dwell > 0.7) { this.dwell = 0; if (pick) { pick.state = "on"; this.events.push({ k: "loaded", kind: pick.kind }); } else if (drop) { drop.state = "done"; this.give(drop); } }
  }
  result(): RideResult {
    return { distance: Math.round(Math.min(this.distance, this.endS - this.startS)), points: this.points, end: this.done ?? "stopped", endS: Math.round(this.s), seconds: Math.round(this.time - this.sinceEnd), stops: this.stopsReached, delivered: this.delivered, gaveWay: this.gaveWay, cleanStops: this.cleanStops, segments: this.segments, help: this.cfg.help, from: this.cfg.from, to: this.cfg.to, day: this.cfg.day, trace: this.trace };
  }
}
/** A careful rider, used on the home page and in the tests. */
export function autopilot(sim: Sim): Input {
  const limit = tipLimit(sim.h); let top = TOP * 0.93;
  for (let a = 0; a < 11; a += 1) { const k = Math.abs(curvature(sim.s + a)); if (k > 0.02) top = Math.min(top, 0.72 * Math.sqrt(limit / k)); }
  let bell = false, avoid = 0;
  for (const f of sim.folk) {
    const gap = f.s - sim.s;
    if (gap > 0 && gap < 20 && !f.warned) bell = true;
    if (gap > -1.8 && gap < 13) { top = Math.min(top, 1.6); if (Math.abs(f.d - sim.d) < 1.0 + f.r && gap < 6) top = Math.min(top, gap < 3.4 ? 0.2 : 0.8); avoid = -Math.sign(f.d) * 0.25; }
  }
  if (sim.near && sim.jobs.some((j) => j.state !== "done")) top = Math.min(top, 1.1);
  const ff = Math.atan(VAN.wheelbase * curvature(sim.s + 0.8 + sim.v * 0.45)), max = (26 - 7 * Math.min(1, sim.v / TOP)) * (Math.PI / 180);
  const steer = sim.cfg.help && sim.distance < 250 ? (avoid - sim.d) * 0.1 : sim.cfg.help ? (ff * 0.42 - sim.eps * 0.6 - (sim.d - avoid) * 0.2) / max : (ff - sim.eps * 0.9 - (sim.d - avoid) * 0.22) / max;
  return { steer, pedal: sim.v < top, brake: sim.v > top + 0.35, bell };
}
export { STRUCTURES };
