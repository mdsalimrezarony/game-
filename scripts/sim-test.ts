import { EMPTY, cgHeight, tipKmh, type Load } from "../src/lib/physics";
import { Sim, autopilot } from "../src/lib/game/sim";
let bad = 0; const ok = (n: string, c: boolean, x: unknown = "") => { console.log(c ? "PASS" : "FAIL", n, x); if (!c) bad++; };
const three: Load = { kind: "potato", qty: 3, stacking: "low" };
ok("empty van tips at 16.5 km/h on a 5 m bend", Math.abs(tipKmh(0.7, 5) - 16.5) < 0.15, tipKmh(0.7, 5).toFixed(2));
ok("loaded van (h 0.9) tips at 14.6 km/h", Math.abs(tipKmh(0.9, 5) - 14.6) < 0.1, tipKmh(0.9, 5).toFixed(2));
ok("three low sacks give h close to 0.9", Math.abs(cgHeight([three]) - 0.9) < 0.02, cgHeight([three]).toFixed(3));
for (const help of [false, true]) for (const jobs of [true, false]) {
  const s = new Sim({ from: 0, to: 6, load: jobs ? EMPTY : three, help, jobs }); while (!s.done && s.time < 1500) s.step(1 / 60, autopilot(s));
  const r = s.result(); ok(`careful rider finishes (help ${help}, jobs ${jobs})`, r.end === "arrived", JSON.stringify({ ...r, segments: undefined }));
}
{ const go = (load: Load) => { const s = new Sim({ from: 0, to: 6, load, help: false, jobs: false }); s.folk = []; s.v = 4.1; while (!s.done && s.time < 9) s.step(1 / 60, { steer: 1, pedal: true, brake: false, bell: false }); return s; };
  const a = go({ kind: "potato", qty: 4, stacking: "high" }); ok("a hard turn at full speed tips a high load", a.done === "tipped", a.done);
  const b = go(EMPTY); ok("the same turn does not tip an empty van", b.done !== "tipped", b.done); }
{ const s = new Sim({ from: 0, to: 6, load: EMPTY, help: false, jobs: false }); while (!s.done && s.time < 200) s.step(1 / 60, { steer: 0, pedal: true, brake: false, bell: false }); ok("no steering leaves the road", s.done === "left_road" || s.done === "hit_person", `${s.done} at ${s.s.toFixed(0)}`); }
{ const s = new Sim({ from: 0, to: 6, load: EMPTY, help: true, jobs: false }); while (!s.done && s.time < 900) s.step(1 / 60, { steer: 0, pedal: true, brake: false, bell: true }); ok("with help, hands off reaches the first stop but not the haat", s.distance > 250 && s.done !== "arrived", `${s.done} at ${s.s.toFixed(0)} pts ${s.points}`); }
{ let n = 0, worst = ""; const days = Array.from({ length: 24 }, (_, i) => `2026-12-${String(i + 8).padStart(2, "0")}`); for (const day of days) { const s = new Sim({ from: 0, to: 6, load: EMPTY, help: false, jobs: true, day }); while (!s.done && s.time < 1500) s.step(1 / 60, autopilot(s)); if (s.done === "arrived") n++; else worst += ` ${day}:${s.done}@${s.s.toFixed(0)}`; } ok("a careful rider can finish each of 24 daily roads", n === days.length, n + worst); }
{ const mk = (day: string) => { const s = new Sim({ from: 0, to: 6, load: EMPTY, help: false, jobs: true, day }); return JSON.stringify([s.folk, s.jobs]); }; ok("the same day gives the same road, another day a different one", mk("2026-12-25") === mk("2026-12-25") && mk("2026-12-25") !== mk("2026-12-26")); }
process.exit(bad ? 1 : 0);
